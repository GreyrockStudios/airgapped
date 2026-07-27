import json
import logging
from datetime import datetime
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import ChatSession, ChatMessage
from .services import generate_ai_response, generate_chat_title
import uuid

User = get_user_model()
logger = logging.getLogger(__name__)


class ChatConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for real-time chat"""
    
    async def connect(self):
        """Connect to WebSocket"""
        self.session_id = self.scope['url_route']['kwargs']['session_id']
        self.session_group_name = f'chat_{self.session_id}'
        
        # Join room group
        await self.channel_layer.group_add(
            self.session_group_name,
            self.channel_name
        )
        
        await self.accept()
        logger.info(f"WebSocket connected for session: {self.session_id}")
    
    async def disconnect(self, close_code):
        """Disconnect from WebSocket"""
        # Leave room group
        await self.channel_layer.group_discard(
            self.session_group_name,
            self.channel_name
        )
        logger.info(f"WebSocket disconnected for session: {self.session_id}")
    
    async def receive(self, text_data):
        """Receive message from WebSocket"""
        try:
            text_data_json = json.loads(text_data)
            message_type = text_data_json.get('type')
            
            if message_type == 'chat_message':
                await self.handle_chat_message(text_data_json)
            elif message_type == 'typing':
                await self.handle_typing(text_data_json)
            elif message_type == 'join_session':
                await self.handle_join_session(text_data_json)
            
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON format'
            }))
        except Exception as e:
            logger.error(f"Error in receive: {str(e)}")
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'An error occurred'
            }))
    
    async def handle_chat_message(self, data):
        """Handle incoming chat message"""
        content = data.get('content', '').strip()
        if not content:
            return
        
        user = self.scope['user']
        if not user.is_authenticated:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Authentication required'
            }))
            return
        
        # Save message to database
        message = await self.save_message(user, content, 'user')
        
        # Send message to room group
        await self.channel_layer.group_send(
            self.session_group_name,
            {
                'type': 'chat_message',
                'message': {
                    'id': str(message.id),
                    'content': message.content,
                    'message_type': message.message_type,
                    'created_at': message.created_at.isoformat(),
                    'user': {
                        'id': user.id,
                        'name': user.full_name,
                        'initials': user.initials
                    }
                }
            }
        )
        
        # Generate AI response using vLLM
        await self.generate_ai_response(user, content)
    
    async def handle_typing(self, data):
        """Handle typing indicator"""
        user = self.scope['user']
        if not user.is_authenticated:
            return
        
        await self.channel_layer.group_send(
            self.session_group_name,
            {
                'type': 'typing',
                'user': {
                    'id': user.id,
                    'name': user.full_name
                },
                'is_typing': data.get('is_typing', False)
            }
        )
    
    async def handle_join_session(self, data):
        """Handle user joining session"""
        user = self.scope['user']
        if not user.is_authenticated:
            return
        
        # Send session info to user
        session = await self.get_session()
        if session:
            await self.send(text_data=json.dumps({
                'type': 'session_info',
                'session': {
                    'id': str(session.id),
                    'title': session.title,
                    'created_at': session.created_at.isoformat()
                }
            }))
    
    async def chat_message(self, event):
        """Send chat message to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': event['message']
        }))
    
    async def typing(self, event):
        """Send typing indicator to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user': event['user'],
            'is_typing': event['is_typing']
        }))
    
    async def ai_response(self, event):
        """Send AI response to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'ai_response',
            'message': event['message']
        }))
    
    async def ai_response_chunk(self, event):
        """Send AI response chunk to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'ai_response_chunk',
            'message_id': event['message_id'],
            'chunk': event['chunk'],
            'is_complete': event['is_complete']
        }))
    
    async def ai_response_complete(self, event):
        """Send AI response completion to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'ai_response_complete',
            'message': event['message']
        }))
    
    async def ai_response_error(self, event):
        """Send AI response error to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'ai_response_error',
            'error': event['error']
        }))
    
    @database_sync_to_async
    def save_message(self, user, content, message_type):
        """Save message to database"""
        try:
            session = ChatSession.objects.get(id=self.session_id, user=user)
            message = ChatMessage.objects.create(
                session=session,
                content=content,
                message_type=message_type
            )
            
            # Update session last message time
            session.last_message_at = message.created_at
            session.save()
            
            return message
        except ChatSession.DoesNotExist:
            raise Exception("Chat session not found")
    
    @database_sync_to_async
    def get_session(self):
        """Get chat session"""
        try:
            return ChatSession.objects.get(id=self.session_id)
        except ChatSession.DoesNotExist:
            return None
    
    @database_sync_to_async
    def get_chat_history(self, limit=20):
        """Get recent chat history for context - increased limit for better conversation memory"""
        try:
            session = ChatSession.objects.get(id=self.session_id)
            messages = session.messages.order_by('-created_at')[:limit]
            
            # Convert to list and reverse to get chronological order
            history = []
            for msg in reversed(messages):
                history.append({
                    'message_type': msg.message_type,
                    'content': msg.content,
                    'created_at': msg.created_at.isoformat()
                })
            
            return history
        except ChatSession.DoesNotExist:
            return []
    
    @database_sync_to_async
    def update_message_content(self, message_id, content):
        """Update message content"""
        try:
            message = ChatMessage.objects.get(id=message_id)
            message.content = content
            message.save()
            return message
        except ChatMessage.DoesNotExist:
            logger.error(f"Message {message_id} not found")
            return None
    
    async def generate_ai_response(self, user, user_message):
        """Generate AI response using vLLM service"""
        try:
            # Get recent chat history for context - enhanced conversation memory
            chat_history = await self.get_chat_history(limit=20)
            
            # Add the current user message to history
            chat_history.append({
                'message_type': 'user',
                'content': user_message
            })
            
            # Generate streaming response
            ai_content = ""
            message_id = None
            
            chunk_count = 0
            async for chunk in generate_ai_response(chat_history, stream=True):
                chunk_count += 1
                ai_content += chunk
                
                # Create message on first chunk
                if not message_id:
                    ai_message = await self.save_message(user, "", 'assistant')
                    message_id = str(ai_message.id)
                
                # Send streaming chunk to client
                await self.channel_layer.group_send(
                    self.session_group_name,
                    {
                        'type': 'ai_response_chunk',
                        'message_id': message_id,
                        'chunk': chunk,
                        'is_complete': False
                    }
                )
            
            logger.info(f"Consumer: AI response completed. Total chunks: {chunk_count}, Content length: {len(ai_content)}")
            logger.info(f"Consumer: message_id = {message_id}")
            
            # Update the saved message with complete content
            if message_id:
                await self.update_message_content(message_id, ai_content)
                
                # Send completion signal
                logger.info(f"Sending ai_response_complete event for message {message_id}")
                await self.channel_layer.group_send(
                    self.session_group_name,
                    {
                        'type': 'ai_response_complete',
                        'message': {
                            'id': message_id,
                            'content': ai_content,
                            'message_type': 'assistant',
                            'user': {
                                'id': 'ai',
                                'name': 'AI Assistant',
                                'initials': 'AI'
                            },
                            'created_at': datetime.now().isoformat()
                        }
                    }
                )
                logger.info(f"ai_response_complete event sent successfully")
                
                # Generate AI title if this is the first AI response
                await self.maybe_generate_title()
            else:
                logger.error(f"No message_id found! Cannot send completion event. Chunks: {chunk_count}, Content length: {len(ai_content)}")
        except Exception as e:
            logger.error(f"Error generating AI response: {str(e)}")
            # Send error message
            await self.channel_layer.group_send(
                self.session_group_name,
                {
                    'type': 'ai_response_error',
                    'error': "Sorry, I'm having trouble generating a response. Please try again."
                }
            )
    
    async def maybe_generate_title(self):
        """Generate AI title if this chat doesn't have a meaningful title yet"""
        try:
            session = await self.get_session()
            if not session:
                return
            
            # Check if session needs a title (has default timestamp-based title or "New Chat")
            needs_title = (
                not session.title or 
                session.title.startswith("Chat 20") or  # Default timestamp titles
                session.title in ["New Chat", "Untitled Chat"]
            )
            
            if needs_title:
                # Get chat history for title generation
                chat_history = await self.get_chat_history(limit=6)  # Get first few messages
                
                if len(chat_history) >= 2:  # Need at least user + AI message
                    # Generate title
                    new_title = await generate_chat_title(chat_history)
                    
                    # Update session title
                    await self.update_session_title(new_title)
                    
                    # Notify clients about title update
                    await self.channel_layer.group_send(
                        self.session_group_name,
                        {
                            'type': 'title_updated',
                            'title': new_title
                        }
                    )
                    
                    logger.info(f"Generated AI title for session {self.session_id}: {new_title}")
                    
        except Exception as e:
            logger.error(f"Error generating chat title: {str(e)}")
    
    @database_sync_to_async
    def update_session_title(self, title):
        """Update chat session title"""
        try:
            session = ChatSession.objects.get(id=self.session_id)
            session.title = title
            session.save()
            return session
        except ChatSession.DoesNotExist:
            logger.error(f"Session {self.session_id} not found for title update")
            return None
    
    async def title_updated(self, event):
        """Send title update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'title_updated',
            'title': event['title']
        }))

