# backend/app/auth.py
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session

from .database import get_db
from .models import User, Role, UserSession, PasswordReset
from .schemas import (
    UserCreate, UserLogin, UserResponse, TokenResponse, 
    ForgotPasswordRequest, ResetPasswordRequest, MessageResponse, TokenRefreshRequest
)
from .jwt import (
    get_password_hash, verify_password, create_access_token, 
    create_refresh_token, decode_token
)
from .role_guard import get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

def make_user_response(user: User) -> UserResponse:
    """Helper to convert database User model to UserResponse schema."""
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role.role_name if user.role else "STUDENT",
        status=user.status,
        created_at=user.created_at
    )

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    """Register a new student account."""
    # Check duplicate email
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists."
        )
        
    # Get STUDENT role id
    student_role = db.query(Role).filter(Role.role_name == "STUDENT").first()
    if not student_role:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Default role 'STUDENT' not found in database."
        )
        
    # Hash password and insert
    hashed_pwd = get_password_hash(user_in.password)
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        password_hash=hashed_pwd,
        role_id=student_role.id,
        status="ACTIVE"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return make_user_response(new_user)

@router.post("/login", response_model=TokenResponse)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    """Authenticate credentials and establish user session."""
    user = db.query(User).filter(User.email == login_in.email).first()
    if not user or not verify_password(login_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
        
    if user.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is currently suspended. Please contact support."
        )
        
    # Generate tokens
    user_data = {"sub": user.email, "role": user.role.role_name if user.role else "STUDENT"}
    access_token = create_access_token(user_data)
    refresh_token = create_refresh_token(user_data)
    
    # Store session in database (expires in 7 days)
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    session = UserSession(
        user_id=user.id,
        access_token=access_token,
        refresh_token=refresh_token,
        expires_at=expires_at
    )
    db.add(session)
    db.commit()
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=make_user_response(user)
    )

@router.post("/logout", response_model=MessageResponse)
def logout(
    authorization: str = Header(None), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Invalidate current session by revoking tokens."""
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        # Delete corresponding session record
        db.query(UserSession).filter(UserSession.access_token == token).delete()
        db.commit()
        
    return MessageResponse(message="Successfully logged out.")

@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Generate password reset token for a user account."""
    user = db.query(User).filter(User.email == req.email).first()
    
    # Security note: Always return success message even if email is invalid 
    # to prevent account enumeration, but internally we only seed if user exists
    msg = "If your email is registered in our system, you will receive a password reset token."
    
    if user:
        # Generate token (valid for 1 hour)
        token = secrets.token_hex(20)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
        
        # Invalidate previous reset tokens for this user
        db.query(PasswordReset).filter(PasswordReset.user_id == user.id).delete()
        
        reset_entry = PasswordReset(
            user_id=user.id,
            reset_token=token,
            expires_at=expires_at
        )
        db.add(reset_entry)
        db.commit()
        
        # Log to server console so the developer/tester can see it during development
        print(f"\n==========================================")
        print(f"[SECURITY] PASSWORD RESET REQUESTED FOR: {user.email}")
        print(f"[SECURITY] TOKEN: {token}")
        print(f"[SECURITY] RESET URL: http://localhost:3000/reset-password?token={token}")
        print(f"==========================================\n")
        
        # For development convenience, we append token in detail (only for dev)
        return MessageResponse(
            message=msg,
            detail=token  # Send back token so frontend can grab it in local testing easily
        )
        
    return MessageResponse(message=msg)

@router.post("/reset-password", response_model=MessageResponse)
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Verify reset token and update user account password."""
    # Find active token
    reset_record = db.query(PasswordReset).filter(PasswordReset.reset_token == req.token).first()
    
    if not reset_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token."
        )
        
    # Check if expired
    # Ensure timezone aware comparison
    expires_at = reset_record.expires_at.replace(tzinfo=timezone.utc) if reset_record.expires_at.tzinfo is None else reset_record.expires_at
    if datetime.now(timezone.utc) > expires_at:
        db.delete(reset_record)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token has expired."
        )
        
    # Update password
    user = db.query(User).filter(User.id == reset_record.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Associated user account not found."
        )
        
    user.password_hash = get_password_hash(req.new_password)
    
    # Invalidate all resets and active sessions for this user (force re-login)
    db.query(PasswordReset).filter(PasswordReset.user_id == user.id).delete()
    db.query(UserSession).filter(UserSession.user_id == user.id).delete()
    
    db.commit()
    
    return MessageResponse(message="Password has been successfully updated.")

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(req: TokenRefreshRequest, db: Session = Depends(get_db)):
    """Validate refresh token and issue a fresh access token."""
    payload = decode_token(req.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token."
        )
        
    # Verify token exists in database session index
    session = db.query(UserSession).filter(UserSession.refresh_token == req.refresh_token).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session revoked or not found. Please log in again."
        )
        
    # Check if session expired in DB
    expires_at = session.expires_at.replace(tzinfo=timezone.utc) if session.expires_at.tzinfo is None else session.expires_at
    if datetime.now(timezone.utc) > expires_at:
        db.delete(session)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has expired. Please log in again."
        )
        
    user = db.query(User).filter(User.id == session.user_id).first()
    if not user or user.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive or not found."
        )
        
    # Generate new access token
    user_data = {"sub": user.email, "role": user.role.role_name if user.role else "STUDENT"}
    new_access_token = create_access_token(user_data)
    
    # Update active access token in DB session
    session.access_token = new_access_token
    db.commit()
    
    return TokenResponse(
        access_token=new_access_token,
        refresh_token=req.refresh_token,
        user=make_user_response(user)
    )

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Get active user profile payload details."""
    return make_user_response(current_user)
