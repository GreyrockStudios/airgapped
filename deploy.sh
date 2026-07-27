#!/bin/bash

# Air-Gapped AI Platform Deployment Script
# This script helps deploy the platform in air-gapped environments

set -e

echo "🚀 Air-Gapped AI Platform Deployment Script"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_status "Docker and Docker Compose are installed ✓"
}

# Load Docker images
load_images() {
    print_status "Loading Docker images..."
    
    if [ -f "ai-platform-frontend.tar" ]; then
        docker load < ai-platform-frontend.tar
        print_status "Frontend image loaded ✓"
    else
        print_warning "Frontend image not found. Building from source..."
        docker-compose build frontend
    fi
    
    if [ -f "ai-platform-backend.tar" ]; then
        docker load < ai-platform-backend.tar
        print_status "Backend image loaded ✓"
    else
        print_warning "Backend image not found. Building from source..."
        docker-compose build backend
    fi
    
    if [ -f "postgres-15-alpine.tar" ]; then
        docker load < postgres-15-alpine.tar
        print_status "PostgreSQL image loaded ✓"
    else
        print_warning "PostgreSQL image not found. Pulling from registry..."
        docker pull postgres:15-alpine
    fi
    
    if [ -f "redis-7-alpine.tar" ]; then
        docker load < redis-7-alpine.tar
        print_status "Redis image loaded ✓"
    else
        print_warning "Redis image not found. Pulling from registry..."
        docker pull redis:7-alpine
    fi
    
    if [ -f "nginx-alpine.tar" ]; then
        docker load < nginx-alpine.tar
        print_status "Nginx image loaded ✓"
    else
        print_warning "Nginx image not found. Pulling from registry..."
        docker pull nginx:alpine
    fi
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    mkdir -p data/postgres
    mkdir -p data/redis
    mkdir -p logs
    mkdir -p ssl
    
    print_status "Directories created ✓"
}

# Set up environment variables
setup_environment() {
    print_status "Setting up environment variables..."
    
    if [ ! -f ".env" ]; then
        cat > .env << EOF
# Django Settings
DEBUG=False
SECRET_KEY=$(openssl rand -base64 32)
ALLOWED_HOSTS=localhost,127.0.0.1,backend

# Database
DATABASE_URL=postgresql://ai_user:ai_password_2024@db:5432/ai_platform
DB_PASSWORD=ai_password_2024

# Redis
REDIS_URL=redis://redis:6379/0

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Frontend
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000
EOF
        print_status "Environment file created ✓"
    else
        print_warning "Environment file already exists"
    fi
}

# Start services
start_services() {
    print_status "Starting services..."
    
    docker-compose up -d
    
    print_status "Waiting for services to be ready..."
    sleep 30
    
    # Check if services are running
    if docker-compose ps | grep -q "Up"; then
        print_status "Services started successfully ✓"
    else
        print_error "Some services failed to start"
        docker-compose logs
        exit 1
    fi
}

# Initialize database
initialize_database() {
    print_status "Initializing database..."
    
    # Wait for database to be ready
    print_status "Waiting for database to be ready..."
    sleep 10
    
    # Run migrations
    docker-compose exec backend python manage.py migrate
    
    print_status "Database initialized ✓"
}

# Create superuser
create_superuser() {
    print_status "Creating superuser..."
    
    echo "Please create a superuser account:"
    docker-compose exec backend python manage.py createsuperuser
    
    print_status "Superuser created ✓"
}

# Main deployment function
deploy() {
    print_status "Starting deployment process..."
    
    check_docker
    load_images
    create_directories
    setup_environment
    start_services
    initialize_database
    
    print_status "Deployment completed successfully! 🎉"
    echo ""
    echo "Access your AI Platform:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend:  http://localhost:8000"
    echo "  Admin:    http://localhost:8000/admin"
    echo ""
    echo "To create a superuser, run:"
    echo "  docker-compose exec backend python manage.py createsuperuser"
}

# Handle command line arguments
case "${1:-deploy}" in
    deploy)
        deploy
        ;;
    load-images)
        load_images
        ;;
    start)
        start_services
        ;;
    stop)
        docker-compose down
        ;;
    restart)
        docker-compose restart
        ;;
    logs)
        docker-compose logs -f
        ;;
    status)
        docker-compose ps
        ;;
    *)
        echo "Usage: $0 {deploy|load-images|start|stop|restart|logs|status}"
        echo ""
        echo "Commands:"
        echo "  deploy      - Full deployment (default)"
        echo "  load-images - Load Docker images only"
        echo "  start       - Start services"
        echo "  stop        - Stop services"
        echo "  restart     - Restart services"
        echo "  logs        - Show logs"
        echo "  status      - Show service status"
        exit 1
        ;;
esac

