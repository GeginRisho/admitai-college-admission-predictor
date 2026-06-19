# backend/app/courses.py
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from .database import get_db
from .models import Course
from .schemas import CourseCreate, CourseResponse, MessageResponse
from .role_guard import require_staff

router = APIRouter(prefix="/api/courses", tags=["Courses"])

@router.get("", response_model=List[CourseResponse])
def get_courses(
    search: Optional[str] = Query(None, description="Search by course name or department"),
    db: Session = Depends(get_db)
):
    query = db.query(Course)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (Course.name.ilike(search_filter)) | 
            (Course.department.ilike(search_filter))
        )
    return query.all()

@router.get("/{course_id}", response_model=CourseResponse)
def get_course(course_id: int, db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@router.post("", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    course_in: CourseCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_staff)
):
    existing = db.query(Course).filter(Course.name == course_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Course with this name already exists")
    db_course = Course(**course_in.dict())
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course

@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int,
    course_in: CourseCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_staff)
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
        
    for key, value in course_in.dict().items():
        setattr(course, key, value)
        
    db.commit()
    db.refresh(course)
    return course

@router.delete("/{course_id}", response_model=MessageResponse)
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_staff)
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
        
    db.delete(course)
    db.commit()
    return MessageResponse(message="Course successfully deleted")
