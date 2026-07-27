from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from apps.chat.models import ChatSession, ChatMessage, SharedChat
import uuid

User = get_user_model()


class Command(BaseCommand):
    help = 'Create sample shared chats for testing'

    def handle(self, *args, **options):
        try:
            # Get users
            users = list(User.objects.filter(is_active=True, is_verified=True)[:4])
            
            if len(users) < 2:
                self.stdout.write(self.style.ERROR('Need at least 2 users to create shared chats'))
                return
            
            # Create some chat sessions with messages
            sessions_created = 0
            shares_created = 0
            
            # Session 1: Financial Analysis Discussion
            session1 = ChatSession.objects.create(
                user=users[0],
                title='Financial Analysis Q4 2024',
                is_active=True,
                last_message_at=timezone.now()
            )
            
            # Add some messages to session1
            ChatMessage.objects.create(
                session=session1,
                message_type='user',
                content='Can you help me analyze the Q4 financial data? I need to understand the revenue trends and cost implications.'
            )
            ChatMessage.objects.create(
                session=session1,
                message_type='assistant',
                content='I\'d be happy to help with your Q4 financial analysis. Let\'s start by examining the revenue trends. Based on the data patterns, I can see several key indicators...'
            )
            ChatMessage.objects.create(
                session=session1,
                message_type='user',
                content='What about the cost structure? Are there any areas where we can optimize expenses?'
            )
            ChatMessage.objects.create(
                session=session1,
                message_type='assistant',
                content='Looking at your cost structure, there are several optimization opportunities. The operational costs show room for improvement in three key areas...'
            )
            sessions_created += 1
            
            # Share session1 with another user
            SharedChat.objects.create(
                session=session1,
                shared_by=users[0],
                shared_with=users[1],
                duration_days=90,
                allow_reshare=True
            )
            shares_created += 1
            
            # Session 2: Risk Assessment Framework
            session2 = ChatSession.objects.create(
                user=users[1],
                title='Risk Assessment Framework Review',
                is_active=True,
                last_message_at=timezone.now() - timezone.timedelta(hours=2)
            )
            
            # Add messages to session2
            ChatMessage.objects.create(
                session=session2,
                message_type='user',
                content='I need to review our current risk assessment framework and identify potential improvements.'
            )
            ChatMessage.objects.create(
                session=session2,
                message_type='assistant',
                content='Let\'s examine your risk assessment framework systematically. The current approach has several strengths, but there are areas for enhancement...'
            )
            ChatMessage.objects.create(
                session=session2,
                message_type='user',
                content='What about regulatory compliance? Are we meeting all the new requirements?'
            )
            sessions_created += 1
            
            # Share session2 with multiple users
            if len(users) >= 3:
                SharedChat.objects.create(
                    session=session2,
                    shared_by=users[1],
                    shared_with=users[0],
                    duration_days=30,
                    allow_reshare=False
                )
                shares_created += 1
                
                SharedChat.objects.create(
                    session=session2,
                    shared_by=users[1],
                    shared_with=users[2],
                    duration_days=60,
                    allow_reshare=True
                )
                shares_created += 1
            
            # Session 3: Market Analysis
            if len(users) >= 3:
                session3 = ChatSession.objects.create(
                    user=users[2],
                    title='Market Analysis - Tech Sector Trends',
                    is_active=True,
                    last_message_at=timezone.now() - timezone.timedelta(days=1)
                )
                
                # Add messages to session3
                ChatMessage.objects.create(
                    session=session3,
                    message_type='user',
                    content='What are the current trends in the technology sector? I\'m particularly interested in AI and cloud computing.'
                )
                ChatMessage.objects.create(
                    session=session3,
                    message_type='assistant',
                    content='The technology sector is experiencing significant transformation, particularly in AI and cloud computing. Here are the key trends to watch...'
                )
                sessions_created += 1
                
                # Share session3 with indefinite duration
                SharedChat.objects.create(
                    session=session3,
                    shared_by=users[2],
                    shared_with=users[0],
                    duration_days=-1,  # Indefinite
                    allow_reshare=True
                )
                shares_created += 1
            
            # Session 4: Compliance Review
            if len(users) >= 4:
                session4 = ChatSession.objects.create(
                    user=users[0],
                    title='Compliance Review - Data Privacy',
                    is_active=True,
                    last_message_at=timezone.now() - timezone.timedelta(days=2)
                )
                
                # Add messages to session4
                ChatMessage.objects.create(
                    session=session4,
                    message_type='user',
                    content='We need to ensure our data privacy practices comply with the latest regulations. Can you help review our current policies?'
                )
                ChatMessage.objects.create(
                    session=session4,
                    message_type='assistant',
                    content='I\'ll help you review your data privacy compliance. Let\'s start by examining your current policies against the latest regulatory requirements...'
                )
                sessions_created += 1
                
                # Share session4 with short duration (7 days)
                SharedChat.objects.create(
                    session=session4,
                    shared_by=users[0],
                    shared_with=users[3],
                    duration_days=7,
                    allow_reshare=False
                )
                shares_created += 1
            
            # Summary
            self.stdout.write('\n' + '='*50)
            self.stdout.write(self.style.SUCCESS('✅ Sample shared chats created successfully!'))
            self.stdout.write(f'📊 Chat sessions created: {sessions_created}')
            self.stdout.write(f'📊 Shared instances created: {shares_created}')
            
            # Show what was created
            self.stdout.write('\n' + '='*50)
            self.stdout.write(self.style.SUCCESS('📋 Created Shared Chats:'))
            
            for share in SharedChat.objects.all().order_by('-shared_at'):
                duration_text = 'Indefinite' if share.duration_days == -1 else f'{share.duration_days} days'
                self.stdout.write(
                    f'• "{share.session.title}" by {share.shared_by.get_full_name()} → {share.shared_with.get_full_name()} '
                    f'({duration_text}, {"reshare allowed" if share.allow_reshare else "no reshare"})'
                )
                
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error creating sample shares: {str(e)}'))








