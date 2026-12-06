const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
// IMPORTANT: Ensure the names in { } match exactly what you exported in inquiryController.js
const { getInquiries, createInquiry } = require('../controllers/inquiryController');

router.route('/')
    .get(protect, admin, getInquiries)
    .post(createInquiry);

module.exports = router;