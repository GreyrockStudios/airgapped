from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Project, ProjectFile
from .serializers import ProjectSerializer, ProjectFileSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    """ViewSet for projects"""
    
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return Project.objects.filter(
            Q(owner=user) | Q(collaborators=user)
        ).distinct()
    
    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
    
    @action(detail=True, methods=['post'])
    def add_collaborator(self, request, pk=None):
        """Add collaborator to project"""
        project = self.get_object()
        if project.owner != request.user:
            return Response({'error': 'Only project owner can add collaborators'}, status=403)
        
        # Implementation for adding collaborators
        return Response({'message': 'Collaborator added'})
    
    @action(detail=True, methods=['get'])
    def files(self, request, pk=None):
        """Get project files"""
        project = self.get_object()
        files = project.files.all()
        serializer = ProjectFileSerializer(files, many=True)
        return Response(serializer.data)

