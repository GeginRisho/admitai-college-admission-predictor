# backend/app/schemas.py
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field

class UserBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, examples=["Alex Chen"])
    email: EmailStr = Field(..., examples=["alex.chen@example.com"])

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=100, examples=["password123"])

class UserLogin(BaseModel):
    email: EmailStr = Field(..., examples=["alex.chen@example.com"])
    password: str = Field(..., examples=["password123"])

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

class TokenRefreshRequest(BaseModel):
    refresh_token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str = Field(..., examples=["some-reset-token-here"])
    new_password: str = Field(..., min_length=6, max_length=100, examples=["newpassword123"])

class MessageResponse(BaseModel):
    message: str
    detail: Optional[str] = None

# College Schemas
class CollegeBase(BaseModel):
    name: str
    location: str
    state: str = "Tamil Nadu"
    district: str
    fees: int
    cutoff: float
    placement_percentage: float
    available_courses: str
    accreditation: str
    college_type: str
    cutoff_oc: Optional[float] = None
    cutoff_bc: Optional[float] = None
    cutoff_bcm: Optional[float] = None
    cutoff_mbc: Optional[float] = None
    cutoff_sc: Optional[float] = None
    cutoff_sca: Optional[float] = None
    cutoff_st: Optional[float] = None

class CollegeCreate(CollegeBase):
    pass

class CollegeResponse(CollegeBase):
    id: int

    class Config:
        from_attributes = True

# Course Schemas
class CourseBase(BaseModel):
    name: str
    eligibility: str
    fees: int
    duration: int
    department: str

class CourseCreate(CourseBase):
    pass

class CourseResponse(CourseBase):
    id: int

    class Config:
        from_attributes = True

# Academic Profile Schemas
class AcademicProfileUpdate(BaseModel):
    tenth_percentage: Optional[float] = None
    twelfth_percentage: Optional[float] = None
    maths_marks: Optional[int] = None
    physics_marks: Optional[int] = None
    chemistry_marks: Optional[int] = None
    entrance_exam_score: Optional[float] = None
    category: Optional[str] = None
    course_preference: Optional[str] = None
    location_preference: Optional[str] = None
    budget: Optional[int] = None
    verification_status: Optional[str] = None

class AcademicProfileResponse(BaseModel):
    id: int
    user_id: int
    tenth_percentage: Optional[float] = None
    twelfth_percentage: Optional[float] = None
    maths_marks: Optional[int] = None
    physics_marks: Optional[int] = None
    chemistry_marks: Optional[int] = None
    cutoff: Optional[float] = None
    entrance_exam_score: Optional[float] = None
    category: Optional[str] = None
    course_preference: Optional[str] = None
    location_preference: Optional[str] = None
    budget: Optional[int] = None
    marksheet_path: Optional[str] = None
    verification_status: Optional[str] = "Awaiting"

    class Config:
        from_attributes = True

# Prediction Schemas
class PredictionRequest(BaseModel):
    college_id: int
    course_name: str

class PredictionResponse(BaseModel):
    college_id: int
    college_name: str
    course_name: str
    chance_percentage: float
    prediction_tier: str

class PredictionHistoryResponse(BaseModel):
    id: int
    college_id: int
    college_name: str
    course_name: str
    chance_percentage: float
    prediction_tier: str
    created_at: datetime

    class Config:
        from_attributes = True

