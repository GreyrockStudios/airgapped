from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count, Avg, Q, Sum
from django.utils import timezone
from datetime import timedelta

from apps.accounts.models import (
    User, Role, Policy, Team, UserSession, LoginAttempt, UserRole,
)
from apps.chat.models import ChatSession, ChatMessage, ChatAnalytics
from apps.projects.models import Project
from apps.files.models import FileUpload
from apps.knowledge.models import Category, KnowledgeEntry, Document

User = get_user_model()


class IsAdminUser(permissions.BasePermission):
    """Only allow admin or staff users."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (request.user.role == 'admin' or request.user.is_staff or request.user.is_superuser)
        )


@api_view(['GET'])
@permission_classes([IsAdminUser])
def system_overview(request):
    """High-level system metrics for the admin dashboard."""
    now = timezone.now()
    day_ago = now - timedelta(days=1)
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    return Response({
        'users': {
            'total': User.objects.count(),
            'active': User.objects.filter(is_active=True).count(),
            'verified': User.objects.filter(is_verified=True).count(),
            'new_today': User.objects.filter(date_joined__gte=day_ago).count(),
            'new_this_week': User.objects.filter(date_joined__gte=week_ago).count(),
            'new_this_month': User.objects.filter(date_joined__gte=month_ago).count(),
        },
        'chat': {
            'total_sessions': ChatSession.objects.count(),
            'active_sessions': ChatSession.objects.filter(is_active=True).count(),
            'total_messages': ChatMessage.objects.count(),
            'messages_today': ChatMessage.objects.filter(created_at__gte=day_ago).count(),
            'messages_this_week': ChatMessage.objects.filter(created_at__gte=week_ago).count(),
        },
        'knowledge': {
            'total_entries': KnowledgeEntry.objects.count(),
            'published_entries': KnowledgeEntry.objects.filter(status='published').count(),
            'categories': Category.objects.filter(is_active=True).count(),
            'documents': Document.objects.count(),
            'documents_pending': Document.objects.filter(status='pending').count(),
            'documents_failed': Document.objects.filter(status='failed').count(),
        },
        'projects': {
            'total': Project.objects.count(),
            'active': Project.objects.filter(status='active').count(),
        },
        'storage': {
            'total_files': FileUpload.objects.count(),
            'total_size_bytes': FileUpload.objects.aggregate(
                total=Sum('file_size')
            )['total'] or 0,
        },
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def user_analytics(request):
    """Detailed user analytics for the admin portal."""
    now = timezone.now()
    period = request.query_params.get('period', '30d')
    period_map = {'7d': 7, '30d': 30, '90d': 90, '365d': 365}
    days = period_map.get(period, 30)
    since = now - timedelta(days=days)

    role_distribution = (
        User.objects.values('role')
        .annotate(count=Count('id'))
        .order_by('-count')
    )

    login_stats = {
        'total_logins': LoginAttempt.objects.filter(
            success=True, timestamp__gte=since
        ).count(),
        'failed_logins': LoginAttempt.objects.filter(
            success=False, timestamp__gte=since
        ).count(),
        'unique_users': LoginAttempt.objects.filter(
            success=True, timestamp__gte=since
        ).values('email').distinct().count(),
    }

    active_sessions = UserSession.objects.filter(is_active=True).count()

    top_users = (
        ChatMessage.objects.filter(message_type='user', created_at__gte=since)
        .values('session__user__email', 'session__user__first_name', 'session__user__last_name')
        .annotate(message_count=Count('id'))
        .order_by('-message_count')[:10]
    )

    return Response({
        'period': period,
        'days': days,
        'role_distribution': list(role_distribution),
        'login_stats': login_stats,
        'active_sessions': active_sessions,
        'top_users': list(top_users),
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def content_analytics(request):
    """Knowledge base content analytics for the admin portal."""
    entries_by_status = (
        KnowledgeEntry.objects.values('status')
        .annotate(count=Count('id'))
        .order_by('-count')
    )

    entries_by_type = (
        KnowledgeEntry.objects.values('entry_type')
        .annotate(count=Count('id'))
        .order_by('-count')
    )

    top_categories = (
        Category.objects.filter(is_active=True)
        .annotate(entry_count=Count('entries', filter=Q(entries__status='published')))
        .order_by('-entry_count')[:10]
    )

    top_entries = (
        KnowledgeEntry.objects.filter(status='published')
        .order_by('-views_count')[:10]
        .values('id', 'title', 'views_count', 'entry_type')
    )

    return Response({
        'entries_by_status': list(entries_by_status),
        'entries_by_type': list(entries_by_type),
        'top_categories': [
            {'name': c.name, 'entry_count': c.entry_count}
            for c in top_categories
        ],
        'top_entries': list(top_entries),
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def system_health(request):
    """System health and configuration overview."""
    from django.db import connection
    from django.conf import settings

    db_ok = True
    try:
        connection.ensure_connection()
        connection.cursor().execute('SELECT 1')
    except Exception:
        db_ok = False

    redis_ok = True
    try:
        from django_redis import get_redis_connection
        conn = get_redis_connection('default')
        conn.ping()
    except Exception:
        redis_ok = False

    return Response({
        'database': 'ok' if db_ok else 'error',
        'redis': 'ok' if redis_ok else 'error',
        'debug': settings.DEBUG,
        'installed_apps': [
            app for app in settings.INSTALLED_APPS
            if not app.startswith('django.contrib')
        ],
        'channels_configured': 'channels' in settings.INSTALLED_APPS,
        'authentication_backends': [
            backend.__name__ if hasattr(backend, '__name__') else str(backend)
            for backend in settings.AUTHENTICATION_BACKENDS
        ],
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_sessions(request):
    """List all active user sessions."""
    sessions = UserSession.objects.filter(is_active=True).select_related('user').order_by('-last_activity')
    
    session_data = []
    for s in sessions:
        session_data.append({
            'id': str(s.id),
            'userId': str(s.user.id),
            'userName': s.user.full_name.strip() or s.user.username,
            'userEmail': s.user.email,
            'ipAddress': s.ip_address,
            'userAgent': s.user_agent,
            'createdAt': s.created_at.isoformat() if s.created_at else None,
            'lastActivity': s.last_activity.isoformat() if s.last_activity else None,
            'isActive': s.is_active,
        })
    
    return Response(session_data)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_session_detail(request, session_id):
    """Force logout a user session."""
    try:
        session = UserSession.objects.get(id=session_id)
        session.is_active = False
        session.save()
        return Response({'message': 'Session terminated'})
    except UserSession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=404)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_users(request):
    """List all users for IAM management."""
    from django.db.models import Q
    
    search = request.query_params.get('search', '')
    role_filter = request.query_params.get('role', '')
    status_filter = request.query_params.get('status', '')
    
    users = User.objects.all().order_by('-date_joined')
    
    if search:
        users = users.filter(
            Q(email__icontains=search) |
            Q(first_name__icontains=search) |
            Q(last_name__icontains=search) |
            Q(username__icontains=search)
        )
    
    if role_filter:
        users = users.filter(role=role_filter)
    
    if status_filter == 'active':
        users = users.filter(is_active=True)
    elif status_filter == 'inactive':
        users = users.filter(is_active=False)
    
    user_data = []
    for u in users:
        user_roles = []
        for ur in u.user_roles.filter(
            Q(expires_at__isnull=True) | Q(expires_at__gt=timezone.now())
        ).select_related('role'):
            user_roles.append(ur.role.name)
        
        user_data.append({
            'id': str(u.id),
            'email': u.email,
            'username': u.username,
            'firstName': u.first_name,
            'lastName': u.last_name,
            'fullName': u.full_name.strip(),
            'initials': u.initials,
            'avatar': u.avatar.url if u.avatar else None,
            'bio': u.bio,
            'role': u.role,
            'roles': user_roles,
            'isActive': u.is_active,
            'isVerified': u.is_verified,
            'isStaff': u.is_staff,
            'isSuperuser': u.is_superuser,
            'lastActivity': u.last_activity.isoformat() if u.last_activity else None,
            'lastLogin': u.last_login.isoformat() if u.last_login else None,
            'createdAt': u.created_at.isoformat() if u.created_at else None,
        })
    
    return Response(user_data)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAdminUser])
def admin_user_detail(request, user_id):
    """Get, update, or delete a specific user."""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)
    
    if request.method == 'GET':
        return Response({
            'id': str(user.id),
            'email': user.email,
            'username': user.username,
            'firstName': user.first_name,
            'lastName': user.last_name,
            'fullName': user.full_name.strip(),
            'role': user.role,
            'isActive': user.is_active,
            'isVerified': user.is_verified,
            'lastActivity': user.last_activity.isoformat() if user.last_activity else None,
            'createdAt': user.created_at.isoformat() if user.created_at else None,
        })
    
    elif request.method == 'PATCH':
        data = request.data
        if 'firstName' in data:
            user.first_name = data['firstName']
        if 'lastName' in data:
            user.last_name = data['lastName']
        if 'role' in data:
            user.role = data['role']
        if 'isActive' in data:
            user.is_active = data['isActive']
        if 'isVerified' in data:
            user.is_verified = data['isVerified']
        user.save()
        return Response({'message': 'User updated'})
    
    elif request.method == 'DELETE':
        user.is_active = False
        user.save()
        return Response({'message': 'User deactivated'})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_roles(request):
    """List all roles."""
    roles = Role.objects.all().order_by('name')
    role_data = []
    for r in roles:
        role_data.append({
            'id': str(r.id),
            'name': r.name,
            'description': r.description,
            'type': r.type,
            'color': r.color,
            'isActive': r.is_active,
            'isSystem': r.is_system,
            'userCount': r.users.count(),
            'policyCount': r.role_policies.count(),
            'createdAt': r.created_at.isoformat() if r.created_at else None,
        })
    return Response(role_data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_policies(request):
    """List all policies."""
    policies = Policy.objects.all().order_by('name')
    policy_data = []
    for p in policies:
        policy_data.append({
            'id': str(p.id),
            'name': p.name,
            'description': p.description,
            'type': p.type,
            'effect': p.effect,
            'resource': p.resource,
            'actions': p.actions,
            'isActive': p.is_active,
            'isSystem': p.is_system,
            'roleCount': p.roles.count() if hasattr(p, 'roles') else 0,
            'createdAt': p.created_at.isoformat() if p.created_at else None,
        })
    return Response(policy_data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_audit_logs(request):
    """List login audit logs."""
    logs = LoginAttempt.objects.all().order_by('-timestamp')[:200]
    log_data = []
    for log in logs:
        log_data.append({
            'id': str(log.id),
            'email': log.email,
            'ipAddress': log.ip_address,
            'userAgent': log.user_agent,
            'success': log.success,
            'failureReason': log.failure_reason,
            'timestamp': log.timestamp.isoformat() if log.timestamp else None,
        })
    return Response(log_data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_compliance(request):
    """Compliance dashboard data."""
    frameworks = [
        {
            'id': 'pipeda',
            'name': 'PIPEDA',
            'fullName': 'Personal Information Protection and Electronic Documents Act',
            'status': 'compliant',
            'score': 92,
            'totalControls': 10,
            'passedControls': 9,
            'lastAssessed': '2026-07-25',
        },
        {
            'id': 'soc2',
            'name': 'SOC 2 Type II',
            'fullName': 'Service Organization Control 2',
            'status': 'partial',
            'score': 78,
            'totalControls': 18,
            'passedControls': 14,
            'lastAssessed': '2026-07-20',
        },
        {
            'id': 'iso27001',
            'name': 'ISO 27001',
            'fullName': 'ISO/IEC 27001 Information Security',
            'status': 'in_progress',
            'score': 65,
            'totalControls': 25,
            'passedControls': 16,
            'lastAssessed': '2026-07-15',
        },
    ]
    return Response(frameworks)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_billing(request):
    """Billing info stub."""
    return Response({
        'plan': 'enterprise',
        'creditsUsed': 2847,
        'creditsTotal': 3800,
        'creditsRemaining': 953,
        'periodStart': '2026-07-01',
        'periodEnd': '2026-07-31',
        'usage': [],
    })
