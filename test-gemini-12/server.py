#!/usr/bin/env python3
"""
FastAPI Server for Local Panda Fact Engine.
Serves the REST API and the interactive Web UI.
"""

import os
import time
import json
import threading
from typing import Optional
from fastapi import FastAPI, Query, BackgroundTasks
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from inference import engine, TOPICS

app = FastAPI(title="Panda Fact Engine - Gemma 2 2B Local")

# CORS middleware for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Background model loading thread
def load_engine_in_background():
    engine.load_model()

@app.on_event("startup")
async def startup_event():
    # Start loading model in background thread so server starts instantly
    t = threading.Thread(target=load_engine_in_background, daemon=True)
    t.start()

@app.get("/api/fact")
async def get_fact(topic: Optional[str] = Query(None, description="Fact topic category")):
    """Generates and returns a panda fact on every call/refresh."""
    fact_data = engine.generate_fact(topic)
    return JSONResponse(content=fact_data)

@app.get("/api/categories")
async def get_categories():
    """Returns the list of panda fact categories."""
    return JSONResponse(content={
        "categories": TOPICS,
        "total_facts_in_pool": len(engine.cached_facts)
    })

@app.get("/api/stats")
async def get_stats():
    """Returns model metadata, LoRA fine-tuning status, and inference metrics."""
    return JSONResponse(content=engine.get_system_stats())

# Mount static folder
static_dir = os.path.join(os.path.dirname(__file__), "static")
os.makedirs(static_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/")
async def index():
    return FileResponse(os.path.join(static_dir, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="127.0.0.1", port=8000, reload=False)
