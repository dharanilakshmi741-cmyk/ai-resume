const OpenAI = require('openai');
const Resume = require('../models/Resume');
const logger = require('../utils/logger');

const demoResponses = {
  greeting: [
    "Hello! I'm your AI career assistant. I can help you with resume tips, interview prep, career advice, and more. What would you like to know?",
    "Hi there! I'm here to help with your career journey. Ask me anything about resumes, job hunting, or interview preparation!",
  ],
  resume: [
    "Here are some key tips to improve your resume:\n\n• **Use action verbs** — Start bullet points with words like 'Led', 'Developed', 'Increased'\n• **Quantify achievements** — Use numbers (e.g., 'Increased efficiency by 30%')\n• **Tailor to the job** — Customize your resume for each application\n• **Keep it concise** — Aim for 1-2 pages maximum\n• **Include keywords** — Use terms from the job description",
    "To make your resume stand out:\n\n• **Professional summary** — Add a 2-3 line summary at the top\n• **Skills section** — List relevant technical and soft skills\n• **ATS-friendly format** — Use standard headings and simple formatting\n• **Recent experience first** — Use reverse chronological order\n• **Proofread** — Zero typos shows attention to detail",
  ],
  interview: [
    "Here are top interview preparation tips:\n\n• **Research the company** — Know their mission, products, and recent news\n• **Practice STAR method** — Structure answers: Situation, Task, Action, Result\n• **Prepare questions** — Have 3-5 thoughtful questions for the interviewer\n• **Mock interviews** — Practice with a friend or in front of a mirror\n• **Body language** — Maintain eye contact, firm handshake, confident posture",
    "Common interview questions to prepare for:\n\n1. Tell me about yourself\n2. What are your greatest strengths/weaknesses?\n3. Why do you want to work here?\n4. Describe a challenging situation and how you handled it\n5. Where do you see yourself in 5 years?\n\nPrepare concise, specific answers with real examples.",
  ],
  career: [
    "Career growth strategies:\n\n• **Continuous learning** — Take online courses, get certifications\n• **Networking** — Attend events, join LinkedIn groups, connect with peers\n• **Personal branding** — Build an online portfolio or blog\n• **Mentorship** — Find a mentor in your field\n• **Side projects** — Build things that showcase your skills",
  ],
  skills: [
    "Most in-demand skills for 2025-2026:\n\n**Technical:**\n• AI/ML, Cloud Computing, Cybersecurity\n• Full-Stack Development, Data Analytics\n• DevOps, Kubernetes, Blockchain\n\n **Soft Skills:**\n• Communication, Leadership\n• Problem-solving, Adaptability\n• Time management, Teamwork",
  ],
  default: [
    "That's a great question! While I may not have a specific answer, here are some general career tips:\n\n• Stay curious and keep learning\n• Network regularly in your industry\n• Set clear career goals and track progress\n• Seek feedback and act on it\n• Build both technical and soft skills\n\nFeel free to ask me about resume tips, interview prep, or career advice!",
  ],
};

const getCategory = (message) => {
  const lower = message.toLowerCase();
  if (lower.match(/\b(hi|hello|hey|greetings|howdy)\b/)) return 'greeting';
  if (lower.match(/\b(resume|cv|format|summary|bullet|experience|education)\b/)) return 'resume';
  if (lower.match(/\b(interview|question|prepare|behavioral|technical interview)\b/)) return 'interview';
  if (lower.match(/\b(career|grow|promotion|switch|job market|salary|negotiate)\b/)) return 'career';
  if (lower.match(/\b(skill|learn|course|certificate|technology|programming)\b/)) return 'skills';
  return 'default';
};

const getDemoResponse = (message) => {
  const category = getCategory(message);
  const responses = demoResponses[category];
  return responses[Math.floor(Math.random() * responses.length)];
};

const chat = async (req, res, next) => {
  try {
    const { message, resumeId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Try to get resume context if resumeId is provided
    let resumeContext = '';
    if (resumeId) {
      try {
        const resume = await Resume.findOne({ _id: resumeId, userId: req.userId });
        if (resume) {
          resumeContext = `\n\nUser's resume skills: ${resume.parsedData?.skills?.join(', ') || 'Not available'}`;
          if (resume.analysis?.overallScore) {
            resumeContext += `\nResume score: ${resume.analysis.overallScore}/100`;
            resumeContext += `\nExperience level: ${resume.analysis.experienceLevel || 'Not available'}`;
          }
        }
      } catch {
        // Resume context is optional, continue without it
      }
    }

    // Check if OpenAI API key is available
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      logger.info('Chatbot (demo mode): ' + message.substring(0, 100));
      return res.json({
        reply: getDemoResponse(message),
        mode: 'demo',
      });
    }

    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const systemPrompt = `You are ResumeAI Assistant, a friendly and professional AI career coach integrated into a resume analysis platform. You help users with:
- Resume writing and improvement tips
- Interview preparation and common questions
- Career advice and job search strategies
- Skill development recommendations
- Industry insights and job market trends

Keep responses concise, actionable, and encouraging. Use bullet points and formatting when helpful. If the user has resume data available, reference it to give personalized advice.${resumeContext}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const reply = response.choices[0].message.content;
      res.json({ reply, mode: 'ai' });
    } catch (error) {
      logger.error('OpenAI chatbot error:', error.message);
      res.json({
        reply: getDemoResponse(message),
        mode: 'demo',
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { chat };
