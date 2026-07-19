import { Link } from 'react-router-dom';
import { FileText, Sparkles, Target, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '5rem 0', maxWidth: '800px', margin: '0 auto' }}>
        <div className="animate-fade-in">
          <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', lineHeight: '1.2' }}>
            Elevate Your Resume with <span className="text-gradient">AI Power</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>
            Analyze, match, and rewrite your resume for the modern job market using advanced AI technology. Get past the ATS and land your dream job.
          </p>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to={user ? "/upload" : "/register"} className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              <Sparkles size={20} /> Start Optimizing Now
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginTop: '5rem' }}>
          <div className="glass-panel" style={{ textAlign: 'left' }}>
            <FileText size={32} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Smart Analysis</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Deep scan of your resume for grammar, action verbs, and ATS compatibility.</p>
          </div>
          
          <div className="glass-panel" style={{ textAlign: 'left' }}>
            <Target size={32} color="#ec4899" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Job Matching</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Compare your resume against any job description to find skill gaps and missing keywords.</p>
          </div>
          
          <div className="glass-panel" style={{ textAlign: 'left' }}>
            <Zap size={32} color="#a855f7" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>AI Rewrite</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Generate a completely rewritten, optimized version of your resume instantly.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
