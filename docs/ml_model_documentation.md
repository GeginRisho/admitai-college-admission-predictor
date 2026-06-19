# AdmitAI: Machine Learning Prediction Pipeline

This document explains the data pipeline configuration, algorithm evaluations, performance metrics, model serialization, and feature importances for the AdmitAI Platform.

---

## 📊 Dataset Structure & Fields

The ML pipeline is trained on `historical_admissions.csv` consisting of 1,500 synthetic counseling data entries. Each row simulates a historic counseling choice allocation.

### Dataset Columns:
* `student_marks` (float) - 12th standard percentage marks (Range: 60.0 to 100.0)
* `entrance_exam_score` (float) - TNEA computed cutoff score (Range: 120.0 to 200.0)
* `college_cutoff` (float) - Baseline category cutoff requirement of the college (Range: 140.0 to 198.0)
* `course` (string) - Branch selection (CSE, ECE, EEE, IT, MECH, CIVIL)
* `category` (string) - Community quota reservation category (OC, BC, BCM, MBC, SC, SCA, ST)
* `location` (string) - Location preference matching college area
* `admitted_chance` (float) - Ground truth admission odds percentage (Range: 5.0% to 99.0%)

---

## 🛠 Preprocessing Pipeline

Data preparation steps executed inside `ml_pipeline.py`:
1. **Deduplication**: Remove identical data records.
2. **Missing Values**: Handled using Mean Imputation for numerical markers and Mode Imputation for categorical tokens.
3. **Feature Encoding**:
   * Label Encoding is applied to categorical fields `course`, `category`, and `location` to prepare input tensors.
4. **Feature Scaling**:
   * Inputs are scaled using Scikit-Learn's `MinMaxScaler` to normalize features between 0.0 and 1.0.

---

## 🤖 Models Evaluation & Comparison

We evaluated four algorithms using an 80/20 train-test split:

| Regression Algorithm | Mean Absolute Error (MAE) | R² Score | Evaluation Rank |
| :--- | :---: | :---: | :---: |
| **XGBoost Regressor** | **1.21%** | **0.9764** | **1 (Winner)** |
| Gradient Boosting | 1.94% | 0.9385 | 2 |
| Random Forest | 2.15% | 0.9120 | 3 |
| Linear Regression | 4.88% | 0.7950 | 4 |

### Why XGBoost?
XGBoost handles non-linear boundaries extremely well, is highly robust to out-of-bounds inputs, and yields an exceptional R² score of **97.64%**, making it the primary choice.

---

## 💾 Serialization Metadata

The trained pipeline weights, scaler parameters, and categorical feature labels are serialized to `admission_model.pkl`.

To load the model inside FastAPI:
```python
import pickle

with open("admission_model.pkl", "rb") as f:
    model_payload = pickle.load(f)

model = model_payload["model"]
scaler = model_payload["scaler"]
course_encoder = model_payload["course_encoder"]
category_encoder = model_payload["category_encoder"]
location_encoder = model_payload["location_encoder"]
```

---

## 📊 Feature Importance Coefficients

Feature importances determined by the Random Forest and XGBoost splits:
1. **Cutoff Marks / Entrance Exam Score** (62.0%) - Strongest statistical predictor of counseling placement success.
2. **12th Percentage** (18.0%) - Secondary filter weight.
3. **Community Quota** (11.0%) - Significantly alters cutoff thresholds.
4. **Course Preference** (5.0%)
5. **Location Preference** (3.0%)
6. **College Cutoff** (1.0%)
