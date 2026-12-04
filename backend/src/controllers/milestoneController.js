const Milestone = require('../models/Milestone');
const Project = require('../models/Project');
const { logActivity } = require('../utils/logger');

// @desc    Create milestone
// @route   POST /api/milestones
// @access  Private (Admin & PM)
exports.createMilestone = async (req, res) => {
  try {
    const { title, description, project: projectId, dueDate, status, workspaceId } = req.body;
    const activeWorkspaceId = workspaceId || req.user.currentWorkspace;

    if (!title || !projectId || !dueDate) {
      return res.status(400).json({ success: false, message: 'Title, project, and due date are required' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    const milestone = await Milestone.create({
      title,
      description: description || '',
      project: projectId,
      workspace: activeWorkspaceId,
      dueDate,
      status: status || 'Pending',
      createdBy: req.user._id,
    });

    await logActivity({
      workspace: activeWorkspaceId,
      user: req.user._id,
      action: 'Created Milestone',
      details: `Created milestone "${milestone.title}" for project "${project.name}"`,
      project: project._id,
    });

    const populated = await Milestone.findById(milestone._id).populate('project', 'name color');
    return res.status(201).json({ success: true, milestone: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get milestones
// @route   GET /api/milestones
// @access  Private
exports.getMilestones = async (req, res) => {
  try {
    const { projectId, workspaceId } = req.query;
    const activeWorkspaceId = workspaceId || req.user.currentWorkspace;

    const query = { workspace: activeWorkspaceId };
    if (projectId) query.project = projectId;

    const milestones = await Milestone.find(query)
      .populate('project', 'name color')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 });

    return res.json({ success: true, count: milestones.length, milestones });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update milestone
// @route   PUT /api/milestones/:id
// @access  Private
exports.updateMilestone = async (req, res) => {
  try {
    const { title, description, dueDate, status } = req.body;
    const milestone = await Milestone.findById(req.params.id);
    if (!milestone) return res.status(404).json({ success: false, message: 'Milestone not found' });

    if (title) milestone.title = title;
    if (description !== undefined) milestone.description = description;
    if (dueDate) milestone.dueDate = dueDate;
    if (status) milestone.status = status;

    await milestone.save();
    return res.json({ success: true, message: 'Milestone updated successfully', milestone });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete milestone
// @route   DELETE /api/milestones/:id
// @access  Private
exports.deleteMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findById(req.params.id);
    if (!milestone) return res.status(404).json({ success: false, message: 'Milestone not found' });

    await Milestone.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Milestone deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
