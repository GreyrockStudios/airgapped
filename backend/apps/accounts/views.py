from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import login, logout
from django.utils import timezone
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.db import models
from django.conf import settings
import logging

from .models import (
    User, UserProfile, UserSession, LoginAttempt, UserGroup, Role, Policy, RolePolicy, UserRole,
    Team, TeamMembership, TeamRole, TeamChat, TeamChatRead
)
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, UserSerializer,
    UserUpdateSerializer, ChangePasswordSerializer, UserSessionSerializer,
    LoginAttemptSerializer, UserGroupSerializer, UserGroupListSerializer,
    UserGroupMembershipSerializer, RoleSerializer, RoleListSerializer,
    PolicySerializer, PolicyListSerializer, RolePolicySerializer,
    RolePolicyAssignmentSerializer, UserRoleSerializer, UserRoleAssignmentSerializer,
    TeamListSerializer, TeamDetailSerializer, TeamCreateUpdateSerializer,
    TeamMemberManagementSerializer, TeamRoleAssignmentSerializer,
    TeamChatSerializer, TeamChatCreateSerializer
)

logger = logging.getLogger(__name__)


class IsAdminUser(permissions.BasePermission):
    """
    Custom permission to only allow admins to access admin endpoints.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'admin' or request.user.is_staff or request.user.is_superuser)
        )


class UserRegistrationView(APIView):
    """User registration endpoint"""
    
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                with transaction.atomic():
                    user = serializer.save()
                    # Generate JWT tokens
                    refresh = RefreshToken.for_user(user)
                    access_token = refresh.access_token
                    
                    # Log successful registration
                    logger.info(f"User registered successfully: {user.email}")
                    
                    return Response({
                        'message': 'User registered successfully',
                        'user': UserSerializer(user).data,
                        'tokens': {
                            'access': str(access_token),
                            'refresh': str(refresh)
                        }
                    }, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Registration error: {str(e)}")
                return Response({
                    'error': 'Registration failed'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserLoginView(APIView):
    """User login endpoint"""
    
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            
            # Update last activity
            user.last_activity = timezone.now()
            user.save()
            
            # Invalidate existing sessions if single session enforcement is enabled
            if getattr(settings, 'ENFORCE_SINGLE_SESSION', True):
                existing_count = UserSession.objects.filter(
                    user=user,
                    is_active=True
                ).update(is_active=False)
                
                if existing_count > 0:
                    logger.info(f"Invalidated {existing_count} existing sessions for user: {user.email} (single session enforcement)")
            
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            access_token = refresh.access_token
            
            # Create new user session record
            import uuid
            session_key = str(uuid.uuid4())  # Generate shorter unique session key
            ip_address = self.get_client_ip(request)
            user_agent = request.META.get('HTTP_USER_AGENT', '')
            
            # Calculate session expiration (same as refresh token)
            from rest_framework_simplejwt.settings import api_settings
            expires_at = timezone.now() + api_settings.REFRESH_TOKEN_LIFETIME
            
            # Create new session record (existing sessions already invalidated)
            session = UserSession.objects.create(
                user=user,
                session_key=session_key,
                ip_address=ip_address,
                user_agent=user_agent,
                expires_at=expires_at,
                is_active=True
            )
            
            # Log successful login
            LoginAttempt.objects.create(
                email=user.email,
                ip_address=ip_address,
                user_agent=user_agent,
                success=True
            )
            
            logger.info(f"User logged in successfully: {user.email} from {ip_address}")
            
            return Response({
                'message': 'Login successful',
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(access_token),
                    'refresh': str(refresh)
                },
                'session_id': session.id
            }, status=status.HTTP_200_OK)
        
        # Log failed login attempt
        email = request.data.get('email', '')
        LoginAttempt.objects.create(
            email=email,
            ip_address=self.get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            success=False,
            failure_reason='Invalid credentials'
        )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class UserLogoutView(APIView):
    """User logout endpoint"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh_token')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
                
                # Mark user session as inactive
                # Since we're not storing the refresh token as session_key anymore,
                # we'll mark all active sessions for this user as inactive
                UserSession.objects.filter(
                    user=request.user,
                    is_active=True
                ).update(is_active=False)
            
            logout(request)
            logger.info(f"User logged out: {request.user.email}")
            
            return Response({
                'message': 'Logout successful'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Logout error: {str(e)}")
            return Response({
                'error': 'Logout failed'
            }, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """User profile view"""
    
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user


class UserUpdateView(generics.UpdateAPIView):
    """User update view"""
    
    serializer_class = UserUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    """Change password endpoint"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            
            logger.info(f"Password changed for user: {user.email}")
            
            return Response({
                'message': 'Password changed successfully'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserSessionsView(generics.ListAPIView):
    """List user sessions"""
    
    serializer_class = UserSessionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return UserSession.objects.filter(user=self.request.user, is_active=True)


class TerminateSessionView(APIView):
    """Terminate a specific session"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, session_id):
        try:
            session = UserSession.objects.get(
                id=session_id,
                user=request.user,
                is_active=True
            )
            session.is_active = False
            session.save()
            
            logger.info(f"Session terminated for user: {request.user.email}")
            
            return Response({
                'message': 'Session terminated successfully'
            }, status=status.HTTP_200_OK)
        except UserSession.DoesNotExist:
            return Response({
                'error': 'Session not found'
            }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_dashboard_data(request):
    """Get user dashboard data"""
    user = request.user
    
    # Get recent activity
    recent_sessions = UserSession.objects.filter(
        user=user,
        is_active=True
    ).order_by('-last_activity')[:5]
    
    # Get login attempts
    recent_logins = LoginAttempt.objects.filter(
        email=user.email
    ).order_by('-timestamp')[:10]
    
    return Response({
        'user': UserSerializer(user).data,
        'recent_sessions': UserSessionSerializer(recent_sessions, many=True).data,
        'recent_logins': LoginAttemptSerializer(recent_logins, many=True).data,
        'stats': {
            'total_sessions': UserSession.objects.filter(user=user).count(),
            'active_sessions': UserSession.objects.filter(user=user, is_active=True).count(),
            'failed_logins': LoginAttempt.objects.filter(
                email=user.email,
                success=False
            ).count(),
        }
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def verify_user(request):
    """Verify user account"""
    user = request.user
    user.is_verified = True
    user.save()
    
    logger.info(f"User verified: {user.email}")
    
    return Response({
        'message': 'User verified successfully'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_team_members(request):
    """Get team members for sharing functionality"""
    # Get all active users except the current user
    team_members = User.objects.filter(
        is_active=True,
        is_verified=True
    ).exclude(id=request.user.id).order_by('first_name', 'last_name')
    
    # Format the response to match the frontend expectations
    members_data = []
    for user in team_members:
        # Create avatar initials
        avatar = f"{user.first_name[0].upper()}{user.last_name[0].upper()}" if user.first_name and user.last_name else user.username[0:2].upper()
        
        # Map role to display name
        role_display = {
            'analyst': 'Financial Analyst',
            'manager': 'Manager',
            'user': 'Team Member',
            'admin': 'Administrator'
        }.get(user.role, user.role.title())
        
        members_data.append({
            'id': user.id,
            'name': f"{user.first_name} {user.last_name}".strip() or user.username,
            'email': user.email,
            'role': role_display,
            'avatar': avatar,
            'username': user.username
        })
    
    return Response({
        'team_members': members_data
    }, status=status.HTTP_200_OK)


# ============================================================================
# ADMIN USER MANAGEMENT ENDPOINTS
# ============================================================================

class AdminUserListView(generics.ListCreateAPIView):
    """
    Admin endpoint to list all users and create new users
    GET: Returns paginated list of all users
    POST: Creates a new user (admin only)
    """
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        queryset = User.objects.all().order_by('-created_at')
        
        # Filter by search term (name, email, username)
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search) |
                models.Q(email__icontains=search) |
                models.Q(username__icontains=search)
            )
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            if status_filter == 'active':
                queryset = queryset.filter(is_active=True)
            elif status_filter == 'inactive':
                queryset = queryset.filter(is_active=False)
        
        # Filter by role
        role_filter = self.request.query_params.get('role', None)
        if role_filter:
            queryset = queryset.filter(role=role_filter)
        
        return queryset
    
    def create(self, request, *args, **kwargs):
        """Create a new user (admin only)"""
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                with transaction.atomic():
                    user = serializer.save()
                    logger.info(f"User created by admin {request.user.email}: {user.email}")
                    
                    return Response({
                        'message': 'User created successfully',
                        'user': UserSerializer(user).data
                    }, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Admin user creation error: {str(e)}")
                return Response({
                    'error': 'User creation failed'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminUserDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Admin endpoint to manage individual users
    GET: Get user details
    PUT/PATCH: Update user
    DELETE: Delete user
    """
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
    lookup_field = 'id'
    
    def get_queryset(self):
        return User.objects.all()
    
    def update(self, request, *args, **kwargs):
        """Update a user (admin only)"""
        user = self.get_object()
        serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        
        if serializer.is_valid():
            # Handle special admin fields
            if 'role' in request.data:
                user.role = request.data['role']
            if 'is_active' in request.data:
                user.is_active = request.data['is_active']
            if 'is_verified' in request.data:
                user.is_verified = request.data['is_verified']
            
            user = serializer.save()
            logger.info(f"User updated by admin {request.user.email}: {user.email}")
            
            return Response({
                'message': 'User updated successfully',
                'user': UserSerializer(user).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def destroy(self, request, *args, **kwargs):
        """Delete a user (admin only)"""
        user = self.get_object()
        
        # Prevent deleting yourself
        if user.id == request.user.id:
            return Response({
                'error': 'Cannot delete your own account'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Soft delete by deactivating instead of hard delete
        user.is_active = False
        user.save()
        
        logger.info(f"User deactivated by admin {request.user.email}: {user.email}")
        
        return Response({
            'message': 'User deactivated successfully'
        }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_user_bulk_action(request):
    """
    Bulk actions on users (admin only)
    Actions: activate, deactivate, delete
    """
    action = request.data.get('action')
    user_ids = request.data.get('user_ids', [])
    
    if not action or not user_ids:
        return Response({
            'error': 'Action and user_ids are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Get users excluding the current admin
    users = User.objects.filter(id__in=user_ids).exclude(id=request.user.id)
    
    if action == 'activate':
        users.update(is_active=True)
        message = f'{users.count()} users activated'
    elif action == 'deactivate':
        users.update(is_active=False)
        message = f'{users.count()} users deactivated'
    elif action == 'delete':
        users.update(is_active=False)  # Soft delete
        message = f'{users.count()} users deleted'
    else:
        return Response({
            'error': 'Invalid action'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    logger.info(f"Bulk action {action} performed by admin {request.user.email} on {users.count()} users")
    
    return Response({
        'message': message,
        'affected_count': users.count()
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard_stats(request):
    """Get admin dashboard statistics"""
    
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    inactive_users = User.objects.filter(is_active=False).count()
    verified_users = User.objects.filter(is_verified=True).count()
    
    # Users by role
    role_stats = {}
    for role_key, role_name in User._meta.get_field('role').choices:
        role_stats[role_key] = User.objects.filter(role=role_key).count()
    
    # Recent activity
    recent_users = User.objects.order_by('-created_at')[:5]
    recent_logins = LoginAttempt.objects.filter(success=True).order_by('-timestamp')[:10]
    
    return Response({
        'stats': {
            'total_users': total_users,
            'active_users': active_users,
            'inactive_users': inactive_users,
            'verified_users': verified_users,
            'role_distribution': role_stats
        },
        'recent_users': UserSerializer(recent_users, many=True).data,
        'recent_activity': LoginAttemptSerializer(recent_logins, many=True).data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_user_sessions(request):
    """Get all active user sessions (admin only)"""
    
    sessions = UserSession.objects.filter(is_active=True).select_related('user').order_by('-last_activity')
    
    sessions_data = []
    for session in sessions:
        sessions_data.append({
            'id': session.id,
            'user_id': session.user.id,
            'user_name': session.user.full_name,
            'user_email': session.user.email,
            'ip_address': session.ip_address,
            'user_agent': session.user_agent,
            'created_at': session.created_at,
            'last_activity': session.last_activity,
            'expires_at': session.expires_at,
            'is_active': session.is_active
        })
    
    return Response({
        'sessions': sessions_data,
        'total_active_sessions': sessions.count()
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_session_history(request):
    """Get session history with search, filter, and sort capabilities"""
    
    try:
        # Get query parameters
        page = int(request.GET.get('page', 1))
        page_size = int(request.GET.get('page_size', 50))
        search = request.GET.get('search', '').strip()
        sort_by = request.GET.get('sort_by', 'last_activity')  # created_at, last_activity, user_email
        sort_order = request.GET.get('sort_order', 'desc')  # asc, desc
        
        # Filter parameters
        user_email = request.GET.get('user_email', '').strip()
        ip_address = request.GET.get('ip_address', '').strip()
        status_filter = request.GET.get('status', '').strip()  # active, inactive, all
        date_from = request.GET.get('date_from', '').strip()
        date_to = request.GET.get('date_to', '').strip()
        
        # Base queryset - get all sessions (not just active ones)
        queryset = UserSession.objects.select_related('user')
        
        # Apply status filter
        if status_filter == 'active':
            queryset = queryset.filter(is_active=True)
        elif status_filter == 'inactive':
            queryset = queryset.filter(is_active=False)
        # 'all' or empty means no status filter
        
        # Apply search (search across user email, name, IP, user agent)
        if search:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(user__email__icontains=search) |
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(ip_address__icontains=search) |
                Q(user_agent__icontains=search)
            )
        
        # Apply specific filters
        if user_email:
            queryset = queryset.filter(user__email__icontains=user_email)
        
        if ip_address:
            queryset = queryset.filter(ip_address__icontains=ip_address)
        
        # Apply date range filters
        if date_from:
            from django.utils.dateparse import parse_date
            try:
                date_from_parsed = parse_date(date_from)
                if date_from_parsed:
                    queryset = queryset.filter(created_at__date__gte=date_from_parsed)
            except:
                pass
        
        if date_to:
            try:
                date_to_parsed = parse_date(date_to)
                if date_to_parsed:
                    queryset = queryset.filter(created_at__date__lte=date_to_parsed)
            except:
                pass
        
        # Apply sorting
        valid_sort_fields = {
            'created_at': 'created_at',
            'last_activity': 'last_activity', 
            'user_email': 'user__email',
            'ip_address': 'ip_address',
            'user_name': 'user__first_name'
        }
        
        if sort_by in valid_sort_fields:
            sort_field = valid_sort_fields[sort_by]
            if sort_order == 'asc':
                queryset = queryset.order_by(sort_field)
            else:
                queryset = queryset.order_by(f'-{sort_field}')
        else:
            queryset = queryset.order_by('-last_activity')  # default
        
        # Get total count before pagination
        total_count = queryset.count()
        
        # Apply pagination
        start = (page - 1) * page_size
        end = start + page_size
        sessions = queryset[start:end]
        
        # Format session data
        session_data = []
        for session in sessions:
            session_data.append({
                'id': session.id,
                'user_id': session.user.id,
                'user_email': session.user.email,
                'user_name': session.user.full_name,
                'ip_address': session.ip_address,
                'user_agent': session.user_agent,
                'created_at': session.created_at,
                'last_activity': session.last_activity,
                'expires_at': session.expires_at,
                'is_active': session.is_active,
                'duration': (session.last_activity - session.created_at).total_seconds() if session.last_activity and session.created_at else 0
            })
        
        # Calculate pagination info
        total_pages = (total_count + page_size - 1) // page_size
        has_next = page < total_pages
        has_previous = page > 1
        
        return Response({
            'sessions': session_data,
            'pagination': {
                'page': page,
                'page_size': page_size,
                'total_count': total_count,
                'total_pages': total_pages,
                'has_next': has_next,
                'has_previous': has_previous
            },
            'filters': {
                'search': search,
                'sort_by': sort_by,
                'sort_order': sort_order,
                'status': status_filter,
                'user_email': user_email,
                'ip_address': ip_address,
                'date_from': date_from,
                'date_to': date_to
            }
        })
        
    except Exception as e:
        logger.error(f"Error retrieving session history: {str(e)}")
        return Response({
            'error': 'Failed to retrieve session history'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_terminate_session(request, session_id):
    """Terminate any user session (admin only)"""
    
    try:
        session = UserSession.objects.get(id=session_id, is_active=True)
        session.is_active = False
        session.save()
        
        logger.info(f"Session {session_id} terminated by admin {request.user.email} for user {session.user.email}")
        
        return Response({
            'message': f'Session terminated for user {session.user.full_name}',
            'terminated_user': session.user.email
        }, status=status.HTTP_200_OK)
        
    except UserSession.DoesNotExist:
        return Response({
            'error': 'Session not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_terminate_user_sessions(request, user_id):
    """Terminate all sessions for a specific user (admin only)"""
    
    try:
        user = User.objects.get(id=user_id)
        sessions = UserSession.objects.filter(user=user, is_active=True)
        session_count = sessions.count()
        
        sessions.update(is_active=False)
        
        logger.info(f"All sessions terminated by admin {request.user.email} for user {user.email}")
        
        return Response({
            'message': f'All {session_count} sessions terminated for user {user.full_name}',
            'terminated_sessions_count': session_count,
            'user': user.email
        }, status=status.HTTP_200_OK)
        
    except User.DoesNotExist:
        return Response({
            'error': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def session_status(request):
    """Get current session status and inactivity information"""
    
    try:
        now = timezone.now()
        user = request.user
        
        # Get session settings
        inactivity_timeout = getattr(
            settings, 
            'SESSION_INACTIVITY_TIMEOUT', 
            timezone.timedelta(minutes=30)
        )
        warning_time = getattr(
            settings,
            'SESSION_WARNING_TIME',
            timezone.timedelta(minutes=5)
        )
        
        # Find user's most recent active session
        active_session = UserSession.objects.filter(
            user=user,
            is_active=True
        ).order_by('-last_activity').first()
        
        # Calculate time remaining
        if user.last_activity:
            time_since_activity = now - user.last_activity
            time_remaining = inactivity_timeout - time_since_activity
            
            # Check if session should be expired
            if time_remaining.total_seconds() <= 0:
                # Mark sessions as inactive
                UserSession.objects.filter(
                    user=user,
                    is_active=True
                ).update(is_active=False)
                
                return Response({
                    'session_expired': True,
                    'message': 'Session has expired due to inactivity'
                }, status=status.HTTP_401_UNAUTHORIZED)
            
            # Check if warning should be shown
            show_warning = time_remaining <= warning_time
            
        else:
            # No last activity recorded, assume session is fresh
            time_remaining = inactivity_timeout
            show_warning = False
        
        response_data = {
            'session_active': True,
            'user_id': user.id,
            'user_email': user.email,
            'last_activity': user.last_activity,
            'time_remaining_seconds': int(time_remaining.total_seconds()),
            'time_remaining_minutes': int(time_remaining.total_seconds() / 60),
            'show_warning': show_warning,
            'warning_threshold_minutes': int(warning_time.total_seconds() / 60),
            'inactivity_timeout_minutes': int(inactivity_timeout.total_seconds() / 60)
        }
        
        # Add session info if available
        if active_session:
            response_data.update({
                'session_id': active_session.id,
                'session_created': active_session.created_at,
                'session_last_activity': active_session.last_activity,
                'session_ip': active_session.ip_address
            })
        
        return Response(response_data, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Error checking session status: {str(e)}")
        return Response({
            'error': 'Failed to check session status'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def extend_session(request):
    """Extend user session by updating last activity"""
    
    try:
        now = timezone.now()
        user = request.user
        
        # Update user's last activity
        user.last_activity = now
        user.save(update_fields=['last_activity'])
        
        # Update active session's last activity
        UserSession.objects.filter(
            user=user,
            is_active=True
        ).update(last_activity=now)
        
        logger.info(f"Session extended for user: {user.email}")
        
        # Get updated timeout info
        inactivity_timeout = getattr(
            settings, 
            'SESSION_INACTIVITY_TIMEOUT', 
            timezone.timedelta(minutes=30)
        )
        
        return Response({
            'session_extended': True,
            'last_activity': now,
            'time_remaining_seconds': int(inactivity_timeout.total_seconds()),
            'message': 'Session successfully extended'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Error extending session: {str(e)}")
        return Response({
            'error': 'Failed to extend session'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def session_settings(request):
    """Get session timeout settings for frontend configuration"""
    
    inactivity_timeout = getattr(
        settings, 
        'SESSION_INACTIVITY_TIMEOUT', 
        timezone.timedelta(minutes=30)
    )
    warning_time = getattr(
        settings,
        'SESSION_WARNING_TIME',
        timezone.timedelta(minutes=5)
    )
    
    return Response({
        'inactivity_timeout_seconds': int(inactivity_timeout.total_seconds()),
        'inactivity_timeout_minutes': int(inactivity_timeout.total_seconds() / 60),
        'warning_time_seconds': int(warning_time.total_seconds()),
        'warning_time_minutes': int(warning_time.total_seconds() / 60),
        'activity_tracking_enabled': getattr(settings, 'SESSION_ACTIVITY_TRACKING', True),
        'enforce_single_session': getattr(settings, 'ENFORCE_SINGLE_SESSION', True)
    }, status=status.HTTP_200_OK)


# ============================================================================
# USER GROUP VIEWS
# ============================================================================

class UserGroupListCreateView(generics.ListCreateAPIView):
    """List all user groups or create a new group"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return UserGroup.objects.all().order_by('name')
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return UserGroupListSerializer
        return UserGroupSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class UserGroupDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a user group"""
    
    queryset = UserGroup.objects.all()
    serializer_class = UserGroupSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_permissions(self):
        """Only allow group creators or admins to modify/delete groups"""
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticated()]


class UserGroupMembersView(APIView):
    """Manage group membership - add/remove users from groups"""
    
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    def get(self, request, pk):
        """Get group members and available users"""
        group = get_object_or_404(UserGroup, pk=pk)
        
        # Get current members
        members = group.members.all()
        members_serializer = UserSerializer(members, many=True)
        
        # Get available users (not in this group)
        available_users = User.objects.exclude(user_groups=group).filter(is_active=True)
        available_serializer = UserSerializer(available_users, many=True)
        
        return Response({
            'group': UserGroupSerializer(group).data,
            'members': members_serializer.data,
            'available_users': available_serializer.data
        })
    
    def post(self, request, pk):
        """Add or remove users from group"""
        group = get_object_or_404(UserGroup, pk=pk)
        serializer = UserGroupMembershipSerializer(data=request.data)
        
        if serializer.is_valid():
            user_ids = serializer.validated_data['user_ids']
            action = serializer.validated_data['action']
            
            users = User.objects.filter(id__in=user_ids, is_active=True)
            
            if action == 'add':
                group.members.add(*users)
                message = f"Added {users.count()} users to group '{group.name}'"
            elif action == 'remove':
                group.members.remove(*users)
                message = f"Removed {users.count()} users from group '{group.name}'"
            
            # Log the action
            logger.info(f"User {request.user.email} {action}ed users {user_ids} to/from group {group.name}")
            
            return Response({
                'message': message,
                'group': UserGroupSerializer(group).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_groups_for_user(request, user_id):
    """Get all groups that a specific user belongs to"""
    user = get_object_or_404(User, pk=user_id)
    groups = user.user_groups.all()
    serializer = UserGroupListSerializer(groups, many=True)
    
    return Response({
        'user': UserSerializer(user).data,
        'groups': serializer.data
    }, status=status.HTTP_200_OK)


# ============================================================================
# ROLE VIEWS
# ============================================================================

class RoleListCreateView(generics.ListCreateAPIView):
    """List all roles or create a new role"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Role.objects.all().order_by('name')
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return RoleListSerializer
        return RoleSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class RoleDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a role"""
    
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_permissions(self):
        """Only allow role creators or admins to modify/delete roles"""
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticated()]
    
    def delete(self, request, *args, **kwargs):
        """Prevent deletion of system roles"""
        role = self.get_object()
        if role.is_system:
            return Response(
                {'error': 'System roles cannot be deleted'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().delete(request, *args, **kwargs)


class RolePoliciesView(APIView):
    """Manage role policies - assign/remove policies from roles"""
    
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    def get(self, request, pk):
        """Get role policies and available policies"""
        role = get_object_or_404(Role, pk=pk)
        
        # Get current policies
        role_policies = RolePolicy.objects.filter(role=role)
        current_policies = [rp.policy for rp in role_policies]
        policies_serializer = PolicyListSerializer(current_policies, many=True)
        
        # Get available policies (not assigned to this role)
        available_policies = Policy.objects.exclude(policy_roles__role=role).filter(is_active=True)
        available_serializer = PolicyListSerializer(available_policies, many=True)
        
        return Response({
            'role': RoleSerializer(role).data,
            'assigned_policies': policies_serializer.data,
            'available_policies': available_serializer.data
        })
    
    def post(self, request, pk):
        """Assign or remove policies from role"""
        role = get_object_or_404(Role, pk=pk)
        serializer = RolePolicyAssignmentSerializer(data=request.data)
        
        if serializer.is_valid():
            policy_ids = serializer.validated_data['policy_ids']
            action = serializer.validated_data['action']
            
            policies = Policy.objects.filter(id__in=policy_ids, is_active=True)
            
            if action == 'assign':
                for policy in policies:
                    RolePolicy.objects.get_or_create(
                        role=role,
                        policy=policy,
                        defaults={'assigned_by': request.user}
                    )
                message = f"Assigned {policies.count()} policies to role '{role.name}'"
            elif action == 'remove':
                RolePolicy.objects.filter(role=role, policy__in=policies).delete()
                message = f"Removed {policies.count()} policies from role '{role.name}'"
            
            # Log the action
            logger.info(f"User {request.user.email} {action}ed policies {policy_ids} to/from role {role.name}")
            
            return Response({
                'message': message,
                'role': RoleSerializer(role).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RoleUsersView(APIView):
    """Manage role users - assign/remove users from roles"""
    
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    def get(self, request, pk):
        """Get role users and available users"""
        role = get_object_or_404(Role, pk=pk)
        
        # Get current users
        role_users = UserRole.objects.filter(role=role)
        current_users = [ru.user for ru in role_users]
        users_serializer = UserSerializer(current_users, many=True)
        
        # Get available users (not assigned to this role)
        available_users = User.objects.exclude(user_roles__role=role).filter(is_active=True)
        available_serializer = UserSerializer(available_users, many=True)
        
        return Response({
            'role': RoleSerializer(role).data,
            'assigned_users': users_serializer.data,
            'available_users': available_serializer.data
        })
    
    def post(self, request, pk):
        """Assign or remove users from role"""
        role = get_object_or_404(Role, pk=pk)
        serializer = UserRoleAssignmentSerializer(data=request.data)
        
        if serializer.is_valid():
            user_ids = serializer.validated_data['user_ids']
            action = serializer.validated_data['action']
            expires_at = serializer.validated_data.get('expires_at')
            
            users = User.objects.filter(id__in=user_ids, is_active=True)
            
            if action == 'assign':
                for user in users:
                    UserRole.objects.get_or_create(
                        user=user,
                        role=role,
                        defaults={
                            'assigned_by': request.user,
                            'expires_at': expires_at
                        }
                    )
                message = f"Assigned {users.count()} users to role '{role.name}'"
            elif action == 'remove':
                UserRole.objects.filter(role=role, user__in=users).delete()
                message = f"Removed {users.count()} users from role '{role.name}'"
            
            # Log the action
            logger.info(f"User {request.user.email} {action}ed users {user_ids} to/from role {role.name}")
            
            return Response({
                'message': message,
                'role': RoleSerializer(role).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# POLICY VIEWS
# ============================================================================

class PolicyListCreateView(generics.ListCreateAPIView):
    """List all policies or create a new policy"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Policy.objects.all().order_by('name')
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return PolicyListSerializer
        return PolicySerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class PolicyDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a policy"""
    
    queryset = Policy.objects.all()
    serializer_class = PolicySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_permissions(self):
        """Only allow policy creators or admins to modify/delete policies"""
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticated()]
    
    def delete(self, request, *args, **kwargs):
        """Prevent deletion of system policies"""
        policy = self.get_object()
        if policy.is_system:
            return Response(
                {'error': 'System policies cannot be deleted'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().delete(request, *args, **kwargs)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_roles_for_user(request, user_id):
    """Get all roles that a specific user has"""
    user = get_object_or_404(User, pk=user_id)
    user_roles = UserRole.objects.filter(user=user)
    roles = [ur.role for ur in user_roles]
    serializer = RoleListSerializer(roles, many=True)
    
    return Response({
        'user': UserSerializer(user).data,
        'roles': serializer.data
    }, status=status.HTTP_200_OK)


# ============================================================================
# TEAM VIEWS
# ============================================================================

class TeamListCreateView(generics.ListCreateAPIView):
    """List all teams or create a new team"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """Filter teams based on privacy level and user access"""
        user = self.request.user
        
        # Admins can see all teams
        if user.role == 'admin' or user.is_staff:
            return Team.objects.all()
        
        # Regular users can see:
        # - Public teams
        # - Private teams they're members of
        # - Teams they own
        return Team.objects.filter(
            models.Q(privacy_level='public') |
            models.Q(members=user) |
            models.Q(owner=user) |
            models.Q(admins=user)
        ).distinct()
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return TeamListSerializer
        return TeamCreateUpdateSerializer
    
    def perform_create(self, serializer):
        """Create team and add creator as owner"""
        team = serializer.save()
        # Add creator as a member with admin privileges
        TeamMembership.objects.create(
            team=team,
            user=self.request.user,
            role='lead',
            can_invite_members=True,
            can_manage_chat=True,
            can_share_files=True
        )


class TeamDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a team"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """Filter teams based on user access"""
        user = self.request.user
        
        # Admins can access all teams
        if user.role == 'admin' or user.is_staff:
            return Team.objects.all()
        
        # Regular users can access teams they have access to
        return Team.objects.filter(
            models.Q(privacy_level='public') |
            models.Q(members=user) |
            models.Q(owner=user) |
            models.Q(admins=user)
        ).distinct()
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return TeamDetailSerializer
        return TeamCreateUpdateSerializer
    
    def get_permissions(self):
        """Only allow team owners, admins, or system admins to modify/delete teams"""
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [permissions.IsAuthenticated(), self.IsTeamAdminOrOwner()]
        return [permissions.IsAuthenticated()]
    
    class IsTeamAdminOrOwner(permissions.BasePermission):
        """Custom permission for team modification"""
        def has_object_permission(self, request, view, obj):
            user = request.user
            return (
                user.role == 'admin' or 
                user.is_staff or 
                obj.owner == user or 
                user in obj.admins.all()
            )


class TeamMembersView(APIView):
    """Manage team members"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, pk):
        """Get team members"""
        team = get_object_or_404(Team, pk=pk)
        
        # Check if user has access to view team members
        if not self._has_team_access(request.user, team):
            return Response(
                {'error': 'You do not have permission to view this team'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        memberships = TeamMembership.objects.filter(team=team)
        members_data = []
        
        for membership in memberships:
            member_data = {
                'id': membership.user.id,
                'full_name': membership.user.full_name,
                'email': membership.user.email,
                'role': membership.role,
                'permissions': {
                    'can_invite_members': membership.can_invite_members,
                    'can_manage_chat': membership.can_manage_chat,
                    'can_share_files': membership.can_share_files,
                },
                'joined_at': membership.joined_at,
                'invited_by': membership.invited_by.full_name if membership.invited_by else None
            }
            members_data.append(member_data)
        
        return Response({
            'team': TeamListSerializer(team).data,
            'members': members_data
        }, status=status.HTTP_200_OK)
    
    def post(self, request, pk):
        """Add or remove team members"""
        team = get_object_or_404(Team, pk=pk)
        
        # Check if user has permission to manage members
        if not self._can_manage_members(request.user, team):
            return Response(
                {'error': 'You do not have permission to manage team members'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = TeamMemberManagementSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        user_ids = data['user_ids']
        action = data['action']
        
        try:
            with transaction.atomic():
                if action == 'add':
                    added_users = []
                    for user_id in user_ids:
                        user = get_object_or_404(User, pk=user_id)
                        
                        # Check if user is already a member
                        if TeamMembership.objects.filter(team=team, user=user).exists():
                            continue
                        
                        # Create membership
                        permissions = data.get('permissions', {})
                        membership = TeamMembership.objects.create(
                            team=team,
                            user=user,
                            role=data.get('role', 'member'),
                            can_invite_members=permissions.get('can_invite_members', False),
                            can_manage_chat=permissions.get('can_manage_chat', False),
                            can_share_files=permissions.get('can_share_files', True),
                            invited_by=request.user
                        )
                        added_users.append(user.full_name)
                    
                    return Response({
                        'message': f'Successfully added {len(added_users)} members to team',
                        'added_users': added_users
                    }, status=status.HTTP_200_OK)
                
                elif action == 'remove':
                    removed_users = []
                    for user_id in user_ids:
                        user = get_object_or_404(User, pk=user_id)
                        
                        # Don't allow removing the team owner
                        if user == team.owner:
                            continue
                        
                        # Remove membership
                        membership = TeamMembership.objects.filter(team=team, user=user).first()
                        if membership:
                            membership.delete()
                            removed_users.append(user.full_name)
                    
                    return Response({
                        'message': f'Successfully removed {len(removed_users)} members from team',
                        'removed_users': removed_users
                    }, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': f'Failed to manage team members: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def _has_team_access(self, user, team):
        """Check if user has access to view team"""
        return (
            user.role == 'admin' or
            user.is_staff or
            team.privacy_level == 'public' or
            team.owner == user or
            user in team.admins.all() or
            user in team.members.all()
        )
    
    def _can_manage_members(self, user, team):
        """Check if user can manage team members"""
        if user.role == 'admin' or user.is_staff or team.owner == user or user in team.admins.all():
            return True
        
        # Check if user is a member with invite permissions
        membership = TeamMembership.objects.filter(team=team, user=user).first()
        return membership and membership.can_invite_members


class TeamRolesView(APIView):
    """Manage team role assignments"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, pk):
        """Get team role assignments"""
        team = get_object_or_404(Team, pk=pk)
        
        # Check if user has access to view team roles
        if not self._has_team_access(request.user, team):
            return Response(
                {'error': 'You do not have permission to view this team'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        team_roles = TeamRole.objects.filter(team=team)
        serializer = TeamRoleSerializer(team_roles, many=True)
        
        return Response({
            'team': TeamListSerializer(team).data,
            'roles': serializer.data
        }, status=status.HTTP_200_OK)
    
    def post(self, request, pk):
        """Assign or remove roles from team"""
        team = get_object_or_404(Team, pk=pk)
        
        # Check if user has permission to manage roles
        if not self._can_manage_roles(request.user, team):
            return Response(
                {'error': 'You do not have permission to manage team roles'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = TeamRoleAssignmentSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        role_ids = data['role_ids']
        action = data['action']
        
        try:
            with transaction.atomic():
                if action == 'assign':
                    assigned_roles = []
                    for role_id in role_ids:
                        role = get_object_or_404(Role, pk=role_id)
                        
                        # Check if role is already assigned
                        if TeamRole.objects.filter(team=team, role=role).exists():
                            continue
                        
                        # Create team role assignment
                        team_role = TeamRole.objects.create(
                            team=team,
                            role=role,
                            assigned_by=request.user,
                            applies_to_all_members=data.get('applies_to_all_members', True)
                        )
                        
                        # Add specific members if not applying to all
                        if not data.get('applies_to_all_members', True):
                            specific_member_ids = data.get('specific_member_ids', [])
                            for member_id in specific_member_ids:
                                member = get_object_or_404(User, pk=member_id)
                                if team.members.filter(id=member_id).exists():
                                    team_role.specific_members.add(member)
                        
                        assigned_roles.append(role.name)
                    
                    return Response({
                        'message': f'Successfully assigned {len(assigned_roles)} roles to team',
                        'assigned_roles': assigned_roles
                    }, status=status.HTTP_200_OK)
                
                elif action == 'remove':
                    removed_roles = []
                    for role_id in role_ids:
                        role = get_object_or_404(Role, pk=role_id)
                        
                        # Remove team role assignment
                        team_role = TeamRole.objects.filter(team=team, role=role).first()
                        if team_role:
                            team_role.delete()
                            removed_roles.append(role.name)
                    
                    return Response({
                        'message': f'Successfully removed {len(removed_roles)} roles from team',
                        'removed_roles': removed_roles
                    }, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': f'Failed to manage team roles: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def _has_team_access(self, user, team):
        """Check if user has access to view team"""
        return (
            user.role == 'admin' or
            user.is_staff or
            team.privacy_level == 'public' or
            team.owner == user or
            user in team.admins.all() or
            user in team.members.all()
        )
    
    def _can_manage_roles(self, user, team):
        """Check if user can manage team roles"""
        return (
            user.role == 'admin' or
            user.is_staff or
            team.owner == user or
            user in team.admins.all()
        )


class TeamChatView(generics.ListCreateAPIView):
    """List team chat messages or create a new message"""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """Get chat messages for the team"""
        team_id = self.kwargs['pk']
        team = get_object_or_404(Team, pk=team_id)
        
        # Check if user has access to team chat
        if not self._has_chat_access(self.request.user, team):
            return TeamChat.objects.none()
        
        return TeamChat.objects.filter(team=team).order_by('-created_at')
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return TeamChatSerializer
        return TeamChatCreateSerializer
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['team_id'] = self.kwargs['pk']
        return context
    
    def perform_create(self, serializer):
        """Create chat message and mark as read by sender"""
        team_id = self.kwargs['pk']
        team = get_object_or_404(Team, pk=team_id)
        
        # Check if user has chat access
        if not self._has_chat_access(self.request.user, team):
            raise permissions.PermissionDenied('You do not have permission to post in this team chat')
        
        # Check if chat is enabled for the team
        if not team.chat_enabled:
            raise permissions.PermissionDenied('Chat is disabled for this team')
        
        message = serializer.save(team=team, sender=self.request.user)
        
        # Mark message as read by sender
        TeamChatRead.objects.create(message=message, user=self.request.user)
    
    def _has_chat_access(self, user, team):
        """Check if user has access to team chat"""
        return (
            user.role == 'admin' or
            user.is_staff or
            team.owner == user or
            user in team.admins.all() or
            user in team.members.all()
        )
