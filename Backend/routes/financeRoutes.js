const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { 
    getTransactions, 
    recordTransaction, 
    deleteTransaction,
    getFeeRates,
    saveFeeRate,
    deleteFeeRate
} = require('../controllers/financeController');

// Transaction Routes
router.route('/')
    .get(protect, getTransactions)
    .post(protect, admin, recordTransaction);

router.route('/:id')
    .delete(protect, admin, deleteTransaction);

// Fee Structure Routes
router.route('/fee-rates')
    .get(protect, getFeeRates)
    .post(protect, admin, saveFeeRate);

router.route('/fee-rates/:id')
    .delete(protect, admin, deleteFeeRate);

module.exports = router;
