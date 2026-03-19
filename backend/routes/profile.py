from fastapi import APIRouter, HTTPException, Request
from models.schemas import BudgetUpdate
from services.supabase_service import supabase, get_user_id_from_token

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.put("/budget")
async def update_budget(request: Request, data: BudgetUpdate):
    """Update the monthly budget limit for the logged-in user."""
    user_id = get_user_id_from_token(request)

    try:
        result = supabase.table("profiles") \
            .update({"monthly_budget": float(data.monthly_budget)}) \
            .eq("id", user_id) \
            .execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="Profile not found")

        return {"message": "Budget updated", "monthly_budget": float(data.monthly_budget)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update budget: {str(e)}")


@router.get("")
async def get_profile(request: Request):
    """Get profile for the logged-in user."""
    user_id = get_user_id_from_token(request)

    try:
        result = supabase.table("profiles") \
            .select("*") \
            .eq("id", user_id) \
            .execute()

        if not result.data:
            raise HTTPException(status_code=404, detail="Profile not found")

        return {"profile": result.data[0]}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch profile: {str(e)}")
