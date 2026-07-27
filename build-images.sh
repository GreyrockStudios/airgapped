#!/bin/bash

# Build and Export Docker Images Script
# This script builds all Docker images and exports them for air-gapped deployment

set -e

echo "🐳 Building and Exporting Docker Images"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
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

# Create images directory
create_images_dir() {
    print_status "Creating images directory..."
    mkdir -p images
    cd images
}

# Build all images
build_images() {
    print_status "Building all Docker images..."
    
    # Build backend
    print_status "Building backend image..."
    docker-compose build backend
    docker tag ai-platform_backend:latest ai-platform-backend:latest
    
    # Build frontend
    print_status "Building frontend image..."
    docker-compose build frontend
    docker tag ai-platform_frontend:latest ai-platform-frontend:latest
    
    print_status "All images built successfully ✓"
}

# Export images
export_images() {
    print_status "Exporting Docker images..."
    
    # Export custom images
    docker save ai-platform-backend:latest > ai-platform-backend.tar
    print_status "Backend image exported ✓"
    
    docker save ai-platform-frontend:latest > ai-platform-frontend.tar
    print_status "Frontend image exported ✓"
    
    # Export base images
    docker save postgres:15-alpine > postgres-15-alpine.tar
    print_status "PostgreSQL image exported ✓"
    
    docker save redis:7-alpine > redis-7-alpine.tar
    print_status "Redis image exported ✓"
    
    docker save nginx:alpine > nginx-alpine.tar
    print_status "Nginx image exported ✓"
    
    print_status "All images exported successfully ✓"
}

# Create deployment package
create_package() {
    print_status "Creating deployment package..."
    
    cd ..
    
    # Create package directory
    mkdir -p ai-platform-deployment
    cd ai-platform-deployment
    
    # Copy necessary files
    cp ../docker-compose.yml .
    cp ../docker-compose.prod.yml .
    cp ../nginx.conf .
    cp ../Makefile .
    cp ../deploy.sh .
    cp ../README.md .
    
    # Copy images
    cp -r ../images .
    
    # Create package info
    cat > PACKAGE_INFO.txt << EOF
Air-Gapped AI Platform Deployment Package
=========================================

Created: $(date)
Version: 1.0.0

Contents:
- Docker images (in images/ directory)
- Docker Compose files
- Deployment scripts
- Documentation

To deploy:
1. Extract this package
2. Run: chmod +x deploy.sh
3. Run: ./deploy.sh

For more information, see README.md
EOF
    
    print_status "Deployment package created ✓"
}

# Create compressed archive
create_archive() {
    print_status "Creating compressed archive..."
    
    cd ..
    
    # Create tar.gz archive
    tar -czf ai-platform-deployment-$(date +%Y%m%d).tar.gz ai-platform-deployment/
    
    print_status "Compressed archive created: ai-platform-deployment-$(date +%Y%m%d).tar.gz ✓"
    
    # Show archive info
    ls -lh ai-platform-deployment-$(date +%Y%m%d).tar.gz
}

# Main function
main() {
    print_status "Starting image build and export process..."
    
    create_images_dir
    build_images
    export_images
    create_package
    create_archive
    
    print_status "Build and export completed successfully! 🎉"
    echo ""
    echo "Files created:"
    echo "  - ai-platform-deployment-$(date +%Y%m%d).tar.gz (deployment package)"
    echo "  - ai-platform-deployment/ (uncompressed package)"
    echo ""
    echo "To deploy in air-gapped environment:"
    echo "  1. Transfer the .tar.gz file"
    echo "  2. Extract: tar -xzf ai-platform-deployment-*.tar.gz"
    echo "  3. Run: cd ai-platform-deployment && ./deploy.sh"
}

# Run main function
main

