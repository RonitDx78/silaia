from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=schemas.AnalyticsSummary)
def get_summary(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    orders = db.query(models.Order).filter(models.Order.shop_id == user.shop_id).all()
    customers = db.query(models.Customer).filter(models.Customer.shop_id == user.shop_id).all()
    now = datetime.now(timezone.utc)

    total_revenue = sum(o.total for o in orders)
    pending_balance = sum(o.total - o.advance for o in orders if o.stage != models.OrderStage.delivered)
    active_orders = [o for o in orders if o.stage != models.OrderStage.delivered]
    delivered_orders = [o for o in orders if o.stage == models.OrderStage.delivered]
    overdue = [o for o in active_orders if o.due_date.replace(tzinfo=timezone.utc) < now]

    stage_counts = {}
    for stage in models.OrderStage:
        stage_counts[stage.value] = sum(1 for o in orders if o.stage == stage)

    top_customers = sorted(customers, key=lambda c: c.total_spent, reverse=True)[:5]
    top_customers_data = [
        {"id": c.id, "name": c.name, "total_spent": c.total_spent, "total_orders": c.total_orders}
        for c in top_customers
    ]

    return schemas.AnalyticsSummary(
        total_revenue=total_revenue,
        total_orders=len(orders),
        active_orders=len(active_orders),
        delivered_orders=len(delivered_orders),
        pending_balance=pending_balance,
        overdue_count=len(overdue),
        orders_by_stage=stage_counts,
        top_customers=top_customers_data,
    )
