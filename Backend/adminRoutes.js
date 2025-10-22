import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "./db.js";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// middleware untuk verifikasi token admin
export function verifyAdminToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ error: "Missing token" });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// login
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: "username & password required" });

  const admin = db.prepare("SELECT * FROM admins WHERE username = ?").get(username);
  if (!admin) return res.status(401).json({ error: "Invalid credentials" });

  const ok = bcrypt.compareSync(password, admin.password);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: "2h" });
  res.json({ token, username: admin.username });
});

// create admin (protected)
router.post("/create", verifyAdminToken, async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: "username & password required" });

  const exists = db.prepare("SELECT id FROM admins WHERE username = ?").get(username);
  if (exists) return res.status(409).json({ error: "username exists" });

  const hash = await bcrypt.hash(password, 10);
  db.prepare("INSERT INTO admins (username, password) VALUES (?, ?)").run(username, hash);
  res.json({ message: "admin created", username });
});

// change-password (protected)
router.post("/change-password", verifyAdminToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!oldPassword || !newPassword) return res.status(400).json({ error: "oldPassword & newPassword required" });

  const admin = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.admin.id);
  if (!admin) return res.status(404).json({ error: "admin not found" });

  const ok = await bcrypt.compare(oldPassword, admin.password);
  if (!ok) return res.status(401).json({ error: "old password incorrect" });

  const hash = await bcrypt.hash(newPassword, 10);
  db.prepare("UPDATE admins SET password = ? WHERE id = ?").run(hash, admin.id);
  res.json({ message: "password changed" });
});

// get current admin info
router.get("/me", verifyAdminToken, (req, res) => {
  const admin = db.prepare("SELECT id, username, created_at FROM admins WHERE id = ?").get(req.admin.id);
  res.json(admin);
});

export default router;
