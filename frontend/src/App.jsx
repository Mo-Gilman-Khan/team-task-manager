import React, { useState, useEffect } from 'react';
import api from './utils/api';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ProjectsList from './pages/ProjectsList';
import ProjectDetails from './pages/ProjectDetails';
import { 
  LayoutDashboard, 
  Briefcase, 
  LogOut, 
  Layers 
} from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard'); // dashboard, projects, project-details
  const [activeProjectId, setActiveProjectId] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      if (api.isAuthenticated()) {
        try {
          const profile = await api.getProfile();
          setUser(profile);
        } catch (err) {
          console.error('Session validation failed:', err);
          api.logout();
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setCurrentPage('dashboard');
    setActiveProjectId(null);
  };

  const navigateTo = (page, param = null) => {
    setCurrentPage(page);
    if (page === 'project-details') {
      setActiveProjectId(param);
    } else {
      setActiveProjectId(null);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-secondary)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🚀</div>
          <h2>Initializing TaskSync...</h2>
        </div>
      </div>
    );
  }

  // Render Login/Signup if not authenticated
  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <aside className="sidebar">
        <div>
          <div className="logo-area">
            <span style={{ fontSize: '1.8rem' }}>🚀</span>
            <h1 className="gradient-text" style={{ fontSize: '1.4rem', fontWeight: 800 }}>TaskSync</h1>
          </div>

          <ul className="nav-links">
            <li 
              className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => navigateTo('dashboard')}
            >
              <LayoutDashboard size={20} />
              Dashboard
            </li>
            <li 
              className={`nav-item ${currentPage === 'projects' || currentPage === 'project-details' ? 'active' : ''}`}
              onClick={() => navigateTo('projects')}
            >
              <Briefcase size={20} />
              Projects
            </li>
          </ul>
        </div>

        {/* User tag and Logout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="user-tag">
            <div className="user-avatar" title={user.name}>
              {getInitials(user.name)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
          </div>

          <button 
            className="btn btn-secondary nav-item" 
            onClick={handleLogout}
            style={{ width: '100%', justifyContent: 'flex-start', border: 'none', background: 'none' }}
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content pane */}
      <main className="main-content">
        {currentPage === 'dashboard' && (
          <Dashboard navigateTo={navigateTo} />
        )}
        
        {currentPage === 'projects' && (
          <ProjectsList navigateTo={navigateTo} />
        )}

        {currentPage === 'project-details' && (
          <ProjectDetails projectId={activeProjectId} navigateTo={navigateTo} />
        )}
      </main>
    </div>
  );
}

export default App;
