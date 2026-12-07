from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.drive import DriveStatusEnum

class CompanyBase(BaseModel):
    name: str
    description: Optional[str] = None
    website: Optional[str] = None
    industry: Optional[str] = None

class CompanyCreate(CompanyBase):
    pass

class CompanyResponse(CompanyBase):
    id: int

    class Config:
        from_attributes = True

class DriveBase(BaseModel):
    job_title: str
    job_description: Optional[str] = None
    employment_type: Optional[str] = None
    work_location: Optional[str] = None
    salary_package: Optional[str] = None
    min_cgpa: Optional[float] = 0.0
    max_backlogs: Optional[int] = 0
    eligible_departments: Optional[str] = None
    graduating_batch: Optional[str] = None
    application_start_date: Optional[datetime] = None
    application_end_date: Optional[datetime] = None
    drive_date: Optional[datetime] = None
    status: DriveStatusEnum = DriveStatusEnum.DRAFT

class DriveCreate(DriveBase):
    company_id: int

class DriveResponse(DriveBase):
    id: int
    company_id: int
    created_at: datetime
    updated_at: datetime
    
    company: Optional[CompanyResponse] = None

    class Config:
        from_attributes = True

class NoticeBase(BaseModel):
    title: str
    content: str
    status: str = "draft"
    is_correction: bool = False

class NoticeCreate(NoticeBase):
    pass

class NoticeResponse(NoticeBase):
    id: int
    author_id: int
    published_at: Optional[datetime] = None
    created_at: datetime
    version: int

    class Config:
        from_attributes = True
