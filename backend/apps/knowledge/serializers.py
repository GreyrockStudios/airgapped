from rest_framework import serializers
from .models import Category, Document, KnowledgeEntry, RBACPolicy


class CategorySerializer(serializers.ModelSerializer):
    """Full serializer for Category CRUD."""

    depth = serializers.IntegerField(read_only=True)
    full_path = serializers.CharField(read_only=True)
    entry_count = serializers.SerializerMethodField()
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = (
            'id', 'name', 'slug', 'description', 'parent', 'icon', 'color',
            'sort_order', 'visibility', 'is_active', 'created_by',
            'depth', 'full_path', 'entry_count', 'children',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'slug', 'depth', 'full_path', 'entry_count', 'created_at', 'updated_at')

    def get_entry_count(self, obj):
        return obj.entries.filter(status='published').count()

    def get_children(self, obj):
        children = obj.children.filter(is_active=True)
        return CategoryListSerializer(children, many=True).data


class CategoryListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for nested/list views."""

    entry_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'icon', 'color', 'sort_order', 'entry_count')

    def get_entry_count(self, obj):
        return obj.entries.filter(status='published').count()


class DocumentSerializer(serializers.ModelSerializer):
    """Full serializer for Document CRUD."""

    file_size_display = serializers.CharField(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)

    class Meta:
        model = Document
        fields = (
            'id', 'title', 'file', 'original_filename', 'file_size',
            'file_size_display', 'mime_type', 'format', 'status',
            'extracted_text', 'metadata', 'error_message', 'category',
            'category_name', 'uploaded_by', 'created_at', 'updated_at',
        )
        read_only_fields = (
            'id', 'extracted_text', 'status', 'error_message',
            'created_at', 'updated_at',
        )


class DocumentUploadSerializer(serializers.ModelSerializer):
    """Serializer for document upload (file field required)."""

    class Meta:
        model = Document
        fields = ('id', 'title', 'file', 'category')
        read_only_fields = ('id',)


class KnowledgeEntrySerializer(serializers.ModelSerializer):
    """Full serializer for KnowledgeEntry CRUD."""

    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    author_name = serializers.CharField(source='author.get_full_name', read_only=True, default=None)

    class Meta:
        model = KnowledgeEntry
        fields = (
            'id', 'title', 'slug', 'content', 'summary', 'entry_type',
            'status', 'category', 'category_name', 'source_document', 'tags',
            'metadata', 'version', 'is_featured', 'views_count',
            'author', 'author_name', 'reviewed_by', 'published_at',
            'created_at', 'updated_at',
        )
        read_only_fields = (
            'id', 'slug', 'version', 'views_count', 'created_at', 'updated_at',
        )


class KnowledgeEntryListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""

    category_name = serializers.CharField(source='category.name', read_only=True, default=None)

    class Meta:
        model = KnowledgeEntry
        fields = (
            'id', 'title', 'slug', 'summary', 'entry_type', 'status',
            'category', 'category_name', 'is_featured', 'views_count',
            'published_at', 'updated_at',
        )


class RBACPolicySerializer(serializers.ModelSerializer):
    """Full serializer for RBACPolicy CRUD."""

    role_name = serializers.CharField(source='role.name', read_only=True, default=None)
    user_email = serializers.EmailField(source='user.email', read_only=True, default=None)
    team_name = serializers.CharField(source='team.name', read_only=True, default=None)
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    entry_title = serializers.CharField(source='entry.title', read_only=True, default=None)

    class Meta:
        model = RBACPolicy
        fields = (
            'id', 'name', 'description', 'effect', 'action',
            'role', 'role_name', 'user', 'user_email', 'team', 'team_name',
            'category', 'category_name', 'entry', 'entry_title',
            'conditions', 'priority', 'is_active', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')
