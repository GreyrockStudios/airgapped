"""
Activity tracking middleware for session management
"""
from django.utils import timezone
from django.conf import settings
from django.utils.deprecation import MiddlewareMixin
from .models import User, UserSession
import logging

logger = logging.getLogger(__name__)


class ActivityTrackingMiddleware(MiddlewareMixin):
    """
    Middleware to track user activity and update last_activity timestamps
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        super().__init__(get_response)
        
        # Skip activity tracking if disabled in settings
        self.tracking_enabled = getattr(settings, 'SESSION_ACTIVITY_TRACKING', True)
        
        # Paths to exclude from activity tracking (to avoid excessive DB updates)
        self.excluded_paths = {
            '/static/',
            '/media/',
            '/favicon.ico',
            '/admin/jsi18n/',
        }
    
    def process_request(self, request):
        """Process incoming request to update user activity"""
        
        # Skip if tracking is disabled
        if not self.tracking_enabled:
            return None
            
        # Skip for excluded paths
        if any(request.path.startswith(path) for path in self.excluded_paths):
            return None
            
        # Skip for non-authenticated users
        if not request.user.is_authenticated:
            return None
        
        try:
            # Update user's last activity
            now = timezone.now()
            User.objects.filter(id=request.user.id).update(last_activity=now)
            
            # Update active session's last activity
            # Try to find session by authorization header (JWT) or session key
            session_updated = False
            
            # For JWT authentication, try to find session by user and recent activity
            auth_header = request.META.get('HTTP_AUTHORIZATION', '')
            if auth_header.startswith('Bearer '):
                # Find the most recent active session for this user
                # (since JWT doesn't directly link to session)
                recent_session = UserSession.objects.filter(
                    user=request.user,
                    is_active=True
                ).order_by('-last_activity').first()
                
                if recent_session:
                    # Only update if it's been more than 30 seconds since last update
                    # to avoid excessive DB writes
                    if (now - recent_session.last_activity).total_seconds() > 30:
                        recent_session.last_activity = now
                        recent_session.save(update_fields=['last_activity'])
                        session_updated = True
            
            # For session-based auth, update by session key
            elif hasattr(request, 'session') and request.session.session_key:
                try:
                    session = UserSession.objects.get(
                        session_key=request.session.session_key,
                        is_active=True
                    )
                    if (now - session.last_activity).total_seconds() > 30:
                        session.last_activity = now
                        session.save(update_fields=['last_activity'])
                        session_updated = True
                except UserSession.DoesNotExist:
                    pass
            
            # Log activity updates (only for debugging, remove in production)
            if logger.isEnabledFor(logging.DEBUG):
                logger.debug(f"Activity updated for user {request.user.email} - Session: {session_updated}")
                
        except Exception as e:
            # Don't let activity tracking errors break the request
            logger.error(f"Error updating user activity: {str(e)}")
        
        return None


class SessionValidationMiddleware(MiddlewareMixin):
    """
    Middleware to validate session activity and automatically logout inactive users
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        super().__init__(get_response)
        
        # Get inactivity timeout from settings
        self.inactivity_timeout = getattr(
            settings, 
            'SESSION_INACTIVITY_TIMEOUT', 
            timezone.timedelta(minutes=30)
        )
    
    def process_request(self, request):
        """Validate user session for inactivity"""
        
        # Skip for non-authenticated users
        if not request.user.is_authenticated:
            return None
        
        # Skip for certain paths to avoid logout during critical operations
        excluded_paths = {'/accounts/logout/', '/api/accounts/logout/'}
        if any(request.path.startswith(path) for path in excluded_paths):
            return None
            
        try:
            now = timezone.now()
            cutoff_time = now - self.inactivity_timeout
            
            # Check if user has been inactive too long
            if request.user.last_activity and request.user.last_activity < cutoff_time:
                # User has been inactive - mark sessions as inactive
                UserSession.objects.filter(
                    user=request.user,
                    is_active=True
                ).update(is_active=False)
                
                logger.info(f"User {request.user.email} logged out due to inactivity")
                
                # For API requests, we'll let the frontend handle the logout
                # The session will be marked inactive and subsequent requests will fail
                # The frontend should redirect to login when it receives 401
                
        except Exception as e:
            logger.error(f"Error validating session activity: {str(e)}")
        
        return None
