FROM python:3.11-slim
WORKDIR /app

# Build context is the repo root (see railway.json dockerfilePath), so paths
# are prefixed with backend/. Build locally:  docker build -f backend/Dockerfile .
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .

EXPOSE 8000
# Honor the platform's $PORT if set (Railway/Render/Fly), else default to 8000.
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
