#!/bin/bin/env bash
set -euo pipefail

# AirGapped — Production Deployment Script
# Usage: ./deploy-airgapped.sh [setup|start|stop|restart|status|migrate|backup|restore]

COMPOSE="docker compose"
PROD_COMPOSE="docker compose -f docker-compose.yml -f docker-compose.prod.yml"

case "${1:-help}" in
    setup)
        echo "=== AirGapped Production Setup ==="
        echo "Checking prerequisites..."
        
        # Check Docker
        if ! command -v docker &> /dev/null; then
            echo "ERROR: Docker not installed"
            exit 1
        fi
        
        # Check Docker Compose
        if ! docker compose version &> /dev/null; then
            echo "ERROR: Docker Compose not available"
            exit 1
        fi
        
        # Check Ollama
        if ! curl -s http://localhost:11434/api/version &> /dev/null; then
            echo "WARNING: Ollama not running. Start it first: sudo systemctl start ollama"
        fi
        
        # Check .env
        if [ ! -f .env ]; then
            echo "Creating .env from .env.example..."
            cp .env.example .env
            echo "IMPORTANT: Edit .env with production values before continuing!"
            exit 1
        fi
        
        echo "Building images..."
        $PROD_COMPOSE build
        
        echo "Starting services..."
        $PROD_COMPOSE up -d
        
        echo "Waiting for database..."
        sleep 10
        
        echo "Running migrations..."
        $PROD_COMPOSE exec backend python manage.py migrate
        
        echo "Collecting static files..."
        $PROD_COMPOSE exec backend python manage.py collectstatic --noinput
        
        echo ""
        echo "=== Setup Complete ==="
        echo "Frontend: http://$(hostname -I | awk '{print $1}')"
        echo "Backend API: http://$(hostname -I | awk '{print $1}'):8000/api/"
        echo "Admin: http://$(hostname -I | awk '{print $1}'):8000/admin/"
        echo ""
        echo "Next: Create a superuser with: $PROD_COMPOSE exec backend python manage.py createsuperuser"
        ;;
    
    start)
        $PROD_COMPOSE up -d
        echo "Services started."
        ;;
    
    stop)
        $PROD_COMPOSE down
        echo "Services stopped."
        ;;
    
    restart)
        $PROD_COMPOSE restart
        echo "Services restarted."
        ;;
    
    status)
        $PROD_COMPOSE ps
        echo ""
        echo "Ollama status:"
        curl -s http://localhost:11434/api/version 2>/dev/null || echo "Ollama not responding"
        echo ""
        echo "Backend health:"
        curl -s http://localhost:8000/api/health/ 2>/dev/null || echo "Backend not responding"
        ;;
    
    migrate)
        $PROD_COMPOSE exec backend python manage.py migrate
        echo "Migrations complete."
        ;;
    
    backup)
        BACKUP_DIR="./backups"
        mkdir -p "$BACKUP_DIR"
        TIMESTAMP=$(date +%Y%m%d_%H%M%S)
        
        echo "Backing up PostgreSQL..."
        $PROD_COMPOSE exec -T db pg_dump -U airgapped airgapped > "$BACKUP_DIR/db_$TIMESTAMP.sql"
        
        echo "Backing up media files..."
        tar czf "$BACKUP_DIR/media_$TIMESTAMP.tar.gz" -C backend media/ 2>/dev/null || true
        
        echo "Backup saved to $BACKUP_DIR/"
        ;;
    
    restore)
        if [ -z "${2:-}" ]; then
            echo "Usage: $0 restore <backup_file.sql>"
            exit 1
        fi
        
        echo "Restoring from $2..."
        $PROD_COMPOSE exec -T db psql -U airgapped airgapped < "$2"
        echo "Restore complete."
        ;;
    
    logs)
        $PROD_COMPOSE logs -f ${2:-}
        ;;
    
    help|*)
        echo "AirGapped Deployment Script"
        echo ""
        echo "Usage: $0 <command>"
        echo ""
        echo "Commands:"
        echo "  setup     First-time production setup (build, migrate, collectstatic)"
        echo "  start     Start all services"
        echo "  stop      Stop all services"
        echo "  restart   Restart all services"
        echo "  status    Show service status"
        echo "  migrate   Run Django migrations"
        echo "  backup    Backup database and media"
        echo "  restore   Restore database from backup"
        echo "  logs      Tail logs (optional: service name)"
        ;;
esac
