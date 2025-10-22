// Backend/middlewares/validateApiKey.js
import ApiKey from "../models/ApiKey.js";

export const validateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.header("x-api-key");

    if (!apiKey) {
      return res.status(401).json({ message: "API key tidak ditemukan di header." });
    }

    const keyData = await ApiKey.findOne({ key: apiKey });

    if (!keyData) {
      return res.status(403).json({ message: "API key tidak valid." });
    }

    if (!keyData.active) {
      return res.status(403).json({ message: "API key sudah dinonaktifkan." });
    }

    // lanjut ke endpoint berikutnya
    req.apiKey = keyData;
    next();
  } catch (err) {
    console.error("Error validasi API key:", err);
    res.status(500).json({ message: "Terjadi kesalahan server." });
  }
};
