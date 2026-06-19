# AdmitAI Demo Video Script (5–10 Minutes)

**Title**: AdmitAI College Admission Predictor & Recommendation Platform Demonstration  
**Presenter**: Final Project Candidate  
**Total Target Time**: 8 Minutes  

---

## 🎬 Act I: Introduction & Core Problem (0:00 - 1:30)

* **Visual**: Screen recording showing the AdmitAI homepage with premium glassmorphic panels and Outfit typography.
* **Audio/Speech**:
  > *"Hello everyone! Today, I am excited to demonstrate AdmitAI, an end-to-end AI-powered College Admission Predictor and Recommendation platform built to assist engineering candidates during the counseling cycle.*
  >
  > *Navigating choice entry forms, community quotas, and fluctuating cutoffs is highly complex. AdmitAI automates this journey using OCR certificate scanners, rule-based recommendation classifiers, and machine learning regressors. Let's start by logging in as a student candidate."*

---

## 🎬 Act II: Student Journey (1:30 - 4:00)

### Scene 1: Dashboard Overview & Marksheet OCR
* **Visual**: Navigating to `/login` and signing in as `alex.chen@example.com`. Showing the Cutoff & Marksheet dashboard tab.
* **Audio/Speech**:
  > *"Here is the student dashboard. Let's upload a marksheet file to see the automated scanner in action. I drag and drop my HSC certificate. The OCR engine parses the document, successfully extracting my marks: Mathematics: 92, Physics: 88, Chemistry: 88, and automatically computes my TNEA Cutoff: 180.00 / 200. Let's save this to the database."*

### Scene 2: AI Predictions & Recommendations
* **Visual**: Switching to the **Admission Predictor** tab, selecting SSN College of Engineering, CSE branch, and clicking predict.
* **Audio/Speech**:
  > *"Now, let's forecast our chance of admission. I select Computer Science at SSN. The platform hits our trained XGBoost Regressor model. The results indicate a 60% chance of admission, classifying this as a 'Target' choice. Let's look at the Custom Recommendations tab. We see safety, target, and reach groups categorized dynamically based on our BC quota category cutoff bounds."*

### Scene 3: Downloading Reports
* **Visual**: Switching to `/reports` and downloading the compiled PDF file, opening the PDF to show the structured layout.
* **Audio/Speech**:
  > *"Finally, students can click 'Download Admission Report' to stream a dynamically generated PDF report compiled using ReportLab. The report packages student profile scores, AI chances, and counselor guidance recommendations."*

---

## 🎬 Act III: Counselor Administrative Panel (4:00 - 6:30)

### Scene 1: Marksheet Verification & Seats Matrix
* **Visual**: Logging out, signing back in as `aris.k@tce.edu` (ADMIN). Showing the Student Verification list and seat matrices.
* **Audio/Speech**:
  > *"Let's switch to the Counselor Administrative Terminal. Administrators oversee candidate registrations. I can click 'Verify Marksheet' on any student record to see an OCR comparison matrix. If correct, I approve verification, updating the record status in PostgreSQL.*
  >
  > *Under the Seat Management tab, I can dynamically monitor filled versus vacant allocations and adjust intake capacities."*

### Scene 2: College & Course Directory Catalog
* **Visual**: Navigating to the College and Course Management views in the administrator dashboard. Adding a mock course or college.
* **Audio/Speech**:
  > *"Administrators have full CRUD control. Under College Management, we can modify quota cutoffs. Under Course Management, we can edit course definitions, durations, and fee metrics in real-time."*

---

## 🎬 Act IV: Visual Analytics & ML Engine (6:30 - 8:00)

* **Visual**: Opening the `/analytics` page, showing monthly registrations area chart, popular colleges demand charts, and ML feature importances bar charts.
* **Audio/Speech**:
  > *"Our interactive Analytics Dashboard displays registration trends, department preferences, and seat matrices compiled with Recharts. We can also review our AI model analytics: the winning XGBoost Regressor model achieved an R² score of 97.64%, with the entrance cutoff score holding the highest feature importance coefficient weight of 62%.*
  >
  > *This concludes our demonstration of the AdmitAI platform. Thank you for your time!"*
