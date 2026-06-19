# backend/app/student.py
import os
import shutil
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session

from .database import get_db
from .models import User, AcademicProfile
from .schemas import AcademicProfileUpdate, AcademicProfileResponse
from .role_guard import get_current_user

router = APIRouter(prefix="/api/student/profile", tags=["Student Profile"])

# Setup directory for uploads inside backend app
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("", response_model=AcademicProfileResponse)
def get_student_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not profile:
        # Create a default blank profile
        profile = AcademicProfile(
            user_id=current_user.id,
            tenth_percentage=92.4,
            twelfth_percentage=89.2,
            maths_marks=92,
            physics_marks=88,
            chemistry_marks=88,
            cutoff=180.0,
            category="BC",
            course_preference="CSE",
            location_preference="Coimbatore",
            budget=85000
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.put("", response_model=AcademicProfileResponse)
def update_student_profile(
    profile_in: AcademicProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not profile:
        profile = AcademicProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    update_data = profile_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(profile, key, value)
        
    # Recalculate TNEA Cutoff (Maths + Physics/2 + Chemistry/2) if subject marks exist
    if profile.maths_marks is not None and profile.physics_marks is not None and profile.chemistry_marks is not None:
        profile.cutoff = float(profile.maths_marks + (profile.physics_marks / 2.0) + (profile.chemistry_marks / 2.0))
        
    db.commit()
    db.refresh(profile)
    return profile

@router.post("/marksheet", response_model=AcademicProfileResponse)
def upload_marksheet(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in [".pdf", ".jpg", ".jpeg", ".png"]:
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF, JPG, and PNG are allowed.")
        
    # Save marksheet file
    filename = f"marksheet_{current_user.id}{file_ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    profile = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not profile:
        profile = AcademicProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    # Update profile marksheet path
    profile.marksheet_path = f"/static/uploads/{filename}"
    
    # Mock OCR extraction: Let's extract realistic marks: Maths: 92, Physics: 88, Chemistry: 88
    profile.maths_marks = 92
    profile.physics_marks = 88
    profile.chemistry_marks = 88
    profile.tenth_percentage = 92.4
    profile.twelfth_percentage = 89.2
    profile.cutoff = 92.0 + (88.0 / 2.0) + (88.0 / 2.0) # 180.0
    
    db.commit()
    db.refresh(profile)
    return profile
