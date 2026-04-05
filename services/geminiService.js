/**
 * Gemini Service
 * Handles all interactions with the Google Gemini API for resume analysis,
 * job matching, and resume rewriting.
 */

const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = 'gemini-2.5-flash';

/**
 * Helper: sends a prompt to Gemini and parses the JSON response
 */
async function callGemini(systemPrompt, userPrompt) {
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json",
      }
    });

    const content = response.text;
    return JSON.parse(content);
  } catch (error) {
    if (error.message && error.message.includes('API key not valid')) {
      throw new Error('Invalid Gemini API key. Please check your .env file.');
    }
    throw new Error(`AI analysis failed: ${error.message}`);
  }
}

/**
 * Analyze a resume: content, skills, experience, ATS, and scoring
 */
exports.analyzeResume = async (resumeText) => {
  const systemPrompt = `You are an expert resume reviewer and ATS (Applicant Tracking System) specialist with deep knowledge of modern hiring practices.

Analyze the provided resume thoroughly and return a JSON object with EXACTLY this structure:
{
  "overallScore": <number 0-100>,
  "scoreBreakdown": {
    "content": <number 0-100>,
    "skills": <number 0-100>,
    "experience": <number 0-100>,
    "atsCompatibility": <number 0-100>
  },
  "grammarIssues": [
    { "original": "<problematic text>", "suggestion": "<corrected text>", "explanation": "<why>" }
  ],
  "weakSentences": [
    { "original": "<weak sentence>", "improved": "<stronger version>", "reason": "<why it's weak>" }
  ],
  "missingActionVerbs": {
    "examples": ["<sentences missing action verbs>"],
    "suggestedVerbs": ["<list of strong action verbs to use>"]
  },
  "atsOptimization": {
    "issues": ["<list of ATS issues>"],
    "recommendations": ["<list of ATS recommendations>"]
  },
  "missingKeywords": ["<important industry keywords not found in resume>"],
  "finalSuggestions": ["<actionable high-level suggestions to improve the resume>"],
  "overallFeedback": "<2-3 sentence summary of the resume quality>"
}

Evaluation criteria:
- Content: clarity, impact, and strength of bullet points and descriptions
- Skills: relevance, completeness, and organization of listed skills
- Experience: depth of achievements, quantified results, career progression
- ATS Compatibility: proper formatting, standard section headings, keyword density`;

  const userPrompt = `Please analyze this resume thoroughly:\n\n${resumeText}`;

  return await callGemini(systemPrompt, userPrompt);
};

/**
 * Match a resume against a job description
 */
exports.matchJob = async (resumeText, jobDescription) => {
  const systemPrompt = `You are an expert recruiter and ATS specialist. Compare the resume against the job description and return a JSON object with EXACTLY this structure:
{
  "matchPercentage": <number 0-100>,
  "missingKeywords": ["<important keywords in JD but missing from resume>"],
  "skillsGap": ["<critical skills required but missing or weak in the resume>"],
  "suggestions": [
    { "area": "<area to improve>", "suggestion": "<specific improvement>" }
  ]
}`;

  const userPrompt = `RESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`;

  return await callGemini(systemPrompt, userPrompt);
};

/**
 * Fully rewrite a resume for ATS optimization
 */
exports.rewriteResume = async (resumeText, jobDescription) => {
  const jobContext = jobDescription
    ? `\n\nOptimize it specifically for this job description:\n${jobDescription}`
    : '';

  const systemPrompt = `You are a professional resume writer. Rewrite the following resume into a highly professional, ATS-friendly format.

Return a JSON object with EXACTLY this structure:
{
  "rewrittenResume": "<the full rewritten resume in clean, formatted plain text with clear section headers>",
  "changesSummary": [
    { "section": "<section name>", "change": "<what was improved>" }
  ],
  "keyImprovements": ["<list of key improvements made>"],
  "tips": ["<additional tips for the candidate>"]
}

Rules:
- Use strong action verbs
- Make bullet points impactful
- Keep it concise and powerful
- Improve clarity and readability
- Ensure ATS-friendly formatting (no tables, no graphics references)`;

  const userPrompt = `Please rewrite this resume to be ATS-optimized and professional:

${resumeText}${jobContext}`;

  return await callGemini(systemPrompt, userPrompt);
};
