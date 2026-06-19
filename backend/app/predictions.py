# backend/app/predictions.py
import os
import pickle
import numpy as np
from typing import List, Dict, Any, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from sqlalchemy.orm import Session

from .database import get_db
from .models import User, AcademicProfile, College, Course, PredictionHistory
from .schemas import PredictionRequest, PredictionResponse, PredictionHistoryResponse
from .role_guard import get_current_user

router = APIRouter(prefix="/api/predict", tags=["Admission Predictions"])

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "admission_model.pkl")

def get_ml_payload():
    """Load serialized ML model components if available."""
    if os.path.exists(MODEL_PATH):
        try:
            with open(MODEL_PATH, "rb") as f:
                return pickle.load(f)
        except Exception as e:
            print(f"Error loading ML pickle: {e}")
    return None

@router.post("", response_model=List[PredictionResponse])
def run_predictions(
    req: Optional[PredictionRequest] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=400, 
            detail="Student academic profile not found. Please setup your profile first."
        )

    # 1. Resolve target college
    college = None
    if req and req.college_id:
        college = db.query(College).filter(College.id == req.college_id).first()
    
    if not college:
        # Fallback to student's preference or first college in database
        if profile.course_preference:
            college = db.query(College).filter(College.name == profile.course_preference).first()
        if not college:
            college = db.query(College).first()
            
    if not college:
        raise HTTPException(
            status_code=404, 
            detail="No engineering colleges found in database to predict against."
        )

    # 2. Setup inputs
    student_marks = profile.twelfth_percentage or 88.0
    student_cutoff = profile.cutoff or 180.0
    student_category = (profile.category or "BC").upper()
    student_budget = profile.budget or 100000

    # We will predict for a standard list of engineering courses
    courses_to_predict = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL"]
    
    # Try loading ML model
    ml_payload = get_ml_payload()
    
    predictions = []
    
    for course_name in courses_to_predict:
        # Resolve target cutoff threshold for the college based on quota category
        category_cutoff = college.cutoff
        if student_category == "OC" and college.cutoff_oc is not None:
            category_cutoff = college.cutoff_oc
        elif student_category == "BC" and college.cutoff_bc is not None:
            category_cutoff = college.cutoff_bc
        elif student_category == "BCM" and college.cutoff_bcm is not None:
            category_cutoff = college.cutoff_bcm
        elif student_category == "MBC" and college.cutoff_mbc is not None:
            category_cutoff = college.cutoff_mbc
        elif student_category == "SC" and college.cutoff_sc is not None:
            category_cutoff = college.cutoff_sc
        elif student_category == "SCA" and college.cutoff_sca is not None:
            category_cutoff = college.cutoff_sca
        elif student_category == "ST" and college.cutoff_st is not None:
            category_cutoff = college.cutoff_st
            
        # Course level adjusters
        course_adj = 0.0
        if course_name == "CSE":
            course_adj = 3.0
        elif course_name == "IT":
            course_adj = 1.5
        elif course_name == "ECE":
            course_adj = 0.5
        elif course_name == "MECH":
            course_adj = -4.0
        elif course_name == "CIVIL":
            course_adj = -7.0
            
        effective_cutoff = category_cutoff + course_adj
        
        chance = 50.0
        if ml_payload:
            try:
                model = ml_payload["model"]
                encoders = ml_payload["encoders"]
                scaler = ml_payload["scaler"]
                
                # Transform categorical variables safely (with fallback labels)
                encoded_course = encoders["course"].transform([course_name])[0] if course_name in encoders["course"].classes_ else 0
                encoded_category = encoders["category"].transform([student_category])[0] if student_category in encoders["category"].classes_ else 0
                encoded_location = encoders["location"].transform([college.location])[0] if college.location in encoders["location"].classes_ else 0
                
                # Input representation matching features list:
                # ["student_marks", "entrance_exam_score", "college_cutoff", "course", "category", "location"]
                sample = np.array([[
                    student_marks,
                    student_cutoff,
                    effective_cutoff,
                    encoded_course,
                    encoded_category,
                    encoded_location
                ]])
                
                # Scale & Predict
                sample_scaled = scaler.transform(sample)
                chance = float(model.predict(sample_scaled)[0])
            except Exception as e:
                print(f"ML Inference failed, using formula logic fallback. Error: {e}")
                diff = student_cutoff - effective_cutoff
                chance = 50.0 + (diff * 8.0) + (student_marks - 80.0) * 0.5
        else:
            # Mathematical model formula approximation (fallback)
            diff = student_cutoff - effective_cutoff
            chance = 50.0 + (diff * 8.0) + (student_marks - 80.0) * 0.5
            
        chance = min(max(round(chance, 1), 5.0), 99.0)
        
        # Categorize prediction tier
        if chance >= 80.0:
            tier = "Safe"
        elif chance >= 50.0:
            tier = "Target"
        else:
            tier = "Reach"
            
        predictions.append(PredictionResponse(
            college_id=college.id,
            college_name=college.name,
            course_name=course_name,
            chance_percentage=chance,
            prediction_tier=tier
        ))
        
        # 3. Store prediction in history table
        history_entry = PredictionHistory(
            user_id=current_user.id,
            college_id=college.id,
            course_name=course_name,
            chance_percentage=chance,
            prediction_tier=tier
        )
        db.add(history_entry)
        
    db.commit()
    return predictions

@router.get("/history", response_model=List[PredictionHistoryResponse])
def get_prediction_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve historical predictions of the authenticated student."""
    histories = db.query(PredictionHistory).filter(
        PredictionHistory.user_id == current_user.id
    ).order_by(PredictionHistory.created_at.desc()).limit(30).all()
    
    result = []
    for h in histories:
        result.append(PredictionHistoryResponse(
            id=h.id,
            college_id=h.college_id,
            college_name=h.college.name if h.college else "Unknown Institution",
            course_name=h.course_name,
            chance_percentage=h.chance_percentage,
            prediction_tier=h.prediction_tier,
            created_at=h.created_at
        ))
    return result
