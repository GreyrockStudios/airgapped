from django.contrib import admin
from .models import FileUpload


@admin.register(FileUpload)
class FileUploadAdmin(admin.ModelAdmin):
    list_display = ('filename', 'user', 'file_size', 'mime_type', 'is_public', 'uploaded_at')
    list_filter = ('is_public', 'mime_type', 'uploaded_at')
    search_fields = ('filename', 'user__email')
    raw_id_fields = ('user',)

