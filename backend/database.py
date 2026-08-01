import sqlite3
import time
from typing import List, Dict, Any

import os
DB_PATH = "/tmp/history.db" if os.environ.get("VERCEL") else "history.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            query TEXT NOT NULL,
            report TEXT NOT NULL,
            paid_by TEXT,
            timestamp INTEGER NOT NULL
        )
    """)
    conn.commit()
    conn.close()

def log_request(query: str, report: str, paid_by: str | None = None):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO requests (query, report, paid_by, timestamp) VALUES (?, ?, ?, ?)",
        (query, report, paid_by, int(time.time()))
    )
    conn.commit()
    conn.close()

def get_recent_history(limit: int = 20) -> List[Dict[str, Any]]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, query, report, paid_by, timestamp FROM requests ORDER BY timestamp DESC LIMIT ?",
        (limit,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]
