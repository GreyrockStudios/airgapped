# AirGapped — Ground-Up Rebuild Plan

## What This Is

A **secure, air-gapped internal knowledge platform**. Businesses load their information — policies, procedures, financial records, client data, compliance docs — and employees access it through AI-powered chat. RAG lets the AI understand and retrieve from company data. Role-based permissions control who sees what. Everything runs on-premise. No data leaves the network.

## Design Reference

The `Admin_Portal/` folder contains **106 HTML mockup pages** and **3 CSS files** that define the exact look and feel. The rebuild must match these mockups pixel-for-pixel. These pages are the design spec — not the implementation.

Key mockup pages to reference:
- `Admin_Portal/01-Main-Navigation/admin-portal.html` — Main dashboard
- `Admin_Portal/01-Main-Navigation/alerts.html` — Alert system
- `Admin_Portal/02-User-Access-Management/iam.html` — IAM
- `Admin_Portal/02-User-Access-Management/team-management.html` — Teams
- `Admin_Portal/03-AI-System-Management/ai-models.html` — AI config
- `Admin_Portal/04-Compliance-Governance/compliance-dashboard.html` — Compliance

Stylesheets:
- `styles.css` (2991 lines) — Global design system
- `Admin_Portal/admin-portal-styles.css` (1903 lines) — Admin-specific
- `Admin_Portal/expandable-sidebar-styles.css` (267 lines) — Navigation

## Technology Stack (Keeping Core, Modernizing Where Needed)

### Keep
- **Django** (backend framework)
- **PostgreSQL** (database)
- **React** (frontend framework)
- **Docker** (deployment)
- **RAG service concept** (document ingestion, vector search, context injection)

### Change
| What | From | To | Why |
|------|------|----|-----|
| Frontend build | Create React App | **Vite** | CRA is dead, Vite is 10x faster |
| Frontend language | JavaScript | **TypeScript** | Type safety, fewer bugs, better DX |
| State management | useState soup | **Zustand** | Lightweight, no boilerplate |
| CSS | Inline styles + CRA CSS | **Tailwind + mockup CSS** | Match mockups exactly |
| WebSocket layer | Django Channels + Redis | **Django Channels + Redis** (keep) | Works fine, just needs prod config |
| AI models | DialoGPT/GPT-2 toys | **Ollama + local models** | Air-gapped means local LLMs |
| API style | REST | **REST + WebSocket** (keep) | REST is fine for CRUD, WS for chat |
| Auth | JWT + allauth | **JWT + allauth** (keep) | Solid, just needs session management fix |
| Prod server | gunicorn (WSGI only) | **Daphne** (ASGI) | Must serve WebSockets in prod |
| React chat UI | 4400-line Dashboard monolith | **Component architecture** | Maintainable |

## Project Structure

