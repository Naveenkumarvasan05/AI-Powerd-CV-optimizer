/**
 * File Service
 * Handles text extraction from PDF and DOCX files
 */

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts plain text from an uploaded resume file (PDF or DOCX)
 * @param {Object} file - Multer file object
 * @returns {string} Extracted text content
 */
exports.extractText = async (file) => {
  const filePath = file.path;
  const ext = path.extname(file.originalname).toLowerCase();

  try {
    let text = '';

    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      text = pdfData.text;
    } else if (ext === '.docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else {
      throw new Error('Unsupported file format. Please upload a PDF or DOCX file.');
    }

    return text;
  } finally {
    // Clean up: delete the uploaded file after extraction
    try {
      fs.unlinkSync(filePath);
    } catch (cleanupErr) {
      console.warn('Could not delete temp file:', cleanupErr.message);
    }
  }
};
