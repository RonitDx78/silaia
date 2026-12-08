from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/orders", tags=["orders"])

STAGE_ORDER = ["received", "cutting", "stitching", "finishing", "trial", "ready", "delivered"]


@router.get("", response_model=list[schemas.OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    return db.query(models.Order).filter(models.Order.shop_id == user.shop_id).all()


@router.post("", response_model=schemas.OrderOut, status_code=201)
def create_order(
    body: schemas.OrderCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    customer = db.query(models.Customer).filter(
        models.Customer.id == body.customer_id,
        models.Customer.shop_id == user.shop_id,
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    history = [{"stage": "received", "timestamp": datetime.now(timezone.utc).isoformat(), "note": "Order received"}]
    order = models.Order(
        **body.model_dump(),
        shop_id=user.shop_id,
        customer_name=customer.name,
        stage=models.OrderStage.received,
        stage_history=history,
    )
    db.add(order)

    customer.total_orders += 1
    customer.total_spent += body.total
    db.commit()
    db.refresh(order)
    return order


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(
    order_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.shop_id == user.shop_id,
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.get("/track/{order_id}", response_model=schemas.OrderTrackOut)
def track_order_public(order_id: str, db: Session = Depends(get_db)):
    """Public endpoint — no auth required. Used by the customer tracking page.
    Includes the shop's name and phone so the customer knows who they're
    tracking with and can reach the right shop."""
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    shop = db.query(models.Shop).filter(models.Shop.id == order.shop_id).first()
    base = schemas.OrderOut.model_validate(order).model_dump()
    return schemas.OrderTrackOut(
        **base,
        shop_name=shop.name if shop else "",
        shop_phone=shop.phone if shop else None,
    )


@router.patch("/{order_id}/stage", response_model=schemas.OrderOut)
def update_stage(
    order_id: str,
    body: schemas.OrderStageUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.shop_id == user.shop_id,
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    current_idx = STAGE_ORDER.index(order.stage.value)
    new_idx = STAGE_ORDER.index(body.stage.value)
    if new_idx < current_idx:
        raise HTTPException(status_code=400, detail="Cannot move order to an earlier stage")

    history = list(order.stage_history or [])
    history.append({
        "stage": body.stage.value,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "note": body.note or "",
    })
    order.stage = body.stage
    order.stage_history = history
    db.commit()
    db.refresh(order)
    return order


@router.delete("/{order_id}", status_code=204)
def delete_order(
    order_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    order = db.query(models.Order).filter(
        models.Order.id == order_id,
        models.Order.shop_id == user.shop_id,
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    db.delete(order)
    db.commit()
