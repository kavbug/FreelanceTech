require('dotenv').config();
const assert = require('assert');
const http = require('http');
const { app } = require('../server');
const { connectDB, disconnectDB } = require('../config/db');
const { seedIfEmpty } = require('../seed/seedData');

async function request(baseUrl, method, path, { token, body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function run() {
  console.log('1. Connecting to DB and seeding sample data...');
  await connectDB();
  await seedIfEmpty();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`Test API listening on ${baseUrl}`);

  try {
    // 1. Healthcheck
    const health = await request(baseUrl, 'GET', '/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');

    // 2. Register new Job Poster and Job Seeker
    const posterReg = await request(baseUrl, 'POST', '/auth/register', {
      body: {
        name: 'Test Client',
        email: 'e2e.poster@test.dev',
        password: 'Password123!',
        role: 'job_poster',
        companyName: 'E2E Tech Corp',
      },
    });
    assert.strictEqual(posterReg.status, 201, JSON.stringify(posterReg.data));
    const posterToken = posterReg.data.token;

    const seekerReg = await request(baseUrl, 'POST', '/auth/register', {
      body: {
        name: 'Test Freelancer',
        email: 'e2e.seeker@test.dev',
        password: 'Password123!',
        role: 'job_seeker',
        headline: 'Full-Stack TypeScript Engineer',
      },
    });
    assert.strictEqual(seekerReg.status, 201, JSON.stringify(seekerReg.data));
    const seekerToken = seekerReg.data.token;
    const seekerId = seekerReg.data.user._id;

    // 3. Forgot & Reset Password flow
    const forgot = await request(baseUrl, 'POST', '/auth/forgot-password', {
      body: { email: 'e2e.seeker@test.dev' },
    });
    assert.strictEqual(forgot.status, 200);
    assert(forgot.data.devResetToken, 'Expected devResetToken');

    const reset = await request(baseUrl, 'POST', '/auth/reset-password', {
      body: {
        token: forgot.data.devResetToken,
        newPassword: 'NewPassword123!',
      },
    });
    assert.strictEqual(reset.status, 200);

    const seekerLogin = await request(baseUrl, 'POST', '/auth/login', {
      body: {
        email: 'e2e.seeker@test.dev',
        password: 'NewPassword123!',
      },
    });
    assert.strictEqual(seekerLogin.status, 200);

    // 4. Role-Based Access Control checks
    const forbiddenPost = await request(baseUrl, 'POST', '/jobs', {
      token: seekerToken,
      body: { title: 'Should Fail' },
    });
    assert.strictEqual(forbiddenPost.status, 403);

    const forbiddenAdmin = await request(baseUrl, 'GET', '/admin/stats', {
      token: posterToken,
    });
    assert.strictEqual(forbiddenAdmin.status, 403);

    // 5. Poster posts a job
    const jobRes = await request(baseUrl, 'POST', '/jobs', {
      token: posterToken,
      body: {
        title: 'E2E Verification Microservice',
        description: 'Build and verify an end-to-end REST microservice with Mongoose and Express.',
        category: 'Backend & APIs',
        requiredSkills: ['Node.js', 'MongoDB', 'Express'],
        experienceLevel: 'senior',
        budget: 5000,
        paymentType: 'fixed',
        estimatedDuration: '3 weeks',
        freelancersRequired: 1,
        applicationDeadline: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
        visibility: 'public',
      },
    });
    assert.strictEqual(jobRes.status, 201);
    const jobId = jobRes.data.job._id;

    // 6. Filter jobs by skills & category
    const searchJobs = await request(
      baseUrl,
      'GET',
      '/jobs?search=Microservice&category=Backend%20%26%20APIs&minBudget=4000'
    );
    assert.strictEqual(searchJobs.status, 200);
    assert(searchJobs.data.jobs.some((j) => j._id === jobId), 'Created job should appear in filtered search');

    // 7. Seeker saves job & applies (and duplicate prevented)
    const saveRes = await request(baseUrl, 'POST', `/jobs/${jobId}/save`, { token: seekerToken });
    assert.strictEqual(saveRes.status, 200);
    assert.strictEqual(saveRes.data.saved, true);

    const applyRes = await request(baseUrl, 'POST', '/applications', {
      token: seekerToken,
      body: {
        jobId,
        proposal: 'I have deep Node.js and Mongoose experience and can ship this cleanly.',
        expectedBudget: 4900,
        estimatedCompletionTime: '3 weeks',
      },
    });
    assert.strictEqual(applyRes.status, 201);
    const appId = applyRes.data.application._id;

    const dupApply = await request(baseUrl, 'POST', '/applications', {
      token: seekerToken,
      body: {
        jobId,
        proposal: 'Duplicate application attempt should be rejected.',
        expectedBudget: 4900,
        estimatedCompletionTime: '3 weeks',
      },
    });
    assert.strictEqual(dupApply.status, 409);

    // 8. Poster shortlists then accepts application -> creates Project
    const shortlist = await request(baseUrl, 'PATCH', `/applications/${appId}/status`, {
      token: posterToken,
      body: { status: 'shortlisted' },
    });
    assert.strictEqual(shortlist.status, 200);

    const accept = await request(baseUrl, 'PATCH', `/applications/${appId}/status`, {
      token: posterToken,
      body: { status: 'accepted' },
    });
    assert.strictEqual(accept.status, 200);
    assert(accept.data.project?._id, 'Accepting application must create a Project');
    const projectId = accept.data.project._id;

    // 9. Unauthorized participant check on Project
    const otherLogin = await request(baseUrl, 'POST', '/auth/login', {
      body: {
        email: 'maya.lin@freelancetech.dev',
        password: 'Password123!',
      },
    });
    const unauthProj = await request(baseUrl, 'GET', `/projects/${projectId}`, {
      token: otherLogin.data.token,
    });
    assert.strictEqual(unauthProj.status, 403);

    // 10. Project lifecycle: start -> submit -> revision -> submit -> complete
    let pStep = await request(baseUrl, 'PATCH', `/projects/${projectId}/status`, {
      token: seekerToken,
      body: { status: 'in_progress' },
    });
    assert.strictEqual(pStep.status, 200);
    assert.strictEqual(pStep.data.project.status, 'in_progress');

    pStep = await request(baseUrl, 'PATCH', `/projects/${projectId}/status`, {
      token: seekerToken,
      body: {
        status: 'submitted_for_review',
        note: 'Initial PR ready',
        deliverableUrl: 'https://github.com/example/pr/1',
      },
    });
    assert.strictEqual(pStep.status, 200);

    // Review before completion must fail
    const earlyReview = await request(baseUrl, 'POST', '/reviews', {
      token: posterToken,
      body: {
        projectId,
        overallRating: 5,
        technicalSkillsRating: 5,
        communicationRating: 5,
        workQualityRating: 5,
        timelinessRating: 5,
        writtenFeedback: 'Too early to review!',
      },
    });
    assert.strictEqual(earlyReview.status, 400);

    pStep = await request(baseUrl, 'PATCH', `/projects/${projectId}/status`, {
      token: posterToken,
      body: { status: 'completed', note: 'Verified and approved!' },
    });
    assert.strictEqual(pStep.status, 200);
    assert.strictEqual(pStep.data.project.status, 'completed');

    // 11. Verified Review rules
    const seekerReviewAttempt = await request(baseUrl, 'POST', '/reviews', {
      token: seekerToken,
      body: {
        projectId,
        overallRating: 5,
        technicalSkillsRating: 5,
        communicationRating: 5,
        workQualityRating: 5,
        timelinessRating: 5,
        writtenFeedback: 'Trying to review myself should fail',
      },
    });
    assert.strictEqual(seekerReviewAttempt.status, 403);

    const validReview = await request(baseUrl, 'POST', '/reviews', {
      token: posterToken,
      body: {
        projectId,
        overallRating: 5,
        technicalSkillsRating: 5,
        communicationRating: 4,
        workQualityRating: 5,
        timelinessRating: 5,
        writtenFeedback: 'Outstanding microservice engineering and clear documentation.',
      },
    });
    assert.strictEqual(validReview.status, 201);

    const dupReview = await request(baseUrl, 'POST', '/reviews', {
      token: posterToken,
      body: {
        projectId,
        overallRating: 4,
        technicalSkillsRating: 4,
        communicationRating: 4,
        workQualityRating: 4,
        timelinessRating: 4,
        writtenFeedback: 'Duplicate review attempt should fail.',
      },
    });
    assert.strictEqual(dupReview.status, 409);

    // Check freelancer public profile rating recalculation
    const pubProfile = await request(baseUrl, 'GET', `/profiles/freelancers/${seekerId}`);
    assert.strictEqual(pubProfile.status, 200);
    assert.strictEqual(pubProfile.data.profile.averageRating, 5);
    assert.strictEqual(pubProfile.data.profile.totalReviews, 1);
    assert.strictEqual(pubProfile.data.profile.completedProjectsCount, 1);

    // 12. Admin stats & notifications check
    const adminLogin = await request(baseUrl, 'POST', '/auth/login', {
      body: {
        email: 'admin@freelancetech.dev',
        password: 'Password123!',
      },
    });
    assert.strictEqual(adminLogin.status, 200);
    const adminStats = await request(baseUrl, 'GET', '/admin/stats', {
      token: adminLogin.data.token,
    });
    assert.strictEqual(adminStats.status, 200);
    assert(adminStats.data.stats.totalUsers >= 8);

    const seekerNotifs = await request(baseUrl, 'GET', '/notifications', { token: seekerToken });
    assert.strictEqual(seekerNotifs.status, 200);
    assert(seekerNotifs.data.notifications.length >= 3);

    console.log('ALL E2E VERIFICATION ASSERTIONS PASSED!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

run().catch((err) => {
  console.error('E2E verification failed:', err);
  process.exit(1);
});
