from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.models.company import Company
from app.models.drive import PlacementDrive, DriveStatusEnum
from app.schemas.placement import CompanyCreate, CompanyResponse, DriveCreate, DriveResponse
from app.api.deps import get_current_active_user, get_current_tnp_user
from app.models.user import User, RoleEnum

router = APIRouter()

# --- Companies ---

@router.get("/companies", response_model=List[CompanyResponse])
def read_companies(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return db.query(Company).offset(skip).limit(limit).all()

@router.post("/companies", response_model=CompanyResponse)
def create_company(company: CompanyCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_tnp_user)):
    db_company = Company(**company.model_dump())
    db.add(db_company)
    db.commit()
    db.refresh(db_company)
    return db_company

# --- Drives ---

@router.get("/drives", response_model=List[DriveResponse])
def read_drives(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    query = db.query(PlacementDrive)
    # Students can only see published drives
    if current_user.role == RoleEnum.STUDENT:
        query = query.filter(PlacementDrive.status == DriveStatusEnum.PUBLISHED)
    return query.offset(skip).limit(limit).all()

@router.post("/drives", response_model=DriveResponse)
def create_drive(drive: DriveCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_tnp_user)):
    # Validate company exists
    company = db.query(Company).filter(Company.id == drive.company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    db_drive = PlacementDrive(**drive.model_dump())
    db.add(db_drive)
    db.commit()
    db.refresh(db_drive)
    return db_drive
