# TaskMind AI 🧠⚡
> **AI-Powered Task Intelligence & Productivity Platform**

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62B)](https://vitejs.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![OpenRouter](https://img.shields.io/badge/OpenRouter-OpenAI-black?style=for-the-badge)](https://openrouter.ai/)

TaskMind AI is a modern Task Intelligence Platform designed to streamline daily personal productivity. It leverages advanced AI orchestration to automatically decompose complex objectives, advise on resource priority, and synthesize optimal execution schedules. 

---

## 🏗️ System Architecture

TaskMind AI is built on a decoupled, tenant-isolated architecture:

```mermaid
graph TD
    Client[React Frontend / Vite] <-->|Auth JWT / REST API| Backend[FastAPI Backend]
    Client <-->|Direct Auth & Real-Time Sync| DB[(Supabase PostgreSQL)]
    Backend <-->|Admin Access & Service Role| DB
    Backend <-->|Completion Requests| AI[OpenRouter / Qwen AI Engine]
```

- **Frontend**: Single Page Application (SPA) built with React (TSX), Vite, Tailwind CSS, and Lucide Icons.
- **Backend**: Asynchronous REST API powered by FastAPI, Pydantic (data validation), and Uvicorn.
- **Identity & Database**: Supabase PostgreSQL with tenant-isolation enforced via Row Level Security (RLS) policies.
- **AI Core**: OpenRouter APIs running the state-of-the-art **Qwen 2.5 72B Instruct** model for productivity synthesis.

---

## ✨ Key Features

*   **🔒 Secure Tenant Isolation**: Fully-featured signup, sign-in, and session persistence. Data access is sandboxed via Supabase RLS.
*   **📊 Overview Analytics**: Dynamic metrics dashboard containing completion rates, task ratios, and time-bound statuses.
*   **⚡ AI Task Breakdown**: Automatically generates actionable step-by-step checklists from a single goal.
*   **🚩 AI Priority Advisory**: Contextual analysis of tasks to suggest priority levels (Low, Medium, High) with complete reasoning.
*   **📅 AI Daily Planner**: Intelligently synthesizes and blocks time for your pending tasks into an optimal 24-hour schedule.

---

## 🛠️ Local Installation & Configuration

### Prerequisites
- Node.js 18+
- Python 3.10+
- Supabase account

### 1. Database Setup
1. Create a project in your [Supabase Dashboard](https://supabase.com).
2. Open the SQL Editor and execute the schema definitions and policies found in [DATABASE_DESIGN.md](file:///c:/Users/vinay/Desktop/ai_powered_task_management/DATABASE_DESIGN.md).

### 2. Backend Installation
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   OPENROUTER_API_KEY=your-openrouter-key
   ```
5. Apply migrations:
   ```bash
   python migrate.py
   ```
6. Start the FastAPI development server:
   ```bash
   python -m uvicorn app.main:app --reload --port 8000
   ```

### 3. Frontend Installation
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure public credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Access the application locally at `http://localhost:5173`.

---

## 🔌 API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/auth/me` | Authenticated session check |
| **GET** | `/api/tasks` | Retrieve tenant-isolated tasks |
| **POST** | `/api/tasks` | Create a new task |
| **PUT** | `/api/tasks/{id}` | Update task details |
| **DELETE** | `/api/tasks/{id}` | Remove a task |
| **GET** | `/api/analytics/dashboard` | Generate analytics metrics |
| **POST** | `/api/ai/tasks/{id}/breakdown` | Generate subtask breakdown checklist |
| **POST** | `/api/ai/tasks/{id}/priority` | Generate priority level advisory recommendation |
| **POST** | `/api/ai/daily-plan` | Synthesize and generate daily calendar plan |

---

## 🛡️ License

This project is licensed under the MIT License - see the LICENSE file for details.
