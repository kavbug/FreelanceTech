const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const JobPosterProfile = require('../models/JobPosterProfile');
const Notification = require('../models/Notification');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function getProfileForUser(user) {
  if (user.role === 'job_seeker') {
    return JobSeekerProfile.findOne({ user: user._id }).lean();
  }
  if (user.role === 'job_poster') {
    return JobPosterProfile.findOne({ user: user._id }).lean();
  }
  return null;
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, companyName, headline } = req.body || {};

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' });
    }
    if (!['job_seeker', 'job_poster'].includes(role)) {
      return res.status(400).json({ message: 'Role must be either job_seeker or job_poster' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      role,
      lastLoginAt: new Date(),
    });

    let profile = null;
    if (role === 'job_seeker') {
      const seeker = new JobSeekerProfile({
        user: user._id,
        headline: headline ? String(headline).trim() : 'Technology Freelancer',
        skills: [],
      });
      seeker.profileCompletion = seeker.computeCompletion();
      await seeker.save();
      profile = seeker.toObject();
    } else {
      const poster = await JobPosterProfile.create({
        user: user._id,
        companyName: companyName ? String(companyName).trim() : `${user.name}'s Company`,
      });
      profile = poster.toObject();
    }

    await Notification.create({
      recipient: user._id,
      type: 'system',
      title: 'Welcome to FreelanceTech!',
      message:
        role === 'job_seeker'
          ? 'Complete your profile and upload your resume to stand out to top tech clients.'
          : 'Your client account is ready. Post your first technology job or browse verified freelancers.',
      link: role === 'job_seeker' ? '/seeker/profile' : '/poster/post-job',
    });

    const token = signToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    return res.status(201).json({
      token,
      user: safeUser,
      profile,
    });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        message: user.suspensionReason
          ? `Account suspended: ${user.suspensionReason}`
          : 'Your account has been suspended.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const profile = await getProfileForUser(user);
    const token = signToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    return res.json({ token, user: safeUser, profile });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const profile = await getProfileForUser(req.user);
    const unreadNotifications = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });
    return res.json({
      user: req.user,
      profile,
      unreadNotifications,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      // Do not reveal user existence, still respond 200
      return res.json({
        message: 'If an account exists for that email, a password reset link has been generated.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const response = {
      message: 'Password reset instructions generated. Use the reset token within 1 hour.',
    };
    if (process.env.NODE_ENV !== 'production') {
      response.devResetToken = rawToken;
    }

    return res.json(response);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Reset token and new password are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({ message: 'Reset token is invalid or has expired' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: 'Password has been reset successfully. You can now log in.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/change-password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const match = await user.comparePassword(currentPassword);
    if (!match) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/settings
router.put('/settings', authenticate, async (req, res) => {
  try {
    const { name, notificationPreferences } = req.body;
    const updates = {};
    if (name && String(name).trim().length >= 2) {
      updates.name = String(name).trim();
    }
    if (notificationPreferences && typeof notificationPreferences === 'object') {
      const current = req.user.notificationPreferences?.toObject
        ? req.user.notificationPreferences.toObject()
        : req.user.notificationPreferences || {};
      const prefKeys = [
        'emailAlerts',
        'jobAlerts',
        'applicationUpdates',
        'projectUpdates',
        'reviewAlerts',
      ];
      const nextPrefs = { ...current };
      for (const key of prefKeys) {
        if (notificationPreferences[key] !== undefined) {
          nextPrefs[key] = Boolean(notificationPreferences[key]);
        }
      }
      updates.notificationPreferences = nextPrefs;
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
    }).select('-password');

    return res.json({ user: updated, message: 'Settings saved' });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, (_req, res) => {
  return res.json({ message: 'Logged out successfully' });
});

module.exports = router;
