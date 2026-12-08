const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getSettings, updateSettings, uploadSettingsMedia } = require('../controllers/settingsController');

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

router.post('/upload-media', protect, admin, upload.single('media'), uploadSettingsMedia);

module.exports = router;
