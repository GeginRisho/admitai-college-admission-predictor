# backend/app/admin.py
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .database import get_db
from .models import User
from .schemas import UserResponse
from .role_guard import require_super_admin, require_staff
from .auth import make_user_response

router = APIRouter(prefix="/api/admin", tags=["Admin Operations"])

@router.get("/users", response_model=List[UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Retrieve all users in the system (SUPER_ADMIN only)."""
    users = db.query(User).order_by(User.created_at.desc(), User.id.desc()).all()
    return [make_user_response(user) for user in users]

@router.get("/student-profiles")
def get_student_profiles(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    """Retrieve all student academic profiles (SUPER_ADMIN or ADMIN/staff)."""
    # Note: Using require_staff to allow both ADMIN and SUPER_ADMIN
    from .models import AcademicProfile
    profiles = db.query(AcademicProfile).all()
    result = []
    for p in profiles:
        result.append({
            "id": p.id,
            "user_id": p.user_id,
            "name": p.user.name if p.user else "Unknown Student",
            "email": p.user.email if p.user else "unknown@example.com",
            "tenthPercentage": p.tenth_percentage or 0.0,
            "twelfthPercentage": p.twelfth_percentage or 0.0,
            "maths": p.maths_marks or 0,
            "physics": p.physics_marks or 0,
            "chemistry": p.chemistry_marks or 0,
            "cutoff": p.cutoff or 0.0,
            "community": p.category or "BC",
            "preferredCourse": p.course_preference or "CSE",
            "preferredCollege": p.location_preference or "", # fallback
            "locationPreference": p.location_preference or "",
            "completeness": 100 if p.marksheet_path else 75,
            "verificationStatus": p.verification_status or "Awaiting",
            "marksheetPath": p.marksheet_path
        })
    return result

from pydantic import BaseModel

class VerifyStatusUpdate(BaseModel):
    status: str

@router.put("/student-profiles/{profile_id}/verify")
def verify_student_profile(
    profile_id: int,
    status_in: VerifyStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    """Update verification status of an academic profile."""
    from .models import AcademicProfile
    from fastapi import HTTPException
    profile = db.query(AcademicProfile).filter(AcademicProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")
    if status_in.status not in ["Verified", "Flagged", "Awaiting"]:
        raise HTTPException(status_code=400, detail="Invalid status value. Must be Verified, Flagged, or Awaiting.")
    profile.verification_status = status_in.status
    db.commit()
    db.refresh(profile)
    return {"message": "Verification status updated", "verification_status": profile.verification_status}
