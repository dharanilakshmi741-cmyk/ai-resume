const path = require('path');
const fs = require('fs');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const logger = require('../utils/logger');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

const extractBasicInfo = (text) => {
  const lines = text.split('\n').filter((l) => l.trim());

  // Extract email
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const email = emailMatch ? emailMatch[0] : '';

  // Extract phone
  const phoneMatch = text.match(/[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}/);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract skills (common patterns)
  const skillKeywords = [
    'javascript', 'python', 'java', 'react', 'node', 'express', 'mongodb',
    'sql', 'html', 'css', 'typescript', 'aws', 'docker', 'git', 'linux',
    'angular', 'vue', 'django', 'flask', 'spring', 'kubernetes', 'redis',
    'graphql', 'rest', 'api', 'agile', 'scrum', 'ci/cd', 'machine learning',
    'data science', 'tensorflow', 'pytorch', 'c++', 'c#', '.net', 'php',
    'ruby', 'go', 'rust', 'swift', 'kotlin', 'flutter', 'react native',
    'figma', 'photoshop', 'illustrator', 'excel', 'tableau', 'power bi',
  ];

  const lowerText = text.toLowerCase();
  const foundSkills = skillKeywords.filter((skill) => lowerText.includes(skill));

  return {
    skills: [...new Set(foundSkills)],
    contactInfo: { email, phone, location: '' },
    summary: lines.slice(0, 5).join(' ').substring(0, 500),
    experience: [],
    education: [],
  };
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const filePath = req.file.path;
    const dataBuffer = fs.readFileSync(filePath);
    let rawText = '';

    try {
      const pdfData = await pdfParse(dataBuffer);
      rawText = pdfData.text;
    } catch (parseError) {
      logger.error('PDF parsing error:', parseError.message);
      rawText = 'Unable to parse PDF content';
    }

    const parsedData = extractBasicInfo(rawText);

    const resume = new Resume({
      userId: req.userId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      rawText,
      parsedData,
    });

    await resume.save();

    logger.info(`Resume uploaded: ${req.file.originalname} by user ${req.userId}`);

    res.status(201).json({
      message: 'Resume uploaded successfully',
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        parsedData: resume.parsedData,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.userId })
      .select('-rawText')
      .sort({ createdAt: -1 });

    res.json({ resumes });
  } catch (error) {
    next(error);
  }
};

const getResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({ resume });
  } catch (error) {
    next(error);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '..', 'uploads', resume.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    logger.info(`Resume deleted: ${resume.originalName}`);
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upload,
  uploadResume,
  getResumes,
  getResume,
  deleteResume,
};
