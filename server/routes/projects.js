const express = require('express');
const Project = require('../models/Project');
const Review = require('../models/Review');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const { authenticate } = require('../middleware/auth');
const { createNotification } = require('../utils/notifications');

const router = express.Router();

// GET /api/projects - List projects for current user (or all for admin)
router.get('/', authenticate, async (req, res) => {
  try {
    const { status = 'all' } = req.query;
    const query = {};

    if (req.user.role === 'job_seeker') {
      query.freelancer = req.user._id;
    } else if (req.user.role === 'job_poster') {
      query.client = req.user._id;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    const projects = await Project.find(query)
      .populate('job', 'title category companyName paymentType')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .sort({ updatedAt: -1 })
      .lean();

    const projectIds = projects.map((p) => p._id);
    const reviews = await Review.find({ project: { $in: projectIds } }).lean();
    const reviewMap = new Map(reviews.map((r) => [String(r.project), r]));

    const enriched = projects.map((p) => ({
      ...p,
      review: reviewMap.get(String(p._id)) || null,
    }));

    return res.json({ projects: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/projects/:id - Single project details (strict participant check)
router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('job', 'title category companyName requiredSkills paymentType')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .lean();

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isClient = String(project.client._id) === String(req.user._id);
    const isFreelancer = String(project.freelancer._id) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isFreelancer && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view this project' });
    }

    const [review, freelancerProfile] = await Promise.all([
      Review.findOne({ project: project._id }).lean(),
      JobSeekerProfile.findOne({ user: project.freelancer._id })
        .select('avatarUrl headline averageRating totalReviews')
        .lean(),
    ]);

    return res.json({ project, review, freelancerProfile });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/projects/:id/status - Update project workflow status
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const { status, note = '', deliverableUrl = '' } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isClient = String(project.client) === String(req.user._id);
    const isFreelancer = String(project.freelancer) === String(req.user._id);

    if (!isClient && !isFreelancer) {
      return res.status(403).json({ message: 'Only project participants can update project status' });
    }

    const now = new Date();

    // Enforce strict role-based transitions
    if (isFreelancer) {
      if (status === 'in_progress' && ['not_started', 'revision_requested'].includes(project.status)) {
        project.status = 'in_progress';
        if (!project.startedAt) project.startedAt = now;
        project.activityLog.push({
          action: 'Work Started',
          actorName: req.user.name,
          actorRole: 'job_seeker',
          note: note || 'Freelancer started working on the project.',
          timestamp: now,
        });
      } else if (
        status === 'submitted_for_review' &&
        ['in_progress', 'revision_requested', 'not_started'].includes(project.status)
      ) {
        project.status = 'submitted_for_review';
        if (!project.startedAt) project.startedAt = now;
        project.submissionNote = String(note || '').trim();
        if (deliverableUrl) project.deliverableUrl = String(deliverableUrl).trim();
        project.activityLog.push({
          action: 'Submitted for Review',
          actorName: req.user.name,
          actorRole: 'job_seeker',
          note: project.submissionNote || 'Deliverables submitted for client review.',
          timestamp: now,
        });

        await createNotification({
          recipient: project.client,
          type: 'project_submitted',
          title: 'Project submitted for review',
          message: `${req.user.name} submitted "${project.title}" for your review.`,
          link: `/projects/${project._id}`,
        });
      } else {
        return res.status(400).json({
          message: `Freelancers cannot transition project from ${project.status} to ${status}`,
        });
      }
    } else if (isClient) {
      if (status === 'revision_requested' && project.status === 'submitted_for_review') {
        project.status = 'revision_requested';
        project.revisionNote = String(note || '').trim();
        project.activityLog.push({
          action: 'Revision Requested',
          actorName: req.user.name,
          actorRole: 'job_poster',
          note: project.revisionNote || 'Client requested revisions.',
          timestamp: now,
        });

        await createNotification({
          recipient: project.freelancer,
          type: 'revision_requested',
          title: 'Revision requested',
          message: `Client requested a revision on "${project.title}".`,
          link: `/projects/${project._id}`,
        });
      } else if (
        status === 'completed' &&
        ['submitted_for_review', 'in_progress'].includes(project.status)
      ) {
        const wasAlreadyCompleted = project.status === 'completed';
        project.status = 'completed';
        if (!project.startedAt) project.startedAt = now;
        project.actualCompletionAt = now;
        project.activityLog.push({
          action: 'Project Completed',
          actorName: req.user.name,
          actorRole: 'job_poster',
          note: note || 'Client approved deliverables and marked project as completed.',
          timestamp: now,
        });

        if (!wasAlreadyCompleted) {
          await JobSeekerProfile.findOneAndUpdate(
            { user: project.freelancer },
            { $inc: { completedProjectsCount: 1 } }
          );
        }

        await createNotification({
          recipient: project.freelancer,
          type: 'project_completed',
          title: 'Project marked as completed!',
          message: `"${project.title}" has been completed and approved by the client.`,
          link: `/projects/${project._id}`,
        });
      } else if (status === 'cancelled' && project.status !== 'completed') {
        project.status = 'cancelled';
        project.activityLog.push({
          action: 'Project Cancelled',
          actorName: req.user.name,
          actorRole: 'job_poster',
          note: note || 'Project cancelled by client.',
          timestamp: now,
        });
      } else {
        return res.status(400).json({
          message: `Clients cannot transition project from ${project.status} to ${status}`,
        });
      }
    }

    await project.save();
    return res.json({ project, message: 'Project status updated' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
