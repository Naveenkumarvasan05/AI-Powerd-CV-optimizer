/**
 * Resume Controller
 * Handles request/response logic and delegates to services
 */

const fileService = require('../services/fileService');
const geminiService = require('../services/geminiService');
const Resume = require('../models/Resume');

/**
 * POST /api/upload-resume
 * Accepts a PDF or DOCX file, extracts the text, and returns it
 */
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please select a PDF or DOCX resume.',
      });
    }

    // Extract text from the uploaded file
    const extractedText = await fileService.extractText(req.file);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(422).json({
        success: false,
        message: 'Could not extract text from the file. It may be image-based or corrupted.',
      });
    }

    // Save to database only if user is logged in
    let newResume = null;
    if (req.user) {
      newResume = await Resume.create({
        user: req.user._id,
        originalText: extractedText
      });
    }

    res.json({
      success: true,
      message: 'Resume uploaded and text extracted successfully.',
      data: {
        resumeId: newResume ? newResume._id : null,
        filename: req.file.originalname,
        size: req.file.size,
        resumeText: extractedText,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/history
 * Fetch resume history for logged in user
 */
exports.getHistory = async (req, res, next) => {
  try {
    const history = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/analyze-resume
 * Analyzes resume text for grammar, weak sentences, ATS, and returns a score
 */
exports.analyzeResume = async (req, res, next) => {
  try {
    const { resumeId, resumeText } = req.body;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required for analysis.',
      });
    }

    const analysis = await geminiService.analyzeResume(resumeText);
    
    if (resumeId) {
      await Resume.findByIdAndUpdate(resumeId, { analysis });
    }

    res.json({
      success: true,
      message: 'Resume analysis complete.',
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/match-job
 * Compares resume text against a job description
 */
exports.matchJob = async (req, res, next) => {
  try {
    const { resumeId, resumeText, jobDescription } = req.body;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required for job matching.',
      });
    }

    if (!jobDescription || jobDescription.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Job description is required for matching.',
      });
    }

    const matchResult = await geminiService.matchJob(resumeText, jobDescription);

    if (resumeId) {
      await Resume.findByIdAndUpdate(resumeId, { jobDescription, jobMatchResult: matchResult });
    }

    res.json({
      success: true,
      message: 'Job matching analysis complete.',
      data: matchResult,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/rewrite-resume
 * Generates a fully rewritten, ATS-optimized resume
 */
exports.rewriteResume = async (req, res, next) => {
  try {
    const { resumeId, resumeText, jobDescription } = req.body;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required for rewriting.',
      });
    }

    const rewritten = await geminiService.rewriteResume(resumeText, jobDescription);

    if (resumeId) {
      await Resume.findByIdAndUpdate(resumeId, { rewrittenResume: rewritten });
    }

    res.json({
      success: true,
      message: 'Resume rewrite complete.',
      data: rewritten,
    });
  } catch (error) {
    next(error);
  }
};
