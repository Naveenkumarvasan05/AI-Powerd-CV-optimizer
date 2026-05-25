/**
 * AI Resume Optimizer - Frontend Application
 * Handles file upload, API calls, and dynamic UI rendering
 */

// ==================== STATE ====================
const state = {
  resumeText: '',      // Extracted resume text from the uploaded file
  file: null,          // Currently selected file
  analysisData: null,  // Cached analysis results
  matchData: null,     // Cached job match results
  rewriteData: null,   // Cached rewrite results
};

// ==================== DOM ELEMENTS ====================
const DOM = {
  uploadZone: document.getElementById('uploadZone'),
  fileInput: document.getElementById('fileInput'),
  fileInfo: document.getElementById('fileInfo'),
  fileName: document.getElementById('fileName'),
  fileSize: document.getElementById('fileSize'),
  removeFileBtn: document.getElementById('removeFileBtn'),
  uploadBtn: document.getElementById('uploadBtn'),
  actionsSection: document.getElementById('actionsSection'),
  resultsSection: document.getElementById('resultsSection'),
  jobDescInput: document.getElementById('jobDescInput'),
  analyzeBtn: document.getElementById('analyzeBtn'),
  matchBtn: document.getElementById('matchBtn'),
  rewriteBtn: document.getElementById('rewriteBtn'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),
  toastContainer: document.getElementById('toastContainer'),
  copyRewriteBtn: document.getElementById('copyRewriteBtn'),
};

// ==================== API BASE ====================
const API_BASE = '/api';

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  initUploadZone();
  initButtons();
});

// ==================== FILE UPLOAD ZONE ====================

function initUploadZone() {
  const { uploadZone, fileInput, removeFileBtn } = DOM;

  // Click to open file picker
  uploadZone.addEventListener('click', () => fileInput.click());

  // File selected via picker
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFileSelection(e.target.files[0]);
    }
  });

  // Drag & drop events
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  });

  // Remove file button
  removeFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearFile();
  });
}

/**
 * Validates and displays the selected file
 */
function handleFileSelection(file) {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const maxSize = 10 * 1024 * 1024; // 10 MB

  if (!allowedTypes.includes(file.type)) {
    showToast('Invalid file type. Please upload a PDF or DOCX file.', 'error');
    return;
  }

  if (file.size > maxSize) {
    showToast('File is too large. Maximum allowed size is 10 MB.', 'error');
    return;
  }

  state.file = file;
  DOM.fileName.textContent = file.name;
  DOM.fileSize.textContent = formatFileSize(file.size);
  DOM.fileInfo.classList.add('show');
  DOM.uploadBtn.disabled = false;

  showToast(`"${file.name}" selected successfully!`, 'success');
}

/**
 * Clears the selected file and resets UI
 */
function clearFile() {
  state.file = null;
  state.resumeText = '';
  DOM.fileInput.value = '';
  DOM.fileInfo.classList.remove('show');
  DOM.uploadBtn.disabled = true;
  DOM.actionsSection.classList.remove('active');
  DOM.resultsSection.classList.remove('active');
}

// ==================== BUTTONS ====================

function initButtons() {
  DOM.uploadBtn.addEventListener('click', handleUpload);
  DOM.analyzeBtn.addEventListener('click', handleAnalyze);
  DOM.matchBtn.addEventListener('click', handleMatch);
  DOM.rewriteBtn.addEventListener('click', handleRewrite);
  DOM.copyRewriteBtn.addEventListener('click', handleCopyRewrite);
}

// ==================== UPLOAD HANDLER ====================

async function handleUpload() {
  if (!state.file) return;

  const formData = new FormData();
  formData.append('resume', state.file);

  showLoading('Uploading and extracting text from your resume...');

  try {
    const response = await fetch(`${API_BASE}/upload-resume`, {
      method: 'POST',
      body: formData,
    });

    const text = await response.text();

    if (!text) {
      throw new Error('Server returned empty response');
    }

    const data = JSON.parse(text);

    if (!data.success) {
      throw new Error(data.message || 'Upload failed');
    }

    // Save extracted resume text
    state.resumeText = data.data.resumeText;

    // Show action buttons
    DOM.actionsSection.classList.add('active');

    showToast(
      'Resume text extracted successfully! Choose an action below.',
      'success'
    );

  } catch (error) {
    console.error(error);

    showToast(
      error.message || 'Failed to upload resume. Please try again.',
      'error'
    );

  } finally {
    hideLoading();
  }
}

