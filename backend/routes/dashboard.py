from fastapi import APIRouter, HTTPException, Request
from services.supabase_service import verify_token_async, get_user_id_from_token, db_select
from datetime import datetime, timezone, timedelta
from collections import defaultdict

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

# IST offset — used so month boundaries match Indian local dates
IST = timezone(timedelta(hours=5, minutes=30))


@router.get("/stats")
async def get_dashboard_stats(request: Request):
    """Return dashboard statistics.

    available_balance  = SUM(all-time income) - SUM(all-time expense).
                         Carries forward across month boundaries.
    monthly_income     = income posted in the current IST calendar month.
    monthly_expense    = expense posted in the current IST calendar month.
    monthly_budget     = spending plan stored on the profile; does not move cash.
    """
    token = get_user_id_from_token(request)
    user_id = await verify_token_async(token)

    try:
        # Get profile
        profile_list = await db_select("profiles", {
            "id": f"eq.{user_id}",
            "select": "*",
        })
        profile = profile_list[0] if profile_list else {
            "monthly_income": 0,
            "monthly_budget": 0,
            "full_name": "User",
        }

        # Use IST so month boundaries match the user's local date
        now_ist = datetime.now(IST)
        month_start = now_ist.replace(day=1).strftime("%Y-%m-%d")
        month_end = now_ist.strftime("%Y-%m-%d")

        # ------------------------------------------------------------------
        # All transactions ever — for cumulative available balance only
        # ------------------------------------------------------------------
        all_transactions = await db_select("transactions", {
            "user_id": f"eq.{user_id}",
            "select": "type,amount",
        })

        cumulative_income = sum(t["amount"] for t in all_transactions if t["type"] == "income")
        cumulative_expense = sum(t["amount"] for t in all_transactions if t["type"] == "expense")
        available_balance = cumulative_income - cumulative_expense

        # ------------------------------------------------------------------
        # Current-month transactions — for monthly stats, chart, breakdown
        # ------------------------------------------------------------------
        month_transactions = await db_select("transactions", {
            "user_id": f"eq.{user_id}",
            "and": f"(date.gte.{month_start},date.lte.{month_end})",
            "order": "date.desc",
            "select": "*",
        })

        monthly_income = sum(t["amount"] for t in month_transactions if t["type"] == "income")
        monthly_expense = sum(t["amount"] for t in month_transactions if t["type"] == "expense")

        # Category breakdown (expenses only, current month)
        category_breakdown = defaultdict(float)
        for t in month_transactions:
            if t["type"] == "expense":
                category_breakdown[t["category"]] += t["amount"]

        # Daily chart data for the current week (last 7 IST days)
        daily_data = []
        for i in range(6, -1, -1):
            day = now_ist - timedelta(days=i)
            day_str = day.strftime("%Y-%m-%d")
            day_label = day.strftime("%a")
            day_total = sum(
                t["amount"]
                for t in month_transactions
                if t["type"] == "expense" and t.get("date") == day_str
            )
            daily_data.append({"day": day_label, "date": day_str, "amount": day_total})

        # Recent transactions (latest 5 across all time)
        recent = await db_select("transactions", {
            "user_id": f"eq.{user_id}",
            "order": "date.desc,created_at.desc",
            "limit": "5",
            "select": "*",
        })

        # Monthly expense list for month-view chart
        monthly_expenses = [
            {"date": t["date"], "amount": t["amount"]}
            for t in month_transactions
            if t["type"] == "expense"
        ]

        return {
            "balance": available_balance,        # cumulative all-time
            "monthly_income": monthly_income,     # current month only
            "monthly_expense": monthly_expense,   # current month only
            "monthly_budget": float(profile.get("monthly_budget", 0)),
            "full_name": profile.get("full_name", "User"),
            "category_breakdown": dict(category_breakdown),
            "daily_chart": daily_data,
            "monthly_expenses": monthly_expenses,
            "recent_transactions": recent,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch dashboard stats: {str(e)}")
