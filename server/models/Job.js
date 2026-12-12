const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    posterProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobPosterProfile',
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: 4,
      maxlength: 160,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: 20,
      maxlength: 10000,
    },
    category: {
      type: String,
      required: [true, 'Job category is required'],
      trim: true,
      enum: [
        'Full-Stack Development',
        'Frontend Engineering',
        'Backend & APIs',
        'Mobile Development',
        'AI & Machine Learning',
        'DevOps & Cloud',
        'UI/UX & Product Design',
        'Data Engineering',
        'Cybersecurity',
        'QA & Testing',
      ],
    },
    requiredSkills: {
      type: [String],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one technical skill is required',
      },
    },
    experienceLevel: {
      type: String,
      enum: ['entry', 'intermediate', 'senior', 'expert'],
      required: true,
      default: 'intermediate',
    },
    budget: {
      type: Number,
      required: [true, 'Project budget is required'],
      min: [10, 'Budget must be at least $10'],
    },
    paymentType: {
      type: String,
      enum: ['fixed', 'hourly'],
      required: true,
      default: 'fixed',
    },
    estimatedDuration: {
      type: String,
      required: [true, 'Estimated duration is required'],
      trim: true,
      default: '1-3 months',
    },
    freelancersRequired: {
      type: Number,
      min: 1,
      max: 50,
      default: 1,
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    visibility: {
      type: String,
      enum: ['public', 'invite_only'],
      default: 'public',
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'filled'],
      default: 'open',
    },
    applicantsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    hiredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    postedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

jobSchema.index({ postedBy: 1, status: 1 });
jobSchema.index({ category: 1, experienceLevel: 1, paymentType: 1 });
jobSchema.index({ requiredSkills: 1 });
jobSchema.index({ postedAt: -1 });
jobSchema.index({ applicationDeadline: 1 });
jobSchema.index({ budget: 1 });
jobSchema.index({ title: 'text', description: 'text', companyName: 'text' });

module.exports = mongoose.model('Job', jobSchema);
