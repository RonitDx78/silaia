from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import Base, engine
from config import settings
from routers import auth, customers, orders, inventory, analytics, shops

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Silaia API", version="1.0.0")

# Auth is via Bearer tokens (not cookies), so credentials aren't needed and we
# can safely allow the configured origins plus any Vercel deployment domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(inventory.router)
app.include_router(analytics.router)
app.include_router(shops.router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "silaia-api"}
