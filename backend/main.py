from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.auth import router as auth_router
from routes.transactions import router as transactions_router
from routes.dashboard import router as dashboard_router
from routes.profile import router as profile_router

app = FastAPI(title="Expense Tracker API", version="1.0.0")

# CORS — allow frontend origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://*.netlify.app",
    ],
    allow_origin_regex=r"https://.*\.netlify\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
