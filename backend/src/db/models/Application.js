const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true
    },
    jobSeekerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'rejected', 'interviewed', 'offered', 'hired'],
      default: 'applied'
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100
    },
    matchPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    matchedSkills: [String],
    missingSkills: [String],
    yesNoQuestions: [{
      question: String,
      answer: Boolean,
      isRequired: Boolean
    }],
    coverLetter: String,
    notes: String,
    appliedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    interviewDate: Date,
    result: String
  },
  { timestamps: true }
);

// Index for faster queries
applicationSchema.index({ jobId: 1, status: 1 });
applicationSchema.index({ jobSeekerId: 1, appliedAt: -1 });
applicationSchema.index({ recruiterId: 1, appliedAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
