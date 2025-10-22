import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../db.js";
import dotenv from "dotenv";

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
// 🔐 LOGIN ADMIN
// ======================================================
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res
      .status(400)
      .json({ error: "Username dan password harus diisi." });

  const admin = db
    .prepare("SELECT * FROM admins WHERE username = ?")
    .get(username);

  if (!admin) return res.status(404).json({ error: "Admin tidak ditemukan." });

  const valid = bcrypt.compareSync(password, admin.password);
  if (!valid) return res.status(401).json({ error: "Password salah." });

  const token = jwt.sign(
    { id: admin.id, username: admin.username },
    JWT_SECRET,
    { expiresIn: "2h" }
  );

  res.json({
    message: "Login berhasil.",
    token,
    username: admin.username,
  });
});

// ======================================================
// 👑 CREATE ADMIN (hanya admin yang login)
// ======================================================
router.post("/create", verifyToken, (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res
      .status(400)
      .json({ error: "Username dan password wajib diisi." });

  const exists = db
    .prepare("SELECT * FROM admins WHERE username = ?")
    .get(username);

  if (exists)
    return res.status(409).json({ error: "Username sudah digunakan." });

  const hashed = bcrypt.hashSync(password, 10);
  db.prepare("INSERT INTO admins (username, password) VALUES (?, ?)").run(
    username,
    hashed
  );

  res.json({ message: `Admin '${username}' berhasil dibuat.` });
});

// ======================================================
// 🔑 CHANGE PASSWORD (admin yang login saja)
// ======================================================
router.post("/change-password", verifyToken, (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const adminId = req.admin.id;

  const admin = db.prepare("SELECT * FROM admins WHERE id = ?").get(adminId);
  if (!admin) return res.status(404).json({ error: "Admin tidak ditemukan." });

  const valid = bcrypt.compareSync(oldPassword, admin.password);
  if (!valid) return res.status(401).json({ error: "Password lama salah." });

  const hashed = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE admins SET password = ? WHERE id = ?").run(hashed, adminId);

  res.json({ message: "Password berhasil diubah." });
});

// ======================================================
// 👁️ GET ADMIN INFO (untuk dashboard)
// ======================================================
router.get("/me", verifyToken, (req, res) => {
  const admin = db
    .prepare("SELECT id, username, created_at FROM admins WHERE id = ?")
    .get(req.admin.id);

  res.json(admin);
});

// ======================================================
// 🧩 EXPORT ROUTER
// ======================================================
export default router;
