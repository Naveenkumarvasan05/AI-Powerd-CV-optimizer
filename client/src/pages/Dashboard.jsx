import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Clock, FileText, ArrowLeft } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await axios.get('/api/history', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (data.success) {
          setHistory(data.data);
        }
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.token) {
      fetchHistory();
    }
  }, [user]);

  if (loading) return <div className="container min-h-screen flex-center">Loading...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 0' }}>
      <button 
        onClick={() => window.history.back()} 
        className="btn btn-secondary" 
        style={{ marginBottom: '2rem', padding: '0.5rem', borderRadius: '50%', display: 'inline-flex' }}
        title="Go Back"
      >
        <ArrowLeft size={20} />
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome, {user.name}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your resume analyses and job matches.</p>
        </div>
        <Link to="/upload" className="btn btn-primary">
          <Plus size={18} /> New Analysis
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FileText size={48} color="var(--text-secondary)" style={{ margin: '0 auto 1rem' }} />
          <h3>No resumes found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', marginTop: '0.5rem' }}>You haven't analyzed any resumes yet.</p>
          <Link to="/upload" className="btn btn-primary">Upload your first resume</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {history.map((item) => (
            <div key={item._id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                <Clock size={14} /> {new Date(item.createdAt).toLocaleDateString()}
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                {item.jobDescription ? "Targeted Job Match" : "General Analysis"}
              </h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                <span style={{ 
                  background: item.analysis?.overallScore > 70 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                  color: item.analysis?.overallScore > 70 ? '#4ade80' : '#facc15',
                  padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold'
                }}>
                  Score: {item.analysis?.overallScore || 'N/A'}
                </span>
                <Link to={`/upload?id=${item._id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                  View Results
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
