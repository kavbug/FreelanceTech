const mongoose = require('mongoose');

const activityEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      unique: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    agreedBudget: {
      type: Number,
      required: true,
      min: 10,
    },
    paymentType: {
      type: String,
      enum: ['fixed', 'hourly'],
      default: 'fixed',
    },
    estimatedDuration: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: [
        'not_started',
        'in_progress',
        'submitted_for_review',
        'revision_requested',
        'completed',
        'cancelled',
      ],
      default: 'not_started',
    },
    hiredAt: {
      type: Date,
      default: Date.now,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    expectedCompletionAt: {
      type: Date,
      required: true,
    },
    actualCompletionAt: {
      type: Date,
      default: null,
    },
    submissionNote: {
      type: String,
      default: '',
    },
    deliverableUrl: {
      type: String,
      default: '',
    },
    revisionNote: {
      type: String,
      default: '',
    },
    activityLog: [activityEntrySchema],
  },
  { timestamps: true }
);

projectSchema.index({ client: 1, status: 1 });
projectSchema.index({ freelancer: 1, status: 1 });
projectSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
