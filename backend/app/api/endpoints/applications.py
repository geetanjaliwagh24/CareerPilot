from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from app.db.session import get_db
from app.models.application import Application, ApplicationStatusEnum
from app.models.application_history import ApplicationStatusHistory
from app.models.drive import PlacementDrive
from app.schemas.application import ApplicationCreate, ApplicationResponse, ApplicationStatusUpdate
from app.api.deps import get_current_active_user, get_current_tnp_user
from app.models.user import User, RoleEnum
from app.services import notification_service

router = APIRouter()


class ApplicationStatusHistoryResponse(BaseModel):
    id: int
    old_status: Optional[ApplicationStatusEnum]
    new_status: ApplicationStatusEnum
    reason: Optional[str]
    changed_at: str

    class Config:
        from_attributes = True


@router.post("/", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def apply_to_drive(
    app_in: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    if current_user.role != RoleEnum.STUDENT:
        raise HTTPException(status_code=403, detail="Only students can apply to drives")

    if not current_user.student_profile:
        raise HTTPException(status_code=400, detail="Student profile not found")

    # Verify drive exists and is published
    drive = db.query(PlacementDrive).filter(PlacementDrive.id == app_in.drive_id).first()
    if not drive or drive.status.value != "published":
        raise HTTPException(status_code=404, detail="Drive not found or not open for applications")

    # Prevent duplicate applications
    existing = db.query(Application).filter(
        Application.student_id == current_user.student_profile.id,
        Application.drive_id == app_in.drive_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this drive")

    # Create application
    db_app = Application(
        student_id=current_user.student_profile.id,
        drive_id=app_in.drive_id,
        status=ApplicationStatusEnum.APPLIED,
    )
    db.add(db_app)
    db.flush()

    # Record initial history entry
    history_entry = ApplicationStatusHistory(
        application_id=db_app.id,
        old_status=None,
        new_status=ApplicationStatusEnum.APPLIED,
        changed_by_user_id=current_user.id,
    )
    db.add(history_entry)
    db.commit()
    db.refresh(db_app)

    # Notify student of successful application
    notification_service.create_and_deliver(
        db,
        user_id=current_user.id,
        title="Application Submitted",
        message=f"Your application for {drive.job_title} has been received.",
        reference_type="application",
        reference_id=db_app.id,
    )

    return db_app


@router.get("/me", response_model=List[ApplicationResponse])
def get_my_applications(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    if current_user.role != RoleEnum.STUDENT:
        raise HTTPException(status_code=403, detail="Not a student account")
    if not current_user.student_profile:
        return []

    return (
        db.query(Application)
        .filter(Application.student_id == current_user.student_profile.id)
        .order_by(Application.applied_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{application_id}/history", response_model=List[ApplicationStatusHistoryResponse])
def get_application_history(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Returns full status change history for an application."""
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    # Students can only see their own application history
    if current_user.role == RoleEnum.STUDENT:
        if not current_user.student_profile or app.student_id != current_user.student_profile.id:
            raise HTTPException(status_code=403, detail="Access denied")

    history = (
        db.query(ApplicationStatusHistory)
        .filter(ApplicationStatusHistory.application_id == application_id)
        .order_by(ApplicationStatusHistory.changed_at.asc())
        .all()
    )
    return [
        {
            "id": h.id,
            "old_status": h.old_status,
            "new_status": h.new_status,
            "reason": h.reason,
            "changed_at": h.changed_at.isoformat(),
        }
        for h in history
    ]


@router.patch("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    status_update: ApplicationStatusUpdate,
    reason: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_tnp_user),
):
    db_app = db.query(Application).filter(Application.id == application_id).first()
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")

    old_status = db_app.status
    db_app.status = status_update.status

    # Append history record
    history_entry = ApplicationStatusHistory(
        application_id=db_app.id,
        old_status=old_status,
        new_status=status_update.status,
        changed_by_user_id=current_user.id,
        reason=reason,
    )
    db.add(history_entry)
    db.commit()
    db.refresh(db_app)

    # Notify the student of their new status
    status_messages = {
        ApplicationStatusEnum.UNDER_REVIEW: "Your application is now under review.",
        ApplicationStatusEnum.ASSESSMENT_SCHEDULED: "An assessment has been scheduled for you.",
        ApplicationStatusEnum.INTERVIEW_SCHEDULED: "Congratulations! An interview has been scheduled.",
        ApplicationStatusEnum.SELECTED: "Congratulations! You have been selected.",
        ApplicationStatusEnum.REJECTED: "Your application has not been shortlisted at this time.",
        ApplicationStatusEnum.WITHDRAWN: "Your application has been withdrawn.",
    }

    # Resolve the student's user_id via the StudentProfile -> User relationship
    student_user = db_app.student.user if db_app.student else None
    if student_user:
        notification_service.create_and_deliver(
            db,
            user_id=student_user.id,
            title="Application Status Updated",
            message=status_messages.get(status_update.status, f"Your application status changed to {status_update.status.value}."),
            reference_type="application",
            reference_id=db_app.id,
        )

    return db_app
