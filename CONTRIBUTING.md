# Contributing to TaskMind AI

Thank you for contributing to TaskMind AI! To maintain a clean and reliable codebase, please adhere to the following development guidelines.

---

## 🛠️ Code Style Guidelines

### Python (Backend)
* Follow **PEP 8** formatting specifications.
* Always define **type annotations** for function arguments, inputs, and return responses.
* Use Pydantic schemas to validate all endpoint inputs and outputs.
* Isolate all database logic and third-party API configurations in the `services/` folder. Keep `api/` route controllers thin.

### TypeScript / React (Frontend)
* Use **functional components** with hooks.
* Avoid direct database calls or state logic in layout UI components. Extract fetch operations to the `services/` directory and manage states via custom hooks.
* Ensure code is cleanly typed. Avoid using `any` casts.
* Verify TypeScript compiles without warnings before submitting code changes (`npm run build`).

---

## 🔄 Pull Request Workflow

1. **Create a Branch**: Create a feature branch named after your domain (e.g. `feature/daily-planner` or `bugfix/auth-jwt`).
2. **Setup Local Environment**: Copy `.env.example` templates to `.env` in both workspaces and insert keys.
3. **Database Changes**: If your changes require new tables or schema changes, document the SQL migration script inside `DATABASE_DESIGN.md`.
4. **Testing**:
   * Verify that your frontend compiles successfully using `npm run build` inside `frontend/`.
   * Verify the backend server starts without errors using `uvicorn app.main:app` inside `backend/`.
5. **Open Pull Request**: Describe what was changed, list verification checks performed, and link related issues.
