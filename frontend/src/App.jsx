import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import LoginPage from "./pages/LoginPage";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Recommender from "./pages/Recommender";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword"; // ✅ Newly added
import Profile from "./pages/Profile";

// Styles
import "./styles/global.css";
import "./styles/App.css";

const App = () => {
  return (
    <Routes>
      {/* Redirect base path */}
      <Route path="/" element={<Navigate to="/login" />} />

      {/* Auth Pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
 {/* ✅ New route */}

      {/* Main Pages */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/recommender" element={<Recommender />} />
      <Route path="/profile" element={<Profile />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default App;
