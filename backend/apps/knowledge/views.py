from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q, Count
from django.shortcuts import get_object_or_404

from .models import Category, Document, KnowledgeEntry, RBACPolicy
from .serializers import (
    CategorySerializer,
    CategoryListSerializer,
    DocumentSerializer,
    DocumentUploadSerializer,
    KnowledgeEntrySerializer,
    KnowledgeEntryListSerializer,
    RBACPolicySerializer,
)


class IsOwnerOrAdmin(permissions.BasePermission):
    """Allow access to owners, admins, or staff users."""

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.role == 'admin':
            return True
        author = getattr(obj, 'author', None) or getattr(obj, 'uploaded_by', None) or getattr(obj, 'created_by', None)
        return author == request.user


class CategoryViewSet(viewsets.ModelViewSet):
    """CRUD for knowledge categories with hierarchy support."""

    queryset = Category.objects.filter(is_active=True)
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'list':
            return CategoryListSerializer
        return CategorySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        parent_id = self.request.query_params.get('parent')
        if parent_id is not None:
            if parent_id == 'root':
                qs = qs.filter(parent__isnull=True)
            else:
                qs = qs.filter(parent_id=parent_id)
        visibility = self.request.query_params.get('visibility')
        if visibility:
            qs = qs.filter(visibility=visibility)
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class DocumentViewSet(viewsets.ModelViewSet):
    """CRUD for uploaded documents with processing status."""

    queryset = Document.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return DocumentUploadSerializer
        return DocumentSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if not (self.request.user.is_staff or self.request.user.role == 'admin'):
            qs = qs.filter(uploaded_by=self.request.user)
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        instance = serializer.save(uploaded_by=self.request.user)
        # Processing will be triggered via signals or tasks
        instance.status = 'processing'
        instance.save(update_fields=['status'])

    @action(detail=True, methods=['post'])
    def retry(self, request, pk=None):
        """Retry processing a failed document."""
        doc = self.get_object()
        if doc.status != 'failed':
            return Response(
                {'error': 'Only failed documents can be retried'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        doc.status = 'pending'
        doc.error_message = ''
        doc.save(update_fields=['status', 'error_message'])
        return Response({'status': 'pending', 'id': str(doc.id)})


class KnowledgeEntryViewSet(viewsets.ModelViewSet):
    """CRUD for knowledge entries with search and filtering."""

    queryset = KnowledgeEntry.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ['title', 'content', 'summary', 'tags']
    filterset_fields = ['status', 'entry_type', 'category', 'is_featured', 'author']

    def get_serializer_class(self):
        if self.action == 'list':
            return KnowledgeEntryListSerializer
        return KnowledgeEntrySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_staff or user.role == 'admin'):
            # Non-admin users see published entries plus their own drafts
            qs = qs.filter(Q(status='published') | Q(author=user))
        return qs.select_related('category', 'author')

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['post'])
    def publish(self, request, pk=None):
        """Publish a draft or reviewed entry."""
        entry = self.get_object()
        if entry.status not in ('draft', 'review'):
            return Response(
                {'error': 'Only draft or in-review entries can be published'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        from django.utils import timezone
        entry.status = 'published'
        entry.published_at = timezone.now()
        entry.reviewed_by = request.user
        entry.save(update_fields=['status', 'published_at', 'reviewed_by', 'updated_at'])
        return Response(KnowledgeEntrySerializer(entry).data)

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        """Archive a published entry."""
        entry = self.get_object()
        if entry.status != 'published':
            return Response(
                {'error': 'Only published entries can be archived'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        entry.status = 'archived'
        entry.save(update_fields=['status', 'updated_at'])
        return Response(KnowledgeEntrySerializer(entry).data)

    @action(detail=True, methods=['post'])
    def increment_view(self, request, pk=None):
        """Increment the view count for an entry."""
        entry = self.get_object()
        KnowledgeEntry.objects.filter(pk=entry.pk).update(views_count=entry.views_count + 1)
        entry.refresh_from_db()
        return Response({'views_count': entry.views_count})

    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Return featured entries."""
        entries = self.get_queryset().filter(is_featured=True, status='published')[:10]
        serializer = KnowledgeEntryListSerializer(entries, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def search(self, request):
        """Full-text search across entries."""
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query parameter "q" is required'}, status=status.HTTP_400_BAD_REQUEST)
        qs = self.get_queryset().filter(
            Q(title__icontains=query)
            | Q(content__icontains=query)
            | Q(summary__icontains=query)
            | Q(tags__icontains=query)
        )
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = KnowledgeEntryListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = KnowledgeEntryListSerializer(qs, many=True)
        return Response(serializer.data)


class RBACPolicyViewSet(viewsets.ModelViewSet):
    """CRUD for knowledge RBAC policies."""

    queryset = RBACPolicy.objects.filter(is_active=True)
    serializer_class = RBACPolicySerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['effect', 'action', 'role', 'user', 'team', 'category', 'entry']

    def get_queryset(self):
        qs = super().get_queryset()
        entry_id = self.request.query_params.get('entry')
        category_id = self.request.query_params.get('category')
        if entry_id:
            qs = qs.filter(entry_id=entry_id)
        if category_id:
            qs = qs.filter(category_id=category_id)
        return qs.select_related('role', 'user', 'team', 'category', 'entry')


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def knowledge_stats(request):
    """Aggregate statistics for the knowledge base."""
    user = request.user
    base_entries = KnowledgeEntry.objects.all()
    if not (user.is_staff or user.role == 'admin'):
        base_entries = base_entries.filter(Q(status='published') | Q(author=user))

    stats = {
        'total_entries': base_entries.count(),
        'published_entries': base_entries.filter(status='published').count(),
        'draft_entries': base_entries.filter(status='draft').count(),
        'review_entries': base_entries.filter(status='review').count(),
        'categories': Category.objects.filter(is_active=True).count(),
        'documents': Document.objects.filter(
            uploaded_by=user
        ).count() if not (user.is_staff or user.role == 'admin') else Document.objects.count(),
        'by_type': {},
    }
    for entry_type, _ in KnowledgeEntry.ENTRY_TYPE_CHOICES:
        stats['by_type'][entry_type] = base_entries.filter(entry_type=entry_type).count()
    return Response(stats)
