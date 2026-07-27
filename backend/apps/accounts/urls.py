from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # Authentication
    path('register/', views.UserRegistrationView.as_view(), name='user-register'),
    path('login/', views.UserLoginView.as_view(), name='user-login'),
    path('logout/', views.UserLogoutView.as_view(), name='user-logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('refresh/', TokenRefreshView.as_view(), name='token-refresh-alias'),
    
    # User Profile
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    path('me/', views.UserProfileView.as_view(), name='user-me'),
    path('update/', views.UserUpdateView.as_view(), name='user-update'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change-password'),
    path('verify/', views.verify_user, name='verify-user'),
    
    # Sessions
    path('sessions/', views.UserSessionsView.as_view(), name='user-sessions'),
    path('sessions/<int:session_id>/terminate/', views.TerminateSessionView.as_view(), name='terminate-session'),
    
    # Dashboard
    path('dashboard/', views.user_dashboard_data, name='user-dashboard'),
    
    # Team Members
    path('team-members/', views.get_team_members, name='team-members'),
    
    # Admin User Management
    path('admin/users/', views.AdminUserListView.as_view(), name='admin-users-list'),
    path('admin/users/<int:id>/', views.AdminUserDetailView.as_view(), name='admin-user-detail'),
    path('admin/users/bulk-action/', views.admin_user_bulk_action, name='admin-user-bulk-action'),
    path('admin/dashboard/stats/', views.admin_dashboard_stats, name='admin-dashboard-stats'),
    
    # Admin Session Management
    path('admin/sessions/', views.admin_user_sessions, name='admin-sessions-list'),
    path('admin/sessions/history/', views.admin_session_history, name='admin-session-history'),
    path('admin/sessions/<int:session_id>/terminate/', views.admin_terminate_session, name='admin-terminate-session'),
    path('admin/users/<int:user_id>/terminate-sessions/', views.admin_terminate_user_sessions, name='admin-terminate-user-sessions'),
    
    # Session Activity Management
    path('session/status/', views.session_status, name='session-status'),
    path('session/extend/', views.extend_session, name='extend-session'),
    path('session/settings/', views.session_settings, name='session-settings'),
    
    # User Groups
    path('groups/', views.UserGroupListCreateView.as_view(), name='usergroup-list-create'),
    path('groups/<int:pk>/', views.UserGroupDetailView.as_view(), name='usergroup-detail'),
    path('groups/<int:pk>/members/', views.UserGroupMembersView.as_view(), name='usergroup-members'),
    path('users/<int:user_id>/groups/', views.user_groups_for_user, name='user-groups'),
    
    # Roles
    path('roles/', views.RoleListCreateView.as_view(), name='role-list-create'),
    path('roles/<int:pk>/', views.RoleDetailView.as_view(), name='role-detail'),
    path('roles/<int:pk>/policies/', views.RolePoliciesView.as_view(), name='role-policies'),
    path('roles/<int:pk>/users/', views.RoleUsersView.as_view(), name='role-users'),
    path('users/<int:user_id>/roles/', views.user_roles_for_user, name='user-roles'),
    
    # Policies
    path('policies/', views.PolicyListCreateView.as_view(), name='policy-list-create'),
    path('policies/<int:pk>/', views.PolicyDetailView.as_view(), name='policy-detail'),
    
    # Teams
    path('teams/', views.TeamListCreateView.as_view(), name='team-list-create'),
    path('teams/<int:pk>/', views.TeamDetailView.as_view(), name='team-detail'),
    path('teams/<int:pk>/members/', views.TeamMembersView.as_view(), name='team-members'),
    path('teams/<int:pk>/roles/', views.TeamRolesView.as_view(), name='team-roles'),
    path('teams/<int:pk>/chat/', views.TeamChatView.as_view(), name='team-chat'),
]

