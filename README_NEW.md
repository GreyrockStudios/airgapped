# AirGapped — Secure Air-Gapped Knowledge Platform

A secure, self-hosted platform where businesses load their information and employees access it through AI-powered chat. Role-based permissions control who sees what. Six intelligent agents work in the background. Everything runs on-premise. Zero cloud dependency.

## Quick Start

```bash
# Clone the repository
git clone https://github.com/Greyrock-Studios/airgapped.git
cd airgapped

# Copy environment variables
cp .env.example .env

# Start all services
docker compose up -d

# Run migrations
docker compose exec backend python manage.py migrate

# Create superuser
docker compose exec backend python manage.py createsuperuser

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/api/
# AI Service: http://localhost:8001/
# RAG Service: http://localhost:8002/
```

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Nginx (prod)                       │
├──────────┬──────────┬──────────┬────────────────────┤
│ Frontend │ Backend  │ AI Svc   │ RAG Svc             │
│ React +  │ Django + │ FastAPI  │ FastAPI              │
│ Vite +   │ DRF +    │ Ollama   │ Embeddings           │
│ TS       │ Channels │ Proxy    │ + pgvector           │
├──────────┴──────────┼──────────┴────────────────────┤
│ PostgreSQL + Redis  │        Ollama (RTX 3060)       │
└─────────────────────┴───────────────────────────────┘
```

## Tech Stack

| Component | Technology | Why |
|-----------|-----------|-----|
| Backend | Django 4.2 + DRF + Channels | Proven, ASGI-ready, WebSocket support |
| Frontend | React 18 + TypeScript + Vite | Fast builds, type safety |
| State | Zustand | Lightweight, no boilerplate |
| AI Gateway | FastAPI + Ollama Proxy | Air-gapped LLM access |
| RAG | pgvector + sentence-transformers | Vector search in PostgreSQL |
| Database | PostgreSQL 16 | pgvector extension for embeddings |
| Cache/Broker | Redis 7 | Celery broker, Channels layer, caching |
| Task Queue | Celery | Background agents, document processing |
| AI Models | Ollama (Llama 3.1 8B) | Local inference, air-gapped |
| CSS | Tailwind + Mockup CSS | Pixel-match to 106 HTML mockups |

## Six Agent Roles

1. **Knowledge Ingestion Agent** — Auto-categorizes uploaded documents, suggests RBAC tags
2. **Access Control Agent** — Context-aware RBAC enforcement, prevents prompt jailbreaking
3. **Proactive Agent** — Monitors knowledge base, flags contradictions, notifies users
4. **Compliance Agent** — Schedules compliance checks, flags overdue reviews
5. **Research Agent** — Multi-step research with verified citations across categories
6. **Translation Agent** — EN→FR-CA with structural preservation (DOCX, PDF, HTML, PPTX)

## Project Structure

```
airgapped/
├── backend/          # Django + DRF + Channels
├── frontend/         # React + TypeScript + Vite
├── ai_service/       # FastAPI + Ollama proxy + Agent runtime
├── rag_service/      # Embedding + Vector search service
├── modules/          # Installable vertical modules
│   ├── airgapped-compliance/   # Base compliance framework
│   └── airgapped-financial/    # FINTRAC/FSRA (extends compliance)
├── nginx/            # Production reverse proxy config
├── docker-compose.yml
├── docker-compose.prod.yml
├── Makefile
└── .env.example
```

## Module Plugin API

AirGapped uses a plugin architecture. Modules register through 10 hooks:

- `register_admin_section` — Add sidebar sections
- `register_knowledge_category` — Add document category types
- `register_agent_tool` — Add tools for agents
- `register_compliance_rule` — Add compliance checks
- `register_chat_command` — Add /commands in chat
- `register_dashboard_widget` — Add dashboard cards
- `register_translation_glossary` — Add domain terminology
- `register_mcp_endpoint` — Register MCP tools
- `register_document_template` — Add policy/SOP templates
- `register_rbac_policy` — Add permission rules

No core code changes needed to add a module.

## Development

```bash
# Start dev environment
make dev

# Run backend tests
make test

# Create new migration
make makemigrations

# Django shell
make shell

# Lint
make lint

# Reset database
make reset-db
```

## Production Deployment

```bash
# Build and start production stack
make prod
```

For air-gapped environments, see `DEPLOY.md` for offline bundle creation.

## License

Proprietary — Greyrock Studios
