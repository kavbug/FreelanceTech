const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, trim: true, default: '' },
    startYear: { type: String, trim: true, default: '' },
    endYear: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: '' },
    startDate: { type: String, trim: true, default: '' },
    endDate: { type: String, trim: true, default: '' },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const portfolioProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    techStack: [{ type: String, trim: true }],
    liveUrl: { type: String, trim: true, default: '' },
    repoUrl: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const jobSeekerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    avatarUrl: { type: String, default: '' },
    headline: { type: String, trim: true, maxlength: 140, default: '' },
    bio: { type: String, trim: true, maxlength: 2500, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    showEmail: { type: Boolean, default: false },
    skills: [{ type: String, trim: true }],
    experienceLevel: {
      type: String,
      enum: ['entry', 'intermediate', 'senior', 'expert'],
      default: 'intermediate',
    },
    yearsOfExperience: { type: Number, min: 0, max: 50, default: 1 },
    hourlyRate: { type: Number, min: 0, default: 50 },
    availability: {
      type: String,
      enum: ['available', 'busy', 'not_available'],
      default: 'available',
    },
    education: [educationSchema],
    experience: [experienceSchema],
    portfolioProjects: [portfolioProjectSchema],
    resumeUrl: { type: String, default: '' },
    resumeFilename: { type: String, default: '' },
    githubUrl: { type: String, trim: true, default: '' },
    linkedinUrl: { type: String, trim: true, default: '' },
    portfolioUrl: { type: String, trim: true, default: '' },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    ratingBreakdown: {
      communication: { type: Number, default: 0 },
      technicalSkills: { type: Number, default: 0 },
      workQuality: { type: Number, default: 0 },
      timeliness: { type: Number, default: 0 },
    },
    totalReviews: { type: Number, default: 0 },
    completedProjectsCount: { type: Number, default: 0 },
    profileCompletion: { type: Number, default: 20, min: 0, max: 100 },
  },
  { timestamps: true }
);

jobSeekerProfileSchema.index({ skills: 1 });
jobSeekerProfileSchema.index({ averageRating: -1, completedProjectsCount: -1 });
jobSeekerProfileSchema.index({ availability: 1, experienceLevel: 1 });

/**
 * Calculates profile completion percentage out of 100 based on filled sections.
 */
jobSeekerProfileSchema.methods.computeCompletion = function () {
  let score = 15; // account created
  if (this.headline) score += 10;
  if (this.bio && this.bio.length >= 20) score += 15;
  if (this.location) score += 5;
  if (this.skills && this.skills.length >= 2) score += 15;
  if (this.avatarUrl) score += 5;
  if (this.resumeUrl) score += 10;
  if (this.experience && this.experience.length > 0) score += 10;
  if (this.education && this.education.length > 0) score += 5;
  if (this.portfolioProjects && this.portfolioProjects.length > 0) score += 5;
  if (this.githubUrl || this.linkedinUrl || this.portfolioUrl) score += 5;
  return Math.min(100, score);
};

module.exports = mongoose.model('JobSeekerProfile', jobSeekerProfileSchema);
