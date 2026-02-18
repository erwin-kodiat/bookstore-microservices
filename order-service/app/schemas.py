from pydantic import BaseModel
from typing import Optional


class OrderItemCreate(BaseModel):
    book_id: int
    title: str
    author: str
    cover_url: str = ""
    quantity: int
    unit_price: float


class OrderCreate(BaseModel):
    user_id: int
    user_name: str
    user_email: str
    total_price: float
    shipping_name: str
    shipping_address: str
    items: list[OrderItemCreate]


class OrderItemOut(BaseModel):
    id: int
    book_id: int
    title: str
    author: str
    cover_url: str
    quantity: int
    unit_price: float

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    user_id: int
    user_name: str
    user_email: str
    total_price: float
    status: str
    shipping_name: str
    shipping_address: str
    created_at: str

    model_config = {"from_attributes": True}


class OrderWithItems(BaseModel):
    order: OrderOut
    items: list[OrderItemOut]


class OrderStatusUpdate(BaseModel):
    status: str


class OrderStats(BaseModel):
    order_count: int
    revenue: float
