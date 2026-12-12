const express = require('express');
const mongoose = require('mongoose');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Project = require('../models/Project');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const { authenticate, authorize } = require('../middleware/auth');
const { documentUpload } = require('../middleware/upload');
const { uploadFile } = require('../config/cloudinary');
const { createNotification } = require('../utils/notifications');

const router = express.Router();

// POST /api/applications - Apply for a job (job_seeker)
router.post(
  '/',
  authenticate,
  authorize('job_seeker'),
  documentUpload.array('supportingDocs', 3),
  async (req, res) => {
    try {
      const { jobId, proposal, expectedBudget, estimatedCompletionTime } = req.body;
      if (!jobId || !proposal || !expectedBudget || !estimatedCompletionTime) {
        return res.status(400).json({
          message: 'Job, proposal, expected budget, and estimated completion time are required',
        });
      }
      if (!mongoose.isValidObjectId(jobId)) {
        return res.status(404).json({ message: 'Job not found' });
      }
      const parsedBudget = Number(expectedBudget);
      if (!Number.isFinite(parsedBudget) || parsedBudget < 10) {
        return res.status(400).json({ message: 'Expected budget must be at least $10' });
      }

      const job = await Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }
      if (job.status !== 'open') {
        return res.status(400).json({ message: 'This job is no longer accepting applications' });
      }
      if (new Date(job.applicationDeadline) < new Date()) {
        return res.status(400).json({ message: 'The application deadline for this job has passed' });
      }
      if (String(job.postedBy) === String(req.user._id)) {
        return res.status(400).json({ message: 'You cannot apply to your own job' });
      }

      const duplicate = await Application.findOne({ job: job._id, applicant: req.user._id });
      if (duplicate) {
        return res.status(409).json({ message: 'You have already applied to this job' });
      }

      const uploadedDocs = [];
      if (Array.isArray(req.files) && req.files.length > 0) {
        for (const file of req.files) {
          const uploaded = await uploadFile(file, 'proposals');
          if (uploaded) {
            uploadedDocs.push({ url: uploaded.url, filename: uploaded.filename });
          }
        }
      }

      const application = await Application.create({
        job: job._id,
        applicant: req.user._id,
        jobPoster: job.postedBy,
        proposal: String(proposal).trim(),
        expectedBudget: Number(expectedBudget),
        estimatedCompletionTime: String(estimatedCompletionTime).trim(),
        supportingDocs: uploadedDocs,
        status: 'pending',
        submittedAt: new Date(),
      });

      await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

      await createNotification({
        recipient: job.postedBy,
        type: 'application_submitted',
        title: 'New job application received',
        message: `${req.user.name} applied for "${job.title}".`,
        link: `/poster/applications?jobId=${job._id}`,
      });

      return res.status(201).json({ application, message: 'Application submitted successfully' });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You have already applied to this job' });
      }
      return res.status(400).json({ message: err.message });
    }
  }
);

