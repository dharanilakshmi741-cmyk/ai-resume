const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    matchReasons: [String],
    matchedSkills: [String],
    missingSkills: [String],
  },
  { timestamps: true }
);

recommendationSchema.index({ userId: 1, resumeId: 1 });
recommendationSchema.index({ matchScore: -1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);
