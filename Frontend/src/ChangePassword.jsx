import React, { useState } from "react";
import { changeAdminPassword } from "./config";
import { useNavigate } from "react-router-dom";

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await changeAdminPassword(oldPassword, newPassword);
      setMessage("✅ Password berhasil diubah!");
      setTimeout(() => navigate("/admin"), 1500);
    } catch (err) {
      setMessage("❌ Gagal mengubah password!");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-semibold text-center mb-6">🔒 Ganti Password</h2>
        {message && (
          <p
            className={`text-center mb-4 ${
              message.includes("✅") ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
        <form onSubmit={handleChangePassword} className="space-y-4">
          <input
            type="password"
            placeholder="Password Lama"
            className="w-full border p-2 rounded-lg"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password Baru"
            className="w-full border p-2 rounded-lg"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
          >
            Simpan Perubahan
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
