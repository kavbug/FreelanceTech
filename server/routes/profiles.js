const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const JobPosterProfile = require('../models/JobPosterProfile');
const Project = require('../models/Project');
const Review = require('../models/Review');
const { authenticate, authorize } = require('../middleware/auth');
const { imageUpload, documentUpload } = require('../middleware/upload');
const { uploadFile } = require('../config/cloudinary');
const { escapeRegex } = require('../utils/regex');

const router = express.Router();

// GET /api/profiles/me
router.get('/me', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'job_seeker') {
      const profile = await JobSeekerProfile.findOne({ user: req.user._id }).populate(
        'user',
        'name email role lastLoginAt createdAt'
      );
      return res.json({ profile });
    }
    if (req.user.role === 'job_poster') {
      const profile = await JobPosterProfile.findOne({ user: req.user._id }).populate(
        'user',
        'name email role lastLoginAt createdAt'
      );
      return res.json({ profile });
    }
    return res.json({ profile: null });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/profiles/seeker
router.put('/seeker', authenticate, authorize('job_seeker'), async (req, res) => {
  try {
    const {
      name,
      headline,
      bio,
      location,
      showEmail,
      skills,
      experienceLevel,
      yearsOfExperience,
      hourlyRate,
      availability,
      education,
      experience,
      portfolioProjects,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
    } = req.body;

    if (name && String(name).trim().length >= 2) {
      await User.findByIdAndUpdate(req.user._id, { name: String(name).trim() });
    }

    let profile = await JobSeekerProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new JobSeekerProfile({ user: req.user._id });
    }

    if (headline !== undefined) profile.headline = String(headline).trim();
    if (bio !== undefined) profile.bio = String(bio).trim();
    if (location !== undefined) profile.location = String(location).trim();
    if (showEmail !== undefined) profile.showEmail = Boolean(showEmail);
    if (Array.isArray(skills)) {
      profile.skills = skills.map((s) => String(s).trim()).filter(Boolean);
    }
    if (experienceLevel !== undefined) profile.experienceLevel = experienceLevel;
    if (yearsOfExperience !== undefined) profile.yearsOfExperience = Number(yearsOfExperience) || 0;
    if (hourlyRate !== undefined) profile.hourlyRate = Number(hourlyRate) || 0;
    if (availability !== undefined) profile.availability = availability;
    if (Array.isArray(education)) profile.education = education;
    if (Array.isArray(experience)) profile.experience = experience;
    if (Array.isArray(portfolioProjects)) profile.portfolioProjects = portfolioProjects;
    if (githubUrl !== undefined) profile.githubUrl = String(githubUrl).trim();
    if (linkedinUrl !== undefined) profile.linkedinUrl = String(linkedinUrl).trim();
    if (portfolioUrl !== undefined) profile.portfolioUrl = String(portfolioUrl).trim();

    profile.profileCompletion = profile.computeCompletion();
    await profile.save();

    const populated = await JobSeekerProfile.findById(profile._id).populate(
      'user',
      'name email role lastLoginAt createdAt'
    );

    return res.json({ profile: populated, message: 'Freelancer profile updated' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// PUT /api/profiles/poster
router.put('/poster', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const { name, companyName, industry, companySize, website, location, bio } = req.body;

    if (name && String(name).trim().length >= 2) {
      await User.findByIdAndUpdate(req.user._id, { name: String(name).trim() });
    }

    let profile = await JobPosterProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new JobPosterProfile({ user: req.user._id });
    }

    if (companyName !== undefined) profile.companyName = String(companyName).trim();
    if (industry !== undefined) profile.industry = String(industry).trim();
    if (companySize !== undefined) profile.companySize = companySize;
    if (website !== undefined) profile.website = String(website).trim();
    if (location !== undefined) profile.location = String(location).trim();
    if (bio !== undefined) profile.bio = String(bio).trim();

    await profile.save();

    const populated = await JobPosterProfile.findById(profile._id).populate(
      'user',
      'name email role lastLoginAt createdAt'
    );

    return res.json({ profile: populated, message: 'Company profile updated' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// POST /api/profiles/avatar
router.post('/avatar', authenticate, imageUpload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file' });
    }
    const uploaded = await uploadFile(req.file, 'avatars');

    if (req.user.role === 'job_seeker') {
      let profile = await JobSeekerProfile.findOne({ user: req.user._id });
      if (!profile) profile = new JobSeekerProfile({ user: req.user._id });
      profile.avatarUrl = uploaded.url;
      profile.profileCompletion = profile.computeCompletion();
      await profile.save();
      return res.json({ url: uploaded.url, profile });
    }

    if (req.user.role === 'job_poster') {
      const profile = await JobPosterProfile.findOneAndUpdate(
        { user: req.user._id },
        { logoUrl: uploaded.url },
        { new: true, upsert: true }
      );
      return res.json({ url: uploaded.url, profile });
    }

    return res.json({ url: uploaded.url });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// POST /api/profiles/resume
router.post(
  '/resume',
  authenticate,
  authorize('job_seeker'),
  documentUpload.single('resume'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Please upload a resume file (PDF, DOC, DOCX)' });
      }
      const uploaded = await uploadFile(req.file, 'resumes');
      let profile = await JobSeekerProfile.findOne({ user: req.user._id });
      if (!profile) profile = new JobSeekerProfile({ user: req.user._id });
      profile.resumeUrl = uploaded.url;
      profile.resumeFilename = uploaded.filename;
      profile.profileCompletion = profile.computeCompletion();
      await profile.save();

      return res.json({
        resumeUrl: uploaded.url,
        resumeFilename: uploaded.filename,
        profile,
        message: 'Resume uploaded successfully',
      });
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
  }
);

// GET /api/profiles/freelancers (public / Find Freelancers page)
router.get('/freelancers', async (req, res) => {
  try {
    const {
      search = '',
      skills = '',
      experienceLevel = '',
      minRating = '',
      minCompleted = '',
      availability = '',
      sort = 'rating',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }
    if (availability) {
      query.availability = availability;
    }
    if (minRating !== '') {
      query.averageRating = { $gte: Number(minRating) };
    }
    if (minCompleted !== '') {
      query.completedProjectsCount = { $gte: Number(minCompleted) };
    }
    if (skills) {
      const skillList = String(skills)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (skillList.length > 0) {
        query.skills = { $all: skillList.map((s) => new RegExp(escapeRegex(s), 'i')) };
      }
    }

    // Filter out suspended users and optionally match name
    const userFilter = { role: 'job_seeker', isSuspended: false };
    if (search) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      const matchingUsers = await User.find({ ...userFilter, name: regex }).select('_id');
      const userIds = matchingUsers.map((u) => u._id);

      query.$or = [
        { user: { $in: userIds } },
        { headline: regex },
        { bio: regex },
        { skills: regex },
      ];
    } else {
      const activeUsers = await User.find(userFilter).select('_id');
      query.user = { $in: activeUsers.map((u) => u._id) };
    }

    let sortObj = { averageRating: -1, completedProjectsCount: -1 };
    if (sort === 'completed') sortObj = { completedProjectsCount: -1, averageRating: -1 };
    if (sort === 'rate_asc') sortObj = { hourlyRate: 1 };
    if (sort === 'rate_desc') sortObj = { hourlyRate: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [freelancers, total] = await Promise.all([
      JobSeekerProfile.find(query)
        .populate('user', 'name createdAt lastLoginAt')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      JobSeekerProfile.countDocuments(query),
    ]);

    return res.json({
      freelancers,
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

// GET /api/profiles/freelancers/:id (id can be userId or profileId)
router.get('/freelancers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }
    let profile = await JobSeekerProfile.findOne({ user: id }).populate(
      'user',
      'name email role isSuspended createdAt lastLoginAt'
    );
    if (!profile) {
      profile = await JobSeekerProfile.findById(id).populate(
        'user',
        'name email role isSuspended createdAt lastLoginAt'
      );
    }

    if (!profile || !profile.user || profile.user.isSuspended) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    const userId = profile.user._id;
    const profileObj = profile.toObject();
    if (!profileObj.showEmail) {
      delete profileObj.user.email;
    }

    const [completedProjects, reviews] = await Promise.all([
      Project.find({ freelancer: userId, status: 'completed' })
        .populate('client', 'name')
        .populate('job', 'title category')
        .sort({ actualCompletionAt: -1 })
        .lean(),
      Review.find({ reviewee: userId, isHidden: false })
        .populate('reviewer', 'name')
        .populate('project', 'title agreedBudget actualCompletionAt')
        .sort({ submittedAt: -1 })
        .lean(),
    ]);

    return res.json({
      profile: profileObj,
      completedProjects,
      reviews,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