```
airgapped/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── Makefile
├── nginx/
│   └── nginx.conf
├── backend/
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   ├── requirements.txt
│   ├── manage.py
│   └── ai_platform/
│       ├── settings.py
│       ├── urls.py
│       ├── asgi.py
│       └── apps/
│           ├── accounts/        # Auth, users, roles, teams, policies
│           ├── chat/            # Chat sessions, messages, WebSocket
│           ├── projects/        # Projects, collaboration
│           ├── files/           # File upload, document ingestion
│           ├── dashboard/       # Dashboard stats
│       ├── knowledge/      # Knowledge base, categories, RBAC queries
│       ├── admin_portal/   # Admin portal API endpoints
│       └── modules/        # Module registry and plugin API
│           ├── __init__.py
│           ├── registry.py  # Module registration, loading, hooks
│           └── plugin_api.py # Base classes and decorators for modules
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/                 # API client
│       ├── contexts/             # Auth, Theme, Chat contexts
│       ├── hooks/                # Custom hooks
│       ├── stores/               # Zustand stores
│       ├── types/                # TypeScript types
│       ├── components/           # Shared UI components
│       │   ├── layout/           # Sidebar, Header, InactivityWarning
│       │   ├── chat/             # ChatInput, MessageList, SessionSidebar
│       │   ├── admin/            # Admin-specific components
│       │   └── common/           # Button, Modal, Table, etc.
│       ├── pages/
│       │   ├── Login.tsx
│       │   ├── Dashboard.tsx     # Main chat + overview
│       │   ├── Projects.tsx
│       │   ├── Files.tsx
│       │   ├── Profile.tsx
│       │   └── admin/           # All admin pages
│       └── styles/
│           ├── mockup/           # Extracted CSS from mockups
│           └── app.css           # App-specific overrides
├── ai_service/                  # AI gateway: Ollama proxy + agent runtime
│   ├── ollama_proxy.py          # Simple chat proxy to Ollama
│   ├── agent_orchestrator.py    # Manages agent instances, queues, tool calls
│   ├── agents/                  # Agent implementations
│   │   ├── ingestion.py         # Knowledge ingestion agent
│   │   ├── access_control.py    # RBAC enforcement agent
│   │   ├── proactive.py         # Background monitoring agent
│   │   ├── compliance.py        # Compliance checking agent
│   │   ├── research.py          # Multi-step research agent
│   │   └── translation.py      # English → French Canadian document translation
│   ├── tools/                   # Agent tool definitions
│   │   ├── kb_search.py         # Knowledge base search
│   │   ├── rbac_check.py        # Permission verification
│   │   ├── notifications.py     # Alert/notification sender
│   │   ├── document_update.py   # Document CRUD for agents
│   │   ├── compliance_check.py  # Regulation/compliance checker
│   │   ├── document_parse.py    # Parse DOCX/PDF/HTML/MD/PPTX structure
│   │   ├── document_reconstruct.py # Rebuild documents preserving structure
│   │   └── glossary.py           # Per-tenant translation glossary
│   ├── memory/                  # Agent context management
│   │   ├── tenant_context.py    # Per-tenant policy knowledge
│   │   └── conversation.py      # Conversation history
│   └── scheduler.py             # Background task scheduler
├── rag_service/                 # RAG pipeline (ingest, embed, retrieve)
├── modules/                     # Installable vertical modules
│   ├── airgapped-compliance/    # Base compliance framework (lifecycle, audit, reviews)
│   ├── airgapped-financial/     # FINTRAC, FSRA, AML/ATF (extends compliance)
│   ├── airgapped-healthcare/    # HIPAA, PIPEDA health, clinical (extends compliance)
│   ├── airgapped-defense/       # ITAR, classification, OPSEC (extends compliance)
│   ├── airgapped-legal/         # Law society, conflict check, trust (extends compliance)
│   └── airgapped-mcp/           # MCP relay for external tool integration
└── Admin_Portal/                # PRESERVED — design reference (do not modify)
```

## Phased Build Plan

### Phase 1: Foundation
**Goal:** App boots, users can register/login, see the dashboard layout.

- [ ] Initialize new Vite + React + TypeScript project
- [ ] Extract CSS design system from mockups into `styles/mockup/`
- [ ] Set up Django backend with clean settings (env-based config, no hardcoded secrets)
- [ ] Migrate User, Role, Policy, Team models (keep what works from original)
- [ ] Build auth flow: register → login → JWT tokens → session management
- [ ] Build layout shell: sidebar, header, theme toggle (pixel-matched to mockups)
- [ ] Build login page (pixel-matched to mockup)
- [ ] Docker Compose: db + backend + frontend (dev mode with hot reload)
- [ ] Fix prod Dockerfile: use Daphne (ASGI) instead of Gunicorn (WSGI-only)
- [ ] **Module plugin API:** Design and implement the module registry (register_admin_section, register_knowledge_category, register_agent_tool, register_compliance_rule, register_chat_command, register_dashboard_widget, register_translation_glossary, register_mcp_endpoint, register_document_template, register_rbac_policy)
- [ ] **Module loading:** Core discovers and loads installed modules at startup, no core code changes needed to add a module

### Phase 2: Chat Core
**Goal:** Users can chat with AI, see responses in real-time.

