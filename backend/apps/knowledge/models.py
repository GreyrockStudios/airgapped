import uuid
from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Category(models.Model):
    """Hierarchical category for organizing knowledge entries."""

    VISIBILITY_CHOICES = [
        ('public', 'Public'),
        ('internal', 'Internal'),
        ('restricted', 'Restricted'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    description = models.TextField(blank=True)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
    )
    icon = models.CharField(max_length=50, blank=True, help_text='Icon name or CSS class')
    color = models.CharField(max_length=7, default='#3B82F6', help_text='Hex color code')
    sort_order = models.PositiveIntegerField(default=0, help_text='Lower values appear first')
    visibility = models.CharField(
        max_length=20,
        choices=VISIBILITY_CHOICES,
        default='internal',
    )
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_categories',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'knowledge_categories'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['sort_order', 'name']

    def __str__(self):
        return self.name

    @property
    def depth(self):
        depth = 0
        node = self
        while node.parent:
            depth += 1
            node = node.parent
        return depth

    @property
    def full_path(self):
        parts = []
        node = self
        while node:
            parts.append(node.name)
            node = node.parent
        return ' / '.join(reversed(parts))


class Document(models.Model):
    """Uploaded document before ingestion into knowledge entries."""

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    FORMAT_CHOICES = [
        ('pdf', 'PDF'),
        ('docx', 'Word Document'),
        ('pptx', 'PowerPoint'),
        ('txt', 'Plain Text'),
        ('md', 'Markdown'),
        ('html', 'HTML'),
        ('csv', 'CSV'),
        ('json', 'JSON'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=500)
    file = models.FileField(upload_to='knowledge_documents/')
    original_filename = models.CharField(max_length=255)
    file_size = models.BigIntegerField(help_text='Size in bytes')
    mime_type = models.CharField(max_length=100)
    format = models.CharField(max_length=10, choices=FORMAT_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    extracted_text = models.TextField(blank=True, help_text='Raw text extracted from the document')
    metadata = models.JSONField(default=dict, blank=True, help_text='Document metadata')
    error_message = models.TextField(blank=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='documents',
    )
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='knowledge_documents',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'knowledge_documents'
        verbose_name = 'Document'
        verbose_name_plural = 'Documents'
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    @property
    def file_size_display(self):
        size = self.file_size
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size < 1024:
                return f'{size:.1f} {unit}'
            size /= 1024
        return f'{size:.1f} TB'


class KnowledgeEntry(models.Model):
    """A curated knowledge entry, potentially derived from an uploaded document."""

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('review', 'In Review'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]

    ENTRY_TYPE_CHOICES = [
        ('article', 'Article'),
        ('faq', 'FAQ'),
        ('howto', 'How-To'),
        ('reference', 'Reference'),
        ('policy', 'Policy'),
        ('glossary', 'Glossary Term'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=500)
    slug = models.SlugField(max_length=500, unique=True)
    content = models.TextField(help_text='Main content in Markdown or rich text')
    summary = models.TextField(blank=True, help_text='Brief summary for search results')
    entry_type = models.CharField(
        max_length=20,
        choices=ENTRY_TYPE_CHOICES,
        default='article',
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='entries',
    )
    source_document = models.ForeignKey(
        Document,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='derived_entries',
    )
    tags = models.JSONField(default=list, blank=True, help_text='List of tag strings')
    metadata = models.JSONField(default=dict, blank=True, help_text='Structured metadata')
    version = models.PositiveIntegerField(default=1, help_text='Entry version number')
    is_featured = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)
    author = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='knowledge_entries',
    )
    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_entries',
    )
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'knowledge_entries'
        verbose_name = 'Knowledge Entry'
        verbose_name_plural = 'Knowledge Entries'
        ordering = ['-published_at', '-updated_at']

    def __str__(self):
        return self.title


class RBACPolicy(models.Model):
    """Role-based access control policies for knowledge entries and categories."""

    EFFECT_CHOICES = [
        ('allow', 'Allow'),
        ('deny', 'Deny'),
    ]

    ACTION_CHOICES = [
        ('view', 'View'),
        ('edit', 'Edit'),
        ('delete', 'Delete'),
        ('publish', 'Publish'),
        ('manage', 'Manage'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    effect = models.CharField(max_length=10, choices=EFFECT_CHOICES, default='allow')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)

    role = models.ForeignKey(
        'accounts.Role',
        on_delete=models.CASCADE,
        related_name='knowledge_policies',
        null=True,
        blank=True,
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='knowledge_policies',
        null=True,
        blank=True,
    )
    team = models.ForeignKey(
        'accounts.Team',
        on_delete=models.CASCADE,
        related_name='knowledge_policies',
        null=True,
        blank=True,
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='rbac_policies',
        null=True,
        blank=True,
    )
    entry = models.ForeignKey(
        KnowledgeEntry,
        on_delete=models.CASCADE,
        related_name='rbac_policies',
        null=True,
        blank=True,
    )

    conditions = models.JSONField(
        default=dict,
        blank=True,
        help_text='Additional conditions (e.g. time-of-day, IP range)',
    )
    priority = models.IntegerField(
        default=0,
        help_text='Higher priority policies override lower ones',
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'knowledge_rbac_policies'
        verbose_name = 'Knowledge RBAC Policy'
        verbose_name_plural = 'Knowledge RBAC Policies'
        ordering = ['-priority', 'name']

    def __str__(self):
        target = self.category or self.entry or 'Global'
        return f'{self.effect.upper()} {self.action} on {target} — {self.name}'

    def clean(self):
        from django.core.exceptions import ValidationError
        if not self.role and not self.user and not self.team:
            raise ValidationError('At least one of role, user, or team must be specified.')
        if not self.category and not self.entry:
            raise ValidationError('At least one of category or entry must be specified.')
        if self.category and self.entry and self.entry.category != self.category:
            raise ValidationError('Entry must belong to the specified category.')
