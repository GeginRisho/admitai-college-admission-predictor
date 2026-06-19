# backend/app/models.py
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Index, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    role_name = Column(String(50), unique=True, nullable=False)

    # Relationships
    users = relationship("User", back_populates="role")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="RESTRICT"), nullable=False)
    status = Column(String(50), nullable=False, default="ACTIVE")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    role = relationship("Role", back_populates="users")
    sessions = relationship("UserSession", back_populates="user", cascade="all, delete-orphan")
    password_resets = relationship("PasswordReset", back_populates="user", cascade="all, delete-orphan")
    academic_profile = relationship("AcademicProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")

class UserSession(Base):
    __tablename__ = "user_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    access_token = Column(Text, nullable=False, index=True)
    refresh_token = Column(Text, nullable=False, index=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)

    # Relationships
    user = relationship("User", back_populates="sessions")

class PasswordReset(Base):
    __tablename__ = "password_resets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    reset_token = Column(String(255), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)

    # Relationships
    user = relationship("User", back_populates="password_resets")

class College(Base):
    __tablename__ = "colleges"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    location = Column(String(255), nullable=False)
    state = Column(String(100), nullable=False, default="Tamil Nadu")
    district = Column(String(100), nullable=False)
    fees = Column(Integer, nullable=False)
    cutoff = Column(Float, nullable=False)
    placement_percentage = Column(Float, nullable=False)
    available_courses = Column(Text, nullable=False)  # Store courses as comma-separated values
    accreditation = Column(String(100), nullable=False)
    college_type = Column(String(100), nullable=False)

    # Cutoffs per community category (TNEA style)
    cutoff_oc = Column(Float, nullable=True)
    cutoff_bc = Column(Float, nullable=True)
    cutoff_bcm = Column(Float, nullable=True)
    cutoff_mbc = Column(Float, nullable=True)
    cutoff_sc = Column(Float, nullable=True)
    cutoff_sca = Column(Float, nullable=True)
    cutoff_st = Column(Float, nullable=True)

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    eligibility = Column(String(255), nullable=False)
    fees = Column(Integer, nullable=False)
    duration = Column(Integer, nullable=False)  # in years
    department = Column(String(255), nullable=False)

class AcademicProfile(Base):
    __tablename__ = "academic_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    tenth_percentage = Column(Float, nullable=True)
    twelfth_percentage = Column(Float, nullable=True)
    maths_marks = Column(Integer, nullable=True)
    physics_marks = Column(Integer, nullable=True)
    chemistry_marks = Column(Integer, nullable=True)
    cutoff = Column(Float, nullable=True)
    entrance_exam_score = Column(Float, nullable=True)
    category = Column(String(50), nullable=True, default="BC")
    course_preference = Column(String(255), nullable=True)
    location_preference = Column(String(255), nullable=True)
    budget = Column(Integer, nullable=True)
    marksheet_path = Column(String(500), nullable=True)
    verification_status = Column(String(50), nullable=True, default="Awaiting")

    # Relationships
    user = relationship("User", back_populates="academic_profile")

class PredictionHistory(Base):
    __tablename__ = "prediction_histories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    college_id = Column(Integer, ForeignKey("colleges.id", ondelete="CASCADE"), nullable=False)
    course_name = Column(String(255), nullable=False)
    chance_percentage = Column(Float, nullable=False)
    prediction_tier = Column(String(50), nullable=False)  # Safe, Target, Reach
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User")
    college = relationship("College")

