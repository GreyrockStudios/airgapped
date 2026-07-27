from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet, basename='knowledge-category')
router.register(r'documents', views.DocumentViewSet, basename='knowledge-document')
router.register(r'entries', views.KnowledgeEntryViewSet, basename='knowledge-entry')
router.register(r'policies', views.RBACPolicyViewSet, basename='knowledge-rbac-policy')

urlpatterns = [
    path('stats/', views.knowledge_stats, name='knowledge-stats'),
    path('', include(router.urls)),
]
