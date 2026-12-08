from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, JSON, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import uuid
import enum
from database import Base


def new_id():
    return str(uuid.uuid4())[:8].upper()


class OrderStage(str, enum.Enum):
    received = "received"
    cutting = "cutting"
    stitching = "stitching"
    finishing = "finishing"
    trial = "trial"
    ready = "ready"
    delivered = "delivered"


class Priority(str, enum.Enum):
    normal = "normal"
    urgent = "urgent"
    vip = "vip"


class Shop(Base):
    __tablename__ = "shops"

    id = Column(String, primary_key=True, default=new_id)
    name = Column(String, nullable=False)
    phone = Column(String)
    address = Column(String)
    # The user who owns this store. One owner can run multiple stores/branches.
    owner_id = Column(String, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    users = relationship("User", back_populates="shop", foreign_keys="User.shop_id")
    customers = relationship("Customer", back_populates="shop")
    orders = relationship("Order", back_populates="shop")
    inventory = relationship("FabricItem", back_populates="shop")


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=new_id)
    shop_id = Column(String, ForeignKey("shops.id"), nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    shop = relationship("Shop", back_populates="users", foreign_keys=[shop_id])


class Customer(Base):
    __tablename__ = "customers"

    id = Column(String, primary_key=True, default=new_id)
    shop_id = Column(String, ForeignKey("shops.id"), nullable=False)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    measurements = Column(JSON, default=dict)
    notes = Column(String, default="")
    total_orders = Column(Integer, default=0)
    total_spent = Column(Float, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    shop = relationship("Shop", back_populates="customers")
    orders = relationship("Order", back_populates="customer")


class Order(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True, default=new_id)
    shop_id = Column(String, ForeignKey("shops.id"), nullable=False)
    customer_id = Column(String, ForeignKey("customers.id"), nullable=False)
    customer_name = Column(String, nullable=False)
    garment_type = Column(String, nullable=False)
    stage = Column(SAEnum(OrderStage), default=OrderStage.received)
    priority = Column(SAEnum(Priority), default=Priority.normal)
    advance = Column(Float, default=0)
    total = Column(Float, nullable=False)
    due_date = Column(DateTime, nullable=False)
    tailor_assigned = Column(String, nullable=True)
    stage_history = Column(JSON, default=list)
    notes = Column(String, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    shop = relationship("Shop", back_populates="orders")
    customer = relationship("Customer", back_populates="orders")


class FabricItem(Base):
    __tablename__ = "fabric_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    shop_id = Column(String, ForeignKey("shops.id"), nullable=False)
    name = Column(String, nullable=False)
    fabric_type = Column(String, nullable=False)
    color = Column(String, nullable=False)
    supplier = Column(String, nullable=False)
    cost_per_yard = Column(Float, nullable=False)
    stock_yards = Column(Float, default=0)
    low_stock_threshold = Column(Float, default=10)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    shop = relationship("Shop", back_populates="inventory")
