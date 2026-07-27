from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum, Q
from apps.chat.models import ChatSession, ChatMessage
from apps.projects.models import Project
from apps.files.models import FileUpload

User = get_user_model()


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics"""
    user = request.user
    
    # Chat statistics
    chat_sessions = ChatSession.objects.filter(user=user).count()
    total_messages = ChatMessage.objects.filter(session__user=user).count()
    active_chats = ChatSession.objects.filter(user=user, is_active=True).count()
    
    # Project statistics
    owned_projects = Project.objects.filter(owner=user).count()
    collaborated_projects = Project.objects.filter(collaborators=user).count()
    
    # File statistics
    uploaded_files = FileUpload.objects.filter(user=user).count()
    total_file_size = FileUpload.objects.filter(user=user).aggregate(
        total_size=Sum('file_size')
    )['total_size'] or 0
    
    return Response({
        'chat': {
            'total_sessions': chat_sessions,
            'total_messages': total_messages,
            'active_sessions': active_chats,
        },
        'projects': {
            'owned': owned_projects,
            'collaborated': collaborated_projects,
            'total': owned_projects + collaborated_projects,
        },
        'files': {
            'uploaded': uploaded_files,
            'total_size': total_file_size,
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recent_activity(request):
    """Get recent activity"""
    user = request.user
    
    # Recent chat sessions
    recent_chats = ChatSession.objects.filter(user=user).order_by('-last_message_at')[:5]
    
    # Recent projects
    recent_projects = Project.objects.filter(
        Q(owner=user) | Q(collaborators=user)
    ).distinct().order_by('-updated_at')[:5]
    
    # Recent files
    recent_files = FileUpload.objects.filter(user=user).order_by('-uploaded_at')[:5]
    
    return Response({
        'recent_chats': [
            {
                'id': str(chat.id),
                'title': chat.title,
                'last_message_at': chat.last_message_at,
                'message_count': chat.messages.count()
            }
            for chat in recent_chats
        ],
        'recent_projects': [
            {
                'id': str(project.id),
                'name': project.name,
                'status': project.status,
                'updated_at': project.updated_at
            }
            for project in recent_projects
        ],
        'recent_files': [
            {
                'id': str(file.id),
                'filename': file.filename,
                'file_size': file.file_size,
                'uploaded_at': file.uploaded_at
            }
            for file in recent_files
        ]
    })

