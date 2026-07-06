# Deployment Guide

This document outlines the steps to deploy the FastAPI backend, React frontend, and Supabase database structure to a production environment.

---

## 🗄️ 1. Database Deployment (Supabase)

1. Create a new project in the [Supabase Dashboard](https://supabase.com).
2. Open the **SQL Editor** in your project dashboard.
3. Paste and run the SQL tables and RLS security policies script from [DATABASE_DESIGN.md](file:///c:/Users/vinay/Desktop/ai_powered_task_management/DATABASE_DESIGN.md).
4. Go to **Project Settings** -> **API** to copy:
   * Project URL
   * `anon` public key
   * `service_role` private key

---

## 🐍 2. Backend Deployment (Render / Heroku)

FastAPI can be deployed to Render, Heroku, or digital ocean. Below are Render deployment instructions:

1. Connect your repository to [Render](https://render.com).
2. Create a new **Web Service**.
3. Configure settings:
   * **Runtime**: `Python`
   * **Build Command**: `pip install -r backend/requirements.txt`
   * **Start Command**: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add the following **Environment Variables**:
   * `SUPABASE_URL`: Your production Supabase URL.
   * `SUPABASE_SERVICE_ROLE_KEY`: Your private service role key.
   * `OPENROUTER_API_KEY`: Your OpenRouter connection key.
5. In your backend code (`app/main.py`), ensure the CORS origin headers are updated to whitelist your production frontend domain URL.

---

## ⚛️ 3. Frontend Deployment (Vercel / Netlify)

Vite applications are easily hosted on Vercel or Netlify.

1. Connect your repository to [Vercel](https://vercel.com).
2. Create a new project and select the `frontend/` directory as the root directory.
3. Configuration settings:
   * **Framework Preset**: `Vite`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Set the **Environment Variables**:
   * `VITE_SUPABASE_URL`: Your public Supabase URL.
   * `VITE_SUPABASE_ANON_KEY`: Your public anon key.
5. Deploy.
6. Copy the generated Vercel application URL and add it to your FastAPI backend CORS whitelist.
