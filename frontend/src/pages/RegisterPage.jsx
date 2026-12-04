import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layers, Lock, Mail, User, Briefcase, AlertCircle, ArrowRight } from 'lucide-react';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Admin', // Default to Admin for easy workspace bootstrapping
    title: 'Lead Engineer',
    department: 'Engineering',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await register(formData);
      if (data && data.success) {
        // Redirect to workspace setup
        navigate('/workspaces');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Email might already exist.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={styles.logoBadge}>
            <Layers size={24} color="#ffffff" />
          </div>
          <h2 style={styles.title}>Create your TaskFlow Account</h2>
          <p style={styles.subtitle}>Full-Stack Capstone Project Registration</p>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={styles.inputWrap}>
              <User size={16} color="#94a3b8" style={styles.inputIcon} />
              <input
                type="text"
                name="name"
                required
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="Jane Doe"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Work Email</label>
            <div style={styles.inputWrap}>
              <Mail size={16} color="#94a3b8" style={styles.inputIcon} />
              <input
                type="email"
                name="email"
                required
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="jane@company.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 6 characters)</label>
            <div style={styles.inputWrap}>
              <Lock size={16} color="#94a3b8" style={styles.inputIcon} />
              <input
                type="password"
                name="password"
                required
                minLength={6}
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">User Role</label>
              <select
                name="role"
                className="form-control"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="Admin">Admin / Owner</option>
                <option value="Project Manager">Project Manager</option>
                <option value="Team Member">Team Member</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Job Title</label>
              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="Product Lead"
                value={formData.title}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '12px' }}
          >
            {submitting ? 'Creating account...' : 'Create Account'}
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={styles.footerText}>
          Already registered?{' '}
          <NavLink to="/login" style={{ color: '#4f46e5', fontWeight: '600' }}>
            Sign In here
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
    maxWidth: '460px',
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
  footerText: {
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '0.85rem',
    color: '#64748b',
  },
};

export default RegisterPage;
