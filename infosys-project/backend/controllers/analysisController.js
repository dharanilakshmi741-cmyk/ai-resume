const Resume = require('../models/Resume');
const analysisService = require('../services/analysisService');
const logger = require('../utils/logger');

const analyzeResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.resumeId,
      userId: req.userId,
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    if (!resume.rawText || resume.rawText === 'Unable to parse PDF content') {
      return res.status(400).json({ error: 'Resume text could not be extracted' });
    }

    logger.info(`Starting analysis for resume: ${resume.originalName}`);

    const analysis = await analysisService.analyzeResume(resume.rawText, resume.parsedData);

    resume.analysis = analysis;
    resume.isAnalyzed = true;
    await resume.save();

    logger.info(`Analysis complete for resume: ${resume.originalName}`);

    res.json({
      message: 'Resume analyzed successfully',
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

const getAnalysis = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.resumeId,
      userId: req.userId,
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    if (!resume.isAnalyzed) {
      return res.status(400).json({
        error: 'Resume has not been analyzed yet. Please trigger analysis first.',
      });
    }

    res.json({ analysis: resume.analysis });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeResume, getAnalysis };
