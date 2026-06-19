# backend/app/colleges.py
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from .database import get_db
from .models import College
from .schemas import CollegeCreate, CollegeResponse, MessageResponse
from .role_guard import require_staff

router = APIRouter(prefix="/api/colleges", tags=["Colleges"])

@router.get("", response_model=List[CollegeResponse])
def get_colleges(
    search: Optional[str] = Query(None, description="Search by name, location, or available courses"),
    district: Optional[str] = Query(None),
    college_type: Optional[str] = Query(None),
    max_fees: Optional[int] = Query(None),
    min_placement: Optional[float] = Query(None),
    category: Optional[str] = Query(None),
    min_cutoff: Optional[float] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(College)
    
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (College.name.ilike(search_filter)) | 
            (College.location.ilike(search_filter)) |
            (College.available_courses.ilike(search_filter))
        )
    
    if district:
        query = query.filter(College.district.ilike(f"%{district}%"))
        
    if college_type:
        query = query.filter(College.college_type.ilike(f"%{college_type}%"))
        
    if max_fees is not None:
        query = query.filter(College.fees <= max_fees)
        
    if min_placement is not None:
        query = query.filter(College.placement_percentage >= min_placement)
        
    # Cutoff filtering based on category
    if min_cutoff is not None and category:
        cat_upper = category.upper()
        if cat_upper == "OC":
            query = query.filter(College.cutoff_oc >= min_cutoff)
        elif cat_upper == "BC":
            query = query.filter(College.cutoff_bc >= min_cutoff)
        elif cat_upper == "BCM":
            query = query.filter(College.cutoff_bcm >= min_cutoff)
        elif cat_upper == "MBC":
            query = query.filter(College.cutoff_mbc >= min_cutoff)
        elif cat_upper == "SC":
            query = query.filter(College.cutoff_sc >= min_cutoff)
        elif cat_upper == "SCA":
            query = query.filter(College.cutoff_sca >= min_cutoff)
        elif cat_upper == "ST":
            query = query.filter(College.cutoff_st >= min_cutoff)
        else:
            query = query.filter(College.cutoff >= min_cutoff)
    elif min_cutoff is not None:
        query = query.filter(College.cutoff >= min_cutoff)

    return query.all()

@router.get("/{college_id}", response_model=CollegeResponse)
def get_college(college_id: int, db: Session = Depends(get_db)):
    college = db.query(College).filter(College.id == college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="College not found")
    return college

@router.post("", response_model=CollegeResponse, status_code=status.HTTP_201_CREATED)
def create_college(
    college_in: CollegeCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(require_staff)
):
    existing = db.query(College).filter(College.name == college_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="College with this name already exists")
        
    db_college = College(**college_in.dict())
    db.add(db_college)
    db.commit()
    db.refresh(db_college)
    return db_college

@router.put("/{college_id}", response_model=CollegeResponse)
def update_college(
    college_id: int,
    college_in: CollegeCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_staff)
):
    college = db.query(College).filter(College.id == college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="College not found")
        
    for key, value in college_in.dict().items():
        setattr(college, key, value)
        
    db.commit()
    db.refresh(college)
    return college

@router.delete("/{college_id}", response_model=MessageResponse)
def delete_college(
    college_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_staff)
):
    college = db.query(College).filter(College.id == college_id).first()
    if not college:
        raise HTTPException(status_code=404, detail="College not found")
        
    db.delete(college)
    db.commit()
    return MessageResponse(message="College successfully deleted")
