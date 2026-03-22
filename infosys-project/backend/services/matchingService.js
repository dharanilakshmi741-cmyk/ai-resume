const logger = require('../utils/logger');

/**
 * Match a resume against a list of jobs using keyword/skill overlap scoring.
 * Returns sorted matches with scores and reasons.
 */
const matchJobs = (resume, jobs) => {
  const resumeSkills = (resume.parsedData?.skills || []).map((s) => s.toLowerCase());
  const resumeText = (resume.rawText || '').toLowerCase();

  // Additional keywords from parsed data
  const experienceKeywords = (resume.parsedData?.experience || [])
    .map((exp) =>
      `${exp.title || ''} ${exp.description || ''}`.toLowerCase().split(/\s+/)
    )
    .flat()
    .filter((w) => w.length > 3);

  const allResumeTerms = [...new Set([...resumeSkills, ...experienceKeywords])];

  const matches = jobs.map((job) => {
    const jobTitle = (job.title || '').toLowerCase();
    const jobDesc = (job.description || '').toLowerCase();
    const jobSkills = (job.skills || []).map((s) => s.toLowerCase());
    const jobText = `${jobTitle} ${jobDesc} ${jobSkills.join(' ')}`;

    // 1. Skill overlap score (40% weight)
    const matchedSkills = resumeSkills.filter(
      (skill) => jobText.includes(skill)
    );
    const skillScore =
      resumeSkills.length > 0
        ? (matchedSkills.length / Math.max(resumeSkills.length, jobSkills.length || 1)) * 100
        : 0;

    // 2. Text similarity score (30% weight)
    const jobWords = jobText.split(/\s+/).filter((w) => w.length > 3);
    const matchedWords = allResumeTerms.filter((term) => jobText.includes(term));
    const textScore =
      allResumeTerms.length > 0
        ? (matchedWords.length / allResumeTerms.length) * 100
        : 0;

    // 3. Title relevance score (30% weight)
    const titleWords = jobTitle.split(/\s+/).filter((w) => w.length > 2);
    const titleMatches = titleWords.filter((w) => resumeText.includes(w));
    const titleScore =
      titleWords.length > 0 ? (titleMatches.length / titleWords.length) * 100 : 0;

    // Weighted score
    const totalScore = Math.round(
      skillScore * 0.4 + textScore * 0.3 + titleScore * 0.3
    );

    // Determine missing skills
    const missingSkills = jobSkills.filter(
      (skill) => !resumeSkills.includes(skill)
    );

    // Generate reasons
    const reasons = [];
    if (matchedSkills.length > 0) {
      reasons.push(`${matchedSkills.length} matching skills: ${matchedSkills.join(', ')}`);
    }
    if (titleMatches.length > 0) {
      reasons.push(`Job title aligns with your experience`);
    }
    if (missingSkills.length > 0 && missingSkills.length <= 3) {
      reasons.push(`Minor skill gap — easy to bridge`);
    }
    if (reasons.length === 0) {
      reasons.push('Based on general profile match');
    }

    return {
      job,
      score: Math.min(100, Math.max(0, totalScore)),
      matchedSkills,
      missingSkills: missingSkills.slice(0, 5),
      reasons,
    };
  });

  // Sort by score descending
  matches.sort((a, b) => b.score - a.score);

  logger.info(
    `Matched ${matches.length} jobs, top score: ${matches[0]?.score || 0}`
  );

  return matches;
};

module.exports = { matchJobs };
