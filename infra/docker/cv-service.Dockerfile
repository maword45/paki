# ── Stage 1: deps (Python slim + system libs for OpenCV) ─────────────────────
FROM python:3.11-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 libsm6 libxext6 libxrender-dev libgl1-mesa-glx \
    curl \
  && rm -rf /var/lib/apt/lists/*
COPY apps/cv-service/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# ── Stage 2: prod ─────────────────────────────────────────────────────────────
FROM deps AS prod
RUN useradd -m -u 1001 paki
WORKDIR /app
COPY apps/cv-service/ ./
# models/ directory will be mounted as a volume in dev; baked in prod
RUN mkdir -p models && chown -R paki:paki /app
USER paki
EXPOSE 8000
HEALTHCHECK --interval=20s --timeout=10s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
