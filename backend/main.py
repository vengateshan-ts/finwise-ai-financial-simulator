from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

import database as db
import simulation_engine as sim
import ai_modules.finny as ai

# Initialize the database on startup
db.init_db()

app = FastAPI(title="FinWise API", version="2.0.0")

# CORS – allow the React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Pydantic Models ───────────────────────────────────────────────────────────

class UserProfileData(BaseModel):
    user_id: str
    name: str
    age: int
    monthly_income: float
    monthly_expenses: float
    current_savings: float

class UpdateProfileData(BaseModel):
    monthly_income: Optional[float] = None
    monthly_expenses: Optional[float] = None
    current_savings: Optional[float] = None

class ChatRequest(BaseModel):
    user_id: str
    message: str

class SimulationRequest(BaseModel):
    user_id: str
    goal_amount: float

class SIPRequest(BaseModel):
    monthly_amount: float
    annual_return_rate: float = 12.0  # default 12% p.a.
    duration_months: int = 60

class GoalRequest(BaseModel):
    goal_amount: float
    target_months: int

class AddGoalRequest(BaseModel):
    user_id: str
    goal_name: str
    goal_amount: float
    target_months: int

# ─── Core Routes ───────────────────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {"status": "FinWise API v2 is running 🚀"}


@app.post("/create_user_profile")
def create_profile(profile: UserProfileData):
    db.save_user_profile(profile.user_id, profile.dict())
    return {"message": "Profile saved successfully", "user_id": profile.user_id}


@app.get("/get_user_profile/{user_id}")
def get_profile(user_id: str):
    profile = db.get_user_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    return profile


@app.put("/update_profile/{user_id}")
def update_profile(user_id: str, updates: UpdateProfileData):
    profile = db.get_user_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    db.update_user_profile(user_id, updates.dict(exclude_none=True))
    return {"message": "Profile updated successfully"}


# ─── Financial Score ───────────────────────────────────────────────────────────

@app.get("/get_financial_score/{user_id}")
def get_financial_score(user_id: str):
    profile = db.get_user_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    score_data = sim.calculate_financial_score(
        income=profile["monthly_income"],
        expenses=profile["monthly_expenses"],
        savings=profile["current_savings"]
    )
    return score_data


# ─── Simulation ────────────────────────────────────────────────────────────────

@app.post("/run_financial_simulation")
def run_simulation(req: SimulationRequest):
    profile = db.get_user_profile(req.user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    simulation_result = sim.simulate_options(
        income=profile["monthly_income"],
        goal_amount=req.goal_amount,
        current_savings=profile["current_savings"]
    )
    return simulation_result


@app.post("/simulate_sip")
def simulate_sip(req: SIPRequest):
    result = sim.simulate_sip(
        monthly_amount=req.monthly_amount,
        annual_return_rate=req.annual_return_rate,
        duration_months=req.duration_months
    )
    return result


# ─── Goals ─────────────────────────────────────────────────────────────────────

@app.post("/add_goal")
def add_goal(req: AddGoalRequest):
    monthly_required = req.goal_amount / max(req.target_months, 1)
    goal = {
        "goal_name": req.goal_name,
        "goal_amount": req.goal_amount,
        "target_months": req.target_months,
        "monthly_required": monthly_required,
    }
    db.add_user_goal(req.user_id, goal)
    return {"message": "Goal added successfully", "monthly_required": monthly_required}


@app.get("/get_goals/{user_id}")
def get_goals(user_id: str):
    goals = db.get_user_goals(user_id)
    return {"goals": goals}


@app.post("/get_goal_plan")
def goal_plan(req: GoalRequest):
    plan = sim.get_goal_plan(req.goal_amount, req.target_months)
    return plan


# ─── AI Chat ───────────────────────────────────────────────────────────────────

@app.post("/chat_with_finny")
def chat_finny(req: ChatRequest):
    profile = db.get_user_profile(req.user_id)
    if not profile:
        raise HTTPException(
            status_code=404,
            detail="User not found. Please create a profile first to chat with Finny."
        )
    db.update_chat_history(req.user_id, {"role": "user", "text": req.message})
    response_text = ai.get_financial_advice(profile, req.message)
    db.update_chat_history(req.user_id, {"role": "assistant", "text": response_text})
    return {"response": response_text}


@app.get("/get_chat_history/{user_id}")
def chat_history(user_id: str):
    return {"history": db.get_chat_history(user_id)}
