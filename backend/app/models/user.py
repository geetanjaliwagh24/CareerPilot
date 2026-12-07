from sqlalchemy import Column, Integer, String, Boolean, Enum, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from app.db.base import Base

class RoleEnum(str, enum.Enum):
    STUDENT = "student"
    TNP = "tnp"
    ADMIN = "admin"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(RoleEnum), default=RoleEnum.STUDENT, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    student_profile = relationship("StudentProfile", back_populates="user", uselist=False)

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    full_name = Column(String, nullable=False)
    roll_number = Column(String, unique=True, index=True)
    department = Column(String)
    academic_year = Column(String)
    cgpa = Column(Float, default=0.0)
    active_backlogs = Column(Integer, default=0)
    skills = Column(String) # Comma separated or JSON
    resume_url = Column(String)

    user = relationship("User", back_populates="student_profile")
