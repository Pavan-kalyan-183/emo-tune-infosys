# backend/auth.py
# from passlib.context import CryptContext
# from jose import JWTError, jwt
# from datetime import datetime, timedelta, timezone
# from pydantic import BaseModel
# import os
# from dotenv import load_dotenv
#
# load_dotenv()
#
# # --- Password Hashing ---
# pwd_context = CryptContext(schemes=["argon2"], deprecated="auto") # NEW
#
# # --- CRITICAL FIX: Truncation ---
# def verify_password(plain_password, hashed_password):
#     """Verifies a plain password against a hash, truncating the plain password if needed."""
#     try:
#         plain_password_bytes = plain_password.encode('utf-8')
#         truncated_bytes = plain_password_bytes[:72] # Truncate here
#         print(f"Verifying truncated password bytes (len={len(truncated_bytes)})") # DEBUG LINE
#         return pwd_context.verify(truncated_bytes, hashed_password)
#     except Exception as e:
#         print(f"Error during password verification: {e}")
#         return False
#
# # --- CRITICAL FIX: Truncation ---
# def get_password_hash(password):
#     """Hashes a password using bcrypt, truncating if necessary."""
#     password_bytes = password.encode('utf-8')
#     truncated_bytes = password_bytes[:72] # Truncate here
#     print(f"Hashing truncated password bytes (len={len(truncated_bytes)})") # DEBUG LINE
#     return pwd_context.hash(truncated_bytes)
#
# # --- JWT Token Handling ---
# SECRET_KEY = os.getenv("SECRET_KEY", "a_very_secretive_key_that_should_be_in_env")
# ALGORITHM = "HS256" # Corrected Algorithm
# ACCESS_TOKEN_EXPIRE_MINUTES = 30
#
# class TokenData(BaseModel):
#     username: str | None = None
#
# def create_access_token(data: dict, expires_delta: timedelta | None = None):
#     """Creates a JWT access token."""
#     to_encode = data.copy()
#     if expires_delta:
#         expire = datetime.now(timezone.utc) + expires_delta
#     else:
#         expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
#     to_encode.update({"exp": expire})
#     encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
#     return encoded_jwt
#
# def decode_access_token(token: str):
#     """Decodes a JWT access token and returns the username."""
#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
#         username: str | None = payload.get("sub")
#         if username is None:
#             return None
#         return TokenData(username=username)
#     except JWTError:
#         return None
#     except Exception as e:
#         print(f"Error decoding token: {e}")
#         return None

from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta, timezone
from pydantic import BaseModel, EmailStr
import os
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, BackgroundTasks, Body

load_dotenv()

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def get_password_hash(password):
    truncated_bytes = password.encode('utf-8')[:72]
    return pwd_context.hash(truncated_bytes)

def verify_password(plain_password, hashed_password):
    try:
        truncated_bytes = plain_password.encode('utf-8')[:72]
        return pwd_context.verify(truncated_bytes, hashed_password)
    except Exception:
        return False

SECRET_KEY = os.getenv("SECRET_KEY", "a_very_secretive_key_that_should_be_in_env")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

class TokenData(BaseModel):
    username: str | None = None

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta if expires_delta else timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> TokenData | None:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            return None
        return TokenData(username=username)  # ALWAYS returns type with .username
    except JWTError:
        return None

# ----------------------
# DB and email helpers:
from database import get_user_by_email, update_user_password

import smtplib

def send_email(to, subject, content):
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login("your@gmail.com", "your-app-password")
        message = f"Subject: {subject}\n\n{content}"
        server.sendmail("your@gmail.com", to, message)

router = APIRouter()

@router.post("/auth/forgot-password")
async def forgot_password(
    email: EmailStr = Body(..., embed=True),
    background_tasks: BackgroundTasks = None
):
    user = await get_user_by_email(email)
    if not user:
        return {"message": "If your email is registered, a reset link will be sent."}
    token = create_access_token({"sub": user["username"]}, timedelta(hours=1))
    reset_link = f"http://localhost:5173/reset-password?token={token}"
    background_tasks.add_task(send_email, email, "Password Reset", f"Click here to reset your password: {reset_link}")
    return {"message": "If your email is registered, check your inbox for the reset link."}

@router.post("/auth/reset-password")
async def reset_password(token: str = Body(...), password: str = Body(...)):
    token_data = decode_access_token(token)
    if not token_data or not token_data.username:
        raise HTTPException(status_code=400, detail="Token expired or invalid.")
    hashed_password = get_password_hash(password)
    res = await update_user_password(token_data.username, hashed_password)
    if not res:
        raise HTTPException(status_code=400, detail="Could not update password/user not found.")
    return {"message": "Password successfully reset."}
