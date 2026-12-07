"""
Notification service — centralizes creation and in-app delivery of notifications.
FCM push integration is stubbed here; when credentials are available, swap in
firebase-admin SDK calls inside _send_push_notification().
"""
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session

from app.models.notification import Notification, DeliveryStatusEnum


def create_and_deliver(
    db: Session,
    *,
    user_id: int,
    title: str,
    message: str,
    reference_type: Optional[str] = None,
    reference_id: Optional[int] = None,
) -> Notification:
    """
    Persist a notification and attempt in-app delivery.
    FCM push is tried if a device token exists but is non-blocking —
    failure is recorded and the notification remains accessible in-app.
    """
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        reference_type=reference_type,
        reference_id=reference_id,
        delivery_status=DeliveryStatusEnum.PENDING,
        delivery_attempts=0,
    )
    db.add(notif)
    db.flush()  # get the ID without committing

    try:
        _send_push_notification(db, notif)
        notif.delivery_status = DeliveryStatusEnum.SENT
        notif.sent_at = datetime.utcnow()
    except Exception as exc:
        notif.delivery_status = DeliveryStatusEnum.FAILED
        notif.failure_reason = str(exc)

    notif.delivery_attempts += 1
    db.commit()
    db.refresh(notif)
    return notif


def _send_push_notification(db: Session, notif: Notification) -> None:
    """
    Stub for FCM push.  Replace body with firebase-admin SDK when credentials
    are available:
        from firebase_admin import messaging
        token = _get_device_token(db, notif.user_id)
        if not token:
            return
        message = messaging.Message(
            notification=messaging.Notification(title=notif.title, body=notif.message),
            token=token,
        )
        messaging.send(message)
    """
    # Intentionally a no-op until FCM credentials are configured
    pass


def _get_device_token(db: Session, user_id: int) -> Optional[str]:
    """Retrieve the latest active FCM device token for a user."""
    # Will query DeviceToken table once that model is added
    return None
