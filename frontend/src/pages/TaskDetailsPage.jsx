import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Send,
  Trash2,
  Paperclip,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  AlertTriangle,
  Edit,
} from 'lucide-react';

const TaskDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status updating state
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [taskRes, commentRes] = await Promise.all([
        api.get(`/tasks/${id}`),
        api.get(`/tasks/${id}/comments`),
      ]);

      if (taskRes.data.success) {
        setTask(taskRes.data.task);
      }
      if (commentRes.data.success) {
        setComments(commentRes.data.comments);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading task details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setIsUpdatingStatus(true);
    try {
      const res = await api.patch(`/tasks/${id}/status`, { status: newStatus });
      if (res.data.success) {
        setTask(res.data.task);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.post(`/tasks/${id}/comments`, { content: newComment.trim() });
      if (res.data.success) {
        setComments([...comments, res.data.comment]);
        setNewComment('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${id}/comments/${commentId}`);
      setComments(comments.filter((c) => c._id !== commentId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  const handleDeleteTask = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        navigate('/tasks');
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete task');
      }
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <p style={{ color: '#64748b' }}>Loading task details...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="page-wrapper">
        <p style={{ color: '#dc2626' }}>Task not found or access denied.</p>
        <button onClick={() => navigate('/tasks')} className="btn btn-secondary" style={{ marginTop: '12px' }}>
          Back to Tasks
        </button>
      </div>
    );
  }

  const isAssigned = task.assignedTo?.some((u) => u._id === user?._id);
  const isAdmin = user?.role === 'Admin';
  const isPM = task.project?.projectManager === user?._id;
  const isCreator = task.createdBy?._id === user?._id;
  const canDelete = isAdmin || isPM || isCreator;

  return (
    <div className="page-wrapper">
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ fontSize: '0.8125rem' }}>
          <ArrowLeft size={14} /> Back
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <NavLink to={`/tasks/${task._id}/edit`} className="btn btn-secondary" style={{ fontSize: '0.8125rem' }}>
            <Edit size={14} /> Edit Task
          </NavLink>
          {canDelete && (
            <button onClick={handleDeleteTask} className="btn btn-danger" style={{ fontSize: '0.8125rem' }}>
              <Trash2 size={14} /> Delete Task
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div style={styles.grid}>
        {/* Left: Task Content & Comments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            {/* Project Pill & Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <NavLink to={`/projects/${task.project?._id}`} style={styles.projectPill}>
                {task.project?.name}
              </NavLink>
              <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
              <span className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '')}`}>{task.status}</span>
            </div>

            <h1 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '12px' }}>
              {task.title}
            </h1>

            {/* Description */}
            <div style={styles.descriptionBox}>
              <h3 style={styles.sectionHeader}>Description</h3>
              <p style={{ color: '#334155', fontSize: '0.925rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {task.description || 'No detailed description provided for this task.'}
              </p>
            </div>

            {/* Attachment Reference Link */}
            {task.attachmentUrl && (
              <div style={styles.attachmentBox}>
                <Paperclip size={16} color="#4f46e5" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: '#0f172a' }}>
                    {task.attachmentName || 'Attached Document Link'}
                  </div>
                  <a
                    href={task.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.75rem', color: '#4f46e5', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    Open Resource <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            )}

            {/* Labels */}
            {task.labels && task.labels.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b' }}>LABELS:</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                  {task.labels.map((lbl, idx) => (
                    <span key={idx} style={styles.labelBadge}>
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Comments Collaboration Section */}
          <div className="card">
            <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} color="#4f46e5" />
              Task Discussion ({comments.length})
            </h2>

            {/* Comments List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {comments.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No comments yet. Start the conversation!</p>
              )}
              {comments.map((c) => {
                const isAuthor = c.user?._id === user?._id;
                return (
                  <div key={c._id} style={styles.commentItem}>
                    <div style={styles.commentAvatar}>
                      {c.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: '#0f172a' }}>
                            {c.user?.name}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginLeft: '8px' }}>
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {(isAuthor || isAdmin) && (
                          <button
                            onClick={() => handleDeleteComment(c._id)}
                            style={{ color: '#94a3b8', padding: '4px' }}
                            title="Delete comment"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                      <p style={{ fontSize: '0.875rem', color: '#334155', marginTop: '4px', lineHeight: 1.5 }}>
                        {c.content}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Comment Input */}
            <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                required
                className="form-control"
                placeholder="Write a comment or status update..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }}>
                <Send size={15} /> Post
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar: Meta Properties & Quick Status Switcher */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Status Quick Updater Card */}
          <div className="card">
            <h3 style={styles.sideHeading}>Workflow Status</h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '12px' }}>
              Update task progress on the Kanban lifecycle:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['To Do', 'In Progress', 'Review', 'Done'].map((st) => {
                const isActive = task.status === st;
                return (
                  <button
                    key={st}
                    disabled={isUpdatingStatus}
                    onClick={() => handleStatusChange(st)}
                    style={{
                      ...styles.statusBtn,
                      backgroundColor: isActive ? '#4f46e5' : '#ffffff',
                      color: isActive ? '#ffffff' : '#334155',
                      borderColor: isActive ? '#4f46e5' : '#e2e8f0',
                      fontWeight: isActive ? '700' : '500',
                    }}
                  >
                    {isActive ? <CheckCircle2 size={15} /> : <div style={styles.dot} />}
                    <span>{st}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details Metadata Card */}
          <div className="card">
            <h3 style={styles.sideHeading}>Task Information</h3>

            <div style={styles.metaList}>
              <div style={styles.metaRow}>
                <span style={styles.metaProp}>Assigned To:</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {task.assignedTo?.length === 0 && <span style={{ color: '#94a3b8' }}>Unassigned</span>}
                  {task.assignedTo?.map((u) => (
                    <span key={u._id} style={{ fontWeight: '600', color: '#0f172a' }}>
                      {u.name} ({u.role || 'Member'})
                    </span>
                  ))}
                </div>
              </div>

              <div style={styles.metaRow}>
                <span style={styles.metaProp}>Due Date:</span>
                <span style={{ fontWeight: '600', color: '#0f172a' }}>
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'None set'}
                </span>
              </div>

              <div style={styles.metaRow}>
                <span style={styles.metaProp}>Milestone:</span>
                <span style={{ fontWeight: '600', color: '#4f46e5' }}>
                  {task.milestone?.title || 'None linked'}
                </span>
              </div>

              <div style={styles.metaRow}>
                <span style={styles.metaProp}>Created By:</span>
                <span style={{ fontWeight: '600', color: '#0f172a' }}>
                  {task.createdBy?.name || 'System'}
                </span>
              </div>

              <div style={styles.metaRow}>
                <span style={styles.metaProp}>Created At:</span>
                <span style={{ color: '#64748b' }}>
                  {new Date(task.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
  },
  projectPill: {
    backgroundColor: '#eef2ff',
    color: '#4f46e5',
    fontWeight: '700',
    fontSize: '0.75rem',
    padding: '4px 10px',
    borderRadius: '6px',
  },
  descriptionBox: {
    marginTop: '16px',
    padding: '16px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  sectionHeader: {
    fontSize: '0.78rem',
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: '8px',
  },
  attachmentBox: {
    marginTop: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    padding: '12px 16px',
    borderRadius: '8px',
  },
  labelBadge: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    fontSize: '0.75rem',
    padding: '3px 8px',
    borderRadius: '4px',
    fontWeight: '500',
  },
  commentItem: {
    display: 'flex',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  commentAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideHeading: {
    fontSize: '0.925rem',
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: '4px',
  },
  statusBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '0.85rem',
    textAlign: 'left',
    transition: 'all 0.15s ease',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#cbd5e1',
  },
  metaList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '12px',
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8125rem',
    paddingBottom: '8px',
    borderBottom: '1px solid #f1f5f9',
  },
  metaProp: {
    color: '#64748b',
    fontWeight: '500',
  },
};

export default TaskDetailsPage;
