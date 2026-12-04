const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Workspace = require('../models/Workspace');

// @desc    Get overall workspace administration statistics and user list
// @route   GET /api/admin/overview
// @access  Private (Admin role only)
exports.getAdminOverview = async (req, res) => {
  try {
    const activeWorkspaceId = req.query.workspaceId || req.user.currentWorkspace;

    const workspace = await Workspace.findById(activeWorkspaceId)
      .populate('owner', 'name email avatar title department')
      .populate('members.user', 'name email role title department avatar createdAt');

    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    const totalProjects = await Project.countDocuments({ workspace: activeWorkspaceId });
    const activeProjects = await Project.countDocuments({ workspace: activeWorkspaceId, status: 'Active' });
    const archivedProjects = await Project.countDocuments({ workspace: activeWorkspaceId, isArchived: true });

    const totalTasks = await Task.countDocuments({ workspace: activeWorkspaceId });
    const completedTasks = await Task.countDocuments({ workspace: activeWorkspaceId, status: 'Done' });

    // Role breakdown
    const roleCounts = {
      Admin: 0,
      'Project Manager': 0,
      'Team Member': 0,
    };

    workspace.members.forEach((m) => {
      if (roleCounts[m.role] !== undefined) {
        roleCounts[m.role]++;
      } else {
        roleCounts['Team Member']++;
      }
    });

    return res.json({
      success: true,
      workspace,
      stats: {
        totalMembers: workspace.members.length,
        roleCounts,
        totalProjects,
        activeProjects,
        archivedProjects,
        totalTasks,
        completedTasks,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
