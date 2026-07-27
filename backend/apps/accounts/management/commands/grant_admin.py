from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Grant admin privileges to a user'

    def add_arguments(self, parser):
        parser.add_argument(
            'email',
            type=str,
            help='Email address of the user to grant admin privileges'
        )
        parser.add_argument(
            '--role',
            type=str,
            default='admin',
            choices=['admin', 'manager', 'analyst', 'user'],
            help='Role to assign to the user (default: admin)'
        )

    def handle(self, *args, **options):
        email = options['email']
        role = options['role']
        
        try:
            # Find the user by email
            user = User.objects.get(email=email)
            
            # Update the user's role
            old_role = user.role
            user.role = role
            
            # If granting admin role, also set is_staff and is_superuser
            if role == 'admin':
                user.is_staff = True
                user.is_superuser = True
                user.is_verified = True  # Auto-verify admin users
            
            user.save()
            
            self.stdout.write(
                self.style.SUCCESS(
                    f'✅ Successfully granted {role} privileges to {user.email}\n'
                    f'   Name: {user.full_name}\n'
                    f'   Previous role: {old_role}\n'
                    f'   New role: {role}\n'
                    f'   Staff access: {user.is_staff}\n'
                    f'   Superuser access: {user.is_superuser}\n'
                    f'   Verified: {user.is_verified}'
                )
            )
            
            # Provide next steps
            self.stdout.write('\n' + '='*60)
            self.stdout.write(self.style.WARNING('Next Steps:'))
            self.stdout.write('1. The user can now access the admin portal at /admin')
            self.stdout.write('2. They should log out and log back in to refresh their session')
            self.stdout.write('3. When logging in, they should select "Administrator" dashboard')
            
        except User.DoesNotExist:
            self.stdout.write(
                self.style.ERROR(f'❌ User with email "{email}" not found')
            )
            self.stdout.write('\nAvailable users:')
            users = User.objects.all().order_by('email')
            for u in users:
                self.stdout.write(f'  - {u.email} ({u.full_name}) - Role: {u.role}')
                
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'❌ Error updating user: {str(e)}')
            )




