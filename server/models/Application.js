const mongoose = require('mongoose');

const supportingDocSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobPoster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    proposal: {
      type: String,
      required: [true, 'Proposal is required'],
      trim: true,
      minlength: 20,
      maxlength: 5000,
    },
    expectedBudget: {
      type: Number,
      required: [true, 'Expected budget is required'],
      min: 10,
    },
    estimatedCompletionTime: {
      type: String,
      required: [true, 'Estimated completion time is required'],
      trim: true,
      maxlength: 120,
    },
    supportingDocs: [supportingDocSchema],
    status: {
      type: String,
      enum: ['pending', 'under_review', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
    posterNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    hiredAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ applicant: 1, status: 1, submittedAt: -1 });
applicationSchema.index({ jobPoster: 1, status: 1, submittedAt: -1 });
applicationSchema.index({ job: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
