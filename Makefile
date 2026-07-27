.PHONY: help up down build rebuild logs shell migrate createsuperuser test lint clean reset-db

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*16037' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

up: ## Start all services
	docker compose up -d

down: ## Stop all services
	docker compose down

build: ## Build all images
	docker compose build

rebuild: ## Rebuild and restart
	docker compose up -d --build

logs: ## Tail all logs
	docker compose logs -f

shell: ## Django shell
	docker compose exec backend python manage.py shell

migrate: ## Run migrations
	docker compose exec backend python manage.py migrate

makemigrations: ## Create migrations
	docker compose exec backend python manage.py makemigrations

createsuperuser: ## Create superuser
	docker compose exec backend python manage.py createsuperuser

test: ## Run all tests
	docker compose exec backend python manage.py test
	docker compose exec ai_service pytest

lint: ## Lint all code
	docker compose exec backend flake8 ai_platform/
	docker compose exec frontend npx eslint src/

clean: ## Remove all containers, volumes, and images
	docker compose down -v --rmi local

reset-db: ## Reset the database
	docker compose down -v db postgres_data
	docker compose up -d db
	sleep 3
	docker compose exec backend python manage.py migrate

dev: ## Start in dev mode with hot reload
	docker compose up

prod: ## Start in production mode
	docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
