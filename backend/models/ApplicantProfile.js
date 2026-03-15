const mongoose = require('mongoose');

const applicantProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  education: {
    type: String,
    trim: true
  },
  experience: {
    type: String,
    trim: true
  },
  resumeUrl: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ApplicantProfile', applicantProfileSchema);
