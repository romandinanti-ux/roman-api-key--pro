import express from "express";
import fs from "fs";
import jwt from "jsonwebtoken";

const router = express.Router();

// file penyimpanan user
const userFile = "./data/users.json";

// pastikan file ada
if (!fs.existsSync(userFile)) fs.writeFileSync(userFile, "[]");

// ==================== AUTH USER ROUTES ====================

// Register user baru
router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync(userFile, "utf8"));
  if (users.find((u) => u.email === email))
    return res.json({ message: "User already exists" });

  users.push({ email, password, keys: [] });
  fs.writeFileSync(userFile, JSON.stringify(users, null, 2));
  res.json({ message: "Registered successfully" });
});

// Login user
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync(userFile, "utf8"));
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) return res.json({ message: "Invalid credentials" });
  const token = jwt.sign({ email }, "secretkey");
  res.json({ token });
});

// Ambil semua API key milik user
router.get("/keys", (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "Unauthorized" });
  const token = auth.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secretkey");
    const users = JSON.parse(fs.readFileSync(userFile, "utf8"));
    const user = users.find((u) => u.email === decoded.email);
    res.json(user.keys || []);
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

export default router;