// ==================== ANALYZE HANDLER ====================

async function handleAnalyze() {
  if (!state.resumeText) {
    showToast('Please upload a resume first.', 'error');
    return;
  }

  showLoading('AI is analyzing your resume for grammar, impact, and ATS compatibility...');

  try {
    const response = await fetch(`${API_BASE}/analyze-resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: state.resumeText }),
    });

    const data = await response.json();

    if (!data.success) throw new Error(data.message);

    state.analysisData = data.data;

    // Show results and render
    DOM.resultsSection.classList.add('active');
    renderScore(data.data);
    renderAnalysis(data.data);

    // Switch to Score tab
    activateTab('tab-score');
    showToast('Analysis complete! Check your score and detailed feedback.', 'success');
  } catch (error) {
    showToast(error.message || 'Analysis failed. Please try again.', 'error');
  } finally {
    hideLoading();
  }
}

// ==================== MATCH HANDLER ====================

async function handleMatch() {
  if (!state.resumeText) {
    showToast('Please upload a resume first.', 'error');
    return;
  }

  const jobDescription = DOM.jobDescInput.value.trim();
  if (!jobDescription) {
    showToast('Please paste a job description to match against.', 'error');
    DOM.jobDescInput.focus();
    return;
  }

  showLoading('Comparing your resume against the job description...');

  try {
    const response = await fetch(`${API_BASE}/match-job`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: state.resumeText, jobDescription }),
    });

    const data = await response.json();

    if (!data.success) throw new Error(data.message);

    state.matchData = data.data;

    DOM.resultsSection.classList.add('active');
    renderMatch(data.data);
    activateTab('tab-match');
    showToast('Job matching complete! See your compatibility score.', 'success');
  } catch (error) {
    showToast(error.message || 'Job matching failed. Please try again.', 'error');
  } finally {
    hideLoading();
  }
}

// ==================== REWRITE HANDLER ====================

async function handleRewrite() {
  if (!state.resumeText) {
    showToast('Please upload a resume first.', 'error');
    return;
  }

  const jobDescription = DOM.jobDescInput.value.trim();

  showLoading('Generating an ATS-optimized rewrite of your resume...');

  try {
    const response = await fetch(`${API_BASE}/rewrite-resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: state.resumeText, jobDescription }),
    });

    const data = await response.json();

    if (!data.success) throw new Error(data.message);

    state.rewriteData = data.data;

    DOM.resultsSection.classList.add('active');
    renderRewrite(data.data);
    activateTab('tab-rewrite');
    showToast('Resume rewrite complete! Your optimized resume is ready.', 'success');
  } catch (error) {
    showToast(error.message || 'Rewrite failed. Please try again.', 'error');
  } finally {
    hideLoading();
  }
}

// ==================== COPY REWRITE ====================

function handleCopyRewrite() {
  const text = document.getElementById('rewriteOutput').textContent;
  if (!text || text.includes('Click "Full Rewrite"')) {
    showToast('Nothing to copy. Generate a rewrite first.', 'info');
    return;
  }

  navigator.clipboard.writeText(text).then(() => {
    showToast('Rewritten resume copied to clipboard!', 'success');
    DOM.copyRewriteBtn.innerHTML = '<i class="bi bi-check-lg me-1"></i> Copied!';
    setTimeout(() => {
      DOM.copyRewriteBtn.innerHTML = '<i class="bi bi-clipboard me-1"></i> Copy to Clipboard';
    }, 2000);
  }).catch(() => {
    showToast('Failed to copy. Please select and copy manually.', 'error');
  });
}

