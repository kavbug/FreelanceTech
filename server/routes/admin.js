const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Project = require('../models/Project');
const Review = require('../models/Review');
const Report = require('../models/Report');
const { authenticate, authorize } = require('../middleware/auth');
const { recalculateFreelancerRatings } = require('../utils/ratings');
const { escapeRegex } = require('../utils/regex');

const router = express.Router();

// POST /api/admin/reports (any authenticated user can submit a report)
router.post('/reports', authenticate, async (req, res) => {
  try {
    const { targetType, targetId, reason } = req.body;
    if (
      !['job', 'review', 'user'].includes(targetType) ||
      !mongoose.isValidObjectId(targetId) ||
      !reason ||
      !String(reason).trim()
    ) {
      return res.status(400).json({ message: 'Valid targetType, targetId, and reason are required' });
    }
    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      reason: String(reason).trim(),
    });
    return res.status(201).json({ report, message: 'Report submitted for admin review' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Admin-only routes below
router.use(authenticate, authorize('admin'));

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const [
      totalUsers,
      seekersCount,
      postersCount,
      suspendedUsers,
      totalJobs,
      openJobs,
      totalApplications,
      totalProjects,
      completedProjects,
      totalReviews,
      pendingReports,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'job_seeker' }),
      User.countDocuments({ role: 'job_poster' }),
      User.countDocuments({ isSuspended: true }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'open' }),
      Application.countDocuments(),
      Project.countDocuments(),
      Project.countDocuments({ status: 'completed' }),
      Review.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
    ]);

    return res.json({
      stats: {
        totalUsers,
        seekersCount,
        postersCount,
        suspendedUsers,
        totalJobs,
        openJobs,
        totalApplications,
        totalProjects,
        completedProjects,
        totalReviews,
        pendingReports,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { search = '', role = 'all' } = req.query;
    const query = {};
    if (role !== 'all') query.role = role;
    if (search) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }
    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).lean();
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/users/:id/suspend
router.patch('/users/:id/suspend', async (req, res) => {
  try {
    const { isSuspended, suspensionReason = '' } = req.body;
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot suspend your own admin account' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        isSuspended: Boolean(isSuspended),
        suspensionReason: isSuspended ? String(suspensionReason).trim() : '',
      },
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user, message: user.isSuspended ? 'User suspended' : 'User reinstated' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// GET /api/admin/jobs
router.get('/jobs', async (_req, res) => {
  try {
    const jobs = await Job.find()
      .populate('postedBy', 'name email')
      .sort({ postedAt: -1 })
      .lean();
    return res.json({ jobs });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/reviews
router.get('/reviews', async (_req, res) => {
  try {
    const reviews = await Review.find()
      .populate('reviewer', 'name email')
      .populate('reviewee', 'name email')
      .populate('project', 'title')
      .sort({ submittedAt: -1 })
      .lean();
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/reviews/:id/moderate
router.patch('/reviews/:id/moderate', async (req, res) => {
  try {
    const { isHidden, moderationNote = '' } = req.body;
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isHidden: Boolean(isHidden), moderationNote: String(moderationNote).trim() },
      { new: true }
    );
    if (!review) return res.status(404).json({ message: 'Review not found' });

    await recalculateFreelancerRatings(review.reviewee);
    return res.json({ review, message: review.isHidden ? 'Review hidden' : 'Review restored' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// GET /api/admin/reports
router.get('/reports', async (_req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'name email role')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ reports });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/reports/:id
router.patch('/reports/:id', async (req, res) => {
  try {
    const { status, adminNote = '' } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNote: String(adminNote).trim(),
        resolvedAt: ['dismissed', 'action_taken'].includes(status) ? new Date() : null,
      },
      { new: true }
    );
    if (!report) return res.status(404).json({ message: 'Report not found' });
    return res.json({ report, message: 'Report updated' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
