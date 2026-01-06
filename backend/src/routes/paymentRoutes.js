const express = require('express');
const router = express.Router();
const {
    createPaymentIntent,
    confirmPayment,
    stripeWebhook,
    getPayment,
    getMyPayments,
    refundPayment,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

// Webhook route (must be before express.json middleware)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Protected routes
router.post('/create-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);
router.get('/my-payments', protect, getMyPayments);
router.get('/:id', protect, getPayment);

// Admin routes
router.post('/:id/refund', protect, authorize('admin'), refundPayment);

module.exports = router;
