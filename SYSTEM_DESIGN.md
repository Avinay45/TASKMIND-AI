# System Design & Architecture Portfolio Assets

This document consolidates the complete system architecture, data models, workflows, and lifecycles for **TaskMind AI**.

---

## 🗺️ 1. High-Level Architecture Diagram

This diagram displays the unified flow of requests and communication channels across the frontend, backend, database, and AI completion services.

```mermaid
flowchart TD
    subgraph Client ["React Frontend (Vite)"]
        UI["React UI Pages"]
        AuthHook["useAuth Hook"]
        APIClient["Services Client"]
    end

    subgraph Backend ["FastAPI Backend Engine"]
        API["Route Controllers"]
        AuthMid["Auth JWT Middleware"]
        Analytics["Analytics Layer"]
        AISvc["AI Services Layer"]
    end

    subgraph Database ["Supabase Database Services"]
        SupAuth["Supabase Auth (JWT)"]
        Postgres["PostgreSQL Database"]
        RLS["Row Level Security (RLS)"]
    end

    subgraph LLM ["AI Provider (OpenRouter)"]
        Qwen["Qwen 2.5 72b Model"]
    end

    %% Client communication
    UI --> AuthHook
    UI --> APIClient
    AuthHook <--> |Sign Up / Login| SupAuth
    APIClient <--> |Bearer JWT| API
    
    %% Backend internal and external flow
    API --> AuthMid
    AuthMid <--> |Verify Token| SupAuth
    API --> Analytics
    API --> AISvc
    Analytics --> Postgres
    AISvc --> Postgres
    AISvc <--> |Prompt / Completion| Qwen
    
    %% DB Security Layer
    Postgres -.-> |Enforces Tenant Separation| RLS
```

---

## ⚛️ 2. Frontend Architecture Diagram

Focuses on the isolation of UI rendering, custom hooks, and external API service scripts on the client side.

```mermaid
flowchart LR
    subgraph Pages ["Pages / Views"]
        Dashboard["DashboardPage"]
        Tasks["TasksPage"]
        Login["LoginPage"]
        Signup["SignupPage"]
    end

    subgraph Hooks ["State & Auth Hooks"]
        useAuth["useAuth (Context)"]
    end

    subgraph Services ["API Client Services"]
        taskSvc["taskService"]
        planSvc["plannerService"]
        priorSvc["priorityService"]
        breakSvc["breakdownService"]
        analySvc["analyticsService"]
    end

    subgraph Client ["Supabase Client SDK"]
        supabaseClient["supabaseClient.ts"]
    end

    %% Wiring
    Login & Signup --> useAuth
    useAuth <--> Client
    Dashboard --> analySvc
    Dashboard --> planSvc
    Tasks --> taskSvc
    Tasks --> breakSvc
    Tasks --> priorSvc
```

---

## 🐍 3. Backend Architecture Diagram

Displays the decoupling of routing, schemas, configuration modules, service orchestrations, and prompt registries.

```mermaid
flowchart TD
    subgraph Routers ["app/api/"]
        R_Tasks["tasks.py"]
        R_Analy["analytics.py"]
        R_Break["breakdown.py"]
        R_Prior["priority.py"]
        R_Plan["daily_plan.py"]
    end

    subgraph Schemas ["app/schemas/"]
        S_Tasks["task.py (Pydantic)"]
        S_Analy["analytics.py (Pydantic)"]
        S_Break["breakdown.py (Pydantic)"]
        S_Prior["priority.py (Pydantic)"]
        S_Plan["daily_plan.py (Pydantic)"]
    end

    subgraph Services ["app/services/"]
        Svc_Tasks["TaskService"]
        Svc_Analy["AnalyticsService"]
        Svc_Break["BreakdownService"]
        Svc_Prior["PriorityService"]
        Svc_Plan["DailyPlannerService"]
    end

    subgraph AI_Infra ["app/services/ai/"]
        Prompts["prompts.py (Registry)"]
        Provider["provider.py (OpenRouterClient)"]
        Svc_AI["ai_service.py"]
    end

    subgraph Core ["app/core/"]
        Config["config.py (Settings)"]
        Supa["supabase.py (Client)"]
    end

    %% Wiring
    Routers -.-> |Validate Payloads| Schemas
    Routers --> Services
    Services --> Core
    Svc_Break & Svc_Prior & Svc_Plan --> AI_Infra
    AI_Infra --> Core
```

---

## 🗄️ 4. Database ER Diagram

Displays table columns, check constraints, foreign keys, and cardinalities.

