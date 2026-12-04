const Project = require('../models/Project');
const Task = require('../models/Task');
const Milestone = require('../models/Milestone');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

// @desc    Get dashboard metrics & statistics from real MongoDB collections
// @route   GET /api/dashboard/metrics
// @access  Private
exports.getDashboardMetrics = async (req, res) => {
  try {
    const activeWorkspaceId = req.query.workspaceId || req.user.currentWorkspace;
    if (!activeWorkspaceId) {
      return res.status(400).json({ success: false, message: 'Workspace context required' });
    }

    const now = new Date();

    // Project counts
    const totalProjects = await Project.countDocuments({ workspace: activeWorkspaceId, isArchived: false });
    const activeProjects = await Project.countDocuments({ workspace: activeWorkspaceId, status: 'Active', isArchived: false });
    const completedProjects = await Project.countDocuments({ workspace: activeWorkspaceId, status: 'Completed', isArchived: false });

    // Task counts
    const totalTasks = await Task.countDocuments({ workspace: activeWorkspaceId });
    const completedTasks = await Task.countDocuments({ workspace: activeWorkspaceId, status: 'Done' });
    const tasksInProgress = await Task.countDocuments({ workspace: activeWorkspaceId, status: 'In Progress' });
    const tasksPending = await Task.countDocuments({ workspace: activeWorkspaceId, status: { $in: ['To Do', 'Review'] } });
    
    // Overdue tasks: dueDate < now and status != Done
    const overdueTasks = await Task.countDocuments({
      workspace: activeWorkspaceId,
      status: { $ne: 'Done' },
      dueDate: { $lt: now, $ne: null },
    });

    // Tasks assigned specifically to the logged-in user
    const myTasksCount = await Task.countDocuments({
      workspace: activeWorkspaceId,
      assignedTo: req.user._id,
      status: { $ne: 'Done' },
    });

    const myTasks = await Task.find({
      workspace: activeWorkspaceId,
      assignedTo: req.user._id,
    })
      .populate('project', 'name color')
      .sort({ dueDate: 1, createdAt: -1 })
      .limit(6);

    // Recent project summaries with progress
    const recentProjects = await Project.find({ workspace: activeWorkspaceId, isArchived: false })
      .populate('projectManager', 'name avatar title')
      .populate('members', 'name avatar')
      .sort({ updatedAt: -1 })
      .limit(5);

    const projectCards = await Promise.all(
      recentProjects.map(async (p) => {
        const pTotal = await Task.countDocuments({ project: p._id });
        const pDone = await Task.countDocuments({ project: p._id, status: 'Done' });
        const progress = pTotal > 0 ? Math.round((pDone / pTotal) * 100) : 0;
        return {
          ...p.toObject(),
          taskCount: pTotal,
          completedTaskCount: pDone,
          progress,
        };
      })
    );

    // Recent activities (feed)
    const recentActivities = await Activity.find({ workspace: activeWorkspaceId })
      .populate('user', 'name avatar role')
      .populate('project', 'name color')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(8);

    // Upcoming deadlines (Tasks & Milestones within next 30 days)
    const upcomingTasks = await Task.find({
      workspace: activeWorkspaceId,
      status: { $ne: 'Done' },
      dueDate: { $gte: now },
    })
      .populate('project', 'name color')
      .populate('assignedTo', 'name avatar')
      .sort({ dueDate: 1 })
      .limit(5);

    const upcomingMilestones = await Milestone.find({
      workspace: activeWorkspaceId,
      status: 'Pending',
      dueDate: { $gte: now },
    })
      .populate('project', 'name color')
      .sort({ dueDate: 1 })
      .limit(5);

    return res.json({
      success: true,
      metrics: {
        totalProjects,
        activeProjects,
        completedProjects,
        totalTasks,
        completedTasks,
        tasksInProgress,
        tasksPending,
        overdueTasks,
        myTasksCount,
      },
      projectCards,
      myTasks,
      recentActivities,
      upcomingDeadlines: {
        tasks: upcomingTasks,
        milestones: upcomingMilestones,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
