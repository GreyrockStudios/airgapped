"""Celery configuration for AirGapped platform."""
import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ai_platform.settings')

app = Celery('ai_platform')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()
