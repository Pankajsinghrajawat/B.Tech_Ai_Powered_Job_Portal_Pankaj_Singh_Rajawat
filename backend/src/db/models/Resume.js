const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      enum: ['pdf', 'docx', 'doc'],
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    extractedText: {
      type: String,
      required: true
    },
    parsedData: {
      fullName: String,
      email: String,
      phone: String,
      location: String,
      summary: String,
      experience: [{
        position: String,
        company: String,
        duration: String,
        description: String
      }],
      education: [{
        degree: String,
        institution: String,
        year: String,
        details: String
      }],
      skills: [String],
      certifications: [String],
      projects: [{
        name: String,
        description: String,
        technologies: [String]
      }]
    },
    analysis: {
      atsScore: {
        type: Number,
        min: 0,
        max: 100
      },
      keywords: [String],
      suggestedImprovements: [String],
      strengths: [String],
      weaknesses: [String],
      lastAnalyzedAt: Date,
      analyzedByModel: String
    },
    isActive: {
      type: Boolean,
      default: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Index for faster queries
resumeSchema.index({ userId: 1, uploadedAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);
