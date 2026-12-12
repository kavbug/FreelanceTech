const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let runtimeFallbackSecret = null;
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.warn(
    'WARNING: JWT_SECRET is not set in production. Using an ephemeral runtime secret; configure JWT_SECRET for persistent sessions across restarts.'
  );
  runtimeFallbackSecret = crypto.randomBytes(48).toString('hex');
}

const JWT_SECRET =
  process.env.JWT_SECRET ||
  runtimeFallbackSecret ||
  'freelancetech_dev_secret_change_in_production_2026';

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid authentication token' });
    }
    if (user.isSuspended) {
      return res.status(403).json({
        message: user.suspensionReason
          ? `Account suspended: ${user.suspensionReason}`
          : 'Your account has been suspended. Please contact support.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired or invalid token' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user && !user.isSuspended) {
        req.user = user;
      }
    }
  } catch {
    // ignore invalid optional token
  }
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    }
    next();
  };
}

module.exports = { authenticate, optionalAuth, authorize, JWT_SECRET };
