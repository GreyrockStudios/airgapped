from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import (
    User, UserProfile, UserSession, LoginAttempt, UserGroup, Role, Policy, RolePolicy, UserRole,
    Team, TeamMembership, TeamRole, TeamChat, TeamChatRead
)


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ('email', 'username', 'first_name', 'last_name', 'password', 'password_confirm', 'role')
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        # Ensure username is set to email (since users login with email)
        validated_data['username'] = validated_data['email']
        user = User.objects.create_user(**validated_data)
        # Ensure new users are active by default
        user.is_active = True
        user.save()
        # Create user profile
        UserProfile.objects.create(user=user)
        return user


class UserLoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    
    email = serializers.EmailField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(username=email, password=password)
            if not user:
                raise serializers.ValidationError({'error': 'Invalid email or password'})
            if not user.is_active:
                raise serializers.ValidationError({'error': 'User account is disabled'})
            attrs['user'] = user
        else:
            raise serializers.ValidationError({'error': 'Must include email and password'})
        
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile"""
    
    class Meta:
        model = UserProfile
        fields = '__all__'
        read_only_fields = ('user',)


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user data"""
    
    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.ReadOnlyField()
    initials = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = (
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name', 'initials',
            'avatar', 'bio', 'role', 'is_active', 'is_verified', 'last_activity', 'last_login',
            'created_at', 'updated_at', 'profile'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'last_activity')


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user data"""
    
    class Meta:
        model = User
        fields = ('first_name', 'last_name', 'avatar', 'bio', 'role')
    
    def update(self, instance, validated_data):
        # Update user fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing password"""
    
    old_password = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])
    new_password_confirm = serializers.CharField()
    
    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Old password is incorrect')
        return value
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError("New passwords don't match")
        return attrs


class UserSessionSerializer(serializers.ModelSerializer):
    """Serializer for user sessions"""
    
    class Meta:
        model = UserSession
        fields = ('id', 'ip_address', 'user_agent', 'is_active', 'created_at', 'last_activity', 'expires_at')
        read_only_fields = ('id', 'created_at', 'last_activity')


class LoginAttemptSerializer(serializers.ModelSerializer):
    """Serializer for login attempts"""
    
    class Meta:
        model = LoginAttempt
        fields = '__all__'
        read_only_fields = ('timestamp',)


