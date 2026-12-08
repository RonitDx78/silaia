# সিলাইয়া · Silaia

**The complete toolkit for your tailoring shop — built for Bangladesh.**

Silaia is a tailoring-shop management platform that replaces the paper khata, scattered
phone calls and lost measurements with one simple, bilingual (বাংলা / English) app.
Shop owners track orders through a 7-stage pipeline, keep every customer's measurements
on a printable **Measurement DNA Card**, manage fabric stock, run multiple branches from
one login, and let customers follow their order's progress from a shareable link.

<!-- After deploying, add your links here:
🔗 **Live demo:** https://your-app.vercel.app   ·   **API:** https://your-api.up.railway.app/docs
-->

---

## ✨ Features

- **Multi-store** — one owner login manages unlimited branches; switch in a tap, each with its own customers, orders and stock.
- **7-stage order pipeline** — Received → Cutting → Stitching → Finishing → Trial → Ready → Delivered, with full stage history.
- **Customer order tracking** — a public link (`/track/{id}`) shows live progress, the shop's name and a one-tap call button. Bilingual, no login needed.
- **Measurement DNA Card** — a printable PDF with a QR code; scan it at any branch to pre-fill a perfect fit.
- **WhatsApp alerts** — one tap sends a ready-made Bangla update to the customer via a free `wa.me` deep link.
- **Fabric inventory** with low-stock warnings, and **sales analytics** (revenue, pending balance, top customers).
- **Bangladeshi by design** — emerald & jamdani-gold theme, flag accents, Hind Siliguri typography, ৳ currency, Eid Rush Mode.

## 🧱 Tech stack

| Layer | Stack |
|-------|-------|
| Web | Next.js 16 (App Router), React, TypeScript, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic v2 |
| Database | SQLite (dev) · PostgreSQL (prod) |
| Auth | JWT (python-jose), bcrypt |
| Mobile | Expo / React Native |

## 🚀 Run locally

**Backend** (from `backend/`):

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # defaults to local SQLite; no edits needed to start
uvicorn main:app --reload --port 8001
```

**Frontend** (from the repo root):

```bash
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8001" > .env.local
npm run dev
```

Open <http://localhost:3000>.

## ☁️ Deploy

**Backend → Railway** (Dockerfile + `railway.json` are included):

1. Create a new Railway project from this repo and **add a PostgreSQL** plugin (it sets `DATABASE_URL` automatically).
2. Set env vars on the service:
   - `SECRET_KEY` — generate with `python3 -c "import secrets; print(secrets.token_urlsafe(48))"`
   - `FRONTEND_ORIGINS` — your Vercel URL(s), comma-separated (any `*.vercel.app` is already allowed).
3. Deploy. Health check: `/health`; API docs: `/docs`.

**Frontend → Vercel** (`vercel.json` included):

1. Import this repo into Vercel (root directory = repo root).
2. Set env var `NEXT_PUBLIC_API_URL` to your Railway API URL.
3. Deploy.

## 📄 License

MIT