// ==================== RENDER: SCORE ====================

function renderScore(data) {
  const score = data.overallScore || 0;
  const breakdown = data.scoreBreakdown || {};

  // Animate the score ring
  const circumference = 2 * Math.PI * 80; // r=80
  const offset = circumference - (score / 100) * circumference;
  const ring = document.getElementById('scoreRing');
  ring.style.strokeDasharray = circumference;

  // Trigger animation after a small delay
  setTimeout(() => {
    ring.style.strokeDashoffset = offset;
  }, 100);

  // Animate the score number
  animateNumber('scoreNumber', score);

  // Overall feedback
  document.getElementById('overallFeedback').textContent = data.overallFeedback || '';

  // Breakdown bars + scores
  const categories = [
    { id: 'content', key: 'content' },
    { id: 'skills', key: 'skills' },
    { id: 'experience', key: 'experience' },
    { id: 'ats', key: 'atsCompatibility' },
  ];

  categories.forEach(({ id, key }) => {
    const val = breakdown[key] || 0;
    document.getElementById(`${id}Score`).textContent = val;
    setTimeout(() => {
      document.getElementById(`${id}Bar`).style.width = `${val}%`;
    }, 200);
  });
}

/**
 * Smoothly counts up a number element from 0 to target
 */
function animateNumber(elementId, target) {
  const el = document.getElementById(elementId);
  let current = 0;
  const step = Math.max(1, Math.floor(target / 40));
  const interval = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(interval);
    }
    el.textContent = current;
  }, 30);
}

// ==================== RENDER: ANALYSIS ====================