class UserGroupSerializer(serializers.ModelSerializer):
    """Serializer for user groups"""
    
    member_count = serializers.ReadOnlyField()
    members = UserSerializer(many=True, read_only=True)
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = UserGroup
        fields = (
            'id', 'name', 'description', 'type', 'color', 'avatar', 
            'member_count', 'members', 'created_by', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by')
    
    def create(self, validated_data):
        # Set created_by to the current user
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class UserGroupListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing user groups"""
    
    member_count = serializers.ReadOnlyField()
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    
    class Meta:
        model = UserGroup
        fields = (
            'id', 'name', 'description', 'type', 'color', 'avatar', 
            'member_count', 'created_by_name', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


class UserGroupMembershipSerializer(serializers.Serializer):
    """Serializer for managing group membership"""
    
    user_ids = serializers.ListField(
        child=serializers.IntegerField(),
        help_text="List of user IDs to add or remove from the group"
    )
    action = serializers.ChoiceField(
        choices=['add', 'remove'],
        help_text="Action to perform: 'add' or 'remove' users"
    )


# ============================================================================
# ROLE SERIALIZERS
# ============================================================================

class RoleSerializer(serializers.ModelSerializer):
    """Serializer for roles"""
    
    user_count = serializers.ReadOnlyField()
    policy_count = serializers.ReadOnlyField()
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Role
        fields = (
            'id', 'name', 'description', 'type', 'color', 'is_active', 'is_system',
            'user_count', 'policy_count', 'created_by', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'is_system')
    
    def create(self, validated_data):
        # Set created_by to the current user
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class RoleListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing roles"""
    
    user_count = serializers.ReadOnlyField()
    policy_count = serializers.ReadOnlyField()
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    
    class Meta:
        model = Role
        fields = (
            'id', 'name', 'description', 'type', 'color', 'is_active', 'is_system',
            'user_count', 'policy_count', 'created_by_name', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


# ============================================================================
# POLICY SERIALIZERS
# ============================================================================

class PolicySerializer(serializers.ModelSerializer):
    """Serializer for policies"""
    
    role_count = serializers.ReadOnlyField()
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Policy
        fields = (
            'id', 'name', 'description', 'type', 'effect', 'resource', 'actions', 
            'conditions', 'is_active', 'is_system', 'role_count', 'created_by', 
            'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'is_system')
    
    def create(self, validated_data):
        # Set created_by to the current user
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class PolicyListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing policies"""
    
    role_count = serializers.ReadOnlyField()
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    
    class Meta:
        model = Policy
        fields = (
            'id', 'name', 'description', 'type', 'effect', 'resource', 'is_active', 
            'is_system', 'role_count', 'created_by_name', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


# ============================================================================
# ROLE-POLICY RELATIONSHIP SERIALIZERS
# ============================================================================

class RolePolicySerializer(serializers.ModelSerializer):
    """Serializer for role-policy assignments"""
    
    role = RoleListSerializer(read_only=True)
    policy = PolicyListSerializer(read_only=True)
    assigned_by = UserSerializer(read_only=True)
    
    class Meta:
        model = RolePolicy
        fields = ('id', 'role', 'policy', 'assigned_by', 'assigned_at')
        read_only_fields = ('id', 'assigned_at', 'assigned_by')


class RolePolicyAssignmentSerializer(serializers.Serializer):
    """Serializer for managing role-policy assignments"""
    
    policy_ids = serializers.ListField(
        child=serializers.IntegerField(),
        help_text="List of policy IDs to assign or remove from the role"
    )
    action = serializers.ChoiceField(
        choices=['assign', 'remove'],
        help_text="Action to perform: 'assign' or 'remove' policies"
    )


# ============================================================================
# USER-ROLE RELATIONSHIP SERIALIZERS
# ============================================================================

class UserRoleSerializer(serializers.ModelSerializer):
    """Serializer for user-role assignments"""
    
    user = UserSerializer(read_only=True)
    role = RoleListSerializer(read_only=True)
    assigned_by = UserSerializer(read_only=True)
    is_expired = serializers.ReadOnlyField()
    
    class Meta:
        model = UserRole
        fields = ('id', 'user', 'role', 'assigned_by', 'assigned_at', 'expires_at', 'is_expired')
        read_only_fields = ('id', 'assigned_at', 'assigned_by')


class UserRoleAssignmentSerializer(serializers.Serializer):
    """Serializer for managing user-role assignments"""
    
    user_ids = serializers.ListField(
        child=serializers.IntegerField(),
        help_text="List of user IDs to assign or remove from the role"
    )
    action = serializers.ChoiceField(
        choices=['assign', 'remove'],
        help_text="Action to perform: 'assign' or 'remove' users"
    )
    expires_at = serializers.DateTimeField(
        required=False,
        allow_null=True,
        help_text="Optional expiration date for role assignments"
    )


# ============================================================================
# TEAM SERIALIZERS
# ============================================================================

class TeamMembershipSerializer(serializers.ModelSerializer):
    """Serializer for team membership details"""
    
    user = UserSerializer(read_only=True)
    invited_by = UserSerializer(read_only=True)
    
    class Meta:
        model = TeamMembership
        fields = (
            'id', 'user', 'role', 'can_invite_members', 'can_manage_chat', 
            'can_share_files', 'joined_at', 'invited_by'
        )
        read_only_fields = ('id', 'joined_at', 'invited_by')


class TeamRoleSerializer(serializers.ModelSerializer):
    """Serializer for team-role assignments"""
    
    role = RoleListSerializer(read_only=True)
    assigned_by = UserSerializer(read_only=True)
    specific_members = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = TeamRole
        fields = (
            'id', 'role', 'assigned_by', 'assigned_at', 'applies_to_all_members', 'specific_members'
        )
        read_only_fields = ('id', 'assigned_at', 'assigned_by')


class TeamListSerializer(serializers.ModelSerializer):
    """Serializer for team list view"""
    
    owner = UserSerializer(read_only=True)
    member_count = serializers.ReadOnlyField()
    role_count = serializers.ReadOnlyField()
    admin_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Team
        fields = (
            'id', 'name', 'description', 'type', 'privacy_level', 'color', 'avatar',
            'owner', 'member_count', 'role_count', 'admin_count', 'chat_enabled',
            'file_sharing_enabled', 'external_collaboration', 'is_active',
            'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'avatar')


class TeamDetailSerializer(serializers.ModelSerializer):
    """Serializer for detailed team view"""
    
    owner = UserSerializer(read_only=True)
    admins = UserSerializer(many=True, read_only=True)
    memberships = TeamMembershipSerializer(many=True, read_only=True)
    team_roles = TeamRoleSerializer(many=True, read_only=True)
    member_count = serializers.ReadOnlyField()
    role_count = serializers.ReadOnlyField()
    admin_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Team
        fields = (
            'id', 'name', 'description', 'type', 'privacy_level', 'color', 'avatar',
            'owner', 'admins', 'memberships', 'team_roles', 'member_count', 
            'role_count', 'admin_count', 'chat_enabled', 'file_sharing_enabled',
            'external_collaboration', 'is_active', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'avatar')


class TeamCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating and updating teams"""
    
    class Meta:
        model = Team
        fields = (
            'name', 'description', 'type', 'privacy_level', 'color',
            'chat_enabled', 'file_sharing_enabled', 'external_collaboration'
        )
    
    def create(self, validated_data):
        # Set the owner to the current user
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)


class TeamMemberManagementSerializer(serializers.Serializer):
    """Serializer for managing team members"""
    
    user_ids = serializers.ListField(
        child=serializers.IntegerField(),
        help_text="List of user IDs to add or remove from the team"
    )
    action = serializers.ChoiceField(
        choices=['add', 'remove'],
        help_text="Action to perform: 'add' or 'remove' members"
    )
    role = serializers.ChoiceField(
        choices=TeamMembership.MEMBERSHIP_ROLES,
        default='member',
        help_text="Role to assign to new members"
    )
    permissions = serializers.DictField(
        required=False,
        help_text="Permissions to assign: can_invite_members, can_manage_chat, can_share_files"
    )


class TeamRoleAssignmentSerializer(serializers.Serializer):
    """Serializer for managing team role assignments"""
    
    role_ids = serializers.ListField(
        child=serializers.IntegerField(),
        help_text="List of role IDs to assign or remove from the team"
    )
    action = serializers.ChoiceField(
        choices=['assign', 'remove'],
        help_text="Action to perform: 'assign' or 'remove' roles"
    )
    applies_to_all_members = serializers.BooleanField(
        default=True,
        help_text="Whether role applies to all team members"
    )
    specific_member_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        help_text="Specific member IDs if not applying to all members"
    )


# ============================================================================
# TEAM CHAT SERIALIZERS
# ============================================================================

class TeamChatReadSerializer(serializers.ModelSerializer):
    """Serializer for chat read status"""
    
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = TeamChatRead
        fields = ('id', 'user', 'read_at')
        read_only_fields = ('id', 'read_at')


class TeamChatSerializer(serializers.ModelSerializer):
    """Serializer for team chat messages"""
    
    sender = UserSerializer(read_only=True)
    reply_to = serializers.SerializerMethodField()
    read_by = TeamChatReadSerializer(many=True, read_only=True)
    read_count = serializers.SerializerMethodField()
    
    class Meta:
        model = TeamChat
        fields = (
            'id', 'sender', 'message_type', 'content', 'file_url', 'file_name',
            'file_size', 'is_edited', 'edited_at', 'is_pinned', 'reply_to',
            'read_by', 'read_count', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'sender', 'is_edited', 'edited_at', 'created_at', 'updated_at')
    
    def get_reply_to(self, obj):
        if obj.reply_to:
            return {
                'id': obj.reply_to.id,
                'sender': obj.reply_to.sender.full_name,
                'content': obj.reply_to.content[:100] + '...' if len(obj.reply_to.content) > 100 else obj.reply_to.content,
                'created_at': obj.reply_to.created_at
            }
        return None
    
    def get_read_count(self, obj):
        return obj.read_by.count()
    
    def create(self, validated_data):
        # Set the sender to the current user
        validated_data['sender'] = self.context['request'].user
        # Set the team from the URL
        validated_data['team_id'] = self.context['team_id']
        return super().create(validated_data)


class TeamChatCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating team chat messages"""
    
    class Meta:
        model = TeamChat
        fields = ('message_type', 'content', 'file_url', 'file_name', 'file_size', 'reply_to')
    
    def create(self, validated_data):
        # Set the sender to the current user
        validated_data['sender'] = self.context['request'].user
        # Set the team from the URL
        validated_data['team_id'] = self.context['team_id']
        return super().create(validated_data)

