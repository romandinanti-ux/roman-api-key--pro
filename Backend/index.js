// ==========================
// 📦 Roman API Key Pro - Backend
// ==========================

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import http from 'http';
import nodemailer from 'nodemailer';
import multer from 'multer';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// =============== MULTER (upload bukti transfer) ==================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// =============== NODEMAILER ==================
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: 'roman.apikey.alert@gmail.com', pass: 'your-app-password' }
});

// =============== AUTH USER ==================
app.post('/api/user/register', (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync('users.json', 'utf8') || '[]');
  if (users.find(u => u.email === email)) return res.json({ message: "User already exists" });
  users.push({ email, password, keys: [], verified: false });
  fs.writeFileSync('users.json', JSON.stringify(users, null, 2));
  res.json({ message: "Registered successfully" });
});

app.post('/api/user/login', (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync('users.json', 'utf8') || '[]');
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.json({ message: "Invalid credentials" });
  const token = jwt.sign({ email }, 'secretkey');
  res.json({ token });
});

// =============== ADMIN LOGIN ==================
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "admin123") {
    const token = jwt.sign({ role: 'admin' }, 'secretkey');
    res.json({ token });
  } else {
    res.status(401).json({ message: "Invalid admin credentials" });
  }
});

// =============== API KEY LIST (user) ==================
app.get('/api/user/keys', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'Unauthorized' });
  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, 'secretkey');
    const users = JSON.parse(fs.readFileSync('users.json', 'utf8') || '[]');
    const user = users.find(u => u.email === decoded.email);
    res.json(user.keys || []);
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// =============== UPLOAD BUKTI TRANSFER ==================
app.post('/api/payment/upload', upload.single('proof'), (req, res) => {
  const { email, plan } = req.body;
  const payments = JSON.parse(fs.readFileSync('payments.json', 'utf8') || '[]');

  const newPay = {
    id: Date.now(),
    email,
    plan,
    proof: req.file ? req.file.path : null,
    status: 'pending',
    timestamp: new Date().toISOString()
  };
  payments.push(newPay);
  fs.writeFileSync('payments.json', JSON.stringify(payments, null, 2));

  io.emit('new_payment', newPay); // kirim ke admin realtime
  res.json({ message: "Payment uploaded", payment: newPay });
});

// =============== ADMIN VERIFIKASI PEMBAYARAN ==================
app.post('/api/admin/verify', (req, res) => {
  const { id } = req.body;
  const payments = JSON.parse(fs.readFileSync('payments.json', 'utf8') || '[]');
  const users = JSON.parse(fs.readFileSync('users.json', 'utf8') || '[]');

  const payment = payments.find(p => p.id == id);
  if (!payment) return res.status(404).json({ message: 'Payment not found' });

  payment.status = 'verified';
  const user = users.find(u => u.email === payment.email);
  if (user) {
    const newKey = `roman-${Math.random().toString(36).substring(2, 12)}`;
    user.keys.push(newKey);

    transporter.sendMail({
      from: 'roman.apikey.alert@gmail.com',
      to: user.email,
      subject: 'API Key Activated - Roman API Key Pro',
      html: `<h3>🎉 Hi ${user.email}</h3><p>API Key kamu telah aktif:</p><pre>${newKey}</pre>`
    });

    io.emit('payment_verified', { email: user.email, key: newKey });
  }

  fs.writeFileSync('users.json', JSON.stringify(users, null, 2));
  fs.writeFileSync('payments.json', JSON.stringify(payments, null, 2));

  res.json({ message: 'Payment verified & key generated' });
});

// =============== MONITORING & EMAIL ALERT ABUSE ==================
const MAX_DAILY_USAGE = 1000;
const ALERT_EMAIL = "roman.apikey.alert@gmail.com";

setInterval(() => {
  const logs = JSON.parse(fs.readFileSync('api_logs.json', 'utf8') || '[]');
  const users = JSON.parse(fs.readFileSync('users.json', 'utf8') || '[]');

  users.forEach(user => {
    const usageToday = logs.filter(l =>
      l.email === user.email &&
      new Date(l.timestamp).toDateString() === new Date().toDateString()
    ).length;

    if (usageToday > MAX_DAILY_USAGE) {
      io.emit('alert_overlimit', { email: user.email, count: usageToday });

      transporter.sendMail({
        from: ALERT_EMAIL,
        to: ALERT_EMAIL,
        subject: `⚠️ ALERT: ${user.email} Melebihi Batas`,
        html: `<b>${user.email}</b> telah melakukan <b>${usageToday}</b> request hari ini.`
      });
    }
  });
}, 60000); // tiap 1 menit

// =============== SOCKET.IO CONNECTION ==================
io.on('connection', socket => {
  console.log('🟢 Socket connected:', socket.id);
  socket.on('disconnect', () => console.log('🔴 Socket disconnected:', socket.id));
});

// =============== START SERVER ==================
const PORT = 4000;
server.listen(PORT, () => {
  console.log(`✅ Realtime API server running at http://localhost:${PORT}`);
});
