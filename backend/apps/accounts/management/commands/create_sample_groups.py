from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.accounts.models import UserGroup
import random

User = get_user_model()


class Command(BaseCommand):
    help = 'Create sample user groups with members'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample user groups...')
        
        # Get or create admin user to be the creator
        admin_user, created = User.objects.get_or_create(
            email='user@user.com',
            defaults={
                'username': 'user@user.com',
                'first_name': 'Admin',
                'last_name': 'User',
                'is_superuser': True,
                'is_staff': True,
                'is_active': True,
                'role': 'admin'
            }
        )
        
        # Sample groups data
        groups_data = [
            {
                'name': 'Financial Analysts',
                'description': 'Team responsible for financial analysis and reporting',
                'type': 'Department',
                'color': '#3B82F6',
                'avatar': 'FA'
            },
            {
                'name': 'System Administrators',
                'description': 'IT team with system administration privileges',
                'type': 'Role',
                'color': '#EF4444',
                'avatar': 'SA'
            },
            {
                'name': 'Compliance Team',
                'description': 'Ensures regulatory compliance and audit readiness',
                'type': 'Department',
                'color': '#10B981',
                'avatar': 'CT'
            },
            {
                'name': 'Risk Management',
                'description': 'Monitors and manages financial risks',
                'type': 'Department',
                'color': '#F59E0B',
                'avatar': 'RM'
            },
            {
                'name': 'Guest Users',
                'description': 'Limited access users for demonstrations',
                'type': 'Temporary',
                'color': '#6B7280',
                'avatar': 'GU'
            },
            {
                'name': 'Data Scientists',
                'description': 'Advanced analytics and machine learning team',
                'type': 'Project',
                'color': '#8B5CF6',
                'avatar': 'DS'
            },
            {
                'name': 'Executive Team',
                'description': 'Senior leadership and decision makers',
                'type': 'Executive',
                'color': '#EC4899',
                'avatar': 'ET'
            }
        ]
        
        # Create groups
        created_groups = []
        for group_data in groups_data:
            group, created = UserGroup.objects.get_or_create(
                name=group_data['name'],
                defaults={
                    **group_data,
                    'created_by': admin_user
                }
            )
            if created:
                created_groups.append(group)
                self.stdout.write(f'Created group: {group.name}')
            else:
                self.stdout.write(f'Group already exists: {group.name}')
        
        # Get all active users
        users = list(User.objects.filter(is_active=True))
        
        if users:
            # Assign random users to groups
            for group in created_groups:
                # Assign 2-5 random users to each group
                num_members = random.randint(2, min(5, len(users)))
                random_users = random.sample(users, num_members)
                group.members.set(random_users)
                self.stdout.write(f'Added {num_members} members to {group.name}')
        
        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {len(created_groups)} sample groups')
        )
