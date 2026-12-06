const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  deleteBooking
} = require('../controllers/dmtController');

router.post('/', protect, createBooking);
router.get('/my-bookings/:studentId', protect, (req, res, next) => {
  if (String(req.user._id) !== String(req.params.studentId) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view these bookings' });
  }
  return next();
}, getMyBookings);
router.get('/admin/all', protect, admin, getAllBookings);
router.put('/admin/:id', protect, admin, updateBookingStatus);
router.delete('/admin/:id', protect, admin, deleteBooking);

module.exports = router;
