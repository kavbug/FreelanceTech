# FreelanceTech — Kinetic Technology Talent Studio

A full-stack technology freelancing marketplace connecting **Job Seekers** (freelance engineers, designers, AI/ML and cloud specialists) with **Job Posters** (companies and clients hiring tech talent), complete with a kinetic Prism UI (Daylight & Midnight Prism themes), `⌘K` Command Studio, role-based dashboards, advanced database-backed search and filtering, end-to-end application and project workflows, verified 5-dimension client ratings, automatic UTC-to-local timestamps, in-app notifications, and an Admin console.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, React Router (lazy route splitting), Lucide React, Axios, React Hook Form, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs, Helmet, Express Rate Limit, Multer
- **Database:** MongoDB & Mongoose (with automatic `mongodb-memory-server` fallback when no external MongoDB URI is provided)
- **Media Storage:** Cloudinary (with automatic local `/uploads` fallback when Cloudinary credentials are omitted)

## Project Structure

```
├── .env.example            # Shared env template
├── Dockerfile              # Multi-stage production container (API + compiled SPA)
├── render.yaml             # Render Blueprint (one-click deploy)
├── railway.json            # Railway deployment config
├── package.json            # Root build & start scripts
├── client/                 # React + Vite frontend
│   ├── public/             # Favicon & Netlify/Cloudflare _redirects
│   ├── vercel.json         # Vercel SPA rewrite rules
│   └── src/                # Pages, MotionPrimitives, CommandPalette, ThemeContext
└── server/                 # Express + Mongoose REST API + production static SPA server
    ├── config/             # DB connection (MongoDB + memory fallback) & Cloudinary
    ├── middleware/         # JWT auth, RBAC, sanitization, file upload validation
    ├── models/             # Mongoose schemas
    ├── routes/             # REST endpoints
    └── server.js           # Express entrypoint (serves /api, /uploads, and client/dist)
```

## Local Development

```bash
# 1. Install dependencies
npm run install:all

# 2. Start backend API (http://localhost:5000)
npm run dev:server

# 3. Start frontend Vite dev server (http://localhost:5173)
npm run dev:client
```

## Production Hosting (Single-Service — Recommended)

Express (`server/server.js`) automatically serves the compiled `client/dist` bundle with SPA history fallback and `0.0.0.0` binding, so the entire full-stack app deploys as **one web service**:

```bash
npm run build   # Installs production server deps + builds client/dist
npm start       # Starts Express API + SPA on http://0.0.0.0:$PORT
```

### Supported Platforms Out of the Box
- **Render:** Connect repo -> Render reads `render.yaml` (`npm run build` / `npm start`, health check `/api/health`).
- **Railway:** Connect repo -> Railway reads `railway.json` automatically.
- **Docker / Fly.io / Cloud Run / VPS:**
  ```bash
  docker build -t freelancetech .
  docker run -p 5000:5000 -e JWT_SECRET=your_secret -e MONGO_URI=your_atlas_uri freelancetech
  ```
- **Split Hosting (Vercel / Netlify Frontend + Express Backend):**
  - Deploy `client/` to Vercel (`client/vercel.json` handles SPA rewrites) or Netlify (`client/public/_redirects` handles SPA rewrites) with `VITE_API_URL=https://your-api-domain.com/api`.
  - Deploy `server/` with `CLIENT_URL=https://your-frontend-domain.com`.

### Production Environment Variables
- `PORT` (default `5000`)
- `NODE_ENV=production`
- `MONGO_URI` (MongoDB Atlas connection string — if omitted, falls back to in-memory MongoDB for instant previews)
- `JWT_SECRET` (strong random 32+ character string)
- `CLIENT_URL` (comma-separated allowed origins when split-hosted; same-origin works automatically)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional persistent cloud uploads)

## Demo Accounts (Pre-seeded on Empty Database)

All seeded demo accounts use the password: **`Password123!`**

- **Job Seeker (Freelancer):** `freelancer@freelancetech.dev`
- **Job Poster (Client):** `client@novacloud.io`
- **Administrator:** `admin@freelancetech.dev`
