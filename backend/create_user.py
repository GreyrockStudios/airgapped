#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ai_platform.settings')
sys.path.append('/app')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

# Create or update user
email = 'user@user.com'
password = 'password123'

try:
    user = User.objects.get(email=email)
    user.set_password(password)
    user.is_superuser = True
    user.is_staff = True
    user.save()
    print(f"Updated admin user: {email}")
except User.DoesNotExist:
    user = User.objects.create_superuser(
        username=email,
        email=email,
        password=password,
        first_name='Admin',
        last_name='User'
    )
    print(f"Created new admin user: {email}")

print("User setup complete!")
