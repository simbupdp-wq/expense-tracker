from fastapi import APIRouter, HTTPException, Request, Query
from typing import Optional
from models.schemas import TransactionCreate, TransactionUpdate
from services.supabase_service import verify_token_async, get_user_id_from_token, db_select, db_insert, db_delete, db_update

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("")
async def get_transactions(
    request: Request,
    type: Optional[str] = Query(None, pattern="^(income|expense)$"),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
):
    """Get all transactions for the logged-in user, with optional filters."""
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        params = {
            "user_id": f"eq.{user_id}",
            "order": "date.desc,created_at.desc",
            "select": "*",
        }
        if type:
            params["type"] = f"eq.{type}"
        if start_date:
            params["date"] = f"gte.{start_date}"
        if end_date:
            # If both start and end date, use PostgREST AND logic
            if "date" in params:
                params["and"] = f"(date.gte.{start_date},date.lte.{end_date})"
                del params["date"]
            else:
                params["date"] = f"lte.{end_date}"

        result = await db_select("transactions", params)
        return {"transactions": result}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch transactions: {str(e)}")


@router.post("")
async def create_transaction(request: Request, data: TransactionCreate):
    """Create a new transaction for the logged-in user."""
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        # Ensure profile exists for user before inserting transaction (foreign key constraint)
        profile_rows = await db_select("profiles", {"id": f"eq.{user_id}", "select": "id"})
        if not profile_rows:
            await db_insert("profiles", {
                "id": user_id,
                "full_name": "User",
                "monthly_income": 0,
                "monthly_budget": 0,
            })

        result = await db_insert("transactions", {
            "user_id": user_id,
            "title": data.title or data.category,
            "amount": float(data.amount),
            "type": data.type,
            "category": data.category,
            "date": str(data.date),
        })

        if not result:
            raise HTTPException(status_code=500, detail="Failed to create transaction")

        return {"message": "Transaction created", "transaction": result[0] if isinstance(result, list) else result}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create transaction: {str(e)}")


@router.put("/{transaction_id}")
async def update_transaction(request: Request, transaction_id: str, data: TransactionUpdate):
    """Update an existing transaction owned by the logged-in user."""
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        # Verify ownership
        check = await db_select("transactions", {
            "id": f"eq.{transaction_id}",
            "user_id": f"eq.{user_id}",
            "select": "id",
        })

        if not check:
            raise HTTPException(status_code=404, detail="Transaction not found")

        update_data = {
            "title": data.title or data.category,
            "amount": float(data.amount),
            "type": data.type,
            "category": data.category,
            "date": str(data.date),
        }

        result = await db_update("transactions", update_data, {"id": transaction_id, "user_id": user_id})

        return {"message": "Transaction updated", "transaction": result[0] if isinstance(result, list) else result}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update transaction: {str(e)}")


@router.delete("/{transaction_id}")
async def delete_transaction(request: Request, transaction_id: str):
    """Delete a transaction owned by the logged-in user."""
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        # Verify ownership
        check = await db_select("transactions", {
            "id": f"eq.{transaction_id}",
            "user_id": f"eq.{user_id}",
            "select": "id",
        })

        if not check:
            raise HTTPException(status_code=404, detail="Transaction not found")

        await db_delete("transactions", {"id": transaction_id, "user_id": user_id})

        return {"message": "Transaction deleted"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete transaction: {str(e)}")


