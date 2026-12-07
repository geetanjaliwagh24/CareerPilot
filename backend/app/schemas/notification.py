from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.notification import DeliveryStatusEnum

class NotificationBase(BaseModel):
    title: str
    message: str
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None

class NotificationCreate(NotificationBase):
    user_id: int

class NotificationResponse(NotificationBase):
    id: int
    user_id: int
    delivery_status: DeliveryStatusEnum
    is_read: bool
    created_at: datetime
    sent_at: Optional[datetime] = None

    class Config:
        from_attributes = True
