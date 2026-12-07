from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta

from app.core import security
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User, StudentProfile, RoleEnum
from app.schemas.user import UserCreate, Token

router = APIRouter()

@router.post("/register", response_model=Token)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system",
        )
    
    # Hash password
    hashed_password = security.get_password_hash(user_in.password)
    
    # Restrict TNP role assignment unless authenticated/authorized (simplified for demo)
    assigned_role = RoleEnum.STUDENT if user_in.role == "student" else RoleEnum.STUDENT
    
    # Create user
    db_user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        role=assigned_role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Create associated profile
    if assigned_role == RoleEnum.STUDENT:
        db_profile = StudentProfile(
            user_id=db_user.id,
            full_name=user_in.full_name,
            roll_number=user_in.roll_number
        )
        db.add(db_profile)
        db.commit()

    # Generate token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": db_user.email, "role": db_user.role.value}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=Token)
def login(db: Session = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.email, "role": user.role.value}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}
