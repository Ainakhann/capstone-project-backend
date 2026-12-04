import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Users, FolderKanban, CheckSquare, Settings, Lock } from 'lucide-react';

const AdminManagementPage = () => {
  const { currentWorkspace, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Workspace settings form
  const [wsName, setWsName] = useState('');
  const [wsDesc, setWsDesc] = useState('');
  const [savedSuccess, setSavedSuccess] = useState('');

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/overview');
      if (res.data.success) {
        setData(res.data);
        setWsName(res.data.workspace.name);
        setWsDesc(res.data.workspace.description || '');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Access denied or error loading admin portal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [currentWorkspace]);

  const handleUpdateWorkspace = async (e) => {
    e.preventDefault();
    setSavedSuccess('');
    try {
      const res = await api.put(`/workspaces/${currentWorkspace._id}`, {
        name: wsName,
        description: wsDesc,
      });
      if (res.data.success) {
        setSavedSuccess('Workspace information updated successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update workspace');
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <p style={{ color: '#64748b' }}>Loading administrative dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrapper">
        <div style={{ padding: '24px', backgroundColor: '#fee2e2', borderRadius: '8px', color: '#b91c1c' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700' }}>
            <ShieldAlert size={20} /> Access Denied
          </div>
          <p style={{ marginTop: '8px', fontSize: '0.875rem' }}>{error}</p>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const workspace = data?.workspace || {};

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin & Workspace Management</h1>
          <p className="page-subtitle">Restricted to Workspace Administrators & Owners</p>
        </div>
      </div>

      {savedSuccess && (
        <div style={{ padding: '12px', background: '#f0fdf4', color: '#15803d', borderRadius: '8px', marginBottom: '20px' }}>
          {savedSuccess}
        </div>
      )}

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div className="card">
          <span style={styles.statLabel}>Total Members</span>
          <div style={styles.statVal}>{stats.totalMembers || 0}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            {stats.roleCounts?.Admin || 0} Admins • {stats.roleCounts?.['Project Manager'] || 0} PMs • {stats.roleCounts?.['Team Member'] || 0} Members
          </div>
        </div>

        <div className="card">
          <span style={styles.statLabel}>Managed Projects</span>
          <div style={styles.statVal}>{stats.totalProjects || 0}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            {stats.activeProjects || 0} Active • {stats.archivedProjects || 0} Archived
          </div>
        </div>

        <div className="card">
          <span style={styles.statLabel}>Workspace Tasks</span>
          <div style={styles.statVal}>{stats.totalTasks || 0}</div>
          <div style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: '600', marginTop: '4px' }}>
            {stats.completedTasks || 0} Tasks Completed
          </div>
        </div>
      </div>

      {/* Workspace General Settings Form */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '16px' }}>
          Workspace Settings & Organization Details
        </h2>

        <form onSubmit={handleUpdateWorkspace}>
          <div className="form-group">
            <label className="form-label">Workspace Name</label>
            <input
              type="text"
              required
              className="form-control"
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Workspace Description</label>
            <textarea
              rows={3}
              className="form-control"
              value={wsDesc}
              onChange={(e) => setWsDesc(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ maxWidth: '280px' }}>
            <label className="form-label">Invitation Join Code</label>
            <input
              type="text"
              disabled
              className="form-control"
              value={workspace.joinCode || ''}
              style={{ backgroundColor: '#f8fafc', fontWeight: '700', color: '#4f46e5' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '8px' }}>
            Save Workspace Changes
          </button>
        </form>
      </div>

      {/* Workspace Members Permissions Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>
            Member Security & Permission Matrix
          </h2>
          <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
            Audit permissions and membership history for all registered workspace accounts.
          </p>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Permissions</th>
              </tr>
            </thead>
            <tbody>
              {workspace.members?.map((m) => (
                <tr key={m.user?._id}>
                  <td>
                    <span style={{ fontWeight: '700', color: '#0f172a' }}>{m.user?.name}</span>
                  </td>
                  <td>
                    <span style={{ color: '#64748b', fontSize: '0.8125rem' }}>{m.user?.email}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${m.role === 'Admin' ? 'admin' : m.role === 'Project Manager' ? 'pm' : 'member'}`}>
                      {m.role}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                      {new Date(m.joinedAt || m.user?.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.78rem', color: '#475569' }}>
                      {m.role === 'Admin'
                        ? 'Full Workspace Admin, Member & Project Control'
                        : m.role === 'Project Manager'
                        ? 'Project Lead, Task Assignment, Sprint Milestones'
                        : 'Task Updates, Comments & Assigned Boards'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  statLabel: {
    fontSize: '0.8125rem',
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  statVal: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#0f172a',
    marginTop: '4px',
  },
};

export default AdminManagementPage;
