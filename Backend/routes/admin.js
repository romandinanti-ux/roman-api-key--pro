import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";
import db from "../db.js";
import { generateToken, verifyToken } from "../utils/auth.js";

const router = express.Router();

// Admin login
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare("SELECT * FROM admins WHERE username=?").get(username);
  if (!admin || !bcrypt.compareSync(password, admin.password))
    return res.status(401).json({ error: "Invalid credentials" });

  const token = generateToken(admin);
  res.json({ token });
});

// Middleware JWT
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer "))
    return res.status(401).json({ error: "Missing token" });

  const token = auth.slice(7);
  try {
    const decoded = verifyToken(token);
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// Create admin
router.post("/create-admin", authMiddleware, (req, res) => {
  const { username, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);
  try {
    db.prepare("INSERT INTO admins (username, password) VALUES (?, ?)").run(username, hash);
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: "Username already exists" });
  }
});

// Change password
router.post("/change-password", authMiddleware, (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const admin = db.prepare("SELECT * FROM admins WHERE username=?").get(req.admin.username);
  if (!bcrypt.compareSync(oldPassword, admin.password))
    return res.status(400).json({ error: "Old password incorrect" });

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE admins SET password=? WHERE id=?").run(newHash, admin.id);
  res.json({ success: true });
});

// Generate new API key
router.post("/create-key", authMiddleware, (req, res) => {
  const apiKey = crypto.randomBytes(24).toString("hex");
  const hash = crypto.createHash("sha256").update(apiKey).digest("hex");
  db.prepare("INSERT INTO api_keys (key_hash) VALUES (?)").run(hash);
  res.json({ apiKey });
});

// Revoke API key
router.post("/revoke-key", authMiddleware, (req, res) => {
  const { key } = req.body;
  const hash = crypto.createHash("sha256").update(key).digest("hex");
  db.prepare("UPDATE api_keys SET revoked=1 WHERE key_hash=?").run(hash);
  res.json({ success: true });
});

export default router;
