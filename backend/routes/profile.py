from fastapi import APIRouter, HTTPException, Request
from models.schemas import BudgetUpdate
from services.supabase_service import verify_token_async, get_user_id_from_token, db_select, db_update

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.put("/budget")
async def update_budget(request: Request, data: BudgetUpdate):
    """Update the monthly budget limit for the logged-in user."""
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        profile_rows = await db_select("profiles", {"id": f"eq.{user_id}", "select": "id"})
        if not profile_rows:
            await db_insert("profiles", {
                "id": user_id,
                "full_name": "User",
                "monthly_income": 0,
                "monthly_budget": float(data.monthly_budget),
            })
            return {"message": "Budget updated", "monthly_budget": float(data.monthly_budget)}

        result = await db_update("profiles", {"monthly_budget": float(data.monthly_budget)}, {"id": user_id})

        if not result:
            raise HTTPException(status_code=404, detail="Profile not found")

        return {"message": "Budget updated", "monthly_budget": float(data.monthly_budget)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update budget: {str(e)}")


@router.get("")
async def get_profile(request: Request):
    """Get profile for the logged-in user."""
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        result = await db_select("profiles", {
            "id": f"eq.{user_id}",
            "select": "*",
        })

        if not result:
            await db_insert("profiles", {
                "id": user_id,
                "full_name": "User",
                "monthly_income": 0,
                "monthly_budget": 0,
            })
            return {"profile": {"id": user_id, "full_name": "User", "monthly_income": 0, "monthly_budget": 0}}

        return {"profile": result[0]}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch profile: {str(e)}")
