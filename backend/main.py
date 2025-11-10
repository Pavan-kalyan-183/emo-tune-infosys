from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Annotated
from datetime import timedelta, datetime
import os
from dotenv import load_dotenv

# --- Import project modules ---
from database import database, users, engine, metadata
from auth import (
    verify_password, get_password_hash,
    create_access_token, decode_access_token, TokenData,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

load_dotenv()
app = FastAPI()

# --- CORS setup ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Database lifecycle ---
@app.on_event("startup")
async def startup():
    metadata.create_all(bind=engine)
    await database.connect()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

# --- Pydantic Models ---
class UserCreate(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

# --- Auth setup ---
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# --- Register user ---
@app.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user: UserCreate):
    query = users.select().where(users.c.username == user.username)
    existing_user = await database.fetch_one(query)
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = get_password_hash(user.password)
    query = users.insert().values(username=user.username, hashed_password=hashed_password)
    last_record_id = await database.execute(query)
    return {"id": last_record_id, "username": user.username}

# --- Login (token) route ---
@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    query = users.select().where(users.c.username == form_data.username)
    user = await database.fetch_one(query)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(data={"sub": user["username"]}, expires_delta=access_token_expires)
    return {"access_token": access_token, "token_type": "bearer"}

# ✅ Login alias for frontend (same output as /token)
@app.post("/login", response_model=Token)
async def login_alias(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    return await login_for_access_token(form_data)

# --- AI Model Prediction ---
import tensorflow as tf, numpy as np, cv2, base64, spotipy
from spotipy.oauth2 import SpotifyClientCredentials

# Load the trained emotion detection model
model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'ml', 'emotion_model.h5'))
try:
    model = tf.keras.models.load_model(model_path)
    print(f"✅ Loaded model from {model_path}")
except Exception as e:
    print(f"❌ Failed to load model: {e}")
    model = None

# Spotify setup
CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID")
CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET")
spotify_client = None
if CLIENT_ID and CLIENT_SECRET:
    try:
        auth_manager = SpotifyClientCredentials(client_id=CLIENT_ID, client_secret=CLIENT_SECRET)
        spotify_client = spotipy.Spotify(auth_manager=auth_manager)
        print("✅ Spotify API Connected")
    except Exception as e:
        print("❌ Spotify init failed:", e)

# Emotion → genre mapping
EMOTION_GENRE_MAP = {
    'happy': 'pop',
    'sad': 'acoustic',
    'angry': 'rock',
    'neutral': 'chill',
    'surprise': 'electronic',
    'fear': 'ambient',
    'disgust': 'metal'
}
EMOTION_LABELS = ['angry', 'disgust', 'fear', 'happy', 'neutral', 'sad', 'surprise']

class PredictImageRequest(BaseModel):
    image_b64: str
    language: str

# ✅ FIXED PREDICT ROUTE (Token verification handled correctly)
@app.post("/predict")
async def predict_emotion(
    request: PredictImageRequest,
    token: Annotated[str, Depends(oauth2_scheme)]
):
    token_data = decode_access_token(token)
    if not token_data:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    if model is None:
        raise HTTPException(status_code=500, detail="AI model not loaded")

    try:
        img_data = base64.b64decode(request.image_b64)
        nparr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
        img_resized = cv2.resize(img, (48, 48))
        img_normalized = img_resized / 255.0
        img_reshaped = np.reshape(img_normalized, (1, 48, 48, 1))

        prediction = model.predict(img_reshaped, verbose=0)
        emotion = EMOTION_LABELS[np.argmax(prediction)]
        confidence = float(np.max(prediction))

        tracks = []
        if spotify_client:
            genre = EMOTION_GENRE_MAP.get(emotion, 'pop')
            results = spotify_client.search(q=f'{request.language} genre:"{genre}"', type='track', limit=5, market="US")
            for item in results['tracks']['items']:
                tracks.append({
                    'id': item['id'],
                    'name': item['name'],
                    'artist': item['artists'][0]['name'],
                    'embed_url': f"https://open.spotify.com/embed/track/{item['id']}"
                })

        return {"emotion": emotion, "confidence": confidence, "tracks": tracks}

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing request: {str(e)}")

# ✅ PASSWORD RESET SECTION (NEW)
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from jose import jwt, JWTError

SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"

# Email setup
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_USERNAME"),
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True
)

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

@app.post("/forgot-password")
async def forgot_password(req: ForgotPasswordRequest):
    query = users.select().where(users.c.username == req.email)
    user = await database.fetch_one(query)
    if not user:
        raise HTTPException(status_code=404, detail="Email not found")

    expire = datetime.utcnow() + timedelta(minutes=15)
    token = jwt.encode({"sub": req.email, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)
    reset_link = f"http://localhost:5173/reset-password?token={token}"

    message = MessageSchema(
        subject="EmoTune Password Reset",
        recipients=[req.email],
        body=f"Click this link to reset your password:\n\n{reset_link}\n\nThis link expires in 15 minutes.",
        subtype="plain",
    )

    fm = FastMail(conf)
    await fm.send_message(message)
    return {"message": "Reset link sent to your email."}

@app.post("/reset-password")
async def reset_password(req: ResetPasswordRequest):
    try:
        payload = jwt.decode(req.token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=400, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    hashed = get_password_hash(req.new_password)
    query = users.update().where(users.c.username == email).values(hashed_password=hashed)
    await database.execute(query)
    return {"message": "Password reset successful."}

# --- Root Endpoint ---
@app.get("/")
def read_root():
    return {"message": "EmoTune Backend is running!"}

# --- Include extra auth routes (if any) ---
from auth import router as auth_router
app.include_router(auth_router)
