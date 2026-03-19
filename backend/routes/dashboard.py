from fastapi import APIRouter, HTTPException, Request
from services.supabase_service import supabase, get_user_id_from_token
from datetime import datetime, timedelta
from collections import defaultdict

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_dashboard_stats(request: Request):
    """Return dashboard statistics: balance, monthly income/spent, category breakdown, daily chart data."""
    user_id = get_user_id_from_token(request)

    try:
        # Get profile
        profile_result = supabase.table("profiles") \
            .select("*") \
            .eq("id", user_id) \
            .execute()

        profile = profile_result.data[0] if profile_result.data else {
            "monthly_income": 0,
            "monthly_budget": 0,
            "full_name": "User",
        }

        # Current month boundaries
        now = datetime.utcnow()
        month_start = now.replace(day=1).strftime("%Y-%m-%d")
        month_end = now.strftime("%Y-%m-%d")

        # All transactions for current month
        txn_result = supabase.table("transactions") \
            .select("*") \
            .eq("user_id", user_id) \
            .gte("date", month_start) \
            .lte("date", month_end) \
            .order("date", desc=True) \
            .execute()

        transactions = txn_result.data or []

        # Compute totals
        total_income = sum(t["amount"] for t in transactions if t["type"] == "income")
        total_expense = sum(t["amount"] for t in transactions if t["type"] == "expense")
        balance = total_income - total_expense

        # Category breakdown (expenses only)
        category_breakdown = defaultdict(float)
        for t in transactions:
            if t["type"] == "expense":
                category_breakdown[t["category"]] += t["amount"]

        # Daily chart data for the current week (last 7 days)
        daily_data = []
        for i in range(6, -1, -1):
            day = now - timedelta(days=i)
            day_str = day.strftime("%Y-%m-%d")
            day_label = day.strftime("%a")
            day_total = sum(
                t["amount"]
                for t in transactions
                if t["type"] == "expense" and t["date"] == day_str
            )
            daily_data.append({"day": day_label, "date": day_str, "amount": day_total})

        # Recent transactions (latest 5 across all time)
        recent_result = supabase.table("transactions") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("date", desc=True) \
            .limit(5) \
            .execute()

        return {
            "balance": balance,
            "monthly_income": total_income,
            "monthly_expense": total_expense,
            "monthly_budget": float(profile.get("monthly_budget", 0)),
            "full_name": profile.get("full_name", "User"),
            "category_breakdown": dict(category_breakdown),
            "daily_chart": daily_data,
            "recent_transactions": recent_result.data or [],
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch dashboard stats: {str(e)}")
