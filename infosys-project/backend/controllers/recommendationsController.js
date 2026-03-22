const Resume = require('../models/Resume');
const Job = require('../models/Job');
const Recommendation = require('../models/Recommendation');
const matchingService = require('../services/matchingService');
const logger = require('../utils/logger');

const getRecommendations = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.resumeId,
      userId: req.userId,
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Get all available jobs
    const jobs = await Job.find().sort({ scrapedAt: -1 }).limit(100);

    if (jobs.length === 0) {
      return res.json({
        message: 'No jobs available. Please scrape jobs first.',
        recommendations: [],
      });
    }

    // Calculate matches
    const matches = matchingService.matchJobs(resume, jobs);

    // Save recommendations
    await Recommendation.deleteMany({
      userId: req.userId,
      resumeId: resume._id,
    });

    const recommendations = [];
    for (const match of matches) {
      const rec = new Recommendation({
        userId: req.userId,
        resumeId: resume._id,
        jobId: match.job._id,
        matchScore: match.score,
        matchReasons: match.reasons,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
      });
      await rec.save();
      recommendations.push({
        ...rec.toObject(),
        job: match.job,
      });
    }

    logger.info(
      `Generated ${recommendations.length} recommendations for resume ${resume.originalName}`
    );

    res.json({ recommendations });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecommendations };
