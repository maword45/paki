"""
cv-service — Computer Vision inference service
YOLOv8 RTSP stream consumer + polygon slot matching
"""
from __future__ import annotations

import asyncio
import logging
import os
from contextlib import asynccontextmanager
from typing import Any

import aio_pika
import cv2
import numpy as np
import redis.asyncio as aioredis
import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pydantic_settings import BaseSettings
from ultralytics import YOLO

# ─── Settings ────────────────────────────────────────────────────────────────

class Settings(BaseSettings):
    port: int = 8000
    redis_host: str = "localhost"
    redis_port: int = 6379
    rabbitmq_url: str = "amqp://paki:paki_dev@localhost:5672"
    yolo_model_path: str = "./models/yolov8n.pt"
    yolo_confidence_threshold: float = 0.5
    rtsp_stream_timeout: int = 30

    class Config:
        env_file = ".env"


settings = Settings()
logger = logging.getLogger("cv-service")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")

# ─── State ───────────────────────────────────────────────────────────────────

model: YOLO | None = None
redis_client: aioredis.Redis | None = None
mq_connection: aio_pika.abc.AbstractConnection | None = None
mq_channel: aio_pika.abc.AbstractChannel | None = None

# ─── Lifespan ────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, redis_client, mq_connection, mq_channel
    logger.info("Loading YOLOv8 model from %s", settings.yolo_model_path)
    try:
        model = YOLO(settings.yolo_model_path)
        logger.info("YOLOv8 model loaded")
    except Exception as exc:
        logger.warning("Could not load YOLO model: %s — running in stub mode", exc)

    redis_client = aioredis.Redis(
        host=settings.redis_host, port=settings.redis_port, decode_responses=True
    )

    try:
        mq_connection = await aio_pika.connect_robust(settings.rabbitmq_url)
        mq_channel = await mq_connection.channel()
        logger.info("Connected to RabbitMQ")
    except Exception as exc:
        logger.warning("RabbitMQ unavailable: %s", exc)

    yield

    if mq_connection:
        await mq_connection.close()
    if redis_client:
        await redis_client.aclose()


app = FastAPI(
    title="Paki CV Service",
    description="YOLOv8 parking slot inference — RTSP stream consumer",
    version="0.1.0",
    lifespan=lifespan,
)

# ─── Models ──────────────────────────────────────────────────────────────────

class SlotPolygon(BaseModel):
    slot_id: str
    points: list[dict[str, float]]  # [{"x": 0.1, "y": 0.2}, ...]


class InferenceRequest(BaseModel):
    camera_id: str
    lot_id: str
    frame_base64: str | None = None  # optional: submit a single frame
    slots: list[SlotPolygon]


class SlotResult(BaseModel):
    slot_id: str
    status: str  # "AVAILABLE" | "OCCUPIED"
    confidence: float


class InferenceResponse(BaseModel):
    camera_id: str
    lot_id: str
    results: list[SlotResult]
    available_count: int
    occupied_count: int


class StreamRequest(BaseModel):
    camera_id: str
    lot_id: str
    rtsp_url: str
    slots: list[SlotPolygon]


# ─── Helpers ─────────────────────────────────────────────────────────────────

def point_in_polygon(px: float, py: float, polygon: list[dict[str, float]]) -> bool:
    """Ray-casting algorithm for point-in-polygon test."""
    n = len(polygon)
    inside = False
    j = n - 1
    for i in range(n):
        xi, yi = polygon[i]["x"], polygon[i]["y"]
        xj, yj = polygon[j]["x"], polygon[j]["y"]
        if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi) + xi):
            inside = not inside
        j = i
    return inside


