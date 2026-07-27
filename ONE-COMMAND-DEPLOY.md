# 🚀 One-Command Deployment

## Quick Start

**Windows PowerShell:**
```powershell
.\Deploy.ps1
```

That's it! The script will:
1. ✅ Check Docker is running
2. 🔧 Fix frontend/backend issues automatically  
3. 🏗️ Build all Docker images
4. 🗄️ Set up database with migrations
5. 🚀 Start all services
6. 👑 Create admin user
7. ✅ Verify everything works

## Access Your Platform

After deployment (takes ~2-3 minutes):

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:8000  
- **Admin:** http://localhost:8000/admin

**Admin Login:**
- Username: `admin`
- Password: `admin123`

## Transfer to Another Computer

1. **Copy entire project folder**
2. **Ensure Docker Desktop is running**
3. **Run:** `.\Deploy.ps1`

## Useful Commands

```powershell
# Check status
docker-compose ps

# View logs  
docker-compose logs -f

# Stop everything
docker-compose down

# Restart
docker-compose restart
```

## Troubleshooting

- **Docker not running:** Start Docker Desktop
- **Port conflicts:** Stop other services on ports 3000, 8000, 5432, 6379
- **Permission issues:** Run PowerShell as Administrator

The deployment script handles all the complex setup automatically!

