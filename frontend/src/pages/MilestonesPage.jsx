import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Flag, Plus, Calendar, CheckCircle2, Trash2, Edit } from 'lucide-react';

const MilestonesPage = () => {
  const { currentWorkspace, user } = useAuth();
  const [milestones, setMilestones] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New milestone form
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    project: '',
    dueDate: '',
  });

  const canManage = user?.role === 'Admin' || user?.role === 'Project Manager';

  const loadData = async () => {
    try {
      setLoading(true);
      const [msRes, projRes] = await Promise.all([
        api.get('/milestones'),
        api.get('/projects'),
      ]);

      if (msRes.data.success) {
        setMilestones(msRes.data.milestones);
      }
      if (projRes.data.success) {
        setProjects(projRes.data.projects);
        if (projRes.data.projects.length > 0 && !form.project) {
          setForm((prev) => ({ ...prev, project: projRes.data.projects[0]._id }));
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading milestones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentWorkspace]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/milestones', form);
      if (res.data.success) {
        setMilestones([...milestones, res.data.milestone]);
        setIsCreating(false);
        setForm({ title: '', description: '', project: projects[0]?._id || '', dueDate: '' });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create milestone');
    }
  };

  const handleToggleStatus = async (m) => {
    const nextStatus = m.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      const res = await api.put(`/milestones/${m._id}`, { status: nextStatus });
      if (res.data.success) {
        setMilestones(milestones.map((item) => (item._id === m._id ? { ...item, status: nextStatus } : item)));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update milestone status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this milestone?')) {
      try {
        await api.delete(`/milestones/${id}`);
        setMilestones(milestones.filter((m) => m._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete milestone');
      }
    }
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Milestones</h1>
          <p className="page-subtitle">Track key project checkpoints, release targets, and sprint goals</p>
        </div>
        {canManage && (
          <button onClick={() => setIsCreating(!isCreating)} className="btn btn-primary">
            <Plus size={16} /> {isCreating ? 'Cancel' : 'Create Milestone'}
          </button>
        )}
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Creation Card */}
      {isCreating && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '16px' }}>Add New Milestone</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Milestone Title *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Beta Release 1.0 Deployment"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Project *</label>
                <select
                  className="form-control"
                  value={form.project}
                  onChange={(e) => setForm({ ...form, project: e.target.value })}
                >
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <textarea
                rows={2}
                className="form-control"
                placeholder="Scope and expectations for this milestone..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ maxWidth: '240px' }}>
              <label className="form-label">Target Due Date *</label>
              <input
                type="date"
                required
                className="form-control"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary">Save Milestone</button>
              <button type="button" onClick={() => setIsCreating(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Milestones List */}
      <div className="card" style={{ padding: '24px' }}>
        {loading ? (
          <p style={{ color: '#64748b' }}>Loading milestones...</p>
        ) : milestones.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>No milestones created yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {milestones.map((m) => {
              const isCompleted = m.status === 'Completed';
              return (
                <div
                  key={m._id}
                  style={{
                    ...styles.milestoneCard,
                    borderLeft: isCompleted ? '4px solid #10b981' : '4px solid #f59e0b',
                    backgroundColor: isCompleted ? '#f0fdf4' : '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1 }}>
                    <button
                      onClick={() => handleToggleStatus(m)}
                      title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                      style={{
                        color: isCompleted ? '#10b981' : '#cbd5e1',
                        marginTop: '2px',
                      }}
                    >
                      <CheckCircle2 size={24} />
                    </button>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: '700', fontSize: '1rem', color: '#0f172a', textDecoration: isCompleted ? 'line-through' : 'none' }}>
                          {m.title}
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#4f46e5' }}>
                          [{m.project?.name}]
                        </span>
                        <span className={isCompleted ? 'badge badge-done' : 'badge badge-review'}>
                          {m.status}
                        </span>
                      </div>

                      {m.description && (
                        <p style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: '4px' }}>
                          {m.description}
                        </p>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#475569', marginTop: '6px' }}>
                        <Calendar size={13} />
                        <span>Due: <strong>{new Date(m.dueDate).toLocaleDateString()}</strong></span>
                      </div>
                    </div>
                  </div>

                  {canManage && (
                    <button onClick={() => handleDelete(m._id)} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  milestoneCard: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
};

export default MilestonesPage;
