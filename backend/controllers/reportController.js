const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get admin dashboard summary
// @route   GET /api/reports/summary
// @access  Private/Admin
const getAdminSummary = async (req, res, next) => {
  try {
    // Count users by role
    const totalUsers = await User.countDocuments();
    const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
    const totalApplicants = await User.countDocuments({ role: 'applicant' });
    const activeUsers = await User.countDocuments({ isActive: true });

    // Count jobs
    const totalJobs = await Job.countDocuments();
    const openJobs = await Job.countDocuments({ status: 'open' });
    const closedJobs = await Job.countDocuments({ status: 'closed' });

    // Count applications
    const totalApplications = await Application.countDocuments();
    const appliedApplications = await Application.countDocuments({ status: 'applied' });
    const shortlistedApplications = await Application.countDocuments({ status: 'shortlisted' });
    const interviewApplications = await Application.countDocuments({ status: 'interview' });
    const selectedApplications = await Application.countDocuments({ status: 'selected' });
    const rejectedApplications = await Application.countDocuments({ status: 'rejected' });

    // Recent activities
    const recentJobs = await Job.find().sort({ createdAt: -1 }).limit(5).populate('recruiterId', 'name email');
    const recentApplications = await Application.find()
      .sort({ appliedAt: -1 })
      .limit(5)
      .populate('jobId', 'title')
      .populate('applicantId', 'name email');

    res.json({
      success: true,
      data: {
        users: {
          totalUsers,
          totalRecruiters,
          totalApplicants,
          activeUsers
        },
        jobs: {
          totalJobs,
          openJobs,
          closedJobs
        },
        applications: {
          totalApplications,
          appliedApplications,
          shortlistedApplications,
          interviewApplications,
          selectedApplications,
          rejectedApplications
        },
        recentActivities: {
          recentJobs,
          recentApplications
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminSummary
};
