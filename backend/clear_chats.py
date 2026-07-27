#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ai_platform.settings')
django.setup()

from apps.chat.models import ChatSession, ChatMessage

def clear_all_chats():
    """Delete all chat sessions and messages"""
    
    # Count existing data
    message_count = ChatMessage.objects.count()
    session_count = ChatSession.objects.count()
    
    print(f"Found {session_count} chat sessions and {message_count} messages")
    
    if session_count == 0 and message_count == 0:
        print("No chats to delete!")
        return
    
    # Delete all messages (this will cascade from sessions)
    print("Deleting all chat messages...")
    ChatMessage.objects.all().delete()
    
    # Delete all chat sessions
    print("Deleting all chat sessions...")
    ChatSession.objects.all().delete()
    
    print("✅ All chats have been deleted successfully!")
    
    # Verify deletion
    remaining_messages = ChatMessage.objects.count()
    remaining_sessions = ChatSession.objects.count()
    
    print(f"Remaining: {remaining_sessions} sessions, {remaining_messages} messages")

if __name__ == "__main__":
    clear_all_chats()
