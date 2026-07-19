/**
 * Resume Routes
 * Maps API endpoints to their controller handlers
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const resumeController = require('../controllers/resumeController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// --- Multer Configuration ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    // Unique filename: timestamp + original name
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// Only allow PDF and DOCX uploads
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 },
});

// --- Route Definitions ---

// Get User's Resume History
router.get('/history', protect, resumeController.getHistory);

// Upload and extract text from resume
router.post('/upload-resume', optionalAuth, upload.single('resume'), resumeController.uploadResume);

// API Route: Analyze resume text
router.post('/analyze-resume', optionalAuth, resumeController.analyzeResume);

// API Route: Match job description
router.post('/match-job', optionalAuth, resumeController.matchJob);

// API Route: Rewrite resume
router.post('/rewrite-resume', optionalAuth, resumeController.rewriteResume);

module.exports = router;
