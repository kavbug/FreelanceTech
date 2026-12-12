const User = require('../models/User');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const JobPosterProfile = require('../models/JobPosterProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Project = require('../models/Project');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const SavedJob = require('../models/SavedJob');
const { recalculateFreelancerRatings } = require('../utils/ratings');

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return { seeded: false, message: 'Database already populated' };
  }

  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000);
  const daysAgo = (d) => new Date(now - d * 24 * 3600 * 1000);
  const daysFromNow = (d) => new Date(now + d * 24 * 3600 * 1000);

  // 1. Admin User
  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@freelancetech.dev',
    password: 'Password123!',
    role: 'admin',
    lastLoginAt: hoursAgo(2),
  });

  // 2. Job Posters (Clients / Companies)
  const poster1 = await User.create({
    name: 'Marcus Chen',
    email: 'client@novacloud.io',
    password: 'Password123!',
    role: 'job_poster',
    lastLoginAt: hoursAgo(1),
  });

  const poster2 = await User.create({
    name: 'Sophia Patel',
    email: 'hiring@aetherlabs.ai',
    password: 'Password123!',
    role: 'job_poster',
    lastLoginAt: hoursAgo(5),
  });

  const poster3 = await User.create({
    name: 'Daniel Brooks',
    email: 'cto@finpulse.co',
    password: 'Password123!',
    role: 'job_poster',
    lastLoginAt: daysAgo(1),
  });

  const [posterProfile1, posterProfile2, posterProfile3] = await JobPosterProfile.create([
    {
      user: poster1._id,
      companyName: 'NovaCloud Systems',
      industry: 'Cloud Infrastructure & SaaS',
      companySize: '51-200',
      website: 'https://novacloud.example.com',
      location: 'San Francisco, CA',
      bio: 'Building developer-first observability and distributed cloud deployment tooling.',
      verified: true,
    },
    {
      user: poster2._id,
      companyName: 'AetherLabs AI',
      industry: 'Artificial Intelligence',
      companySize: '11-50',
      website: 'https://aetherlabs.example.com',
      location: 'New York, NY',
      bio: 'Applied LLM workflow orchestration and enterprise retrieval systems.',
      verified: true,
    },
    {
      user: poster3._id,
      companyName: 'FinPulse Technologies',
      industry: 'FinTech',
      companySize: '201-500',
      website: 'https://finpulse.example.com',
      location: 'Austin, TX',
      bio: 'Real-time treasury analytics and compliant payment rails for modern startups.',
      verified: true,
    },
  ]);

  // 3. Job Seekers (Freelancers)
  const seeker1 = await User.create({
    name: 'Arjun Mehta',
    email: 'freelancer@freelancetech.dev',
    password: 'Password123!',
    role: 'job_seeker',
    lastLoginAt: hoursAgo(0.5),
  });

  const seeker2 = await User.create({
    name: 'Maya Lin',
    email: 'maya.lin@freelancetech.dev',
    password: 'Password123!',
    role: 'job_seeker',
    lastLoginAt: hoursAgo(3),
  });

  const seeker3 = await User.create({
    name: 'Liam OConnor',
    email: 'liam.oconnor@freelancetech.dev',
    password: 'Password123!',
    role: 'job_seeker',
    lastLoginAt: daysAgo(1),
  });

  const seeker4 = await User.create({
    name: 'Priya Nair',
    email: 'priya.nair@freelancetech.dev',
    password: 'Password123!',
    role: 'job_seeker',
    lastLoginAt: hoursAgo(8),
  });

  const seekerProfiles = [
    {
      user: seeker1._id,
      headline: 'Senior Full-Stack Engineer (React, Node.js, TypeScript, AWS)',
      bio: 'Full-stack product engineer with 7+ years designing high-throughput SaaS dashboards, REST/GraphQL APIs, and scalable MongoDB/PostgreSQL architectures.',
      location: 'Bengaluru, India (Remote)',
      showEmail: true,
      skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Tailwind CSS', 'AWS', 'Docker'],
      experienceLevel: 'senior',
      yearsOfExperience: 7,
      hourlyRate: 85,
      availability: 'available',
      githubUrl: 'https://github.com/arjunmehta-dev',
      linkedinUrl: 'https://linkedin.com/in/arjunmehta-dev',
      portfolioUrl: 'https://arjunmehta.dev',
      education: [
        {
          institution: 'National Institute of Technology',
          degree: 'B.Tech in Computer Science',
          fieldOfStudy: 'Distributed Systems',
          startYear: '2015',
          endYear: '2019',
        },
      ],
      experience: [
        {
          title: 'Staff Frontend & Platform Consultant',
          company: 'ScaleGrid Technologies',
          location: 'Remote',
          startDate: '2022',
          endDate: 'Present',
          current: true,
          description: 'Architected multi-tenant analytics workspaces serving 120k monthly active engineers.',
        },
      ],
      portfolioProjects: [
        {
          title: 'CloudPulse Telemetry UI',
          description: 'Real-time metrics explorer built with React 19, WebSockets, and Recharts.',
          techStack: ['React', 'Node.js', 'WebSockets', 'Tailwind CSS'],
          liveUrl: 'https://cloudpulse.example.com',
          repoUrl: 'https://github.com/arjunmehta-dev/cloudpulse',
        },
      ],
      completedProjectsCount: 2,
    },
    {
      user: seeker2._id,
      headline: 'Staff UI/UX Designer & Design Systems Engineer',
      bio: 'Product designer and frontend developer crafting clean, accessible SaaS interfaces, Figma component libraries, and production React code.',
      location: 'Seattle, WA',
      showEmail: false,
      skills: ['UI/UX Design', 'Figma', 'React', 'Tailwind CSS', 'Design Systems', 'Accessibility'],
      experienceLevel: 'expert',
      yearsOfExperience: 8,
      hourlyRate: 95,
      availability: 'available',
      githubUrl: 'https://github.com/mayalin-ux',
      linkedinUrl: 'https://linkedin.com/in/mayalin-ux',
      portfolioUrl: 'https://mayalin.design',
      education: [
        {
          institution: 'University of Washington',
          degree: 'B.Des in Interaction Design',
          fieldOfStudy: 'Human-Computer Interaction',
          startYear: '2014',
          endYear: '2018',
        },
      ],
      experience: [
        {
          title: 'Lead Product Designer',
          company: 'CraftFlow',
          location: 'Seattle, WA',
          startDate: '2020',
          endDate: '2025',
          current: false,
          description: 'Owned end-to-end design system and customer onboarding redesign.',
        },
      ],
      portfolioProjects: [
        {
          title: 'Lumina Design Tokens',
          description: 'Accessible light-mode component kit for enterprise analytics apps.',
          techStack: ['Figma', 'React', 'Tailwind CSS'],
          liveUrl: 'https://lumina.example.com',
          repoUrl: '',
        },
      ],
      completedProjectsCount: 1,
    },
    {
      user: seeker3._id,
      headline: 'DevOps & Kubernetes Cloud Architect (AWS / Terraform)',
      bio: 'Helping high-growth startups automate CI/CD pipelines, SOC2-ready infrastructure-as-code, and zero-downtime Kubernetes clusters.',
      location: 'Dublin, Ireland',
      showEmail: true,
      skills: ['Kubernetes', 'AWS', 'Terraform', 'Docker', 'CI/CD', 'Python', 'Linux'],
      experienceLevel: 'senior',
      yearsOfExperience: 6,
      hourlyRate: 105,
      availability: 'busy',
      githubUrl: 'https://github.com/liam-devops',
      linkedinUrl: 'https://linkedin.com/in/liam-devops',
      portfolioUrl: '',
      completedProjectsCount: 1,
    },
    {
      user: seeker4._id,
      headline: 'Applied AI/ML & Python Backend Specialist',
      bio: 'Specializing in RAG pipelines, FastAPI microservices, vector search, and production evaluation harnesses for LLM applications.',
      location: 'Toronto, Canada',
      showEmail: false,
      skills: ['Python', 'PyTorch', 'FastAPI', 'LangChain', 'PostgreSQL', 'OpenAI API', 'React'],
      experienceLevel: 'intermediate',
      yearsOfExperience: 4,
      hourlyRate: 78,
      availability: 'available',
      githubUrl: 'https://github.com/priyanair-ml',
      linkedinUrl: 'https://linkedin.com/in/priyanair-ml',
      portfolioUrl: 'https://priyanair.ai',
      completedProjectsCount: 0,
    },
  ];

  for (const data of seekerProfiles) {
    const doc = new JobSeekerProfile(data);
    doc.profileCompletion = doc.computeCompletion();
    await doc.save();
  }

  // 4. Jobs
  const jobs = await Job.create([
    {
      postedBy: poster1._id,
      posterProfile: posterProfile1._id,
      companyName: 'NovaCloud Systems',
      title: 'Senior React & Node.js Engineer for Cloud Telemetry Dashboard',
      description:
        'We are building our next-generation observability workspace and need an experienced full-stack engineer to architect reusable analytics widgets, REST API endpoints, and role-based access controls. Must write clean, well-tested TypeScript/JavaScript code.',
      category: 'Full-Stack Development',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS', 'REST API'],
      experienceLevel: 'senior',
      budget: 6500,
      paymentType: 'fixed',
      estimatedDuration: '6 weeks',
      freelancersRequired: 2,
      applicationDeadline: daysFromNow(18),
      status: 'open',
      applicantsCount: 2,
      postedAt: hoursAgo(3),
    },
    {
      postedBy: poster2._id,
      posterProfile: posterProfile2._id,
      companyName: 'AetherLabs AI',
      title: 'AI Workflow Engineer – Enterprise RAG & Evaluation Pipeline',
      description:
        'Looking for an AI systems engineer to design a document ingestion and semantic retrieval pipeline using Python, FastAPI, and vector embeddings, complete with automated hallucination scoring and latency monitoring.',
      category: 'AI & Machine Learning',
      requiredSkills: ['Python', 'FastAPI', 'LangChain', 'PostgreSQL', 'Docker'],
      experienceLevel: 'senior',
      budget: 90,
      paymentType: 'hourly',
      estimatedDuration: '2-3 months',
      freelancersRequired: 1,
      applicationDeadline: daysFromNow(22),
      status: 'open',
      applicantsCount: 1,
      postedAt: hoursAgo(14),
    },
    {
      postedBy: poster3._id,
      posterProfile: posterProfile3._id,
      companyName: 'FinPulse Technologies',
      title: 'SaaS Product Designer & Frontend Prototyping Specialist',
      description:
        'Redesign our multi-currency treasury dashboard with a crisp light-mode design system. Deliverables include Figma prototypes, responsive React components in Tailwind CSS, and WCAG AA accessibility compliance.',
      category: 'UI/UX & Product Design',
      requiredSkills: ['Figma', 'UI/UX Design', 'React', 'Tailwind CSS', 'Design Systems'],
      experienceLevel: 'expert',
      budget: 4800,
      paymentType: 'fixed',
      estimatedDuration: '4 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysFromNow(12),
      status: 'open',
      applicantsCount: 1,
      postedAt: daysAgo(2),
    },
    {
      postedBy: poster1._id,
      posterProfile: posterProfile1._id,
      companyName: 'NovaCloud Systems',
      title: 'DevOps Engineer – EKS Multi-Region Terraform Automation',
      description:
        'Audit and refactor our AWS EKS Terraform modules for multi-region failover, automated GitHub Actions deployments, and Prometheus alerting.',
      category: 'DevOps & Cloud',
      requiredSkills: ['AWS', 'Terraform', 'Kubernetes', 'Docker', 'CI/CD'],
      experienceLevel: 'senior',
      budget: 110,
      paymentType: 'hourly',
      estimatedDuration: '1-2 months',
      freelancersRequired: 1,
      applicationDeadline: daysFromNow(25),
      status: 'open',
      applicantsCount: 0,
      postedAt: daysAgo(3),
    },
    {
      postedBy: poster3._id,
      posterProfile: posterProfile3._id,
      companyName: 'FinPulse Technologies',
      title: 'Mobile Wallet React Native Developer (iOS & Android)',
      description:
        'Build biometric login, transaction history filtering, and instant push notification screens in React Native for our business expense companion app.',
      category: 'Mobile Development',
      requiredSkills: ['React Native', 'TypeScript', 'REST API', 'Jest'],
      experienceLevel: 'intermediate',
      budget: 5200,
      paymentType: 'fixed',
      estimatedDuration: '5 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysFromNow(15),
      status: 'open',
      applicantsCount: 0,
      postedAt: daysAgo(4),
    },
    {
      postedBy: poster2._id,
      posterProfile: posterProfile2._id,
      companyName: 'AetherLabs AI',
      title: 'Frontend Engineer – Interactive Prompt Studio in React',
      description:
        'Build an intuitive prompt versioning and side-by-side comparison workbench using React, Vite, and Recharts.',
      category: 'Frontend Engineering',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'Recharts'],
      experienceLevel: 'intermediate',
      budget: 3400,
      paymentType: 'fixed',
      estimatedDuration: '3 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysFromNow(10),
      status: 'open',
      applicantsCount: 0,
      postedAt: daysAgo(5),
    },
    // Closed/filled historical jobs backing completed projects
    {
      postedBy: poster1._id,
      posterProfile: posterProfile1._id,
      companyName: 'NovaCloud Systems',
      title: 'Customer Billing Portal & Stripe Webhook Service',
      description:
        'Implemented self-serve subscription management, invoice PDF exports, and idempotent Stripe webhook handlers.',
      category: 'Full-Stack Development',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'Stripe'],
      experienceLevel: 'senior',
      budget: 4200,
      paymentType: 'fixed',
      estimatedDuration: '4 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysAgo(20),
      status: 'filled',
      applicantsCount: 1,
      hiredCount: 1,
      postedAt: daysAgo(48),
    },
    {
      postedBy: poster2._id,
      posterProfile: posterProfile2._id,
      companyName: 'AetherLabs AI',
      title: 'API Rate Limiter & Auth Gateway Microservice',
      description:
        'Built JWT authentication, per-tenant API key scoping, and Redis-backed sliding window rate limiting.',
      category: 'Backend & APIs',
      requiredSkills: ['Node.js', 'Express', 'JWT', 'MongoDB'],
      experienceLevel: 'senior',
      budget: 3800,
      paymentType: 'fixed',
      estimatedDuration: '3 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysAgo(5),
      status: 'filled',
      applicantsCount: 1,
      hiredCount: 1,
      postedAt: daysAgo(35),
    },
  ]);

  const [jobOpen1, jobOpen2, jobOpen3, , , , jobHist1, jobHist2] = jobs;

  // 5. Applications (pending/shortlisted + accepted historical)
  const apps = await Application.create([
    {
      job: jobOpen1._id,
      applicant: seeker1._id,
      jobPoster: poster1._id,
      proposal:
        'I recently shipped a real-time cloud observability console using React, Tailwind CSS, and Node.js. I can deliver modular dashboard charts, filterable logs, and comprehensive unit tests within 6 weeks.',
      expectedBudget: 6200,
      estimatedCompletionTime: '5 weeks',
      status: 'shortlisted',
      submittedAt: hoursAgo(2),
      reviewedAt: hoursAgo(1),
    },
    {
      job: jobOpen1._id,
      applicant: seeker2._id,
      jobPoster: poster1._id,
      proposal:
        'I can pair UI architecture with clean React implementation to ensure the telemetry workspace feels crisp, accessible, and fast across desktop and tablet viewports.',
      expectedBudget: 6500,
      estimatedCompletionTime: '6 weeks',
      status: 'pending',
      submittedAt: hoursAgo(1.5),
    },
    {
      job: jobOpen2._id,
      applicant: seeker4._id,
      jobPoster: poster2._id,
      proposal:
        'I have built 4 production RAG systems with FastAPI, hybrid BM25 + dense vector retrieval, and automated evaluation suites. Ready to start immediately.',
      expectedBudget: 85,
      estimatedCompletionTime: '8 weeks',
      status: 'under_review',
      submittedAt: hoursAgo(10),
      reviewedAt: hoursAgo(6),
    },
    {
      job: jobOpen3._id,
      applicant: seeker2._id,
      jobPoster: poster3._id,
      proposal:
        'I specialize in SaaS financial dashboards and accessible design systems. I will deliver Figma component tokens alongside production-ready React + Tailwind views.',
      expectedBudget: 4800,
      estimatedCompletionTime: '4 weeks',
      status: 'pending',
      submittedAt: daysAgo(1),
    },
    // Historical accepted applications
    {
      job: jobHist1._id,
      applicant: seeker1._id,
      jobPoster: poster1._id,
      proposal:
        'Experienced with Stripe Checkout, Billing Portal, and webhook verification in Express/MongoDB.',
      expectedBudget: 4200,
      estimatedCompletionTime: '4 weeks',
      status: 'accepted',
      submittedAt: daysAgo(45),
      reviewedAt: daysAgo(44),
      hiredAt: daysAgo(44),
    },
    {
      job: jobHist2._id,
      applicant: seeker1._id,
      jobPoster: poster2._id,
      proposal:
        'I can deliver a hardened Express JWT + rate-limiter microservice with thorough security checks.',
      expectedBudget: 3800,
      estimatedCompletionTime: '3 weeks',
      status: 'accepted',
      submittedAt: daysAgo(32),
      reviewedAt: daysAgo(30),
      hiredAt: daysAgo(30),
    },
  ]);

  const appHist1 = apps[4];
  const appHist2 = apps[5];

  // 6. Projects (1 completed by seeker1 for poster1, 1 in_progress for seeker1 & poster2)
  const [projectCompleted, projectActive] = await Project.create([
    {
      job: jobHist1._id,
      application: appHist1._id,
      client: poster1._id,
      freelancer: seeker1._id,
      title: 'Customer Billing Portal & Stripe Webhook Service',
      description: jobHist1.description,
      agreedBudget: 4200,
      paymentType: 'fixed',
      estimatedDuration: '4 weeks',
      status: 'completed',
      hiredAt: daysAgo(44),
      startedAt: daysAgo(43),
      expectedCompletionAt: daysAgo(16),
      actualCompletionAt: daysAgo(18),
      submissionNote: 'All webhook handlers, retry queues, and billing portal pages deployed and verified.',
      deliverableUrl: 'https://github.com/arjunmehta-dev/billing-portal-demo',
      activityLog: [
        {
          action: 'Project Assigned',
          actorName: poster1.name,
          actorRole: 'job_poster',
          note: 'Hired Arjun Mehta at $4,200.',
          timestamp: daysAgo(44),
        },
        {
          action: 'Work Started',
          actorName: seeker1.name,
          actorRole: 'job_seeker',
          note: 'Initialized repository and Stripe sandbox integration.',
          timestamp: daysAgo(43),
        },
        {
          action: 'Submitted for Review',
          actorName: seeker1.name,
          actorRole: 'job_seeker',
          note: 'Submitted complete billing portal and test suite.',
          timestamp: daysAgo(19),
        },
        {
          action: 'Project Completed',
          actorName: poster1.name,
          actorRole: 'job_poster',
          note: 'Approved ahead of deadline. Great engineering quality.',
          timestamp: daysAgo(18),
        },
      ],
    },
    {
      job: jobHist2._id,
      application: appHist2._id,
      client: poster2._id,
      freelancer: seeker1._id,
      title: 'API Rate Limiter & Auth Gateway Microservice',
      description: jobHist2.description,
      agreedBudget: 3800,
      paymentType: 'fixed',
      estimatedDuration: '3 weeks',
      status: 'in_progress',
      hiredAt: daysAgo(30),
      startedAt: daysAgo(28),
      expectedCompletionAt: daysFromNow(7),
      activityLog: [
        {
          action: 'Project Assigned',
          actorName: poster2.name,
          actorRole: 'job_poster',
          note: 'Hired Arjun Mehta at $3,800.',
          timestamp: daysAgo(30),
        },
        {
          action: 'Work Started',
          actorName: seeker1.name,
          actorRole: 'job_seeker',
          note: 'Implementing sliding-window limiter and JWT rotation.',
          timestamp: daysAgo(28),
        },
      ],
    },
  ]);

  // 7. Verified Review on Completed Project + Recalculate Ratings
  await Review.create({
    project: projectCompleted._id,
    job: jobHist1._id,
    reviewer: poster1._id,
    reviewee: seeker1._id,
    overallRating: 5,
    technicalSkillsRating: 5,
    communicationRating: 5,
    workQualityRating: 5,
    timelinessRating: 5,
    writtenFeedback:
      'Arjun delivered the entire billing portal two days ahead of schedule. Clean architecture, proactive communication, and zero regressions in production.',
    submittedAt: daysAgo(17),
  });

  await recalculateFreelancerRatings(seeker1._id);

  // Also seed realistic verified reviews for Maya and Liam via synthetic completed projects?
  // Better: create real completed projects for Maya & Liam so every single review obeys 100% of verified rules!
  const [mayaJob, liamJob] = await Job.create([
    {
      postedBy: poster3._id,
      posterProfile: posterProfile3._id,
      companyName: 'FinPulse Technologies',
      title: 'Design System Audit & Accessibility Upgrade',
      description: 'Audited FinPulse UI tokens and standardized focus/contrast states.',
      category: 'UI/UX & Product Design',
      requiredSkills: ['Figma', 'Design Systems', 'Accessibility'],
      experienceLevel: 'expert',
      budget: 2900,
      paymentType: 'fixed',
      estimatedDuration: '2 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysAgo(12),
      status: 'filled',
      applicantsCount: 1,
      hiredCount: 1,
      postedAt: daysAgo(38),
    },
    {
      postedBy: poster1._id,
      posterProfile: posterProfile1._id,
      companyName: 'NovaCloud Systems',
      title: 'Zero-Downtime Kubernetes Ingress Migration',
      description: 'Migrated production ingress controllers with automated Canary checks.',
      category: 'DevOps & Cloud',
      requiredSkills: ['Kubernetes', 'AWS', 'Terraform'],
      experienceLevel: 'senior',
      budget: 4500,
      paymentType: 'fixed',
      estimatedDuration: '3 weeks',
      freelancersRequired: 1,
      applicationDeadline: daysAgo(15),
      status: 'filled',
      applicantsCount: 1,
      hiredCount: 1,
      postedAt: daysAgo(40),
    },
  ]);

  const [mayaApp, liamApp] = await Application.create([
    {
      job: mayaJob._id,
      applicant: seeker2._id,
      jobPoster: poster3._id,
      proposal: 'Full WCAG AA audit and Figma token library.',
      expectedBudget: 2900,
      estimatedCompletionTime: '2 weeks',
      status: 'accepted',
      submittedAt: daysAgo(37),
      reviewedAt: daysAgo(36),
      hiredAt: daysAgo(36),
    },
    {
      job: liamJob._id,
      applicant: seeker3._id,
      jobPoster: poster1._id,
      proposal: 'Canary ingress migration with Terraform state validation.',
      expectedBudget: 4500,
      estimatedCompletionTime: '3 weeks',
      status: 'accepted',
      submittedAt: daysAgo(39),
      reviewedAt: daysAgo(38),
      hiredAt: daysAgo(38),
    },
  ]);

  const [mayaProject, liamProject] = await Project.create([
    {
      job: mayaJob._id,
      application: mayaApp._id,
      client: poster3._id,
      freelancer: seeker2._id,
      title: mayaJob.title,
      description: mayaJob.description,
      agreedBudget: 2900,
      paymentType: 'fixed',
      estimatedDuration: '2 weeks',
      status: 'completed',
      hiredAt: daysAgo(36),
      startedAt: daysAgo(35),
      expectedCompletionAt: daysAgo(21),
      actualCompletionAt: daysAgo(21),
    },
    {
      job: liamJob._id,
      application: liamApp._id,
      client: poster1._id,
      freelancer: seeker3._id,
      title: liamJob.title,
      description: liamJob.description,
      agreedBudget: 4500,
      paymentType: 'fixed',
      estimatedDuration: '3 weeks',
      status: 'completed',
      hiredAt: daysAgo(38),
      startedAt: daysAgo(37),
      expectedCompletionAt: daysAgo(17),
      actualCompletionAt: daysAgo(16),
    },
  ]);

  await Review.create([
    {
      project: mayaProject._id,
      job: mayaJob._id,
      reviewer: poster3._id,
      reviewee: seeker2._id,
      overallRating: 5,
      technicalSkillsRating: 5,
      communicationRating: 5,
      workQualityRating: 5,
      timelinessRating: 5,
      writtenFeedback:
        'Maya elevated our entire product aesthetic. Her Figma documentation made frontend handoff effortless.',
      submittedAt: daysAgo(20),
    },
    {
      project: liamProject._id,
      job: liamJob._id,
      reviewer: poster1._id,
      reviewee: seeker3._id,
      overallRating: 5,
      technicalSkillsRating: 5,
      communicationRating: 4,
      workQualityRating: 5,
      timelinessRating: 5,
      writtenFeedback:
        'Seamless Kubernetes migration with zero customer downtime. Very thorough runbooks.',
      submittedAt: daysAgo(15),
    },
  ]);

  await Promise.all([
    recalculateFreelancerRatings(seeker2._id),
    recalculateFreelancerRatings(seeker3._id),
  ]);

  // 8. Saved Jobs & Notifications
  await SavedJob.create({ user: seeker1._id, job: jobOpen3._id });

  await Notification.create([
    {
      recipient: seeker1._id,
      type: 'application_shortlisted',
      title: 'You were shortlisted!',
      message: 'NovaCloud Systems shortlisted your proposal for Senior React & Node.js Engineer.',
      link: '/seeker/applications',
      createdAt: hoursAgo(1),
    },
    {
      recipient: seeker1._id,
      type: 'review_submitted',
      title: 'New 5.0★ verified review',
      message: 'Marcus Chen left glowing feedback on Customer Billing Portal & Stripe Webhook Service.',
      link: '/seeker/reviews',
      isRead: true,
      readAt: daysAgo(16),
      createdAt: daysAgo(17),
    },
    {
      recipient: poster1._id,
      type: 'application_submitted',
      title: 'New applicant for Senior React & Node.js Engineer',
      message: 'Maya Lin submitted a proposal for your open listing.',
      link: `/poster/applications?jobId=${jobOpen1._id}`,
      createdAt: hoursAgo(1.5),
    },
    {
      recipient: poster1._id,
      type: 'project_completed',
      title: 'Project completed',
      message: 'Customer Billing Portal & Stripe Webhook Service is marked as completed.',
      link: `/projects/${projectCompleted._id}`,
      isRead: true,
      readAt: daysAgo(17),
      createdAt: daysAgo(18),
    },
    {
      recipient: admin._id,
      type: 'system',
      title: 'Platform seeded and ready',
      message: 'FreelanceTech sample marketplace data initialized successfully.',
      link: '/admin',
    },
  ]);

  return { seeded: true, message: 'Sample marketplace data seeded' };
}

module.exports = { seedIfEmpty };
