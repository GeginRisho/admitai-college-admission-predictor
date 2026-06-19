# AdmitAI Production Deployment Checklist & Step-by-Step Guide

This guide provides a comprehensive checklist, detailed hosting procedures, configuration keys, and audit evaluations required to deploy the AdmitAI platform.

---

## 📋 Production Readiness Checklist

Before moving to production, verify all elements below are met:

- [x] **Frontend API Base URLs**: Frontend uses `NEXT_PUBLIC_API_URL` variable inside `components/AuthProvider.tsx` with dynamic fallback routing.
- [x] **Backend DB Connections**: Backend parses `DATABASE_URL` environment variables and dynamically normalizes `postgres://` schemas to `postgresql://` (SQLAlchemy compatibility).
- [x] **CORS Configuration**: Backend whitelists allowed origins using the dynamic `CORS_ORIGINS` variable.
- [x] **Frontend Build Compilation**: Frontend compiles successfully with zero errors (`npm run build`).
- [x] **API Test Verification**: All core backend API controllers (Authentication, Recommendations, XGBoost ML Predictions, ReportLab PDF, and Admin controls) have been audited and passed.

---

## 🔑 Required Environment Variables

### Frontend Environment Variables (Vercel)

| Variable Name | Type | Purpose | Example Value |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | String | Endpoint URL of the deployed FastAPI backend service | `https://admitai-backend.onrender.com` |

### Backend Environment Variables (Render / Supabase / neon)

| Variable Name | Type | Purpose | Example Value |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | String | Connection string to your cloud PostgreSQL database | `postgresql://user:pass@neon.tech/admitai` |
| `JWT_SECRET` | String | Encryption token seed to sign JWT access tokens | `7d8e2f1a9b8c7d6e5f4a3b2c1d0e9f8a` (Use a secure 32+ char hex) |
| `CORS_ORIGINS` | String | Comma-separated list of allowed frontend domain origins | `https://admitai-frontend.vercel.app` |

---

## 🚀 Step-by-Step Vercel Deployment (Frontend)

Vercel hosts the Next.js frontend application with automatic building and SSL setup.

1. **Sign in to Vercel**: Log in to [Vercel](https://vercel.com/) using your GitHub credentials.
2. **Import Project**:
   - Click **Add New > Project**.
   - Import your repository.
3. **Configure Project Settings**:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `./` (Root directory contains `package.json`).
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
4. **Configure Environment Variables**:
   - Add a new variable:
     - **Key**: `NEXT_PUBLIC_API_URL`
     - **Value**: Your Render API base URL (e.g. `https://admitai-backend.onrender.com`).
5. **Deploy**:
   - Click **Deploy**. Vercel will build the frontend and provide you with a production domain URL (e.g. `https://admitai-frontend.vercel.app`).
   - Copy this URL for the backend CORS step.

---

## 🚀 Step-by-Step Render Deployment (Backend & PostgreSQL)

Render manages the Python FastAPI web service and the PostgreSQL database cluster.

### Step 1: Provision Render PostgreSQL
1. Sign in to [Render](https://render.com/).
2. Click **New > PostgreSQL**.
3. Fill out the details:
   - **Name**: `admitai-db`
   - **Database**: `postgres`
   - **User**: `postgres`
4. Select the Free plan tier and click **Create Database**.
5. Once the status shows "Available", copy the **Internal Database URL** (which Render services use to communicate securely).

### Step 2: Deploy FastAPI Web Service
1. Click **New > Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Name**: `admitai-backend`
   - **Language**: `Python`
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add the **Environment Variables**:
   - `DATABASE_URL`: (Paste the PostgreSQL Internal Database URL copied in Step 1)
   - `JWT_SECRET`: (Generate a secure, random 32+ character hex string)
   - `CORS_ORIGINS`: (Paste your copied Vercel frontend URL, e.g., `https://admitai-frontend.vercel.app`)
5. Click **Create Web Service**.
6. On startup, the service will run database migrations, seed the initial tables (Seeded colleges, courses, default demo accounts), and host the API.

---

## ⚠️ Potential Deployment Blockers & Mitigation Strategies

The following list identifies remaining architectural points that could impact performance or stability in production:

### 1. Ephemeral Disk Storage (Moderate Risk)
- **Problem**: Next.js users can upload academic marksheets for OCR verification. Currently, the backend saves uploaded files to the local folder `backend/app/static/uploads/`. Because Render instances operate on ephemeral file systems, all uploaded marksheets will be deleted when the Render container restarts or redeploys.
- **Impact**: Uploaded marksheet images/PDF files won't persist across restarts.
- **Mitigation**: Update the file storage handler in `backend/app/student.py` to upload files to an external storage service (like AWS S3 or Cloudinary) and save the resulting public URL in the database.

### 2. SQLAlchemy Table Schema Changes (Low Risk)
- **Problem**: The database engine is configured to create missing tables on startup using `Base.metadata.create_all(bind=engine)`. If database schemas are subsequently modified (e.g. adding columns or changes to existing schemas), SQLAlchemy will not alter columns on the existing database table schema.
- **Impact**: Database updates will fail to synchronize without manually applying SQL queries or recreating database tables.
- **Mitigation**: Initialize and manage database migrations using **Alembic** inside the `backend` folder for robust version tracking of schemas.
