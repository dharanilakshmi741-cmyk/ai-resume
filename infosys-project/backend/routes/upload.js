const express = require('express');
const { upload, uploadResume, getResumes, getResume, deleteResume } = require('../controllers/uploadController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, upload.single('resume'), uploadResume);
router.get('/', auth, getResumes);
router.get('/:id', auth, getResume);
router.delete('/:id', auth, deleteResume);

module.exports = router;
