from django.contrib import admin
from .models import ChatSession, ChatMessage, ChatFile, ChatTemplate, ChatAnalytics


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    """Admin interface for ChatSession model"""
    
    list_display = ('title', 'user', 'is_active', 'is_shared', 'created_at', 'last_message_at')
    list_filter = ('is_active', 'is_shared', 'created_at')
    search_fields = ('title', 'user__email', 'user__first_name', 'user__last_name')
    raw_id_fields = ('user',)
    filter_horizontal = ('shared_with',)
    readonly_fields = ('id', 'created_at', 'updated_at', 'last_message_at')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    """Admin interface for ChatMessage model"""
    
    list_display = ('session', 'message_type', 'content_preview', 'created_at', 'is_edited')
    list_filter = ('message_type', 'is_edited', 'created_at')
    search_fields = ('content', 'session__title', 'session__user__email')
    raw_id_fields = ('session',)
    readonly_fields = ('id', 'created_at', 'updated_at')
    
    def content_preview(self, obj):
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    content_preview.short_description = 'Content Preview'


@admin.register(ChatFile)
class ChatFileAdmin(admin.ModelAdmin):
    """Admin interface for ChatFile model"""
    
    list_display = ('filename', 'message', 'file_size', 'mime_type', 'uploaded_at')
    list_filter = ('mime_type', 'uploaded_at')
    search_fields = ('filename', 'message__session__title')
    raw_id_fields = ('message',)
    readonly_fields = ('id', 'uploaded_at')


@admin.register(ChatTemplate)
class ChatTemplateAdmin(admin.ModelAdmin):
    """Admin interface for ChatTemplate model"""
    
    list_display = ('name', 'category', 'is_public', 'created_by', 'created_at')
    list_filter = ('category', 'is_public', 'created_at')
    search_fields = ('name', 'description', 'content')
    raw_id_fields = ('created_by',)
    readonly_fields = ('created_at', 'updated_at')


@admin.register(ChatAnalytics)
class ChatAnalyticsAdmin(admin.ModelAdmin):
    """Admin interface for ChatAnalytics model"""
    
    list_display = ('user', 'session', 'date', 'message_count', 'total_tokens', 'response_time_avg')
    list_filter = ('date', 'created_at')
    search_fields = ('user__email', 'session__title')
    raw_id_fields = ('user', 'session')
    readonly_fields = ('created_at',)

