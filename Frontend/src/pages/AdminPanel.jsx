import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, formatDate } from "../config";
import { Trash2, Key, RefreshCw, LogOut, Lock } from "lucide-react";

export default function AdminPanel() {
  const [keys, setKeys] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // ===========================
  // Fetch semua API key
  // ===========================
  const fetchKeys = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/key/list");
      const data = await res.json();
      if (res.ok) setKeys(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===========================
  // Generate API key baru
  // ===========================
  const generateKey = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/key/generate", { method: "POST" });
      const data = await res.json();
      if (res.ok) setMessage(`API Key baru: ${data.key}`);
      else setMessage(data.message);
      fetchKeys();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===========================
  // Toggle aktif/nonaktif
  // ===========================
  const toggleKey = async (id) => {
    await apiFetch(`/key/toggle/${id}`, { method: "PATCH" });
    fetchKeys();
  };

  // ===========================
  // Hapus API key
  // ===========================
  const deleteKey = async (id) => {
    await apiFetch(`/key/delete/${id}`, { method: "DELETE" });
    fetchKeys();
  };

  // ===========================
  // Logout
  // ===========================
  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Key className="w-6 h-6 text-blue-600" /> Admin Dashboard
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/change-password")}
            className="flex items-center gap-1 bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition"
          >
            <Lock className="w-4 h-4" /> Ganti Password
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-1 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Generate Key */}
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={generateKey}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          <RefreshCw className="w-4 h-4 animate-spin-slow" /> Generate API Key
        </button>
        {message && <span className="text-green-700 font-medium">{message}</span>}
      </div>

      {/* Table API Keys */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">ID</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">API Key</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Created At</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {keys.length === 0 && !loading && (
              <tr>
                <td colSpan="5" className="text-center py-4 text-gray-500">
                  Tidak ada API Key
                </td>
              </tr>
            )}
            {keys.map((key) => (
              <tr key={key.id}>
                <td className="px-4 py-2">{key.id}</td>
                <td className="px-4 py-2 font-mono text-sm truncate max-w-xs">{key.key}</td>
                <td className="px-4 py-2">
                  {key.active ? (
                    <span className="text-green-600 font-medium">Aktif ✅</span>
                  ) : (
                    <span className="text-red-600 font-medium">Nonaktif ❌</span>
                  )}
                </td>
                <td className="px-4 py-2">{formatDate(key.created_at)}</td>
                <td className="px-4 py-2 flex gap-2">
                  <button
                    onClick={() => toggleKey(key.id)}
                    className="flex items-center gap-1 bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 transition"
                  >
                    Toggle
                  </button>
                  <button
                    onClick={() => deleteKey(key.id)}
                    className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                  >
                    <Trash2 className="w-4 h-4" /> Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="p-4 text-center text-gray-500">Loading...</p>}
      </div>
    </div>
  );
}
