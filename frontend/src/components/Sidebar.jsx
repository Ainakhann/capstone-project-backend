import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Kanban,
  Users,
  Activity,
  Flag,
  Calendar,
  Bell,
  Settings,
  ShieldAlert,
  LogOut,
  Layers,
  ChevronRight,
  PlusCircle,
} from 'lucide-react';

const Sidebar = () => {
  const { user, currentWorkspace, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const role = user?.role || 'Team Member';
  const isAdmin = role === 'Admin';
  const isPM = role === 'Project Manager';

  return (
    <aside style={styles.sidebar}>
      {/* Brand Header */}
      <div style={styles.brand}>
        <div style={styles.logoIcon}>
          <Layers size={22} color="#ffffff" />
        </div>
        <div>
          <span style={styles.brandName}>TaskFlow</span>
          <span style={styles.brandTag}>Platform v1.0</span>
        </div>
      </div>

      {/* Active Workspace Card */}
      <div style={styles.wsCard}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={styles.wsBadge}>WS</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.wsName}>{currentWorkspace?.name || 'My Workspace'}</div>
            <div style={styles.wsRole}>{role}</div>
          </div>
        </div>
        <NavLink to="/workspaces" style={styles.wsSwitchLink} title="Workspace Settings / Switch">
          <Settings size={14} />
        </NavLink>
      </div>

      {/* Navigation Links */}
      <div style={styles.navSection}>
        <div style={styles.navCategory}>Core</div>
        <NavLink to="/dashboard" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/projects" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <FolderKanban size={18} />
          <span>Projects</span>
        </NavLink>
        <NavLink to="/tasks" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <CheckSquare size={18} />
          <span>All Tasks</span>
        </NavLink>
        <NavLink to="/kanban" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Kanban size={18} />
          <span>Kanban Board</span>
        </NavLink>

        <div style={styles.navCategory}>Planning & Team</div>
        <NavLink to="/milestones" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Flag size={18} />
          <span>Milestones</span>
        </NavLink>
        <NavLink to="/calendar" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Calendar size={18} />
          <span>Upcoming Deadlines</span>
        </NavLink>
        <NavLink to="/team" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Users size={18} />
          <span>Team Members</span>
        </NavLink>
        <NavLink to="/activity" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Activity size={18} />
          <span>Activity Feed</span>
        </NavLink>

        <div style={styles.navCategory}>Account & System</div>
        <NavLink to="/notifications" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Bell size={18} />
          <span>Notifications</span>
        </NavLink>
        <NavLink to="/profile" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
          <Settings size={18} />
          <span>User Profile</span>
        </NavLink>

        {/* Admin only route */}
        {isAdmin && (
          <NavLink to="/admin" style={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}>
            <ShieldAlert size={18} color="#f43f5e" />
            <span style={{ color: '#fda4af' }}>Admin Center</span>
          </NavLink>
        )}
      </div>

      {/* Quick Actions (Create Project/Task) */}
      {(isAdmin || isPM) && (
        <div style={{ padding: '0 16px 12px' }}>
          <NavLink to="/projects/create" style={styles.quickAddBtn}>
            <PlusCircle size={15} />
            <span>New Project</span>
          </NavLink>
        </div>
      )}

      {/* User profile footer */}
      <div style={styles.footer}>
        <div style={styles.userProfile}>
          <div style={styles.userAvatar}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.userName}>{user?.name}</div>
            <div style={styles.userEmail}>{user?.email}</div>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} title="Sign Out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '260px',
    backgroundColor: '#0f172a',
    color: '#94a3b8',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'sticky',
    top: 0,
    borderRight: '1px solid #1e293b',
    userSelect: 'none',
  },
  brand: {
    padding: '20px 20px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid #1e293b',
  },
  logoIcon: {
    width: '38px',
    height: '38px',
    borderRadius: '8px',
    backgroundColor: '#4f46e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
  },
  brandName: {
    display: 'block',
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: '-0.02em',
  },
  brandTag: {
    display: 'block',
    fontSize: '0.7rem',
    color: '#64748b',
    fontWeight: '500',
  },
  wsCard: {
    margin: '12px 14px',
    padding: '10px 12px',
    borderRadius: '8px',
    backgroundColor: '#1e293b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wsBadge: {
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    backgroundColor: '#3b82f6',
    color: '#fff',
    fontSize: '0.65rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wsName: {
    fontSize: '0.8125rem',
    fontWeight: '600',
    color: '#f8fafc',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  wsRole: {
    fontSize: '0.6875rem',
    color: '#94a3b8',
  },
  wsSwitchLink: {
    color: '#94a3b8',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '4px',
  },
  navSection: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 12px',
  },
  navCategory: {
    fontSize: '0.6875rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#64748b',
    margin: '14px 8px 6px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    borderRadius: '6px',
    color: '#94a3b8',
    fontSize: '0.85rem',
    fontWeight: '500',
    marginBottom: '2px',
    transition: 'all 0.15s ease',
  },
  navLinkActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    borderRadius: '6px',
    color: '#ffffff',
    backgroundColor: '#4f46e5',
    fontSize: '0.85rem',
    fontWeight: '600',
    marginBottom: '2px',
    boxShadow: '0 2px 8px rgba(79, 70, 229, 0.3)',
  },
  quickAddBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    backgroundColor: '#334155',
    color: '#e2e8f0',
    padding: '8px',
    borderRadius: '6px',
    fontSize: '0.78rem',
    fontWeight: '600',
  },
  footer: {
    padding: '12px 14px',
    borderTop: '1px solid #1e293b',
    backgroundColor: '#0a0f1d',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.8rem',
  },
  userName: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#f8fafc',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userEmail: {
    fontSize: '0.7rem',
    color: '#64748b',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  logoutBtn: {
    color: '#94a3b8',
    padding: '6px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
  },
};

export default Sidebar;
