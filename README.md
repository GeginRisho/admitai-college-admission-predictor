# AdmitAI: AI College Admission Predictor & Recommendation Platform

AdmitAI is a premium, end-to-end college admission predictor and counselor recommendation platform. It assists candidates during the engineering admission counseling cycle (TNEA) by analyzing secondary education marks, calculating cutoff scores, forecasting admission probabilities utilizing machine learning regressors, and supplying custom institution recommendation suites.

---

## 🌟 Key Features

* **AI Admission Odds Predictor**: Forecasts engineering branch admission chances (e.g. CSE, IT, ECE, EEE, Mechanical) using a trained XGBoost Regressor model.
* **Intelligent Recommendations**: Segregates engineering institutions into `Safe`, `Target`, and `Reach` bounds using TNEA community-specific cutoff boundaries (OC, BC, BCM, MBC, SC, SCA, ST).
* **Automated Marksheet Scanner**: Students upload their HSC marksheet (PDF/Image) which is parsed through mock OCR to automatically extract subject marks (Maths, Physics, Chemistry) and calculate cutoff scores.
* **Role-Based Access Control (RBAC)**: Secure access routes separating student dashboard, counselor administrator terminal, and super-admin command center.
* **Analytics Terminal**: Interactive visual graphs built with Recharts displaying registrations growth, departmental seats distribution, and ML model feature importances.
* **PDF Report Generator**: Candidate profile, prediction odds, and counselor recommendations exported dynamically using a ReportLab styling engine.

---

## 🛠 Tech Stack

### Frontend Client
* **Core**: Next.js 16 (App Router), React 19, TypeScript
* **Styling**: Vanilla CSS (TailwindCSS components styling), Glassmorphism grid layout
* **Icons**: Lucide React
* **Charts**: Recharts (for dynamic graphs)

### Backend Services
* **Framework**: FastAPI (Python 3.10+)
* **Database ORM**: SQLAlchemy & Prisma Sync Schema
* **Authentication**: JWT token authorization, bcrypt password hashing
* **Libraries**: Pandas, NumPy, Scikit-Learn, XGBoost, ReportLab

---

## 💾 Installation Steps

### Prerequisites
* Node.js (v18+)
* Python (v3.10+)
* PostgreSQL running locally (port 5432)

### Step 1: Clone and Set Up the Database
Verify your PostgreSQL database server is running. Create a database named `postgres` (or your preferred name) and configure the environment files. 

On startup, FastAPI automatically runs `Base.metadata.create_all` to build schema nodes and seeds default roles, demo accounts, course configurations, and mock colleges.

---

## 💻 Running Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment variables example and configure:
   ```bash
   cp .env.example .env
   ```
5. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The documentation terminal will be available at: http://localhost:8000/docs*

---

## 🖥️ Running Frontend

1. Navigate to the root directory (containing `package.json`).
2. Install Node modules:
   ```bash
   npm install
   ```
3. Copy the environment variables example and configure:
   ```bash
   cp .env.example .env.local
   ```
4. Start the local Next.js development client:
   ```bash
   npm run dev
   ```
   *Open: http://localhost:3000 in your browser.*

---

## 🚀 Deployment Instructions

For production deployments, the frontend is deployed to **Vercel** and the backend + database to **Render**.

### 1. Backend Web Service & DB (Render)
* **Provision PostgreSQL**: Go to Render, click **New > PostgreSQL**, configure it, and copy the Internal Database URL.
* **Deploy Web Service**:
  - Click **New > Web Service** and connect the GitHub repository.
  - Set **Root Directory** to `backend`.
  - Set **Build Command** to `pip install -r requirements.txt`.
  - Set **Start Command** to `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
  - Add Environment Variables:
    * `DATABASE_URL`: Your Render PostgreSQL database URL.
    * `JWT_SECRET`: A secure, random 32+ character hex string.
    * `CORS_ORIGINS`: The URL of your deployed Vercel frontend.

### 2. Frontend Client (Vercel)
* Connect your repository to **Vercel**.
* Configure Project Build Specs:
  - **Framework Preset**: `Next.js`
  - **Build Command**: `npm run build`
  - **Output Directory**: `.next`
* Add Environment Variable:
  - `NEXT_PUBLIC_API_URL`: Your Render FastAPI web service URL (e.g. `https://admitai-backend.onrender.com`).

*For a detailed checklist and further configuration instructions, see the [Production Deployment Checklist](file:///c:/Users/GeginRisho/OneDrive/Desktop/AI/college-admission-predictor/docs/deployment_checklist.md).*

---

## 🔐 Demo Accounts Credentials
* **Student Candidate**: `alex.chen@example.com` (Password: `password123`)
* **Counselor Administrator**: `aris.k@tce.edu` (Password: `password123`)
* **Platform Super Admin**: `sarah.j@admitai.com` (Password: `password123`)
