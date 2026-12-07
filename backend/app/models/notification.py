from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Enum, Boolean
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from app.db.base import Base

class DeliveryStatusEnum(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    
    # Optional references to the entity causing the notification
    reference_type = Column(String) # e.g., "drive", "notice", "application"
    reference_id = Column(Integer)
    
    delivery_status = Column(Enum(DeliveryStatusEnum), default=DeliveryStatusEnum.PENDING)
    is_read = Column(Boolean, default=False)
    
    # Retry and auditing
    delivery_attempts = Column(Integer, default=0)
    failure_reason = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    sent_at = Column(DateTime, nullable=True)

    user = relationship("User")
