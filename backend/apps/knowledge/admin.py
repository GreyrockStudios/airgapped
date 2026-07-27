from django.contrib import admin
from .models import Category, Document, KnowledgeEntry, RBACPolicy


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'parent', 'visibility', 'sort_order', 'is_active')
    list_filter = ('visibility', 'is_active')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}
    raw_id_fields = ('parent', 'created_by')


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'original_filename', 'format', 'status', 'uploaded_by', 'created_at')
    list_filter = ('status', 'format')
    search_fields = ('title', 'original_filename')
    raw_id_fields = ('uploaded_by', 'category')


@admin.register(KnowledgeEntry)
class KnowledgeEntryAdmin(admin.ModelAdmin):
    list_display = ('title', 'entry_type', 'status', 'category', 'author', 'is_featured', 'views_count')
    list_filter = ('status', 'entry_type', 'is_featured')
    search_fields = ('title', 'content', 'summary')
    prepopulated_fields = {'slug': ('title',)}
    raw_id_fields = ('author', 'reviewed_by', 'source_document', 'category')


@admin.register(RBACPolicy)
class RBACPolicyAdmin(admin.ModelAdmin):
    list_display = ('name', 'effect', 'action', 'role', 'user', 'category', 'entry', 'priority', 'is_active')
    list_filter = ('effect', 'action', 'is_active')
    search_fields = ('name', 'description')
    raw_id_fields = ('role', 'user', 'team', 'category', 'entry')
