from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config.settings import FLUTTER_EVENT_CODES
from app.db.database import get_db
from app.db.models import Event, ExhibitorInvite, TicketOrder, TicketTier

router = APIRouter(prefix="/api", tags=["Mobile / Flutter"])


def _allowed_static_codes() -> set[str]:
    return {
        code.strip().lower()
        for code in (FLUTTER_EVENT_CODES or "").split(",")
        if code.strip()
    }


def _find_event_by_code(db: Session, event_code: Optional[str]) -> Optional[Event]:
    if not event_code:
        return None
    code = event_code.strip().lower()
    if not code:
        return None

    event = db.query(Event).filter(func.lower(Event.slug) == code).first()
    if event:
        return event

    if code.isdigit():
        return db.query(Event).filter(Event.id == int(code)).first()

    return None


@router.get("/authenticate")
def authenticate_flutter_app(
    event_code: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Authenticates the digitalgarage_flutter app using an event code (slug, ID, or configured code)."""
    code = (event_code or "").strip().lower()
    if not code:
        return {"authenticated": False, "detail": "event_code is required"}

    event = _find_event_by_code(db, code)
    if event:
        return {
            "authenticated": True,
            "event_code": code,
            "event": {
                "id": event.id,
                "slug": event.slug,
                "title": event.title,
            },
        }

    if code in _allowed_static_codes():
        return {"authenticated": True, "event_code": code}

    return {"authenticated": False}


@router.get("/ingressos")
def list_flutter_tickets(
    event_code: Optional[str] = Query(default=None),
    event_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Returns paid/valid tickets in the exact schema expected by digitalgarage_flutter's Ticket.fromJson."""
    target_event_id = event_id
    if target_event_id is None and event_code:
        matched_event = _find_event_by_code(db, event_code)
        if matched_event:
            target_event_id = matched_event.id

    query = db.query(TicketOrder).filter(TicketOrder.payment_status == "paid")
    if target_event_id is not None:
        query = query.filter(TicketOrder.event_id == target_event_id)

    orders = query.order_by(TicketOrder.id.desc()).all()

    events_by_id = {ev.id: ev for ev in db.query(Event).all()}
    tiers_by_id = {tier.id: tier for tier in db.query(TicketTier).all()}

    tickets = []
    for order in orders:
        ev = events_by_id.get(order.event_id)
        tier = tiers_by_id.get(order.ticket_tier_id)
        tickets.append(
            {
                "id": order.id,
                "event_name": ev.title if ev else "",
                "customer_name": order.buyer_name,
                "email": order.buyer_email,
                "order_id": order.order_code,
                "amount": f"{order.total_amount_brl:.2f}",
                "ticket_name": tier.name if tier else "Ingresso Digital",
                "location": ev.location if ev else "",
                "address": (ev.address or ev.city or "") if ev else "",
                "order_date": (
                    order.created_at.strftime("%Y-%m-%d %H:%M:%S")
                    if order.created_at
                    else ""
                ),
                "customer_id": order.cpf_cnpj or order.buyer_phone or str(order.id),
                "checked_in": order.checked_in,
                "license_plate": order.license_plate or "",
            }
        )

    return tickets


@router.get("/digital-expo")
def list_digital_expo_cars(
    event_code: Optional[str] = Query(default=None),
    event_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Returns exhibitor vehicles for digitalgarage_flutter's CarExpoTab."""
    target_event_id = event_id
    if target_event_id is None and event_code:
        matched_event = _find_event_by_code(db, event_code)
        if matched_event:
            target_event_id = matched_event.id

    tiers_by_id = {tier.id: tier for tier in db.query(TicketTier).all()}

    orders_query = db.query(TicketOrder).filter(TicketOrder.payment_status == "paid")
    if target_event_id is not None:
        orders_query = orders_query.filter(TicketOrder.event_id == target_event_id)
    orders = orders_query.order_by(TicketOrder.id.desc()).all()

    invites_query = db.query(ExhibitorInvite)
    if target_event_id is not None:
        invites_query = invites_query.filter(ExhibitorInvite.event_id == target_event_id)
    invites = invites_query.order_by(ExhibitorInvite.id.desc()).all()
    invites_by_order = {inv.order_code: inv for inv in invites}

    projects: List[dict] = []
    seen_order_codes: set[str] = set()

    for order in orders:
        has_car = bool((order.car_make or "").strip() or (order.car_model or "").strip())
        if not has_car:
            continue
        seen_order_codes.add(order.order_code)
        tier = tiers_by_id.get(order.ticket_tier_id)
        invite = invites_by_order.get(order.order_code)
        projects.append(
            {
                "marca": order.car_make or "",
                "modelo": order.car_model or "",
                "ano": order.car_year or "",
                "image_project_webp": "",
                "image_project": invite.cover_url if invite and invite.cover_url else "",
                "arroba_projeto": order.buyer_name or "",
                "nome_projeto": f"{order.car_make or ''} {order.car_model or ''}".strip(),
                "rarity": tier.badge if tier else "uncommon",
            }
        )

    for invite in invites:
        if invite.order_code in seen_order_codes:
            continue
        projects.append(
            {
                "marca": invite.car_make or "",
                "modelo": invite.car_model or "",
                "ano": invite.car_year or "",
                "image_project_webp": "",
                "image_project": invite.cover_url or "",
                "arroba_projeto": invite.owner_name or "",
                "nome_projeto": invite.vehicle_title or "",
                "rarity": "legendary",
            }
        )

    return {"projects": projects}


@router.get("/event/data")
def get_flutter_event_data(
    event_code: Optional[str] = Query(default=None),
    event_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Returns event and edition metadata in the format expected by digitalgarage_flutter's EventModel."""
    events = db.query(Event).order_by(Event.id.desc()).all()
    if not events:
        return {"event": None}

    selected_event = None
    if event_id is not None:
        selected_event = next((ev for ev in events if ev.id == event_id), None)
    elif event_code:
        selected_event = _find_event_by_code(db, event_code)

    if selected_event is None:
        selected_event = next((ev for ev in events if ev.status == "active"), events[0])

    editions = [
        {
            "id": ev.id,
            "event_edition_name": ev.subtitle or ev.title,
            "description": ev.description or "",
            "data_do_evento": ev.date,
            "local": ev.location,
            "address": ev.address or ev.city or "",
        }
        for ev in events
    ]

    return {
        "event": {
            "id": selected_event.id,
            "event_name": selected_event.title,
            "selected_edition_id": selected_event.id,
            "editions": editions,
        }
    }
