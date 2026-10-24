import os
import sys
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure the backend directory is in sys.path for reliable imports on Vercel
backend_dir = str(Path(__file__).resolve().parent)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

app = FastAPI(title="Expense Tracker API", version="1.0.0")

# CORS — allow specific frontend origins (never arbitrary wildcard)
cors_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "https://taupe-griffin-99cb73.netlify.app",
]

# Allow additional origins via env var (e.g. custom domain or preview URL)
extra_origins = os.getenv("ALLOWED_ORIGINS") or os.getenv("FRONTEND_URL")
if extra_origins:
    for origin in extra_origins.split(","):
        cleaned = origin.strip().rstrip("/")
        if cleaned and cleaned not in cors_origins:
            cors_origins.append(cleaned)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import routers AFTER app is created so CORS middleware is already attached
from routes.auth import router as auth_router
from routes.transactions import router as transactions_router
from routes.dashboard import router as dashboard_router
from routes.profile import router as profile_router

# Mount routers
app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(dashboard_router)
app.include_router(profile_router)


@app.get("/")
async def root():
    return {"message": "Expense Tracker API is running"}


@app.get("/health")
async def health():
    return {"status": "ok"}
