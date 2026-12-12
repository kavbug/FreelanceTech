const express = require('express');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const Application = require('../models/Application');
const Project = require('../models/Project');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const Job = require('../models/Job');
const Review = require('../models/Review');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/seeker
router.get('/seeker', authenticate, authorize('job_seeker'), async (req, res) => {
  try {
    const userId = req.user._id;

    const [profile, applications, projects, savedJobsCount, recentNotifications, recentReviews] =
      await Promise.all([
        JobSeekerProfile.findOne({ user: userId }).lean(),
        Application.find({ applicant: userId })
          .populate('job', 'title companyName budget paymentType')
          .sort({ submittedAt: -1 })
          .lean(),
        Project.find({ freelancer: userId })
          .populate('client', 'name')
          .sort({ updatedAt: -1 })
          .lean(),
        SavedJob.countDocuments({ user: userId }),
        Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(6).lean(),
        Review.find({ reviewee: userId, isHidden: false })
          .populate('reviewer', 'name')
          .sort({ submittedAt: -1 })
          .limit(3)
          .lean(),
      ]);

    const activeProjects = projects.filter((p) =>
      ['not_started', 'in_progress', 'submitted_for_review', 'revision_requested'].includes(p.status)
    );
    const completedProjects = projects.filter((p) => p.status === 'completed');
    const pendingApplications = applications.filter((a) =>
      ['pending', 'under_review', 'shortlisted'].includes(a.status)
    );

    // Build chart data: applications by status
    const statusCounts = {
      Pending: applications.filter((a) => a.status === 'pending').length,
      Reviewing: applications.filter((a) => a.status === 'under_review').length,
      Shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
      Accepted: applications.filter((a) => a.status === 'accepted').length,
      Rejected: applications.filter((a) => a.status === 'rejected').length,
    };

    const applicationChart = Object.entries(statusCounts).map(([name, count]) => ({
      name,
      count,
    }));

    return res.json({
      stats: {
        profileCompletion: profile?.profileCompletion ?? 20,
        averageRating: profile?.averageRating ?? 0,
        totalReviews: profile?.totalReviews ?? 0,
        completedProjects: completedProjects.length,
        activeProjects: activeProjects.length,
        pendingApplications: pendingApplications.length,
        savedJobs: savedJobsCount,
      },
      profile,
      activeProjectsList: activeProjects.slice(0, 4),
      recentApplications: applications.slice(0, 5),
      recentNotifications,
      recentReviews,
      applicationChart,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/poster
router.get('/poster', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const userId = req.user._id;

    const [jobs, applications, projects, recentNotifications] = await Promise.all([
      Job.find({ postedBy: userId }).sort({ postedAt: -1 }).lean(),
      Application.find({ jobPoster: userId })
        .populate('job', 'title')
        .populate('applicant', 'name')
        .sort({ submittedAt: -1 })
        .lean(),
      Project.find({ client: userId })
        .populate('freelancer', 'name')
        .sort({ updatedAt: -1 })
        .lean(),
      Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    const openJobs = jobs.filter((j) => j.status === 'open');
    const activeProjects = projects.filter((p) =>
      ['not_started', 'in_progress', 'submitted_for_review', 'revision_requested'].includes(p.status)
    );
    const completedProjects = projects.filter((p) => p.status === 'completed');

    const jobApplicantChart = jobs.slice(0, 6).map((j) => ({
      name: j.title.length > 18 ? `${j.title.slice(0, 18)}…` : j.title,
      applicants: j.applicantsCount || 0,
      hired: j.hiredCount || 0,
    }));

    return res.json({
      stats: {
        totalJobsPosted: jobs.length,
        openJobs: openJobs.length,
        totalApplications: applications.length,
        activeProjects: activeProjects.length,
        completedProjects: completedProjects.length,
      },
      recentJobs: jobs.slice(0, 5),
      recentApplications: applications.slice(0, 5),
      activeProjectsList: activeProjects.slice(0, 4),
      recentNotifications,
      jobApplicantChart,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
