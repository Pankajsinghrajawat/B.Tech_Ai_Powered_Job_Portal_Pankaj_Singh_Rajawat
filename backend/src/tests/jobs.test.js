const request = require('supertest');
const User = require('../../src/db/models/User');
const Job = require('../../src/db/models/Job');
const app = require('../../src/app');

describe('Jobs Service', () => {
  let recruiterToken;
  let jobSeekerId;
  let jobId;

  beforeEach(async () => {
    // Create a recruiter user
    const recruiter = await User.create({
      firstName: 'Jane',
      lastName: 'Recruiter',
      email: 'recruiter@example.com',
      password: 'password123',
      role: 'recruiter'
    });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'recruiter@example.com',
        password: 'password123'
      });

    recruiterToken = loginResponse.body.accessToken;

    // Create a job
    const jobResponse = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'Senior React Developer',
        description: 'Looking for experienced React developer',
        location: 'San Francisco, CA',
        jobType: 'full-time',
        experienceLevel: 'senior',
        requirements: ['5+ years experience', 'React expertise'],
        keySkills: ['JavaScript', 'React'],
        company: 'Tech Corp',
        salary: { min: 100, max: 150, currency: 'USD' }
      });

    jobId = jobResponse.body._id;
  });

  afterEach(async () => {
    // Clean up
    await User.deleteMany({});
    await Job.deleteMany({});
  });

  describe('POST /api/jobs', () => {
    it('should create a new job', async () => {
      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({
          title: 'Backend Developer',
          description: 'Node.js Backend Developer needed',
          location: 'New York, NY',
          jobType: 'full-time',
          experienceLevel: 'mid',
          requirements: ['3+ years', 'Node.js'],
          keySkills: ['Node.js', 'MongoDB'],
          company: 'StartUp Inc',
          salary: { min: 80, max: 120, currency: 'USD' }
        });

      expect(response.status).toBe(201);
      expect(response.body.title).toBe('Backend Developer');
      expect(response.body.applicationCount).toBe(0);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/jobs')
        .send({
          title: 'Frontend Developer',
          description: 'Test',
          location: 'Remote'
        });

      expect(response.status).toBe(401);
    });

    it('should fail with missing required fields', async () => {
      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({
          // Missing required fields
          description: 'Test job'
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/jobs', () => {
    it('should list all jobs', async () => {
      const response = await request(app)
        .get('/api/jobs');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.jobs)).toBe(true);
      expect(response.body.jobs.length).toBeGreaterThan(0);
    });

    it('should filter jobs by location', async () => {
      const response = await request(app)
        .get('/api/jobs?location=San%20Francisco');

      expect(response.status).toBe(200);
      expect(response.body.jobs.length).toBeGreaterThan(0);
      expect(response.body.jobs[0].location).toContain('San Francisco');
    });

    it('should filter jobs by job type', async () => {
      const response = await request(app)
        .get('/api/jobs?jobType=full-time');

      expect(response.status).toBe(200);
      expect(response.body.jobs[0].jobType).toBe('full-time');
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/jobs?page=1&limit=10');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('limit');
    });
  });

  describe('GET /api/jobs/:id', () => {
    it('should retrieve job by ID', async () => {
      const response = await request(app)
        .get(`/api/jobs/${jobId}`);

      expect(response.status).toBe(200);
      expect(response.body._id).toBe(jobId);
      expect(response.body.viewCount).toBeGreaterThan(0); // Should increment viewCount
    });

    it('should fail with invalid job ID', async () => {
      const response = await request(app)
        .get('/api/jobs/invalid-id');

      expect(response.status).toBe(400);
    });

    it('should increment view count', async () => {
      const response1 = await request(app).get(`/api/jobs/${jobId}`);
      const views1 = response1.body.viewCount;

      const response2 = await request(app).get(`/api/jobs/${jobId}`);
      const views2 = response2.body.viewCount;

      expect(views2).toBeGreaterThan(views1);
    });
  });

  describe('PUT /api/jobs/:id', () => {
    it('should update job', async () => {
      const response = await request(app)
        .put(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({
          title: 'Updated Senior React Developer',
          description: 'Updated description'
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Senior React Developer');
    });

    it('should fail without authorization', async () => {
      const response = await request(app)
        .put(`/api/jobs/${jobId}`)
        .send({
          title: 'Hacked Title'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /api/jobs/:id', () => {
    it('should delete job', async () => {
      const response = await request(app)
        .delete(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${recruiterToken}`);

      expect(response.status).toBe(200);

      // Verify job is deleted
      const getResponse = await request(app).get(`/api/jobs/${jobId}`);
      expect(getResponse.status).toBe(404);
    });

    it('should fail without authorization', async () => {
      const response = await request(app)
        .delete(`/api/jobs/${jobId}`);

      expect(response.status).toBe(401);
    });
  });
});
