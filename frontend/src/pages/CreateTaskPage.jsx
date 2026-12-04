import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Plus } from 'lucide-react';

const CreateTaskPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedProjectId = searchParams.get('projectId') || '';

  const { currentWorkspace } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectMembers, setProjectMembers] = useState([]);
  const [milestones, setMilestones] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: preselectedProjectId,
    assignedTo: [],
    priority: 'Medium',
    status: 'To Do',
    dueDate: '',
    labelsText: 'Frontend, UI',
    attachmentUrl: '',
    attachmentName: '',
    milestone: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 1. Fetch permitted projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success && res.data.projects.length > 0) {
          setProjects(res.data.projects);
          if (!formData.project) {
            setFormData((prev) => ({ ...prev, project: res.data.projects[0]._id }));
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProjects();
  }, [currentWorkspace]);

  // 2. Fetch project details to load its assignable members and milestones
  useEffect(() => {
    const fetchProjectDetails = async () => {
      if (!formData.project) return;
      try {
        const [projRes, msRes] = await Promise.all([
          api.get(`/projects/${formData.project}`),
          api.get(`/milestones?projectId=${formData.project}`),
        ]);

        if (projRes.data.success) {
          setProjectMembers(projRes.data.project.members || []);
        }
        if (msRes.data.success) {
          setMilestones(msRes.data.milestones || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProjectDetails();
  }, [formData.project]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAssigneeToggle = (userId) => {
    const current = [...formData.assignedTo];
    const index = current.indexOf(userId);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(userId);
    }
    setFormData({ ...formData, assignedTo: current });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const labels = formData.labelsText
        ? formData.labelsText.split(',').map((l) => l.trim()).filter(Boolean)
        : [];

      const payload = {
        title: formData.title,
        description: formData.description,
        project: formData.project,
        assignedTo: formData.assignedTo,
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate || null,
        labels,
        attachmentUrl: formData.attachmentUrl,
        attachmentName: formData.attachmentName,
        milestone: formData.milestone || null,
      };

      const res = await api.post('/tasks', payload);
      if (res.data.success) {
        navigate(`/tasks/${res.data.task._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating task');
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
          Create New Task
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '24px' }}>
          Define task scope, assign members, set priority, and connect to milestones.
        </p>

        {error && (
          <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Task Title *</label>
            <input
              type="text"
              required
              name="title"
              className="form-control"
              placeholder="e.g. Implement OAuth2 Refresh Token Strategy"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Project *</label>
              <select
                name="project"
                required
                className="form-control"
                value={formData.project}
                onChange={handleChange}
              >
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Connect Milestone (Optional)</label>
              <select
                name="milestone"
                className="form-control"
                value={formData.milestone}
                onChange={handleChange}
              >
                <option value="">No milestone linked</option>
                {milestones.map((m) => (
                  <option key={m._id} value={m._id}>{m.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              rows={4}
              className="form-control"
              placeholder="Detailed acceptance criteria, reproduction steps, or technical notes..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                name="priority"
                className="form-control"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Initial Status</label>
              <select
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input
                type="date"
                name="dueDate"
                className="form-control"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Labels (comma-separated)</label>
            <input
              type="text"
              name="labelsText"
              className="form-control"
              placeholder="Frontend, Backend, Design, Bug"
              value={formData.labelsText}
              onChange={handleChange}
            />
          </div>

          {/* Attachment / Link */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Attachment / Reference URL</label>
              <input
                type="url"
                name="attachmentUrl"
                className="form-control"
                placeholder="https://github.com/..."
                value={formData.attachmentUrl}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Attachment Label / File Name</label>
              <input
                type="text"
                name="attachmentName"
                className="form-control"
                placeholder="API_Specification.pdf"
                value={formData.attachmentName}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Member Assignment */}
          <div className="form-group" style={{ marginTop: '16px' }}>
            <label className="form-label">Assign To Project Members</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              {projectMembers.map((m) => {
                const checked = formData.assignedTo.includes(m._id);
                return (
                  <div
                    key={m._id}
                    onClick={() => handleAssigneeToggle(m._id)}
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
            <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Creating Task...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskPage;
