const Job = require('../models/Job');
const scraperService = require('../services/scraperService');
const logger = require('../utils/logger');

const scrapeJobs = async (req, res, next) => {
  try {
    const { query, location } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    logger.info(`Starting job scrape: query="${query}", location="${location || 'any'}"`);

    const jobs = await scraperService.scrapeJobs(query, location || '');

    // Save to database
    const savedJobs = [];
    for (const jobData of jobs) {
      const existingJob = await Job.findOne({ url: jobData.url });
      if (!existingJob) {
        const job = new Job(jobData);
        await job.save();
        savedJobs.push(job);
      } else {
        savedJobs.push(existingJob);
      }
    }

    logger.info(`Scraped and saved ${savedJobs.length} jobs`);

    res.json({
      message: `Found ${savedJobs.length} jobs`,
      jobs: savedJobs,
    });
  } catch (error) {
    next(error);
  }
};

const getJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    const query = {};
    if (search) {
      query.$text = { $search: search };
    }

    const jobs = await Job.find(query)
      .sort({ scrapedAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { scrapeJobs, getJobs };
