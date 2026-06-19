# AdmitAI: Production Deployment & Infrastructure Guide

This document outlines the deployment checklists, instructions for Vercel and Render platforms, environment variables configurations, and CORS adjustments needed to deploy AdmitAI to staging and production.

---

## 📋 Production Readiness Checklist

- [x] All API endpoints tested and verified (Auth, Profile, Colleges, Courses, Recommender, Predictions, Reports, Analytics).
- [x] Database schemas synchronized between SQLAlchemy, Prisma, and PostgreSQL.
- [x] XGBoost model pipeline trained and weights serialized (`admission_model.pkl`).
- [x] Front-end build verified with zero compilation errors (`npm run build`).
- [ ] Whitelist the production Vercel frontend URL inside the backend CORS middleware.
- [ ] Migrate PostgreSQL data definitions to production cluster hosting (e.g. Supabase or Render PostgreSQL instance).
- [ ] Set production grade passwords/secrets for JWT tokens encryption.

---

## 🔑 Required Environment Variables

### Backend Configuration (Render / Staging Server)
| Key | Type | Description | Production Example |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | String | Connection URL for production PostgreSQL cluster | `postgresql://user:pass@ep-db-1234.us-east.aws.neon.tech/admitai` |
| `JWT_SECRET` | String | Cryptographic key to sign access tokens | `d5a9c0...` (Use 32+ char hex string) |
| `JWT_REFRESH_SECRET` | String | Cryptographic key to sign refresh tokens | `8d3f1a...` (Use 32+ char hex string) |
| `CORS_ORIGINS` | String | Comma-separated list of allowed frontend URLs | `https://admit-ai-frontend.vercel.app` |

### Frontend Configuration (Vercel)
| Key | Type | Description | Production Example |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | String | Backend FastAPI service endpoint URL | `https://admit-ai-api.onrender.com` |

---

## 🚀 Backend Deployment: Render (FastAPI + PostgreSQL)

### 1. Provision a PostgreSQL Database
1. Go to the [Render Dashboard](https://dashboard.render.com/) and click **New > PostgreSQL**.
2. Set a name (e.g. `admitai-db`), select a region, and choose the Free tier.
3. Once provisioned, copy the **Internal Database URL** (for Render web services) or **External Database URL** (for local testing).

### 2. Create the Web Service
1. Click **New > Web Service** and connect your GitHub repository.
2. Configure service specs:
   * **Name**: `admitai-backend`
   * **Environment**: `Python`
   * **Root Directory**: `backend`
   * **Build Command**: `pip install -r requirements.txt`
   * **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Click **Advanced** and add the environment variables:
   * `DATABASE_URL`: (Paste Render PostgreSQL connection string)
   * `JWT_SECRET`: (Random secure hex string)
   * `JWT_REFRESH_SECRET`: (Random secure hex string)
   * `CORS_ORIGINS`: (Leave blank during first build, then fill in with Vercel URL once frontend is created)

---

## 🚀 Frontend Deployment: Vercel (Next.js)

### 1. Configure the Project
1. Log in to [Vercel](https://vercel.com/) and click **Add New > Project**.
2. Connect your GitHub repository.
3. Configure project build specs:
   * **Framework Preset**: `Next.js`
   * **Build Command**: `npm run build`
   * **Output Directory**: `.next`
4. Add the **Environment Variables**:
   * `NEXT_PUBLIC_API_URL`: (Paste Render backend service URL, e.g., `https://admitai-backend.onrender.com`)
5. Click **Deploy**.

### 2. Post-Deployment Link (CORS Sync)
1. Copy the provisioned Vercel frontend URL (e.g. `https://admit-ai-example.vercel.app`).
2. Go back to Render Web Service settings for `admitai-backend`.
3. Update the `CORS_ORIGINS` variable value to include your Vercel URL.
4. Redeploy backend server on Render to apply whitelisting bounds.

---

## ⚠️ Remaining Issues to Resolve Before Production

1. **CORS Origins Configuration**:
   * *Status*: In local testing, [main.py](file:///c:/Users/GeginRisho/OneDrive/Desktop/AI/college-admission-predictor/backend/app/main.py) allows requests originating from `http://localhost:3000` and `http://127.0.0.1:3000`.
   * *Fix*: Modify `main.py` middleware block to dynamically load allowed origins list from environment variables using `CORS_ORIGINS`:
     ```python
     import os
     origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
     ```
2. **Production Database Migrations**:
   * *Status*: The database tables are built on startup using `Base.metadata.create_all`.
   * *Fix*: While sufficient for seed staging, deploying incremental changes to production columns should be managed using **Alembic** migrations.
3. **Mock OCR PDF Storage**:
   * *Status*: marksheets are saved locally in the folder `/backend/app/static/uploads/`.
   * *Fix*: On Render's Ephemeral disks, uploads will be lost when the instance restarts. For production, integrate S3 storage buckets or Cloudinary to save uploads persistently.
