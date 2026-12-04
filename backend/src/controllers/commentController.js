const Comment = require('../models/Comment');
const Task = require('../models/Task');
const { logActivity, createNotification } = require('../utils/logger');

// @desc    Add comment to task
// @route   POST /api/tasks/:taskId/comments
// @access  Private
exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { taskId } = req.params;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content cannot be empty' });
    }

    const task = await Task.findById(taskId).populate('project');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const comment = await Comment.create({
      task: taskId,
      user: req.user._id,
      content: content.trim(),
    });

    await logActivity({
      workspace: task.workspace,
      user: req.user._id,
      action: 'Added Comment',
      details: `Commented on task "${task.title}"`,
      project: task.project._id,
      task: task._id,
    });

    // Notify task creator and assignees
    const notifyTargets = new Set();
    if (task.createdBy.toString() !== req.user._id.toString()) {
      notifyTargets.add(task.createdBy.toString());
    }
    task.assignedTo.forEach((userId) => {
      if (userId.toString() !== req.user._id.toString()) {
        notifyTargets.add(userId.toString());
      }
    });

    for (const recipientId of notifyTargets) {
      await createNotification({
        recipient: recipientId,
        sender: req.user._id,
        workspace: task.workspace,
        title: 'New Comment on Task',
        message: `${req.user.name} commented on "${task.title}"`,
        link: `/projects/${task.project._id}`,
        type: 'COMMENT_ADDED',
      });
    }

    const populatedComment = await Comment.findById(comment._id).populate('user', 'name email avatar role');

    return res.status(201).json({ success: true, comment: populatedComment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get comments for task
// @route   GET /api/tasks/:taskId/comments
// @access  Private
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('user', 'name email avatar role')
      .sort({ createdAt: 1 });

    return res.json({ success: true, count: comments.length, comments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete comment
// @route   DELETE /api/tasks/:taskId/comments/:commentId
// @access  Private (Author or Admin)
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isAuthor = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.workspaceRole === 'Admin' || req.user.role === 'Admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    await Comment.findByIdAndDelete(req.params.commentId);

    return res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
