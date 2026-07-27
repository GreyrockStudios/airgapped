#!/bin/bash

# Upload Docker Images to Registry Script
# This script uploads the built images to a Docker registry

set -e

echo "📤 Uploading Docker Images to Registry"
echo "======================================"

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

# Configuration
REGISTRY_URL="${REGISTRY_URL:-your-registry.com}"
REGISTRY_USERNAME="${REGISTRY_USERNAME:-}"
REGISTRY_PASSWORD="${REGISTRY_PASSWORD:-}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

# Login to registry
login_registry() {
    if [ -n "$REGISTRY_USERNAME" ] && [ -n "$REGISTRY_PASSWORD" ]; then
        print_status "Logging in to registry..."
        echo "$REGISTRY_PASSWORD" | docker login "$REGISTRY_URL" -u "$REGISTRY_USERNAME" --password-stdin
        print_status "Logged in successfully ✓"
    else
        print_warning "Registry credentials not provided. Please set REGISTRY_USERNAME and REGISTRY_PASSWORD"
        print_status "Attempting to login interactively..."
        docker login "$REGISTRY_URL"
    fi
}

# Tag images for registry
tag_images() {
    print_status "Tagging images for registry..."
    
    # Tag backend image
    docker tag ai-platform-backend:latest "$REGISTRY_URL/ai-platform-backend:$IMAGE_TAG"
    print_status "Backend image tagged ✓"
    
    # Tag frontend image
    docker tag ai-platform-frontend:latest "$REGISTRY_URL/ai-platform-frontend:$IMAGE_TAG"
    print_status "Frontend image tagged ✓"
}

# Push images to registry
push_images() {
    print_status "Pushing images to registry..."
    
    # Push backend image
    print_status "Pushing backend image..."
    docker push "$REGISTRY_URL/ai-platform-backend:$IMAGE_TAG"
    print_status "Backend image pushed ✓"
    
    # Push frontend image
    print_status "Pushing frontend image..."
    docker push "$REGISTRY_URL/ai-platform-frontend:$IMAGE_TAG"
    print_status "Frontend image pushed ✓"
}

# Update docker-compose files for registry
update_compose_files() {
    print_status "Updating docker-compose files for registry..."
    
    # Update development compose file
    sed -i.bak "s|build:|image: $REGISTRY_URL/ai-platform-|g" docker-compose.yml
    sed -i.bak "s|context: \./backend|# context: \./backend|g" docker-compose.yml
    sed -i.bak "s|dockerfile: Dockerfile|# dockerfile: Dockerfile|g" docker-compose.yml
    sed -i.bak "s|context: \./frontend|# context: \./frontend|g" docker-compose.yml
    
    # Update production compose file
    sed -i.bak "s|build:|image: $REGISTRY_URL/ai-platform-|g" docker-compose.prod.yml
    sed -i.bak "s|context: \./backend|# context: \./backend|g" docker-compose.prod.yml
    sed -i.bak "s|dockerfile: Dockerfile.prod|# dockerfile: Dockerfile.prod|g" docker-compose.prod.yml
    sed -i.bak "s|context: \./frontend|# context: \./frontend|g" docker-compose.prod.yml
    
    print_status "Docker-compose files updated ✓"
}

# Create registry deployment package
create_registry_package() {
    print_status "Creating registry deployment package..."
    
    mkdir -p ai-platform-registry-deployment
    cd ai-platform-registry-deployment
    
    # Copy updated files
    cp ../docker-compose.yml .
    cp ../docker-compose.prod.yml .
    cp ../nginx.conf .
    cp ../Makefile .
    cp ../deploy.sh .
    cp ../README.md .
    
    # Create registry-specific deploy script
    cat > deploy-registry.sh << 'EOF'
#!/bin/bash

# Registry Deployment Script
# This script deploys the platform using images from a registry

set -e

echo "🚀 Deploying AI Platform from Registry"
echo "======================================"

# Set registry URL
REGISTRY_URL="${REGISTRY_URL:-your-registry.com}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

echo "Using registry: $REGISTRY_URL"
echo "Using tag: $IMAGE_TAG"

# Login to registry if credentials provided
if [ -n "$REGISTRY_USERNAME" ] && [ -n "$REGISTRY_PASSWORD" ]; then
    echo "Logging in to registry..."
    echo "$REGISTRY_PASSWORD" | docker login "$REGISTRY_URL" -u "$REGISTRY_USERNAME" --password-stdin
fi

# Start services
echo "Starting services..."
docker-compose up -d

echo "Deployment completed! 🎉"
echo "Access your AI Platform:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "  Admin:    http://localhost:8000/admin"
EOF
    
    chmod +x deploy-registry.sh
    
    # Create package info
    cat > PACKAGE_INFO.txt << EOF
AI Platform Registry Deployment Package
======================================

Created: $(date)
Registry: $REGISTRY_URL
Tag: $IMAGE_TAG

Contents:
- Docker Compose files configured for registry
- Deployment scripts
- Documentation

To deploy:
1. Set environment variables:
   export REGISTRY_URL="$REGISTRY_URL"
   export REGISTRY_USERNAME="your-username"
   export REGISTRY_PASSWORD="your-password"
   export IMAGE_TAG="$IMAGE_TAG"

2. Run: chmod +x deploy-registry.sh
3. Run: ./deploy-registry.sh

For more information, see README.md
EOF
    
    print_status "Registry deployment package created ✓"
}

# Main function
main() {
    print_status "Starting registry upload process..."
    
    if [ -z "$REGISTRY_URL" ] || [ "$REGISTRY_URL" = "your-registry.com" ]; then
        print_error "Please set REGISTRY_URL environment variable"
        echo "Example: export REGISTRY_URL=your-registry.com"
        exit 1
    fi
    
    login_registry
    tag_images
    push_images
    update_compose_files
    create_registry_package
    
    print_status "Registry upload completed successfully! 🎉"
    echo ""
    echo "Images uploaded to:"
    echo "  - $REGISTRY_URL/ai-platform-backend:$IMAGE_TAG"
    echo "  - $REGISTRY_URL/ai-platform-frontend:$IMAGE_TAG"
    echo ""
    echo "Registry deployment package created: ai-platform-registry-deployment/"
    echo ""
    echo "To deploy from registry:"
    echo "  1. Transfer the ai-platform-registry-deployment/ directory"
    echo "  2. Set environment variables"
    echo "  3. Run: ./deploy-registry.sh"
}

# Run main function
main

