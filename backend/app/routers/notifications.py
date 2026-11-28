from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.security import verify_organizer_token
from app.db.database import get_db
from app.db.models import DevicePushToken, OrganizerUser
from app.services.push_service import send_ticket_sold_push

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


class DeviceTokenRegisterRequest(BaseModel):
    token: str = Field(..., min_length=10, max_length=512)
    platform: str = Field(default="ios", pattern="^(ios|android|web)$")
    app_name: str = Field(default="digitalgarage", max_length=80)
    organizer_id: Optional[int] = None


def _resolve_optional_organizer_id(
    authorization: Optional[str],
    explicit_organizer_id: Optional[int],
    db: Session,
) -> Optional[int]:
    if authorization and authorization.lower().startswith("bearer "):
        raw = authorization.split(" ", 1)[1].strip()
        email = verify_organizer_token(raw)
        if email:
            org = db.query(OrganizerUser).filter(OrganizerUser.email == email).first()
            if org:
                return org.id
    return explicit_organizer_id


@router.post("/devices")
def register_device_token(
    req: DeviceTokenRegisterRequest,
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    """Registers or reactivates an FCM device token for the Digital Garage mobile app."""
    clean_token = req.token.strip()
    if not clean_token:
        raise HTTPException(status_code=400, detail="Device token is required")

    resolved_organizer_id = _resolve_optional_organizer_id(
        authorization, req.organizer_id, db
    )

    existing = (
        db.query(DevicePushToken)
        .filter(DevicePushToken.token == clean_token)
        .first()
    )
    if existing:
        existing.platform = req.platform
        existing.app_name = req.app_name
        existing.is_active = True
        if resolved_organizer_id is not None:
            existing.organizer_id = resolved_organizer_id
        db.commit()
        db.refresh(existing)
        return {
            "status": "updated",
            "id": existing.id,
            "platform": existing.platform,
            "organizer_id": existing.organizer_id,
        }

    record = DevicePushToken(
        token=clean_token,
        platform=req.platform,
        app_name=req.app_name,
        organizer_id=resolved_organizer_id,
        is_active=True,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {
        "status": "registered",
        "id": record.id,
        "platform": record.platform,
        "organizer_id": record.organizer_id,
    }


@router.delete("/devices/{token}")
def unregister_device_token(token: str, db: Session = Depends(get_db)):
    """Deactivates an FCM device token (e.g. on mobile app sign-out)."""
    existing = (
        db.query(DevicePushToken)
        .filter(DevicePushToken.token == token.strip())
        .first()
    )
    if not existing:
        return {"status": "not_found"}

    existing.is_active = False
    db.commit()
    return {"status": "unregistered"}


@router.post("/test")
def send_test_push_notification(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    """Sends a sample ticket_sold push notification to verify FCM + APNs configuration."""
    organizer_id = _resolve_optional_organizer_id(authorization, None, db)
    sample_order = {
        "order_code": "DG-TEST-001",
        "event_id": 0,
        "event_title": "Digital Garage Test Event",
        "tier_name": "Expositor VIP",
        "buyer_name": "GearHead Teste",
        "total_amount_brl": 99.90,
        "currency": "BRL",
        "payment_method": "pix",
        "payment_status": "paid",
    }
    result = send_ticket_sold_push(sample_order, db=db, organizer_id=organizer_id)
    return {"status": "ok", "push_result": result}
