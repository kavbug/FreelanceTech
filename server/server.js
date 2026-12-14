const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const fs = require('fs');

const { connectDB, disconnectDB, getDBStatus } = require('./config/db');
const { uploadsDir } = require('./config/cloudinary');
const { sanitizeInput } = require('./middleware/sanitize');
const { seedIfEmpty } = require('./seed/seedData');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profiles');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const projectRoutes = require('./routes/projects');
const reviewRoutes = require('./routes/reviews');
const notificationRoutes = require('./routes/notifications');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');

const app = express();

// Trust reverse proxy headers (Render, Railway, Fly.io, Vercel, Nginx)
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => {
    try {
      return new URL(s).origin;
    } catch {
      return s.replace(/\/+$/, '');
    }
  });

// Security & CSP configured for Google Fonts, Cloudinary, and hosted SPAs
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https:'],
        connectSrc: ["'self'", 'https:', 'http://localhost:*', 'ws://localhost:*'],
      },
    },
  })
);

app.use((req, res, next) => {
  const hostOrigin = req.headers.host ? `${req.protocol}://${req.headers.host}` : null;
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        (hostOrigin && origin === hostOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })(req, res, next);
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(sanitizeInput);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate limiting for authentication & sensitive endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api', writeLimiter);

// Serve uploaded files (local fallback when Cloudinary is not configured)
app.use('/uploads', express.static(path.resolve(uploadsDir)));

// Healthcheck
app.get('/api/health', (_req, res) => {
  const db = getDBStatus();
  res.status(db.connected ? 200 : 503).json({
    status: db.connected ? 'ok' : 'degraded',
    service: 'FreelanceTech API',
    environment: process.env.NODE_ENV || 'development',
    database: {
      connected: db.connected,
      name: db.name,
      mode: db.mode,
    },
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Serve compiled React SPA in production / single-origin hosting
const clientDistDir = path.resolve(__dirname, '../client/dist');
const clientIndexHtml = path.join(clientDistDir, 'index.html');

if (fs.existsSync(clientIndexHtml)) {
  app.use(
    '/assets',
    express.static(path.join(clientDistDir, 'assets'), {
      maxAge: '1y',
      immutable: true,
    })
  );
  app.use(
    express.static(clientDistDir, {
      index: false,
      maxAge: '1h',
    })
  );

  // SPA history fallback for all non-API GET routes
  app.get(/^(?!\/(api|uploads)\b).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(clientIndexHtml);
  });
}

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier' });
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({ message: messages[0] || err.message });
  }
  return res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST;
let httpServer = null;

async function startServer() {
  await connectDB();
  const seedResult = await seedIfEmpty();
  console.log(seedResult.message);

  const onListen = () => {
    console.log(`FreelanceTech server running on http://${HOST || 'localhost'}:${PORT}`);
  };
  httpServer = HOST ? app.listen(PORT, HOST, onListen) : app.listen(PORT, onListen);
  return httpServer;
}

async function shutdown(signal) {
  console.log(`${signal} received. Closing HTTP server and MongoDB connection...`);
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

if (require.main === module) {
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  startServer().catch((err) => {
    console.error('Failed to start server:', err.message || err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
