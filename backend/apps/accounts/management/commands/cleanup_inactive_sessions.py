"""
Management command to clean up inactive user sessions
"""
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.conf import settings
from apps.accounts.models import UserSession
import logging

logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = 'Clean up inactive user sessions based on inactivity timeout'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be cleaned up without actually doing it',
        )
        parser.add_argument(
            '--timeout',
            type=int,
            help='Inactivity timeout in minutes (overrides settings)',
        )
        parser.add_argument(
            '--verbose',
            action='store_true',
            help='Show detailed output',
        )

    def handle(self, *args, **options):
        """Clean up inactive sessions"""
        
        # Get inactivity timeout
        if options['timeout']:
            timeout = timezone.timedelta(minutes=options['timeout'])
            self.stdout.write(f"Using custom timeout: {options['timeout']} minutes")
        else:
            timeout = getattr(
                settings, 
                'SESSION_INACTIVITY_TIMEOUT', 
                timezone.timedelta(minutes=30)
            )
            self.stdout.write(f"Using settings timeout: {timeout}")
        
        # Show session enforcement settings
        enforce_single = getattr(settings, 'ENFORCE_SINGLE_SESSION', True)
        self.stdout.write(f"Single session enforcement: {'Enabled' if enforce_single else 'Disabled'}")
        
        # Calculate cutoff time
        now = timezone.now()
        cutoff_time = now - timeout
        
        self.stdout.write(f"Current time: {now}")
        self.stdout.write(f"Cutoff time: {cutoff_time}")
        
        # Find inactive sessions
        inactive_sessions = UserSession.objects.filter(
            is_active=True,
            last_activity__lt=cutoff_time
        ).select_related('user')
        
        total_count = inactive_sessions.count()
        
        if total_count == 0:
            self.stdout.write(
                self.style.SUCCESS("No inactive sessions found to clean up.")
            )
            return
        
        # Show what will be cleaned up
        if options['verbose'] or options['dry_run']:
            self.stdout.write(f"\nInactive sessions to clean up:")
            self.stdout.write("-" * 60)
            
            for session in inactive_sessions[:10]:  # Show first 10
                inactive_duration = now - session.last_activity
                self.stdout.write(
                    f"User: {session.user.email:<30} "
                    f"Inactive for: {inactive_duration} "
                    f"IP: {session.ip_address}"
                )
            
            if total_count > 10:
                self.stdout.write(f"... and {total_count - 10} more sessions")
            
            self.stdout.write("-" * 60)
        
        # Perform cleanup
        if options['dry_run']:
            self.stdout.write(
                self.style.WARNING(
                    f"DRY RUN: Would clean up {total_count} inactive sessions"
                )
            )
        else:
            # Mark sessions as inactive
            updated_count = inactive_sessions.update(is_active=False)
            
            # Log the cleanup
            logger.info(f"Cleaned up {updated_count} inactive sessions")
            
            self.stdout.write(
                self.style.SUCCESS(
                    f"Successfully cleaned up {updated_count} inactive sessions"
                )
            )
            
            # Show session statistics
            active_sessions = UserSession.objects.filter(is_active=True).count()
            total_sessions = UserSession.objects.count()
            
            self.stdout.write(f"\nSession Statistics:")
            self.stdout.write(f"  Active sessions: {active_sessions}")
            self.stdout.write(f"  Inactive sessions: {total_sessions - active_sessions}")
            self.stdout.write(f"  Total sessions: {total_sessions}")
        
        self.stdout.write()  # Empty line for better readability
