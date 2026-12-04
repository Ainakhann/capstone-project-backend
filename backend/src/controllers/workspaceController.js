const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { logActivity, createNotification } = require('../utils/logger');

// @desc    Create new workspace
// @route   POST /api/workspaces
// @access  Private (Admin / All users can bootstrap their own workspace)
exports.createWorkspace = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Workspace name is required' });
    }

    const workspace = await Workspace.create({
      name,
      description: description || '',
      owner: req.user._id,
      members: [
        {
          user: req.user._id,
          role: 'Admin',
        },
      ],
    });

    // Add workspace to user's workspaces and set as current
    await User.findByIdAndUpdate(req.user._id, {
      $push: { workspaces: workspace._id },
      currentWorkspace: workspace._id,
      role: 'Admin', // Creator becomes Admin of this workspace
    });

    await logActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: 'Created Workspace',
      details: `Workspace "${workspace.name}" was created`,
    });

    return res.status(201).json({ success: true, workspace });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's workspaces
// @route   GET /api/workspaces
// @access  Private
exports.getMyWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      'members.user': req.user._id,
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email role title avatar');

    return res.json({ success: true, workspaces });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single workspace details
// @route   GET /api/workspaces/:workspaceId
// @access  Private
exports.getWorkspaceById = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId)
      .populate('owner', 'name email avatar title department')
      .populate('members.user', 'name email role title department avatar');

    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    return res.json({ success: true, workspace });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Join workspace using invite code
// @route   POST /api/workspaces/join
// @access  Private
exports.joinWorkspace = async (req, res) => {
  try {
    const { joinCode } = req.body;
    if (!joinCode) {
      return res.status(400).json({ success: false, message: 'Please provide a valid join code' });
    }

    const workspace = await Workspace.findOne({ joinCode: joinCode.trim().toUpperCase() });
    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Invalid join code. Workspace not found' });
    }

    // Check if already a member
    const alreadyMember = workspace.members.some((m) => m.user.toString() === req.user._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'You are already a member of this workspace' });
    }

    workspace.members.push({
      user: req.user._id,
      role: 'Team Member',
    });
    await workspace.save();

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { workspaces: workspace._id },
      currentWorkspace: workspace._id,
    });

    await logActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: 'Joined Workspace',
      details: `${req.user.name} joined the workspace using invite code`,
    });

    await createNotification({
      recipient: workspace.owner,
      sender: req.user._id,
      workspace: workspace._id,
      title: 'New Workspace Member',
      message: `${req.user.name} joined your workspace ${workspace.name}`,
      type: 'PROJECT_ADDED',
    });

    return res.json({ success: true, message: 'Successfully joined workspace', workspace });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add member to workspace by email (or simulated invite)
// @route   POST /api/workspaces/:workspaceId/members
// @access  Private (Admin only)
exports.addMember = async (req, res) => {
  try {
    const { email, role } = req.body;
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    // Role check: Only workspace owner or Admin can add
    if (req.workspaceRole !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Only Admin can add members to workspace' });
    }

    let targetUser = await User.findOne({ email: email.toLowerCase() });
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: `User with email "${email}" is not registered in the system yet. Please invite them to register first.`,
      });
    }

    // Check if already added
    const isMember = workspace.members.some((m) => m.user.toString() === targetUser._id.toString());
    if (isMember) {
      return res.status(400).json({ success: false, message: 'User is already a member of this workspace' });
    }

    const memberRole = role || 'Team Member';
    workspace.members.push({
      user: targetUser._id,
      role: memberRole,
    });
    await workspace.save();

    await User.findByIdAndUpdate(targetUser._id, {
      $addToSet: { workspaces: workspace._id },
      currentWorkspace: targetUser.currentWorkspace || workspace._id,
      role: targetUser.role === 'Admin' ? 'Admin' : memberRole,
    });

    await logActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: 'Added Member',
      details: `${req.user.name} added ${targetUser.name} as ${memberRole}`,
    });

    await createNotification({
      recipient: targetUser._id,
      sender: req.user._id,
      workspace: workspace._id,
      title: 'Added to Workspace',
      message: `You were added to workspace "${workspace.name}" as ${memberRole}`,
      type: 'PROJECT_ADDED',
    });

    const updatedWorkspace = await Workspace.findById(workspaceId)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email role title department avatar');

    return res.json({ success: true, message: 'Member added successfully', workspace: updatedWorkspace });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update workspace member role
// @route   PUT /api/workspaces/:workspaceId/members/:memberId
// @access  Private (Admin only)
exports.updateMemberRole = async (req, res) => {
  try {
    const { role } = req.body;
    const { workspaceId, memberId } = req.params;

    if (req.workspaceRole !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Only Admin can update member roles' });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

    const member = workspace.members.find((m) => m.user.toString() === memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found in this workspace' });
    }

    member.role = role;
    await workspace.save();

    return res.json({ success: true, message: 'Member role updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove member from workspace
// @route   DELETE /api/workspaces/:workspaceId/members/:memberId
// @access  Private (Admin only)
exports.removeMember = async (req, res) => {
  try {
    const { workspaceId, memberId } = req.params;

    if (req.workspaceRole !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Only Admin can remove members' });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

    if (workspace.owner.toString() === memberId) {
      return res.status(400).json({ success: false, message: 'Workspace owner cannot be removed' });
    }

    workspace.members = workspace.members.filter((m) => m.user.toString() !== memberId);
    await workspace.save();

    await User.findByIdAndUpdate(memberId, {
      $pull: { workspaces: workspaceId },
    });

    await logActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: 'Removed Member',
      details: `${req.user.name} removed a member from the workspace`,
    });

    return res.json({ success: true, message: 'Member removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update workspace details
// @route   PUT /api/workspaces/:workspaceId
// @access  Private (Admin only)
exports.updateWorkspace = async (req, res) => {
  try {
    if (req.workspaceRole !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Only Admin can update workspace details' });
    }

    const { name, description } = req.body;
    const workspace = await Workspace.findByIdAndUpdate(
      req.params.workspaceId,
      { name, description },
      { new: true, runValidators: true }
    );

    return res.json({ success: true, message: 'Workspace updated successfully', workspace });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Switch user's current workspace
// @route   POST /api/workspaces/:workspaceId/switch
// @access  Private
exports.switchWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

    const member = workspace.members.find((m) => m.user.toString() === req.user._id.toString());
    const isOwner = workspace.owner.toString() === req.user._id.toString();

    if (!member && !isOwner) {
      return res.status(403).json({ success: false, message: 'You are not a member of this workspace' });
    }

    const role = isOwner ? 'Admin' : (member ? member.role : req.user.role);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { currentWorkspace: workspace._id, role },
      { new: true }
    ).populate('currentWorkspace');

    return res.json({ success: true, message: `Switched to workspace: ${workspace.name}`, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
