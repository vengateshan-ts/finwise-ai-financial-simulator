import sqlite3
import json
import os
from typing import Dict, Any, List, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "finwise.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the SQLite database and create all tables."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id     TEXT PRIMARY KEY,
            name        TEXT NOT NULL,
            age         INTEGER,
            monthly_income   REAL DEFAULT 0,
            monthly_expenses REAL DEFAULT 0,
            current_savings  REAL DEFAULT 0,
            created_at  TEXT DEFAULT (datetime('now'))
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS goals (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id     TEXT NOT NULL,
            goal_name   TEXT NOT NULL,
            goal_amount REAL NOT NULL,
            target_months INTEGER NOT NULL,
            monthly_required REAL NOT NULL,
            created_at  TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history (
            id      INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            role    TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
    """)

    conn.commit()
    conn.close()


# ── User Profile ──────────────────────────────────────────────


def save_user_profile(user_id: str, profile_data: Dict[str, Any]):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO users (user_id, name, age, monthly_income, monthly_expenses, current_savings)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            name             = excluded.name,
            age              = excluded.age,
            monthly_income   = excluded.monthly_income,
            monthly_expenses = excluded.monthly_expenses,
            current_savings  = excluded.current_savings
    """, (
        user_id,
        profile_data.get("name"),
        profile_data.get("age"),
        profile_data.get("monthly_income", 0),
        profile_data.get("monthly_expenses", 0),
        profile_data.get("current_savings", 0),
    ))
    conn.commit()
    conn.close()


def get_user_profile(user_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None


def update_user_profile(user_id: str, updates: Dict[str, Any]):
    """Partial update of a user profile."""
    conn = get_connection()
    cursor = conn.cursor()
    allowed = ["name", "age", "monthly_income", "monthly_expenses", "current_savings"]
    set_clauses = ", ".join(f"{k} = ?" for k in updates if k in allowed)
    values = [v for k, v in updates.items() if k in allowed]
    if not set_clauses:
        conn.close()
        return
    values.append(user_id)
    cursor.execute(f"UPDATE users SET {set_clauses} WHERE user_id = ?", values)
    conn.commit()
    conn.close()


# ── Goals ─────────────────────────────────────────────────────


def add_user_goal(user_id: str, goal: Dict[str, Any]):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO goals (user_id, goal_name, goal_amount, target_months, monthly_required)
        VALUES (?, ?, ?, ?, ?)
    """, (
        user_id,
        goal.get("goal_name", "My Goal"),
        goal.get("goal_amount", 0),
        goal.get("target_months", 12),
        goal.get("monthly_required", 0),
    ))
    conn.commit()
    conn.close()


def get_user_goals(user_id: str) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── Chat History ──────────────────────────────────────────────


def update_chat_history(user_id: str, message: Dict[str, str]):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO chat_history (user_id, role, message)
        VALUES (?, ?, ?)
    """, (user_id, message.get("role"), message.get("text")))
    conn.commit()
    conn.close()


def get_chat_history(user_id: str) -> List[Dict[str, str]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT role, message AS text FROM chat_history WHERE user_id = ? ORDER BY created_at ASC",
        (user_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]
