const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getStyles, createStyle, updateStyle, deleteStyle } = require('../controllers/styleController');

// Mapping routes to controller functions
router.route('/')
    .get(getStyles)
    .post(protect, admin, upload.single('image'), createStyle);
router.route('/:id')
    .put(protect, admin, upload.single('image'), updateStyle)
    .delete(protect, admin, deleteStyle);

module.exports = router;

