import React, { useState } from 'react';
import api from '../utils/api';

const AuthPage = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Member');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.login(email, password);
        setSuccess('Login successful! Redirecting...');
        setTimeout(() => {
          onAuthSuccess(response.user);
        }, 800);
      } else {
        const response = await api.signup(name, email, password, role);
        setSuccess('Registration successful! Redirecting...');
        setTimeout(() => {
          onAuthSuccess(response.user);
        }, 800);
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <span style={{ fontSize: '2.5rem', marginRight: '0.5rem' }}>🚀</span>
            <span className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>TaskSync</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            {isLogin ? 'Manage your team tasks effectively' : 'Join and collaborate with your team'}
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <label className="input-label" htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                className="input-glass"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}

          <div className="input-group">
            <label className="input-label" htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="input-glass"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="input-glass"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <div className="input-group">
              <label className="input-label" htmlFor="role">Default Role</label>
              <select
                id="role"
                className="input-glass"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Member">Member (standard access)</option>
                <option value="Admin">Admin (can create projects)</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem', padding: '0.85rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? (
            <>
              Don't have an account?{' '}
              <span className="auth-link" onClick={() => { setIsLogin(false); setError(''); }}>
                Sign Up
              </span>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <span className="auth-link" onClick={() => { setIsLogin(true); setError(''); }}>
                Sign In
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
