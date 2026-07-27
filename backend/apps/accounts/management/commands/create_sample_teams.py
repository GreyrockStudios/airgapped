from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.accounts.models import Team, TeamMembership, TeamRole, Role, User
import random

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample teams for testing'

    def add_arguments(self, parser):
        parser.add_argument(
            '--count',
            type=int,
            default=5,
            help='Number of sample teams to create'
        )

    def handle(self, *args, **options):
        count = options['count']
        
        # Sample team data
        team_templates = [
            {
                'name': 'Financial Analytics Team',
                'description': 'Responsible for financial data analysis and reporting',
                'type': 'department',
                'privacy_level': 'private',
                'color': '#3B82F6'
            },
            {
                'name': 'AI Development Project',
                'description': 'Cross-functional team developing AI capabilities',
                'type': 'project',
                'privacy_level': 'private',
                'color': '#10B981'
            },
            {
                'name': 'Executive Leadership',
                'description': 'Senior leadership and strategic decision making',
                'type': 'executive',
                'privacy_level': 'secret',
                'color': '#8B5CF6'
            },
            {
                'name': 'Compliance Task Force',
                'description': 'Ensuring regulatory compliance across all operations',
                'type': 'task_force',
                'privacy_level': 'private',
                'color': '#F59E0B'
            },
            {
                'name': 'Customer Support Hub',
                'description': 'Providing excellent customer service and support',
                'type': 'department',
                'privacy_level': 'public',
                'color': '#EF4444'
            },
            {
                'name': 'Security Operations',
                'description': 'Monitoring and maintaining system security',
                'type': 'department',
                'privacy_level': 'secret',
                'color': '#6B7280'
            },
            {
                'name': 'Product Innovation Lab',
                'description': 'Research and development of new products',
                'type': 'cross_functional',
                'privacy_level': 'private',
                'color': '#EC4899'
            },
            {
                'name': 'Marketing Campaign Team',
                'description': 'Temporary team for Q4 marketing initiatives',
                'type': 'temporary',
                'privacy_level': 'private',
                'color': '#14B8A6'
            }
        ]

        # Get available users
        users = list(User.objects.all())
        if not users:
            self.stdout.write(
                self.style.ERROR('No users found. Please create users first.')
            )
            return

        # Get available roles
        roles = list(Role.objects.all())

        created_teams = 0
        
        for i in range(min(count, len(team_templates))):
            template = team_templates[i]
            
            # Select a random owner
            owner = random.choice(users)
            
            try:
                # Create team
                team = Team.objects.create(
                    name=template['name'],
                    description=template['description'],
                    type=template['type'],
                    privacy_level=template['privacy_level'],
                    color=template['color'],
                    owner=owner,
                    chat_enabled=True,
                    file_sharing_enabled=True,
                    external_collaboration=random.choice([True, False])
                )
                
                # Add owner as a team lead member
                TeamMembership.objects.create(
                    team=team,
                    user=owner,
                    role='lead',
                    can_invite_members=True,
                    can_manage_chat=True,
                    can_share_files=True
                )
                
                # Add 1-4 random members (excluding owner)
                available_users = [u for u in users if u != owner]
                if available_users:
                    num_members = random.randint(1, min(4, len(available_users)))
                    members = random.sample(available_users, num_members)
                else:
                    members = []
                
                for member in members:
                    membership_role = random.choice(['member', 'coordinator', 'specialist'])
                    TeamMembership.objects.create(
                        team=team,
                        user=member,
                        role=membership_role,
                        can_invite_members=random.choice([True, False]),
                        can_manage_chat=random.choice([True, False]),
                        can_share_files=True,
                        invited_by=owner
                    )
                
                # Add 1-2 random admins (excluding owner)
                if members:
                    num_admins = random.randint(1, min(2, len(members)))
                    admins = random.sample(members, num_admins)
                    for admin in admins:
                        team.admins.add(admin)
                
                # Assign 1-3 random roles to the team if roles exist
                if roles:
                    num_roles = random.randint(1, min(3, len(roles)))
                    team_roles = random.sample(roles, num_roles)
                    
                    for role in team_roles:
                        TeamRole.objects.create(
                            team=team,
                            role=role,
                            assigned_by=owner,
                            applies_to_all_members=random.choice([True, False])
                        )
                
                created_teams += 1
                self.stdout.write(
                    f'Created team: {team.name} with {team.member_count} members'
                )
                
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f'Failed to create team {template["name"]}: {str(e)}')
                )
        
        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {created_teams} sample teams')
        )
        
        # Print summary
        total_teams = Team.objects.count()
        total_memberships = TeamMembership.objects.count()
        total_team_roles = TeamRole.objects.count()
        
        self.stdout.write(f'\nSummary:')
        self.stdout.write(f'- Total teams: {total_teams}')
        self.stdout.write(f'- Total team memberships: {total_memberships}')
        self.stdout.write(f'- Total team role assignments: {total_team_roles}')
