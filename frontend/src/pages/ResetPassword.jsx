import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaMusic } from "react-icons/fa";
import "./LoginPage.css";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // ✅ Extract token from query string (?token=xyz)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tokenFromURL = params.get("token");
    if (tokenFromURL) setToken(tokenFromURL);
  }, [location]);

  const handleReset = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => navigate("/login"), 2500);
      } else {
        const data = await response.json();
        setError(data.detail || "Failed to reset password.");
      }
    } catch (err) {
      console.error("Error resetting password:", err);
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
        <p className="subtitle">Set a new password 🔒</p>

        {!success ? (
          <form onSubmit={handleReset} className="form">
            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {error && <p style={{ color: "#ff6666", fontSize: "14px" }}>{error}</p>}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <span className="loader"></span> : "Reset Password"}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: "center", marginTop: 30 }}>
            <h3 style={{ color: "#00ffcc", marginBottom: "10px" }}>
              ✅ Password Reset Successful!
            </h3>
            <p style={{ color: "#ccc" }}>Redirecting to login...</p>
          </div>
        )}

        <p className="footer-text" style={{ marginTop: 20 }}>
          <Link to="/login">← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
