from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("", response_model=list[schemas.FabricOut])
def list_fabrics(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    items = db.query(models.FabricItem).filter(models.FabricItem.shop_id == user.shop_id).all()
    return [schemas.FabricOut.from_orm_with_low(i) for i in items]


@router.post("", response_model=schemas.FabricOut, status_code=201)
def create_fabric(
    body: schemas.FabricCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    item = models.FabricItem(**body.model_dump(), shop_id=user.shop_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return schemas.FabricOut.from_orm_with_low(item)


@router.patch("/{item_id}/stock", response_model=schemas.FabricOut)
def update_stock(
    item_id: int,
    stock_yards: float,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    item = db.query(models.FabricItem).filter(
        models.FabricItem.id == item_id,
        models.FabricItem.shop_id == user.shop_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Fabric not found")
    item.stock_yards = stock_yards
    db.commit()
    db.refresh(item)
    return schemas.FabricOut.from_orm_with_low(item)


@router.delete("/{item_id}", status_code=204)
def delete_fabric(
    item_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    item = db.query(models.FabricItem).filter(
        models.FabricItem.id == item_id,
        models.FabricItem.shop_id == user.shop_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Fabric not found")
    db.delete(item)
    db.commit()
