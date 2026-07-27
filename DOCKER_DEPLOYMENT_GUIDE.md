# 🐳 Docker Deployment Guide

This guide covers all methods for dockerizing and deploying the Air-Gapped AI Platform.

## 📋 **Deployment Options**

### **Option 1: Air-Gapped Deployment (Recommended)**
For environments without internet access or restricted networks.

### **Option 2: Registry Deployment**
For environments with access to a Docker registry.

### **Option 3: Local Development**
For development and testing environments.

---

## 🚀 **Option 1: Air-Gapped Deployment**

### **Step 1: Build and Export Images**

```bash
# Make scripts executable
chmod +x build-images.sh
chmod +x deploy.sh

# Build and export all images
./build-images.sh
```

This will create:
- `ai-platform-deployment-YYYYMMDD.tar.gz` - Complete deployment package
- `ai-platform-deployment/` - Uncompressed package directory

### **Step 2: Transfer to Air-Gapped Environment**

```bash
# Copy the deployment package
scp ai-platform-deployment-*.tar.gz user@air-gapped-server:/path/to/deployment/

# Or use USB drive, etc.
```

### **Step 3: Deploy in Air-Gapped Environment**

```bash
# Extract the package
tar -xzf ai-platform-deployment-*.tar.gz
cd ai-platform-deployment

# Make deployment script executable
chmod +x deploy.sh

# Deploy the platform
./deploy.sh
```

### **Step 4: Access the Platform**

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **Admin**: http://localhost:8000/admin

---

## 📤 **Option 2: Registry Deployment**

### **Step 1: Configure Registry**

```bash
# Set your registry details
export REGISTRY_URL="your-registry.com"
export REGISTRY_USERNAME="your-username"
export REGISTRY_PASSWORD="your-password"
export IMAGE_TAG="latest"
```

### **Step 2: Build and Upload Images**

```bash
# Make script executable
chmod +x upload-to-registry.sh

# Upload images to registry
./upload-to-registry.sh
```

### **Step 3: Deploy from Registry**

```bash
# Transfer registry deployment package
scp -r ai-platform-registry-deployment/ user@target-server:/path/to/deployment/

# Deploy
cd ai-platform-registry-deployment
chmod +x deploy-registry.sh
./deploy-registry.sh
```

---

## 🛠️ **Option 3: Local Development**

### **Quick Start**

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### **Development Commands**

```bash
# Using Makefile
make dev-setup    # Complete setup
make migrate      # Run migrations
make test         # Run tests
make clean        # Clean up

# Manual commands
docker-compose build                    # Build images
docker-compose up -d                    # Start services
docker-compose exec backend bash        # Backend shell
docker-compose exec frontend sh         # Frontend shell
docker-compose exec db psql -U ai_user -d ai_platform  # Database shell
```

---

## 🔧 **Manual Docker Commands**

### **Build Images**

```bash
# Build all images
docker-compose build

# Build specific service
docker-compose build backend
docker-compose build frontend
```

### **Export Images**

```bash
# Export custom images
docker save ai-platform_backend:latest > ai-platform-backend.tar
docker save ai-platform_frontend:latest > ai-platform-frontend.tar

# Export base images
docker save postgres:15-alpine > postgres-15-alpine.tar
docker save redis:7-alpine > redis-7-alpine.tar
docker save nginx:alpine > nginx-alpine.tar
```

### **Load Images**

```bash
# Load images
docker load < ai-platform-backend.tar
docker load < ai-platform-frontend.tar
docker load < postgres-15-alpine.tar
docker load < redis-7-alpine.tar
docker load < nginx-alpine.tar
```

### **Tag and Push to Registry**

```bash
# Tag images
docker tag ai-platform_backend:latest your-registry.com/ai-platform-backend:latest
docker tag ai-platform_frontend:latest your-registry.com/ai-platform-frontend:latest

# Push images
docker push your-registry.com/ai-platform-backend:latest
docker push your-registry.com/ai-platform-frontend:latest
```

---

## 📦 **Package Contents**

