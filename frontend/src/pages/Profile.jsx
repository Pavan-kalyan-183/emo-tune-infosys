import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaEdit, FaSave, FaHome } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: "User",
    email: "example@gmail.com",
    avatar: "https://cdn-icons-png.flaticon.com/512/921/921071.png",
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("userData");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const handleSave = () => {
    localStorage.setItem("userData", JSON.stringify(user));
    setEditing(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d001a] via-[#1a002e] to-[#0d001a] flex flex-col items-center justify-center text-white px-6">
      <div className="w-full max-w-lg bg-[#1a002e] p-8 rounded-2xl shadow-[0_0_40px_rgba(163,0,255,0.4)] relative">
        
        {/* 🔙 Back Button */}
        <button
          onClick={() => navigate("/dashboard")}
          className="absolute top-4 left-4 text-gray-400 hover:text-white flex items-center"
        >
          <FaArrowLeft className="mr-2" /> Back to Home
        </button>

        <h2 className="text-3xl font-bold text-center mb-8 text-purple-400">My Profile</h2>

        {/* 🖼️ Profile Picture */}
        <div className="flex flex-col items-center mb-6">
          <label htmlFor="avatar-upload" className="cursor-pointer">
            <img
              src={user.avatar}
              alt="Profile"
              className="w-28 h-28 rounded-full border-4 border-purple-600 shadow-[0_0_25px_rgba(255,0,255,0.5)] object-cover"
            />
            {editing && (
              <input
                type="file"
                id="avatar-upload"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            )}
          </label>
        </div>

        {/* 📝 User Info */}
        <div className="space-y-5">
          <div>
            <label className="block text-gray-400 mb-2">Name</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-lg bg-[#0d001a] border border-[#2a0049] focus:ring-2 focus:ring-purple-500 outline-none"
              value={user.name}
              disabled={!editing}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">Email</label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg bg-[#0d001a] border border-[#2a0049] focus:ring-2 focus:ring-purple-500 outline-none"
              value={user.email}
              disabled={!editing}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
            />
          </div>
        </div>

        {/* 🎛️ Buttons */}
        <div className="flex justify-center mt-8 space-x-4">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center bg-gradient-to-r from-[#a100ff] to-[#ff00c8] px-6 py-2 rounded-lg shadow-lg hover:scale-105 transition-all duration-300"
            >
              <FaEdit className="mr-2" /> Edit Profile
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="flex items-center bg-green-500 px-6 py-2 rounded-lg text-black font-semibold shadow-lg hover:scale-105 transition-all duration-300"
            >
              <FaSave className="mr-2" /> Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
