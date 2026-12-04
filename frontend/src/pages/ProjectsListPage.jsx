import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, FolderKanban, Users, Calendar, ArrowRight, CheckCircle2, Archive } from 'lucide-react';

const ProjectsListPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const isMember = user?.role === 'Team Member';
  const canCreate = user?.role === 'Admin' || user?.role === 'Project Manager';

  const loadProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/projects?archived=${showArchived}`);
      if (res.data.success) {
        setProjects(res.data.projects);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [showArchived]);

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">Manage workspace initiatives, team assignments & deadlines</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="btn btn-secondary"
            style={{ fontSize: '0.8125rem' }}
          >
            <Archive size={15} /> {showArchived ? 'View Active Projects' : 'View Archived'}
          </button>
          {canCreate && (
            <NavLink to="/projects/create" className="btn btn-primary">
              <Plus size={16} /> Create Project
            </NavLink>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: '#64748b' }}>Loading projects from database...</p>
      ) : projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <FolderKanban size={48} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }}>No projects found</h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '6px' }}>
            {canCreate ? 'Create your first project to get started.' : 'You have not been added to any active projects yet.'}
          </p>
          {canCreate && (
            <NavLink to="/projects/create" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <Plus size={16} /> Create New Project
            </NavLink>
          )}
        </div>
      ) : (
        <div style={styles.grid}>
          {projects.map((proj) => {
            const statusClass = proj.status.toLowerCase().replace(/\s+/g, '');
            return (
              <div key={proj._id} className="card" style={styles.projectCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: proj.color || '#4f46e5' }} />
                    <span className={`badge badge-${statusClass}`}>{proj.status}</span>
                  </div>
                  <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: '#4f46e5' }}>
                    {proj.progress}%
                  </span>
                </div>

                <div style={{ marginTop: '12px' }}>
                  <NavLink to={`/projects/${proj._id}`} style={styles.projectName}>
                    {proj.name}
                  </NavLink>
                  <p style={styles.projectDesc}>
                    {proj.description || 'No description provided for this project.'}
                  </p>
                </div>

                {/* Progress bar */}
                <div style={styles.progressBg}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${proj.progress}%`,
                      backgroundColor: proj.color || '#4f46e5',
                    }}
                  />
                </div>

                <div style={styles.cardFooter}>
                  <div style={styles.metaRow}>
                    <Users size={14} color="#64748b" />
                    <span>{proj.members?.length || 0} members</span>
                    <span style={{ color: '#cbd5e1' }}>•</span>
                    <CheckCircle2 size={14} color="#64748b" />
                    <span>{proj.completedTaskCount} / {proj.taskCount} tasks</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      PM: <strong>{proj.projectManager?.name || 'Unassigned'}</strong>
                    </div>
                    <NavLink to={`/projects/${proj._id}`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                      View Details <ArrowRight size={13} />
                    </NavLink>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '24px',
  },
  projectCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '230px',
  },
  projectName: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#0f172a',
    display: 'block',
    marginBottom: '6px',
  },
  projectDesc: {
    fontSize: '0.85rem',
    color: '#64748b',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  progressBg: {
    width: '100%',
    height: '6px',
    backgroundColor: '#f1f5f9',
    borderRadius: '3px',
    overflow: 'hidden',
    margin: '16px 0 12px',
  },
  progressFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.3s ease',
  },
  cardFooter: {
    borderTop: '1px solid #f1f5f9',
    paddingTop: '12px',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    color: '#64748b',
  },
};

export default ProjectsListPage;
