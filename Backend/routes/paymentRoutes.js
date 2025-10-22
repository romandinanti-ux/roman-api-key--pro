import express from "express";
import fs from "fs";
import jwt from "jsonwebtoken";
import Stripe from "stripe";
import midtransClient from "midtrans-client";
import { randomUUID } from "crypto";

const router = express.Router();

const stripe = new Stripe("sk_test_YOUR_STRIPE_SECRET_KEY"); // Ganti dengan kunci asli Stripe kamu
const userFile = "./data/users.json";
if (!fs.existsSync(userFile)) fs.writeFileSync(userFile, "[]");

// 🔹 STRIPE CREATE CHECKOUT SESSION
router.post("/stripe/create-checkout-session", async (req, res) => {
  const { plan } = req.body;
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "Unauthorized" });
  const token = auth.split(" ")[1];
  const decoded = jwt.verify(token, "secretkey");

  const priceMap = {
    Basic: 50000,
    Pro: 150000,
    Enterprise: 300000,
  };

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "idr",
            product_data: { name: `${plan} API Plan` },
            unit_amount: priceMap[plan],
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:5173/success.html",
      cancel_url: "http://localhost:5173/cancel.html",
      metadata: { email: decoded.email, plan },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Stripe session creation failed" });
  }
});

// 🔹 MIDTRANS CREATE TRANSACTION
router.post("/midtrans/create-transaction", async (req, res) => {
  const { plan, customer } = req.body;
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "Unauthorized" });
  const token = auth.split(" ")[1];
  const decoded = jwt.verify(token, "secretkey");

  const priceMap = {
    Basic: 50000,
    Pro: 150000,
    Enterprise: 300000,
  };

  const snap = new midtransClient.Snap({
    isProduction: false,
    serverKey: "SB-Mid-server-YOUR_MIDTRANS_SERVER_KEY", // ganti
  });

  const parameter = {
    transaction_details: {
      order_id: "ORDER-" + randomUUID(),
      gross_amount: priceMap[plan],
    },
    customer_details: {
      first_name: customer.firstName,
      email: customer.email,
    },
    item_details: [
      { id: plan, price: priceMap[plan], quantity: 1, name: `${plan} API Plan` },
    ],
  };

  try {
    const transaction = await snap.createTransaction(parameter);
    res.json({ redirect_url: transaction.redirect_url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Midtrans transaction failed" });
  }
});

// 🔹 CALLBACK UNTUK PAYMENT SUKSES (Stripe / Midtrans)
router.post("/payment/success", async (req, res) => {
  const { email, plan } = req.body;
  const users = JSON.parse(fs.readFileSync(userFile, "utf8"));
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(404).json({ message: "User not found" });

  const newKey = {
    id: randomUUID(),
    key: "key-" + randomUUID(),
    plan,
    scopes: ["basic_access"],
    createdAt: new Date().toISOString(),
    usage: [],
  };

  user.keys.push(newKey);
  fs.writeFileSync(userFile, JSON.stringify(users, null, 2));
  res.json({ message: "Key generated", key: newKey });
});

export default router;
