const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const ApplicantProfile = require('../models/ApplicantProfile');
const { sendApplicationConfirmation, sendStatusUpdate, sendInterviewInvitation } = require('../services/emailService');

// @desc    Apply to a job
// @route   POST /api/applications/:jobId
// @access  Private/Applicant
const applyToJob = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    const applicantId = req.user._id;

    // Check if job exists and is open
    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    if (job.status !== 'open') {
      res.status(400);
      throw new Error('This job is no longer accepting applications');
    }

    // Check for duplicate application
    const existingApplication = await Application.findOne({ jobId, applicantId });
    if (existingApplication) {
      res.status(400);
      throw new Error('You have already applied to this job');
    }

    // Create application
    const application = await Application.create({
      jobId,
      applicantId,
      status: 'applied',
      statusHistory: [{
        status: 'applied',
        updatedAt: Date.now(),
        updatedBy: applicantId
      }]
    });

    // Send confirmation email
    await sendApplicationConfirmation(req.user.email, req.user.name, job.title);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicant's applications
// @route   GET /api/applications/my
// @access  Private/Applicant
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applications for a specific job
// @route   GET /api/applications/job/:jobId
// @access  Private/Recruiter
const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    // Check job ownership
    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view these applications');
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('applicantId', 'name email')
      .sort({ appliedAt: -1 });

    // Get applicant profiles
    const applicationsWithProfiles = await Promise.all(
      applications.map(async (app) => {
        const profile = await ApplicantProfile.findOne({ userId: app.applicantId._id });
        return {
          ...app.toObject(),
          applicantProfile: profile
        };
      })
    );

    res.json({
      success: true,
      count: applications.length,
      data: applicationsWithProfiles
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private/Recruiter
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, recruiterFeedback } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('jobId')
      .populate('applicantId');

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    // Check job ownership
    if (application.jobId.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this application');
    }

    // Validate status transition
    const validTransitions = {
      applied: ['shortlisted', 'rejected'],
      shortlisted: ['interview', 'rejected'],
      interview: ['selected', 'rejected']
    };

    if (!validTransitions[application.status]?.includes(status)) {
      res.status(400);
      throw new Error(`Cannot transition from ${application.status} to ${status}`);
    }

    // Update application
    application.status = status;
    if (recruiterFeedback) {
      application.recruiterFeedback = recruiterFeedback;
    }

    application.statusHistory.push({
      status,
      updatedAt: Date.now(),
      updatedBy: req.user._id
    });

    await application.save();

    // Send email notification
    if (status === 'interview') {
      await sendInterviewInvitation(
        application.applicantId.email,
        application.applicantId.name,
        application.jobId.title,
        recruiterFeedback
      );
    } else {
      await sendStatusUpdate(
        application.applicantId.email,
        application.applicantId.name,
        application.jobId.title,
        status,
        recruiterFeedback
      );
    }

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: application
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus
};