def run_inference(frame: np.ndarray, slots: list[SlotPolygon]) -> list[SlotResult]:
    """Run YOLOv8 on frame and match detections to slot polygons."""
    if model is None:
        # Stub: return all available when model not loaded
        return [SlotResult(slot_id=s.slot_id, status="AVAILABLE", confidence=1.0) for s in slots]

    h, w = frame.shape[:2]
    results = model(frame, conf=settings.yolo_confidence_threshold, classes=[2, 5, 7])  # car, bus, truck
    occupied_boxes: list[tuple[float, float, float, float]] = []

    for r in results:
        for box in r.boxes:
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            cx = ((x1 + x2) / 2) / w
            cy = ((y1 + y2) / 2) / h
            occupied_boxes.append((cx, cy, float(box.conf[0]), float(box.cls[0])))

    slot_results = []
    for slot in slots:
        status = "AVAILABLE"
        best_conf = 0.0
        for cx, cy, conf, _ in occupied_boxes:
            if point_in_polygon(cx, cy, slot.points):
                status = "OCCUPIED"
                best_conf = max(best_conf, conf)
        slot_results.append(
            SlotResult(
                slot_id=slot.slot_id,
                status=status,
                confidence=best_conf if status == "OCCUPIED" else 1.0,
            )
        )
    return slot_results


async def publish_slot_event(lot_id: str, slot_id: str, status: str) -> None:
    """Publish slot.updated event to RabbitMQ."""
    if mq_channel is None:
        return
    import json, datetime
    payload = json.dumps({
        "type": "slot.updated",
        "slotId": slot_id,
        "lotId": lot_id,
        "status": status,
        "timestamp": datetime.datetime.utcnow().isoformat(),
    })
    await mq_channel.default_exchange.publish(
        aio_pika.Message(body=payload.encode()),
        routing_key="slot.updated",
    )


# ─── Routes ──────────────────────────────────────────────────────────────────

@app.get("/health")
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "redis": await redis_client.ping() if redis_client else False,
        "rabbitmq": mq_connection is not None and not mq_connection.is_closed,
    }


@app.post("/api/v1/infer", response_model=InferenceResponse)
async def infer_frame(req: InferenceRequest) -> InferenceResponse:
    """Run inference on a base64-encoded JPEG frame."""
    import base64

    if req.frame_base64 is None:
        raise HTTPException(400, "frame_base64 is required for single-frame inference")

    img_bytes = base64.b64decode(req.frame_base64)
    nparr = np.frombuffer(img_bytes, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if frame is None:
        raise HTTPException(400, "Could not decode image frame")

    results = run_inference(frame, req.slots)
    available = sum(1 for r in results if r.status == "AVAILABLE")
    occupied = sum(1 for r in results if r.status == "OCCUPIED")

    # Publish events for each slot
    for r in results:
        await publish_slot_event(req.lot_id, r.slot_id, r.status)

    return InferenceResponse(
        camera_id=req.camera_id,
        lot_id=req.lot_id,
        results=results,
        available_count=available,
        occupied_count=occupied,
    )


@app.post("/api/v1/streams/start")
async def start_stream(req: StreamRequest) -> dict[str, str]:
    """Register an RTSP stream for continuous background inference."""
    # Store stream config in Redis
    if redis_client:
        import json
        key = f"stream:{req.camera_id}"
        await redis_client.set(key, json.dumps({
            "camera_id": req.camera_id,
            "lot_id": req.lot_id,
            "rtsp_url": req.rtsp_url,
            "slots": [s.model_dump() for s in req.slots],
            "active": True,
        }))
    return {"status": "registered", "camera_id": req.camera_id}


@app.delete("/api/v1/streams/{camera_id}")
async def stop_stream(camera_id: str) -> dict[str, str]:
    """Stop background inference for a camera."""
    if redis_client:
        await redis_client.delete(f"stream:{camera_id}")
    return {"status": "stopped", "camera_id": camera_id}


@app.get("/api/v1/streams")
async def list_streams() -> dict[str, Any]:
    """List all registered streams."""
    if redis_client is None:
        return {"streams": []}
    import json
    keys = await redis_client.keys("stream:*")
    streams = []
    for k in keys:
        val = await redis_client.get(k)
        if val:
            streams.append(json.loads(val))
    return {"streams": streams}


# ─── Entry ───────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.port, reload=True)
