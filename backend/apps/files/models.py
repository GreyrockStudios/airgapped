from django.db import models
from django.contrib.auth import get_user_model
import uuid

User = get_user_model()


class FileUpload(models.Model):
    """File upload model"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploaded_files')
    file = models.FileField(upload_to='user_files/')
    filename = models.CharField(max_length=255)
    file_size = models.BigIntegerField()
    mime_type = models.CharField(max_length=100)
    is_public = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'file_uploads'
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"{self.filename} - {self.user.full_name}"

