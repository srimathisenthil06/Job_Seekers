const User = require('../models/User');
const ApplicantProfile = require('../models/ApplicantProfile');
const multer = require('multer');
const path = require('path');

// Configure multer for resume upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/resumes/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { role, isActive } = req.query;
    
    let query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user status
// @route   PUT /api/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      message: 'User status updated successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicant profile
// @route   GET /api/users/profile
// @access  Private/Applicant
const getApplicantProfile = async (req, res, next) => {
  try {
    const profile = await ApplicantProfile.findOne({ userId: req.user._id });

    if (!profile) {
      res.status(404);
      throw new Error('Profile not found');
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update applicant profile
// @route   PUT /api/users/profile
// @access  Private/Applicant
const updateApplicantProfile = async (req, res, next) => {
  try {
    const { skills, education, experience } = req.body;

    let profile = await ApplicantProfile.findOne({ userId: req.user._id });

    if (!profile) {
      profile = await ApplicantProfile.create({
        userId: req.user._id,
        skills,
        education,
        experience
      });
    } else {
      profile.skills = skills || profile.skills;
      profile.education = education || profile.education;
      profile.experience = experience || profile.experience;
      await profile.save();
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload resume
// @route   POST /api/users/resume
// @access  Private/Applicant
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a resume file');
    }

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    let profile = await ApplicantProfile.findOne({ userId: req.user._id });

    if (!profile) {
      profile = await ApplicantProfile.create({
        userId: req.user._id,
        resumeUrl
      });
    } else {
      profile.resumeUrl = resumeUrl;
      await profile.save();
    }

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resumeUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicant profile by ID
// @route   GET /api/users/applicant/:id
// @access  Private/Recruiter
const getApplicantById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user || user.role !== 'applicant') {
      res.status(404);
      throw new Error('Applicant not found');
    }

    const profile = await ApplicantProfile.findOne({ userId: user._id });

    res.json({
      success: true,
      data: {
        user,
        profile
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  updateUserStatus,
  getApplicantProfile,
  updateApplicantProfile,
  uploadResume,
  getApplicantById,
  upload
};
