const express = require('express');
const { analyzeResume, getAnalysis } = require('../controllers/analysisController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/:resumeId', auth, analyzeResume);
router.get('/:resumeId', auth, getAnalysis);

module.exports = router;
