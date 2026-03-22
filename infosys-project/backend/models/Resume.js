const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    rawText: {
      type: String,
      default: '',
    },
    parsedData: {
      skills: [String],
      experience: [
        {
          title: String,
          company: String,
          duration: String,
          description: String,
        },
      ],
      education: [
        {
          degree: String,
          institution: String,
          year: String,
        },
      ],
      summary: String,
      contactInfo: {
        email: String,
        phone: String,
        location: String,
      },
    },
    analysis: {
      overallScore: { type: Number, min: 0, max: 100 },
      strengths: [String],
      weaknesses: [String],
      suggestions: [String],
      keywordAnalysis: {
        topKeywords: [String],
        missingKeywords: [String],
      },
      experienceLevel: String,
      summary: String,
    },
    isAnalyzed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
