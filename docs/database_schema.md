# AdmitAI: Relational PostgreSQL Database Schema

This document details the PostgreSQL relational schemas, columns, constraints, indices, and associations used in the AdmitAI system. Both SQLAlchemy models and Prisma configuration are fully synchronized.

---

## 🗃 Entity Relation Diagrams & Table Structures

### 1. Table: `roles`
Stores the access control role privileges configuration.
* **Fields**:
  * `id` (Integer, Primary Key) - Auto-incrementing identifier
  * `role_name` (String(50), Unique, Not Null) - E.g. `STUDENT`, `ADMIN`, `SUPER_ADMIN`
* **Associations**:
  * Has many `users` (One-to-Many)

### 2. Table: `users`
Candidate and counselor account access credentials records.
* **Fields**:
  * `id` (Integer, Primary Key) - Auto-incrementing identifier
  * `name` (String(255), Not Null) - User full name
  * `email` (String(255), Unique, Indexed, Not Null) - User primary login email
  * `password_hash` (String(255), Not Null) - Bcrypt hashed password credentials
  * `role_id` (Integer, Foreign Key references `roles.id`)
  * `status` (String(50), Default `ACTIVE`, Not Null) - `ACTIVE`, `INACTIVE`
  * `created_at` (DateTime, Default timezone server now)
* **Indices**:
  * `idx_users_email` on column `email`
* **Associations**:
  * Belongs to `role`
  * Has one `academic_profile` (One-to-One)
  * Has many `prediction_histories`

### 3. Table: `academic_profiles`
HSC score statistics, community category quotas, preferences, and verified status attributes.
* **Fields**:
  * `id` (Integer, Primary Key) - Auto-incrementing identifier
  * `user_id` (Integer, Unique, Foreign Key references `users.id` with cascade on delete)
  * `tenth_percentage` (Float, Nullable)
  * `twelfth_percentage` (Float, Nullable)
  * `maths_marks` (Integer, Nullable) - Range: 0 to 100
  * `physics_marks` (Integer, Nullable) - Range: 0 to 100
  * `chemistry_marks` (Integer, Nullable) - Range: 0 to 100
  * `cutoff` (Float, Nullable) - Calculated as `Maths + (Physics / 2) + (Chemistry / 2)`
  * `entrance_exam_score` (Float, Nullable)
  * `category` (String(50), Default `BC`, Nullable) - OC, BC, BCM, MBC, SC, SCA, ST
  * `course_preference` (String(255), Nullable) - E.g. `CSE`, `IT`, `ECE`
  * `location_preference` (String(255), Nullable) - E.g. `Coimbatore`, `Chennai`
  * `budget` (Integer, Nullable) - Maximum affordable fee cap in INR
  * `marksheet_path` (String(500), Nullable) - Path to uploaded marksheet file
  * `verification_status` (String(50), Default `Awaiting`, Nullable) - `Awaiting`, `Verified`, `Flagged`
* **Associations**:
  * Belongs to `user`

### 4. Table: `colleges`
Engineering colleges database listing and quota thresholds cutoff parameters.
* **Fields**:
  * `id` (Integer, Primary Key) - Auto-incrementing identifier
  * `name` (String(255), Unique, Not Null) - E.g. `SSN College of Engineering`
  * `location` (String(255), Not Null) - Town location
  * `state` (String(100), Default `Tamil Nadu`, Not Null)
  * `district` (String(100), Not Null)
  * `fees` (Integer, Not Null) - Annual tuition fees in INR
  * `cutoff` (Float, Not Null) - Baseline threshold cutoff index
  * `placement_percentage` (Float, Not Null) - Placement rate metric
  * `available_courses` (Text, Not Null) - Comma-separated list of courses
  * `accreditation` (String(100), Not Null) - NAAC or NBA grade
  * `college_type` (String(100), Not Null) - Government, Government Aided, Self-Financing
  * `cutoff_oc` (Float, Nullable) - Quota cutoffs
  * `cutoff_bc` (Float, Nullable)
  * `cutoff_bcm` (Float, Nullable)
  * `cutoff_mbc` (Float, Nullable)
  * `cutoff_sc` (Float, Nullable)
  * `cutoff_sca` (Float, Nullable)
  * `cutoff_st` (Float, Nullable)

### 5. Table: `courses`
Engineering course pathways catalog.
* **Fields**:
  * `id` (Integer, Primary Key) - Auto-incrementing identifier
  * `name` (String(255), Unique, Not Null) - Course branch name
  * `eligibility` (String(255), Not Null) - HSC pass criteria text
  * `fees` (Integer, Not Null) - Tuition fees
  * `duration` (Integer, Not Null) - Duration in years (default: 4)
  * `department` (String(255), Not Null)

### 6. Table: `prediction_histories`
Logs of queries ran using the AI predictive XGBoost module.
* **Fields**:
  * `id` (Integer, Primary Key) - Auto-incrementing identifier
  * `user_id` (Integer, Foreign Key references `users.id` with cascade on delete, Not Null)
  * `college_id` (Integer, Foreign Key references `colleges.id` with cascade on delete, Not Null)
  * `course_name` (String(255), Not Null)
  * `chance_percentage` (Float, Not Null) - Predicted probability of admission
  * `prediction_tier` (String(50), Not Null) - Safe, Target, Reach
  * `created_at` (DateTime, Default server now)
* **Associations**:
  * Belongs to `user`
  * Belongs to `college`
