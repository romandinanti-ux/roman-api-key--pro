import crypto from "crypto";
import db from "../db.js";

export function validateApiKey(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer "))
    return res.status(401).json({ error: "Missing API key" });

  const apiKey = auth.slice(7);
  const keyHash = crypto.createHash("sha256").update(apiKey).digest("hex");
  const key = db
    .prepare("SELECT * FROM api_keys WHERE key_hash=? AND revoked=0")
    .get(keyHash);

  if (!key) return res.status(401).json({ error: "Invalid or revoked key" });
  req.apiUser = { key_id: key.id, created_at: key.created_at };
  next();
}
