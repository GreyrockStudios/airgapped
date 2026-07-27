import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.accounts.models import Role, Policy, RolePolicy, UserRole

User = get_user_model()

class Command(BaseCommand):
    help = 'Creates sample roles and policies with assignments'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Creating sample roles and policies...'))

        # Get or create admin user for assignments
        admin_user = User.objects.filter(is_superuser=True).first()
        if not admin_user:
            admin_user = User.objects.filter(role='admin').first()
        if not admin_user:
            admin_user = User.objects.first()
        
        if not admin_user:
            self.stdout.write(self.style.ERROR('No users found. Please create users first.'))
            return

        # Sample Policies
        policies_data = [
            # Access Control Policies
            {
                'name': 'User Management',
                'description': 'Full access to user management operations',
                'type': 'access',
                'effect': 'allow',
                'resource': 'users',
                'actions': ['create', 'read', 'update', 'delete', 'activate', 'deactivate']
            },
            {
                'name': 'User Read Only',
                'description': 'Read-only access to user information',
                'type': 'access',
                'effect': 'allow',
                'resource': 'users',
                'actions': ['read']
            },
            {
                'name': 'Group Management',
                'description': 'Full access to group management operations',
                'type': 'access',
                'effect': 'allow',
                'resource': 'groups',
                'actions': ['create', 'read', 'update', 'delete', 'manage_members']
            },
            {
                'name': 'Role Management',
                'description': 'Full access to role and policy management',
                'type': 'access',
                'effect': 'allow',
                'resource': 'roles',
                'actions': ['create', 'read', 'update', 'delete', 'assign', 'revoke']
            },
            {
                'name': 'Session Management',
                'description': 'Manage user sessions',
                'type': 'access',
                'effect': 'allow',
                'resource': 'sessions',
                'actions': ['read', 'terminate', 'extend']
            },
            
            # System Administration Policies
            {
                'name': 'System Configuration',
                'description': 'Configure system settings and parameters',
                'type': 'system',
                'effect': 'allow',
                'resource': 'system',
                'actions': ['configure', 'monitor', 'backup', 'restore']
            },
            {
                'name': 'System Monitoring',
                'description': 'Monitor system health and performance',
                'type': 'system',
                'effect': 'allow',
                'resource': 'system',
                'actions': ['monitor']
            },
            
            # Data Management Policies
            {
                'name': 'Data Full Access',
                'description': 'Full access to data operations',
                'type': 'data',
                'effect': 'allow',
                'resource': 'data',
                'actions': ['read', 'write', 'export', 'import', 'delete']
            },
            {
                'name': 'Data Read Only',
                'description': 'Read-only access to data',
                'type': 'data',
                'effect': 'allow',
                'resource': 'data',
                'actions': ['read']
            },
            
            # Compliance Policies
            {
                'name': 'Compliance Management',
                'description': 'Full access to compliance and audit functions',
                'type': 'compliance',
                'effect': 'allow',
                'resource': 'compliance',
                'actions': ['audit', 'report', 'configure']
            },
            {
                'name': 'Audit Reports',
                'description': 'Generate and view audit reports',
                'type': 'compliance',
                'effect': 'allow',
                'resource': 'compliance',
                'actions': ['report']
            },
            
            # Financial Policies
            {
                'name': 'Financial Operations',
                'description': 'Full access to financial operations',
                'type': 'financial',
                'effect': 'allow',
                'resource': 'financial',
                'actions': ['read', 'process', 'approve', 'report']
            },
            {
                'name': 'Financial Reports',
                'description': 'View financial reports and data',
                'type': 'financial',
                'effect': 'allow',
                'resource': 'financial',
                'actions': ['read', 'report']
            }
        ]

        # Create policies
        created_policies = []
        for policy_data in policies_data:
            policy, created = Policy.objects.get_or_create(
                name=policy_data['name'],
                defaults={
                    'description': policy_data['description'],
                    'type': policy_data['type'],
                    'effect': policy_data['effect'],
                    'resource': policy_data['resource'],
                    'actions': policy_data['actions'],
                    'created_by': admin_user,
                    'is_system': True  # Mark as system policies
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created policy: {policy.name}'))
                created_policies.append(policy)
            else:
                self.stdout.write(self.style.WARNING(f'Policy "{policy.name}" already exists. Skipping.'))
                created_policies.append(policy)

        # Sample Roles
        roles_data = [
            {
                'name': 'Super Administrator',
                'description': 'Full system access with all privileges',
                'type': 'system',
                'color': '#DC2626',
                'is_system': True,
                'policy_names': [
                    'User Management', 'Group Management', 'Role Management', 
                    'Session Management', 'System Configuration', 'Data Full Access',
                    'Compliance Management', 'Financial Operations'
                ]
            },
            {
                'name': 'System Administrator',
                'description': 'System configuration and monitoring access',
                'type': 'system',
                'color': '#EF4444',
                'is_system': True,
                'policy_names': [
                    'User Read Only', 'Group Management', 'Session Management',
                    'System Configuration', 'System Monitoring', 'Data Read Only'
                ]
            },
            {
                'name': 'User Manager',
                'description': 'Manage users and groups',
                'type': 'department',
                'color': '#3B82F6',
                'policy_names': [
                    'User Management', 'Group Management', 'Session Management'
                ]
            },
            {
                'name': 'Financial Analyst',
                'description': 'Access to financial data and reporting',
                'type': 'department',
                'color': '#10B981',
                'policy_names': [
                    'User Read Only', 'Financial Operations', 'Data Read Only'
                ]
            },
            {
                'name': 'Compliance Officer',
                'description': 'Compliance monitoring and audit access',
                'type': 'department',
                'color': '#F59E0B',
                'policy_names': [
                    'User Read Only', 'Compliance Management', 'Audit Reports', 'Data Read Only'
                ]
            },
            {
                'name': 'Data Analyst',
                'description': 'Data analysis and reporting access',
                'type': 'project',
                'color': '#8B5CF6',
                'policy_names': [
                    'User Read Only', 'Data Full Access', 'Financial Reports'
                ]
            },
            {
                'name': 'Guest User',
                'description': 'Limited read-only access',
                'type': 'custom',
                'color': '#6B7280',
                'policy_names': [
                    'User Read Only', 'Data Read Only'
                ]
            },
            {
                'name': 'Project Manager',
                'description': 'Project-specific management access',
                'type': 'project',
                'color': '#EC4899',
                'policy_names': [
                    'User Read Only', 'Group Management', 'Data Read Only'
                ]
            }
        ]

        # Create roles and assign policies
        created_roles = []
        for role_data in roles_data:
            role, created = Role.objects.get_or_create(
                name=role_data['name'],
                defaults={
                    'description': role_data['description'],
                    'type': role_data['type'],
                    'color': role_data['color'],
                    'is_system': role_data.get('is_system', False),
                    'created_by': admin_user
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created role: {role.name}'))
            else:
                self.stdout.write(self.style.WARNING(f'Role "{role.name}" already exists. Skipping.'))
            
            created_roles.append(role)
            
            # Assign policies to role
            for policy_name in role_data['policy_names']:
                try:
                    policy = Policy.objects.get(name=policy_name)
                    role_policy, rp_created = RolePolicy.objects.get_or_create(
                        role=role,
                        policy=policy,
                        defaults={'assigned_by': admin_user}
                    )
                    if rp_created:
                        self.stdout.write(f'  Assigned policy "{policy_name}" to role "{role.name}"')
                except Policy.DoesNotExist:
                    self.stdout.write(self.style.ERROR(f'  Policy "{policy_name}" not found for role "{role.name}"'))

        # Assign some roles to users
        users = list(User.objects.filter(is_active=True)[:10])  # Get first 10 active users
        if users:
            self.stdout.write(self.style.SUCCESS('Assigning roles to users...'))
            
            # Assign Super Administrator to the first admin user
            if admin_user:
                super_admin_role = Role.objects.get(name='Super Administrator')
                user_role, created = UserRole.objects.get_or_create(
                    user=admin_user,
                    role=super_admin_role,
                    defaults={'assigned_by': admin_user}
                )
                if created:
                    self.stdout.write(self.style.SUCCESS(f'Assigned Super Administrator role to {admin_user.full_name}'))
            
            # Assign random roles to other users
            available_roles = [r for r in created_roles if not r.is_system or r.name != 'Super Administrator']
            for user in users[1:]:  # Skip the admin user
                # Assign 1-2 random roles to each user
                num_roles = random.randint(1, 2)
                selected_roles = random.sample(available_roles, min(num_roles, len(available_roles)))
                
                for role in selected_roles:
                    user_role, created = UserRole.objects.get_or_create(
                        user=user,
                        role=role,
                        defaults={'assigned_by': admin_user}
                    )
                    if created:
                        self.stdout.write(f'  Assigned role "{role.name}" to {user.full_name}')

        self.stdout.write(self.style.SUCCESS(f'Successfully created {len(created_policies)} policies and {len(created_roles)} roles'))
        self.stdout.write(self.style.SUCCESS('Sample roles and policies setup complete!'))