function renderAnalysis(data) {
  // Grammar Issues
  const grammarEl = document.getElementById('grammarIssues');
  const grammar = data.grammarIssues || [];
  if (grammar.length === 0) {
    grammarEl.innerHTML = '<p class="text-success"><i class="bi bi-check-circle me-1"></i> No grammar issues found!</p>';
  } else {
    grammarEl.innerHTML = grammar.map(item => `
      <div class="issue-card">
        <div class="issue-original"><i class="bi bi-x-circle me-1"></i> ${escapeHtml(item.original)}</div>
        <div class="issue-improved"><i class="bi bi-check-circle me-1"></i> ${escapeHtml(item.suggestion)}</div>
        <div class="issue-reason">${escapeHtml(item.explanation)}</div>
      </div>
    `).join('');
  }

  // Weak Sentences
  const weakEl = document.getElementById('weakSentences');
  const weak = data.weakSentences || [];
  if (weak.length === 0) {
    weakEl.innerHTML = '<p class="text-success"><i class="bi bi-check-circle me-1"></i> All sentences are strong and impactful!</p>';
  } else {
    weakEl.innerHTML = weak.map(item => `
      <div class="issue-card">
        <div class="issue-original"><i class="bi bi-arrow-right me-1"></i> ${escapeHtml(item.original)}</div>
        <div class="issue-improved"><i class="bi bi-stars me-1"></i> ${escapeHtml(item.improved)}</div>
        <div class="issue-reason">${escapeHtml(item.reason)}</div>
      </div>
    `).join('');
  }

  // Action Verbs
  const verbsEl = document.getElementById('actionVerbs');
  const verbs = data.missingActionVerbs || {};
  let verbsHtml = '';

  if (verbs.examples && verbs.examples.length > 0) {
    verbsHtml += '<h6 class="text-muted mb-2">Sentences missing action verbs:</h6>';
    verbsHtml += verbs.examples.map(ex => `
      <div class="issue-card">
        <div class="issue-original">${escapeHtml(ex)}</div>
      </div>
    `).join('');
  }

  if (verbs.suggestedVerbs && verbs.suggestedVerbs.length > 0) {
    verbsHtml += '<h6 class="text-muted mt-3 mb-2">Suggested action verbs to use:</h6>';
    verbsHtml += '<div>' + verbs.suggestedVerbs.map(v =>
      `<span class="verb-chip">${escapeHtml(v)}</span>`
    ).join('') + '</div>';
  }

  verbsEl.innerHTML = verbsHtml || '<p class="text-success"><i class="bi bi-check-circle me-1"></i> Good use of action verbs!</p>';

  // ATS Optimization
  const atsEl = document.getElementById('atsOptimization');
  const ats = data.atsOptimization || {};
  let atsHtml = '';

  if (ats.issues && ats.issues.length > 0) {
    atsHtml += '<h6 class="text-danger mb-2"><i class="bi bi-exclamation-triangle me-1"></i> Issues</h6>';
    atsHtml += '<ul class="list-unstyled">' + ats.issues.map(issue =>
      `<li class="mb-2"><i class="bi bi-dash me-1 text-danger"></i>${escapeHtml(issue)}</li>`
    ).join('') + '</ul>';
  }

  if (ats.recommendations && ats.recommendations.length > 0) {
    atsHtml += '<h6 class="text-success mt-3 mb-2"><i class="bi bi-lightbulb me-1"></i> Recommendations</h6>';
    atsHtml += '<ul class="list-unstyled">' + ats.recommendations.map(rec =>
      `<li class="mb-2"><i class="bi bi-check2 me-1 text-success"></i>${escapeHtml(rec)}</li>`
    ).join('') + '</ul>';
  }

  atsEl.innerHTML = atsHtml || '<p class="text-success"><i class="bi bi-check-circle me-1"></i> Resume is ATS-friendly!</p>';

  // Missing Keywords
  const keywordsEl = document.getElementById('missingKeywordsAnalysis');
  const keywords = data.missingKeywords || [];
  if (keywords.length > 0) {
    keywordsEl.innerHTML = '<div>' + keywords.map(kw =>
      `<span class="keyword-badge keyword-missing">${escapeHtml(kw)}</span>`
    ).join('') + '</div>';
  } else {
    keywordsEl.innerHTML = '<p class="text-success"><i class="bi bi-check-circle me-1"></i> No critical keywords missing!</p>';
  }

  // Final Suggestions
  const suggestionsEl = document.getElementById('finalSuggestions');
  const suggestions = data.finalSuggestions || [];
  if (suggestions.length > 0) {
    suggestionsEl.innerHTML = '<ul class="list-unstyled">' + suggestions.map(s =>
      `<li class="mb-2"><i class="bi bi-arrow-right-circle me-1 text-info"></i>${escapeHtml(s)}</li>`
    ).join('') + '</ul>';
  } else {
    suggestionsEl.innerHTML = '<p class="text-success"><i class="bi bi-check-circle me-1"></i> Your resume looks great!</p>';
  }
}

// ==================== RENDER: JOB MATCH ====================

function renderMatch(data) {
  const percent = data.matchPercentage || 0;

  // Match percentage with color class
  const percentEl = document.getElementById('matchPercent');
  percentEl.textContent = `${percent}%`;
  percentEl.className = 'match-percentage';
  if (percent >= 75) percentEl.classList.add('match-high');
  else if (percent >= 50) percentEl.classList.add('match-medium');
  else percentEl.classList.add('match-low');

  // Skills gap
  const skillsGapEl = document.getElementById('skillsGap');
  const skillsGap = data.skillsGap || [];
  skillsGapEl.innerHTML = skillsGap.length > 0
    ? skillsGap.map(skill => `<span class="keyword-badge keyword-missing">${escapeHtml(skill)}</span>`).join('')
    : '<span class="text-success">No critical skills missing!</span>';

  // Missing keywords
  const missingEl = document.getElementById('missingKeywords');
  const missing = data.missingKeywords || [];
  missingEl.innerHTML = missing.length > 0
    ? missing.map(kw => `<span class="keyword-badge keyword-missing">${escapeHtml(kw)}</span>`).join('')
    : '<span class="text-success">No critical keywords missing!</span>';

  // Suggestions
  const suggestionsEl = document.getElementById('matchSuggestions');
  const suggestions = data.suggestions || [];
  if (suggestions.length > 0) {
    suggestionsEl.innerHTML = suggestions.map(s => `
      <div class="issue-card">
        <h6 class="mb-1" style="color: var(--accent-purple); font-size: 0.9rem;">${escapeHtml(s.area)}</h6>
        <p class="mb-0" style="color: var(--text-secondary); font-size: 0.88rem;">${escapeHtml(s.suggestion)}</p>
      </div>
    `).join('');
  } else {
    suggestionsEl.innerHTML = '<p class="text-success">Your resume is well-matched!</p>';
  }
}

