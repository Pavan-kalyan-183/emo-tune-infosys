import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";

export default function Recommender() {
  const navigate = useNavigate();
  const [emotion, setEmotion] = useState({ type: "", confidence: 0 });
  const [songs, setSongs] = useState([]);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // 🎥 Start camera
  const startCamera = async () => {
    try {
      setIsCameraOn(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Camera access error:", err);
    }
  };

  // 📸 Capture
  const captureImage = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    context.drawImage(videoRef.current, 0, 0, 320, 240);
    const base64Image = canvas.toDataURL("image/jpeg").split(",")[1];
    sendToBackend(base64Image);
  };

  // 📂 Upload
  const handleUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result.split(",")[1];
      sendToBackend(base64Data);
    };
    if (file) reader.readAsDataURL(file);
  };

  // 🚀 Send image + token
  const sendToBackend = async (base64Image) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("emoToken");
      if (!token) {
        alert("⚠️ Please log in again. Token missing.");
        navigate("/login");
        return;
      }

      const res = await axios.post(
        "http://127.0.0.1:8000/predict",
        {
          image_b64: base64Image,
          language: "english",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setEmotion({
        type: res.data.emotion,
        confidence: res.data.confidence,
      });
      setSongs(res.data.tracks || []);
    } catch (err) {
      console.error("Prediction error:", err);
      setEmotion({ type: "Error detecting emotion", confidence: 0 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d001a] via-[#1a002e] to-[#0d001a] text-white">
      {/* Navbar */}
      <header className="flex justify-between items-center bg-black/40 backdrop-blur-md px-8 py-4 border-b border-purple-700/30 shadow-lg">
        <h1 className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-blue-400 text-2xl font-bold">
          🎵 EmoTune
        </h1>
        <nav className="flex items-center gap-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-white font-semibold hover:text-pink-400 transition-all"
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate("/recommender")}
            className="text-white font-semibold bg-gradient-to-r from-pink-500 to-purple-600 px-5 py-2 rounded-full shadow-md hover:shadow-pink-600/40 transition-all"
          >
            Recommender
          </button>
        </nav>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-sm font-bold">
            {localStorage.getItem("emoUser")?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <p className="font-semibold text-sm">
              {localStorage.getItem("emoUser")}
            </p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="p-10">
        <h1 className="text-center text-3xl font-bold mb-10 text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
          Emotion Detection & Music Recommender
        </h1>

        {/* Cards Section */}
        <div className="grid md:grid-cols-3 gap-10 mb-16">
          {/* Camera */}
          <div className="bg-[#1a0033]/80 p-10 rounded-2xl border border-purple-800/30 shadow-lg flex flex-col items-center justify-between">
            {isCameraOn ? (
              <>
                <video
                  ref={videoRef}
                  width="360"
                  height="280"
                  autoPlay
                  className="rounded-lg border border-purple-700 mb-4"
                />
                <canvas ref={canvasRef} width="320" height="240" className="hidden" />
                <button
                  onClick={captureImage}
                  className="mt-4 bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-3 rounded-lg font-semibold shadow-md hover:shadow-blue-500/40 transition-all"
                >
                  📸 Capture
                </button>
              </>
            ) : (
              <>
                <div className="text-6xl text-purple-400">📷</div>
                <h2 className="text-xl font-semibold mt-4">Camera Preview</h2>
                <p className="text-gray-400 text-sm mt-2 text-center">
                  Start live emotion detection using your webcam.
                </p>
                <button
                  onClick={startCamera}
                  className="mt-6 bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-3 rounded-lg font-semibold shadow-md hover:shadow-pink-500/40 transition-all"
                >
                  🎥 Start Camera
                </button>
              </>
            )}
          </div>

          {/* Emotion */}
          <div className="bg-[#1a0033]/80 p-10 rounded-2xl border border-purple-800/30 shadow-lg flex flex-col items-center justify-center text-center">
            <div className="text-7xl text-gray-400 mb-4">🙂</div>
            <h2 className="text-2xl font-semibold mb-2">Emotion Analysis</h2>
            {loading ? (
              <p className="text-gray-400 animate-pulse">Analyzing...</p>
            ) : emotion.type ? (
              <>
                <p className="text-lg font-semibold text-pink-400 capitalize">
                  {emotion.type}
                </p>
                <p className="text-sm text-gray-400">
                  Confidence: {(emotion.confidence * 100).toFixed(2)}%
                </p>
              </>
            ) : (
              <p className="text-gray-400 text-sm">No emotion detected yet.</p>
            )}
          </div>

          {/* Upload */}
          <div className="bg-[#1a0033]/80 p-10 rounded-2xl border border-purple-800/30 shadow-lg flex flex-col items-center justify-between">
            <div className="text-6xl text-cyan-400">📤</div>
            <h2 className="text-xl font-semibold mt-4">Image Upload</h2>
            <p className="text-gray-400 text-sm mt-2 text-center">
              Upload a photo for analysis
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
              id="uploadInput"
            />
            <label
              htmlFor="uploadInput"
              className="mt-6 bg-gradient-to-r from-cyan-400 to-blue-500 px-8 py-3 rounded-lg font-semibold shadow-md hover:shadow-cyan-500/40 transition-all cursor-pointer"
            >
              ⬆️ Upload Image
            </label>
          </div>
        </div>

        {/* 🎧 Spotify-Style Music Section */}
        <div className="bg-[#120028]/80 border border-purple-800/40 rounded-3xl p-12 shadow-2xl text-center mt-16">
          <h2 className="text-3xl font-extrabold mb-10 text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 drop-shadow-[0_0_10px_rgba(255,105,180,0.6)]">
            🎧 Your Personalized Spotify Recommendations
          </h2>

          {songs.length > 0 ? (
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-12 place-items-center">
              {songs.map((song, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{
                    scale: 1.07,
                    boxShadow: "0 0 25px rgba(255, 105, 180, 0.7)",
                  }}
                  className="w-[95%] bg-[#1a0033]/70 border border-purple-700/50 rounded-3xl p-6 shadow-lg hover:shadow-pink-500/40 transition-all transform backdrop-blur-md"
                >
                  <iframe
                    src={song.embed_url}
                    width="100%"
                    height="220"
                    allow="encrypted-media"
                    className="rounded-2xl border border-pink-500/30 shadow-inner shadow-purple-500/30"
                    title={song.name}
                  ></iframe>

                  <div className="mt-5 flex flex-col items-center">
                    <p className="text-xl font-semibold text-gray-200 mb-1">
                      {song.name}
                    </p>
                    <p className="text-lg text-purple-400 font-medium">
                      {song.artist}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-lg">
              Based on your detected emotion, your top Spotify songs will appear here.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
