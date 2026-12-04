import React from 'react';
import { NavLink } from 'react-router-dom';
import { Layers, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.badge}>404</div>
        <h1 style={styles.title}>Page Not Found</h1>
        <p style={styles.desc}>
          The page or route you are looking for does not exist in TaskFlow or has been moved.
        </p>
        <NavLink to="/dashboard" className="btn btn-primary" style={{ marginTop: '20px' }}>
          <ArrowLeft size={16} /> Return to Dashboard
        </NavLink>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  card: {
    textAlign: 'center',
    maxWidth: '480px',
  },
  badge: {
    fontSize: '4rem',
    fontWeight: '900',
    color: '#4f46e5',
    letterSpacing: '-0.04em',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '800',
    color: '#0f172a',
    marginTop: '8px',
  },
  desc: {
    fontSize: '0.925rem',
    color: '#64748b',
    marginTop: '8px',
    lineHeight: 1.5,
  },
};

export default NotFoundPage;
