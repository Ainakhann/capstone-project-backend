import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Users, KeyRound, Check, ArrowRight, Building2 } from 'lucide-react';

const WorkspaceSetupPage = () => {
  const { user, currentWorkspace, setActiveWorkspace, updateUserProfile } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [createName, setCreateName] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const loadWorkspaces = async () => {
    try {
      const res = await api.get('/workspaces');
      if (res.data.success) {
        setWorkspaces(res.data.workspaces);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaces();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/workspaces', { name: createName, description: createDesc });
      if (res.data.success) {
        setSuccess('Workspace created successfully!');
        setActiveWorkspace(res.data.workspace);
        await loadWorkspaces();
        setCreateName('');
        setCreateDesc('');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating workspace');
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/workspaces/join', { joinCode });
      if (res.data.success) {
        setSuccess('Joined workspace successfully!');
        setActiveWorkspace(res.data.workspace);
        await loadWorkspaces();
        setJoinCode('');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid join code');
    }
  };

  const handleSwitch = async (wsId) => {
    try {
      const res = await api.post(`/workspaces/${wsId}/switch`);
      if (res.data.success) {
        updateUserProfile(res.data.user);
        setActiveWorkspace(res.data.user.currentWorkspace);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to switch workspace');
    }
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workspace Setup & Settings</h1>
          <p className="page-subtitle">Manage or join project workspaces in TaskFlow</p>
        </div>
      </div>

      {error && (
        <div style={{ ...styles.msgBox, backgroundColor: '#fef2f2', color: '#b91c1c', borderColor: '#fecaca' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ ...styles.msgBox, backgroundColor: '#f0fdf4', color: '#15803d', borderColor: '#bbf7d0' }}>
          {success}
        </div>
      )}

      {/* Grid: Existing Workspaces, Create Workspace, Join Workspace */}
      <div style={styles.grid}>
        {/* Card 1: Existing Workspaces */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3 style={styles.cardHeading}>
            <Building2 size={20} color="#4f46e5" />
            Your Workspaces ({workspaces.length})
          </h3>
          <p style={styles.cardSub}>Switch your active workspace context or review membership.</p>

          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {workspaces.map((ws) => {
              const isActive = currentWorkspace?._id === ws._id;
              return (
                <div
                  key={ws._id}
                  style={{
                    ...styles.wsItem,
                    borderColor: isActive ? '#4f46e5' : '#e2e8f0',
                    backgroundColor: isActive ? '#f8fafc' : '#ffffff',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: '700', color: '#0f172a' }}>{ws.name}</span>
                      {isActive && (
                        <span className="badge badge-inprogress">
                          <Check size={12} /> Active
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: '4px' }}>
                      {ws.description || 'No description provided'}
                    </p>
                    <div style={{ display: 'flex', gap: '14px', marginTop: '8px', fontSize: '0.75rem', color: '#475569' }}>
                      <span>Members: <strong>{ws.members?.length || 1}</strong></span>
                      <span>Invite Code: <strong style={{ color: '#4f46e5' }}>{ws.joinCode}</strong></span>
                    </div>
                  </div>

                  <div>
                    {!isActive ? (
                      <button onClick={() => handleSwitch(ws._id)} className="btn btn-secondary">
                        Switch To This
                      </button>
                    ) : (
                      <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
                        Enter Dashboard <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 2: Create New Workspace */}
        <div className="card">
          <h3 style={styles.cardHeading}>
            <Plus size={20} color="#4f46e5" />
            Create Workspace
          </h3>
          <p style={styles.cardSub}>Start a fresh organization workspace and become its owner/admin.</p>

          <form onSubmit={handleCreate} style={{ marginTop: '16px' }}>
            <div className="form-group">
              <label className="form-label">Workspace Name</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="e.g. Apex Software Labs"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Brief description of the workspace purpose..."
                value={createDesc}
                onChange={(e) => setCreateDesc(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Create Workspace
            </button>
          </form>
        </div>

        {/* Card 3: Join via Invitation Code */}
        <div className="card">
          <h3 style={styles.cardHeading}>
            <KeyRound size={20} color="#10b981" />
            Join via Invite Code
          </h3>
          <p style={styles.cardSub}>Enter an invitation code shared by a workspace administrator.</p>

          <form onSubmit={handleJoin} style={{ marginTop: '16px' }}>
            <div className="form-group">
              <label className="form-label">6-Character Invite Code</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="e.g. TF-ACME26"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
            </div>
            <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '38px' }}>
              Join Workspace
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: '24px',
  },
  cardHeading: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#0f172a',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  cardSub: {
    fontSize: '0.8125rem',
    color: '#64748b',
    marginTop: '4px',
  },
  wsItem: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  msgBox: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '0.875rem',
    marginBottom: '20px',
  },
};

export default WorkspaceSetupPage;
