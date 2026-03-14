# FinWise 🚀 – AI Financial Life Simulator for Young Indians

An AI-powered financial education and decision platform to help students and first-time earners practice smart financial decision-making.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **Dashboard** | Financial Health Score, savings projection chart, goal progress |
| 🤖 **Finny AI** | AI chatbot powered by Gemini for personalized financial advice |
| 🔮 **Simulator** | Compare EMI vs saving, and calculate SIP returns with charts |
| 🎯 **Goal Planner** | Set financial goals, get a month-by-month savings plan |
| 📚 **Learning** | 4 interactive modules with quizzes and progress tracking |

---

## 🛠 Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + Chart.js
- **Backend**: Python + FastAPI
- **Database**: SQLite (via Python's built-in `sqlite3`)
- **AI**: Google Gemini 1.5 Flash (optional — works offline without it)

---

## 🚀 Quick Start (Windows)

### Option 1: Use the Batch Scripts (Easiest)

1. **Start Backend**: Double-click `start_backend.bat`
2. **Start Frontend**: Double-click `start_frontend.bat` (in a second terminal)
3. Open `http://localhost:5173` in your browser

### Option 2: Manual Setup

#### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Gemini AI Setup (Optional)

For full AI features, set your Gemini API key:

1. Get a free key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Copy `backend/.env.example` → `backend/.env`
3. Edit `backend/.env`:
   ```
   GEMINI_API_KEY=your_actual_key_here
   ```
4. Restart the backend

> **Without a key**: Finny still works using a smart offline fallback that gives personalized advice based on your profile numbers.

---

## 📁 Project Structure

```
FinWise/
├── backend/
│   ├── main.py              # FastAPI app & all API routes
│   ├── database.py          # SQLite CRUD operations
│   ├── simulation_engine.py # Financial calculations (score, EMI, SIP, goals)
│   ├── ai_modules/
│   │   └── finny.py         # Gemini AI integration + offline fallback
│   ├── requirements.txt
│   └── .env.example         # API key template
│
├── frontend/
│   └── src/
│       ├── App.jsx           # Router & auth wrapper
│       ├── components/
│       │   └── Sidebar.jsx   # Navigation sidebar
│       └── pages/
│           ├── Dashboard.jsx     # Main dashboard with charts
│           ├── GoalPlanner.jsx   # Goal setting & savings plans
│           ├── Simulator.jsx     # EMI vs Save + SIP calculator
│           ├── Learning.jsx      # Modules with quizzes
│           ├── AIChat.jsx        # Chat with Finny
│           └── ProfileSetup.jsx  # Onboarding form
│
├── start_backend.bat   # Windows: start backend
├── start_frontend.bat  # Windows: start frontend
└── README.md
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/create_user_profile` | Create/update user profile |
| `GET`  | `/get_user_profile/{id}` | Fetch user profile |
| `GET`  | `/get_financial_score/{id}` | Get health score & suggestions |
| `POST` | `/run_financial_simulation` | EMI vs Save simulation |
| `POST` | `/simulate_sip` | SIP growth calculator |
| `POST` | `/add_goal` | Add a financial goal |
| `GET`  | `/get_goals/{id}` | Fetch all user goals |
| `POST` | `/get_goal_plan` | Month-by-month savings plan |
| `POST` | `/chat_with_finny` | AI chat message |
| `GET`  | `/get_chat_history/{id}` | Fetch chat history |

---

## 👥 Demo User Flow

1. → Fill profile (name, age, income ₹35,000, expenses ₹20,000, savings ₹50,000)
2. → View Dashboard: score ~72, savings chart, AI tips
3. → Goal Planner: "Buy Laptop" → ₹60,000 in 10 months → ₹6,000/month plan
4. → Simulator: EMI vs saving comparison for ₹60,000 purchase
5. → SIP Calculator: ₹2,000/month × 5 years at 12% = see growth
6. → Ask Finny: "How should I manage my salary?"
7. → Learning: Complete a module + take quiz

---

*Built for Hackathon 2026 • FinWise AI Financial Life Simulator*
