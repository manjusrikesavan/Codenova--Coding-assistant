require('dotenv').config();

const express   = require('express');
const cors      = require('cors');
const path      = require('path');
const fs        = require('fs');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

// ── MIDDLEWARE ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// ── STATIC FILES ──
// Serve everything inside /public
app.use(express.static(path.join(__dirname, 'public')));

// ── API ROUTES ──
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/user',     require('./routes/user'));
app.use('/api/history',  require('./routes/history'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/stats',    require('./routes/stats'));
app.use('/api/execute',  require('./routes/execute'));
app.use('/api/assessment', require('./routes/assessment'));
app.use('/api/generate',   require('./routes/generate'));



app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'CodeNova server is running ✅',
    time: new Date()
  });
});

// ── PUBLIC CONFIG ──
// Exposes only what the frontend needs (never secrets like JWT_SECRET)
app.get('/api/config', (req, res) => {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || ''
  });
});

// ── SPECIFIC PAGE ROUTES ──
// So you can open pages directly by name
app.get('/',            (req, res) => res.sendFile(path.join(__dirname, 'public', 'pages', 'index.html')));
app.get('/login',       (req, res) => res.sendFile(path.join(__dirname, 'public', 'pages', 'login.html')));
app.get('/register',    (req, res) => res.sendFile(path.join(__dirname, 'public', 'pages', 'register.html')));
app.get('/dashboard',   (req, res) => res.sendFile(path.join(__dirname, 'public', 'pages', 'dashboard.html')));
app.get('/forgot-password', (req, res) => res.sendFile(path.join(__dirname, 'public', 'pages', 'forgot-password.html')));
// ── START SERVER ──
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 CodeNova server running at http://localhost:${PORT}`);
  console.log(`\n📄 Pages:`);
  console.log(`   Home:      http://localhost:${PORT}/`);
  console.log(`   Login:     http://localhost:${PORT}/login`);
  console.log(`   Register:  http://localhost:${PORT}/register`);
  console.log(`   Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`   Health:    http://localhost:${PORT}/api/health\n`);
});