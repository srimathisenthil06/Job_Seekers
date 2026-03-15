const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  updateUserStatus,
  getApplicantProfile,
  updateApplicantProfile,
  uploadResume,
  getApplicantById,
  upload
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Admin routes
router.get('/', protect, authorizeRoles('admin'), getAllUsers);
router.put('/:id/status', protect, authorizeRoles('admin'), updateUserStatus);

// Applicant routes
router.get('/profile', protect, authorizeRoles('applicant'), getApplicantProfile);
router.put('/profile', protect, authorizeRoles('applicant'), updateApplicantProfile);
router.post('/resume', protect, authorizeRoles('applicant'), upload.single('resume'), uploadResume);

// Recruiter routes
router.get('/applicant/:id', protect, authorizeRoles('recruiter', 'admin'), getApplicantById);

module.exports = router;
