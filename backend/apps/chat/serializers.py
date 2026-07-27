from rest_framework import serializers
from .models import ChatSession, ChatMessage, ChatFile, ChatTemplate, ChatAnalytics


class ChatFileSerializer(serializers.ModelSerializer):
    """Serializer for chat files"""
    
    class Meta:
        model = ChatFile
        fields = ('id', 'filename', 'file_size', 'mime_type', 'uploaded_at')
        read_only_fields = ('id', 'uploaded_at')


class ChatMessageSerializer(serializers.ModelSerializer):
    """Serializer for chat messages"""
    
    files = ChatFileSerializer(many=True, read_only=True)
    user_name = serializers.SerializerMethodField()
    user_initials = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatMessage
        fields = (
            'id', 'message_type', 'content', 'metadata', 'is_edited',
            'created_at', 'updated_at', 'files', 'user_name', 'user_initials'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')
    
    def get_user_name(self, obj):
        if obj.message_type == 'user':
            return obj.session.user.full_name
        elif obj.message_type == 'assistant':
            return 'AI Assistant'
        return 'System'
    
    def get_user_initials(self, obj):
        if obj.message_type == 'user':
            return obj.session.user.initials
        elif obj.message_type == 'assistant':
            return 'AI'
        return 'SYS'


class ChatSessionSerializer(serializers.ModelSerializer):
    """Serializer for chat sessions"""
    
    messages = ChatMessageSerializer(many=True, read_only=True)
    message_count = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    shared_with_users = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatSession
        fields = (
            'id', 'title', 'is_active', 'is_shared', 'created_at',
            'updated_at', 'last_message_at', 'messages', 'message_count',
            'last_message', 'shared_with_users'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'last_message_at')
    
    def get_message_count(self, obj):
        return obj.messages.count()
    
    def get_last_message(self, obj):
        last_msg = obj.messages.last()
        if last_msg:
            return ChatMessageSerializer(last_msg).data
        return None
    
    def get_shared_with_users(self, obj):
        return [
            {
                'id': user.id,
                'name': user.full_name,
                'email': user.email
            }
            for user in obj.shared_with.all()
        ]


class ChatSessionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating chat sessions"""
    
    class Meta:
        model = ChatSession
        fields = ('title',)
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ChatMessageCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating chat messages"""
    
    class Meta:
        model = ChatMessage
        fields = ('content', 'message_type', 'metadata')
    
    def create(self, validated_data):
        session_id = self.context['session_id']
        validated_data['session_id'] = session_id
        return super().create(validated_data)


class ChatTemplateSerializer(serializers.ModelSerializer):
    """Serializer for chat templates"""
    
    created_by_name = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatTemplate
        fields = (
            'id', 'name', 'description', 'content', 'category',
            'is_public', 'created_by_name', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')
    
    def get_created_by_name(self, obj):
        return obj.created_by.full_name


class ChatAnalyticsSerializer(serializers.ModelSerializer):
    """Serializer for chat analytics"""
    
    class Meta:
        model = ChatAnalytics
        fields = '__all__'
        read_only_fields = ('created_at',)


class ShareChatSerializer(serializers.Serializer):
    """Serializer for sharing chat sessions"""
    
    user_emails = serializers.ListField(
        child=serializers.EmailField(),
        allow_empty=False
    )
    
    def validate_user_emails(self, value):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        # Check if all users exist
        existing_emails = set(User.objects.filter(email__in=value).values_list('email', flat=True))
        missing_emails = set(value) - existing_emails
        
        if missing_emails:
            raise serializers.ValidationError(
                f"Users with these emails don't exist: {', '.join(missing_emails)}"
            )
        
        return value

