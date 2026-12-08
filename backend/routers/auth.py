from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas, auth as auth_utils

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=schemas.Token)
def register(body: schemas.ShopCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == body.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    shop = models.Shop(name=body.shop_name)
    db.add(shop)
    db.flush()

    user = models.User(
        shop_id=shop.id,
        name=body.name,
        email=body.email,
        hashed_password=auth_utils.hash_password(body.password),
    )
    db.add(user)
    db.flush()

    # The registering user owns their first store.
    shop.owner_id = user.id
    db.commit()
    db.refresh(user)

    token = auth_utils.create_access_token({"sub": user.id, "shop_id": shop.id})
    return schemas.Token(access_token=token, shop_id=shop.id, shop_name=shop.name, user_name=user.name)


@router.post("/login", response_model=schemas.Token)
def login(body: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == body.email).first()
    if not user or not auth_utils.verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    shop = db.query(models.Shop).filter(models.Shop.id == user.shop_id).first()
    token = auth_utils.create_access_token({"sub": user.id, "shop_id": user.shop_id})
    return schemas.Token(access_token=token, shop_id=user.shop_id, shop_name=shop.name, user_name=user.name)
