// src/config.js
// 🔧 Konfigurasi utama untuk koneksi ke backend dan helper API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

// 🔒 Helper untuk ambil token dari localStorage
export const getAuthToken = () => {
  return localStorage.getItem("token");
};

// 🚀 Helper universal untuk fetch ke backend
export const apiRequest = async (endpoint, method = "GET", body = null, requiresAuth = false) => {
  const headers = { "Content-Type": "application/json" };

  // Tambahkan token JWT bila endpoint butuh autentikasi
  if (requiresAuth) {
    const token = getAuthToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body) options.body = JSON.stringify(body);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request gagal");
    }

    return data;
  } catch (error) {
    console.error("❌ API Error:", error.message);
    throw error;
  }
};

// 💡 Fungsi spesifik untuk login admin
export const loginAdmin = async (username, password) => {
  const res = await apiRequest("/admin/login", "POST", { username, password });
  if (res.token) {
    localStorage.setItem("token", res.token);
  }
  return res;
};

// 💡 Fungsi spesifik untuk ganti password admin
export const changeAdminPassword = async (oldPassword, newPassword) => {
  return await apiRequest(
    "/admin/change-password",
    "POST",
    { oldPassword, newPassword },
    true
  );
};

// 💡 Fungsi untuk generate API key baru
export const generateApiKey = async () => {
  return await apiRequest("/key/generate", "POST", {}, true);
};

// 💡 Fungsi untuk ambil semua API key
export const getAllApiKeys = async () => {
  return await apiRequest("/key/list", "GET", null, true);
};

// 💡 Fungsi untuk hapus API key
export const deleteApiKey = async (id) => {
  return await apiRequest(`/key/delete/${id}`, "DELETE", null, true);
};

// 💡 Fungsi untuk toggle status aktif/nonaktif API key
export const toggleApiKeyStatus = async (id) => {
  return await apiRequest(`/key/toggle/${id}`, "PATCH", null, true);
};

// 🔓 Logout admin
export const logoutAdmin = () => {
  localStorage.removeItem("token");
};

// 🌍 Export default config
const config = {
  API_BASE_URL,
};

export default config;
