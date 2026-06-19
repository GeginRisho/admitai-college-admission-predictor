# backend/app/recommendation.py
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .database import get_db
from .models import User, AcademicProfile, College, Course
from .role_guard import get_current_user

router = APIRouter(prefix="/api/recommendations", tags=["AI Recommendations"])

@router.get("")
def get_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=404, 
            detail="Student academic profile not found. Please setup your profile first."
        )
        
    student_cutoff = profile.cutoff or 180.0
    student_category = (profile.category or "BC").upper()
    student_budget = profile.budget or 100000
    pref_location = profile.location_preference or ""
    pref_course = profile.course_preference or ""

    # Fetch all colleges
    all_colleges = db.query(College).all()
    
    safe_colleges = []
    target_colleges = []
    reach_colleges = []
    
    for col in all_colleges:
        # Determine cutoff threshold based on category
        threshold = col.cutoff
        if student_category == "OC" and col.cutoff_oc is not None:
            threshold = col.cutoff_oc
        elif student_category == "BC" and col.cutoff_bc is not None:
            threshold = col.cutoff_bc
        elif student_category == "BCM" and col.cutoff_bcm is not None:
            threshold = col.cutoff_bcm
        elif student_category == "MBC" and col.cutoff_mbc is not None:
            threshold = col.cutoff_mbc
        elif student_category == "SC" and col.cutoff_sc is not None:
            threshold = col.cutoff_sc
        elif student_category == "SCA" and col.cutoff_sca is not None:
            threshold = col.cutoff_sca
        elif student_category == "ST" and col.cutoff_st is not None:
            threshold = col.cutoff_st
            
        diff = student_cutoff - threshold
        
        # Calculate admission chance
        chance = 50.0 + (diff * 8.0)
        chance = min(max(round(chance, 1), 5.0), 99.0)
        
        # Apply budget filter adjustment (optional visual tag, but let's categorize)
        # Colleges that exceed budget are still returned but may be penalized or flagged.
        is_within_budget = col.fees <= student_budget
        
        col_detail = {
            "id": col.id,
            "name": col.name,
            "location": col.location,
            "state": col.state,
            "district": col.district,
            "fees": col.fees,
            "cutoff": col.cutoff,
            "placement_percentage": col.placement_percentage,
            "available_courses": col.available_courses,
            "accreditation": col.accreditation,
            "college_type": col.college_type,
            "chance": chance,
            "category_cutoff": threshold,
            "is_within_budget": is_within_budget,
            "location_matches": pref_location.lower() in col.location.lower() if pref_location else False
        }
        
        # Classify based on cutoff difference
        if diff >= 5.0:
            col_detail["match_tier"] = "safe"
            safe_colleges.append(col_detail)
        elif diff >= -5.0:
            col_detail["match_tier"] = "target"
            target_colleges.append(col_detail)
        elif diff >= -12.0:
            col_detail["match_tier"] = "reach"
            reach_colleges.append(col_detail)
            
    # Sort recommendations by chance and location match
    safe_colleges.sort(key=lambda x: (x["location_matches"], x["chance"]), reverse=True)
    target_colleges.sort(key=lambda x: (x["location_matches"], x["chance"]), reverse=True)
    reach_colleges.sort(key=lambda x: (x["location_matches"], x["chance"]), reverse=True)

    # Simple course suggestions matching eligibility
    recommended_courses = []
    courses = db.query(Course).all()
    for course in courses:
        # Check course fees vs student budget
        if course.fees <= student_budget:
            recommended_courses.append({
                "id": course.id,
                "name": course.name,
                "department": course.department,
                "fees": course.fees,
                "duration": course.duration,
                "eligibility": course.eligibility
            })

    return {
        "student_profile": {
            "name": current_user.name,
            "cutoff": student_cutoff,
            "category": student_category,
            "budget": student_budget,
            "course_preference": pref_course,
            "location_preference": pref_location
        },
        "safe": safe_colleges,
        "target": target_colleges,
        "reach": reach_colleges,
        "recommended_courses": recommended_courses[:5]  # Limit to top 5
    }
