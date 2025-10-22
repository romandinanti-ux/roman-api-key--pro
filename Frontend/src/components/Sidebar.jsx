import React from "react";
import { Key, LogOut, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Sidebar({ darkMode, toggleDarkMode }) {
  const navigate = useNavigate();

  return (
    <div className="w-64 h-screen bg-white dark:bg-gray-900 shadow-md flex flex-col p-4">
      <h1 className="text-2xl font-bold text-blue-600 mb-8 flex items-center gap-2">
        <Key className="w-6 h-6" /> Admin Panel
      </h1>

      <nav className="flex-1">
        <ul className="space-y-2">
          <li>
            <button
              onClick={() => navigate("/admin")}
              className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              Dashboard
            </button>
          </li>
          <li>
            <button
              onClick={() => navigate("/change-password")}
              className="w-full text-left px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition flex items-center gap-2"
            >
              <Lock className="w-4 h-4" /> Change Password
            </button>
          </li>
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-2">
        <button
          onClick={toggleDarkMode}
          className="w-full px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
        >
          Toggle {darkMode ? "Light" : "Dark"} Mode
        </button>
        <button
          onClick={() => {
            localStorage.removeItem("token");
            navigate("/");
          }}
          className="w-full px-3 py-2 rounded bg-red-500 text-white hover:bg-red-600 transition flex items-center gap-2 justify-center"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );
}
