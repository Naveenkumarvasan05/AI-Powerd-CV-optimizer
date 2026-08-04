import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ArrowRight } from 'lucide-react';

const AuthSplash = () => {
  const { user, guestMode, loginWithGoogle, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/upload');
    }
  }, [user, navigate]);

  const handleGoogleSuccess = async (credentialResponse) => {
    const res = await loginWithGoogle(credentialResponse);
    if (res?.success) {
      navigate('/upload');
    } else {
      alert(`Login error: ${res?.message || 'Server rejected login. Ensure backend is running!'}`);
    }
  };

  const handleSkip = () => {
    continueAsGuest();
    navigate('/upload');
  };

  return (
    <div className="container min-h-screen flex-center">
      <div className="glass-panel animate-fade-in" style={{ maxWidth: '500px', width: '100%', textAlign: 'center', padding: '3rem 2rem' }}>
        <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(96,165,250,0.2), rgba(167,139,250,0.2))', marginBottom: '1.5rem' }}>
          <Sparkles size={48} color="var(--primary-color)" />
        </div>
        
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>SNK CV Optimizer</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Analyze, match, and rewrite your resume using the power of Gemini AI. Get hired faster.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => alert('Google login failed')}
              theme="filled_black"
              shape="pill"
              size="large"
              text="continue_with"
            />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
          </div>

          <button 
            onClick={handleSkip}
            style={{ 
              background: 'transparent', 
              border: '1px solid var(--border-color)', 
              color: 'var(--text-primary)',
              padding: '0.8rem 2rem',
              borderRadius: '999px',
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
            onMouseOut={(e) => e.target.style.background = 'transparent'}
          >
            Skip & Continue as Guest <ArrowRight size={18} />
          </button>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '1rem' }}>
            Guest mode does not save your history to the database.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthSplash;
