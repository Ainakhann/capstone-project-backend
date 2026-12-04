const Project = require('../models/Project');
const Task = require('../models/Task');
const { logActivity, createNotification } = require('../utils/logger');

// @desc    Create project
// @route   POST /api/projects
// @access  Private (Admin & Project Manager)
exports.createProject = async (req, res) => {
  try {
    const { name, description, projectManager, members, status, startDate, endDate, color, workspaceId } = req.body;
    const activeWorkspaceId = workspaceId || req.user.currentWorkspace;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Project name is required' });
    }

    // Role check: Only Admin and Project Manager can create projects
    if (req.workspaceRole === 'Team Member' && req.user.role === 'Team Member') {
      return res.status(403).json({ success: false, message: 'Team members are not authorized to create projects' });
    }

    const pmId = projectManager || req.user._id;
    const initialMembers = members && members.length > 0 ? members : [pmId];
    if (!initialMembers.includes(pmId.toString())) {
      initialMembers.push(pmId);
    }

    const project = await Project.create({
      name,
      description: description || '',
      workspace: activeWorkspaceId,
      projectManager: pmId,
      members: initialMembers,
      status: status || 'Planning',
      startDate: startDate || new Date(),
      endDate: endDate || null,
      color: color || '#3b82f6',
      createdBy: req.user._id,
    });

    await logActivity({
      workspace: activeWorkspaceId,
      user: req.user._id,
      action: 'Created Project',
      details: `Created project "${project.name}" with status ${project.status}`,
      project: project._id,
    });

    // Notify project manager if assigned by someone else
    if (pmId.toString() !== req.user._id.toString()) {
      await createNotification({
        recipient: pmId,
        sender: req.user._id,
        workspace: activeWorkspaceId,
        title: 'Assigned as Project Manager',
        message: `You have been assigned as Project Manager for "${project.name}"`,
        link: `/projects/${project._id}`,
        type: 'PROJECT_ADDED',
      });
    }

    const populatedProject = await Project.findById(project._id)
      .populate('projectManager', 'name email title avatar')
      .populate('members', 'name email role title avatar');

    return res.status(201).json({ success: true, project: populatedProject });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all permitted projects in workspace
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    const activeWorkspaceId = req.query.workspaceId || req.user.currentWorkspace;
    const query = { workspace: activeWorkspaceId };

    // If archived query is false/omitted, show non-archived by default
    if (req.query.archived === 'true') {
      query.isArchived = true;
    } else if (req.query.archived !== 'all') {
      query.isArchived = false;
    }

    // Role-based visibility:
    // Admin sees all projects in workspace
    // Project Manager and Team Member see projects they are manager of or a member of
    if (req.workspaceRole === 'Team Member' && req.user.role === 'Team Member') {
      query.$or = [{ members: req.user._id }, { projectManager: req.user._id }];
    }

    const projects = await Project.find(query)
      .populate('projectManager', 'name email title avatar')
      .populate('members', 'name email role title avatar')
      .sort({ createdAt: -1 });

    // Enhance each project with live task counts and progress percentage from MongoDB
    const projectsWithMetrics = await Promise.all(
      projects.map(async (p) => {
        const totalTasks = await Task.countDocuments({ project: p._id });
        const completedTasks = await Task.countDocuments({ project: p._id, status: 'Done' });
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        return {
          ...p.toObject(),
          taskCount: totalTasks,
          completedTaskCount: completedTasks,
          progress,
        };
      })
    );

    return res.json({ success: true, projects: projectsWithMetrics });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single project details
// @route   GET /api/projects/:id
// @access  Private
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectManager', 'name email title avatar department')
      .populate('members', 'name email role title avatar department')
      .populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check membership permission for team members
    if (req.workspaceRole === 'Team Member' && req.user.role === 'Team Member') {
      const isMember =
        project.members.some((m) => m._id.toString() === req.user._id.toString()) ||
        project.projectManager._id.toString() === req.user._id.toString();
      if (!isMember) {
        return res.status(403).json({ success: false, message: 'Access denied. You are not a member of this project.' });
      }
    }

    const totalTasks = await Task.countDocuments({ project: project._id });
    const completedTasks = await Task.countDocuments({ project: project._id, status: 'Done' });
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return res.json({
      success: true,
      project: {
        ...project.toObject(),
        taskCount: totalTasks,
        completedTaskCount: completedTasks,
        progress,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin & PM)
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check permission: Admin, Creator, or assigned PM
    const isOwnerOrAdmin = req.workspaceRole === 'Admin' || req.user.role === 'Admin';
    const isPM = project.projectManager.toString() === req.user._id.toString();
    const isCreator = project.createdBy.toString() === req.user._id.toString();

    if (!isOwnerOrAdmin && !isPM && !isCreator) {
      return res.status(403).json({ success: false, message: 'You do not have permission to update this project' });
    }

    const { name, description, projectManager, members, status, startDate, endDate, color, isArchived } = req.body;

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (projectManager) project.projectManager = projectManager;
    if (members) project.members = members;
    if (status) project.status = status;
    if (startDate) project.startDate = startDate;
    if (endDate !== undefined) project.endDate = endDate;
    if (color) project.color = color;
    if (isArchived !== undefined) project.isArchived = isArchived;

    await project.save();

    await logActivity({
      workspace: project.workspace,
      user: req.user._id,
      action: 'Updated Project',
      details: `Project "${project.name}" details updated`,
      project: project._id,
    });

    const updated = await Project.findById(project._id)
      .populate('projectManager', 'name email title avatar')
      .populate('members', 'name email role title avatar');

    return res.json({ success: true, message: 'Project updated successfully', project: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete or archive project
// @route   DELETE /api/projects/:id
// @access  Private (Admin only or Project Manager if permitted)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Deletion requires Admin role or being the original Creator
    const isAuthorized =
      req.workspaceRole === 'Admin' ||
      req.user.role === 'Admin' ||
      project.createdBy.toString() === req.user._id.toString();

    if (!isAuthorized) {
      return res.status(403).json({ success: false, message: 'Only workspace admin can permanently delete a project' });
    }

    // Delete associated tasks
    await Task.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(req.params.id);

    await logActivity({
      workspace: project.workspace,
      user: req.user._id,
      action: 'Deleted Project',
      details: `Project "${project.name}" and all its tasks were deleted`,
    });

    return res.json({ success: true, message: 'Project and associated tasks deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
