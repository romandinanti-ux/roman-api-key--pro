import crypto from "crypto";

/**
 * Generate a secure API Key.
 * @param {number} length - Panjang API key (default: 32)
 * @param {string} prefix - Prefix opsional di depan key (misal "API_")
 * @returns {string} API Key unik
 *
 * Contoh:
 *   generateApiKey();            // -> '7b9f2c8d4e...'
 *   generateApiKey(40, 'API_');  // -> 'API_JK39F8D2...'
 */
export function generateApiKey(length = 32, prefix = "") {
  // Buat buffer acak menggunakan crypto
  const buffer = crypto.randomBytes(length);

  // Ubah ke format base62 (huruf besar, kecil, angka)
  const base62Chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let apiKey = "";
  for (let i = 0; i < buffer.length; i++) {
    apiKey += base62Chars[buffer[i] % base62Chars.length];
  }

  // Tambahkan prefix jika ada
  return prefix ? `${prefix}${apiKey}` : apiKey;
}

/**
 * Generate a shorter public token (misalnya untuk frontend use)
 * @returns {string} short token
 */
export function generatePublicToken() {
  return generateApiKey(16, "PUB_");
}

/**
 * Generate a temporary one-time key (valid for limited usage)
 * @returns {object} { key, expiresAt }
 */
export function generateTempKey() {
  const key = generateApiKey(24, "TMP_");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 10); // 10 menit
  return { key, expiresAt };
}

// ✅ Contoh jika dijalankan langsung (debug)
if (process.argv[1] === new URL(import.meta.url).pathname) {
  console.log("Example API Key:", generateApiKey(32, "API_"));
  console.log("Public Token:", generatePublicToken());
  console.log("Temporary Key:", generateTempKey());
}
