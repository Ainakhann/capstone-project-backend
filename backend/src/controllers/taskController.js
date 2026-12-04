const Task = require('../models/Task');
const Project = require('../models/Project');
const { logActivity, createNotification } = require('../utils/logger');

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private (Admin & PM, or permitted users)
exports.createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      project: projectId,
      assignedTo,
      priority,
      status,
      dueDate,
      labels,
      attachmentUrl,
      attachmentName,
      milestone,
    } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ success: false, message: 'Task title and project are required' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Role check: Team members can only create tasks if they are a member of the project
    if (req.workspaceRole === 'Team Member' && req.user.role === 'Team Member') {
      const isMember = project.members.some((m) => m.toString() === req.user._id.toString());
      if (!isMember) {
        return res.status(403).json({ success: false, message: 'Not authorized to create tasks in this project' });
      }
    }

    const task = await Task.create({
      title,
      description: description || '',
      project: projectId,
      workspace: project.workspace,
      assignedTo: assignedTo || [],
      priority: priority || 'Medium',
      status: status || 'To Do',
      dueDate: dueDate || null,
      labels: labels || [],
      attachmentUrl: attachmentUrl || '',
      attachmentName: attachmentName || '',
      milestone: milestone || null,
      createdBy: req.user._id,
    });

    await logActivity({
      workspace: project.workspace,
      user: req.user._id,
      action: 'Created Task',
      details: `Created task "${task.title}" in project "${project.name}"`,
      project: project._id,
      task: task._id,
    });

    // Notify assigned members
    if (assignedTo && assignedTo.length > 0) {
      for (const userId of assignedTo) {
        await createNotification({
          recipient: userId,
          sender: req.user._id,
          workspace: project.workspace,
          title: 'New Task Assigned',
          message: `You were assigned to task "${task.title}" in ${project.name}`,
          link: `/projects/${project._id}`,
          type: 'TASK_ASSIGNED',
        });
      }
    }

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar title role')
      .populate('project', 'name color')
      .populate('createdBy', 'name email');

    return res.status(201).json({ success: true, task: populatedTask });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get tasks (with flexible filters: project, status, priority, assignee, search)
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res) => {
  try {
    const { projectId, status, priority, assignedTo, search, workspaceId } = req.query;
    const activeWorkspaceId = workspaceId || req.user.currentWorkspace;

    const query = { workspace: activeWorkspaceId };

    if (projectId) query.project = projectId;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Role-based visibility check:
    // If user is a Team Member and looking at general task list, they can see all project tasks for projects they belong to
    if (req.workspaceRole === 'Team Member' && req.user.role === 'Team Member' && !projectId) {
      const permittedProjects = await Project.find({
        workspace: activeWorkspaceId,
        $or: [{ members: req.user._id }, { projectManager: req.user._id }],
      }).select('_id');
      const projectIds = permittedProjects.map((p) => p._id);
      query.project = { $in: projectIds };
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar title role')
      .populate('project', 'name color')
      .populate('createdBy', 'name email')
      .populate('milestone', 'title dueDate')
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single task details
// @route   GET /api/tasks/:id
// @access  Private
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar title role department')
      .populate('project', 'name color projectManager members')
      .populate('createdBy', 'name email avatar')
      .populate('milestone', 'title dueDate status');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    return res.json({ success: true, task });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update task details
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const isAssigned = task.assignedTo.some((id) => id.toString() === req.user._id.toString());
    const isPM = task.project && task.project.projectManager.toString() === req.user._id.toString();
    const isAdmin = req.workspaceRole === 'Admin' || req.user.role === 'Admin';
    const isCreator = task.createdBy.toString() === req.user._id.toString();

    // If Team Member is not assigned, not PM, not admin, not creator -> blocked
    if (!isAssigned && !isPM && !isAdmin && !isCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
    }

    const {
      title,
      description,
      priority,
      status,
      dueDate,
      assignedTo,
      labels,
      attachmentUrl,
      attachmentName,
      milestone,
    } = req.body;

    const oldStatus = task.status;

    // Team members can only update status if they are only an assigned member
    if (!isAdmin && !isPM && !isCreator && isAssigned) {
      if (status) task.status = status;
      if (attachmentUrl !== undefined) task.attachmentUrl = attachmentUrl;
      if (attachmentName !== undefined) task.attachmentName = attachmentName;
    } else {
      // Admin / PM / Creator can update everything
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (priority) task.priority = priority;
      if (status) task.status = status;
      if (dueDate !== undefined) task.dueDate = dueDate;
      if (assignedTo !== undefined) task.assignedTo = assignedTo;
      if (labels !== undefined) task.labels = labels;
      if (attachmentUrl !== undefined) task.attachmentUrl = attachmentUrl;
      if (attachmentName !== undefined) task.attachmentName = attachmentName;
      if (milestone !== undefined) task.milestone = milestone;
    }

    await task.save();

    // If status changed, log activity and create notifications
    if (status && status !== oldStatus) {
      await logActivity({
        workspace: task.workspace,
        user: req.user._id,
        action: 'Updated Status',
        details: `Changed task "${task.title}" status from "${oldStatus}" to "${status}"`,
        project: task.project._id,
        task: task._id,
      });

      // Notify project manager if someone else changed it
      if (task.project && task.project.projectManager.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: task.project.projectManager,
          sender: req.user._id,
          workspace: task.workspace,
          title: 'Task Status Updated',
          message: `${req.user.name} moved task "${task.title}" to ${status}`,
          link: `/projects/${task.project._id}`,
          type: 'TASK_STATUS',
        });
      }
    }

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar title role')
      .populate('project', 'name color')
      .populate('createdBy', 'name email')
      .populate('milestone', 'title dueDate');

    return res.json({ success: true, message: 'Task updated successfully', task: updatedTask });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update only task status (optimized for Kanban Board drag & drop or dropdown)
// @route   PATCH /api/tasks/:id/status
// @access  Private
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['To Do', 'In Progress', 'Review', 'Done'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const oldStatus = task.status;
    task.status = status;
    await task.save();

    await logActivity({
      workspace: task.workspace,
      user: req.user._id,
      action: 'Moved Task',
      details: `Moved "${task.title}" to "${status}"`,
      project: task.project._id,
      task: task._id,
    });

    // Notify project manager
    if (task.project && task.project.projectManager.toString() !== req.user._id.toString()) {
      await createNotification({
        recipient: task.project.projectManager,
        sender: req.user._id,
        workspace: task.workspace,
        title: 'Task Status Changed',
        message: `${req.user.name} changed "${task.title}" status to "${status}"`,
        link: `/projects/${task.project._id}`,
        type: 'TASK_STATUS',
      });
    }

    const updated = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar title role')
      .populate('project', 'name color')
      .populate('createdBy', 'name email');

    return res.json({ success: true, message: 'Task status updated', task: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin & PM or task creator)
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const isPM = task.project && task.project.projectManager.toString() === req.user._id.toString();
    const isAdmin = req.workspaceRole === 'Admin' || req.user.role === 'Admin';
    const isCreator = task.createdBy.toString() === req.user._id.toString();

    if (!isAdmin && !isPM && !isCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(req.params.id);

    await logActivity({
      workspace: task.workspace,
      user: req.user._id,
      action: 'Deleted Task',
      details: `Deleted task "${task.title}"`,
      project: task.project ? task.project._id : null,
    });

    return res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
