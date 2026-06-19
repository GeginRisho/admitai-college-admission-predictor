# AdmitAI: REST API Documentation

This document describes the API endpoints, authorization roles, request schemas, and JSON structures for the AdmitAI backend.

---

## 🔐 Authentication Module

### 1. User Registration
* **Endpoint**: `POST /api/auth/register`
* **Access**: Public
* **Payload**:
  ```json
  {
    "name": "Alex Chen",
    "email": "alex.chen@example.com",
    "password": "password123"
  }
  ```
* **Response**: `200 OK`
  ```json
  {
    "message": "User registered successfully"
  }
  ```

### 2. User Login
* **Endpoint**: `POST /api/auth/login`
* **Access**: Public
* **Payload**:
  ```json
  {
    "email": "alex.chen@example.com",
    "password": "password123"
  }
  ```
* **Response**: `200 OK`
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "name": "Alex Chen",
      "email": "alex.chen@example.com",
      "role": "STUDENT",
      "status": "ACTIVE",
      "created_at": "2026-06-19T09:30:00Z"
    }
  }
  ```

---

## 🏫 College Database Module

### 1. List & Search Colleges
* **Endpoint**: `GET /api/colleges`
* **Access**: Authorized (STUDENT / ADMIN / SUPER_ADMIN)
* **Query Parameters**:
  * `search` (string, optional) - Name, location, or course filter
  * `min_cutoff` (float, optional) - Minimum target cutoff
  * `category` (string, optional) - Quota category OC/BC/MBC/SC
* **Response**: `200 OK`
  ```json
  [
    {
      "id": 1,
      "name": "PSG College of Technology",
      "location": "Coimbatore",
      "state": "Tamil Nadu",
      "district": "Coimbatore",
      "fees": 85000,
      "cutoff": 194.0,
      "placement_percentage": 94.0,
      "available_courses": "Computer Science & Engineering (CSE), ...",
      "accreditation": "NAAC A++ / NBA",
      "college_type": "Government Aided",
      "cutoff_oc": 196.5,
      "cutoff_bc": 194.0,
      "cutoff_mbc": 193.0,
      "cutoff_sc": 180.0
    }
  ]
  ```

### 2. Register College
* **Endpoint**: `POST /api/colleges`
* **Access**: Staff only (ADMIN / SUPER_ADMIN)
* **Payload**: Same fields as College schema
* **Response**: `201 Created`

### 3. Update College Details
* **Endpoint**: `PUT /api/colleges/{id}`
* **Access**: Staff only (ADMIN / SUPER_ADMIN)
* **Response**: `200 OK`

### 4. Delete College
* **Endpoint**: `DELETE /api/colleges/{id}`
* **Access**: Staff only (ADMIN / SUPER_ADMIN)
* **Response**: `200 OK`

---

## 📖 Course Management Module

### 1. List Courses
* **Endpoint**: `GET /api/courses`
* **Access**: Public / Authorized
* **Response**: `200 OK`
  ```json
  [
    {
      "id": 1,
      "name": "Computer Science & Engineering (CSE)",
      "eligibility": "HSC Pass with PCM >= 50%",
      "fees": 85000,
      "duration": 4,
      "department": "Computer Science"
    }
  ]
  ```

### 2. Add Course
* **Endpoint**: `POST /api/courses`
* **Access**: Staff only (ADMIN / SUPER_ADMIN)
* **Response**: `201 Created`

---

## 🎓 Student Academic Module

### 1. View Academic Profile
* **Endpoint**: `GET /api/student/profile`
* **Access**: Current Student
* **Response**: `200 OK`
  ```json
  {
    "id": 1,
    "user_id": 1,
    "tenth_percentage": 92.4,
    "twelfth_percentage": 89.2,
    "maths_marks": 92,
    "physics_marks": 88,
    "chemistry_marks": 88,
    "cutoff": 180.0,
    "category": "BC",
    "course_preference": "CSE",
    "location_preference": "Coimbatore",
    "budget": 85000,
    "marksheet_path": "/static/uploads/marksheet_1.pdf",
    "verification_status": "Verified"
  }
  ```

### 2. Upload Marksheet (OCR Scan)
* **Endpoint**: `POST /api/student/profile/marksheet`
* **Access**: Current Student
* **Payload**: multipart/form-data with file
* **Response**: `200 OK` (returns updated profile with extracted marks)

---

## 🔮 AI Recommendation & Prediction

### 1. Predict Admission Chance
* **Endpoint**: `POST /api/predict`
* **Access**: Current Student
* **Payload**: `{}` (loads candidate profile automatically)
* **Response**: `200 OK`
  ```json
  [
    {
      "college_id": 1,
      "college_name": "PSG College of Technology",
      "course_name": "CSE",
      "chance_percentage": 82.5,
      "prediction_tier": "Target"
    }
  ]
  ```

### 2. Get Custom Recommendations
* **Endpoint**: `GET /api/recommendations`
* **Access**: Current Student
* **Response**: `200 OK`
  ```json
  {
    "safe": [...],
    "target": [...],
    "reach": [...]
  }
  ```

---

## 📈 Platform Analytics & Reports

### 1. Get Dashboard Analytics
* **Endpoint**: `GET /api/analytics/dashboard`
* **Access**: Current User
* **Response**: `200 OK` (returns aggregated growth and feature importances)

### 2. Download Report PDF
* **Endpoint**: `GET /api/reports/download`
* **Access**: Current Student
* **Response**: Binary stream of the ReportLab compiled PDF file.
