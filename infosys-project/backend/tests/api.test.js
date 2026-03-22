const request = require('supertest');

// Mock mongoose before requiring app
jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    connect: jest.fn().mockResolvedValue({ connection: { host: 'localhost' } }),
    connection: {
      readyState: 1,
      close: jest.fn(),
    },
  };
});

// Set test environment
process.env.JWT_SECRET = 'test-secret-key';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
process.env.NODE_ENV = 'test';

const app = require('../server');

describe('Health Check', () => {
  it('GET /api/health should return status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('Auth Endpoints - Validation', () => {
  it('POST /api/auth/register should reject missing fields', async () => {
    const res = await request(app).post('/api/auth/register').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('POST /api/auth/register should reject invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'invalid-email',
      password: 'password123',
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/register should reject short password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: '123',
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login should reject missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });
});

describe('Protected Endpoints - Auth', () => {
  it('GET /api/auth/me should reject without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me should reject invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
  });

  it('POST /api/upload should reject without auth', async () => {
    const res = await request(app).post('/api/upload');
    expect(res.status).toBe(401);
  });

  it('GET /api/jobs should reject without auth', async () => {
    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(401);
  });

  it('POST /api/jobs/scrape should reject without auth', async () => {
    const res = await request(app).post('/api/jobs/scrape');
    expect(res.status).toBe(401);
  });
});

describe('Matching Service', () => {
  const matchingService = require('../services/matchingService');

  it('should match jobs based on skill overlap', () => {
    const resume = {
      rawText: 'Experienced JavaScript developer with React and Node.js skills',
      parsedData: {
        skills: ['javascript', 'react', 'node'],
        experience: [],
      },
    };

    const jobs = [
      {
        _id: 'job1',
        title: 'React Developer',
        description: 'Looking for React and JavaScript developer',
        skills: ['react', 'javascript', 'css'],
      },
      {
        _id: 'job2',
        title: 'Python Developer',
        description: 'Looking for Python and Django developer',
        skills: ['python', 'django', 'sql'],
      },
    ];

    const matches = matchingService.matchJobs(resume, jobs);
    expect(matches).toHaveLength(2);
    expect(matches[0].score).toBeGreaterThan(matches[1].score);
    expect(matches[0].matchedSkills).toContain('react');
  });

  it('should return empty array for no jobs', () => {
    const resume = {
      rawText: 'Some resume text',
      parsedData: { skills: ['javascript'], experience: [] },
    };
    const matches = matchingService.matchJobs(resume, []);
    expect(matches).toHaveLength(0);
  });
});

describe('Analysis Service', () => {
  const analysisService = require('../services/analysisService');

  it('should generate demo analysis when no API key', async () => {
    const originalKey = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const analysis = await analysisService.analyzeResume(
      'Test resume text',
      { skills: ['javascript', 'react', 'node'] }
    );

    expect(analysis).toBeDefined();
    expect(analysis.overallScore).toBeGreaterThan(0);
    expect(analysis.strengths).toBeInstanceOf(Array);
    expect(analysis.weaknesses).toBeInstanceOf(Array);
    expect(analysis.suggestions).toBeInstanceOf(Array);
    expect(analysis.keywordAnalysis).toBeDefined();
    expect(analysis.experienceLevel).toBeDefined();

    process.env.OPENAI_API_KEY = originalKey;
  });
});
