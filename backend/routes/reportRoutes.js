const express = require('express');
const router = express.Router();
const { getAdminSummary } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Admin routes
router.get('/summary', protect, authorizeRoles('admin'), getAdminSummary);

module.exports = router;
