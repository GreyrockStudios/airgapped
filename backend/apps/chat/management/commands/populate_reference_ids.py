from django.core.management.base import BaseCommand
from apps.chat.models import ChatSession


class Command(BaseCommand):
    help = 'Populate reference IDs for existing chat sessions'

    def handle(self, *args, **options):
        try:
            # Get all sessions without reference IDs
            sessions = ChatSession.objects.filter(reference_id='').order_by('created_at')
            
            if not sessions.exists():
                self.stdout.write(self.style.SUCCESS('✅ All sessions already have reference IDs!'))
                return
            
            updated_count = 0
            for index, session in enumerate(sessions, 1):
                session.reference_id = f"CH-{index:03d}"
                session.save()
                updated_count += 1
                self.stdout.write(f'Updated session: {session.title} → {session.reference_id}')
            
            # Summary
            self.stdout.write('\n' + '='*50)
            self.stdout.write(self.style.SUCCESS(f'✅ Populated reference IDs for {updated_count} sessions'))
            
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error populating reference IDs: {str(e)}'))








