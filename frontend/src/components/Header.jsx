import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Bell, Search, Plus, ShieldCheck, UserCheck, Briefcase } from 'lucide-react';

const Header = () => {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return <span className="badge badge-admin"><ShieldCheck size={12} /> Admin</span>;
      case 'Project Manager':
        return <span className="badge badge-pm"><Briefcase size={12} /> Project Manager</span>;
      default:
        return <span className="badge badge-member"><UserCheck size={12} /> Team Member</span>;
    }
  };

  return (
    <header style={styles.header}>
      {/* Search Bar */}
      <div style={styles.searchBox}>
        <Search size={16} color="#94a3b8" />
        <input
          type="text"
          placeholder="Search projects, tasks, or team members..."
          style={styles.searchInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.target.value.trim()) {
              navigate(`/tasks?search=${encodeURIComponent(e.target.value.trim())}`);
            }
          }}
        />
      </div>

      {/* Right Controls */}
      <div style={styles.rightActions}>
        {/* Quick Add Task Button */}
        <NavLink to="/tasks/create" className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.8125rem' }}>
          <Plus size={15} />
          <span>New Task</span>
        </NavLink>

        {/* Notification Bell */}
        <NavLink to="/notifications" style={styles.bellBtn} title="Notifications">
          <Bell size={20} color="#475569" />
          {unreadCount > 0 && (
            <span style={styles.unreadBadge}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </NavLink>

        <div style={styles.divider}></div>

        {/* User preview */}
        <div style={styles.userSection}>
          <div style={styles.avatarMini}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: '600', color: '#0f172a' }}>
              {user?.name}
            </span>
            {getRoleBadge(user?.role)}
          </div>
        </div>
      </div>
    </header>
  );
};

const styles = {
  header: {
    height: '64px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 32px',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '6px 14px',
    width: '360px',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.875rem',
    color: '#0f172a',
    width: '100%',
  },
  rightActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  bellBtn: {
    position: 'relative',
    padding: '8px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
  },
  unreadBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    fontSize: '0.65rem',
    fontWeight: '700',
    borderRadius: '10px',
    minWidth: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 4px',
    border: '2px solid #ffffff',
  },
  divider: {
    width: '1px',
    height: '24px',
    backgroundColor: '#e2e8f0',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatarMini: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.8125rem',
  },
};

export default Header;
