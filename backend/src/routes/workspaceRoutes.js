const express = require('express');
const router = express.Router();
const {
  createWorkspace,
  getMyWorkspaces,
  getWorkspaceById,
  joinWorkspace,
  addMember,
  updateMemberRole,
  removeMember,
  updateWorkspace,
  switchWorkspace,
} = require('../controllers/workspaceController');
const { protect, checkWorkspaceAccess } = require('../middleware/auth');

router.use(protect);

router.post('/', createWorkspace);
router.get('/', getMyWorkspaces);
router.post('/join', joinWorkspace);
router.post('/:workspaceId/switch', switchWorkspace);

router.get('/:workspaceId', checkWorkspaceAccess, getWorkspaceById);
router.put('/:workspaceId', checkWorkspaceAccess, updateWorkspace);
router.post('/:workspaceId/members', checkWorkspaceAccess, addMember);
router.put('/:workspaceId/members/:memberId', checkWorkspaceAccess, updateMemberRole);
router.delete('/:workspaceId/members/:memberId', checkWorkspaceAccess, removeMember);

module.exports = router;
