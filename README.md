# FreelanceTech – Technology Freelancing Marketplace

A full-stack technology freelancing marketplace connecting **Job Seekers** (freelance engineers, designers, AI/ML and cloud specialists) with **Job Posters** (companies and clients hiring tech talent), complete with role-based dashboards, advanced database-backed search and filtering, end-to-end application and project workflows, verified 5-dimension client ratings, automatic UTC-to-local timestamps, in-app notifications, and an Admin console.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Lucide React, Axios, React Hook Form, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs, Helmet, Express Rate Limit, Multer
- **Database:** MongoDB & Mongoose (with automatic `mongodb-memory-server` fallback in development if no external MongoDB instance is running)
- **Media Storage:** Cloudinary (with automatic local `/uploads` fallback when Cloudinary credentials are omitted)

## Project Structure

```
├── .env.example
├── README.md
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # Axios client with JWT interceptor
│   │   ├── components/     # Navbar, DashboardLayout, NotificationDropdown, etc.
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # All 20+ marketplace, dashboard, project & admin pages
│   │   └── utils/          # UTC -> local timestamp formatters & constants
│   └── vite.config.js      # Vite + Tailwind + /api & /uploads dev proxy
└── server/                 # Express + Mongoose REST API
    ├── config/             # DB connection (MongoDB + memory fallback) & Cloudinary
    ├── middleware/         # JWT auth, RBAC, sanitization, file upload validation
    ├── models/             # User, Profiles, Job, Application, Project, Review, Notification, SavedJob, Report
    ├── routes/             # REST endpoints for auth, profiles, jobs, applications, projects, reviews, notifications, dashboard, admin
    ├── seed/               # Realistic initial marketplace seed data
    └── server.js           # Express app entrypoint
```

## Getting Started

### 1. Configure Environment Variables

Copy `.env.example` into `server/.env` (optional for local development since safe defaults and in-memory MongoDB fallback are provided):

```bash
cp .env.example server/.env
```

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Run the Application

Start the backend API server (runs on `http://localhost:5000`):

```bash
cd server
npm run dev
```

Start the React frontend dev server (runs on `http://localhost:5173`):

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Accounts (Pre-seeded on Empty Database)

All seeded demo accounts use the password: **`Password123!`**

- **Job Seeker (Freelancer):** `freelancer@freelancetech.dev`
- **Job Poster (Client):** `client@novacloud.io`
- **Administrator:** `admin@freelancetech.dev`

## Key Features Implemented

- **Authentication & RBAC:** Sign Up (role choice), Login, Forgot Password, Reset Password, Change Password, Logout, JWT verification, suspension enforcement, and role-based route protection.
- **Job Marketplace & Filtering:** Full database filtering by title, company, skills, category, budget range, experience level, fixed/hourly payment type, status, posted date, deadline, sorting, and pagination.
- **Applications & Hiring Workflow:** Proposals with supporting document uploads, duplicate application prevention, shortlist/reject/accept actions, and automatic Project creation upon hiring.
- **Project Management:** Strict participant-only access, status transitions (`not_started` → `in_progress` → `submitted_for_review` → `revision_requested` → `completed`), deliverable links, and immutable timestamp activity log.
- **Verified Rating & Feedback System:** Reviews restricted strictly to the hiring client after project completion, 1 review per project, no self-reviews, 5 rating dimensions, and automatic recalculation of freelancer averages.
- **Admin Console:** Platform analytics, user suspension/reinstatement, job oversight, review moderation, and report resolution.
