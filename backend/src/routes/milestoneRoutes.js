const express = require('express');
const router = express.Router();
const {
  createMilestone,
  getMilestones,
  updateMilestone,
  deleteMilestone,
} = require('../controllers/milestoneController');
const { protect, checkWorkspaceAccess } = require('../middleware/auth');

router.use(protect);
router.use(checkWorkspaceAccess);

router.post('/', createMilestone);
router.get('/', getMilestones);
router.put('/:id', updateMilestone);
router.delete('/:id', deleteMilestone);

module.exports = router;
