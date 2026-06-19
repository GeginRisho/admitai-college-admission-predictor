# backend/app/ml_pipeline.py
import os
import pickle
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor

# Try importing XGBoost, if not available fall back gracefully
try:
    import xgboost as xgb
    XGB_AVAILABLE = True
except ImportError:
    XGB_AVAILABLE = False

# Paths setup
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "historical_admissions.csv")
MODEL_PATH = os.path.join(BASE_DIR, "admission_model.pkl")

def generate_synthetic_data(num_samples=1500):
    """Generate realistic synthetic TNEA admissions data."""
    print(f"Generating {num_samples} synthetic admission records...")
    
    np.random.seed(42)
    
    colleges = [
        ("PSG College of Technology", "Coimbatore", 188.0),
        ("SSN College of Engineering", "Chennai", 187.0),
        ("Thiagarajar College of Engineering", "Madurai", 185.0),
        ("Coimbatore Institute of Technology", "Coimbatore", 182.0),
        ("Anna University (MIT Campus)", "Chennai", 192.0)
    ]
    
    courses = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL"]
    categories = ["OC", "BC", "BCM", "MBC", "SC", "SCA", "ST"]
    
    data = []
    
    for _ in range(num_samples):
        # Pick college
        col_name, col_loc, base_cutoff = colleges[np.random.choice(len(colleges))]
        # Pick course
        course = np.random.choice(courses)
        # Pick category
        category = np.random.choice(categories)
        
        # Course cutoff adjustments
        course_adj = 0.0
        if course == "CSE":
            course_adj = 4.0
        elif course == "IT":
            course_adj = 2.0
        elif course == "ECE":
            course_adj = 1.0
        elif course == "MECH":
            course_adj = -5.0
        elif course == "CIVIL":
            course_adj = -8.0
            
        # Category cutoff adjustments (lower cutoffs for reserved categories)
        cat_adj = 0.0
        if category == "BC":
            cat_adj = -2.0
        elif category == "BCM":
            cat_adj = -3.5
        elif category == "MBC":
            cat_adj = -5.0
        elif category == "SC":
            cat_adj = -15.0
        elif category == "SCA":
            cat_adj = -18.0
        elif category == "ST":
            cat_adj = -21.0
            
        effective_cutoff = base_cutoff + course_adj + cat_adj
        
        # Student marks (12th percentage and cutoff mark)
        student_marks = np.random.uniform(70.0, 100.0)
        # Compute student cutoff mark (Maths + Physics/2 + Chemistry/2)
        # This is centered around effective_cutoff with some variance
        entrance_score = effective_cutoff + np.random.normal(0, 5.0)
        entrance_score = min(max(entrance_score, 100.0), 200.0)
        
        # Calculate admission chance (continuous label 0 to 100)
        diff = entrance_score - effective_cutoff
        chance = 50.0 + (diff * 8.0)
        
        # Add 12th percentage bonus
        marks_bonus = (student_marks - 80.0) * 0.5
        chance += marks_bonus
        
        # Add noise
        chance += np.random.normal(0, 2.0)
        chance = min(max(round(chance, 2), 5.0), 99.0)
        
        data.append({
            "student_marks": round(student_marks, 2),
            "entrance_exam_score": round(entrance_score, 2),
            "college_cutoff": round(effective_cutoff, 2),
            "course": course,
            "category": category,
            "location": col_loc,
            "college_name": col_name,
            "admission_chance": chance
        })
        
    df = pd.DataFrame(data)
    df.to_csv(DATASET_PATH, index=False)
    print(f"Dataset generated and saved to {DATASET_PATH}")
    return df

def train_ml_pipeline():
    """Load, preprocess, train, compare and save the best ML model."""
    if not os.path.exists(DATASET_PATH):
        df = generate_synthetic_data()
    else:
        df = pd.read_csv(DATASET_PATH)

    print("--- Starting ML Pipeline Data Processing ---")
    
    # 1. Handle Duplicates
    initial_shape = df.shape
    df.drop_duplicates(inplace=True)
    print(f"Duplicates removed. Row count changed from {initial_shape[0]} to {df.shape[0]}.")
    
    # 2. Missing Value Handling
    df.dropna(subset=["admission_chance"], inplace=True)
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in numeric_cols:
        df[col] = df[col].fillna(df[col].mean())
    print("Missing value checks completed.")

    # 3. Feature Encoding
    encoders = {}
    categorical_cols = ["course", "category", "location", "college_name"]
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col].astype(str))
        encoders[col] = le
    print("Categorical fields successfully encoded.")

    # 4. Feature Scaling
    features = ["student_marks", "entrance_exam_score", "college_cutoff", "course", "category", "location"]
    X = df[features]
    y = df["admission_chance"]
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    print("Feature scaling executed.")

    # Train Test Split
    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

    # 5. Algorithms Training & Evaluation
    models = {
        "Linear Regression": LinearRegression(),
        "Random Forest Regressor": RandomForestRegressor(n_estimators=100, random_state=42),
        "Gradient Boosting Regressor": GradientBoostingRegressor(random_state=42)
    }
    
    if XGB_AVAILABLE:
        models["XGBoost"] = xgb.XGBRegressor(n_estimators=100, random_state=42)
        print("XGBoost library is available and added to training.")
    else:
        print("XGBoost library not available, continuing with other algorithms.")

    best_model_name = None
    best_model = None
    best_score = -float("inf")
    metrics_summary = {}

    print("\nTraining and comparing models:")
    for name, model in models.items():
        model.fit(X_train, y_train)
        # Evaluate
        y_pred = model.predict(X_test)
        mae = np.mean(np.abs(y_test - y_pred))
        r2 = model.score(X_test, y_test)
        metrics_summary[name] = {"MAE": mae, "R2": r2}
        print(f" - {name}: MAE = {mae:.4f}, R2 Score = {r2:.4f}")
        
        if r2 > best_score:
            best_score = r2
            best_model_name = name
            best_model = model

    print(f"\nWinner Model: {best_model_name} (R2 Score = {best_score:.4f})")

    # Extract Feature Importances if available
    feature_importances = {}
    if hasattr(best_model, "feature_importances_"):
        importances = best_model.feature_importances_
        feature_importances = dict(zip(features, [float(x) for x in importances]))
    else:
        # For Linear regression, use absolute coefficients
        importances = np.abs(best_model.coef_)
        importances = importances / np.sum(importances)
        feature_importances = dict(zip(features, [float(x) for x in importances]))

    # 6. Store trained model and pre-processing blocks
    model_payload = {
        "model": best_model,
        "model_name": best_model_name,
        "encoders": encoders,
        "scaler": scaler,
        "features": features,
        "feature_importances": feature_importances,
        "r2_score": best_score,
        "mae": metrics_summary[best_model_name]["MAE"]
    }
    
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model_payload, f)
    print(f"Trained model pipeline successfully serialized and saved to {MODEL_PATH}")
    return model_payload

if __name__ == "__main__":
    train_ml_pipeline()
