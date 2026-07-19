/**
 * Gemini Service
 * Handles Gemini API interactions for resume analysis,
 * job matching, and resume rewriting.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

// ==================== API KEY CHECK ====================

if (
  !process.env.GEMINI_API_KEY ||
  process.env.GEMINI_API_KEY.trim() === ''
) {
  console.error('\n❌ GEMINI_API_KEY is missing in .env file\n');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

// Use supported model
const MODEL = 'gemini-2.5-flash';

// ==================== SAFE JSON PARSER ====================

function safeParseJSON(text) {
  if (!text || text.trim() === '') {
    throw new Error('Gemini returned empty response.');
  }

  const cleanedText = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  try {
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Raw Gemini response:\n', text);

    throw new Error(
      `Failed to parse Gemini response: ${error.message}`
    );
  }
}

// ==================== GEMINI CALL ====================

async function callGemini(systemPrompt, userPrompt) {
  try {
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: systemPrompt,
      generationConfig: {
        temperature: 0.7,
        responseMimeType: 'application/json',
      },
    });

    const result = await model.generateContent(userPrompt);

    const response = result.response;

    const rawText = response.text();

    return safeParseJSON(rawText);

  } catch (error) {
    console.error('Gemini Error:', error);

    if (
      error.message &&
      error.message
        .toLowerCase()
        .includes('api key not valid')
    ) {
      throw new Error(
        'Invalid Gemini API key. Check .env file.'
      );
    }

    if (
      error.message &&
      error.message.toLowerCase().includes('quota')
    ) {
      throw new Error(
        'Gemini API quota exceeded.'
      );
    }

    throw new Error(
      `AI analysis failed: ${error.message}`
    );
  }
}

// ==================== ANALYZE RESUME ====================

exports.analyzeResume = async (resumeText) => {
  const systemPrompt = `
You are an ATS expert and resume reviewer.

Analyze the resume and return ONLY valid JSON in this format:

{
  "overallScore": 0,
  "scoreBreakdown": {
    "content": 0,
    "skills": 0,
    "experience": 0,
    "atsCompatibility": 0
  },
  "grammarIssues": [],
  "weakSentences": [],
  "missingActionVerbs": {
    "examples": [],
    "suggestedVerbs": []
  },
  "atsOptimization": {
    "issues": [],
    "recommendations": []
  },
  "missingKeywords": [],
  "finalSuggestions": [],
  "overallFeedback": ""
}
`;

  const userPrompt = `
Analyze this resume:

${resumeText}
`;

  return await callGemini(systemPrompt, userPrompt);
};

// ==================== MATCH JOB ====================

exports.matchJob = async (
  resumeText,
  jobDescription
) => {
  const systemPrompt = `
You are an ATS specialist.

Compare resume and JD.

Return ONLY JSON:

{
  "matchPercentage": 0,
  "missingKeywords": [],
  "skillsGap": [],
  "suggestions": []
}
`;

  const userPrompt = `
RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
`;

  return await callGemini(
    systemPrompt,
    userPrompt
  );
};

// ==================== REWRITE RESUME ====================

exports.rewriteResume = async (
  resumeText,
  jobDescription
) => {
  const systemPrompt = `
You are a professional resume writer.

Rewrite the resume professionally.

Return ONLY JSON:

{
  "rewrittenResume": "The entire rewritten resume in Markdown format as a single string. DO NOT use nested objects here.",
  "changesSummary": ["Array of short strings"],
  "keyImprovements": ["Array of short strings"],
  "tips": ["Array of short strings"]
}
`;

  const userPrompt = `
Resume:
${resumeText}

Job Description:
${jobDescription || 'Not provided'}
`;

  return await callGemini(
    systemPrompt,
    userPrompt
  );
};