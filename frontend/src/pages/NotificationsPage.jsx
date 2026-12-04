import React from 'react';
import { NavLink } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { Bell, CheckCheck, CheckCircle2, Clock, MessageSquare, AlertCircle } from 'lucide-react';

const NotificationsPage = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div className="page-wrapper" style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">In-app notifications for task assignments, updates, and team mentions</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="btn btn-secondary">
            <CheckCheck size={16} /> Mark All as Read
          </button>
        )}
      </div>

      <div className="card" style={{ padding: '24px' }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Bell size={40} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: '#94a3b8' }}>You have no notifications right now.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.map((n) => (
              <div
                key={n._id}
                style={{
                  ...styles.notifCard,
                  backgroundColor: n.isRead ? '#ffffff' : '#f0fdf4',
                  borderColor: n.isRead ? '#e2e8f0' : '#bbf7d0',
                }}
              >
                <div style={styles.notifIcon}>
                  <Bell size={18} color="#4f46e5" />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.875rem', color: '#0f172a' }}>
                      {n.title}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                      {new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.8125rem', color: '#334155', marginTop: '4px' }}>
                    {n.message}
                  </p>

                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '8px' }}>
                    {n.link && (
                      <NavLink to={n.link} style={{ fontSize: '0.75rem', color: '#4f46e5', fontWeight: '600' }}>
                        View Details →
                      </NavLink>
                    )}
                    {!n.isRead && (
                      <button
                        onClick={() => markAsRead(n._id)}
                        style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: '600' }}
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  notifCard: {
    display: 'flex',
    gap: '14px',
    padding: '14px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    alignItems: 'flex-start',
  },
  notifIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: '#eef2ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '2px',
  },
};

export default NotificationsPage;