```mermaid
erDiagram
    users {
        uuid id PK
        string email
    }
    tasks {
        uuid id PK
        uuid user_id FK
        string title
        string description
        string status
        string priority
        timestamptz due_date
        timestamptz created_at
        timestamptz updated_at
    }
    task_breakdowns {
        uuid id PK
        uuid task_id FK "UNIQUE"
        uuid user_id FK
        jsonb generated_plan
        timestamptz created_at
    }
    task_priorities {
        uuid id PK
        uuid task_id FK "UNIQUE"
        uuid user_id FK
        string priority_level
        string priority_reason
        timestamptz created_at
    }
    daily_plans {
        uuid id PK
        uuid user_id FK
        date plan_date "UNIQUE WITH user_id"
        jsonb generated_plan
        timestamptz created_at
    }

    users ||--o{ tasks : owns
    users ||--o{ task_breakdowns : owns
    users ||--o{ task_priorities : owns
    users ||--o{ daily_plans : owns
    tasks ||--o| task_breakdowns : has_breakdown
    tasks ||--o| task_priorities : has_priority
```

---

## 🔐 5. Authentication Flow Diagram

Shows how authentication is established via Supabase on the frontend, and validated via Bearer JWT tokens on the FastAPI backend.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client
    participant SupabaseAuth as Supabase Auth (Identity)
    participant Backend as FastAPI Server

    User->>Frontend: Enter Credentials
    Frontend->>SupabaseAuth: signInWithPassword(email, password)
    SupabaseAuth-->>Frontend: Return Session (User details + access_token JWT)
    Note over Frontend: Save token in memory/state
    
    Frontend->>Backend: HTTP Request with Header (Authorization: Bearer <JWT>)
    Backend->>SupabaseAuth: auth.get_user(JWT)
    SupabaseAuth-->>Backend: Return User Object (Identity confirmed)
    
    Backend->>Backend: Process Business Logic
    Backend-->>Frontend: Response (200 OK / 201 Created)
    Frontend-->>User: Update UI
```

---

## 🔄 6. AI Workflow Diagram

Shows prompt construction, API call retries, mock-fallback triggers, and parsing logic.

```mermaid
flowchart TD
    Start([Request AI Advisory]) --> LoadDB[Fetch Task & Context Details]
    LoadDB --> Registry[Render prompts.py Template]
    Registry --> CheckConfig{API Key Set?}
    
    %% Mock Branch
    CheckConfig --> |No| Mock[Generate Local Simulated Response]
    Mock --> SaveDB[Upsert to Supabase Cache]
    
    %% OpenRouter Branch
    CheckConfig --> |Yes| PostAPI[Post to OpenRouter - Qwen 2.5]
    PostAPI --> Success{Success 200?}
    
    Success --> |No - Timeout/429| Retry{Retries < 3?}
    Retry --> |Yes| Backoff[Exponential Sleep] --> PostAPI
    Retry --> |No| Error[Raise AIProviderError]
    
    Success --> |Yes| ParseJSON{Valid JSON?}
    ParseJSON --> |Yes| SaveDB
    ParseJSON --> |No| Regex[Run Fallback Regex Line Scanner] --> SaveDB
    
    SaveDB --> End([Return Saved Cache Object])
```

---

## ⏱️ 7. Request Lifecycle Diagram (e.g. Daily Planner Generation)

Sequence of data flow from UI click to DB save.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Dashboard as DashboardPage
    participant PlannerSvc as plannerService (TS)
    participant Auth as auth.py (Middleware)
    participant Route as daily_plan.py (API Router)
    participant Planner as DailyPlannerService (Python)
    participant DB as Supabase PostgreSQL

    User->>Dashboard: Click "AI Daily Plan"
    Note over Dashboard: Show spinner / loading screen
    Dashboard->>PlannerSvc: generateDailyPlan(token)
    PlannerSvc->>Auth: POST /api/ai/daily-plan (Header: Bearer <JWT>)
    
    Auth->>Auth: Validate JWT
    Auth->>Route: Pass Authenticated User Object
    Route->>Planner: generate_daily_plan(user_id)
    
    activate Planner
    Planner->>DB: Fetch Tasks, Breakdown, Priorities, and Analytics
    DB-->>Planner: Raw Workspace Rows
    
    Note over Planner: Build tasks context block
    Note over Planner: Format prompt v1
    
    Planner->>Planner: Call OpenRouter Qwen & Parse JSON
    
    Planner->>DB: Upsert generated plan payload
    DB-->>Planner: Saved Record Response
    deactivate Planner
    
    Planner-->>Route: Return Plan Dictionary
    Route-->>PlannerSvc: JSON Response (201 Created)
    PlannerSvc-->>Dashboard: Return Data
    Note over Dashboard: Hide spinner & render timeline list
```

---

## 🛠️ 8. System Design Overview

### Technology Stack Choices
* **Monorepo Separation**: The structure allows isolated dependency management for Node (`frontend`) and Python (`backend`).
* **Supabase BaaS Integration**: Decouples auth-state logic from backend compute servers. The backend only acts as a thin stateless computation server.
* **RLS Constraints**: Tenant safety is completely offloaded to Supabase RLS. Even if a backend service role key is compromised or has an implementation bug, the database guarantees that User A cannot read or write User B's rows.
* **OpenRouter Qwen Client**:
  * Decouples the platform from any single cloud provider (AWS/GCP/OpenAI).
  * Built-in exponential backoff protects the API against rate limits (HTTP 429).
  * The mock mode fallback is essential for development speed, allowing full UI verification without API key costs.
