import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Plus } from 'lucide-react';

const CreateProjectPage = () => {
  const { currentWorkspace, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    projectManager: user?._id || '',
    members: [user?._id || ''],
    status: 'Planning',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    color: '#4f46e5',
  });

  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWorkspaceMembers = async () => {
      if (!currentWorkspace?._id) return;
      try {
        const res = await api.get(`/workspaces/${currentWorkspace._id}`);
        if (res.data.success && res.data.workspace.members) {
          setTeamMembers(res.data.workspace.members.map((m) => m.user));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchWorkspaceMembers();
  }, [currentWorkspace]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMemberToggle = (userId) => {
    const current = [...formData.members];
    const index = current.indexOf(userId);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(userId);
    }
    setFormData({ ...formData, members: current });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/projects', formData);
      if (res.data.success) {
        navigate(`/projects/${res.data.project._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: '800px' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '16px', fontSize: '0.8125rem' }}>
        <ArrowLeft size={14} /> Back
      </button>

      <div className="card" style={{ padding: '32px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '6px' }}>
          Create New Project
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '24px' }}>
          Setup your initiative details, set milestone dates, and assign team members.
        </p>

        {error && (
          <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input
              type="text"
              required
              name="name"
              className="form-control"
              placeholder="e.g. Next-Gen Mobile Banking Redesign"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Project Description</label>
            <textarea
              name="description"
              rows={4}
              className="form-control"
              placeholder="Outline project objectives, key deliverables, and scope..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Project Manager *</label>
              <select
                name="projectManager"
                className="form-control"
                value={formData.projectManager}
                onChange={handleChange}
              >
                {teamMembers.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.role || 'Member'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Project Status</label>
              <select
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Planning">Planning</option>
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                name="startDate"
                className="form-control"
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Target Deadline / End Date</label>
              <input
                type="date"
                name="endDate"
                className="form-control"
                value={formData.endDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Accent Brand Color</label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input
                type="color"
                name="color"
                value={formData.color}
                onChange={handleChange}
                style={{ width: '48px', height: '38px', borderRadius: '6px', cursor: 'pointer', border: '1px solid #e2e8f0' }}
              />
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Select a color badge for visual categorization</span>
            </div>
          </div>

          {/* Members Assignment Checklist */}
          <div className="form-group" style={{ marginTop: '20px' }}>
            <label className="form-label">Assign Team Members</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              {teamMembers.map((m) => {
                const checked = formData.members.includes(m._id);
                return (
                  <div
                    key={m._id}
                    onClick={() => handleMemberToggle(m._id)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: checked ? '1px solid #4f46e5' : '1px solid #e2e8f0',
                      backgroundColor: checked ? '#eef2ff' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      style={{ cursor: 'pointer' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: '#0f172a' }}>{m.name}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{m.title || m.role}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' }}>
            <button type="button" onClick={() => navigate('/projects')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Creating Project...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectPage;
