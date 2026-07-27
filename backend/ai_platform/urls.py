"""
URL configuration for ai_platform project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
from apps.accounts.views import UserProfileView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/me/', UserProfileView.as_view(), name='user-me-alias'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh-alias'),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/accounts/', include('apps.accounts.urls')),  # Added for admin user management
    path('api/chat/', include('apps.chat.urls')),
    path('api/projects/', include('apps.projects.urls')),
    path('api/files/', include('apps.files.urls')),
    path('api/dashboard/', include('apps.dashboard.urls')),
    path('api/knowledge/', include('apps.knowledge.urls')),
    path('api/admin-portal/', include('apps.admin_portal.urls')),
    path('api/admin/', include('apps.admin_portal.urls')),  # Frontend compatibility alias
    path('api/modules/', include('apps.modules.urls')),
    path('api/allauth/', include('allauth.urls')),
]

# Serve static and media files in development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    
    # Add debug toolbar
    if 'debug_toolbar' in settings.INSTALLED_APPS:
        import debug_toolbar
        urlpatterns = [
            path('__debug__/', include(debug_toolbar.urls)),
        ] + urlpatterns


