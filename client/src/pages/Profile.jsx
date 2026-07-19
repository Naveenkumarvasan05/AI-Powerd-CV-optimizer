import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, ShieldCheck, ArrowLeft } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 0', maxWidth: '600px' }}>
      <button 
        onClick={() => window.history.back()} 
        className="btn btn-secondary" 
        style={{ marginBottom: '2rem', padding: '0.5rem', borderRadius: '50%', display: 'inline-flex' }}
        title="Go Back"
      >
        <ArrowLeft size={20} />
      </button>

      <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '2rem', textAlign: 'center' }}>
        My Profile
      </h2>
      
      <div className="glass-panel animate-slide-up" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <div style={{ 
          width: '100px', height: '100px', borderRadius: '50%', 
          background: 'var(--accent-gradient)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem',
          boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)'
        }}>
          <span style={{ fontSize: '3rem', fontWeight: 'bold', color: '#fff' }}>
            {user.name?.charAt(0).toUpperCase()}
          </span>
        </div>

        <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
          {user.name}
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>
          <Mail size={16} />
          <span>{user.email}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left', background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Account Status</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontSize: '0.9rem', background: 'rgba(16,185,129,0.1)', padding: '0.3rem 0.8rem', borderRadius: '20px' }}>
              <ShieldCheck size={16} /> Active
            </span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Authentication</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#3b82f6', fontSize: '0.9rem', background: 'rgba(59,130,246,0.1)', padding: '0.3rem 0.8rem', borderRadius: '20px' }}>
              <Shield size={16} /> Google OAuth
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
