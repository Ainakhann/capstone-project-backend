import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  Calendar,
  Activity,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

const MainDashboard = () => {
  const { user, currentWorkspace } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/metrics');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentWorkspace]);

  if (loading) {
    return (
      <div className="page-wrapper">
        <p style={{ color: '#64748b' }}>Refreshing dashboard stats from MongoDB...</p>
      </div>
    );
  }

  const metrics = data?.metrics || {};

  return (
    <div className="page-wrapper">
      {/* Top Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Workspace Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name}</strong> • Real-time overview of projects, tasks & team metrics
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <NavLink to="/projects/create" className="btn btn-secondary">
            <Plus size={16} /> New Project
          </NavLink>
          <NavLink to="/tasks/create" className="btn btn-primary">
            <Plus size={16} /> New Task
          </NavLink>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* 4 Stat Cards */}
      <div style={styles.statsGrid}>
        {/* Card 1: Projects */}
        <div className="card" style={styles.statCard}>
          <div style={styles.statTop}>
            <span style={styles.statLabel}>Total Projects</span>
            <div style={{ ...styles.statIcon, background: '#e0e7ff', color: '#4338ca' }}>
              <FolderKanban size={18} />
            </div>
          </div>
          <div style={styles.statValue}>{metrics.totalProjects || 0}</div>
          <div style={styles.statMeta}>
            <span style={{ color: '#15803d', fontWeight: '600' }}>{metrics.activeProjects || 0} Active</span>
            <span style={{ color: '#94a3b8' }}>•</span>
            <span style={{ color: '#64748b' }}>{metrics.completedProjects || 0} Completed</span>
          </div>
        </div>

        {/* Card 2: Tasks */}
        <div className="card" style={styles.statCard}>
          <div style={styles.statTop}>
            <span style={styles.statLabel}>Total Tasks</span>
            <div style={{ ...styles.statIcon, background: '#ecfdf5', color: '#047857' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div style={styles.statValue}>{metrics.totalTasks || 0}</div>
          <div style={styles.statMeta}>
            <span style={{ color: '#15803d', fontWeight: '600' }}>{metrics.completedTasks || 0} Completed</span>
            <span style={{ color: '#94a3b8' }}>•</span>
            <span style={{ color: '#2563eb' }}>{metrics.tasksInProgress || 0} In Progress</span>
          </div>
        </div>

        {/* Card 3: Pending & Overdue */}
        <div className="card" style={styles.statCard}>
          <div style={styles.statTop}>
            <span style={styles.statLabel}>Pending & Review</span>
            <div style={{ ...styles.statIcon, background: '#fffbeb', color: '#b45309' }}>
              <Clock size={18} />
            </div>
          </div>
          <div style={styles.statValue}>{metrics.tasksPending || 0}</div>
          <div style={styles.statMeta}>
            {metrics.overdueTasks > 0 ? (
              <span style={{ color: '#dc2626', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertTriangle size={13} /> {metrics.overdueTasks} Overdue Tasks
              </span>
            ) : (
              <span style={{ color: '#15803d', fontWeight: '600' }}>No overdue tasks</span>
            )}
          </div>
        </div>

        {/* Card 4: My Tasks */}
        <div className="card" style={styles.statCard}>
          <div style={styles.statTop}>
            <span style={styles.statLabel}>Assigned To Me</span>
            <div style={{ ...styles.statIcon, background: '#fdf2f8', color: '#be185d' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div style={styles.statValue}>{metrics.myTasksCount || 0}</div>
          <div style={styles.statMeta}>
            <NavLink to="/tasks" style={{ color: '#4f46e5', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '3px' }}>
              View My Task Board <ArrowRight size={13} />
            </NavLink>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Projects & My Tasks */}
      <div style={styles.contentGrid}>
        {/* Left Column: Projects Progress Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={styles.sectionTitle}>Project Progress</h2>
                <p style={styles.sectionSubtitle}>Current sprint deliverables & completion rate</p>
              </div>
              <NavLink to="/projects" className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                All Projects
              </NavLink>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data?.projectCards?.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No projects created yet.</p>
              )}
              {data?.projectCards?.map((proj) => (
                <div key={proj._id} style={styles.projectItem}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: proj.color || '#4f46e5' }} />
                      <NavLink to={`/projects/${proj._id}`} style={{ fontWeight: '700', color: '#0f172a' }}>
                        {proj.name}
                      </NavLink>
                    </div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: '#4f46e5' }}>
                      {proj.progress}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div style={styles.progressBarBg}>
                    <div
                      style={{
                        ...styles.progressBarFill,
                        width: `${proj.progress}%`,
                        backgroundColor: proj.color || '#4f46e5',
                      }}
                    />
                  </div>

                  <div style={styles.projectItemFooter}>
                    <span>
                      Tasks: <strong>{proj.completedTaskCount} / {proj.taskCount} done</strong>
                    </span>
                    <span>
                      PM: <strong>{proj.projectManager?.name || 'Unassigned'}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed Section */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={styles.sectionTitle}>Recent Activity</h2>
                <p style={styles.sectionSubtitle}>Audit trail of team actions and status changes</p>
              </div>
              <NavLink to="/activity" className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                Full Feed
              </NavLink>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data?.recentActivities?.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No activities logged yet.</p>
              )}
              {data?.recentActivities?.map((act) => (
                <div key={act._id} style={styles.activityItem}>
                  <div style={styles.actAvatar}>
                    {act.user?.name?.charAt(0) || 'U'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.8125rem', color: '#0f172a' }}>
                      <strong>{act.user?.name}</strong> {act.details || act.action}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                      {new Date(act.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: My Tasks & Upcoming Deadlines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* My Tasks Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={styles.sectionTitle}>My Tasks</h2>
                <p style={styles.sectionSubtitle}>Assigned directly to you</p>
              </div>
              <NavLink to="/kanban" className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                Open Kanban
              </NavLink>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data?.myTasks?.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>You have no open tasks assigned.</p>
              )}
              {data?.myTasks?.map((task) => (
                <div key={task._id} style={styles.taskCardItem}>
                  <div>
                    <NavLink to={`/tasks/${task._id}`} style={{ fontWeight: '600', fontSize: '0.85rem', color: '#0f172a' }}>
                      {task.title}
                    </NavLink>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{task.project?.name}</span>
                      <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                      <span className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '')}`}>{task.status}</span>
                    </div>
                  </div>
                  {task.dueDate && (
                    <div style={{ fontSize: '0.75rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                      {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Deadlines Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={styles.sectionTitle}>Upcoming Deadlines</h2>
                <p style={styles.sectionSubtitle}>Approaching milestones and task due dates</p>
              </div>
              <NavLink to="/calendar" className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                Calendar
              </NavLink>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data?.upcomingDeadlines?.tasks?.length === 0 && data?.upcomingDeadlines?.milestones?.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No upcoming deadlines scheduled.</p>
              )}
              {data?.upcomingDeadlines?.milestones?.map((m) => (
                <div key={m._id} style={{ ...styles.deadlineItem, borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: '700', color: '#0f172a' }}>
                      [Milestone] {m.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{m.project?.name}</div>
                  </div>
                  <div style={styles.dateBadge}>
                    <Calendar size={13} />
                    <span>{new Date(m.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
              {data?.upcomingDeadlines?.tasks?.map((t) => (
                <div key={t._id} style={{ ...styles.deadlineItem, borderLeft: '4px solid #4f46e5' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: '#0f172a' }}>
                      {t.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.project?.name}</div>
                  </div>
                  <div style={styles.dateBadge}>
                    <Calendar size={13} />
                    <span>{new Date(t.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  statCard: {
    padding: '20px',
  },
  statTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  statLabel: {
    fontSize: '0.8125rem',
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  statIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: '1.875rem',
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: '-0.02em',
  },
  statMeta: {
    marginTop: '6px',
    fontSize: '0.78rem',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
    gap: '24px',
  },
  sectionTitle: {
    fontSize: '1.05rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: '0.78rem',
    color: '#64748b',
  },
  projectItem: {
    padding: '12px 14px',
    borderRadius: '8px',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
  },
  progressBarBg: {
    width: '100%',
    height: '6px',
    borderRadius: '3px',
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
    marginBottom: '8px',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.4s ease',
  },
  projectItemFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: '#64748b',
  },
  activityItem: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #f1f5f9',
  },
  actAvatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    fontWeight: '700',
    fontSize: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCardItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  deadlineItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  dateBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.75rem',
    color: '#475569',
    backgroundColor: '#ffffff',
    padding: '4px 8px',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
  },
};

export default MainDashboard;
