import db from "./db.js";

// Accepts header: Authorization: Bearer <API_KEY>
export function authenticateApiKey(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "API key required" });

  const [type, apiKey] = auth.split(" ");
  if (type !== "Bearer" || !apiKey) return res.status(401).json({ error: "Bad Authorization header" });

  const row = db.prepare("SELECT * FROM api_keys WHERE key = ? AND active = 1").get(apiKey);
  if (!row) return res.status(403).json({ error: "Invalid or inactive API key" });

  req.apiKey = row; // available to route
  next();
}
