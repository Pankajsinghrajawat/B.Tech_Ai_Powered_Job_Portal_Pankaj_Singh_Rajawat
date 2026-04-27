const mongoose = require('mongoose');

const interviewQuestionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    category: {
      type: String,
      // Supporting old project/skill/scenario and new ones requested
      enum: ['project', 'skill', 'scenario', 'Frontend', 'Backend', 'HR', 'Behavioral', 'System Design', 'Other'],
      required: true,
      index: true
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
      default: 'Medium',
      index: true
    },
    question: {
      type: String,
      required: true,
      trim: true
    },
    tags: {
      type: [String],
      default: []
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

// Compound indexes for efficient filtering and text search
interviewQuestionSchema.index({ category: 1, difficulty: 1, isActive: 1 });
interviewQuestionSchema.index({ title: 'text', question: 'text', tags: 'text' });

const InterviewQuestion = mongoose.model('InterviewQuestion', interviewQuestionSchema);

module.exports = InterviewQuestion;
