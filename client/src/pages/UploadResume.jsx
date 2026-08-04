import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Upload, FileText, CheckCircle, AlertTriangle, Briefcase, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const UploadResume = () => {
  const { user, guestMode } = useAuth();
  const [file, setFile] = useState(null);
  
  // State for the uploaded resume
  const [resumeId, setResumeId] = useState(null);
  const [resumeText, setResumeText] = useState('');
  
  // States for active tools
  const [activeTool, setActiveTool] = useState(null); // 'ats', 'jd', 'rewrite'
  
  // Tool specific states
  const [loadingAts, setLoadingAts] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  
  const [loadingJd, setLoadingJd] = useState(false);
  const [jobDesc, setJobDesc] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  
  const [loadingRewrite, setLoadingRewrite] = useState(false);
  const [rewritten, setRewritten] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const location = useLocation();

  useEffect(() => {
    const fetchHistoryItem = async () => {
      const query = new URLSearchParams(location.search);
      const id = query.get('id');
      
      if (id && user?.token) {
        try {
          const { data } = await axios.get('/api/history', {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          if (data.success) {
            const item = data.data.find(h => h._id === id);
            if (item) {
              setResumeId(item._id);
              setResumeText(item.resumeText);
              setFile({ name: item.originalFilename || 'Saved Resume' });
              setAnalysis(item.analysis);
              setJobDesc(item.jobDescription || '');
              setMatchResult(item.matchResult);
              setRewritten(item.rewrittenContent);
              setActiveTool('ats'); // open ATS by default
            }
          }
        } catch (err) {
          console.error("Failed to load history item", err);
        }
      }
    };
    
    fetchHistoryItem();
  }, [location.search, user]);

  const getHeaders = () => {
    return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      const headers = getHeaders();
      // axios automatically sets Content-Type for FormData, so we just pass Auth header
      const uploadRes = await axios.post('/api/upload-resume', formData, { headers });

      if (uploadRes.data.success) {
        setResumeId(uploadRes.data.data.resumeId);
        setResumeText(uploadRes.data.data.resumeText);
      }
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Failed to upload resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const runAtsCheck = async () => {
    if (analysis) return; // Already analyzed
    setLoadingAts(true);
    try {
      const res = await axios.post('/api/analyze-resume', 
        { resumeId, resumeText }, 
        { headers: getHeaders() }
      );
      setAnalysis(res.data.data);
    } catch (err) {
      console.error(err);
      alert('Failed to analyze resume');
    } finally {
      setLoadingAts(false);
    }
  };

  const runJdMatch = async () => {
    if (!jobDesc.trim()) return alert("Please enter a Job Description first.");
    setLoadingJd(true);
    try {
      const res = await axios.post('/api/match-job', 
        { resumeId, resumeText, jobDescription: jobDesc }, 
        { headers: getHeaders() }
      );
      setMatchResult(res.data.data);
    } catch (err) {
      console.error(err);
      alert('Failed to match job');
    } finally {
      setLoadingJd(false);
    }
  };

  const runRewrite = async () => {
    if (rewritten) return; // Already rewritten
    setLoadingRewrite(true);
    try {
      const res = await axios.post('/api/rewrite-resume', 
        { resumeId, resumeText, jobDescription: jobDesc }, 
        { headers: getHeaders() }
      );
      setRewritten(res.data.data);
    } catch (err) {
      console.error(err);
      alert('Failed to rewrite resume');
    } finally {
      setLoadingRewrite(false);
    }
  };

  const toggleTool = (tool) => {
    setActiveTool(activeTool === tool ? null : tool);
    if (tool === 'ats' && activeTool !== 'ats') runAtsCheck();
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 0' }}>
      {guestMode && (
        <div style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid #facc15', color: '#facc15', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'center' }}>
          <strong>Guest Mode:</strong> You are not logged in. Your analysis will not be saved.
        </div>
      )}

      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          SNK CV Optimizer
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Upload your resume to unlock powerful AI insights.</p>
      </div>

      {!resumeText ? (
        // UPLOAD STATE
        <div className="glass-panel animate-slide-up" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '3rem 2rem' }}>
          <div style={{ 
            border: '2px dashed var(--border-color)', 
            borderRadius: '12px', 
            padding: '3rem 1rem', 
            marginBottom: '1.5rem',
            background: 'rgba(0,0,0,0.2)',
            transition: 'border-color 0.3s ease'
          }}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--accent-primary)'; }}
          onDragLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.style.borderColor = 'var(--border-color)';
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) setFile(e.dataTransfer.files[0]);
          }}
          >
            <Upload size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>Drag & drop your resume</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Supports PDF and DOCX</p>
            
            <input 
              type="file" 
              accept=".pdf,.docx" 
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="file-upload"
            />
            <label htmlFor="file-upload" className="btn btn-secondary">
              Browse Files
            </label>
          </div>
          
          {file && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                <FileText size={20} color="var(--accent-primary)" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '250px' }}>{file.name}</span>
              </div>
              <button className={`btn btn-primary ${uploading ? 'pulse-glow' : ''}`} onClick={handleUpload} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Analyze Now'}
              </button>
            </div>
          )}

          {uploadError && <p style={{ color: '#ef4444' }}>{uploadError}</p>}
        </div>
      ) : (
        // TOOLS STATE
        <div className="animate-slide-up">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
            <FileText color="var(--accent-primary)" size={24} />
            <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{file?.name || 'Resume Uploaded'}</span>
            <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', marginLeft: 'auto' }} onClick={() => { setResumeText(''); setFile(null); setAnalysis(null); setMatchResult(null); setRewritten(''); setActiveTool(null); }}>
              Upload New
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            {/* ATS Checker Card */}
            <div className={`tool-card ${activeTool === 'ats' ? 'active' : ''}`} onClick={() => toggleTool('ats')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '12px' }}>
                    <CheckCircle size={28} color="#6366f1" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>ATS Checker</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Scan for grammar & ATS score</p>
                  </div>
                </div>
                {activeTool === 'ats' ? <ChevronUp /> : <ChevronDown color="var(--text-secondary)" />}
              </div>
            </div>

            {/* JD Matcher Card */}
            <div className={`tool-card ${activeTool === 'jd' ? 'active' : ''}`} onClick={() => toggleTool('jd')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', background: 'rgba(236, 72, 153, 0.2)', borderRadius: '12px' }}>
                    <Briefcase size={28} color="#ec4899" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>JD Comparison</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Match against a job description</p>
                  </div>
                </div>
                {activeTool === 'jd' ? <ChevronUp /> : <ChevronDown color="var(--text-secondary)" />}
              </div>
            </div>

            {/* Rewrite Card */}
            <div className={`tool-card ${activeTool === 'rewrite' ? 'active' : ''}`} onClick={() => { toggleTool('rewrite'); if(!rewritten) runRewrite(); }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', background: 'rgba(168, 85, 247, 0.2)', borderRadius: '12px' }}>
                    <Zap size={28} color="#a855f7" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>AI Rewrite</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Generate an optimized version</p>
                  </div>
                </div>
                {activeTool === 'rewrite' ? <ChevronUp /> : <ChevronDown color="var(--text-secondary)" />}
              </div>
            </div>
          </div>

          {/* ACTIVE TOOL PANELS */}
          {activeTool === 'ats' && (
            <div className="glass-panel animate-slide-up" style={{ padding: '2rem' }}>
              {loadingAts ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="pulse-glow" style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--accent-primary)', margin: '0 auto 1rem' }}></div>
                  <p>Analyzing with Gemini AI...</p>
                </div>
              ) : analysis ? (
                <div>
                  {(() => {
                    const score = analysis.overallScore || analysis.atsScore || analysis.score || 0;
                    return (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                          <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: `conic-gradient(var(--accent-primary) ${score}%, var(--bg-primary) 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', flexShrink: 0 }}>
                            <div style={{ position: 'absolute', width: '102px', height: '102px', background: 'var(--bg-secondary)', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                              <span style={{ fontSize: '1.6rem', fontWeight: 'bold', color: score >= 75 ? '#4ade80' : score >= 50 ? '#facc15' : '#ef4444' }}>{score}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>OUT OF 100</span>
                            </div>
                          </div>
                          <div style={{ flex: 1, minWidth: '220px' }}>
                            <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>ATS Match Score</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '1rem' }}>
                              {analysis.overallFeedback || 'Based on standard Applicant Tracking System (ATS) optimization algorithms and formatting rules.'}
                            </p>
                            {analysis.scoreBreakdown && (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.8rem', background: 'rgba(255,255,255,0.03)', padding: '0.8rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Content</span><strong>{analysis.scoreBreakdown.content || 0}%</strong></div>
                                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Skills</span><strong>{analysis.scoreBreakdown.skills || 0}%</strong></div>
                                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Experience</span><strong>{analysis.scoreBreakdown.experience || 0}%</strong></div>
                                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>ATS Compat</span><strong>{analysis.scoreBreakdown.atsCompatibility || 0}%</strong></div>
                              </div>
                            )}
                          </div>
                        </div>

                        {analysis.atsOptimization && (analysis.atsOptimization.issues?.length > 0 || analysis.atsOptimization.recommendations?.length > 0) && (
                          <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6366f1', marginBottom: '1rem', fontSize: '1.1rem' }}><CheckCircle size={20} /> ATS Formatting & Optimization</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                              {analysis.atsOptimization.issues?.length > 0 && (
                                <div style={{ background: 'rgba(239, 68, 68, 0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                  <strong style={{ color: '#ef4444', display: 'block', marginBottom: '0.5rem' }}>Detected Issues:</strong>
                                  <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem', margin: 0 }}>
                                    {analysis.atsOptimization.issues.map((issue, idx) => <li key={idx} style={{ fontSize: '0.9rem' }}>{issue}</li>)}
                                  </ul>
                                </div>
                              )}
                              {analysis.atsOptimization.recommendations?.length > 0 && (
                                <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                  <strong style={{ color: '#10b981', display: 'block', marginBottom: '0.5rem' }}>Recommendations:</strong>
                                  <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem', margin: 0 }}>
                                    {analysis.atsOptimization.recommendations.map((rec, idx) => <li key={idx} style={{ fontSize: '0.9rem' }}>{rec}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                          <div>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444', marginBottom: '1rem' }}><AlertTriangle size={18} /> Weak Sentences</h4>
                            <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              {analysis.weakSentences?.length ? analysis.weakSentences.map((s, i) => <li key={i} style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{s}</li>) : <li style={{ color: '#10b981' }}>None found! Well done.</li>}
                            </ul>
                          </div>
                          <div>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', marginBottom: '1rem' }}><FileText size={18} /> Grammar & Phrasing Issues</h4>
                            <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              {analysis.grammarIssues?.length ? analysis.grammarIssues.map((s, i) => <li key={i} style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{s}</li>) : <li style={{ color: '#10b981' }}>No obvious grammar issues found!</li>}
                            </ul>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : null}
            </div>
          )}

          {activeTool === 'jd' && (
            <div className="glass-panel animate-slide-up" style={{ padding: '2rem' }}>
              <div className="input-group">
                <label>Target Job Description</label>
                <textarea 
                  className="input-field" 
                  rows="5" 
                  placeholder="Paste the job description here..."
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                />
              </div>
              <button className={`btn btn-primary ${loadingJd ? 'pulse-glow' : ''}`} onClick={runJdMatch} disabled={loadingJd}>
                {loadingJd ? 'Matching...' : 'Compare against JD'}
              </button>

              {matchResult && (
                <div className="animate-slide-up" style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'conic-gradient(#ec4899 '+matchResult.matchPercentage+'%, var(--bg-primary) 0)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                      <div style={{ position: 'absolute', width: '85px', height: '85px', background: 'var(--bg-secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                        {matchResult.matchPercentage}%
                      </div>
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>JD Match</h3>
                      <p style={{ color: 'var(--text-secondary)' }}>How well your resume aligns with the role</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 style={{ color: '#10b981', marginBottom: '1rem' }}>Matching Keywords</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
                      {matchResult.matchingKeywords?.map((kw, i) => (
                        <span key={i} style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>{kw}</span>
                      ))}
                    </div>

                    <h4 style={{ color: '#ef4444', marginBottom: '1rem' }}>Missing Keywords</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {matchResult.missingKeywords?.map((kw, i) => (
                        <span key={i} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>{kw}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTool === 'rewrite' && (
            <div className="glass-panel animate-slide-up" style={{ padding: '2rem' }}>
              {loadingRewrite ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="pulse-glow" style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#a855f7', margin: '0 auto 1rem' }}></div>
                  <p>Rewriting resume (this may take a few seconds)...</p>
                </div>
              ) : rewritten ? (
                <div>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', marginBottom: '1.5rem', color: '#a855f7' }}>
                    <Zap /> ATS-Optimized Output
                  </h3>
                  <div style={{ background: 'var(--bg-primary)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflowY: 'auto', maxHeight: '500px' }}>
                    <div style={{ lineHeight: '1.8', color: 'var(--text-primary)' }}>
                      <ReactMarkdown>{typeof rewritten === 'string' ? rewritten : JSON.stringify(rewritten, null, 2)}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadResume;
