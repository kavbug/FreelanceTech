const express = require('express');
const mongoose = require('mongoose');
const Job = require('../models/Job');
const JobPosterProfile = require('../models/JobPosterProfile');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const { createNotification } = require('../utils/notifications');
const { escapeRegex } = require('../utils/regex');

const router = express.Router();

// GET /api/jobs - Browse & filter jobs with real DB pagination
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      search = '',
      title = '',
      company = '',
      skills = '',
      category = '',
      minBudget = '',
      maxBudget = '',
      experienceLevel = '',
      paymentType = '',
      status = 'open',
      postedWithin = '',
      deadlineBefore = '',
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const query = { visibility: 'public' };

    if (status && status !== 'all') {
      query.status = status;
    }
    if (category && category !== 'all') {
      query.category = category;
    }
    if (experienceLevel && experienceLevel !== 'all') {
      query.experienceLevel = experienceLevel;
    }
    if (paymentType && paymentType !== 'all') {
      query.paymentType = paymentType;
    }

    if (minBudget !== '' || maxBudget !== '') {
      query.budget = {};
      if (minBudget !== '') query.budget.$gte = Number(minBudget);
      if (maxBudget !== '') query.budget.$lte = Number(maxBudget);
    }

    if (title) {
      query.title = new RegExp(escapeRegex(String(title).trim()), 'i');
    }
    if (company) {
      query.companyName = new RegExp(escapeRegex(String(company).trim()), 'i');
    }
    if (skills) {
      const skillList = String(skills)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (skillList.length > 0) {
        query.requiredSkills = { $all: skillList.map((s) => new RegExp(escapeRegex(s), 'i')) };
      }
    }

    if (search) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [
        { title: regex },
        { companyName: regex },
        { description: regex },
        { requiredSkills: regex },
        { category: regex },
      ];
    }

    if (postedWithin) {
      const now = Date.now();
      const map = {
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
      };
      if (map[postedWithin]) {
        query.postedAt = { $gte: new Date(now - map[postedWithin]) };
      }
    }

    if (deadlineBefore) {
      query.applicationDeadline = { $lte: new Date(deadlineBefore) };
    }

    let sortObj = { postedAt: -1 };
    if (sort === 'oldest') sortObj = { postedAt: 1 };
    if (sort === 'budget_asc') sortObj = { budget: 1 };
    if (sort === 'budget_desc') sortObj = { budget: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('postedBy', 'name')
        .populate('posterProfile', 'companyName logoUrl location verified')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query),
    ]);

    let savedJobIds = [];
    let appliedJobIds = [];
    if (req.user && req.user.role === 'job_seeker') {
      const [saved, applied] = await Promise.all([
        SavedJob.find({ user: req.user._id }).select('job').lean(),
        Application.find({ applicant: req.user._id }).select('job status').lean(),
      ]);
      savedJobIds = saved.map((s) => String(s.job));
      appliedJobIds = applied.map((a) => String(a.job));
    }

    return res.json({
      jobs,
      savedJobIds,
      appliedJobIds,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/my - Poster's own jobs
router.get('/my', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort({ postedAt: -1 }).lean();
    return res.json({ jobs });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/saved/list - Seeker's saved jobs
router.get('/saved/list', authenticate, authorize('job_seeker'), async (req, res) => {
  try {
    const saved = await SavedJob.find({ user: req.user._id })
      .populate({
        path: 'job',
        populate: [
          { path: 'postedBy', select: 'name' },
          { path: 'posterProfile', select: 'companyName logoUrl location verified' },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    const jobs = saved.filter((s) => s.job).map((s) => ({ ...s.job, savedAt: s.createdAt }));
    return res.json({ jobs });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/:id - Job details
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Job not found' });
    }
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name createdAt')
      .populate('posterProfile', 'companyName logoUrl industry companySize website location bio verified')
      .lean();

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    let isSaved = false;
    let userApplication = null;

    if (req.user && req.user.role === 'job_seeker') {
      const [saved, app] = await Promise.all([
        SavedJob.findOne({ user: req.user._id, job: job._id }).lean(),
        Application.findOne({ applicant: req.user._id, job: job._id }).lean(),
      ]);
      isSaved = Boolean(saved);
      userApplication = app;
    }

    return res.json({ job, isSaved, userApplication });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs - Post a new job (job_poster only)
router.post('/', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      requiredSkills,
      experienceLevel,
      budget,
      paymentType,
      estimatedDuration,
      freelancersRequired,
      applicationDeadline,
      visibility,
    } = req.body;

    const posterProfile = await JobPosterProfile.findOne({ user: req.user._id });
    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
      : String(requiredSkills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const deadlineDate = new Date(applicationDeadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      return res.status(400).json({ message: 'Valid application deadline is required' });
    }

    const job = await Job.create({
      postedBy: req.user._id,
      posterProfile: posterProfile?._id,
      companyName: posterProfile?.companyName || req.user.name,
      title: String(title || '').trim(),
      description: String(description || '').trim(),
      category,
      requiredSkills: skillsArray,
      experienceLevel,
      budget: Number(budget),
      paymentType,
      estimatedDuration,
      freelancersRequired: Number(freelancersRequired) || 1,
      applicationDeadline: deadlineDate,
      visibility: visibility || 'public',
      postedAt: new Date(),
    });

    // Notify up to 15 matching available freelancers about the new job
    if (job.visibility === 'public') {
      const skillRegexes = skillsArray.map((s) => new RegExp(escapeRegex(s), 'i'));
      const matchingProfiles = await JobSeekerProfile.find({
        availability: 'available',
        ...(skillRegexes.length > 0 ? { skills: { $in: skillRegexes } } : {}),
      })
        .limit(15)
        .select('user')
        .lean();

      await Promise.all(
        matchingProfiles.map((p) =>
          createNotification({
            recipient: p.user,
            type: 'job_posted',
            title: 'New matching job posted',
            message: `${job.companyName} posted "${job.title}" ($${job.budget}${
              job.paymentType === 'hourly' ? '/hr' : ''
            }).`,
            link: `/jobs/${job._id}`,
          })
        )
      );
    }

    return res.status(201).json({ job, message: 'Job posted successfully' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// PUT /api/jobs/:id - Update / close job (owner or admin)
router.put('/:id', authenticate, authorize('job_poster', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to edit this job' });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'requiredSkills',
      'experienceLevel',
      'budget',
      'paymentType',
      'estimatedDuration',
      'freelancersRequired',
      'applicationDeadline',
      'visibility',
      'status',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'requiredSkills') {
          job.requiredSkills = Array.isArray(req.body.requiredSkills)
            ? req.body.requiredSkills.map((s) => String(s).trim()).filter(Boolean)
            : String(req.body.requiredSkills)
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        } else if (field === 'applicationDeadline') {
          job.applicationDeadline = new Date(req.body.applicationDeadline);
        } else {
          job[field] = req.body[field];
        }
      }
    }

    await job.save();
    return res.json({ job, message: 'Job updated successfully' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// DELETE /api/jobs/:id - Delete job (owner or admin)
router.delete('/:id', authenticate, authorize('job_poster', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to delete this job' });
    }

    await Promise.all([
      SavedJob.deleteMany({ job: job._id }),
      Application.deleteMany({ job: job._id, status: { $in: ['pending', 'under_review', 'shortlisted', 'rejected', 'withdrawn'] } }),
      Job.findByIdAndDelete(job._id),
    ]);

    return res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs/:id/save - Toggle save job (job_seeker)
router.post('/:id/save', authenticate, authorize('job_seeker'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const existing = await SavedJob.findOne({ user: req.user._id, job: job._id });
    if (existing) {
      await SavedJob.findByIdAndDelete(existing._id);
      return res.json({ saved: false, message: 'Removed from saved jobs' });
    }

    await SavedJob.create({ user: req.user._id, job: job._id });
    return res.json({ saved: true, message: 'Job saved' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