- [ ] Build Chat page (extract from Dashboard.js monolith into proper components)
  - `ChatSessionList` — sidebar with session history
  - `ChatMessageList` — message display area
  - `ChatInput` — input bar with commands
  - `ChatFilters` — content type filters
- [ ] Wire Django Channels WebSocket for real-time messaging
- [ ] Build AI service as Ollama proxy (not running models inside Python)
- [ ] Connect chat to RAG service for context injection
- [ ] Build session management: create, rename, delete, share
- [ ] Add content type tagging to chat sessions

### Phase 3: Knowledge Base + Agent Runtime
**Goal:** Admins can upload documents, the AI uses them in responses, and agents work in the background.

- [ ] Build file upload + document ingestion pipeline
- [ ] Build knowledge base management UI (categories, permissions per category)
- [ ] Wire RAG service: ingest → chunk → embed → store → retrieve → inject into chat
- [ ] Build RBAC query layer: "Can this user see documents in the 'Financial' category?"
- [ ] Add document viewer (PDF, DOCX, TXT, images)
- [ ] Add project management (files attached to projects)
- [ ] **Agent runtime foundation:**
  - [ ] Agent orchestrator — manages instances, queues tasks
  - [ ] Ollama function calling setup — define tools the agents can use
  - [ ] Agent memory — per-tenant context (policies, RBAC rules)
- [ ] **Knowledge Ingestion Agent:**
  - [ ] On document upload: auto-categorize, extract entities, suggest RBAC tags
  - [ ] Admin reviews and approves/disapproves agent suggestions
  - [ ] Auto-generate summaries and cross-references
- [ ] **Access Control Agent:**
  - [ ] Query intent classification (what is the user really asking?)
  - [ ] Context-aware RBAC enforcement (not just category-level, but reasoning-level)
  - [ ] Verify cited sources are accessible before including in response
- [ ] **Research Agent:**
  - [ ] Multi-step research: search across categories, cross-reference, synthesize
  - [ ] Citation with source verification
  - [ ] Fallback: "I found information but you don't have access to some sources"
- [ ] **Translation Agent:**
  - [ ] Document format detection (DOCX, PDF, HTML, MD, PPTX)
  - [ ] Structural parsing: extract text while preserving tables, images, code blocks, formatting
  - [ ] English → French Canadian translation via Ollama (proper QC terminology)
  - [ ] Document reconstruction: reassemble with identical structure
  - [ ] Non-translatable detection: code blocks, variables, proper nouns, images stay untouched
  - [ ] Uncertain translation flagging for human review
  - [ ] Per-tenant translation glossary (company-specific terms)
  - [ ] Translation queue UI in admin portal (review, approve, reject translations)

### Phase 4: Admin Portal
**Goal:** Full admin interface matching the 106 mockup pages.

- [ ] Build admin route structure matching mockup navigation
- [ ] **02 — User Access Management**
  - IAM page (users, groups, bulk actions)
  - RBAC page (roles, policies, role-policy binding)
  - Team Management (teams, members, roles, team chat)
  - Super Admin dashboard
- [ ] **03 — AI System Management**
  - AI Models (configure, monitor, health)
  - AI Analytics (usage, performance, cost)
  - AI Policies (rate limits, content filters)
  - System Settings
- [ ] **04 — Compliance & Governance**
  - Compliance Dashboard
  - FINTRAC modules (18 pages)
  - FSRA modules (8 pages)
  - CIS Controls v8 (18 controls)
  - ISO 27001
  - Policy lifecycle (create, version, assign, review)
- [ ] **05 — Policy Document Management**
  - Policy CRUD, SOPs, version control, template generator
- [ ] **06 — Reporting & Analytics**
  - Board reports, custom reports, package reporting
- [ ] **07 — Data Risk Management**
  - Data sovereignty controls, third-party risk
- [ ] **08 — Billing & Usage**
  - Usage tracking, billing dashboard
- [ ] **11 — Customer Management**
  - Customer onboarding, profiles, analytics, support
