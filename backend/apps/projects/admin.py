from django.contrib import admin
from .models import Project, ProjectFile


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'status', 'is_public', 'created_at')
    list_filter = ('status', 'is_public', 'created_at')
    search_fields = ('name', 'description', 'owner__email')
    raw_id_fields = ('owner',)
    filter_horizontal = ('collaborators',)


@admin.register(ProjectFile)
class ProjectFileAdmin(admin.ModelAdmin):
    list_display = ('filename', 'project', 'uploaded_by', 'file_size', 'uploaded_at')
    list_filter = ('uploaded_at', 'mime_type')
    search_fields = ('filename', 'project__name')
    raw_id_fields = ('project', 'uploaded_by')

