# EmoTune – Emotion-Based Music Recommendation System

EmoTune is an AI-powered music recommendation system that detects human emotions through facial expressions and recommends music based on the user's detected mood.

The application combines **Deep Learning, Computer Vision, and Music Recommendation** to provide a personalized music-listening experience. Users can capture their facial expressions using a webcam or upload an image to detect their emotions and receive suitable music recommendations.

## Features

- **Emotion Detection:** Recognizes seven emotions: Happy, Sad, Angry, Fear, Surprise, Neutral, and Disgust.
- **Webcam Detection:** Captures facial expressions through a webcam.
- **Image Upload:** Supports uploading images for emotion recognition.
- **Mood-Based Music Recommendations:** Suggests songs based on detected emotions.
- **Spotify Integration:** Provides music recommendations through Spotify.
- **User Authentication:** Includes login and signup functionality.
- **Interactive Dashboard:** Displays detected emotions and recommended songs.

## How It Works

The application follows this workflow:

```text
User
  |
  v
Webcam / Image Upload
  |
  v
Face Detection
  |
  v
CNN Emotion Detection Model
  |
  v
Emotion Prediction
  |
  v
Mood Mapping
  |
  v
Music Recommendation
  |
  v
Spotify
```

### Example

```text
Facial Expression: Smiling Face
        |
        v
Detected Emotion: Happy
        |
        v
Mood-Based Music
        |
        v
Music Recommendations
```

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS, JSX |
| Programming Languages | Python, JavaScript |
| Backend | FastAPI |
| Deep Learning | TensorFlow, Keras, CNN |
| Computer Vision | Facial Emotion Recognition |
| Dataset | FER2013 |
| Music Integration | Spotify API |
| Development Tools | VS Code, Git, GitHub, Postman |

## Emotion Detection Model

EmoTune uses a **Convolutional Neural Network (CNN)** trained on the FER2013 dataset to recognize human emotions from facial images.

### Supported Emotions

| Emotion | Description |
|---|---|
| Happy | Happy facial expression |
| Sad | Sad facial expression |
| Angry | Angry facial expression |
| Fear | Fearful facial expression |
| Surprise | Surprised facial expression |
| Neutral | Neutral facial expression |
| Disgust | Disgusted facial expression |

### Machine Learning Pipeline

```text
FER2013 Dataset
       |
       v
Data Preprocessing
       |
       v
Image Resizing
       |
       v
Normalization
       |
       v
CNN Model
       |
       v
Model Training
       |
       v
Model Evaluation
       |
       v
emotion_model.h5
       |
       v
Emotion Prediction
```

## Project Architecture

The application consists of two major components:

### 1. Frontend

- React.js
- Vite
- Tailwind CSS
- JavaScript
- JSX

### 2. Backend

- Python
- FastAPI
- TensorFlow
- Keras
- CNN Emotion Detection Model

## Project Structure

```text
EmoTune/
|
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Recommender.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── main.py
│   ├── emotion_model.h5
│   ├── requirements.txt
│   └── ...
│
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git
- Spotify API credentials

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/EmoTune.git

cd EmoTune
```

### 2. Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
venv\Scripts\activate
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

## Environment Configuration

Create a `.env` file to store Spotify API credentials:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
```

**Security Note:** Never expose API keys, passwords, or secret credentials in public GitHub repositories.

## Main Application Modules

| Module | Functionality |
|---|---|
| Login & Signup | User registration and authentication |
| Dashboard | Main application interface |
| Emotion Detection | Webcam and image-based emotion recognition |
| Music Recommendation | Mood-based song recommendations |
| Spotify Integration | Music recommendations through Spotify |

## Future Enhancements

- Personalized music playlists.
- Improved emotion recognition accuracy.
- Mobile application support.
- Voice-based emotion detection.
- User mood history and analytics.
- AI-powered personalized recommendations.
- Integration with multiple music platforms.
- Favorite and save recommended songs.

## Developer

**Pavan Kalyan**

B.Tech – Information Technology  
Vasireddy Venkatadri Institute of Technology (VVIT)

## License

This project is developed for educational and academic purposes.

---

## EmoTune

> "Let your emotions choose your music."

If you find this project interesting, consider giving the repository a star.
