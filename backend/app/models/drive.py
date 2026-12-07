from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Enum, Float, Boolean
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from app.db.base import Base

class DriveStatusEnum(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    POSTPONED = "postponed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class PlacementDrive(Base):
    __tablename__ = "placement_drives"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    job_title = Column(String, nullable=False)
    job_description = Column(Text)
    employment_type = Column(String)  # Full-time, Internship, etc.
    work_location = Column(String)
    salary_package = Column(String)
    
    # Eligibility
    min_cgpa = Column(Float, default=0.0)
    max_backlogs = Column(Integer, default=0)
    eligible_departments = Column(String) # JSON or comma separated
    graduating_batch = Column(String)
    
    # Schedule
    application_start_date = Column(DateTime)
    application_end_date = Column(DateTime)
    drive_date = Column(DateTime)
    
    status = Column(Enum(DriveStatusEnum), default=DriveStatusEnum.DRAFT)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    company = relationship("Company", back_populates="drives")
    applications = relationship("Application", back_populates="drive")
