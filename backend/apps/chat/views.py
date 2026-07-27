from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.http import JsonResponse
from .services import get_ai_service_status, generate_chat_summary, generate_key_topics
from .models import ChatSession, ChatMessage, SharedChat
from django.contrib.auth import get_user_model
import logging

User = get_user_model()

logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
async def ai_service_health(request):
    """Check AI service health status"""
    try:
        health_status = await get_ai_service_status()
        return JsonResponse(health_status)
    except Exception as e:
        logger.error(f"Error checking AI service health: {str(e)}")
        return JsonResponse({
            "status": "error",
            "error": str(e)
        }, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_sessions(request):
    """Get user's chat sessions"""
    from .models import ChatSession
    
    try:
        sessions = ChatSession.objects.filter(
            user=request.user,
            is_active=True
        ).order_by('-last_message_at', '-created_at')[:20]
        
        sessions_data = []
        for session in sessions:
            # Get the latest message for preview
            latest_message = session.messages.first()
            
            sessions_data.append({
                'id': str(session.id),
                'title': session.title,
                'reference_id': session.reference_id,
                'model': session.model,
                'pinned': session.pinned,
                'is_active': session.is_active,
                'is_shared': session.is_shared,
                'created_at': session.created_at.isoformat(),
                'updated_at': session.updated_at.isoformat(),
                'last_message_at': session.last_message_at.isoformat() if session.last_message_at else None,
                'message_count': session.messages.count(),
                'preview': latest_message.content[:100] + '...' if latest_message and len(latest_message.content) > 100 else latest_message.content if latest_message else ''
            })
        
        return Response({
            'sessions': sessions_data,
            'total': len(sessions_data)
        })
        
    except Exception as e:
        logger.error(f"Error fetching chat sessions: {str(e)}")
        return Response({
            'error': 'Failed to fetch chat sessions'
        }, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_chat_session(request):
    """Create a new chat session"""
    from .models import ChatSession
    
    try:
        title = request.data.get('title', '')
        model = request.data.get('model', 'llama3')
        
        session = ChatSession.objects.create(
            user=request.user,
            title=title,
            model=model
        )
        
        return Response({
            'id': str(session.id),
            'title': session.title,
            'model': session.model,
            'pinned': session.pinned,
            'reference_id': session.reference_id,
            'created_at': session.created_at.isoformat()
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        logger.error(f"Error creating chat session: {str(e)}")
        return Response({
            'error': 'Failed to create chat session'
        }, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_messages(request, session_id):
    """Get messages for a chat session"""
    from .models import ChatSession, ChatMessage
    
    try:
        session = ChatSession.objects.get(
            id=session_id,
            user=request.user
        )
        
        messages = session.messages.order_by('created_at')
        
        messages_data = []
        for message in messages:
            messages_data.append({
                'id': str(message.id),
                'content': message.content,
                'message_type': message.message_type,
                'created_at': message.created_at.isoformat(),
                'user': {
                    'id': 'ai' if message.message_type == 'assistant' else request.user.id,
                    'name': 'AI Assistant' if message.message_type == 'assistant' else request.user.full_name,
                    'initials': 'AI' if message.message_type == 'assistant' else request.user.initials
                }
            })
        
        return Response({
            'session': {
                'id': str(session.id),
                'title': session.title,
                'created_at': session.created_at.isoformat()
            },
            'messages': messages_data,
            'total': len(messages_data)
        })
        
    except ChatSession.DoesNotExist:
        return Response({
            'error': 'Chat session not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error fetching chat messages: {str(e)}")
        return Response({
            'error': 'Failed to fetch chat messages'
        }, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_session_summary(request, session_id):
    """Generate AI summary for a chat session"""
    from .models import ChatSession
    import asyncio
    from asgiref.sync import async_to_sync
    
    try:
        # Get the chat session
        session = ChatSession.objects.get(id=session_id, user=request.user)
        
        # Get all messages for the session
        messages = session.messages.order_by('created_at')
        
        # Format messages for summary generation
        chat_history = []
        for msg in messages:
            chat_history.append({
                'message_type': msg.message_type,
                'content': msg.content,
                'created_at': msg.created_at.isoformat()
            })
        
        # Generate summary and key topics asynchronously
        async def generate_summary_data():
            summary = await generate_chat_summary(chat_history)
            topics = await generate_key_topics(chat_history)
            return summary, topics
        
        # Run async function in sync context
        summary, topics = async_to_sync(generate_summary_data)()
        
        return Response({
            'session_id': str(session.id),
            'title': session.title,
            'summary': summary,
            'key_topics': topics,
            'message_count': len(chat_history),
            'created_at': session.created_at.isoformat(),
            'last_message_at': session.last_message_at.isoformat() if session.last_message_at else None
        })
        
    except ChatSession.DoesNotExist:
        return Response({
            'error': 'Chat session not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error generating chat summary: {str(e)}")
        return Response({
            'error': 'Failed to generate chat summary'
        }, status=500)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def chat_session_detail(request, session_id):
    """Get or update a chat session"""
    from .models import ChatSession

    try:
        session = ChatSession.objects.get(id=session_id, user=request.user)
    except ChatSession.DoesNotExist:
        return Response({'error': 'Chat session not found'}, status=404)

    if request.method == 'GET':
        latest_message = session.messages.first()
        return Response({
            'id': str(session.id),
            'title': session.title,
            'reference_id': session.reference_id,
            'model': session.model,
            'pinned': session.pinned,
            'is_active': session.is_active,
            'is_shared': session.is_shared,
            'created_at': session.created_at.isoformat(),
            'updated_at': session.updated_at.isoformat(),
            'last_message_at': session.last_message_at.isoformat() if session.last_message_at else None,
            'message_count': session.messages.count(),
            'last_message': latest_message.content[:100] + '...' if latest_message and len(latest_message.content) > 100 else (latest_message.content if latest_message else ''),
        })

    # PATCH
    title = request.data.get('title')
    pinned = request.data.get('pinned')

    if title is not None:
        title = str(title).strip()
        if not title:
            return Response({'error': 'Title cannot be empty'}, status=400)
        if len(title) > 200:
            return Response({'error': 'Title too long (max 200 characters)'}, status=400)
        session.title = title

    if pinned is not None:
        session.pinned = bool(pinned)

    session.save()

    return Response({
        'id': str(session.id),
        'title': session.title,
        'pinned': session.pinned,
        'model': session.model,
        'updated_at': session.updated_at.isoformat(),
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_session_title(request, session_id):
    """Update the title of a chat session"""
    from .models import ChatSession
    
    try:
        # Get the chat session
        session = ChatSession.objects.get(id=session_id, user=request.user)
        
        # Get new title from request
        new_title = request.data.get('title', '').strip()
        
        if not new_title:
            return Response({
                'error': 'Title cannot be empty'
            }, status=400)
        
        if len(new_title) > 200:
            return Response({
                'error': 'Title too long (max 200 characters)'
            }, status=400)
        
        # Update the title
        session.title = new_title
        session.save()
        
        return Response({
            'id': str(session.id),
            'title': session.title,
            'updated_at': session.updated_at.isoformat()
        })
        
    except ChatSession.DoesNotExist:
        return Response({
            'error': 'Chat session not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error updating chat session title: {str(e)}")
        return Response({
            'error': 'Failed to update title'
        }, status=500)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_session(request, session_id):
    """Delete a chat session and all its messages"""
    from .models import ChatSession
    
    try:
        # Get the chat session
        session = ChatSession.objects.get(id=session_id, user=request.user)
        
        # Delete the session (messages will be deleted via CASCADE)
        session.delete()
        
        return Response({
            'message': 'Chat session deleted successfully'
        }, status=204)
        
    except ChatSession.DoesNotExist:
        return Response({
            'error': 'Chat session not found'
        }, status=404)
    except Exception as e:
        logger.error(f"Error deleting chat session: {str(e)}")
        return Response({
            'error': 'Failed to delete chat session'
        }, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_shared_chats(request):
    """Get chats shared with and by the current user"""
    try:
        # Get chats shared BY the current user (Shared To tab)
        shared_by_me = SharedChat.objects.filter(
            shared_by=request.user,
            is_active=True
        ).select_related('session', 'shared_with').prefetch_related('session__messages')
        
        # Get chats shared TO the current user (Shared From tab)  
        shared_to_me = SharedChat.objects.filter(
            shared_with=request.user,
            is_active=True
        ).select_related('session', 'shared_by').prefetch_related('session__messages')
        
        # Group shared_by_me by session (for Shared To tab - chats I shared with others)
        shared_to_grouped = {}
        for shared_chat in shared_by_me:
            if not shared_chat.is_expired:
                session_id = str(shared_chat.session.id)
                if session_id not in shared_to_grouped:
                    # Get latest message for preview
                    latest_message = shared_chat.session.messages.first()
                    
                    shared_to_grouped[session_id] = {
                        'id': session_id,
                        'title': shared_chat.session.title,
                        'reference_id': shared_chat.session.reference_id,
                        'created_at': shared_chat.session.created_at.isoformat(),
                        'last_message_at': shared_chat.session.last_message_at.isoformat() if shared_chat.session.last_message_at else None,
                        'shared_with': [],
                        'shared_at': shared_chat.shared_at.isoformat(),
                        'message_count': shared_chat.session.messages.count(),
                        'preview': latest_message.content[:100] + '...' if latest_message and len(latest_message.content) > 100 else latest_message.content if latest_message else '',
                        'total_recipients': 0
                    }
                
                # Add recipient to the list
                shared_to_grouped[session_id]['shared_with'].append({
                    'name': shared_chat.shared_with.get_full_name(),
                    'email': shared_chat.shared_with.email,
                    'avatar': f"{shared_chat.shared_with.first_name[0]}{shared_chat.shared_with.last_name[0]}" if shared_chat.shared_with.first_name and shared_chat.shared_with.last_name else shared_chat.shared_with.username[:2],
                    'expires_at': shared_chat.expires_at.isoformat() if shared_chat.expires_at else None,
                    'days_remaining': shared_chat.days_remaining,
                    'allow_reshare': shared_chat.allow_reshare,
                    'last_accessed': shared_chat.last_accessed.isoformat() if shared_chat.last_accessed else None
                })
                shared_to_grouped[session_id]['total_recipients'] += 1
        
        # Format shared from data (chats shared with me by others)
        shared_from_data = []
        for shared_chat in shared_to_me:
            if not shared_chat.is_expired:
                # Get latest message for preview
                latest_message = shared_chat.session.messages.first()
                
                shared_from_data.append({
                    'id': str(shared_chat.session.id),
                    'title': shared_chat.session.title,
                    'reference_id': shared_chat.session.reference_id,
                    'created_at': shared_chat.session.created_at.isoformat(),
                    'last_message_at': shared_chat.session.last_message_at.isoformat() if shared_chat.session.last_message_at else None,
                    'shared_by': {
                        'name': shared_chat.shared_by.get_full_name(),
                        'email': shared_chat.shared_by.email,
                        'avatar': f"{shared_chat.shared_by.first_name[0]}{shared_chat.shared_by.last_name[0]}" if shared_chat.shared_by.first_name and shared_chat.shared_by.last_name else shared_chat.shared_by.username[:2]
                    },
                    'shared_at': shared_chat.shared_at.isoformat(),
                    'expires_at': shared_chat.expires_at.isoformat() if shared_chat.expires_at else None,
                    'days_remaining': shared_chat.days_remaining,
                    'allow_reshare': shared_chat.allow_reshare,
                    'message_count': shared_chat.session.messages.count(),
                    'preview': latest_message.content[:100] + '...' if latest_message and len(latest_message.content) > 100 else latest_message.content if latest_message else '',
                    'last_accessed': shared_chat.last_accessed.isoformat() if shared_chat.last_accessed else None
                })
        
        return Response({
            'shared_to': list(shared_to_grouped.values()),
            'shared_from': shared_from_data
        })
        
    except Exception as e:
        logger.error(f"Error getting shared chats: {str(e)}")
        return Response({
            'error': 'Failed to get shared chats'
        }, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def share_chat(request, session_id):
    """Share a chat session with other users"""
    try:
        # Get the chat session
        session = ChatSession.objects.get(id=session_id, user=request.user)
        
        # Get sharing parameters
        recipient_ids = request.data.get('recipients', [])
        duration_days = int(request.data.get('duration', 90))
        allow_reshare = request.data.get('allow_reshare', False)
        
        if not recipient_ids:
            return Response({
                'error': 'No recipients specified'
            }, status=400)
        
        # Get recipient users
        recipients = User.objects.filter(id__in=recipient_ids, is_active=True)
        
        if len(recipients) != len(recipient_ids):
            return Response({
                'error': 'Some recipients not found or inactive'
            }, status=400)
        
        # Create shared chat instances
        shared_chats = []
        for recipient in recipients:
            # Check if already shared with this user
            existing_share = SharedChat.objects.filter(
                session=session,
                shared_by=request.user,
                shared_with=recipient
            ).first()
            
            if existing_share:
                # Update existing share
                existing_share.duration_days = duration_days
                existing_share.allow_reshare = allow_reshare
                existing_share.is_active = True
                existing_share.save()
                shared_chats.append(existing_share)
            else:
                # Create new share
                shared_chat = SharedChat.objects.create(
                    session=session,
                    shared_by=request.user,
                    shared_with=recipient,
                    duration_days=duration_days,
                    allow_reshare=allow_reshare
                )
                shared_chats.append(shared_chat)
        
        return Response({
            'message': f'Chat shared with {len(shared_chats)} users',
            'shared_with': [
                {
                    'name': sc.shared_with.get_full_name(),
                    'email': sc.shared_with.email,
                    'expires_at': sc.expires_at.isoformat() if sc.expires_at else None
                }
                for sc in shared_chats
            ]
        })
        
    except ChatSession.DoesNotExist:
        return Response({
            'error': 'Chat session not found'
        }, status=404)
    except ValueError:
        return Response({
            'error': 'Invalid duration value'
        }, status=400)
    except Exception as e:
        logger.error(f"Error sharing chat: {str(e)}")
        return Response({
            'error': 'Failed to share chat'
        }, status=500)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_messages(request, session_id):
    """Search messages in a chat session"""
    from django.db.models import Q
    
    query = request.query_params.get('q', '').strip()
    if not query:
        return Response({'results': [], 'total': 0}, status=200)
    
    limit = min(int(request.query_params.get('limit', 50)), 100)
    offset = int(request.query_params.get('offset', 0))
    
    try:
        session = ChatSession.objects.get(id=session_id, user=request.user)
    except ChatSession.DoesNotExist:
        return Response({'error': 'Chat session not found'}, status=404)
    
    messages = session.messages.filter(
        Q(content__icontains=query)
    ).order_by('created_at')[offset:offset + limit]
    
    total = session.messages.filter(Q(content__icontains=query)).count()
    
    results = []
    for msg in messages:
        # Highlight the match with surrounding context
        content = msg.content
        lower_content = content.lower()
        lower_query = query.lower()
        idx = lower_content.find(lower_query)
        
        if idx >= 0:
            start = max(0, idx - 50)
            end = min(len(content), idx + len(query) + 50)
            snippet = content[start:end]
            if start > 0:
                snippet = '...' + snippet
            if end < len(content):
                snippet = snippet + '...'
        else:
            snippet = content[:100] + '...' if len(content) > 100 else content
        
        results.append({
            'id': str(msg.id),
            'content': msg.content,
            'snippet': snippet,
            'message_type': msg.message_type,
            'created_at': msg.created_at.isoformat(),
            'user': {
                'id': 'ai' if msg.message_type == 'assistant' else request.user.id,
                'name': 'AI Assistant' if msg.message_type == 'assistant' else request.user.full_name,
            }
        })
    
    return Response({
        'results': results,
        'total': total,
        'query': query,
        'offset': offset,
        'limit': limit
    })
