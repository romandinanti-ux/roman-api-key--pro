import express from "express";
import db from "./db.js";
import generateKey from "./generateKey.js";
import { verifyAdminToken } from "./adminRoutes.js";

const router = express.Router();

// list keys (admin)
router.get("/list", verifyAdminToken, (req, res) => {
  const rows = db.prepare("SELECT id, created_by, label, key, active, created_at FROM api_keys ORDER BY created_at DESC").all();
  res.json(rows);
});

// generate key (admin)
router.post("/generate", verifyAdminToken, (req, res) => {
  const { label } = req.body || {};
  const key = generateKey();
  db.prepare("INSERT INTO api_keys (created_by, key, label, active) VALUES (?, ?, ?, 1)").run(req.admin.id, key, label || null);
  res.json({ message: "key generated", key });
});

// toggle active/inactive
router.patch("/toggle/:id", verifyAdminToken, (req, res) => {
  const id = req.params.id;
  const row = db.prepare("SELECT * FROM api_keys WHERE id = ?").get(id);
  if (!row) return res.status(404).json({ error: "key not found" });
  const newStatus = row.active ? 0 : 1;
  db.prepare("UPDATE api_keys SET active = ? WHERE id = ?").run(newStatus, id);
  res.json({ message: "status updated", active: Boolean(newStatus) });
});

// delete key
router.delete("/delete/:id", verifyAdminToken, (req, res) => {
  const id = req.params.id;
  db.prepare("DELETE FROM api_keys WHERE id = ?").run(id);
  res.json({ message: "deleted" });
});

export default router;
