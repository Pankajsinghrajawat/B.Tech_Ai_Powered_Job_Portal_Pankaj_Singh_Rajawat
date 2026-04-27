const request = require('supertest');
const User = require('../../src/db/models/User');
const Job = require('../../src/db/models/Job');
const Resume = require('../../src/db/models/Resume');
const Application = require('../../src/db/models/Application');
const app = require('../../src/app');

describe('Applications Service', () => {
  let jobSeekerToken;
  let recruiterToken;
  let jobSeekerId;
  let recruiterId;
  let jobId;
  let resumeId;
  let applicationId;

  beforeEach(async () => {
    // Create job seeker
    const jobSeeker = await User.create({
      firstName: 'John',
      lastName: 'Applicant',
      email: 'jobseeker@example.com',
      password: 'password123',
      role: 'job_seeker'
    });
    jobSeekerId = jobSeeker._id;

    const jobSeekerLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'jobseeker@example.com',
        password: 'password123'
      });
    jobSeekerToken = jobSeekerLoginResponse.body.accessToken;

    // Create recruiter and job
    const recruiter = await User.create({
      firstName: 'Jane',
      lastName: 'Recruiter',
      email: 'recruiter@example.com',
      password: 'password123',
      role: 'recruiter'
    });
    recruiterId = recruiter._id;

    const recruiterLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'recruiter@example.com',
        password: 'password123'
      });
    recruiterToken = recruiterLoginResponse.body.accessToken;

    // Create job
    const jobResponse = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'Senior React Developer',
        description: 'React job',
        location: 'Remote',
        jobType: 'full-time',
        experienceLevel: 'senior',
        requirements: ['React'],
        keySkills: ['React', 'JavaScript'],
        company: 'Tech Corp'
      });
    jobId = jobResponse.body._id;

    // Create resume
    const resumeResponse = await request(app)
      .post('/api/resumes/upload')
      .set('Authorization', `Bearer ${jobSeekerToken}`)
      .set('Content-Type', 'multipart/form-data')
      .attach('resume', Buffer.from('Test resume content'), 'resume.pdf');
    resumeId = resumeResponse.body._id;
  });

  afterEach(async () => {
    // Clean up
    await User.deleteMany({});
    await Job.deleteMany({});
    await Resume.deleteMany({});
    await Application.deleteMany({});
  });

  describe('POST /api/applications', () => {
    it('should create a new application', async () => {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('applied');
      expect(response.body.jobSeekerId).toBeDefined();
      applicationId = response.body._id;
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/applications')
        .send({
          jobId: jobId,
          resumeId: resumeId
        });

      expect(response.status).toBe(401);
    });

    it('should prevent duplicate applications', async () => {
      // First application should succeed
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });

      // Second application should fail
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/applications', () => {
    beforeEach(async () => {
      // Create application
      const appResponse = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });
      applicationId = appResponse.body._id;
    });

    it('should list job seeker\'s applications', async () => {
      const response = await request(app)
        .get('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.applications)).toBe(true);
      expect(response.body.applications.length).toBeGreaterThan(0);
    });

    it('should list recruiter\'s received applications', async () => {
      const response = await request(app)
        .get('/api/applications')
        .set('Authorization', `Bearer ${recruiterToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.applications)).toBe(true);
    });

    it('should support status filter', async () => {
      const response = await request(app)
        .get('/api/applications?status=applied')
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.applications[0].status).toBe('applied');
    });
  });

  describe('GET /api/applications/:id', () => {
    beforeEach(async () => {
      const appResponse = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });
      applicationId = appResponse.body._id;
    });

    it('should retrieve application by ID', async () => {
      const response = await request(app)
        .get(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(200);
      expect(response.body._id).toBe(applicationId);
    });

    it('should fail with invalid application ID', async () => {
      const response = await request(app)
        .get('/api/applications/invalid-id')
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(400);
    });
  });

  describe('PUT /api/applications/:id/status', () => {
    beforeEach(async () => {
      const appResponse = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });
      applicationId = appResponse.body._id;
    });

    it('should update application status', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({ status: 'shortlisted' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('shortlisted');
    });

    it('should fail without recruiter authorization', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ status: 'shortlisted' });

      expect(response.status).toBe(403);
    });

    it('should allow valid status transitions', async () => {
      const statuses = ['shortlisted', 'interviewed', 'offered', 'hired'];

      for (const status of statuses) {
        const response = await request(app)
          .put(`/api/applications/${applicationId}/status`)
          .set('Authorization', `Bearer ${recruiterToken}`)
          .send({ status });

        expect(response.status).toBe(200);
      }
    });
  });

  describe('DELETE /api/applications/:id', () => {
    beforeEach(async () => {
      const appResponse = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });
      applicationId = appResponse.body._id;
    });

    it('should withdraw application', async () => {
      const response = await request(app)
        .delete(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(200);

      // Verify application is deleted
      const getResponse = await request(app)
        .get(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(getResponse.status).toBe(404);
    });

    it('should fail without authorization', async () => {
      const response = await request(app)
        .delete(`/api/applications/${applicationId}`);

      expect(response.status).toBe(401);
    });

    it('should fail if application is already rejected or hired', async () => {
      // Update status to rejected
      await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({ status: 'rejected' });

      // Try to withdraw
      const response = await request(app)
        .delete(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/applications/job/:jobId', () => {
    beforeEach(async () => {
      const appResponse = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId: jobId,
          resumeId: resumeId
        });
      applicationId = appResponse.body._id;
    });

    it('should get all applications for a job', async () => {
      const response = await request(app)
        .get(`/api/applications/job/${jobId}`)
        .set('Authorization', `Bearer ${recruiterToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.applications)).toBe(true);
      expect(response.body.applications.length).toBeGreaterThan(0);
    });

    it('should fail without recruiter authorization', async () => {
      const response = await request(app)
        .get(`/api/applications/job/${jobId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`);

      expect(response.status).toBe(403);
    });
  });
});
