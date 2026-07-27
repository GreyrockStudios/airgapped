from django.urls import path
from . import views

urlpatterns = [
    # Dashboard endpoints
    path('overview/', views.system_overview, name='admin-system-overview'),
    path('user-analytics/', views.user_analytics, name='admin-user-analytics'),
    path('content-analytics/', views.content_analytics, name='admin-content-analytics'),
    path('health/', views.system_health, name='admin-system-health'),
    
    # Session management
    path('sessions/', views.admin_sessions, name='admin-sessions'),
    path('sessions/<int:session_id>/', views.admin_session_detail, name='admin-session-detail'),
    
    # User management (IAM)
    path('users/', views.admin_users, name='admin-users'),
    path('users/<int:user_id>/', views.admin_user_detail, name='admin-user-detail'),
    
    # Role and policy management
    path('roles/', views.admin_roles, name='admin-roles'),
    path('policies/', views.admin_policies, name='admin-policies'),
    
    # Audit and compliance
    path('audit/', views.admin_audit_logs, name='admin-audit-logs'),
    path('compliance/', views.admin_compliance, name='admin-compliance'),
    
    # Billing
    path('billing/', views.admin_billing, name='admin-billing'),
]
