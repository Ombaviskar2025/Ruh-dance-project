const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getGurus, createGuru, updateGuru, deleteGuru } = require('../controllers/guruController');

// Mapping routes to controller functions
router.route('/')
    .get(getGurus)
    .post(protect, admin, upload.single('image'), createGuru);

router.route('/:id')
    .put(protect, admin, upload.single('image'), updateGuru)
    .delete(protect, admin, deleteGuru);

module.exports = router;
