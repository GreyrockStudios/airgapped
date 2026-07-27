from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    """Custom User model extending Django's AbstractUser"""
    
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    bio = models.TextField(max_length=500, blank=True)
    role = models.CharField(
        max_length=20,
        choices=[
            ('user', 'User'),
            ('admin', 'Administrator'),
            ('analyst', 'Financial Analyst'),
            ('manager', 'Manager'),
        ],
        default='user'
    )
    is_verified = models.BooleanField(default=False)
    last_activity = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def initials(self):
        first_initial = self.first_name[0] if self.first_name else ''
        last_initial = self.last_name[0] if self.last_name else ''
        return f"{first_initial}{last_initial}".upper()


class UserProfile(models.Model):
    """Extended user profile information"""
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    company = models.CharField(max_length=100, blank=True)
    department = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    timezone = models.CharField(max_length=50, default='UTC')
    language = models.CharField(max_length=10, default='en')
    theme_preference = models.CharField(
        max_length=10,
        choices=[
            ('light', 'Light'),
            ('dark', 'Dark'),
            ('auto', 'Auto'),
        ],
        default='light'
    )
    notification_preferences = models.JSONField(default=dict)
    dashboard_preferences = models.JSONField(default=dict)
    
    class Meta:
        db_table = 'user_profiles'
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
    
    def __str__(self):
        return f"{self.user.full_name} Profile"


class UserSession(models.Model):
    """Track user sessions for security and analytics"""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sessions')
    session_key = models.CharField(max_length=40, unique=True)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_activity = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField()
    
    class Meta:
        db_table = 'user_sessions'
        verbose_name = 'User Session'
        verbose_name_plural = 'User Sessions'
    
    def __str__(self):
        return f"{self.user.full_name} - {self.ip_address}"


class LoginAttempt(models.Model):
    """Track login attempts for security monitoring"""
    
    email = models.EmailField()
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    success = models.BooleanField(default=False)
    failure_reason = models.CharField(max_length=100, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'login_attempts'
        verbose_name = 'Login Attempt'
        verbose_name_plural = 'Login Attempts'
        ordering = ['-timestamp']
    
    def __str__(self):
        status = "Success" if self.success else "Failed"
        return f"{self.email} - {status} - {self.timestamp}"


class UserGroup(models.Model):
    """Custom user groups for organizing users"""
    
    GROUP_TYPES = [
        ('Department', 'Department'),
        ('Role', 'Role'),
        ('Project', 'Project'),
        ('Temporary', 'Temporary'),
        ('Executive', 'Executive'),
    ]
    
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=20, choices=GROUP_TYPES, default='Department')
    color = models.CharField(max_length=7, default='#3B82F6')  # Hex color code
    avatar = models.CharField(max_length=10, blank=True)  # Initials for avatar
    members = models.ManyToManyField(User, blank=True, related_name='user_groups')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_groups')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_groups'
        verbose_name = 'User Group'
        verbose_name_plural = 'User Groups'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    @property
    def member_count(self):
        return self.members.count()
    
    def save(self, *args, **kwargs):
        # Auto-generate avatar from name if not provided
        if not self.avatar and self.name:
            words = self.name.split()
            if len(words) >= 2:
                self.avatar = f"{words[0][0]}{words[1][0]}".upper()
            else:
                self.avatar = self.name[:2].upper()
        super().save(*args, **kwargs)


class Role(models.Model):
    """Custom roles for fine-grained access control"""
    
    ROLE_TYPES = [
        ('system', 'System Role'),
        ('custom', 'Custom Role'),
        ('department', 'Department Role'),
        ('project', 'Project Role'),
    ]
    
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=20, choices=ROLE_TYPES, default='custom')
    color = models.CharField(max_length=7, default='#6366F1')  # Hex color code
    is_active = models.BooleanField(default=True)
    is_system = models.BooleanField(default=False)  # System roles cannot be deleted
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_roles')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'roles'
        verbose_name = 'Role'
        verbose_name_plural = 'Roles'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    @property
    def user_count(self):
        """Count users assigned to this role"""
        return self.users.count()
    
    @property
    def policy_count(self):
        """Count policies assigned to this role"""
        return self.role_policies.count()


