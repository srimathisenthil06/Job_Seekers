const express = require('express');
const router = express.Router();
const {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { body } = require('express-validator');

// Validation middleware
const statusUpdateValidation = [
  body('status').isIn(['applied', 'shortlisted', 'interview', 'rejected', 'selected'])
    .withMessage('Invalid status')
];

// Applicant routes
router.post('/:jobId', protect, authorizeRoles('applicant'), applyToJob);
router.get('/my', protect, authorizeRoles('applicant'), getMyApplications);

// Recruiter routes
router.get('/job/:jobId', protect, authorizeRoles('recruiter', 'admin'), getJobApplications);
router.put('/:id/status', protect, authorizeRoles('recruiter', 'admin'), statusUpdateValidation, updateApplicationStatus);

module.exports = router;
