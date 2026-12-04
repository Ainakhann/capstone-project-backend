const express = require('express');
const router = express.Router();
const { getDashboardMetrics } = require('../controllers/dashboardController');
const { protect, checkWorkspaceAccess } = require('../middleware/auth');

router.use(protect);
router.use(checkWorkspaceAccess);

router.get('/metrics', getDashboardMetrics);

module.exports = router;
