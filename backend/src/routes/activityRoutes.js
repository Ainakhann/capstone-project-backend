const express = require('express');
const router = express.Router();
const { getActivities } = require('../controllers/activityController');
const { protect, checkWorkspaceAccess } = require('../middleware/auth');

router.use(protect);
router.use(checkWorkspaceAccess);

router.get('/', getActivities);

module.exports = router;
