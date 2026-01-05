const stripe = require('../config/stripe');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const logger = require('../config/logger');

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
// @access  Private
exports.createPaymentIntent = async (req, res, next) => {
    try {
        const { orderId } = req.body;

        // Get order
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Order not found',
            });
        }

        // Verify user owns the order
        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({
                statusCode: 403,
                success: false,
                message: 'Not authorized to pay for this order',
            });
        }

        // Check if order is already paid
        if (order.paymentStatus === 'paid') {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'Order is already paid',
            });
        }

        // Create payment record
        const payment = await Payment.create({
            order: order._id,
            user: req.user.id,
            amount: order.totals.total,
            currency: 'usd',
            paymentMethod: 'card',
            status: 'pending',
        });

        // Create Stripe payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(order.totals.total * 100), // Convert to cents
            currency: 'usd',
            metadata: {
                orderId: order._id.toString(),
                orderNumber: order.orderNumber,
                userId: req.user.id,
                paymentId: payment._id.toString(),
            },
            description: `Payment for order ${order.orderNumber}`,
        });

        // Update payment with Stripe payment intent ID
        payment.stripePaymentIntentId = paymentIntent.id;
        payment.status = 'processing';
        await payment.save();

        logger.info(`Payment intent created for order: ${order.orderNumber}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id,
                paymentId: payment._id,
            },
        });
    } catch (error) {
        logger.error(`Create payment intent error: ${error.message}`);
        next(error);
    }
};

// @desc    Confirm payment
// @route   POST /api/payments/confirm
// @access  Private
exports.confirmPayment = async (req, res, next) => {
    try {
        const { paymentIntentId } = req.body;

        // Retrieve payment intent from Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (!paymentIntent) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Payment intent not found',
            });
        }

        // Find payment record
        const payment = await Payment.findOne({ stripePaymentIntentId: paymentIntentId });

        if (!payment) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Payment record not found',
            });
        }

        // Check payment status
        if (paymentIntent.status === 'succeeded') {
            // Update payment
            await payment.markAsSucceeded(paymentIntent);

            // Update order
            const order = await Order.findById(payment.order);
            await order.updatePaymentStatus('paid', {
                transactionId: payment.transactionId,
                paymentIntentId: paymentIntent.id,
            });
            await order.updateStatus('confirmed', 'Payment received', req.user.id);

            logger.info(`Payment confirmed for order: ${order.orderNumber}`);

            res.status(200).json({
                statusCode: 200,
                success: true,
                message: 'Payment successful',
                data: {
                    payment,
                    order,
                },
            });
        } else if (paymentIntent.status === 'requires_payment_method') {
            await payment.markAsFailed('Payment method failed');

            res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'Payment failed. Please try again.',
            });
        } else {
            res.status(400).json({
                statusCode: 400,
                success: false,
                message: `Payment status: ${paymentIntent.status}`,
            });
        }
    } catch (error) {
        logger.error(`Confirm payment error: ${error.message}`);
        next(error);
    }
};

// @desc    Webhook handler for Stripe events
// @route   POST /api/payments/webhook
// @access  Public (Stripe)
exports.stripeWebhook = async (req, res, next) => {
    const sig = req.headers['stripe-signature'];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        logger.error(`Webhook signature verification failed: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;

            // Find payment and update
            const payment = await Payment.findOne({
                stripePaymentIntentId: paymentIntent.id,
            });

            if (payment) {
                await payment.markAsSucceeded(paymentIntent);

                // Update order
                const order = await Order.findById(payment.order);
                if (order) {
                    await order.updatePaymentStatus('paid', {
                        transactionId: payment.transactionId,
                        paymentIntentId: paymentIntent.id,
                    });
                    await order.updateStatus('confirmed', 'Payment received via webhook');
                }

                logger.info(`Webhook: Payment succeeded for ${paymentIntent.id}`);
            }
            break;

        case 'payment_intent.payment_failed':
            const failedIntent = event.data.object;

            const failedPayment = await Payment.findOne({
                stripePaymentIntentId: failedIntent.id,
            });

            if (failedPayment) {
                await failedPayment.markAsFailed(
                    failedIntent.last_payment_error?.message || 'Payment failed'
                );

                logger.info(`Webhook: Payment failed for ${failedIntent.id}`);
            }
            break;

        default:
            logger.info(`Unhandled webhook event type: ${event.type}`);
    }

    res.status(200).json({
        statusCode: 200,
        received: true
    });
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
exports.getPayment = async (req, res, next) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('order')
            .populate('user', 'firstName lastName email');

        if (!payment) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Payment not found',
            });
        }

        // Check if user owns the payment or is admin
        if (payment.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                statusCode: 403,
                success: false,
                message: 'Not authorized to access this payment',
            });
        }

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: payment,
        });
    } catch (error) {
        logger.error(`Get payment error: ${error.message}`);
        next(error);
    }
};

// @desc    Get user payments
// @route   GET /api/payments/my-payments
// @access  Private
exports.getMyPayments = async (req, res, next) => {
    try {
        const payments = await Payment.find({ user: req.user.id })
            .populate('order', 'orderNumber totals.total')
            .sort('-createdAt');

        res.status(200).json({
            statusCode: 200,
            success: true,
            count: payments.length,
            data: payments,
        });
    } catch (error) {
        logger.error(`Get my payments error: ${error.message}`);
        next(error);
    }
};

// @desc    Refund payment
// @route   POST /api/payments/:id/refund
// @access  Private/Admin
exports.refundPayment = async (req, res, next) => {
    try {
        const { amount, reason } = req.body;

        const payment = await Payment.findById(req.params.id);

        if (!payment) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Payment not found',
            });
        }

        if (payment.status !== 'succeeded') {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'Only successful payments can be refunded',
            });
        }

        // Create refund in Stripe
        const refund = await stripe.refunds.create({
            payment_intent: payment.stripePaymentIntentId,
            amount: amount ? Math.round(amount * 100) : undefined, // Partial or full refund
            reason: 'requested_by_customer',
        });

        // Update payment
        payment.refund = {
            amount: refund.amount / 100,
            reason,
            refundedAt: new Date(),
            refundId: refund.id,
        };
        payment.status = 'refunded';
        await payment.save();

        // Update order
        const order = await Order.findById(payment.order);
        if (order) {
            await order.updatePaymentStatus('refunded');
        }

        logger.info(`Payment refunded: ${payment._id} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Payment refunded successfully',
            data: payment,
        });
    } catch (error) {
        logger.error(`Refund payment error: ${error.message}`);
        next(error);
    }
};