// ==================== RENDER: REWRITE ====================

function renderRewrite(data) {
  // The rewritten resume text
  document.getElementById('rewriteOutput').textContent = data.rewrittenResume || 'No rewritten content available.';

  // Key improvements
  const improvements = data.keyImprovements || [];
  const improvementsContainer = document.getElementById('rewriteImprovements');
  const improvementsList = document.getElementById('improvementsList');

  if (improvements.length > 0) {
    improvementsContainer.style.display = 'block';
    improvementsList.innerHTML = improvements.map(imp =>
      `<span class="improvement-chip"><i class="bi bi-check-circle-fill"></i> ${escapeHtml(imp)}</span>`
    ).join('');
  }

  // Changes summary
  const changes = data.changesSummary || [];
  const changesContainer = document.getElementById('rewriteChanges');
  const changesList = document.getElementById('changesList');

  if (changes.length > 0) {
    changesContainer.style.display = 'block';
    changesList.innerHTML = changes.map(c => `
      <div class="issue-card">
        <h6 class="mb-1" style="color: var(--accent-purple); font-size: 0.9rem;">${escapeHtml(c.section)}</h6>
        <p class="mb-0" style="color: var(--text-secondary); font-size: 0.88rem;">${escapeHtml(c.change)}</p>
      </div>
    `).join('');
  }

  // Tips
  if (data.tips && data.tips.length > 0) {
    const tipsHtml = `
      <div class="mt-4">
        <h5 class="mb-3"><i class="bi bi-info-circle me-2 text-info"></i>Pro Tips</h5>
        <ul class="list-unstyled">
          ${data.tips.map(tip => `<li class="mb-2"><i class="bi bi-arrow-right-circle me-1 text-info"></i>${escapeHtml(tip)}</li>`).join('')}
        </ul>
      </div>
    `;
    changesList.insertAdjacentHTML('afterend', tipsHtml);
  }
}

// ==================== UI HELPERS ====================

/**
 * Activates a specific Bootstrap tab by its target pane ID
 */
function activateTab(tabId) {
  const tabBtn = document.querySelector(`[data-bs-target="#${tabId}"]`);
  if (tabBtn) {
    const tab = new bootstrap.Tab(tabBtn);
    tab.show();
  }
}

/**
 * Shows the full-screen loading overlay with custom text
 */
function showLoading(text) {
  DOM.loadingText.textContent = text || 'Processing...';
  DOM.loadingOverlay.classList.add('active');
}

/**
 * Hides the loading overlay
 */
function hideLoading() {
  DOM.loadingOverlay.classList.remove('active');
}

/**
 * Displays a toast notification
 * @param {string} message - Message to display
 * @param {'success'|'error'|'info'} type - Toast type
 */
function showToast(message, type = 'info') {
  const icons = {
    success: 'bi-check-circle-fill',
    error: 'bi-exclamation-triangle-fill',
    info: 'bi-info-circle-fill',
  };

  const toast = document.createElement('div');
  toast.className = `custom-toast toast-${type}`;
  toast.innerHTML = `<i class="bi ${icons[type]}"></i><span>${escapeHtml(message)}</span>`;
  DOM.toastContainer.appendChild(toast);

  // Auto-dismiss after 5 seconds
  setTimeout(() => {
    toast.classList.add('toast-exit');
    toast.addEventListener('animationend', () => toast.remove());
  }, 5000);
}

/**
 * Formats bytes to human-readable file size
 */
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * Escapes HTML to prevent XSS when inserting user/API content into the DOM
 */
function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
