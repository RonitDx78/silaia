from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/customers", tags=["customers"])


@router.get("", response_model=list[schemas.CustomerOut])
def list_customers(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    return db.query(models.Customer).filter(models.Customer.shop_id == user.shop_id).all()


@router.post("", response_model=schemas.CustomerOut, status_code=201)
def create_customer(
    body: schemas.CustomerCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    customer = models.Customer(**body.model_dump(), shop_id=user.shop_id)
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@router.get("/card/{customer_id}", response_model=schemas.CustomerCardOut)
def get_customer_card_public(customer_id: str, db: Session = Depends(get_db)):
    """Public endpoint — no auth. Backs the digital DNA card QR code."""
    customer = db.query(models.Customer).filter(
        models.Customer.id == customer_id,
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Card not found")
    return schemas.CustomerCardOut(
        id=customer.id,
        name=customer.name,
        measurements=customer.measurements or {},
        notes=customer.notes or "",
        shop_name=customer.shop.name,
    )


@router.get("/{customer_id}", response_model=schemas.CustomerOut)
def get_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    customer = db.query(models.Customer).filter(
        models.Customer.id == customer_id,
        models.Customer.shop_id == user.shop_id,
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


@router.patch("/{customer_id}", response_model=schemas.CustomerOut)
def update_customer(
    customer_id: str,
    body: schemas.CustomerUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    customer = db.query(models.Customer).filter(
        models.Customer.id == customer_id,
        models.Customer.shop_id == user.shop_id,
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    for field, value in body.model_dump(exclude_none=True).items():
        setattr(customer, field, value)
    db.commit()
    db.refresh(customer)
    return customer


@router.delete("/{customer_id}", status_code=204)
def delete_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    customer = db.query(models.Customer).filter(
        models.Customer.id == customer_id,
        models.Customer.shop_id == user.shop_id,
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    db.delete(customer)
    db.commit()
