#!/usr/bin/env python3
"""
Add JSON-capable columns to health_records for record_type, data, and predictions.
Safe to run multiple times; skips if columns already exist.
"""
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parents[1] / "smart_health.db"

DDL_STATEMENTS = [
	("record_type", "ALTER TABLE health_records ADD COLUMN record_type VARCHAR(50)"),
	("data", "ALTER TABLE health_records ADD COLUMN data TEXT"),
	("predictions", "ALTER TABLE health_records ADD COLUMN predictions TEXT"),
]

def column_exists(cursor, table: str, column: str) -> bool:
	cursor.execute(f"PRAGMA table_info({table})")
	cols = [row[1] for row in cursor.fetchall()]
	return column in cols


def migrate():
	print(f"Using database: {DB_PATH}")
	conn = sqlite3.connect(str(DB_PATH))
	cur = conn.cursor()
	try:
		for col, ddl in DDL_STATEMENTS:
			if not column_exists(cur, "health_records", col):
				print(f"Adding column: {col}")
				cur.execute(ddl)
			else:
				print(f"Column already exists: {col}")
		conn.commit()
		print("Migration completed successfully.")
	finally:
		conn.close()

if __name__ == "__main__":
	migrate() 