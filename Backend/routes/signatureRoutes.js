const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { getSignatures, createSignature, updateSignature, deleteSignature } = require('../controllers/signatureController');

router.route('/')
    .get(getSignatures)
    .post(protect, admin, upload.fields([
        { name: 'image', maxCount: 1 },
        { name: 'videoUrl', maxCount: 1 }
    ]), createSignature);

router.route('/:id')
    .put(protect, admin, upload.fields([
        { name: 'image', maxCount: 1 },
        { name: 'videoUrl', maxCount: 1 }
    ]), updateSignature)
    .delete(protect, admin, deleteSignature);

module.exports = router;
