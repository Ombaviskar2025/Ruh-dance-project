const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getSettings, updateSettings } = require('../controllers/settingsController');

router.route('/')
  .get(getSettings)
  .post(
    protect,
    admin,
    upload.fields([
      { name: 'homeVideoUrl', maxCount: 1 },
      { name: 'logoFile', maxCount: 1 },
      { name: 'faviconFile', maxCount: 1 },
    ]),
    updateSettings
  );

module.exports = router;
