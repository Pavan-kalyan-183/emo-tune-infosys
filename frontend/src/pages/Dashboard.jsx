import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const [userName, setUserName] = useState("User");

  // ✅ Load user name from localStorage on mount
  useEffect(() => {
    const storedData = localStorage.getItem("userData");
    if (storedData) {
      const user = JSON.parse(storedData);
      setUserName(user.name || "User");
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d001a] via-[#1a002e] to-[#0d001a] text-white">
      {/* ✅ Navbar shared globally */}
      <Navbar />

      {/* Welcome Section */}
      <main className="p-12">
        <div className="bg-[#120028]/80 border border-purple-800/30 rounded-3xl p-12 shadow-[0_0_30px_rgba(163,53,238,0.25)] flex justify-between items-center">
          <div>
            <h1 className="text-5xl font-extrabold leading-snug">
              Welcome back,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
                {userName}!
              </span>{" "}
              👋
            </h1>
            <p className="mt-6 text-gray-300 max-w-2xl leading-relaxed text-lg">
              Discover music that matches your emotions. Let AI analyze your
              feelings and curate the perfect soundtrack for your mood — powered
              by intelligent emotion recognition and Spotify integration.
            </p>
            <button
              onClick={() => (window.location.href = "/recommender")}
              className="mt-8 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold px-8 py-4 rounded-lg shadow-lg hover:shadow-pink-500/40 transition-all text-lg"
            >
              🎭 Start Emotion Detection
            </button>
          </div>
          <Sparkles className="w-40 h-40 text-pink-400 animate-pulse" />
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-10 mt-12">
          {[
            {
              title: "Live Emotion Detection",
              desc: "Use your webcam for real-time emotion analysis and facial expression recognition.",
              icon: "📸",
            },
            {
              title: "AI-Powered Analysis",
              desc: "Advanced CNN model trained on thousands of expressions for accurate emotion classification.",
              icon: "🧠",
            },
            {
              title: "Spotify Integration",
              desc: "Enjoy song recommendations from Spotify based on your detected emotion.",
              icon: "🎵",
            },
            {
              title: "Voice & Text Insights",
              desc: "Analyze tone and sentiment in your voice or text for full emotional understanding.",
              icon: "💬",
            },
            {
              title: "Real-Time Dashboard",
              desc: "Monitor emotions, accuracy, and song matches through an interactive dashboard.",
              icon: "⚡",
            },
            {
              title: "Multi-Language Support",
              desc: "Use EmoTune globally with multi-language emotion detection tuned for cultural differences.",
              icon: "🌍",
            },
          ].map((card, index) => (
            <div
              key={index}
              className="bg-[#1a0033]/80 border border-purple-800/30 rounded-3xl py-14 px-10 min-h-[280px] shadow-[0_0_30px_rgba(163,53,238,0.25)] hover:shadow-[0_0_45px_rgba(255,0,128,0.4)] transition-all"
            >
              <p className="text-5xl mb-4">{card.icon}</p>
              <h2 className="text-2xl font-semibold mb-3">{card.title}</h2>
              <p className="text-gray-400 text-base">{card.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
