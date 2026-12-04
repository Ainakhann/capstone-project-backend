import React, { useState, useEffect } from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Calendar, Clock, AlertCircle, ArrowRight, CheckCircle2, MessageSquare } from 'lucide-react';

const COLUMNS = [
  { id: 'To Do', label: 'To Do', color: '#64748b', bg: '#f8fafc', badgeClass: 'badge-todo' },
  { id: 'In Progress', label: 'In Progress', color: '#3b82f6', bg: '#eff6ff', badgeClass: 'badge-inprogress' },
  { id: 'Review', label: 'Review', color: '#f59e0b', bg: '#fffbeb', badgeClass: 'badge-review' },
  { id: 'Done', label: 'Done', color: '#10b981', bg: '#ecfdf5', badgeClass: 'badge-done' },
];

const ProjectKanbanPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedProjectId = searchParams.get('projectId') || '';
  const { currentWorkspace, user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  // Load project list for dropdown filter
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success) {
          setProjects(res.data.projects);
          if (!selectedProjectId && res.data.projects.length > 0) {
            setSearchParams({ projectId: res.data.projects[0]._id });
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProjects();
  }, [currentWorkspace]);

  // Load tasks for selected project or all projects in workspace
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const url = selectedProjectId ? `/tasks?projectId=${selectedProjectId}` : '/tasks';
      const res = await api.get(url);
      if (res.data.success) {
        setTasks(res.data.tasks);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [selectedProjectId, currentWorkspace]);

  // Handle status change via Dropdown or Drag & Drop
  const handleStatusChange = async (taskId, newStatus) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      const res = await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      if (!res.data.success) {
        // Rollback if failed
        fetchTasks();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
      fetchTasks();
    }
  };

  // Drag and drop handlers
  const onDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDrop = (e, columnStatus) => {
    e.preventDefault();
    if (draggedTaskId) {
      handleStatusChange(draggedTaskId, columnStatus);
      setDraggedTaskId(null);
    }
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: '100%' }}>
      {/* Kanban Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Interactive Kanban Board</h1>
          <p className="page-subtitle">Drag cards across stages or update status with the dropdown</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Project Filter Switcher */}
          <select
            className="form-control"
            style={{ width: '240px' }}
            value={selectedProjectId}
            onChange={(e) => setSearchParams(e.target.value ? { projectId: e.target.value } : {})}
          >
            <option value="">All Permitted Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <NavLink
            to={selectedProjectId ? `/tasks/create?projectId=${selectedProjectId}` : '/tasks/create'}
            className="btn btn-primary"
          >
            <Plus size={16} /> Add Task
          </NavLink>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Kanban Columns Board */}
      <div style={styles.boardGrid}>
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);

          return (
            <div
              key={col.id}
              style={{ ...styles.column, backgroundColor: col.bg }}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, col.id)}
            >
              {/* Column Header */}
              <div style={styles.colHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: col.color }} />
                  <span style={styles.colTitle}>{col.label}</span>
                </div>
                <span style={styles.countBadge}>{colTasks.length}</span>
              </div>

              {/* Tasks List Container */}
              <div style={styles.cardList}>
                {colTasks.length === 0 && (
                  <div style={styles.emptyDropZone}>
                    Drop tasks here or create new
                  </div>
                )}

                {colTasks.map((task) => {
                  return (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => onDragStart(e, task._id)}
                      className="card"
                      style={styles.taskCard}
                    >
                      {/* Priority and Project badge */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span className={`badge badge-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                        <span style={{ fontSize: '0.7rem', fontWeight: '600', color: '#64748b' }}>
                          {task.project?.name}
                        </span>
                      </div>

                      {/* Title & Link */}
                      <NavLink to={`/tasks/${task._id}`} style={styles.taskTitle}>
                        {task.title}
                      </NavLink>

                      {/* Labels */}
                      {task.labels && task.labels.length > 0 && (
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '6px' }}>
                          {task.labels.map((lbl, idx) => (
                            <span key={idx} style={styles.labelPill}>
                              {lbl}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Due Date & Assignees */}
                      <div style={styles.taskMeta}>
                        {task.dueDate ? (
                          <span style={styles.dueDate}>
                            <Clock size={12} />
                            {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        ) : (
                          <span></span>
                        )}

                        <div style={{ display: 'flex', gap: '4px' }}>
                          {task.assignedTo?.map((u) => (
                            <div key={u._id} title={u.name} style={styles.cardAvatar}>
                              {u.name.charAt(0)}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Dropdown status changer for mobile or click-based status transitions */}
                      <div style={styles.statusChanger}>
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Move to:</span>
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          style={styles.statusSelect}
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  boardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(280px, 1fr))',
    gap: '20px',
    overflowX: 'auto',
    paddingBottom: '24px',
  },
  column: {
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '75vh',
  },
  colHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '8px',
    borderBottom: '2px solid #e2e8f0',
  },
  colTitle: {
    fontSize: '0.925rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  countBadge: {
    fontSize: '0.75rem',
    fontWeight: '700',
    backgroundColor: '#ffffff',
    color: '#475569',
    padding: '2px 8px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  },
  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flex: 1,
  },
  emptyDropZone: {
    padding: '24px 12px',
    border: '2px dashed #cbd5e1',
    borderRadius: '8px',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '0.78rem',
  },
  taskCard: {
    padding: '14px',
    cursor: 'grab',
    backgroundColor: '#ffffff',
  },
  taskTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#0f172a',
    display: 'block',
    lineHeight: 1.4,
  },
  labelPill: {
    fontSize: '0.6875rem',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    padding: '2px 6px',
    borderRadius: '4px',
    fontWeight: '500',
  },
  taskMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '12px',
    paddingTop: '8px',
    borderTop: '1px solid #f8fafc',
  },
  dueDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.72rem',
    color: '#64748b',
    fontWeight: '500',
  },
  cardAvatar: {
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    fontSize: '0.65rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChanger: {
    marginTop: '10px',
    paddingTop: '8px',
    borderTop: '1px dashed #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusSelect: {
    fontSize: '0.72rem',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#334155',
    fontWeight: '600',
  },
};

export default ProjectKanbanPage;
