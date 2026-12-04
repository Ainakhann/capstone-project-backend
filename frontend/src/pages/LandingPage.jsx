import React from 'react';
import { NavLink } from 'react-router-dom';
import { CheckCircle2, Layers, ShieldCheck, Kanban, Users, ArrowRight, Zap, Bell, CheckSquare } from 'lucide-react';

const LandingPage = () => {
  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <nav style={styles.nav}>
        <div style={styles.logo}>
          <div style={styles.logoBadge}>
            <Layers size={20} color="#fff" />
          </div>
          <span style={styles.brandTitle}>TaskFlow</span>
        </div>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <NavLink to="/login" className="btn btn-secondary">
            Sign In
          </NavLink>
          <NavLink to="/register" className="btn btn-primary">
            Get Started Free
          </NavLink>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.pillBadge}>
          <Zap size={14} color="#4f46e5" />
          <span>Full-Stack Web Development Capstone Project</span>
        </div>
        <h1 style={styles.heroHeading}>
          Manage Projects, Tasks & Teams <br />
          <span style={{ color: '#4f46e5' }}>With Complete Clarity & Speed</span>
        </h1>
        <p style={styles.heroSub}>
          TaskFlow is an enterprise-grade project management and team collaboration platform built with
          React, Node.js, Express, and MongoDB. Features interactive Kanban boards, role-based workflows, and real-time dashboard analytics.
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '24px' }}>
          <NavLink to="/register" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
            Start Using TaskFlow <ArrowRight size={18} />
          </NavLink>
          <NavLink to="/login" className="btn btn-secondary" style={{ padding: '12px 24px', fontSize: '1rem' }}>
            Live Demo Login
          </NavLink>
        </div>

        {/* Demo Credentials Alert */}
        <div style={styles.demoCard}>
          <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>
            Quick Demo Accounts for Faculty / Viva Evaluation:
          </div>
          <div style={styles.credentialsGrid}>
            <div style={styles.credItem}>
              <strong>Admin:</strong> admin@taskflow.com | password123
            </div>
            <div style={styles.credItem}>
              <strong>Project Manager:</strong> pm@taskflow.com | password123
            </div>
            <div style={styles.credItem}>
              <strong>Team Member:</strong> dev@taskflow.com | password123
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section style={styles.features}>
        <div style={styles.featureGrid}>
          <div className="card" style={styles.featureCard}>
            <div style={{ ...styles.featureIcon, background: '#eef2ff' }}>
              <Kanban size={24} color="#4f46e5" />
            </div>
            <h3 style={styles.featureTitle}>Interactive Kanban Board</h3>
            <p style={styles.featureDesc}>
              Move tasks smoothly across To Do, In Progress, Review, and Done with instantaneous MongoDB persistence.
            </p>
          </div>

          <div className="card" style={styles.featureCard}>
            <div style={{ ...styles.featureIcon, background: '#ecfdf5' }}>
              <ShieldCheck size={24} color="#10b981" />
            </div>
            <h3 style={styles.featureTitle}>Role-Based Authorization</h3>
            <p style={styles.featureDesc}>
              Three distinct roles (Admin, Project Manager, Team Member) enforced through secure backend middleware checks.
            </p>
          </div>

          <div className="card" style={styles.featureCard}>
            <div style={{ ...styles.featureIcon, background: '#eff6ff' }}>
              <Users size={24} color="#3b82f6" />
            </div>
            <h3 style={styles.featureTitle}>Workspace Collaboration</h3>
            <p style={styles.featureDesc}>
              Simulated workspace invites, member management, threaded task comments, and real-time activity auditing.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>© 2026 TaskFlow Platform — Full-Stack Web Development Capstone Project.</p>
      </footer>
    </div>
  );
};

const styles = {
  nav: {
    height: '70px',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 48px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoBadge: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    backgroundColor: '#4f46e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: '1.25rem',
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: '-0.02em',
  },
  hero: {
    padding: '80px 24px 60px',
    textAlign: 'center',
    maxWidth: '900px',
    margin: '0 auto',
  },
  pillBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#eef2ff',
    color: '#4f46e5',
    fontSize: '0.8125rem',
    fontWeight: '700',
    padding: '6px 14px',
    borderRadius: '20px',
    marginBottom: '20px',
  },
  heroHeading: {
    fontSize: '3rem',
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 1.15,
    letterSpacing: '-0.03em',
    marginBottom: '20px',
  },
  heroSub: {
    fontSize: '1.125rem',
    color: '#475569',
    lineHeight: 1.6,
  },
  demoCard: {
    marginTop: '40px',
    padding: '20px',
    borderRadius: '12px',
    backgroundColor: '#f8fafc',
    border: '1px dashed #cbd5e1',
    textAlign: 'left',
  },
  credentialsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '12px',
    fontSize: '0.875rem',
    color: '#334155',
  },
  credItem: {
    backgroundColor: '#ffffff',
    padding: '10px 14px',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
  },
  features: {
    padding: '40px 48px 80px',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px',
  },
  featureCard: {
    padding: '30px',
  },
  featureIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  featureTitle: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: '8px',
  },
  featureDesc: {
    fontSize: '0.875rem',
    color: '#64748b',
    lineHeight: 1.6,
  },
  footer: {
    marginTop: 'auto',
    padding: '24px',
    borderTop: '1px solid #e2e8f0',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '0.875rem',
  },
};

export default LandingPage;
