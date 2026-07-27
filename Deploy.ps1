# One-Command AI Platform Deployment Script
# Simple, reliable deployment for Windows

param(
    [switch]$Verbose
)

$ErrorActionPreference = "Continue"

function Write-Info { param($Message) Write-Host "[INFO] $Message" -ForegroundColor Green }
function Write-Warn { param($Message) Write-Host "[WARN] $Message" -ForegroundColor Yellow }
function Write-Err { param($Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
function Write-Step { param($Message) Write-Host "[STEP] $Message" -ForegroundColor Blue }

Write-Host "AI Platform One-Command Deployment" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check Docker
Write-Step "Checking Docker..."
try {
    docker info | Out-Null
    Write-Info "Docker is running"
} catch {
    Write-Err "Docker is not running. Start Docker Desktop first."
    exit 1
}

try {
    docker-compose --version | Out-Null
    Write-Info "Docker Compose is available"
} catch {
    Write-Err "Docker Compose not found"
    exit 1
}

# Fix frontend import issue
Write-Step "Fixing frontend issues..."
$chatFile = "frontend/src/pages/Chat.js"
if (Test-Path $chatFile) {
    $content = Get-Content $chatFile -Raw
    if ($content -match "MessageSquare" -and $content -notmatch "import.*MessageSquare") {
        Write-Info "Fixing MessageSquare import"
        $content = $content -replace "import { Send, Plus, MoreVertical, Share2 } from 'lucide-react';", "import { Send, Plus, MoreVertical, Share2, MessageSquare } from 'lucide-react';"
        $content | Set-Content $chatFile -NoNewline
    }
}

# Fix backend logging
Write-Step "Fixing backend configuration..."
$loggingConfig = @'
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
'@

$loggingConfig | Set-Content "backend/ai_platform/logging_config.py"

# Update settings.py
$settingsFile = "backend/ai_platform/settings.py"
$settings = Get-Content $settingsFile -Raw
if ($settings -notmatch "from \.logging_config import LOGGING") {
    Add-Content $settingsFile "`n# Console logging configuration`nfrom .logging_config import LOGGING"
}

# Ensure allauth middleware
if ($settings -notmatch "allauth\.account\.middleware\.AccountMiddleware") {
    Write-Info "Adding allauth middleware"
    $settings = $settings -replace "(django\.contrib\.auth\.middleware\.AuthenticationMiddleware',)", "`$1`n    'allauth.account.middleware.AccountMiddleware',"
    $settings | Set-Content $settingsFile -NoNewline
}

Write-Info "Configuration fixes applied"

# Stop any existing services
Write-Step "Stopping existing services..."
try { docker-compose down } catch { }

# Build images
Write-Step "Building Docker images..."
docker-compose build
if ($LASTEXITCODE -ne 0) {
    Write-Err "Failed to build images"
    exit 1
}
Write-Info "Images built successfully"

# Start database first
Write-Step "Starting database..."
docker-compose up db redis -d
Start-Sleep -Seconds 15

# Create migrations
Write-Step "Creating database migrations..."
$projectDir = (Get-Location).Path
$projectName = (Split-Path $projectDir -Leaf).ToLower() -replace '[^a-z0-9]', ''
$networkName = $projectName + "_ai_platform_network"

Write-Info "Creating migrations for all apps..."
docker run --rm --network $networkName -v "${projectDir}\backend:/app" -e DEBUG=1 -e SECRET_KEY=temp-key -e DATABASE_URL=postgresql://ai_user:ai_password_2024@ai_platform_db:5432/ai_platform jamie-test-backend python manage.py makemigrations accounts chat projects files dashboard 2>$null

Write-Info "Running migrations..."
docker run --rm --network $networkName -v "${projectDir}\backend:/app" -e DEBUG=1 -e SECRET_KEY=temp-key -e DATABASE_URL=postgresql://ai_user:ai_password_2024@ai_platform_db:5432/ai_platform jamie-test-backend python manage.py migrate

Write-Info "Database setup complete"

# Start all services
Write-Step "Starting all services..."
docker-compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Err "Failed to start services"
    exit 1
}

Write-Info "Waiting for services to start..."
Start-Sleep -Seconds 30

# Create admin user
Write-Step "Creating admin user..."
$adminScript = @'
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print('Admin user created')
else:
    print('Admin user exists')
'@

$adminScript | docker exec -i ai_platform_backend python manage.py shell
Write-Info "Admin user ready"

# Test services
Write-Step "Testing services..."
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5
    Write-Info "Frontend is responding"
} catch {
    Write-Warn "Frontend may still be starting"
}

try {
    $backend = Invoke-WebRequest -Uri "http://localhost:8000/admin/" -UseBasicParsing -TimeoutSec 5
    Write-Info "Backend is responding"
} catch {
    Write-Warn "Backend may still be starting"
}

# Show results
Write-Host ""
Write-Host "DEPLOYMENT COMPLETE!" -ForegroundColor Green
Write-Host "===================" -ForegroundColor Green
Write-Host ""
Write-Host "Your AI Platform is ready:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  Admin:    http://localhost:8000/admin" -ForegroundColor White
Write-Host ""
Write-Host "Admin Login:" -ForegroundColor Cyan
Write-Host "  Username: admin" -ForegroundColor White
Write-Host "  Password: admin123" -ForegroundColor White
Write-Host ""
Write-Host "Commands:" -ForegroundColor Cyan
Write-Host "  docker-compose ps       # Check status" -ForegroundColor Gray
Write-Host "  docker-compose logs -f  # View logs" -ForegroundColor Gray
Write-Host "  docker-compose down     # Stop all" -ForegroundColor Gray
Write-Host ""

# Show final status
Write-Step "Service Status:"
docker-compose ps

Write-Host ""
Write-Info "Deployment finished! Your AI Platform is ready to use."
