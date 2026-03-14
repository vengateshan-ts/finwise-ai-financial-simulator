import os

# Load .env file if it exists (for local development)
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))
except ImportError:
    pass

import google.generativeai as genai

api_key = os.environ.get("GEMINI_API_KEY")
model = None

if api_key:
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
    except Exception as e:
        print(f"WARNING: Could not initialize Gemini model: {e}")
else:
    print("WARNING: GEMINI_API_KEY not set. AI features will use smart fallback responses.")


OFFLINE_TIPS = [
    "📌 Follow the **50/30/20 rule**: 50% for needs, 30% for wants, 20% for savings & investments.",
    "📌 Build an **emergency fund** equal to 3–6 months of your expenses before investing.",
    "📌 Start a **SIP** (Systematic Investment Plan) early — even ₹500/month compounds significantly over time.",
    "📌 Use **Section 80C** deductions (up to ₹1.5L/year) via ELSS, PPF, or LIC to save taxes.",
    "📌 Track every expense — awareness alone can cut unnecessary spending by 10–15%.",
]

_tip_index = 0


def get_financial_advice(user_profile: dict, question: str) -> str:
    """Generate financial advice using Gemini AI or intelligent fallback."""

    if model and api_key:
        savings_left = user_profile.get("monthly_income", 0) - user_profile.get("monthly_expenses", 0)
        prompt = f"""
You are 'Finny' — a friendly, knowledgeable financial advisor for young adults and first-time earners in India.
Your tone is encouraging, clear, and practical. Avoid complex jargon and keep responses concise (under 220 words).

User Financial Profile:
- Age: {user_profile.get("age", "N/A")}
- Monthly Income: ₹{user_profile.get("monthly_income", 0):,}
- Monthly Expenses: ₹{user_profile.get("monthly_expenses", 0):,}
- Monthly Savings Potential: ₹{savings_left:,}
- Current Savings: ₹{user_profile.get("current_savings", 0):,}

User's Question: {question}

Instructions:
- Answer the user's question directly and personally based on their profile numbers.
- Use ₹ signs for amounts.
- Use bullet points for breakdowns (e.g., budget split, investment plan).
- End with one motivating sentence.
- Do NOT use markdown headers or bold text, just plain text with bullets.
        """
        try:
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            print(f"Gemini API error: {e}")
            return _smart_fallback(user_profile, question)
    else:
        return _smart_fallback(user_profile, question)


def _smart_fallback(user_profile: dict, question: str) -> str:
    """Return intelligent offline financial advice based on user profile."""
    global _tip_index
    income = user_profile.get("monthly_income", 0)
    expenses = user_profile.get("monthly_expenses", 0)
    savings = user_profile.get("current_savings", 0)
    savings_capacity = income - expenses

    # Build personalized response
    lines = ["Hi! Finny here (running in offline mode — set your GEMINI_API_KEY for full AI). "
             "Here's what I can suggest based on your profile:\n"]

    if income > 0:
        suggested_savings = income * 0.20
        suggested_sip = income * 0.10
        lines.append(f"• Aim to save ₹{suggested_savings:,.0f}/month (20% of income).")
        lines.append(f"• Start a SIP of ₹{suggested_sip:,.0f}/month in an index fund.")

    if savings_capacity > 0:
        lines.append(f"• You have ₹{savings_capacity:,.0f} left after expenses — invest at least half!")
    elif savings_capacity <= 0:
        lines.append("• Your expenses exceed your income. Cut discretionary spending first.")

    emergency_target = expenses * 3
    if savings < emergency_target and emergency_target > 0:
        lines.append(f"• Emergency fund target: ₹{emergency_target:,.0f}. You have ₹{savings:,.0f} — keep building it!")

    # Rotate through general tips
    tip = OFFLINE_TIPS[_tip_index % len(OFFLINE_TIPS)]
    _tip_index += 1
    lines.append(f"\n{tip}")
    lines.append("\nRemember: small, consistent steps create massive financial freedom! 🚀")

    return "\n".join(lines)
