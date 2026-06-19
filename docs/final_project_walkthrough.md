# AdmitAI: Final Project Walkthrough

This document outlines the visual user flows, administrator panels, and core mechanics implemented in the AdmitAI platform.

---

## 🧭 User Flow Walkthrough

### 1. Student Enrollment & Authentication
1. **Sign Up**: Register a candidate account at `/register`.
2. **Sign In**: Login at `/login` with credentials.
3. **Profile Setup**: Set contact details, community category (TNEA quota group), and location preferences at `/profile`.

### 2. Marksheet OCR Upload & Cutoff Verification
1. Navigate to `/dashboard` (Cutoff & Marksheet tab).
2. Click **HSC Marksheet Upload** to upload certificate files.
3. The system scans the document using OCR routines and extracts:
   * Mathematics: 92
   * Physics: 88
   * Chemistry: 88
4. Computed TNEA Cutoff is recalculated: `92 + 88/2 + 88/2 = 180.00 / 200`.
5. Click **Save & Update Academics** to commit metrics to PostgreSQL.

### 3. Running AI Predictions & Recommendations
1. Click the **Admission Predictor** tab on the student dashboard.
2. Select target engineering colleges (e.g. `PSG College of Technology`) and branches (e.g. `CSE`).
3. Click **Run Admission Predictor** to load the trained XGBoost model and evaluate odds.
4. Review calculated chance percentage (e.g. `35% - Reach Option`) and counselor tips.
5. Under the **Recommendations** tab, review matching engineering institutions segregated into safe, target, and reach categories.

### 4. Downloading Counselor Reports
1. Navigate to `/reports` and click **Download Admission Report (PDF)**.
2. The browser downloads the ReportLab compiled PDF containing academic statistics and recommended options.

---

## 🛡 Administrative Terminal Walkthrough

Log in using admin credentials (`aris.k@tce.edu` / `password123`).

### 1. Student Verification Log
* Review candidate profiles list.
* Click **Verify Marksheet** to open OCR comparison matrices.
* Click **Approve Verification** or **Flag Discrepancy** to sync status.

### 2. College & Course Directory Catalog
* Under **College Management**, click **Add College Profile** to register a new institution, tuition fees, and category cutoffs.
* Click **Modify Parameters** to change cutoffs in real-time.
* Under **Course Management**, search, add, edit, or delete engineering department catalogs.

### 3. Interactive Analytics Panel
* Navigate to `/analytics` to review:
   * Monthly candidate growth metrics.
   * Departmental enrollment demand distributions.
   * ML model feature importance ratios and prediction trends.