class Policy(models.Model):
    """Policies define specific permissions and access rules"""
    
    POLICY_TYPES = [
        ('access', 'Access Control'),
        ('data', 'Data Management'),
        ('system', 'System Administration'),
        ('compliance', 'Compliance & Audit'),
        ('financial', 'Financial Operations'),
    ]
    
    EFFECT_CHOICES = [
        ('allow', 'Allow'),
        ('deny', 'Deny'),
    ]
    
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=20, choices=POLICY_TYPES, default='access')
    effect = models.CharField(max_length=10, choices=EFFECT_CHOICES, default='allow')
    resource = models.CharField(max_length=100, help_text="Resource or module this policy applies to")
    actions = models.JSONField(default=list, help_text="List of allowed/denied actions")
    conditions = models.JSONField(default=dict, blank=True, help_text="Additional conditions for policy application")
    is_active = models.BooleanField(default=True)
    is_system = models.BooleanField(default=False)  # System policies cannot be deleted
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_policies')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'policies'
        verbose_name = 'Policy'
        verbose_name_plural = 'Policies'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.effect})"
    
    @property
    def role_count(self):
        """Count roles that have this policy"""
        return self.roles.count()


class RolePolicy(models.Model):
    """Many-to-many relationship between roles and policies"""
    
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='role_policies')
    policy = models.ForeignKey(Policy, on_delete=models.CASCADE, related_name='policy_roles')
    assigned_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assigned_role_policies')
    assigned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'role_policies'
        unique_together = ('role', 'policy')
        verbose_name = 'Role Policy Assignment'
        verbose_name_plural = 'Role Policy Assignments'
    
    def __str__(self):
        return f"{self.role.name} -> {self.policy.name}"


class UserRole(models.Model):
    """Many-to-many relationship between users and roles"""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_roles')
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='users')
    assigned_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assigned_user_roles')
    assigned_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True, help_text="Optional expiration date for temporary role assignments")
    
    class Meta:
        db_table = 'user_roles'
        unique_together = ('user', 'role')
        verbose_name = 'User Role Assignment'
        verbose_name_plural = 'User Role Assignments'
    
    def __str__(self):
        return f"{self.user.full_name} -> {self.role.name}"
    
    @property
    def is_expired(self):
        """Check if role assignment has expired"""
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False


class Team(models.Model):
    """Teams are enhanced groups with role assignments and shared chat functionality"""
    
    TEAM_TYPES = [
        ('project', 'Project Team'),
        ('department', 'Department Team'),
        ('cross_functional', 'Cross-Functional Team'),
        ('temporary', 'Temporary Team'),
        ('executive', 'Executive Team'),
        ('task_force', 'Task Force'),
    ]
    
    PRIVACY_LEVELS = [
        ('public', 'Public - Anyone can see and join'),
        ('private', 'Private - Invitation only'),
        ('secret', 'Secret - Hidden from directory'),
    ]
    
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=20, choices=TEAM_TYPES, default='project')
    privacy_level = models.CharField(max_length=10, choices=PRIVACY_LEVELS, default='private')
    color = models.CharField(max_length=7, default='#10B981')  # Hex color code
    avatar = models.CharField(max_length=10, blank=True)  # Initials for avatar
    
    # Team leadership
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='owned_teams')
    admins = models.ManyToManyField(User, blank=True, related_name='admin_teams')
    members = models.ManyToManyField(User, blank=True, related_name='teams', through='TeamMembership', through_fields=('team', 'user'))
    
    # Role and permission assignments
    assigned_roles = models.ManyToManyField(Role, blank=True, related_name='teams', through='TeamRole')
    
    # Chat and collaboration settings
    chat_enabled = models.BooleanField(default=True)
    file_sharing_enabled = models.BooleanField(default=True)
    external_collaboration = models.BooleanField(default=False)
    
    # Metadata
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'teams'
        verbose_name = 'Team'
        verbose_name_plural = 'Teams'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    @property
    def member_count(self):
        """Count total team members including admins"""
        return self.members.count()
    
    @property
    def role_count(self):
        """Count roles assigned to this team"""
        return self.assigned_roles.count()
    
    @property
    def admin_count(self):
        """Count team administrators"""
        return self.admins.count()
    
    def save(self, *args, **kwargs):
        # Auto-generate avatar from name if not provided
        if not self.avatar and self.name:
            words = self.name.split()
            if len(words) >= 2:
                self.avatar = f"{words[0][0]}{words[1][0]}".upper()
            else:
                self.avatar = self.name[:2].upper()
        super().save(*args, **kwargs)


