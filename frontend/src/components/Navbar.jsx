import React, { useState, useRef, useEffect } from "react";
import { FaMusic, FaCamera, FaUser, FaSignOutAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const Navbar = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userData, setUserData] = useState({
    name: "User",
    email: "example@gmail.com",
    avatar: "https://cdn-icons-png.flaticon.com/512/921/921071.png",
  });

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // 🧠 Load user data from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("userData");
    if (storedUser) {
      setUserData(JSON.parse(storedUser));
    }
  }, []);

  // 🧠 Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🚀 Logout Function with Toast + Redirect
  const handleLogout = () => {
    localStorage.removeItem("userData"); // clear user data
    toast.success("Logout successful 👋", {
      duration: 1500,
      style: {
        background: "#1a002e",
        color: "#fff",
        border: "1px solid #a100ff",
      },
      iconTheme: {
        primary: "#a100ff",
        secondary: "#fff",
      },
    });

    setTimeout(() => {
      navigate("/login");
    }, 1500);
  };

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <nav className="w-full bg-[#0a0014] flex items-center justify-between px-12 py-5 border-b border-[#2a0049] shadow-[0_0_25px_rgba(163,0,255,0.3)]">
        {/* 🎵 Left - Logo */}
        <div className="flex items-center space-x-3">
          <FaMusic className="text-pink-500 text-3xl" />
          <h1 className="text-3xl font-extrabold tracking-wide">
            <span className="text-pink-500">Emo</span>
            <span className="text-purple-400">Tune</span>
          </h1>
        </div>

        {/* 🧭 Center - Navigation Buttons */}
        <div className="flex items-center space-x-10">
          <Link
            to="/dashboard"
            className="text-lg font-semibold px-5 py-2 rounded-xl bg-gradient-to-r from-[#a100ff] to-[#ff00c8] text-white shadow-[0_0_20px_rgba(255,0,255,0.6)] transition-transform hover:scale-105"
          >
            Dashboard
          </Link>

          <Link
            to="/recommender"
            className="flex items-center text-lg font-semibold text-purple-300 hover:text-white transition-all duration-200"
          >
            <FaCamera className="mr-2 text-xl" /> Recommender
          </Link>
        </div>

        {/* 👤 Right - User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-3 focus:outline-none"
          >
            <img
              src={userData.avatar}
              alt="profile"
              className="w-12 h-12 rounded-full border-2 border-purple-600 hover:shadow-[0_0_15px_#b000ff] transition-all duration-300 object-cover"
            />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-white">
                {userData.name}
              </h3>
              <p className="text-sm text-gray-400">{userData.email}</p>
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-4 w-56 bg-[#1a002e] border border-[#2a0049] rounded-xl shadow-[0_0_20px_rgba(176,0,255,0.3)] p-3 animate-fadeIn z-50">
              <div className="px-3 py-2 border-b border-[#2a0049] mb-2">
                <h4 className="text-white font-semibold text-base">
                  {userData.name}
                </h4>
                <p className="text-gray-400 text-sm">{userData.email}</p>
              </div>

              <Link
                to="/profile"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-white hover:bg-[#00c8ff] hover:text-black transition-all duration-200"
                onClick={() => setDropdownOpen(false)}
              >
                <FaUser /> <span>Profile</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 mt-2 rounded-lg text-red-500 hover:bg-red-600 hover:text-white transition-all duration-200 w-full"
              >
                <FaSignOutAlt /> <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
