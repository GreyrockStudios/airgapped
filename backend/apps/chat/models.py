from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
import uuid

User = get_user_model()


class ChatSession(models.Model):
    """Chat session model"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_sessions')
    title = models.CharField(max_length=200, blank=True)
    reference_id = models.CharField(max_length=10, blank=True)
    is_active = models.BooleanField(default=True)
    is_shared = models.BooleanField(default=False)
    pinned = models.BooleanField(default=False)
    model = models.CharField(max_length=100, default='llama3')
    shared_with = models.ManyToManyField(User, blank=True, related_name='shared_chats')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_message_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'chat_sessions'
        ordering = ['-last_message_at', '-created_at']
    
    def __str__(self):
        return f"{self.title or 'Untitled Chat'} - {self.user.full_name}"
    
    def generate_reference_id(self):
        """Generate a unique reference ID like CH-001, CH-002, etc."""
        import random
        import string
        
        # Get the count of existing sessions to determine next number
        count = ChatSession.objects.count() + 1
        
        # Try to create a unique reference ID
        for attempt in range(10):  # Max 10 attempts
            ref_id = f"CH-{count:03d}"
            if not ChatSession.objects.filter(reference_id=ref_id).exists():
                return ref_id
            count += 1
        
        # Fallback to random if sequential fails
        while True:
            random_num = random.randint(1, 9999)
            ref_id = f"CH-{random_num:03d}"
            if not ChatSession.objects.filter(reference_id=ref_id).exists():
                return ref_id
    
    def save(self, *args, **kwargs):
        if not self.title:
            self.title = f"Chat {self.created_at.strftime('%Y-%m-%d %H:%M') if self.created_at else 'Session'}"
        if not self.reference_id:
            self.reference_id = self.generate_reference_id()
        super().save(*args, **kwargs)


class ChatMessage(models.Model):
    """Chat message model"""
    
    MESSAGE_TYPES = [
        ('user', 'User'),
        ('assistant', 'Assistant'),
        ('system', 'System'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='messages')
    message_type = models.CharField(max_length=10, choices=MESSAGE_TYPES)
    content = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    is_edited = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'chat_messages'
        ordering = ['created_at']
    
    def __str__(self):
        return f"{self.message_type}: {self.content[:50]}..."


class ChatFile(models.Model):
    """Files attached to chat messages"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    message = models.ForeignKey(ChatMessage, on_delete=models.CASCADE, related_name='files')
    file = models.FileField(upload_to='chat_files/')
    filename = models.CharField(max_length=255)
    file_size = models.BigIntegerField()
    mime_type = models.CharField(max_length=100)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'chat_files'
    
    def __str__(self):
        return f"{self.filename} - {self.message.session.title}"


class ChatTemplate(models.Model):
    """Chat templates for common use cases"""
    
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    content = models.TextField()
    category = models.CharField(max_length=50, default='general')
    is_public = models.BooleanField(default=False)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_templates')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'chat_templates'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class SharedChat(models.Model):
    """Shared chat permissions and metadata"""
    
    DURATION_CHOICES = [
        (1, '1 day'),
        (7, '7 days'),
        (30, '30 days'),
        (90, '90 days'),
        (365, '1 year'),
        (-1, 'Indefinite'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='shared_instances')
    shared_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chats_shared_by_me')
    shared_with = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chats_shared_with_me')
    duration_days = models.IntegerField(choices=DURATION_CHOICES, default=90)
    allow_reshare = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    shared_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    last_accessed = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'shared_chats'
        unique_together = ['session', 'shared_by', 'shared_with']
        ordering = ['-shared_at']
    
    def save(self, *args, **kwargs):
        # Calculate expiration date
        if self.duration_days > 0:
            self.expires_at = timezone.now() + timezone.timedelta(days=self.duration_days)
        else:
            self.expires_at = None  # Indefinite
        super().save(*args, **kwargs)
        
        # Update session sharing status
        self.session.is_shared = True
        self.session.save()
    
    @property
    def is_expired(self):
        if self.expires_at is None:
            return False
        return timezone.now() > self.expires_at
    
    @property
    def days_remaining(self):
        if self.expires_at is None:
            return -1  # Indefinite
        delta = self.expires_at - timezone.now()
        return max(0, delta.days)
    
    def __str__(self):
        return f"{self.session.title} shared by {self.shared_by.get_full_name()} with {self.shared_with.get_full_name()}"


class ChatAnalytics(models.Model):
    """Analytics for chat usage"""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_analytics')
    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='analytics')
    date = models.DateField(default=timezone.now)
    message_count = models.IntegerField(default=0)
    total_tokens = models.IntegerField(default=0)
    response_time_avg = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'chat_analytics'
        unique_together = ['user', 'session', 'date']
    
    def __str__(self):
        return f"{self.user.full_name} - {self.date} - {self.message_count} messages"

