import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FolderKanban,
  Kanban,
  CheckSquare,
  Users,
  Calendar,
  Clock,
  Plus,
  Trash2,
  Edit,
  ArrowLeft,
  Archive,
} from 'lucide-react';

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const isAdmin = user?.role === 'Admin';
  const isPM = project?.projectManager?._id === user?._id || isAdmin;

  const loadProjectData = async () => {
    try {
      setLoading(true);
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks?projectId=${id}`),
      ]);

      if (projRes.data.success) {
        setProject(projRes.data.project);
        setEditForm({
          name: projRes.data.project.name,
          description: projRes.data.project.description,
          status: projRes.data.project.status,
          endDate: projRes.data.project.endDate ? projRes.data.project.endDate.split('T')[0] : '',
        });
      }

      if (tasksRes.data.success) {
        setTasks(tasksRes.data.tasks);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading project details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/projects/${id}`, editForm);
      if (res.data.success) {
        setProject({ ...project, ...res.data.project });
        setIsEditing(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update project');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this project and all associated tasks? This cannot be undone.')) {
      try {
        await api.delete(`/projects/${id}`);
        navigate('/projects');
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete project');
      }
    }
  };

  const handleArchiveToggle = async () => {
    try {
      const res = await api.put(`/projects/${id}`, { isArchived: !project.isArchived });
      if (res.data.success) {
        setProject({ ...project, isArchived: !project.isArchived });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to archive project');
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <p style={{ color: '#64748b' }}>Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="page-wrapper">
        <p style={{ color: '#dc2626' }}>Project not found or you lack permission to view it.</p>
        <button onClick={() => navigate('/projects')} className="btn btn-secondary" style={{ marginTop: '12px' }}>
          Back to Projects
        </button>
      </div>
    );
  }

  const statusClass = project.status.toLowerCase().replace(/\s+/g, '');

  return (
    <div className="page-wrapper">
      {/* Top Breadcrumb & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <button onClick={() => navigate('/projects')} className="btn btn-secondary" style={{ fontSize: '0.8125rem' }}>
          <ArrowLeft size={14} /> Back to Projects
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          {isPM && (
            <>
              <button onClick={() => setIsEditing(!isEditing)} className="btn btn-secondary" style={{ fontSize: '0.8125rem' }}>
                <Edit size={14} /> {isEditing ? 'Cancel Edit' : 'Edit Project'}
              </button>
              <button onClick={handleArchiveToggle} className="btn btn-secondary" style={{ fontSize: '0.8125rem' }}>
                <Archive size={14} /> {project.isArchived ? 'Unarchive' : 'Archive'}
              </button>
            </>
          )}
          {isAdmin && (
            <button onClick={handleDelete} className="btn btn-danger" style={{ fontSize: '0.8125rem' }}>
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Main Project Header Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        {isEditing ? (
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label className="form-label">Project Name</label>
              <input
                type="text"
                required
                className="form-control"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                rows={3}
                className="form-control"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-control"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="Planning">Planning</option>
                  <option value="Active">Active</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Deadline</label>
                <input
                  type="date"
                  className="form-control"
                  value={editForm.endDate}
                  onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: project.color || '#4f46e5' }} />
                  <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>{project.name}</h1>
                  <span className={`badge badge-${statusClass}`}>{project.status}</span>
                  {project.isArchived && <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>Archived</span>}
                </div>
                <p style={{ color: '#475569', fontSize: '0.925rem', marginTop: '8px', maxWidth: '800px', lineHeight: 1.6 }}>
                  {project.description || 'No description provided.'}
                </p>
              </div>

              {/* Action Buttons to open Kanban or Task List */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <NavLink to={`/kanban?projectId=${project._id}`} className="btn btn-primary">
                  <Kanban size={16} /> Open Kanban Board
                </NavLink>
                <NavLink to={`/tasks?projectId=${project._id}`} className="btn btn-secondary">
                  <CheckSquare size={16} /> View Task List
                </NavLink>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div style={styles.metricsRibbon}>
              <div style={styles.metricItem}>
                <span style={styles.metricLabel}>Project Manager</span>
                <span style={styles.metricVal}>{project.projectManager?.name || 'Unassigned'}</span>
              </div>
              <div style={styles.metricItem}>
                <span style={styles.metricLabel}>Progress</span>
                <span style={styles.metricVal}>{project.progress}% Done</span>
              </div>
              <div style={styles.metricItem}>
                <span style={styles.metricLabel}>Tasks Overview</span>
                <span style={styles.metricVal}>{project.completedTaskCount} completed of {project.taskCount}</span>
              </div>
              <div style={styles.metricItem}>
                <span style={styles.metricLabel}>Target Deadline</span>
                <span style={styles.metricVal}>
                  {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'None set'}
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div style={styles.progressBg}>
              <div style={{ ...styles.progressFill, width: `${project.progress}%`, backgroundColor: project.color || '#4f46e5' }} />
            </div>

            {/* Team Members List */}
            <div style={{ marginTop: '20px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
                Project Members ({project.members?.length || 0}):
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                {project.members?.map((m) => (
                  <div key={m._id} style={styles.memberPill}>
                    <div style={styles.memberAvatar}>{m.name.charAt(0)}</div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: '600', color: '#0f172a' }}>{m.name}</span>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>({m.role || 'Member'})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Associated Tasks Section */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>Project Tasks ({tasks.length})</h2>
            <p style={{ fontSize: '0.78rem', color: '#64748b' }}>All tasks currently organized in this project</p>
          </div>
          <NavLink to={`/tasks/create?projectId=${project._id}`} className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
            <Plus size={15} /> Add Task
          </NavLink>
        </div>

        {tasks.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', padding: '16px 0' }}>No tasks created for this project yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task Title</th>
                  <th>Assignees</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td>
                      <NavLink to={`/tasks/${task._id}`} style={{ fontWeight: '600', color: '#0f172a' }}>
                        {task.title}
                      </NavLink>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {task.assignedTo?.map((u) => (
                          <span key={u._id} title={u.name} style={styles.miniAvatar}>
                            {u.name.charAt(0)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    </td>
                    <td>
                      <span className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '')}`}>{task.status}</span>
                    </td>
                    <td>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                    </td>
                    <td>
                      <NavLink to={`/tasks/${task._id}`} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                        Details
                      </NavLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  metricsRibbon: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
    backgroundColor: '#f8fafc',
    padding: '16px',
    borderRadius: '8px',
    margin: '20px 0 12px',
    border: '1px solid #e2e8f0',
  },
  metricItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  metricLabel: {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  metricVal: {
    fontSize: '0.925rem',
    fontWeight: '700',
    color: '#0f172a',
    marginTop: '2px',
  },
  progressBg: {
    width: '100%',
    height: '6px',
    backgroundColor: '#f1f5f9',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '3px',
  },
  memberPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#f8fafc',
    padding: '4px 10px',
    borderRadius: '20px',
    border: '1px solid #e2e8f0',
  },
  memberAvatar: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#4f46e5',
    color: '#fff',
    fontSize: '0.65rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAvatar: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: '700',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default ProjectDetailsPage;
