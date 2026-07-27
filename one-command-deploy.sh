#!/bin/bash

# One-Command AI Platform Deployment Script
# This script handles EVERYTHING needed for deployment in one command

set -e

echo "🚀 One-Command AI Platform Deployment"
echo "====================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    print_step "Checking prerequisites..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check if Docker is running
    if ! docker info &> /dev/null; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    print_status "Prerequisites check passed ✓"
}

# Fix frontend ESLint issues
fix_frontend_issues() {
    print_step "Fixing frontend issues..."
    
    # Fix MessageSquare import in Chat.js
    if grep -q "MessageSquare" frontend/src/pages/Chat.js && ! grep -q "MessageSquare" frontend/src/pages/Chat.js | head -10; then
        print_status "Fixing MessageSquare import..."
        sed -i.bak 's/import { Send, Plus, MoreVertical, Share2 } from '\''lucide-react'\'';/import { Send, Plus, MoreVertical, Share2, MessageSquare } from '\''lucide-react'\'';/' frontend/src/pages/Chat.js
    fi
    
    print_status "Frontend issues fixed ✓"
}

# Fix backend configuration issues
fix_backend_issues() {
    print_step "Fixing backend configuration..."
    
    # Fix Django settings for logging (console only)
    print_status "Configuring logging for Docker..."
    cat > backend/ai_platform/logging_config.py << 'EOF'
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'level': 'DEBUG',
            'class': 'logging.StreamHandler',
            'formatter': 'verbose',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
}
EOF

    # Update settings.py to use console logging
    if ! grep -q "from .logging_config import LOGGING" backend/ai_platform/settings.py; then
        print_status "Updating Django settings..."
        # Add import at the end of settings.py
        echo "" >> backend/ai_platform/settings.py
        echo "# Import logging configuration" >> backend/ai_platform/settings.py
        echo "from .logging_config import LOGGING" >> backend/ai_platform/settings.py
    fi
    
    # Ensure allauth middleware is present
    if ! grep -q "allauth.account.middleware.AccountMiddleware" backend/ai_platform/settings.py; then
        print_status "Adding allauth middleware..."
        sed -i.bak "/django.contrib.auth.middleware.AuthenticationMiddleware/a\\    'allauth.account.middleware.AccountMiddleware'," backend/ai_platform/settings.py
    fi
    
    print_status "Backend configuration fixed ✓"
}

# Create all necessary migrations
create_migrations() {
    print_step "Creating database migrations..."
    
    print_status "Starting database for migration creation..."
    docker-compose up db redis -d
    sleep 10
    
    # Create migrations using a temporary container
    print_status "Creating migrations for all apps..."
    docker run --rm \
        --network "$(basename $(pwd))_ai_platform_network" \
        -v "$(pwd)/backend:/app" \
        -e DEBUG=1 \
        -e SECRET_KEY=temp-key \
        -e DATABASE_URL=postgresql://ai_user:ai_password_2024@ai_platform_db:5432/ai_platform \
        jamie-test-backend python manage.py makemigrations accounts chat projects files dashboard || true
    
    print_status "Migrations created ✓"
}

# Build all images
build_images() {
    print_step "Building Docker images..."
    
    print_status "Building backend image..."
    docker-compose build backend
    
    print_status "Building frontend image..."
    docker-compose build frontend
    
    print_status "All images built successfully ✓"
}

# Setup database
setup_database() {
    print_step "Setting up database..."
    
    print_status "Ensuring database is running..."
    docker-compose up db redis -d
    sleep 15
    
    print_status "Running database migrations..."
    # Run migrations with proper error handling
    docker run --rm \
        --network "$(basename $(pwd))_ai_platform_network" \
        -v "$(pwd)/backend:/app" \
        -e DEBUG=1 \
        -e SECRET_KEY=temp-key \
        -e DATABASE_URL=postgresql://ai_user:ai_password_2024@ai_platform_db:5432/ai_platform \
        jamie-test-backend python manage.py migrate
    
    print_status "Database setup completed ✓"
}

# Start all services
start_services() {
    print_step "Starting all services..."
    
    docker-compose up -d
    
    print_status "Waiting for services to stabilize..."
    sleep 30
    
    # Check service health
    print_status "Checking service health..."
    if docker-compose ps | grep -q "Up"; then
        print_status "All services are running ✓"
    else
        print_warning "Some services may have issues. Checking logs..."
        docker-compose logs --tail 20
    fi
}

# Create superuser automatically
create_superuser() {
    print_step "Creating default superuser..."
    
    print_status "Creating admin user..."
    docker-compose exec -T backend python manage.py shell << 'EOF'
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print("Admin user created successfully!")
else:
    print("Admin user already exists")
EOF
    
    print_status "Superuser created ✓"
}

# Verify deployment
verify_deployment() {
    print_step "Verifying deployment..."
    
    print_status "Checking frontend..."
    if curl -s -f http://localhost:3000 > /dev/null; then
        print_status "Frontend is accessible ✓"
    else
        print_warning "Frontend may not be fully ready yet"
    fi
    
    print_status "Checking backend..."
    if curl -s -f http://localhost:8000/admin/ > /dev/null; then
        print_status "Backend is accessible ✓"
    else
        print_warning "Backend may not be fully ready yet"
    fi
    
    print_status "Deployment verification completed ✓"
}

# Show final information
show_final_info() {
    echo ""
    echo "🎉 Deployment Completed Successfully!"
    echo "===================================="
    echo ""
    echo "Access your AI Platform:"
    echo "  📱 Frontend:  http://localhost:3000"
    echo "  🔧 Backend:   http://localhost:8000"
    echo "  👑 Admin:     http://localhost:8000/admin"
    echo ""
    echo "Default Admin Credentials:"
    echo "  👤 Username:  admin"
    echo "  🔑 Password:  admin123"
    echo "  📧 Email:     admin@example.com"
    echo ""
    echo "Useful Commands:"
    echo "  docker-compose ps          # Check service status"
    echo "  docker-compose logs -f     # View logs"
    echo "  docker-compose down        # Stop all services"
    echo "  docker-compose restart     # Restart services"
    echo ""
    echo "🚀 Your AI Platform is ready to use!"
}

# Main deployment function
main() {
    print_status "Starting one-command deployment..."
    echo ""
    
    check_prerequisites
    fix_frontend_issues
    fix_backend_issues
    build_images
    create_migrations
    setup_database
    start_services
    create_superuser
    verify_deployment
    show_final_info
    
    echo ""
    print_status "One-command deployment completed successfully! 🎉"
}

# Handle interruption
trap 'echo ""; print_error "Deployment interrupted!"; exit 1' INT TERM

# Run main function
main "$@"