### **Air-Gapped Package**
```
ai-platform-deployment/
├── images/                    # Docker images
│   ├── ai-platform-backend.tar
│   ├── ai-platform-frontend.tar
│   ├── postgres-15-alpine.tar
│   ├── redis-7-alpine.tar
│   └── nginx-alpine.tar
├── docker-compose.yml         # Development compose
├── docker-compose.prod.yml    # Production compose
├── nginx.conf                 # Nginx configuration
├── Makefile                   # Development commands
├── deploy.sh                  # Deployment script
├── README.md                  # Documentation
└── PACKAGE_INFO.txt          # Package information
```

### **Registry Package**
```
ai-platform-registry-deployment/
├── docker-compose.yml         # Registry-configured compose
├── docker-compose.prod.yml    # Registry-configured production
├── nginx.conf                 # Nginx configuration
├── Makefile                   # Development commands
├── deploy.sh                  # Local deployment script
├── deploy-registry.sh         # Registry deployment script
├── README.md                  # Documentation
└── PACKAGE_INFO.txt          # Package information
```

---

## 🔒 **Security Considerations**

### **Production Deployment**

1. **Change default passwords**:
   ```bash
   # Update in .env file
   DB_PASSWORD=your-secure-password
   SECRET_KEY=your-secure-secret-key
   ```

2. **Use HTTPS**:
   - Configure SSL certificates in `ssl/` directory
   - Update nginx configuration for HTTPS

3. **Network Security**:
   - Use internal networks
   - Configure firewall rules
   - Limit exposed ports

### **Environment Variables**

```bash
# Production environment
DEBUG=False
SECRET_KEY=your-production-secret-key
ALLOWED_HOSTS=your-domain.com,your-ip
CORS_ALLOWED_ORIGINS=https://your-domain.com
```

---

## 🚨 **Troubleshooting**

### **Common Issues**

1. **Port conflicts**:
   ```bash
   # Check port usage
   netstat -tulpn | grep :3000
   netstat -tulpn | grep :8000
   
   # Change ports in docker-compose.yml if needed
   ```

2. **Permission issues**:
   ```bash
   # Fix permissions
   sudo chown -R $USER:$USER .
   chmod +x *.sh
   ```

3. **Database connection issues**:
   ```bash
   # Check database logs
   docker-compose logs db
   
   # Restart database
   docker-compose restart db
   ```

4. **Image loading issues**:
   ```bash
   # Check image integrity
   docker images
   
   # Re-export if needed
   docker save image:tag > image.tar
   ```

### **Logs and Debugging**

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db

# Check service status
docker-compose ps

# Check resource usage
docker stats
```

---

## 📊 **Performance Optimization**

### **Production Settings**

1. **Increase resources**:
   ```yaml
   # In docker-compose.prod.yml
   deploy:
     resources:
       limits:
         memory: 2G
         cpus: '1.0'
   ```

2. **Use production images**:
   ```yaml
   # Use multi-stage builds
   dockerfile: Dockerfile.prod
   ```

3. **Configure caching**:
   ```yaml
   # Add Redis caching
   volumes:
     - redis_data:/data
   ```

---

## 🔄 **Updates and Maintenance**

### **Updating the Platform**

1. **Air-Gapped Environment**:
   ```bash
   # Build new images
   ./build-images.sh
   
   # Transfer new package
   # Extract and deploy
   ./deploy.sh
   ```

2. **Registry Environment**:
   ```bash
   # Build and push new images
   ./upload-to-registry.sh
   
   # Update deployment
   ./deploy-registry.sh
   ```

### **Backup and Recovery**

```bash
# Backup database
docker-compose exec db pg_dump -U ai_user ai_platform > backup.sql

# Backup volumes
docker run --rm -v ai_platform_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz -C /data .

# Restore database
docker-compose exec -T db psql -U ai_user -d ai_platform < backup.sql
```

---

## 📞 **Support**

For issues and questions:

1. Check the logs: `docker-compose logs -f`
2. Verify configuration files
3. Check Docker and Docker Compose installation
4. Review the troubleshooting section above

---

**Happy Deploying! 🚀**

