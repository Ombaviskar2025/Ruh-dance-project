const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const testimonialController = require('../controllers/testimonialController');

router.post('/', protect, testimonialController.addTestimonial);
router.get('/', testimonialController.getTestimonials);

module.exports = router;
