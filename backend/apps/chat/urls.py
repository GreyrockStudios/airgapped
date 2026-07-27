from django.urls import path
from . import views

app_name = 'chat'

urlpatterns = [
    path('health/', views.ai_service_health, name='ai_service_health'),
    path('sessions/', views.chat_sessions, name='chat_sessions'),
    path('sessions/create/', views.create_chat_session, name='create_chat_session'),
    path('sessions/<uuid:session_id>/', views.chat_session_detail, name='chat_session_detail'),
    path('sessions/<uuid:session_id>/messages/', views.chat_messages, name='chat_messages'),
    path('sessions/<uuid:session_id>/summary/', views.generate_session_summary, name='generate_session_summary'),
    path('sessions/<uuid:session_id>/title/', views.update_session_title, name='update_session_title'),
    path('sessions/<uuid:session_id>/messages/search/', views.search_messages, name='search_messages'),
    path('sessions/<uuid:session_id>/share/', views.share_chat, name='share_chat'),
    path('shared/', views.get_shared_chats, name='get_shared_chats'),
]