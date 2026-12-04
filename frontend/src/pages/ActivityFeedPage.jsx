import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Activity, Clock, User, Filter } from 'lucide-react';

const ActivityFeedPage = () => {
  const { currentWorkspace } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const res = await api.get('/activities?limit=100');
        if (res.data.success) {
          setActivities(res.data.activities);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, [currentWorkspace]);

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Activity Feed</h1>
          <p className="page-subtitle">Real-time collaboration audit trail across all projects</p>
        </div>
      </div>

      <div className="card" style={{ padding: '24px' }}>
        {loading ? (
          <p style={{ color: '#64748b' }}>Loading audit logs...</p>
        ) : activities.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>No project activities recorded yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activities.map((act) => (
              <div key={act._id} style={styles.activityRow}>
                <div style={styles.avatar}>
                  {act.user?.name?.charAt(0) || 'U'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.875rem', color: '#0f172a' }}>
                    <strong>{act.user?.name}</strong>{' '}
                    <span style={{ color: '#475569' }}>{act.details || act.action}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
                    {act.project && (
                      <span style={{ color: '#4f46e5', fontWeight: '600' }}>
                        Project: {act.project.name}
                      </span>
                    )}
                    <span>{new Date(act.createdAt).toLocaleString()}</span>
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
  activityRow: {
    display: 'flex',
    gap: '14px',
    alignItems: 'center',
    padding: '12px',
    borderRadius: '8px',
    backgroundColor: '#f8fafc',
    border: '1px solid #f1f5f9',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    fontWeight: '700',
    fontSize: '0.8125rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default ActivityFeedPage;
