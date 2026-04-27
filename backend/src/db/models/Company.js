const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    logo: {
      type: String,
      default: null
    },
    description: {
      type: String,
      default: null
    },
    location: {
      type: String,
      default: null
    },
    website: {
      type: String,
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    }
  },
  { timestamps: true }
);

companySchema.index({ createdBy: 1 }, { unique: true });

module.exports = mongoose.model('Company', companySchema);
