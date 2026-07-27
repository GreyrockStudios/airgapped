from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Manage user roles and permissions'

    def add_arguments(self, parser):
        parser.add_argument(
            'action',
            type=str,
            choices=['grant', 'revoke', 'list', 'show'],
            help='Action to perform: grant, revoke, list, or show user details'
        )
        parser.add_argument(
            'email',
            type=str,
            nargs='?',
            help='Email address of the user (required for grant, revoke, show)'
        )
        parser.add_argument(
            '--role',
            type=str,
            default='admin',
            choices=['admin', 'manager', 'analyst', 'user'],
            help='Role to assign (default: admin)'
        )
        parser.add_argument(
            '--staff',
            action='store_true',
            help='Grant staff access (for admin role)'
        )
        parser.add_argument(
            '--superuser',
            action='store_true',
            help='Grant superuser access (for admin role)'
        )

    def handle(self, *args, **options):
        action = options['action']
        email = options['email']
        role = options['role']
        
        if action == 'list':
            self.list_users()
        elif action == 'show':
            if not email:
                self.stdout.write(self.style.ERROR('Email is required for show action'))
                return
            self.show_user(email)
        elif action == 'grant':
            if not email:
                self.stdout.write(self.style.ERROR('Email is required for grant action'))
                return
            self.grant_role(email, role, options)
        elif action == 'revoke':
            if not email:
                self.stdout.write(self.style.ERROR('Email is required for revoke action'))
                return
            self.revoke_admin(email)

    def list_users(self):
        """List all users with their roles"""
        users = User.objects.all().order_by('email')
        
        self.stdout.write(self.style.SUCCESS('📋 All Users:'))
        self.stdout.write('=' * 80)
        self.stdout.write(f"{'Email':<30} {'Name':<25} {'Role':<12} {'Staff':<6} {'Superuser':<10} {'Verified':<8}")
        self.stdout.write('-' * 80)
        
        for user in users:
            self.stdout.write(
                f"{user.email:<30} {user.full_name:<25} {user.role:<12} "
                f"{'Yes' if user.is_staff else 'No':<6} {'Yes' if user.is_superuser else 'No':<10} "
                f"{'Yes' if user.is_verified else 'No':<8}"
            )

    def show_user(self, email):
        """Show detailed information about a user"""
        try:
            user = User.objects.get(email=email)
            
            self.stdout.write(self.style.SUCCESS(f'👤 User Details for {email}:'))
            self.stdout.write('=' * 50)
            self.stdout.write(f'Name: {user.full_name}')
            self.stdout.write(f'Username: {user.username}')
            self.stdout.write(f'Email: {user.email}')
            self.stdout.write(f'Role: {user.role}')
            self.stdout.write(f'Staff Access: {"Yes" if user.is_staff else "No"}')
            self.stdout.write(f'Superuser Access: {"Yes" if user.is_superuser else "No"}')
            self.stdout.write(f'Verified: {"Yes" if user.is_verified else "No"}')
            self.stdout.write(f'Active: {"Yes" if user.is_active else "No"}')
            self.stdout.write(f'Created: {user.created_at.strftime("%Y-%m-%d %H:%M:%S")}')
            self.stdout.write(f'Last Activity: {user.last_activity.strftime("%Y-%m-%d %H:%M:%S")}')
            
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f'❌ User with email "{email}" not found'))

    def grant_role(self, email, role, options):
        """Grant a role to a user"""
        try:
            user = User.objects.get(email=email)
            
            old_role = user.role
            user.role = role
            
            # Handle staff and superuser flags
            if role == 'admin' or options['staff']:
                user.is_staff = True
            if role == 'admin' or options['superuser']:
                user.is_superuser = True
                user.is_verified = True
            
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
            
            if role == 'admin':
                self.stdout.write('\n' + '='*60)
                self.stdout.write(self.style.WARNING('Next Steps:'))
                self.stdout.write('1. The user can now access the admin portal at /admin')
                self.stdout.write('2. They should log out and log back in to refresh their session')
                self.stdout.write('3. When logging in, they should select "Administrator" dashboard')
            
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f'❌ User with email "{email}" not found'))
            
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'❌ Error updating user: {str(e)}'))

    def revoke_admin(self, email):
        """Revoke admin privileges from a user"""
        try:
            user = User.objects.get(email=email)
            
            old_role = user.role
            user.role = 'user'
            user.is_staff = False
            user.is_superuser = False
            
            user.save()
            
            self.stdout.write(
                self.style.SUCCESS(
                    f'✅ Successfully revoked admin privileges from {user.email}\n'
                    f'   Name: {user.full_name}\n'
                    f'   Previous role: {old_role}\n'
                    f'   New role: user\n'
                    f'   Staff access: {user.is_staff}\n'
                    f'   Superuser access: {user.is_superuser}'
                )
            )
            
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f'❌ User with email "{email}" not found'))
            
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'❌ Error updating user: {str(e)}'))




