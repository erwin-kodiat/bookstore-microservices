import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db
from .. import book_client

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/orders", status_code=status.HTTP_201_CREATED)
async def create_order(payload: schemas.OrderCreate, db: Session = Depends(get_db)):
    # Step 1: Decrement stock atomically via Book Service
    stock_items = [
        {"book_id": item.book_id, "quantity": item.quantity, "title": item.title}
        for item in payload.items
    ]
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                f"{__import__('os').getenv('BOOK_SERVICE_URL', 'http://book-service:8002')}/books/decrement-stock",
                json={"items": stock_items},
            )
            if resp.status_code == 409:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=resp.json().get("error", "Insufficient stock"),
                )
            resp.raise_for_status()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Book service unavailable: {str(e)}")

    # Step 2: Create order in DB
    try:
        order = crud.create_order(db, payload)
    except Exception as e:
        # Compensate: restore stock
        restore_items = [{"book_id": item.book_id, "quantity": item.quantity} for item in payload.items]
        await book_client.restore_stock(restore_items)
        raise HTTPException(status_code=500, detail=f"Failed to create order: {str(e)}")

    return {"order_id": order.id}


@router.get("/orders/stats", response_model=schemas.OrderStats)
def get_stats(db: Session = Depends(get_db)):
    return crud.get_stats(db)


@router.get("/orders/user/{user_id}", response_model=list[schemas.OrderOut])
def get_orders_for_user(user_id: int, db: Session = Depends(get_db)):
    return crud.get_orders_for_user(db, user_id)


@router.get("/orders", response_model=list[schemas.OrderOut])
def get_all_orders(db: Session = Depends(get_db)):
    return crud.get_all_orders(db)


@router.get("/orders/{order_id}", response_model=schemas.OrderWithItems)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = crud.get_order_with_items(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"order": order, "items": order.items}


@router.patch("/orders/{order_id}/status", response_model=schemas.OrderOut)
def update_status(order_id: int, payload: schemas.OrderStatusUpdate, db: Session = Depends(get_db)):
    if payload.status not in {"pending", "paid", "shipped", "cancelled"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    order = crud.update_status(db, order_id, payload.status)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order
