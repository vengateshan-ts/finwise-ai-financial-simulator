import math


# ─── Financial Health Score ────────────────────────────────────────────────────

def calculate_financial_score(income: float, expenses: float, savings: float) -> dict:
    if income <= 0:
        return {
            "score": 0,
            "label": "Critical",
            "color": "red",
            "suggestions": ["Income must be greater than zero."]
        }

    savings_ratio = (income - expenses) / income
    target_savings_ratio = 0.20  # 20%

    score = 50

    # Savings ratio contribution (up to +30)
    if savings_ratio >= target_savings_ratio:
        score += 30
    elif savings_ratio > 0:
        score += int(30 * (savings_ratio / target_savings_ratio))

    # Emergency fund contribution (3 months target, up to +20)
    emergency_target = expenses * 3
    if emergency_target > 0:
        if savings >= emergency_target:
            score += 20
        else:
            score += int(20 * (savings / emergency_target))

    score = max(0, min(100, score))

    # Determine label & color
    if score >= 80:
        label, color = "Excellent", "green"
    elif score >= 60:
        label, color = "Good", "teal"
    elif score >= 40:
        label, color = "Fair", "yellow"
    else:
        label, color = "Needs Work", "red"

    suggestions = []
    if savings_ratio < 0.10:
        suggestions.append("Reduce unnecessary spending to increase your monthly savings.")
    if savings_ratio < 0.20:
        suggestions.append("Try to save at least 20% of your income every month.")
    if savings < expenses:
        suggestions.append("Prioritize building an emergency fund of at least 1 month of expenses.")
    if savings < expenses * 3:
        suggestions.append(f"Aim for an emergency fund of ₹{expenses * 3:,.0f} (3 months of expenses).")
    if score >= 80:
        suggestions.append("Great job! Consider starting SIP investments to grow your wealth.")

    return {
        "score": score,
        "label": label,
        "color": color,
        "savings_ratio_pct": round(savings_ratio * 100, 1),
        "suggestions": suggestions,
    }


# ─── EMI vs Save Simulation ───────────────────────────────────────────────────

def simulate_options(income: float, goal_amount: float, current_savings: float) -> dict:
    # Option A: Save monthly (15% of income)
    monthly_savings_capacity = income * 0.15
    months_to_save = math.ceil(goal_amount / monthly_savings_capacity) if monthly_savings_capacity > 0 else 999
    cumulative = [round(monthly_savings_capacity * i, 2) for i in range(1, min(25, months_to_save + 2))]
    option_a = {
        "title": "Save Monthly",
        "description": f"Save ₹{monthly_savings_capacity:,.0f}/month (15% of income).",
        "time_required_months": months_to_save,
        "interest_paid": 0,
        "impact": "No interest paid – forces patience and discipline.",
        "chart_labels": [f"Month {i}" for i in range(1, len(cumulative) + 1)],
        "chart_data": cumulative,
    }

    # Option B: EMI at 12% per annum for 12 months
    emi_months = 12
    monthly_rate = 0.12 / 12
    monthly_emi = goal_amount * (monthly_rate * (1 + monthly_rate) ** emi_months) / \
                  ((1 + monthly_rate) ** emi_months - 1)
    total_payable = monthly_emi * emi_months
    interest_paid = total_payable - goal_amount
    remaining = [round(total_payable - (monthly_emi * i), 2) for i in range(1, emi_months + 1)]
    option_b = {
        "title": "Buy with EMI",
        "description": f"Pay ₹{monthly_emi:,.0f}/month for 12 months at 12% p.a.",
        "time_required_months": emi_months,
        "interest_paid": round(interest_paid, 2),
        "impact": f"Immediate purchase but costs ₹{interest_paid:,.0f} extra. "
                  f"EMI is {monthly_emi / income * 100:.1f}% of your income.",
        "chart_labels": [f"Month {i}" for i in range(1, emi_months + 1)],
        "chart_data": remaining,
    }

    return {"option_a": option_a, "option_b": option_b}


# ─── SIP Simulator ────────────────────────────────────────────────────────────

def simulate_sip(monthly_amount: float, annual_return_rate: float, duration_months: int) -> dict:
    """
    Simulate SIP returns using the standard compound interest formula for SIP:
    M = P × [(1 + r)^n - 1] / r × (1 + r)
    where r = monthly rate, n = number of months
    """
    monthly_rate = annual_return_rate / 100 / 12
    invested_series = []
    value_series = []
    total_invested = 0.0
    total_value = 0.0

    for month in range(1, duration_months + 1):
        total_invested += monthly_amount
        # FV of a monthly SIP after `month` months
        if monthly_rate > 0:
            total_value = monthly_amount * (((1 + monthly_rate) ** month - 1) / monthly_rate) * (1 + monthly_rate)
        else:
            total_value = total_invested
        invested_series.append(round(total_invested, 2))
        value_series.append(round(total_value, 2))

    returns_earned = total_value - total_invested

    return {
        "monthly_amount": monthly_amount,
        "duration_months": duration_months,
        "annual_return_rate": annual_return_rate,
        "total_invested": round(total_invested, 2),
        "maturity_value": round(total_value, 2),
        "returns_earned": round(returns_earned, 2),
        "chart_labels": [f"Month {i}" for i in range(1, duration_months + 1)],
        "invested_series": invested_series,
        "value_series": value_series,
    }


# ─── Goal Plan ────────────────────────────────────────────────────────────────

def get_goal_plan(goal_amount: float, target_months: int) -> dict:
    if target_months <= 0:
        target_months = 1
    monthly_required = goal_amount / target_months
    # Month-by-month projected savings
    chart_labels = [f"Month {i}" for i in range(1, target_months + 1)]
    chart_data = [round(monthly_required * i, 2) for i in range(1, target_months + 1)]
    return {
        "monthly_savings_required": round(monthly_required, 2),
        "total_goal": goal_amount,
        "target_months": target_months,
        "chart_labels": chart_labels,
        "chart_data": chart_data,
    }
