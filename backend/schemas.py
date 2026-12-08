from pydantic import BaseModel, EmailStr
from typing import Optional, Any
from datetime import datetime
from models import OrderStage, Priority


# ── Auth ──────────────────────────────────────────────────────────────────────

class ShopCreate(BaseModel):
    shop_name: str
    name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    shop_id: str
    shop_name: str
    user_name: str


class ShopBranchCreate(BaseModel):
    name: str
    phone: str | None = None
    address: str | None = None


class ShopBranchOut(BaseModel):
    id: str
    name: str
    phone: str | None = None
    address: str | None = None
    is_active: bool
    customer_count: int
    order_count: int


# ── Customer ──────────────────────────────────────────────────────────────────

class CustomerCreate(BaseModel):
    name: str
    phone: str
    measurements: Optional[dict] = {}
    notes: Optional[str] = ""

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    measurements: Optional[dict] = None
    notes: Optional[str] = None

class CustomerOut(BaseModel):
    id: str
    name: str
    phone: str
    measurements: dict
    notes: str
    total_orders: int
    total_spent: float
    created_at: datetime

    class Config:
        from_attributes = True


class CustomerCardOut(BaseModel):
    """Public, minimal view behind the DNA card QR — no phone or financials."""
    id: str
    name: str
    measurements: dict
    notes: str
    shop_name: str


# ── Order ─────────────────────────────────────────────────────────────────────

class OrderCreate(BaseModel):
    customer_id: str
    garment_type: str
    priority: Priority = Priority.normal
    advance: float = 0
    total: float
    due_date: datetime
    tailor_assigned: Optional[str] = None
    notes: Optional[str] = ""

class OrderStageUpdate(BaseModel):
    stage: OrderStage
    note: Optional[str] = ""

class OrderOut(BaseModel):
    id: str
    customer_id: str
    customer_name: str
    garment_type: str
    stage: OrderStage
    priority: Priority
    advance: float
    total: float
    due_date: datetime
    tailor_assigned: Optional[str]
    stage_history: list
    notes: str
    created_at: datetime

    class Config:
        from_attributes = True


class OrderTrackOut(OrderOut):
    """Public order-tracking view: adds the shop's identity so the customer
    sees which tailor they're tracking with and can call a real number."""
    shop_name: str
    shop_phone: Optional[str] = None


# ── Inventory ─────────────────────────────────────────────────────────────────

class FabricCreate(BaseModel):
    name: str
    fabric_type: str
    color: str
    supplier: str
    cost_per_yard: float
    stock_yards: float = 0
    low_stock_threshold: float = 10

class FabricOut(BaseModel):
    id: int
    name: str
    fabric_type: str
    color: str
    supplier: str
    cost_per_yard: float
    stock_yards: float
    low_stock_threshold: float
    is_low: bool = False
    created_at: datetime

    class Config:
        from_attributes = True

    @classmethod
    def from_orm_with_low(cls, obj: Any) -> "FabricOut":
        d = {c.name: getattr(obj, c.name) for c in obj.__table__.columns}
        d["is_low"] = d["stock_yards"] <= d["low_stock_threshold"]
        return cls(**d)


# ── Analytics ─────────────────────────────────────────────────────────────────

class AnalyticsSummary(BaseModel):
    total_revenue: float
    total_orders: int
    active_orders: int
    delivered_orders: int
    pending_balance: float
    overdue_count: int
    orders_by_stage: dict
    top_customers: list
