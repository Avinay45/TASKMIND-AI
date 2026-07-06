# Architecture Guide

This document explains the structural layout, component boundaries, and decoupling strategies implemented in **TaskMind AI**.

---

## 🏛️ Codebase Folder Structure

The monorepo separates structural logic into clean workspaces:

```
taskmind-ai/
├── backend/                  # Python FastAPI Backend
│   ├── app/
│   │   ├── api/              # API Route Controllers (APIRouter)
│   │   ├── core/             # Configuration & Database client initialization
│   │   ├── models/           # DB schema representations (if using ORMs)
│   │   ├── schemas/          # Input/Output validation models (Pydantic)
│   │   └── services/         # Orchestration & Business services
│   │       └── ai/           # OpenRouter LLM clients, retries, and prompts
│   ├── requirements.txt      # Python package listings
│   └── .env.example          # Backend configuration templates
│
└── frontend/                 # Vite + React Frontend
    ├── src/
    │   ├── components/       # Reusable layout and modal interfaces
    │   ├── hooks/            # Isolated business/fetch hooks (useAuth)
    │   ├── pages/            # Core layout views (Dashboard, Tasks)
    │   ├── routes/           # Protected/unprotected paths routing tree
    │   └── services/         # Client fetch engines mapped to REST endpoints
    ├── package.json          # Node configuration listings
    └── .env.example          # Frontend configuration templates
```

---

## 🧱 Key Architectural Principles

### 1. Separation of Concerns
The backend follows a strictly decoupled service-oriented flow:
```
[Client App] --> [Route Controller (api/)] --> [Service Layer (services/)] --> [Data Cache / Supabase]
```
* **API Routers**: Responsible only for defining path locations, validating query metrics (via Pydantic), and returning responses.
* **Services**: Houses orchestration logic, calculations, LLM formatting wrappers, and database query executions.

### 2. State & UI Decoupling
The React client decouples presentation from data operations. Presentation layout components receive functions and parameters through props or custom hooks. For example:
* `useAuth.tsx` manages session variables, active states, and login methods.
* Presentation views (like `LoginPage.tsx` or `TasksPage.tsx`) interact with operations only via hooks, ensuring UI layouts can be tested independently of service libraries.

### 3. Tenant Isolation
The system handles multitenancy directly at the database engine using Row Level Security (RLS). Every table is isolated using the user's authentic ID (`auth.uid() = user_id`). This mitigates the risk of cross-tenant data leaks.
