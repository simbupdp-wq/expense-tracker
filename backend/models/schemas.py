from pydantic import BaseModel, Field
from typing import Optional
from datetime import date


class SignUpRequest(BaseModel):
    email: str
    password: str
    full_name: str


class LoginRequest(BaseModel):
    email: str
    password: str


class TransactionCreate(BaseModel):
    title: Optional[str] = ""
    amount: float = Field(..., gt=0)
    type: str = Field(..., pattern="^(income|expense)$")
    category: str = Field(..., min_length=1)
    date: date


class TransactionUpdate(BaseModel):
    title: Optional[str] = ""
    amount: float = Field(..., gt=0)
    type: str = Field(..., pattern="^(income|expense)$")
    category: str = Field(..., min_length=1)
    date: date


class BudgetUpdate(BaseModel):
    monthly_budget: float = Field(..., ge=0)


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    monthly_income: Optional[float] = None
    monthly_budget: Optional[float] = None
