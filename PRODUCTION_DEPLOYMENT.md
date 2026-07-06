# Production Deployment Guide

This document describes the configurations, deployment workflows, checklists, and troubleshooting steps needed to deploy **TaskMind AI** to production environments.

---

## 🔗 1. Production URLs (Reference)
Update these placeholders once your live services are provisioned:
* **Frontend UI (Cloudflare Pages)**: `https://taskmind-ai.pages.dev` (or your custom domain)
* **Backend API (Render)**: `https://taskmind-ai-backend.onrender.com`
* **Database Console (Supabase)**: `https://supabase.com/dashboard/project/your-project-id`

---

## 🛠️ 2. Environment Variable Checklist

### React Frontend (Cloudflare Pages Environment)
Configure these variables in the **Cloudflare Pages Dashboard** under **Settings** -> **Environment Variables**:
* [ ] `VITE_SUPABASE_URL`: Your production Supabase Project URL (e.g. `https://zpxq...supabase.co`).
* [ ] `VITE_SUPABASE_ANON_KEY`: Your production Supabase client `anon` public key.

### FastAPI Backend (Render Environment)
Configure these variables in the **Render Dashboard** under **Environment**:
* [ ] `SUPABASE_URL`: Your production Supabase Project URL.
* [ ] `SUPABASE_SERVICE_ROLE_KEY`: Your production Supabase administrative `service_role` key (keep secret).
* [ ] `OPENROUTER_API_KEY`: Your OpenRouter production access token.
* [ ] `CORS_ORIGINS`: Comma-separated whitelist of production frontend origins. For example:
  `https://taskmind-ai.pages.dev,https://yourcustomdomain.com`

---

## 🚀 3. Step-by-Step Deployment Guide

### Step A: Database & Security Setup (Supabase)
1. Provision a new project on [Supabase](https://supabase.com).
2. Open the **SQL Editor** in the Supabase Project Dashboard.
3. Copy the script from [DATABASE_DESIGN.md](file:///c:/Users/vinay/Desktop/ai_powered_task_management/DATABASE_DESIGN.md) and execute it to create all tables and enable RLS policies.

### Step B: Backend Deployment (Render)
1. Navigate to [Render Dashboard](https://dashboard.render.com).
2. Click **New** -> **Web Service**.
3. Select your TaskMind AI repository.
4. Set options:
   * **Root Directory**: `backend`
   * **Runtime**: `Python 3`
   * **Build Command**: `pip install -r requirements.txt`
   * **Start Command**: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Click **Advanced** and fill out the environment variables listed in the checklist above.
6. Trigger the deployment build. Render will auto-assign a public URL (e.g., `https://taskmind-ai-backend.onrender.com`).

### Step C: Frontend Deployment (Cloudflare Pages)
1. Navigate to the [Cloudflare Dashboard](https://dash.cloudflare.com) and open **Pages**.
2. Click **Connect to git** and choose the repository.
3. Configure build settings:
   * **Framework Preset**: `None` (Vite)
   * **Build Command**: `npm run build`
   * **Build Directory**: `dist`
   * **Root Directory**: `frontend`
4. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as detailed in the checklist above.
5. Deploy. Once complete, copy the provided deployment URL (e.g., `https://taskmind-ai.pages.dev`) and add it to the `CORS_ORIGINS` environment variable in your Render settings.

---

## ✅ 4. Production Verification Checklist

Perform these verification checks in order once both deployments finish building:
1. **[ ] Backend Health Check**:
   Visit `https://taskmind-ai-backend.onrender.com/api/ai/health` in your browser. Confirm it returns a `"status": "healthy"` JSON response.
2. **[ ] Client Registration & Auth**:
   Open the frontend URL, register a new account, and confirm you are successfully redirected to the Overview Dashboard.
3. **[ ] Task CRUD Execution**:
   Create a new task, update its progress status, and confirm it appears on the task board. Reload the page to verify state persistence.
4. **[ ] AI Subtask Breakdown**:
   Click the **AI Breakdown** button (lightning icon) on a task card. Confirm the timeline list of subtasks generates successfully.
5. **[ ] AI Priority Advisory**:
   Click the **AI Priority Advisory** button (flag icon) on a task card, click "Get Recommendation", and verify the recommended level and reason are populated. Click "Apply" and confirm the task card priority updates.
6. **[ ] AI Daily Planner**:
   Click **AI Daily Plan** on the Dashboard view. Confirm the timeline schedules tasks and times accurately.
7. **[ ] Mobile Responsiveness**:
   Verify responsive wrapping on mobile device sizes using Chrome DevTools emulator.

---

## 🔍 5. Troubleshooting Guide

### Issue A: Login / Sign Up fails with Network Error
* **Cause**: The frontend `.env` is missing or contains placeholder values.
* **Resolution**: Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Cloudflare Pages environment variables match your live Supabase project. Re-deploy.

### Issue B: CORS Blocks Frontend Requests (Browser Console Red Logs)
* **Cause**: The backend is rejecting requests from the frontend URL because the CORS origin whitelist is misconfigured.
* **Resolution**: Go to the Render Web Service settings, verify `CORS_ORIGINS` includes your exact Cloudflare Pages URL without a trailing slash, and restart the Render service.

### Issue C: Backend fails to start with "SupabaseException: Invalid API key"
* **Cause**: `SUPABASE_SERVICE_ROLE_KEY` is missing, incorrect, or contains placeholder text.
* **Resolution**: Verify that the environment variable on Render matches your Supabase administrative `service_role` key exactly. Do not use the `anon` public key on the backend.

### Issue D: AI Generation fails with 500 Server Error
* **Cause**: OpenRouter credentials are missing or the API key is expired.
* **Resolution**: Confirm `OPENROUTER_API_KEY` is defined in Render's environment settings. If not set, the backend operates in mock mode for safety.
