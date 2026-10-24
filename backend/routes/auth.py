from fastapi import APIRouter, HTTPException
from models.schemas import SignUpRequest, LoginRequest
from services.supabase_service import supabase_auth_signup, supabase_auth_login, db_insert

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/signup")
async def signup(data: SignUpRequest):
    """Create a new user via Supabase Auth and insert a profile row."""
    try:
        auth_data = await supabase_auth_signup(data.email, data.password)

        user_id = auth_data.get("id")
        if not user_id:
            # Some Supabase versions nest user data
            user_id = auth_data.get("user", {}).get("id")

        if not user_id:
            raise HTTPException(status_code=400, detail="Sign-up failed. Email may already be registered.")

        # Create profile row
        await db_insert("profiles", {
            "id": user_id,
            "full_name": data.full_name,
            "monthly_income": 0,
            "monthly_budget": 0,
        })

        access_token = auth_data.get("access_token")
        if not access_token:
            access_token = auth_data.get("session", {}).get("access_token") if isinstance(auth_data.get("session"), dict) else None

        return {
            "message": "User created successfully",
            "user_id": user_id,
            "access_token": access_token,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Signup error: {str(e)}")


@router.post("/login")
async def login(data: LoginRequest):
    """Authenticate user and return JWT access token."""
    try:
        auth_data = await supabase_auth_login(data.email, data.password)

        return {
            "access_token": auth_data.get("access_token"),
            "refresh_token": auth_data.get("refresh_token"),
            "user": {
                "id": auth_data.get("user", {}).get("id"),
                "email": auth_data.get("user", {}).get("email"),
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Login failed: {str(e)}")
