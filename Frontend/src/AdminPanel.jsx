import React, { useEffect, useState } from "react";
import {
  getAllApiKeys,
  generateApiKey,
  deleteApiKey,
  toggleApiKeyStatus,
  logoutAdmin,
} from "./config";
import { useNavigate } from "react-router-dom";
import { Plus, Trash, Power, LogOut, RefreshCw } from "lucide-react";

const AdminPanel = ({ onLogout }) => {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const data = await getAllApiKeys();
      setKeys(data.keys || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleGenerateKey = async () => {
    await generateApiKey();
    fetchKeys();
  };

  const handleDelete = async (id) => {
    await deleteApiKey(id);
    fetchKeys();
  };

  const handleToggle = async (id) => {
    await toggleApiKeyStatus(id);
    fetchKeys();
  };

  const handleLogout = () => {
    logoutAdmin();
    onLogout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">⚙️ API Key Admin Panel</h1>
          <div className="flex space-x-3">
            <button
              onClick={handleGenerateKey}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
            >
              <Plus size={18} /> Generate Key
            </button>
            <button
              onClick={() => navigate("/change-password")}
              className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
            >
              Change Password
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-600"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12 text-gray-600">
            <RefreshCw className="animate-spin mr-2" /> Loading...
          </div>
        ) : (
          <table className="w-full text-left border border-gray-200">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 border-b">API Key</th>
                <th className="p-3 border-b">Status</th>
                <th className="p-3 border-b text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center py-6 text-gray-500">
                    Belum ada API Key.
                  </td>
                </tr>
              ) : (
                keys.map((k) => (
                  <tr key={k._id} className="hover:bg-gray-50">
                    <td className="p-3 border-b font-mono text-sm">{k.key}</td>
                    <td className="p-3 border-b">
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          k.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {k.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3 border-b text-right">
                      <button
                        onClick={() => handleToggle(k._id)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        <Power size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(k._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
