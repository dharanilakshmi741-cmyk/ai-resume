const express = require('express');
const { getRecommendations } = require('../controllers/recommendationsController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/:resumeId', auth, getRecommendations);

module.exports = router;
