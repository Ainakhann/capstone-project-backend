import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layers, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await login(email, password);
      if (data && data.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={styles.logoBadge}>
            <Layers size={24} color="#ffffff" />
          </div>
          <h2 style={styles.title}>Welcome back to TaskFlow</h2>
          <p style={styles.subtitle}>Enter your credentials to access your workspace</p>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={styles.inputWrap}>
              <Mail size={16} color="#94a3b8" style={styles.inputIcon} />
              <input
                type="email"
                required
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={styles.inputWrap}>
              <Lock size={16} color="#94a3b8" style={styles.inputIcon} />
              <input
                type="password"
                required
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '8px' }}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div style={styles.demoSection}>
          <p style={styles.demoText}>Quick viva test accounts:</p>
          <div style={styles.demoButtons}>
            <button
              type="button"
              onClick={() => handleFillDemo('admin@taskflow.com')}
              style={styles.demoBtn}
            >
              Admin Demo
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('pm@taskflow.com')}
              style={styles.demoBtn}
            >
              PM Demo
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('dev@taskflow.com')}
              style={styles.demoBtn}
            >
              Dev Demo
            </button>
          </div>
        </div>

        <div style={styles.footerText}>
          Don't have an account?{' '}
          <NavLink to="/register" style={{ color: '#4f46e5', fontWeight: '600' }}>
            Register new account
          </NavLink>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    padding: '24px',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '36px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
    border: '1px solid #e2e8f0',
  },
  logoBadge: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    backgroundColor: '#4f46e5',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '12px',
  },
  title: {
    fontSize: '1.35rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: '#64748b',
    marginTop: '4px',
  },
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    fontSize: '0.8125rem',
    marginBottom: '16px',
  },
  inputWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
  },
  demoSection: {
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #f1f5f9',
    textAlign: 'center',
  },
  demoText: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: '600',
    marginBottom: '8px',
  },
  demoButtons: {
    display: 'flex',
    gap: '6px',
    justifyContent: 'center',
  },
  demoBtn: {
    fontSize: '0.75rem',
    padding: '4px 10px',
    borderRadius: '6px',
    backgroundColor: '#f1f5f9',
    color: '#334155',
    fontWeight: '600',
    border: '1px solid #e2e8f0',
  },
  footerText: {
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '0.85rem',
    color: '#64748b',
  },
};

export default LoginPage;
