from django.urls import path
from . import views

urlpatterns = [
    path('', views.list_modules, name='modules-list'),
    path('state/', views.registry_state, name='modules-registry-state'),
    path('<str:module_id>/', views.module_detail, name='module-detail'),
    path('admin-sections/', views.admin_sections, name='modules-admin-sections'),
    path('knowledge-categories/', views.knowledge_categories, name='modules-knowledge-categories'),
    path('agent-tools/', views.agent_tools, name='modules-agent-tools'),
    path('chat-commands/', views.chat_commands, name='modules-chat-commands'),
    path('dashboard-widgets/', views.dashboard_widgets, name='modules-dashboard-widgets'),
    path('translation-glossaries/', views.translation_glossaries, name='modules-translation-glossaries'),
    path('mcp-endpoints/', views.mcp_endpoints, name='modules-mcp-endpoints'),
    path('document-templates/', views.document_templates, name='modules-document-templates'),
    path('rbac-policies/', views.rbac_policies, name='modules-rbac-policies'),
    path('compliance-rules/', views.compliance_rules, name='modules-compliance-rules'),
]
