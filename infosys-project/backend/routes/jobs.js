const express = require('express');
const { scrapeJobs, getJobs } = require('../controllers/jobsController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/scrape', auth, scrapeJobs);
router.get('/', auth, getJobs);

module.exports = router;
