const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getSettings, updateSettings } = require('../controllers/settingsController');

router.route('/')
  .get(getSettings)
  .post(protect, admin, upload.single('homeVideoUrl'), updateSettings);

module.exports = router;
