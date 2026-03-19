from fastapi import APIRouter, HTTPException
from models.schemas import SignUpRequest, LoginRequest
from services.supabase_service import supabase

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/signup")
async def signup(data: SignUpRequest):
    """Create a new user via Supabase Auth and insert a profile row."""
    try:
        auth_response = supabase.auth.sign_up({
            "email": data.email,
            "password": data.password,
        })

        if not auth_response.user:
            raise HTTPException(status_code=400, detail="Sign-up failed. Email may already be registered.")

        user_id = str(auth_response.user.id)

        # Create profile row
        supabase.table("profiles").insert({
            "id": user_id,
            "full_name": data.full_name,
            "monthly_income": 0,
            "monthly_budget": 0,
        }).execute()

        return {
            "message": "User created successfully",
            "user_id": user_id,
            "access_token": auth_response.session.access_token if auth_response.session else None,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Signup error: {str(e)}")


@router.post("/login")
async def login(data: LoginRequest):
    """Authenticate user and return JWT access token."""
    try:
        auth_response = supabase.auth.sign_in_with_password({
            "email": data.email,
            "password": data.password,
        })

        if not auth_response.user or not auth_response.session:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        return {
            "access_token": auth_response.session.access_token,
            "refresh_token": auth_response.session.refresh_token,
            "user": {
                "id": str(auth_response.user.id),
                "email": auth_response.user.email,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Login failed: {str(e)}")
