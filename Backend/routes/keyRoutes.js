// routes/keyRoutes.js
import express from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const router = express.Router();

// === MongoDB Schema untuk API Keys ===
const apiKeySchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  owner: { type: String, default: "admin" },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const ApiKey = mongoose.model("ApiKey", apiKeySchema);

// === Middleware verifikasi JWT Admin ===
function verifyAdminToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Token tidak ditemukan" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Token tidak valid" });
  }
}

// === Generate API Key Baru ===
router.post("/generate", verifyAdminToken, async (req, res) => {
  try {
    const key = crypto.randomBytes(24).toString("hex");
    const newKey = new ApiKey({ key });
    await newKey.save();
    res.json({ message: "API key berhasil dibuat", key });
  } catch (error) {
    res.status(500).json({ message: "Gagal membuat API key", error });
  }
});

// === Ambil semua API Key ===
router.get("/list", verifyAdminToken, async (req, res) => {
  try {
    const keys = await ApiKey.find();
    res.json(keys);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data API key" });
  }
});

// === Hapus API Key ===
router.delete("/:id", verifyAdminToken, async (req, res) => {
  try {
    await ApiKey.findByIdAndDelete(req.params.id);
    res.json({ message: "API key berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus API key" });
  }
});

// === Aktif / Nonaktifkan API Key ===
router.patch("/:id/toggle", verifyAdminToken, async (req, res) => {
  try {
    const key = await ApiKey.findById(req.params.id);
    if (!key) return res.status(404).json({ message: "API key tidak ditemukan" });

    key.active = !key.active;
    await key.save();

    res.json({ message: `API key ${key.active ? "diaktifkan" : "dinonaktifkan"}` });
  } catch (error) {
    res.status(500).json({ message: "Gagal memperbarui status API key" });
  }
});

export default router;
