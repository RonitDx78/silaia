from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/shops", tags=["shops"])


def _to_out(shop: models.Shop, active_shop_id: str, db: Session) -> schemas.ShopBranchOut:
    customer_count = db.query(models.Customer).filter(models.Customer.shop_id == shop.id).count()
    order_count = db.query(models.Order).filter(models.Order.shop_id == shop.id).count()
    return schemas.ShopBranchOut(
        id=shop.id,
        name=shop.name,
        phone=shop.phone,
        address=shop.address,
        is_active=(shop.id == active_shop_id),
        customer_count=customer_count,
        order_count=order_count,
    )


@router.get("", response_model=list[schemas.ShopBranchOut])
def list_shops(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """All stores this user owns, plus their current active store (legacy shops
    without an owner are claimed on first listing)."""
    shops = db.query(models.Shop).filter(models.Shop.owner_id == user.id).all()

    # Make sure the active store is present and owned (covers pre-ownership data).
    active = db.query(models.Shop).filter(models.Shop.id == user.shop_id).first()
    if active and active.id not in {s.id for s in shops}:
        if active.owner_id is None:
            active.owner_id = user.id
            db.commit()
        shops.append(active)

    shops.sort(key=lambda s: s.created_at or "")
    return [_to_out(s, user.shop_id, db) for s in shops]


@router.post("", response_model=schemas.ShopBranchOut, status_code=201)
def create_shop(
    body: schemas.ShopBranchCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    shop = models.Shop(
        name=body.name,
        phone=body.phone,
        address=body.address,
        owner_id=user.id,
    )
    db.add(shop)
    db.commit()
    db.refresh(shop)
    return _to_out(shop, user.shop_id, db)


@router.post("/{shop_id}/activate", response_model=schemas.ShopBranchOut)
def activate_shop(
    shop_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """Switch the user's active store. All existing data endpoints read
    user.shop_id, so this one write re-points the whole app to the new store."""
    shop = db.query(models.Shop).filter(models.Shop.id == shop_id).first()
    if not shop or shop.owner_id != user.id:
        raise HTTPException(status_code=404, detail="Store not found")
    user.shop_id = shop.id
    db.commit()
    return _to_out(shop, shop.id, db)
