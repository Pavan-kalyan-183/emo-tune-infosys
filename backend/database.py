# backend/database.py
import databases
import sqlalchemy
import os
from dotenv import load_dotenv

load_dotenv()

# Read from env with a fallback
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./users.db")

database = databases.Database(DATABASE_URL)
metadata = sqlalchemy.MetaData()

# User table definition (keep this)
users = sqlalchemy.Table(
    "users",
    metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("username", sqlalchemy.String, unique=True, index=True),
    sqlalchemy.Column("hashed_password", sqlalchemy.String),
)

# --- Create a synchronous engine for metadata/table creation ---
# Derive a sync URL from the async one if needed
if DATABASE_URL.startswith("sqlite+aiosqlite://"):
    sync_db_url = DATABASE_URL.replace("+aiosqlite", "")
else:
    # Fallback: allow override or assume the same URL is usable for sync ops
    sync_db_url = os.getenv("SYNC_DATABASE_URL", DATABASE_URL)

engine = sqlalchemy.create_engine(sync_db_url, connect_args={"check_same_thread": False})

# Auto-create tables in development only (optional)
if os.getenv("ENV", "development") == "development":
    metadata.create_all(engine)

# --- DB helper functions ---
async def get_user_by_email(email: str):
    query = users.select().where(users.c.username == email)
    return await database.fetch_one(query)

async def update_user_password(email: str, new_hashed: str):
    query = users.update().where(users.c.username == email).values(hashed_password=new_hashed)
    return await database.execute(query)