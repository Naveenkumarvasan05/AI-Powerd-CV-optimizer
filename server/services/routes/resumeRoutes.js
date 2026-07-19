/**
 * Resume Routes
 * Maps API endpoints to their controller handlers
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const resumeController = require('../../controllers/resumeController');

// --- Multer Configuration ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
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

// Upload and extract text from resume
router.post('/upload-resume', upload.single('resume'), resumeController.uploadResume);

// Analyze resume content with AI
router.post('/analyze-resume', resumeController.analyzeResume);

// Match resume against a job description
router.post('/match-job', resumeController.matchJob);

// Fully rewrite the resume with AI
router.post('/rewrite-resume', resumeController.rewriteResume);

module.exports = router;
