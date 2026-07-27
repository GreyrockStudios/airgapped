from rest_framework import serializers
from .models import Project, ProjectFile


class ProjectSerializer(serializers.ModelSerializer):
    """Serializer for projects"""
    
    class Meta:
        model = Project
        fields = '__all__'
        read_only_fields = ('id', 'owner', 'created_at', 'updated_at')


class ProjectFileSerializer(serializers.ModelSerializer):
    """Serializer for project files"""
    
    class Meta:
        model = ProjectFile
        fields = '__all__'
        read_only_fields = ('id', 'uploaded_at')