- [ ] **01 — Main Navigation**
  - Alert system, System health
- [ ] **Agent management UI:**
  - Agent activity dashboard (what agents are running, what they've done)
  - Ingestion review queue (approve/reject agent suggestions)
  - Agent configuration (which agents are active, scheduling)
  - Proactive alert inbox (notifications from background agents)

### Phase 5: Proactive + Compliance Agents
**Goal:** Agents actively monitor and maintain the knowledge base.

- [ ] **Proactive Agent:**
  - [ ] Monitor knowledge base for contradictions between documents
  - [ ] Flag outdated policies (e.g., "HR policy references 2023 regulations, current is 2025")
  - [ ] Notify relevant users when documents in their categories change
  - [ ] Suggest document updates based on cross-references
- [ ] **Compliance Agent:**
  - [ ] Schedule periodic compliance checks
  - [ ] For regulated industries: flag overdue reviews, outdated references, missing procedures
  - [ ] Generate compliance status reports
  - [ ] Track remediation progress
- [ ] **Agent scheduler:**
  - [ ] Cron-like scheduling for background agents
  - [ ] Event-driven triggers (document uploaded, policy changed, user role changed)
  - [ ] Agent activity log (audit trail of all agent actions)

### Phase 6: Hardening + Deploy
**Goal:** Production-ready, air-gapped deployment.

- [ ] Security audit: remove all hardcoded secrets, add .env everywhere
- [ ] Rate limiting on all API endpoints (Django REST framework throttling)
- [ ] Audit logging (who accessed what, when)
- [ ] Data encryption at rest (PostgreSQL TDE or disk-level)
- [ ] HTTPS everywhere (self-signed certs for air-gapped)
- [ ] Build air-gapped deployment script (offline Docker image bundle)
- [ ] Ollama model bundle script (download models, package for offline install)
- [ ] Production Docker Compose with Daphne + Nginx + PostgreSQL
- [ ] Backup/restore scripts
- [ ] Health check endpoints
- [ ] Monitoring dashboard

## Architecture Decisions

### Agentic AI Layer (New — Core Differentiator)
The original architecture treated AI as a simple request-response chatbot. Since this project was abandoned, agentic AI has become viable. The platform now has an **agent runtime** at its core — the AI doesn't just answer questions, it actively works in the background.

**Five Agent Roles:**

1. **Knowledge Ingestion Agent** — When documents are uploaded, automatically categorizes, extracts entities, determines sensitivity, suggests RBAC tags, generates summaries, creates cross-references. Admins review and approve, the agent does the heavy lifting.

2. **Access Control Agent** — Context-aware RBAC enforcement. When a user asks a question, the agent reasons about the query intent, not just table lookups. "This user is in HR asking about client financials — redirect or flag." Prevents prompt-based jailbreaking of knowledge boundaries.

3. **Proactive Agent** — Runs in the background. Monitors knowledge base changes, cross-references new documents against existing ones, flags contradictions, notifies relevant people about policy updates, suggests document updates.

4. **Compliance Agent** — For regulated industries: "This policy hasn't been reviewed in 14 months and FINTRAC requires annual review." Flags outdated references, checks procedures against current regulations, generates compliance reports.

5. **Research Agent** — For complex questions, the agent searches multiple knowledge categories, cross-references policies, drafts summaries with citations, verifies the user can see all cited sources, delivers synthesized answers with links.

6. **Translation Agent** — Translates documents from English to French Canadian while preserving exact structure, formatting, tables, images, and code blocks. Not word-for-word — proper Quebec French terminology ("courriel" not "e-mail", QC legal terms, proper date formats). Handles DOCX, PDF, HTML, Markdown, and PowerPoint. Code blocks, variables, and proper nouns are left untranslated. Uncertain translations are flagged for human review. Maintains a per-tenant translation glossary (company-specific terms). This is a structural-preservation problem, not just a language problem — the output must be the exact same document in French Canadian.

**Agent Runtime Architecture:**
- **Orchestrator** — Manages agent instances, queues tasks, handles tool calls
- **Agent Memory** — Per-tenant context: company policies, RBAC rules, interaction history, knowledge state
- **Agent Tools** — KB search, RBAC queries, notifications, document updates, compliance checks
- **Agent Scheduler** — Background tasks (compliance audits, knowledge organization, proactive alerts)
- **Model Provider** — Ollama (local) for air-gapped, or API provider for non-air-gapped deployments

**Implementation:** The agent layer uses function calling (tool use) to interact with the platform. When a user asks a question, the orchestrator:
1. Classifies the request (simple lookup vs. multi-step research)
2. For simple queries: RAG retrieval with RBAC filtering → response
3. For complex queries: spawns a Research Agent with tools (search_kb, check_permissions, cross_reference, cite_sources)
4. For background tasks: schedules Proactive/Compliance agents to run on intervals or triggers
5. For translations: spawns a Translation Agent that parses structure → translates text → reconstructs document

**Document Translation Architecture:**
- **DOCX** → Parse with `python-docx`, translate paragraph-by-paragraph, preserve all formatting/tables/images
- **PDF** → Parse with `pymupdf` for structure, reconstruct with `reportlab` or DOCX→PDF pipeline
- **HTML** → Parse DOM, translate text nodes only, preserve all tags/attributes
- **Markdown** → Parse AST, translate text only, preserve code blocks verbatim
- **PowerPoint** → Parse with `python-pptx`, translate text boxes, preserve layout
- The AI handles translation quality (French Canadian specifically); deterministic Python handles structural fidelity
- Per-tenant translation glossary for company-specific terminology
- Uncertain translations flagged for human review queue

### AI Service: Ollama Proxy + Agent Runtime
The original ran PyTorch inside the AI service container — 8GB+ images, toy models, no path to production. The rebuild uses:

**For simple chat:** Ollama proxy (separate service, any model, air-gapped-friendly)
- Runs as a separate service on the host
- Supports any model (Llama 3, Mistral, GLM-5.1, etc.)
- Can be bundled for air-gapped install
- Doesn't require rebuilding Docker images to change models

**For agentic tasks:** Agent runtime that calls Ollama with tool definitions
- The agent has access to platform tools (search, RBAC, notifications)
- Uses function calling / tool use for multi-step reasoning
- Maintains conversation context with tool results
- Can run in background (scheduled tasks) or foreground (user-initiated)

### RBAC: Agent-Aware Row-Level Security
The core value proposition. When a user asks "What's our policy on X?", the system:
1. **Access Control Agent** classifies the query intent
2. Checks the user's roles and permissions
3. Filters knowledge base results to only documents they can see
4. The Research Agent cross-references across categories the user has access to
5. Injects only authorized context into the AI prompt
6. Verifies all cited sources are accessible to the user before including them
7. Returns the answer with appropriate citations

This is the hard part and the differentiator. The mockup pages show the admin UI for managing this; we build the agent-aware enforcement layer.

### Knowledge Base Categories (Not Hardcoded)
The FINTRAC/FSRA/CIS pages in the mockups aren't hardcoded features — they're examples of **categories** in the knowledge base. The platform lets admins create any category structure they want:
- A bank might have: FINTRAC, FSRA, ISO 27001, HR Policies, IT Policies
- A hospital might have: HIPAA, Clinical Protocols, HR, IT, Board Governance
- A law firm might have: Client Matters, Conflict Check, Trust Accounting, Professional Conduct

The category structure is configurable, not hardcoded. The Knowledge Ingestion Agent suggests categories and RBAC tags based on document content; admins approve.

### Modular Plugin Architecture
The platform is designed as a core with pluggable modules. Vertical-specific features (FINTRAC, HIPAA, defense compliance) are NOT built into the core — they're modules that install on top. Third-party integrations (MCP relay, external data sources) are also modules. This is a platform, not a monolith.

**Core (always present):**
- Auth, users, roles, teams, policies
- Knowledge base, categories, RBAC
- Chat, RAG, AI proxy
- Document management, file upload
- Agent runtime (orchestrator, scheduler, tools)
- Translation (EN→FR-CA)
- Admin shell (navigation, layout, theme)

**Modules (installable, optional):**
- `airgapped-financial` — FINTRAC, FSRA, banking compliance, AML/ATF workflows
- `airgapped-healthcare` — HIPAA, PIPEDA health, clinical protocols, patient data handling
- `airgapped-defense` — ITAR, security classification, controlled goods, OPSEC
- `airgapped-legal` — Law society compliance, conflict check, trust accounting, professional conduct
- `airgapped-mcp` — MCP (Model Context Protocol) relay for connecting external AI tools, data sources, and agent integrations
- `airgapped-erp` — Connectors to ERP systems (SAP, Oracle, Dynamics)
- `airgapped-crm` — Connectors to CRM systems (Salesforce, HubSpot)
- Custom modules via plugin API

**Module interface:**
- Each module registers: admin pages, knowledge categories, agent tools, document templates, RBAC policies, compliance checks, translation glossaries
- Modules can add: routes, sidebar sections, agent behaviors, compliance rules, notification types
- Modules can extend: user model (role types), knowledge base (category schemas), chat commands, dashboard widgets
- The core loads modules at startup via a registry — no core code changes needed to add a module
- Modules have their own: migrations, templates, static assets, agent tools, compliance rules
- **Module dependencies:** `airgapped-financial` extends `airgapped-compliance`. `airgapped-healthcare` extends `airgapped-compliance`. The compliance module provides the framework (policy lifecycle, audit trails, review scheduling, reporting); vertical modules provide the specific rules (FINTRAC, HIPAA, ITAR, etc.). You can install compliance without any vertical, but verticals require compliance.

**MCP Relay specifically:**
- The `airgapped-mcp` module adds a Model Context Protocol relay server
- Allows AirGapped to connect to external AI tools and data sources within the air-gapped network
- Other modules can register MCP endpoints (e.g., the financial module exposes FINTRAC lookup as an MCP tool)
- Agents can use MCP tools alongside internal tools (search_kb, rbac_check, etc.)
- In air-gapped mode: MCP connects to local tools on the network only
- In connected mode: MCP can bridge to cloud APIs with admin approval

**Module package structure (compliance module example):**
```
airgapped-compliance/
├── __init__.py          # Registers module with core
├── module.py            # ModuleConfig class (name, version, dependencies=[])
├── models.py            # Policy, Review, Audit models
├── admin_pages/         # React components for admin UI
│   ├── dashboard/       # Compliance dashboard
│   ├── policies/        # Policy lifecycle management
│   ├── audits/          # Audit trail viewer
│   └── reviews/        # Review scheduling
├── agent_tools/         # Compliance agent tools
│   ├── review_scheduler.py
│   ├── audit_logger.py
│   └── remediation_tracker.py
├── compliance_rules/    # Base rule definitions
├── knowledge_schemas/   # Category schemas for compliance docs
├── templates/           # Document templates (policy, procedure, SOP)
├── glossaries/          # French Canadian translation glossaries
└── migrations/          # Database migrations
```

**Vertical module extending compliance (financial example):**
```
airgapped-financial/
├── __init__.py          # Registers module, declares dependency on airgapped-compliance
├── module.py            # ModuleConfig(name='financial', dependencies=['compliance'])
├── models.py            # FINTRAC/FSRA-specific models
├── admin_pages/         # React components for admin UI
│   ├── fintrac/         # 18 FINTRAC pages
│   ├── fsra/            # 8 FSRA pages
│   └── cis/             # 18 CIS control pages
├── agent_tools/         # Financial compliance agent tools
│   ├── fintrac_check.py
│   ├── fsra_audit.py
│   └── aml_screening.py
├── compliance_rules/    # FINTRAC/FSRA-specific compliance checks
├── knowledge_schemas/   # Category schemas for financial docs
├── templates/           # Financial document templates
├── glossaries/          # French Canadian translation glossaries
└── migrations/          # Database migrations
```

**Plugin API (what modules can hook into):**
- `register_admin_section(name, icon, path, component)` — Add sidebar section
- `register_knowledge_category(schema)` — Add document category types
- `register_agent_tool(name, tool_class)` — Add tools agents can use
- `register_compliance_rule(rule_class)` — Add compliance checks
- `register_chat_command(command, handler)` — Add /commands in chat
- `register_dashboard_widget(component)` — Add dashboard cards
- `register_translation_glossary(locale, terms)` — Add domain terminology
- `register_mcp_endpoint(name, handler)` — Register MCP-accessible tool
- `register_document_template(template)` — Add policy/SOP templates
- `register_rbac_policy(policy_class)` — Add permission rules

### Mockup Fidelity
The HTML mockups define the UI. We extract their CSS and component structure into React components. The result must look and feel identical to the mockups when rendered. This is non-negotiable.

## What We're NOT Building (Yet)
- Mobile app (web-only for now, responsive design)
- Multi-tenant SaaS (single-tenant, self-hosted)
- Cloud sync (air-gapped = no cloud)
- Custom LLM training (use pre-trained models via Ollama)
- Email notifications (air-gapped environments typically don't have email)
- General-purpose AI assistant (this is a domain-specific knowledge platform with agents, not ChatGPT)
- Vertical modules (financial, healthcare, defense, legal) — architected for, built later
- MCP relay — architected for, built later

## Future Modules (Architected, Not Yet Built)
These modules are designed into the plugin architecture but not built in the initial 8 phases. The core provides the hooks; modules install on top.

- **airgapped-financial** — FINTRAC, FSRA, AML/ATF compliance workflows, banking-specific document templates, financial compliance agent tools
- **airgapped-healthcare** — HIPAA, PIPEDA health data, clinical protocol management, patient data handling rules
- **airgapped-defense** — ITAR compliance, security classification levels, controlled goods tracking, OPSEC procedures
- **airgapped-legal** — Law society compliance, conflict checking, trust accounting, professional conduct rules
- **airgapped-compliance** — General compliance framework: policy lifecycle management, audit trails, review scheduling, version control, compliance dashboards, reporting. This is the base compliance engine that vertical modules extend with their specific regulations. FINTRAC/FSRA rules go in financial; HIPAA rules go in healthcare; but the compliance *framework* (scheduling reviews, tracking remediation, audit logging) is common across all verticals and lives here.
- **airgapped-mcp** — Model Context Protocol relay for connecting external AI tools and data sources within the air-gapped network, bridging to cloud APIs with admin approval in connected mode
- **airgapped-erp** — Connectors for SAP, Oracle, Dynamics
- **airgapped-crm** — Connectors for Salesforce, HubSpot

Each module registers admin pages, knowledge categories, agent tools, compliance rules, translation glossaries, and document templates through the plugin API. No core code changes needed.

## Success Criteria
1. `docker-compose up` → full stack runs locally
2. User registers → logs in → sees dashboard matching mockup
3. User chats with AI → gets responses using company knowledge base
4. **Ingestion agent** auto-categorizes uploaded documents and suggests RBAC tags
5. **Access control agent** prevents users from seeing knowledge outside their roles
6. **Research agent** delivers multi-step answers with verified citations
7. **Proactive agent** flags outdated policies and contradictions in the background
8. **Translation agent** converts English documents to French Canadian preserving exact structure, tables, images, and code blocks
9. RBAC enforcement: different users see different knowledge
10. Admin configures knowledge categories → uploads documents → AI uses them
11. All 8 admin sections functional with data flowing from backend
12. Air-gapped deployment: offline bundle installs without internet
13. Agent activity dashboard shows what agents are doing and what they've done
14. Translation queue: admins review, approve, and edit translations before publishing
15. Module plugin API works: a new module can register admin pages, agent tools, compliance rules, and knowledge categories without touching core code
16. At least one vertical module (airgapped-financial) installs and loads successfully on top of the core