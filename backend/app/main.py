# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from fastapi.staticfiles import StaticFiles
import os

from .database import engine, Base, SessionLocal
from .models import Role, User, College, Course
from .auth import router as auth_router
from .admin import router as admin_router
from .colleges import router as colleges_router
from .courses import router as courses_router
from .student import router as student_router
from .recommendation import router as recommendation_router
from .predictions import router as predictions_router
from .reports import router as reports_router
from .analytics import router as analytics_router
from .jwt import get_password_hash

# Initialize database schema tables (creates them if they do not exist)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AdmitAI Auth Service",
    description="Authentication & Authorization backend for AI College Admission Predictor Platform",
    version="1.0.0"
)

# Mount static folder for uploaded marksheets
static_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
os.makedirs(static_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# CORS configuration to allow local Next.js client requests
cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
allowed_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Auth Endpoint Router
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(colleges_router)
app.include_router(courses_router)
app.include_router(student_router)
app.include_router(recommendation_router)
app.include_router(predictions_router)
app.include_router(reports_router)
app.include_router(analytics_router)


def seed_database():
    """Ensure database has basic roles, standard mock users, colleges, and courses pre-populated."""
    db: Session = SessionLocal()
    try:
        # 1. Seed Roles
        roles_to_seed = ["STUDENT", "ADMIN", "SUPER_ADMIN"]
        db_roles = {}
        for r_name in roles_to_seed:
            role = db.query(Role).filter(Role.role_name == r_name).first()
            if not role:
                role = Role(role_name=r_name)
                db.add(role)
                db.commit()
                db.refresh(role)
            db_roles[r_name] = role
            
        # 2. Seed Default Demo Users
        # Bcrypt Hash of 'password123': $2b$10$8BVlxWDGitzAMhGiNA6SEuay/zCyHTO5FPfK9rLzxPrWYfb/66x3a
        default_users = [
            {
                "name": "Alex Chen",
                "email": "alex.chen@example.com",
                "password": "password123",
                "role": "STUDENT"
            },
            {
                "name": "Dr. Aris Kumar",
                "email": "aris.k@tce.edu",
                "password": "password123",
                "role": "ADMIN"
            },
            {
                "name": "Sarah Jenkins",
                "email": "sarah.j@admitai.com",
                "password": "password123",
                "role": "SUPER_ADMIN"
            }
        ]
        
        for user_data in default_users:
            user = db.query(User).filter(User.email == user_data["email"]).first()
            if not user:
                role = db_roles[user_data["role"]]
                new_user = User(
                    name=user_data["name"],
                    email=user_data["email"],
                    password_hash=get_password_hash(user_data["password"]),
                    role_id=role.id,
                    status="ACTIVE"
                )
                db.add(new_user)
                db.commit()
                print(f"[SEED] Prepopulated demo account: {user_data['email']} ({user_data['role']})")

        # 3. Seed Courses if not present
        if db.query(Course).count() == 0:
            default_courses = [
                Course(name="Computer Science & Engineering (CSE)", department="Computer Science", fees=85000, duration=4, eligibility="HSC Pass with PCM >= 50%"),
                Course(name="Information Technology (IT)", department="Information Technology", fees=85000, duration=4, eligibility="HSC Pass with PCM >= 50%"),
                Course(name="Electronics & Communication Engineering (ECE)", department="Electronics & Communication", fees=75000, duration=4, eligibility="HSC Pass with PCM >= 50%"),
                Course(name="Electrical & Electronics Engineering (EEE)", department="Electrical & Electronics", fees=70000, duration=4, eligibility="HSC Pass with PCM >= 50%"),
                Course(name="Mechanical Engineering (MECH)", department="Mechanical Engineering", fees=65000, duration=4, eligibility="HSC Pass with PCM >= 50%"),
                Course(name="Civil Engineering (CIVIL)", department="Civil Engineering", fees=60000, duration=4, eligibility="HSC Pass with PCM >= 50%")
            ]
            db.add_all(default_courses)
            db.commit()
            print("[SEED] Prepopulated engineering courses.")

        # 4. Seed Colleges if not present
        if db.query(College).count() == 0:
            default_colleges = [
                College(
                    name="PSG College of Technology", location="Coimbatore", district="Coimbatore", fees=85000, cutoff=194.0, placement_percentage=94.0,
                    available_courses="Computer Science & Engineering (CSE), Information Technology (IT), Electronics & Communication Engineering (ECE), Electrical & Electronics Engineering (EEE), Mechanical Engineering (MECH), Civil Engineering (CIVIL)",
                    accreditation="NAAC A++ / NBA", college_type="Government Aided",
                    cutoff_oc=196.5, cutoff_bc=194.0, cutoff_bcm=192.5, cutoff_mbc=193.0, cutoff_sc=180.0, cutoff_sca=175.0, cutoff_st=168.0
                ),
                College(
                    name="SSN College of Engineering", location="Chennai", district="Kanchipuram", fees=150000, cutoff=193.0, placement_percentage=95.0,
                    available_courses="Computer Science & Engineering (CSE), Information Technology (IT), Electronics & Communication Engineering (ECE), Electrical & Electronics Engineering (EEE)",
                    accreditation="NAAC A+ / NBA", college_type="Self-Financing",
                    cutoff_oc=195.5, cutoff_bc=193.0, cutoff_bcm=191.0, cutoff_mbc=192.0, cutoff_sc=179.0, cutoff_sca=172.0, cutoff_st=165.0
                ),
                College(
                    name="Thiagarajar College of Engineering", location="Madurai", district="Madurai", fees=75000, cutoff=192.0, placement_percentage=91.0,
                    available_courses="Computer Science & Engineering (CSE), Electronics & Communication Engineering (ECE), Electrical & Electronics Engineering (EEE), Mechanical Engineering (MECH), Civil Engineering (CIVIL)",
                    accreditation="NAAC A++", college_type="Government Aided",
                    cutoff_oc=194.5, cutoff_bc=192.0, cutoff_bcm=190.5, cutoff_mbc=191.0, cutoff_sc=178.0, cutoff_sca=170.0, cutoff_st=164.0
                ),
                College(
                    name="Coimbatore Institute of Technology", location="Coimbatore", district="Coimbatore", fees=65000, cutoff=190.0, placement_percentage=88.0,
                    available_courses="Computer Science & Engineering (CSE), Information Technology (IT), Electronics & Communication Engineering (ECE), Electrical & Electronics Engineering (EEE), Mechanical Engineering (MECH)",
                    accreditation="NAAC A", college_type="Government Aided",
                    cutoff_oc=192.5, cutoff_bc=190.0, cutoff_bcm=188.5, cutoff_mbc=189.0, cutoff_sc=175.0, cutoff_sca=168.0, cutoff_st=160.0
                ),
                College(
                    name="Anna University (MIT Campus)", location="Chennai", district="Chennai", fees=50000, cutoff=195.0, placement_percentage=97.0,
                    available_courses="Computer Science & Engineering (CSE), Information Technology (IT), Electronics & Communication Engineering (ECE)",
                    accreditation="NAAC A++", college_type="Government",
                    cutoff_oc=198.0, cutoff_bc=195.5, cutoff_bcm=194.0, cutoff_mbc=195.0, cutoff_sc=182.0, cutoff_sca=178.0, cutoff_st=170.0
                )
            ]
            db.add_all(default_colleges)
            db.commit()
            print("[SEED] Prepopulated colleges directory.")
    except Exception as e:
        print(f"[SEED] Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

@app.on_event("startup")
def on_startup():
    seed_database()

@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "service": "AdmitAI Auth API Service",
        "docs": "/docs"
    }