class TeamMembership(models.Model):
    """Track team membership with roles and permissions"""
    
    MEMBERSHIP_ROLES = [
        ('member', 'Member'),
        ('lead', 'Team Lead'),
        ('coordinator', 'Coordinator'),
        ('specialist', 'Specialist'),
    ]
    
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='memberships')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='team_memberships')
    role = models.CharField(max_length=20, choices=MEMBERSHIP_ROLES, default='member')
    
    # Permissions within the team
    can_invite_members = models.BooleanField(default=False)
    can_manage_chat = models.BooleanField(default=False)
    can_share_files = models.BooleanField(default=True)
    
    # Metadata
    joined_at = models.DateTimeField(auto_now_add=True)
    invited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='team_invitations')
    
    class Meta:
        db_table = 'team_memberships'
        unique_together = ('team', 'user')
        verbose_name = 'Team Membership'
        verbose_name_plural = 'Team Memberships'
    
    def __str__(self):
        return f"{self.user.full_name} -> {self.team.name} ({self.role})"


class TeamRole(models.Model):
    """Many-to-many relationship between teams and roles"""
    
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='team_roles')
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='role_teams')
    assigned_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assigned_team_roles')
    assigned_at = models.DateTimeField(auto_now_add=True)
    
    # Role application scope
    applies_to_all_members = models.BooleanField(default=True, help_text="If true, role applies to all team members")
    specific_members = models.ManyToManyField(User, blank=True, help_text="Specific members this role applies to (if not all)")
    
    class Meta:
        db_table = 'team_roles'
        unique_together = ('team', 'role')
        verbose_name = 'Team Role Assignment'
        verbose_name_plural = 'Team Role Assignments'
    
    def __str__(self):
        return f"{self.team.name} -> {self.role.name}"


class TeamChat(models.Model):
    """Shared chat messages for teams"""
    
    MESSAGE_TYPES = [
        ('text', 'Text Message'),
        ('file', 'File Share'),
        ('system', 'System Message'),
        ('announcement', 'Announcement'),
    ]
    
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='chat_messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='team_messages')
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPES, default='text')
    
    # Message content
    content = models.TextField()
    file_url = models.URLField(blank=True, null=True)
    file_name = models.CharField(max_length=255, blank=True)
    file_size = models.PositiveIntegerField(null=True, blank=True)  # Size in bytes
    
    # Message metadata
    is_edited = models.BooleanField(default=False)
    edited_at = models.DateTimeField(null=True, blank=True)
    is_pinned = models.BooleanField(default=False)
    reply_to = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'team_chats'
        verbose_name = 'Team Chat Message'
        verbose_name_plural = 'Team Chat Messages'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.team.name} - {self.sender.full_name}: {self.content[:50]}..."


class TeamChatRead(models.Model):
    """Track read status of team chat messages"""
    
    message = models.ForeignKey(TeamChat, on_delete=models.CASCADE, related_name='read_by')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='read_team_messages')
    read_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'team_chat_reads'
        unique_together = ('message', 'user')
        verbose_name = 'Team Chat Read Status'
        verbose_name_plural = 'Team Chat Read Statuses'
    
    def __str__(self):
        return f"{self.user.full_name} read message in {self.message.team.name}"

