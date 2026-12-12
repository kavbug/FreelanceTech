const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    overallRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    technicalSkillsRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    communicationRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    workQualityRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    timelinessRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    writtenFeedback: {
      type: String,
      required: [true, 'Written feedback is required'],
      trim: true,
      minlength: 10,
      maxlength: 2500,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    isHidden: {
      type: Boolean,
      default: false,
    },
    moderationNote: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

reviewSchema.index({ reviewee: 1, isHidden: 1, submittedAt: -1 });
reviewSchema.index({ reviewer: 1, submittedAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