// GET /api/applications/my - Seeker's own applications
router.get('/my', authenticate, authorize('job_seeker'), async (req, res) => {
  try {
    const { status = 'all' } = req.query;
    const query = { applicant: req.user._id };
    if (status && status !== 'all') query.status = status;

    const applications = await Application.find(query)
      .populate({
        path: 'job',
        select: 'title companyName category budget paymentType status applicationDeadline postedAt',
      })
      .populate('jobPoster', 'name')
      .sort({ submittedAt: -1 })
      .lean();

    // Attach project id if accepted
    const appIds = applications.map((a) => a._id);
    const projects = await Project.find({ application: { $in: appIds } })
      .select('_id application status')
      .lean();
    const projectMap = new Map(projects.map((p) => [String(p.application), p]));

    const enriched = applications.map((a) => ({
      ...a,
      project: projectMap.get(String(a._id)) || null,
    }));

    return res.json({ applications: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/poster - Poster's received applications across all or one job
router.get('/poster', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const { jobId = '', status = 'all' } = req.query;
    const query = { jobPoster: req.user._id };
    if (jobId) query.job = jobId;
    if (status && status !== 'all') query.status = status;

    const applications = await Application.find(query)
      .populate('job', 'title category budget paymentType status freelancersRequired hiredCount')
      .populate('applicant', 'name email createdAt')
      .sort({ submittedAt: -1 })
      .lean();

    const applicantIds = applications.map((a) => a.applicant?._id).filter(Boolean);
    const profiles = await JobSeekerProfile.find({ user: { $in: applicantIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

    const appIds = applications.map((a) => a._id);
    const projects = await Project.find({ application: { $in: appIds } })
      .select('_id application status')
      .lean();
    const projectMap = new Map(projects.map((p) => [String(p.application), p]));

    const enriched = applications.map((a) => ({
      ...a,
      applicantProfile: profileMap.get(String(a.applicant?._id)) || null,
      project: projectMap.get(String(a._id)) || null,
    }));

    return res.json({ applications: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/applications/:id/withdraw - Job seeker withdraws application
router.patch('/:id/withdraw', authenticate, authorize('job_seeker'), async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (String(application.applicant) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (['accepted', 'rejected', 'withdrawn'].includes(application.status)) {
      return res.status(400).json({ message: `Cannot withdraw a ${application.status} application` });
    }

    application.status = 'withdrawn';
    await application.save();

    return res.json({ application, message: 'Application withdrawn' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/applications/:id/status - Job poster updates status / hires freelancer
router.patch('/:id/status', authenticate, authorize('job_poster'), async (req, res) => {
  try {
    const { status, posterNotes, expectedCompletionAt } = req.body;
    const allowed = ['under_review', 'shortlisted', 'accepted', 'rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status' });
    }

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (String(application.jobPoster) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the job poster can update this application' });
    }
    if (application.status === 'withdrawn') {
      return res.status(400).json({ message: 'Applicant withdrew this application' });
    }
    if (application.status === 'accepted') {
      return res.status(400).json({ message: 'Application has already been accepted' });
    }

    application.status = status;
    application.reviewedAt = new Date();
    if (posterNotes !== undefined) {
      application.posterNotes = String(posterNotes).trim();
    }

    let createdProject = null;

    if (status === 'accepted') {
      const now = new Date();
      application.hiredAt = now;

      const defaultDue = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const dueDate = expectedCompletionAt ? new Date(expectedCompletionAt) : defaultDue;

      createdProject = await Project.create({
        job: application.job._id,
        application: application._id,
        client: req.user._id,
        freelancer: application.applicant,
        title: application.job.title,
        description: application.job.description,
        agreedBudget: application.expectedBudget || application.job.budget,
        paymentType: application.job.paymentType,
        estimatedDuration: application.estimatedCompletionTime || application.job.estimatedDuration,
        status: 'not_started',
        hiredAt: now,
        expectedCompletionAt: Number.isNaN(dueDate.getTime()) ? defaultDue : dueDate,
        activityLog: [
          {
            action: 'Project Assigned',
            actorName: req.user.name,
            actorRole: 'job_poster',
            note: `Hired for "${application.job.title}" at $${application.expectedBudget}.`,
            timestamp: now,
          },
        ],
      });

      const updatedJob = await Job.findByIdAndUpdate(
        application.job._id,
        { $inc: { hiredCount: 1 } },
        { new: true }
      );
      if (updatedJob && updatedJob.hiredCount >= updatedJob.freelancersRequired) {
        updatedJob.status = 'filled';
        await updatedJob.save();
      }

      await Promise.all([
        createNotification({
          recipient: application.applicant,
          type: 'application_accepted',
          title: 'Application accepted!',
          message: `Congratulations! Your application for "${application.job.title}" was accepted.`,
          link: `/projects/${createdProject._id}`,
        }),
        createNotification({
          recipient: application.applicant,
          type: 'project_assigned',
          title: 'New project assigned',
          message: `Project "${createdProject.title}" has been created and assigned to you.`,
          link: `/projects/${createdProject._id}`,
        }),
      ]);
    } else if (status === 'shortlisted') {
      await createNotification({
        recipient: application.applicant,
        type: 'application_shortlisted',
        title: 'Application shortlisted',
        message: `You were shortlisted for "${application.job.title}".`,
        link: '/seeker/applications',
      });
    } else if (status === 'rejected') {
      await createNotification({
        recipient: application.applicant,
        type: 'application_rejected',
        title: 'Application update',
        message: `Your application for "${application.job.title}" was not selected this time.`,
        link: '/seeker/applications',
      });
    }

    await application.save();

    return res.json({
      application,
      project: createdProject,
      message:
        status === 'accepted'
          ? 'Applicant hired and project created!'
          : `Application marked as ${status.replace('_', ' ')}`,
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;
