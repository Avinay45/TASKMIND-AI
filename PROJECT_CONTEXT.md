# Project Context - TaskMind AI

TaskMind AI is an AI-powered Task Intelligence Platform designed to help users streamline personal productivity. It assists with task creation, management, structured planning, AI task breakdowns, and automated prioritization.

---

## 1. Project Vision & Goals

### Vision
To build a lightweight, responsive, and maintainable SaaS task platform that demonstrates clean software engineering principles, modular layout design, and smooth integrations with AI models and backend-as-a-service (BaaS) technologies.

### Core Objectives
* **Lightweight & Fast**: Zero unnecessary dependencies or rendering bottlenecks.
* **Responsive**: Seamless mobile and desktop viewport usability.
* **Maintainable**: Strict separation of concerns (API, Services, Schemas, UI components).
* **Portfolio-Worthy**: Excellent code quality, clear architecture, and documentation.

---

## 2. Tech Stack (Locked)

* **Frontend**: React (Functional Components, Hooks), Vite (Fast build system), Tailwind CSS (Aesthetic styling)
* **Backend**: FastAPI (Python), Uvicorn (ASGI server)
* **Database**: Supabase PostgreSQL (Managed Relational Database)
* **Authentication**: Supabase Auth (JWT-based token identity system)
* **AI Model/Platform**: OpenRouter (API provider) utilizing the Qwen model family
* **Version Control**: GitHub

---

## 3. Important Development Philosophy

This project is in MVP development mode. To maximize velocity, readability, and security, the team adheres to:
1. **Simplicity Over Complexity**: Do not add abstraction layers until they are strictly required.
2. **Strict User Isolation**: Multi-tenant isolation at the database layer (via Row Level Security).
3. **TypeScript Alignment**: Align data shapes between frontend types and backend Pydantic schemas.

---

## 4. Non-Goals

The following technologies are explicitly **out of scope** for this project. If they are needed in the future, they will be documented as future enhancements only. Do **not** implement or add configurations for:
* Docker / Kubernetes / Container orchestration
* Redis / RabbitMQ / Kafka / Message brokers
* Microservices architecture
* WebSockets / Real-time sync (standard HTTP request/response polling or REST is sufficient)
* Native Notifications / Push services (in-app notifications only)
* Team Collaboration / Shared workspaces (Strictly individual users)
* LangChain / CrewAI / AutoGen / Multi-agent frameworks
* RAG (Retrieval-Augmented Generation) pipelines

---

## 5. Coding Standards

### General Standards
* **Clear Naming**: Use descriptive names for variables, functions, and files. Avoid arbitrary abbreviations.
* **Small Functions**: Keep functions focused on a single responsibility.
* **No Dead Code**: Do not leave unused imports, variables, or functions.
* **No Premature Optimization**: Focus on clean and readable code first.

### Frontend Standards (React + TS)
* **Functional Components**: Use React functional components with modern hooks.
* **TypeScript Preferred**: Strictly type component props, state, and API payload definitions.
* **Reusable Components**: Abstract repeated layout elements into isolated, stateless components.
* **Consistent Naming**: Use PascalCase for React component files (e.g., `TaskCard.tsx`) and camelCase for functions/variables.

### Backend Standards (FastAPI + Python)
* **Pydantic Validation**: Validate all incoming HTTP payloads and define response models using Pydantic.
* **Type Hints**: Utilize PEP 484 type hints across all service layer methods and API routes.
* **Service Layer Pattern**: Keep route controllers thin by moving logic to services.
* **Consistent Error Handling**: Raise HTTPExceptions with clear detail strings and status codes in service flows.

