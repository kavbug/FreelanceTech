const mongoose = require('mongoose');

const jobPosterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    logoUrl: { type: String, default: '' },
    industry: { type: String, trim: true, maxlength: 100, default: 'Technology' },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+', 'Solo Client'],
      default: '11-50',
    },
    website: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    bio: { type: String, trim: true, maxlength: 2000, default: '' },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

jobPosterProfileSchema.index({ companyName: 1 });

module.exports = mongoose.model('JobPosterProfile', jobPosterProfileSchema);
