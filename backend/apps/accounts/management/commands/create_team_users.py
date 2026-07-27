from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()


class Command(BaseCommand):
    help = 'Create team member user accounts for sharing functionality'

    def handle(self, *args, **options):
        team_members = [
            {
                'username': 'sarah.miller',
                'email': 'sarah.miller@company.com',
                'first_name': 'Sarah',
                'last_name': 'Miller',
                'role': 'analyst',
                'password': 'teampass123',
                'is_verified': True
            },
            {
                'username': 'robert.johnson',
                'email': 'robert.johnson@company.com',
                'first_name': 'Robert',
                'last_name': 'Johnson',
                'role': 'manager',
                'password': 'teampass123',
                'is_verified': True
            },
            {
                'username': 'lisa.wang',
                'email': 'lisa.wang@company.com',
                'first_name': 'Lisa',
                'last_name': 'Wang',
                'role': 'manager',
                'password': 'teampass123',
                'is_verified': True
            },
            {
                'username': 'mike.kim',
                'email': 'mike.kim@company.com',
                'first_name': 'Mike',
                'last_name': 'Kim',
                'role': 'analyst',
                'password': 'teampass123',
                'is_verified': True
            },
            {
                'username': 'jennifer.davis',
                'email': 'jennifer.davis@company.com',
                'first_name': 'Jennifer',
                'last_name': 'Davis',
                'role': 'manager',
                'password': 'teampass123',
                'is_verified': True
            },
            {
                'username': 'david.brown',
                'email': 'david.brown@company.com',
                'first_name': 'David',
                'last_name': 'Brown',
                'role': 'analyst',
                'password': 'teampass123',
                'is_verified': True
            }
        ]

        created_count = 0
        updated_count = 0

        with transaction.atomic():
            for member_data in team_members:
                email = member_data['email']
                
                # Check if user already exists
                user, created = User.objects.get_or_create(
                    email=email,
                    defaults={
                        'username': member_data['username'],
                        'first_name': member_data['first_name'],
                        'last_name': member_data['last_name'],
                        'role': member_data['role'],
                        'is_verified': member_data['is_verified'],
                        'is_active': True
                    }
                )
                
                if created:
                    # Set password for new user
                    user.set_password(member_data['password'])
                    user.save()
                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(f'✅ Created user: {user.first_name} {user.last_name} ({user.email})')
                    )
                else:
                    # Update existing user info
                    user.first_name = member_data['first_name']
                    user.last_name = member_data['last_name']
                    user.role = member_data['role']
                    user.is_verified = member_data['is_verified']
                    user.is_active = True
                    user.save()
                    updated_count += 1
                    self.stdout.write(
                        self.style.WARNING(f'⚠️  Updated existing user: {user.first_name} {user.last_name} ({user.email})')
                    )

        # Summary
        self.stdout.write('\n' + '='*50)
        self.stdout.write(self.style.SUCCESS(f'✅ Team members creation complete!'))
        self.stdout.write(f'📊 Created: {created_count} users')
        self.stdout.write(f'📊 Updated: {updated_count} users')
        self.stdout.write(f'📊 Total: {created_count + updated_count} users processed')
        
        # Show login instructions
        self.stdout.write('\n' + '='*50)
        self.stdout.write(self.style.SUCCESS('🔐 Login Information:'))
        self.stdout.write('Email: Any of the emails above')
        self.stdout.write('Password: teampass123')
        self.stdout.write('\n' + 'Team members can now be used for sharing chats!')

