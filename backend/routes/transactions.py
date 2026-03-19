from fastapi import APIRouter, HTTPException, Request, Query
from typing import Optional
from models.schemas import TransactionCreate
from services.supabase_service import supabase, get_user_id_from_token

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("")
async def get_transactions(
    request: Request,
    type: Optional[str] = Query(None, pattern="^(income|expense)$"),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
):
    """Get all transactions for the logged-in user, with optional filters."""
    user_id = get_user_id_from_token(request)

    try:
        query = supabase.table("transactions") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("date", desc=True)

        if type:
            query = query.eq("type", type)
        if start_date:
            query = query.gte("date", start_date)
        if end_date:
            query = query.lte("date", end_date)

        result = query.execute()
        return {"transactions": result.data}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch transactions: {str(e)}")


@router.post("")
async def create_transaction(request: Request, data: TransactionCreate):
    """Create a new transaction for the logged-in user."""
    user_id = get_user_id_from_token(request)

    try:
        result = supabase.table("transactions").insert({
            "user_id": user_id,
            "title": data.title,
            "amount": float(data.amount),
            "type": data.type,
            "category": data.category,
            "date": str(data.date),
        }).execute()

        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create transaction")

        return {"message": "Transaction created", "transaction": result.data[0]}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create transaction: {str(e)}")


@router.delete("/{transaction_id}")
async def delete_transaction(request: Request, transaction_id: str):
    """Delete a transaction owned by the logged-in user."""
    user_id = get_user_id_from_token(request)

    try:
        # Verify ownership
        check = supabase.table("transactions") \
            .select("id") \
            .eq("id", transaction_id) \
            .eq("user_id", user_id) \
            .execute()

        if not check.data:
            raise HTTPException(status_code=404, detail="Transaction not found")

        supabase.table("transactions") \
            .delete() \
            .eq("id", transaction_id) \
            .eq("user_id", user_id) \
            .execute()

        return {"message": "Transaction deleted"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete transaction: {str(e)}")
