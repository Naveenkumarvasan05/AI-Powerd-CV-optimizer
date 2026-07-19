/**
 * AI Resume Optimizer - Server Entry Point
 * Express.js server with OpenAI integration for resume analysis
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const resumeRoutes = require('./routes/resumeRoutes');
const authRoutes = require('./routes/authRoutes');
const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;
// --- Middleware ---
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from /public (we'll remove this later when React is built)
// app.use(express.static(path.join(__dirname, 'public')));

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api', resumeRoutes);

// --- Global Error Handler ---
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);

  // Multer-specific errors (file too large, wrong type, etc.)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'File is too large. Maximum allowed size is 10 MB.',
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error. Please try again later.',
  });
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`\n🚀  SNK CV optimizer running at http://localhost:${PORT}\n`);
});
