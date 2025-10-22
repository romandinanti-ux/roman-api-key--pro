import express from "express";
import { validateApiKey } from "../middlewares/validateApiKey.js";

const router = express.Router();

// Semua endpoint di bawah /api butuh API key
router.use(validateApiKey);

router.get("/quote", (req, res) => {
  const quotes = [
    "Hidup bukan soal menunggu badai reda, tapi belajar menari di tengah hujan.",
    "Doa tidak mengubah Tuhan, tapi mengubah hati orang yang berdoa.",
    "Sabar bukan berarti lemah, tapi kuat untuk tidak membalas keburukan dengan keburukan."
  ];
  const random = quotes[Math.floor(Math.random() * quotes.length)];
  res.json({ quote: random });
});

router.get("/weather", (req, res) => {
  res.json({
    location: "Jakarta",
    condition: "Cerah berawan",
    temperature: 31,
  });
});

export default router;
