const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  originalText: {
    type: String,
    required: true
  },
  analysis: {
    type: Object, // Stores the gemini analysis result
    default: null
  },
  jobDescription: {
    type: String,
    default: null
  },
  jobMatchResult: {
    type: Object,
    default: null
  },
  rewrittenResume: {
    type: Object,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Resume', resumeSchema);
