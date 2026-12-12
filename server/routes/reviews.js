const express = require('express');
const Project = require('../models/Project');
const Review = require('../models/Review');
const { authenticate, authorize } = require('../middleware/auth');
const { createNotification } = require('../utils/notifications');
const { recalculateFreelancerRatings } = require('../utils/ratings');

const router = express.Router();

// POST /api/reviews - Submit a verified project review (job_poster only)
router.post('/', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const {
      projectId,
      overallRating,
      technicalSkillsRating,
      communicationRating,
      workQualityRating,
      timelinessRating,
      writtenFeedback,
    } = req.body;

    if (!projectId || !writtenFeedback) {
      return res.status(400).json({ message: 'Project and written feedback are required' });
    }

    const ratings = [
      overallRating,
      technicalSkillsRating,
      communicationRating,
      workQualityRating,
      timelinessRating,
    ].map(Number);

    if (ratings.some((r) => Number.isNaN(r) || r < 1 || r > 5)) {
      return res.status(400).json({ message: 'All rating dimensions must be between 1 and 5' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (String(project.client) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the actual job poster can review this project' });
    }

    if (String(project.freelancer) === String(req.user._id)) {
      return res.status(400).json({ message: 'Users cannot review their own profiles' });
    }

    if (project.status !== 'completed') {
      return res.status(400).json({ message: 'Only completed projects can receive reviews' });
    }

    const existing = await Review.findOne({ project: project._id });
    if (existing) {
      return res.status(409).json({ message: 'A review has already been submitted for this project' });
    }

    const review = await Review.create({
      project: project._id,
      job: project.job,
      reviewer: req.user._id,
      reviewee: project.freelancer,
      overallRating: ratings[0],
      technicalSkillsRating: ratings[1],
      communicationRating: ratings[2],
      workQualityRating: ratings[3],
      timelinessRating: ratings[4],
      writtenFeedback: String(writtenFeedback).trim(),
      submittedAt: new Date(),
    });

    await recalculateFreelancerRatings(project.freelancer);

    await createNotification({
      recipient: project.freelancer,
      type: 'review_submitted',
      title: 'New verified client review!',
      message: `${req.user.name} left a ${ratings[0]}/5 star review for "${project.title}".`,
      link: '/seeker/reviews',
    });

    return res.status(201).json({ review, message: 'Verified review submitted successfully' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Only one review per project is allowed' });
    }
    return res.status(400).json({ message: err.message });
  }
});

// GET /api/reviews/my - Reviews received (seeker) or given + pending (poster)
router.get('/my', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'job_seeker') {
      const reviews = await Review.find({ reviewee: req.user._id, isHidden: false })
        .populate('reviewer', 'name')
        .populate('project', 'title agreedBudget actualCompletionAt')
        .sort({ submittedAt: -1 })
        .lean();
      return res.json({ reviews, pendingProjects: [] });
    }

    if (req.user.role === 'job_poster') {
      const [reviews, completedProjects] = await Promise.all([
        Review.find({ reviewer: req.user._id })
          .populate('reviewee', 'name')
          .populate('project', 'title agreedBudget actualCompletionAt')
          .sort({ submittedAt: -1 })
          .lean(),
        Project.find({ client: req.user._id, status: 'completed' })
          .populate('freelancer', 'name')
          .sort({ actualCompletionAt: -1 })
          .lean(),
      ]);

      const reviewedProjectIds = new Set(reviews.map((r) => String(r.project?._id)));
      const pendingProjects = completedProjects.filter((p) => !reviewedProjectIds.has(String(p._id)));

      return res.json({ reviews, pendingProjects });
    }

    return res.json({ reviews: [], pendingProjects: [] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/reviews/freelancer/:userId - Public verified reviews for a freelancer
router.get('/freelancer/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId, isHidden: false })
      .populate('reviewer', 'name')
      .populate('project', 'title agreedBudget actualCompletionAt')
      .sort({ submittedAt: -1 })
      .lean();
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
