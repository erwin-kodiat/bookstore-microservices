from datetime import datetime, timezone
from sqlalchemy.orm import Session
from . import models, schemas

VALID_STATUSES = {"pending", "paid", "shipped", "cancelled"}


def create_order(db: Session, payload: schemas.OrderCreate) -> models.Order:
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    order = models.Order(
        user_id=payload.user_id,
        user_name=payload.user_name,
        user_email=payload.user_email,
        total_price=payload.total_price,
        shipping_name=payload.shipping_name,
        shipping_address=payload.shipping_address,
        status="pending",
        created_at=now,
    )
    db.add(order)
    db.flush()  # get the ID without committing

    for item in payload.items:
        db.add(models.OrderItem(
            order_id=order.id,
            book_id=item.book_id,
            title=item.title,
            author=item.author,
            cover_url=item.cover_url,
            quantity=item.quantity,
            unit_price=item.unit_price,
        ))

    db.commit()
    db.refresh(order)
    return order


def get_orders_for_user(db: Session, user_id: int) -> list[models.Order]:
    return (
        db.query(models.Order)
        .filter(models.Order.user_id == user_id)
        .order_by(models.Order.created_at.desc())
        .all()
    )


def get_all_orders(db: Session) -> list[models.Order]:
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()


def get_order_with_items(db: Session, order_id: int):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        return None
    return order


def update_status(db: Session, order_id: int, status: str) -> models.Order | None:
    if status not in VALID_STATUSES:
        return None
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        return None
    order.status = status
    db.commit()
    db.refresh(order)
    return order


def get_stats(db: Session) -> dict:
    from sqlalchemy import func
    order_count = db.query(models.Order).count()
    revenue = (
        db.query(func.sum(models.Order.total_price))
        .filter(models.Order.status != "cancelled")
        .scalar()
        or 0.0
    )
    return {"order_count": order_count, "revenue": float(revenue)}
