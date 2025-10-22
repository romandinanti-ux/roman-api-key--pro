import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

// ======================================================
// 🧱 Middleware: Verifikasi Token JWT
// ======================================================
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    return res.status(401).json({ error: "Token tidak ditemukan." });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Token tidak valid." });
    req.admin = decoded;
    next();
  });
}

// ======================================================
// 🔑 GENERATE API KEY BARU
// ======================================================
router.post("/generate", verifyToken, (req, res) => {
  const { label } = req.body;
  const key = uuidv4().replace(/-/g, ""); // Hasil key 32 karakter
  const adminId = req.admin.id;

  db.prepare(
    "INSERT INTO api_keys (key, label, active, created_by) VALUES (?, ?, ?, ?)"
  ).run(key, label || "Untitled Key", 1, adminId);

  res.json({
    message: "API key berhasil dibuat.",
    key,
  });
});

// ======================================================
// 📋 LIST SEMUA API KEY
// ======================================================
router.get("/list", verifyToken, (req, res) => {
  const keys = db
    .prepare(
      "SELECT id, key, label, active, created_at FROM api_keys ORDER BY created_at DESC"
    )
    .all();
  res.json(keys);
});

// ======================================================
// 🟢 TOGGLE STATUS AKTIF / NONAKTIF API KEY
// ======================================================
router.patch("/toggle/:id", verifyToken, (req, res) => {
  const { id } = req.params;

  const keyRecord = db.prepare("SELECT * FROM api_keys WHERE id = ?").get(id);
  if (!keyRecord)
    return res.status(404).json({ error: "API key tidak ditemukan." });

  const newStatus = keyRecord.active ? 0 : 1;

  db.prepare("UPDATE api_keys SET active = ? WHERE id = ?").run(newStatus, id);

  res.json({
    message: `API key berhasil ${
      newStatus ? "diaktifkan" : "dinonaktifkan"
    }.`,
    active: newStatus,
  });
});

// ======================================================
// ❌ HAPUS API KEY
// ======================================================
router.delete("/delete/:id", verifyToken, (req, res) => {
  const { id } = req.params;
  const keyRecord = db.prepare("SELECT * FROM api_keys WHERE id = ?").get(id);
  if (!keyRecord)
    return res.status(404).json({ error: "API key tidak ditemukan." });

  db.prepare("DELETE FROM api_keys WHERE id = ?").run(id);
  res.json({ message: "API key berhasil dihapus." });
});

// ======================================================
// 🔍 VALIDASI API KEY UNTUK AKSES ENDPOINT PUBLIK
// ======================================================
export function apiKeyMiddleware(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (!apiKey)
    return res.status(401).json({ error: "API key tidak ditemukan." });

  const keyRecord = db
    .prepare("SELECT * FROM api_keys WHERE key = ? AND active = 1")
    .get(apiKey);

  if (!keyRecord)
    return res.status(403).json({ error: "API key tidak valid atau nonaktif." });

  req.apiKeyInfo = keyRecord;
  next();
}

// ======================================================
// 🌤️ CONTOH ENDPOINT PUBLIK: RANDOM QUOTE
// ======================================================
router.get("/public/quote", apiKeyMiddleware, (req, res) => {
  const quotes = [
    "Hidup adalah perjalanan, bukan tujuan.",
    "Jangan takut gagal, takutlah tidak mencoba.",
    "Kesuksesan datang kepada mereka yang mau berusaha.",
    "Setiap hari adalah kesempatan baru.",
  ];
  const random = quotes[Math.floor(Math.random() * quotes.length)];
  res.json({ quote: random, accessedBy: req.apiKeyInfo.label });
});

// ======================================================
// 🧩 EXPORT ROUTER
// ======================================================
export default router;
