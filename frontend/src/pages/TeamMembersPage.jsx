import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, UserPlus, Mail, Shield, Check, Trash2, ShieldCheck, Briefcase, UserCheck } from 'lucide-react';

const TeamMembersPage = () => {
  const { currentWorkspace, user } = useAuth();
  const [workspace, setWorkspace] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Team Member');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isAdmin = user?.role === 'Admin';

  const loadWorkspace = async () => {
    if (!currentWorkspace?._id) return;
    try {
      setLoading(true);
      const res = await api.get(`/workspaces/${currentWorkspace._id}`);
      if (res.data.success) {
        setWorkspace(res.data.workspace);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading team');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [currentWorkspace]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const res = await api.post(`/workspaces/${currentWorkspace._id}/members`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      if (res.data.success) {
        setSuccess(`Member ${inviteEmail} added successfully!`);
        setInviteEmail('');
        loadWorkspace();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (window.confirm('Are you sure you want to remove this member from the workspace?')) {
      try {
        await api.delete(`/workspaces/${currentWorkspace._id}/members/${memberId}`);
        loadWorkspace();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to remove member');
      }
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await api.put(`/workspaces/${currentWorkspace._id}/members/${memberId}`, { role: newRole });
      loadWorkspace();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update member role');
    }
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Members</h1>
          <p className="page-subtitle">Manage workspace users, roles, and project accessibility</p>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ padding: '12px', background: '#f0fdf4', color: '#15803d', borderRadius: '8px', marginBottom: '20px' }}>
          {success}
        </div>
      )}

      {/* Admin Invite Bar */}
      {isAdmin && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={18} color="#4f46e5" />
            Add Member by Registered Email
          </h2>
          <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '16px' }}>
            Invite or add existing registered users directly to <strong>{workspace?.name}</strong>.
          </p>

          <form onSubmit={handleAddMember} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="email"
              required
              className="form-control"
              style={{ flex: 1, minWidth: '240px' }}
              placeholder="user@example.com (e.g. dev@taskflow.com, emma@taskflow.com)"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />

            <select
              className="form-control"
              style={{ width: '180px' }}
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
            >
              <option value="Team Member">Team Member</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Admin">Admin</option>
            </select>

            <button type="submit" className="btn btn-primary">
              <UserPlus size={15} /> Add to Workspace
            </button>
          </form>
        </div>
      )}

      {/* Members Table Card */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>
            Active Workspace Roster ({workspace?.members?.length || 0})
          </h2>
          <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
            Workspace Owner: <strong>{workspace?.owner?.name}</strong> • Invite Code: <strong>{workspace?.joinCode}</strong>
          </p>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Designation / Title</th>
                <th>Workspace Role</th>
                {isAdmin && <th>Manage Role</th>}
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {workspace?.members?.map((m) => {
                const u = m.user;
                if (!u) return null;
                const isOwner = workspace.owner?._id === u._id;

                return (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={styles.avatarMini}>{u.name.charAt(0)}</div>
                        <div>
                          <div style={{ fontWeight: '600', color: '#0f172a' }}>{u.name}</div>
                          {isOwner && (
                            <span style={{ fontSize: '0.6875rem', color: '#4f46e5', fontWeight: '700' }}>
                              Workspace Owner
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>{u.email}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8125rem', color: '#334155' }}>{u.title || 'Developer'}</span>
                    </td>
                    <td>
                      {m.role === 'Admin' ? (
                        <span className="badge badge-admin"><ShieldCheck size={12} /> Admin</span>
                      ) : m.role === 'Project Manager' ? (
                        <span className="badge badge-pm"><Briefcase size={12} /> Project Manager</span>
                      ) : (
                        <span className="badge badge-member"><UserCheck size={12} /> Team Member</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td>
                        {!isOwner ? (
                          <select
                            value={m.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            style={styles.roleSelect}
                          >
                            <option value="Team Member">Team Member</option>
                            <option value="Project Manager">Project Manager</option>
                            <option value="Admin">Admin</option>
                          </select>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Fixed (Owner)</span>
                        )}
                      </td>
                    )}
                    {isAdmin && (
                      <td>
                        {!isOwner && (
                          <button
                            onClick={() => handleRemoveMember(u._id)}
                            className="btn btn-danger"
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            title="Remove Member"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const styles = {
  avatarMini: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    fontSize: '0.8rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleSelect: {
    padding: '4px 8px',
    fontSize: '0.78rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#334155',
  },
};

export default TeamMembersPage;
