# ⚡ AI Resume Optimizer

An AI-powered web application that analyzes, scores, matches, and rewrites your resume using OpenAI GPT. Built with Node.js, Express, Bootstrap 5, and vanilla JavaScript.

![AI Resume Optimizer](https://img.shields.io/badge/AI-Resume%20Optimizer-667eea?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap)

---

## 🚀 Features

### 1. Resume Upload
- Drag & drop or click to upload PDF/DOCX files
- Client + server-side file validation
- Automatic text extraction using `pdf-parse` and `mammoth`

### 2. AI Resume Analysis
- Grammar issue detection with corrections
- Weak sentence identification with stronger alternatives
- Missing action verb suggestions
- ATS (Applicant Tracking System) optimization tips

### 3. Resume Scoring (0–100)
- **Content Quality** — strength of bullet points and descriptions
- **ATS Compatibility** — format and keyword optimization
- **Formatting** — structure and layout assessment
- **Skills Relevance** — how well skills match industry standards

### 4. Job Description Matching
- Paste any job description to compare
- Match percentage with color-coded score
- Matched vs missing keyword analysis
- Actionable improvement suggestions

### 5. Full Resume Rewrite
- AI generates a complete ATS-optimized rewrite
- Professional tone with strong action verbs
- Key improvements summary
- One-click copy to clipboard

### 6. Premium UI
- Modern dark glassmorphism design
- Animated score ring and progress bars
- Toast notification system
- Full-screen loading overlay with spinner
- Responsive layout for all devices

---

## 📁 Project Structure

```
project/
├── controllers/
│   └── resumeController.js    # Request handlers
├── services/
│   ├── fileService.js          # PDF/DOCX text extraction
│   ├── openaiService.js        # OpenAI API integration
│   └── routes/
│       └── resumeRoutes.js     # API route definitions + Multer config
├── routes/
│   └── resumeRoutes.js         # Alternative routes (backup)
├── public/
│   ├── index.html              # Frontend UI
│   ├── css/
│   │   └── style.css           # Custom design system
│   └── js/
│       └── app.js              # Frontend logic
├── uploads/                    # Temporary file storage
├── server.js                   # Express server entry point
├── package.json
├── .env                        # Environment variables (not committed)
├── .env.example                # Environment template
└── .gitignore
```

---

## 🛠️ Setup Instructions

### Prerequisites
- **Node.js** v18 or higher
- **npm** (bundled with Node.js)
- **OpenAI API key** — get one at [platform.openai.com](https://platform.openai.com/api-keys)

### Step 1: Clone / Download
```bash
cd project
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
Copy the example `.env` file and add your OpenAI API key:
```bash
cp .env.example .env
```

Edit `.env`:
```env
# OpenAI API Configuration
OPENAI_API_KEY=sk-your-actual-openai-api-key-here

# Server Configuration
PORT=3000

# File Upload Configuration
MAX_FILE_SIZE=10485760
```

### Step 4: Start the Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

### Step 5: Open in Browser
Navigate to: **http://localhost:3000**

---

## 🔌 API Endpoints

| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| POST   | `/api/upload-resume`  | Upload PDF/DOCX and extract text     |
| POST   | `/api/analyze-resume` | AI analysis with scoring             |
| POST   | `/api/match-job`      | Compare resume with job description  |
| POST   | `/api/rewrite-resume` | Generate full ATS-optimized rewrite  |

### Request/Response Examples

**Upload Resume:**
```bash
curl -X POST http://localhost:3000/api/upload-resume \
  -F "resume=@my-resume.pdf"
```

**Analyze Resume:**
```bash
curl -X POST http://localhost:3000/api/analyze-resume \
  -H "Content-Type: application/json" \
  -d '{"resumeText": "Your extracted resume text..."}'
```

**Match Job:**
```bash
curl -X POST http://localhost:3000/api/match-job \
  -H "Content-Type: application/json" \
  -d '{"resumeText": "...", "jobDescription": "..."}'
```

**Rewrite Resume:**
```bash
curl -X POST http://localhost:3000/api/rewrite-resume \
  -H "Content-Type: application/json" \
  -d '{"resumeText": "...", "jobDescription": "(optional)"}'
```

---

## 🧠 Tech Stack

| Layer     | Technology                      |
|-----------|---------------------------------|
| Frontend  | HTML5, Bootstrap 5, Vanilla JS  |
| Backend   | Node.js, Express.js             |
| AI        | OpenAI GPT-4o-mini              |
| Upload    | Multer                          |
| PDF Parse | pdf-parse                       |
| DOCX Parse| mammoth                         |

---

## ⚠️ Important Notes

- **API Key Required**: The app requires a valid OpenAI API key to function. Without it, analysis/matching/rewrite features will return errors.
- **API Costs**: Each analysis call uses the GPT-4o-mini model. Monitor your OpenAI usage dashboard.
- **File Cleanup**: Uploaded files are automatically deleted after text extraction.
- **No Database**: Currently stateless — results are not persisted. The architecture is designed to easily add a database later.

---

## 📄 License

MIT © 2026
