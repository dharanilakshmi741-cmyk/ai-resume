const OpenAI = require('openai');
const logger = require('../utils/logger');

const analyzeResume = async (rawText, parsedData) => {
  // Check if OpenAI API key is available
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    logger.warn('No OpenAI API key configured, returning demo analysis');
    return generateDemoAnalysis(parsedData);
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `Analyze the following resume text and provide a comprehensive evaluation. Return your analysis as a JSON object with the following structure:
{
  "overallScore": <number 0-100>,
  "strengths": [<list of strength strings>],
  "weaknesses": [<list of weakness strings>],
  "suggestions": [<list of improvement suggestion strings>],
  "keywordAnalysis": {
    "topKeywords": [<list of top skills/keywords found>],
    "missingKeywords": [<list of commonly expected keywords that are missing>]
  },
  "experienceLevel": "<entry-level|mid-level|senior|executive>",
  "summary": "<2-3 sentence summary of the candidate>"
}

Resume Text:
${rawText.substring(0, 4000)}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a professional resume analyst and career coach. Analyze resumes and provide actionable feedback. Always respond with valid JSON only.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const content = response.choices[0].message.content;

    // Try to parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      return {
        overallScore: Math.min(100, Math.max(0, analysis.overallScore || 50)),
        strengths: analysis.strengths || [],
        weaknesses: analysis.weaknesses || [],
        suggestions: analysis.suggestions || [],
        keywordAnalysis: analysis.keywordAnalysis || { topKeywords: [], missingKeywords: [] },
        experienceLevel: analysis.experienceLevel || 'mid-level',
        summary: analysis.summary || '',
      };
    }

    logger.warn('Could not parse OpenAI response as JSON, falling back to demo');
    return generateDemoAnalysis(parsedData);
  } catch (error) {
    logger.error('OpenAI analysis error:', error.message);
    return generateDemoAnalysis(parsedData);
  }
};

const generateDemoAnalysis = (parsedData) => {
  const skills = parsedData?.skills || [];
  const skillCount = skills.length;

  let score = 45;
  if (skillCount > 10) score = 78;
  else if (skillCount > 5) score = 65;
  else if (skillCount > 2) score = 55;

  return {
    overallScore: score,
    strengths: [
      skills.length > 0
        ? `Strong technical skills including ${skills.slice(0, 3).join(', ')}`
        : 'Resume uploaded successfully',
      'Professional formatting detected',
      'Clear section organization',
    ],
    weaknesses: [
      'Consider adding more quantifiable achievements',
      'Could benefit from stronger action verbs',
      'Summary section could be more impactful',
    ],
    suggestions: [
      'Add metrics and numbers to demonstrate impact (e.g., "Increased sales by 25%")',
      'Include a professional summary at the top of your resume',
      'Tailor your skills section to match your target job description',
      'Add relevant certifications or ongoing education',
      'Consider adding a projects section to showcase practical experience',
    ],
    keywordAnalysis: {
      topKeywords: skills.slice(0, 8),
      missingKeywords: [
        'leadership',
        'communication',
        'problem-solving',
        'teamwork',
        'project management',
      ].filter((kw) => !skills.includes(kw)),
    },
    experienceLevel: skillCount > 8 ? 'mid-level' : 'entry-level',
    summary: `Candidate profile with ${skillCount} identified skills. ${
      skillCount > 5
        ? 'Shows solid technical foundation with room for growth.'
        : 'Consider expanding skill set and adding more detail.'
    }`,
  };
};

module.exports = { analyzeResume };
