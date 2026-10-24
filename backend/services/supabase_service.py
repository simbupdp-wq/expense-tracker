import os
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException, Request

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")

HEADERS = {
    "apikey": SUPABASE_SERVICE_KEY,
    "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}

REST_URL = f"{SUPABASE_URL}/rest/v1"
AUTH_URL = f"{SUPABASE_URL}/auth/v1"


def _check_config():
    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        raise HTTPException(status_code=500, detail="Server misconfigured: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set")


async def supabase_auth_signup(email: str, password: str):
    """Sign up a user via Supabase Auth REST API."""
    _check_config()
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{AUTH_URL}/signup",
            json={"email": email, "password": password},
            headers={"apikey": SUPABASE_SERVICE_KEY, "Content-Type": "application/json"},
        )
        if resp.status_code >= 400:
            detail = resp.json().get("msg") or resp.json().get("error_description") or resp.text
            raise HTTPException(status_code=resp.status_code, detail=f"Signup failed: {detail}")
        return resp.json()


async def supabase_auth_login(email: str, password: str):
    """Sign in a user via Supabase Auth REST API."""
    _check_config()
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{AUTH_URL}/token?grant_type=password",
            json={"email": email, "password": password},
            headers={"apikey": SUPABASE_SERVICE_KEY, "Content-Type": "application/json"},
        )
        if resp.status_code >= 400:
            detail = resp.json().get("error_description") or resp.text
            raise HTTPException(status_code=401, detail=f"Login failed: {detail}")
        return resp.json()


async def supabase_get_user(token: str):
    """Verify a token and get the user."""
    _check_config()
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{AUTH_URL}/user",
            headers={"apikey": SUPABASE_SERVICE_KEY, "Authorization": f"Bearer {token}"},
        )
        if resp.status_code >= 400:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return resp.json()


def get_user_id_from_token(request: Request) -> str:
    """Extract Bearer token from request — returns user_id. Note: call verify_token_async for actual verification."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    return auth_header.split(" ", 1)[1]


async def verify_token_async(token: str) -> str:
    """Verify token and return user_id."""
    user_data = await supabase_get_user(token)
    user_id = user_data.get("id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user_id


# ---- Supabase DB helpers (PostgREST) ----

async def db_select(table: str, params: dict = None):
    """SELECT from a table with optional query params."""
    _check_config()
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{REST_URL}/{table}", params=params or {}, headers=HEADERS)
        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        return resp.json()


async def db_insert(table: str, data: dict):
    """INSERT a row into a table."""
    _check_config()
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{REST_URL}/{table}", json=data, headers=HEADERS)
        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        return resp.json()


async def db_update(table: str, data: dict, match: dict):
    """UPDATE rows in a table matching conditions."""
    _check_config()
    params = {f"{k}": f"eq.{v}" for k, v in match.items()}
    async with httpx.AsyncClient() as client:
        resp = await client.patch(f"{REST_URL}/{table}", json=data, params=params, headers=HEADERS)
        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        return resp.json()


async def db_delete(table: str, match: dict):
    """DELETE rows from a table matching conditions."""
    _check_config()
    params = {f"{k}": f"eq.{v}" for k, v in match.items()}
    async with httpx.AsyncClient() as client:
        resp = await client.delete(f"{REST_URL}/{table}", params=params, headers=HEADERS)
        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=resp.text)
        return resp.status_code
