import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();

const DEFAULT_LEN = Number(process.env.API_KEY_LENGTH) || 32;

export default function generateKey(len = DEFAULT_LEN, prefix = "") {
  // produce base62-like string
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const buf = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < buf.length; i++) {
    out += chars[buf[i] % chars.length];
  }
  return prefix ? `${prefix}${out}` : out;
}
