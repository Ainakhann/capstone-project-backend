const Activity = require('../models/Activity');

// @desc    Get all activities in workspace
// @route   GET /api/activities
// @access  Private
exports.getActivities = async (req, res) => {
  try {
    const activeWorkspaceId = req.query.workspaceId || req.user.currentWorkspace;
    const { projectId, limit } = req.query;

    const query = { workspace: activeWorkspaceId };
    if (projectId) query.project = projectId;

    const activities = await Activity.find(query)
      .populate('user', 'name avatar role title')
      .populate('project', 'name color')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10) || 50);

    return res.json({ success: true, count: activities.length, activities });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
