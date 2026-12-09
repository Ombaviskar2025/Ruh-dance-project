const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getSettings, updateSettings, uploadSettingsMedia } = require('../controllers/settingsController');

const handleSettingsUpload = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'File upload error' });
    }
    next();
  });
};

router.route('/')
  .get(getSettings)
  .post(
    protect,
    admin,
    handleSettingsUpload,
    updateSettings
  );

const handleMediaUpload = (req, res, next) => {
  upload.single('media')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'File upload error' });
    }
    next();
  });
};

router.post('/upload-media', protect, admin, handleMediaUpload, uploadSettingsMedia);

module.exports = router;
