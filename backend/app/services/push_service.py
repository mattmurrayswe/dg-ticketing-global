from __future__ import annotations

import json
import os
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.config.settings import (
    FCM_TICKET_SALES_TOPIC,
    FIREBASE_CREDENTIALS_JSON,
    FIREBASE_CREDENTIALS_PATH,
)
from app.db.models import DevicePushToken

try:
    import firebase_admin
    from firebase_admin import credentials, messaging
except ImportError:  # pragma: no cover
    firebase_admin = None
    credentials = None
    messaging = None

_firebase_app = None


def _get_firebase_app():
    """Lazily initializes and caches the Firebase Admin app if credentials are configured."""
    global _firebase_app
    if _firebase_app is not None:
        return _firebase_app
    if firebase_admin is None:
        print("[Push] firebase-admin is not installed; skipping push notification.")
        return None
    if firebase_admin._apps:
        _firebase_app = firebase_admin.get_app()
        return _firebase_app

    cred = None
    if FIREBASE_CREDENTIALS_JSON:
        try:
            cred = credentials.Certificate(json.loads(FIREBASE_CREDENTIALS_JSON))
        except Exception as exc:
            print(f"[Push] Invalid FIREBASE_CREDENTIALS_JSON: {exc}")
            return None
    elif FIREBASE_CREDENTIALS_PATH and os.path.exists(FIREBASE_CREDENTIALS_PATH):
        try:
            cred = credentials.Certificate(FIREBASE_CREDENTIALS_PATH)
        except Exception as exc:
            print(f"[Push] Failed to load FIREBASE_CREDENTIALS_PATH: {exc}")
            return None
    else:
        return None

    _firebase_app = firebase_admin.initialize_app(cred)
    return _firebase_app


def _format_amount_label(order_data: Dict[str, Any]) -> str:
    currency = str(order_data.get("currency") or "BRL").upper()
    amount = float(order_data.get("total_amount_brl") or 0.0)
    if amount <= 0:
        return "Grátis"
    if currency == "USD":
        return f"US${amount / 5.0:,.2f}"
    if currency == "EUR":
        return f"€{amount / 5.5:,.2f}"
    return f"R${amount:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def _build_fcm_configs(title: str, body: str) -> tuple[Any, Any, Any]:
    notification = messaging.Notification(title=title, body=body)
    apns = messaging.APNSConfig(
        headers={"apns-priority": "10"},
        payload=messaging.APNSPayload(
            aps=messaging.Aps(
                sound="default",
                badge=1,
            )
        ),
    )
    android = messaging.AndroidConfig(
        priority="high",
        notification=messaging.AndroidNotification(
            sound="default",
            channel_id="ticket_sales",
        ),
    )
    return notification, apns, android


def _collect_target_tokens(db: Optional[Session], organizer_id: Optional[int]) -> List[str]:
    if db is None:
        return []
    query = db.query(DevicePushToken).filter(DevicePushToken.is_active.is_(True))
    if organizer_id is not None:
        query = query.filter(
            (DevicePushToken.organizer_id == organizer_id)
            | (DevicePushToken.organizer_id.is_(None))
        )
    return [row.token for row in query.all() if row.token]


def _deactivate_invalid_tokens(db: Optional[Session], tokens: List[str], responses: List[Any]) -> None:
    if db is None or not tokens:
        return
    invalid_tokens: List[str] = []
    for token, resp in zip(tokens, responses):
        if resp.success:
            continue
        exc = resp.exception
        code = getattr(exc, "code", "") or ""
        if code in ("UNREGISTERED", "INVALID_ARGUMENT", "SENDER_ID_MISMATCH") or (
            exc is not None and "Requested entity was not found" in str(exc)
        ):
            invalid_tokens.append(token)
    if invalid_tokens:
        (
            db.query(DevicePushToken)
            .filter(DevicePushToken.token.in_(invalid_tokens))
            .update({"is_active": False}, synchronize_session=False)
        )
        db.commit()
        print(f"[Push] Deactivated {len(invalid_tokens)} stale/unregistered FCM token(s).")


def send_ticket_sold_push(
    order_data: Dict[str, Any],
    db: Optional[Session] = None,
    organizer_id: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Sends a mobile push notification via FCM (iOS APNs + Android) when a ticket is sold.
    Targets active registered device tokens in DB, falling back to FCM_TICKET_SALES_TOPIC
    if no individual device tokens are registered.
    """
    app = _get_firebase_app()
    if app is None:
        print(
            f"[Push Mock] Ticket sold {order_data.get('order_code')} — "
            "Firebase credentials not configured."
        )
        return {"sent": False, "reason": "firebase_not_configured"}

    event_title = str(order_data.get("event_title") or "Digital Garage")
    buyer_name = str(order_data.get("buyer_name") or "Cliente")
    tier_name = str(order_data.get("tier_name") or "Ingresso")
    amount_label = _format_amount_label(order_data)

    title = f"Novo Ingresso Vendido - {amount_label}"
    body = f"{amount_label} - {event_title} - {tier_name}"

    data_payload = {
        "type": "ticket_sold",
        "order_code": str(order_data.get("order_code") or ""),
        "event_id": str(order_data.get("event_id") or ""),
        "event_title": event_title,
        "tier_name": tier_name,
        "buyer_name": buyer_name,
        "amount_brl": str(order_data.get("total_amount_brl") or "0"),
        "currency": str(order_data.get("currency") or "BRL"),
        "payment_method": str(order_data.get("payment_method") or ""),
        "payment_status": str(order_data.get("payment_status") or "paid"),
    }

    notification, apns, android = _build_fcm_configs(title, body)
    tokens = _collect_target_tokens(db, organizer_id)

    if tokens:
        total_success = 0
        total_failure = 0
        # FCM send_each_for_multicast supports up to 500 tokens per batch
        for idx in range(0, len(tokens), 500):
            batch = tokens[idx : idx + 500]
            msg = messaging.MulticastMessage(
                tokens=batch,
                notification=notification,
                data=data_payload,
                apns=apns,
                android=android,
            )
            try:
                batch_resp = messaging.send_each_for_multicast(msg, app=app)
                total_success += batch_resp.success_count
                total_failure += batch_resp.failure_count
                _deactivate_invalid_tokens(db, batch, batch_resp.responses)
            except Exception as exc:
                print(f"[Push Error] Multicast send failed: {exc}")
                return {"sent": False, "reason": str(exc)}
        print(f"[Push] Sent ticket_sold multicast: {total_success} succeeded, {total_failure} failed.")
        return {"sent": total_success > 0, "success_count": total_success, "failure_count": total_failure}

    if FCM_TICKET_SALES_TOPIC:
        topic_msg = messaging.Message(
            topic=FCM_TICKET_SALES_TOPIC,
            notification=notification,
            data=data_payload,
            apns=apns,
            android=android,
        )
        try:
            message_id = messaging.send(topic_msg, app=app)
            print(f"[Push] Sent ticket_sold to topic '{FCM_TICKET_SALES_TOPIC}': {message_id}")
            return {"sent": True, "topic": FCM_TICKET_SALES_TOPIC, "message_id": message_id}
        except Exception as exc:
            print(f"[Push Error] Topic send failed: {exc}")
            return {"sent": False, "reason": str(exc)}

    return {"sent": False, "reason": "no_registered_devices_or_topic"}
