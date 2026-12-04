const express = require('express');
const router = express.Router();
const { getAdminOverview } = require('../controllers/adminController');
const { protect, checkWorkspaceAccess, authorizeRoles } = require('../middleware/auth');

router.use(protect);
router.use(checkWorkspaceAccess);
router.use(authorizeRoles('Admin'));

router.get('/overview', getAdminOverview);

module.exports = router;
