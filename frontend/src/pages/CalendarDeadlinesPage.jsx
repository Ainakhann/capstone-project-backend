import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar as CalendarIcon, Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

const CalendarDeadlinesPage = () => {
  const { currentWorkspace } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [tRes, mRes] = await Promise.all([
          api.get('/tasks'),
          api.get('/milestones'),
        ]);

        if (tRes.data.success) {
          // Sort tasks by due date
          const withDueDate = tRes.data.tasks.filter((t) => t.dueDate);
          withDueDate.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
          setTasks(withDueDate);
        }

        if (mRes.data.success) {
          const sortedM = [...mRes.data.milestones].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
          setMilestones(sortedM);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentWorkspace]);

  const now = new Date();

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar & Upcoming Deadlines</h1>
          <p className="page-subtitle">Timeline view of task deadlines and milestone target dates</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Left Column: Milestones Schedule */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <CalendarIcon size={20} color="#f59e0b" />
            <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>
              Project Milestones ({milestones.length})
            </h2>
          </div>

          {loading ? (
            <p style={{ color: '#64748b' }}>Loading timeline...</p>
          ) : milestones.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No milestones scheduled.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {milestones.map((m) => {
                const dueDate = new Date(m.dueDate);
                const isOverdue = dueDate < now && m.status !== 'Completed';

                return (
                  <div key={m._id} style={styles.itemBox}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '700', color: '#0f172a' }}>{m.title}</span>
                        <span className={m.status === 'Completed' ? 'badge badge-done' : 'badge badge-review'}>
                          {m.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                        {m.project?.name}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: '700', color: isOverdue ? '#dc2626' : '#0f172a' }}>
                        {dueDate.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      {isOverdue && (
                        <span style={{ fontSize: '0.7rem', color: '#dc2626', fontWeight: '600' }}>
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Task Deadlines */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Clock size={20} color="#4f46e5" />
            <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }}>
              Task Deadlines ({tasks.length})
            </h2>
          </div>

          {loading ? (
            <p style={{ color: '#64748b' }}>Loading deadlines...</p>
          ) : tasks.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No task deadlines recorded.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasks.map((task) => {
                const dueDate = new Date(task.dueDate);
                const isOverdue = dueDate < now && task.status !== 'Done';

                return (
                  <div key={task._id} style={styles.itemBox}>
                    <div style={{ flex: 1 }}>
                      <NavLink to={`/tasks/${task._id}`} style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.875rem' }}>
                        {task.title}
                      </NavLink>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{task.project?.name}</span>
                        <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                        <span className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '')}`}>{task.status}</span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: '700', color: isOverdue ? '#dc2626' : '#475569' }}>
                        {dueDate.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                      {isOverdue && (
                        <span style={{ fontSize: '0.7rem', color: '#dc2626', fontWeight: '700' }}>
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  itemBox: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
};

export default CalendarDeadlinesPage;
