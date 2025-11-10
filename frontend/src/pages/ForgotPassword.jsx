import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaMusic } from "react-icons/fa";
import "./LoginPage.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSent(true);
      } else {
        const data = await response.json();
        setError(data.detail || "Failed to send reset link.");
      }
    } catch (err) {
      console.error("Error sending reset email:", err);
      setError("Server error. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="music-icon">
          <FaMusic size={45} color="#ff4ff5" />
        </div>

        <h1 className="logo">
          Emo<span>Tune</span>
        </h1>
        <p className="subtitle">
          Reset your password and get back to the rhythm 🎶
        </p>

        {!sent ? (
          <form onSubmit={handleSubmit} className="form">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && <p style={{ color: "#ff6666", fontSize: "14px" }}>{error}</p>}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <span className="loader"></span> : "Send Reset Link"}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: "center", marginTop: 30 }}>
            <h3 style={{ color: "#00ffcc", marginBottom: "10px" }}>
              ✅ Reset Link Sent!
            </h3>
            <p style={{ color: "#ccc" }}>
              Please check your email for the reset instructions.
            </p>
          </div>
        )}

        <p className="footer-text" style={{ marginTop: 20 }}>
          <Link to="/login">← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
