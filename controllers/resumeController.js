/**
 * Resume Controller
 * Handles request/response logic and delegates to services
 */

const fileService = require('../services/fileService');
const geminiService = require('../services/geminiService');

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

    res.json({
      success: true,
      message: 'Resume uploaded and text extracted successfully.',
      data: {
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
 * POST /api/analyze-resume
 * Analyzes resume text for grammar, weak sentences, ATS, and returns a score
 */
exports.analyzeResume = async (req, res, next) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required for analysis.',
      });
    }

    const analysis = await geminiService.analyzeResume(resumeText);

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
    const { resumeText, jobDescription } = req.body;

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
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required for rewriting.',
      });
    }

    const rewritten = await geminiService.rewriteResume(resumeText, jobDescription);

    res.json({
      success: true,
      message: 'Resume rewrite complete.',
      data: rewritten,
    });
  } catch (error) {
    next(error);
  }
};
