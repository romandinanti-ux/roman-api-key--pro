import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// ===============================================
// ✅ Konfigurasi Lengkap Vite untuk React + Tailwind
// ===============================================
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      "/api": {
        target: "http://localhost:4000", // backend Express server kamu
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
  define: {
    "process.env": process.env,
  },
});
