const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Workspace = require('../models/Workspace');

// Authenticate user via JWT token
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'taskflow_jwt_secret_key_bca_capstone_2026_secure');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User belonging to this token no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token is invalid or expired' });
  }
};

// Authorize roles (system/workspace level)
// Roles allowed: 'Admin', 'Project Manager', 'Team Member'
exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to perform this action. Required: ${roles.join(', ')}`,
      });
    }
    next();
  };
};

// Check if user has access to workspace
exports.checkWorkspaceAccess = async (req, res, next) => {
  try {
    const workspaceId = req.params.workspaceId || req.body.workspaceId || req.query.workspaceId || req.user.currentWorkspace;
    
    if (!workspaceId) {
      return res.status(400).json({ success: false, message: 'Workspace ID is required' });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    const isOwner = workspace.owner.toString() === req.user._id.toString();
    const memberRecord = workspace.members.find((m) => m.user.toString() === req.user._id.toString());

    if (!isOwner && !memberRecord) {
      return res.status(403).json({ success: false, message: 'You are not a member of this workspace' });
    }

    req.workspace = workspace;
    // workspaceRole can be 'Admin' if owner, or the recorded member role, or fallback to user role
    req.workspaceRole = isOwner ? 'Admin' : (memberRecord?.role || req.user.role);
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
