import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, FileText } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();


  return (
    <nav style={{ padding: '1.5rem', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border-color)' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" className="text-gradient" style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <img src="/snk-favicon.jpg" alt="SNK Logo" style={{ width: '32px', height: '32px', borderRadius: '8px', boxShadow: '0 0 12px rgba(99, 102, 241, 0.6)' }} />
          <span>SNK CV Optimizer</span>
        </Link>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {user ? (
            <>
              <Link to="/upload" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                Workspace
              </Link>
              <Link to="/dashboard" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                Dashboard
              </Link>
              <Link to="/profile" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                Profile
              </Link>
              <button 
                onClick={() => { logout(); navigate('/'); }} 
                className="btn" 
                style={{ background: 'transparent', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => { logout(); navigate('/'); }} 
                className="btn btn-primary" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', border: 'none', cursor: 'pointer' }}
              >
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
