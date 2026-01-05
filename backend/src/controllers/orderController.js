const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const logger = require('../config/logger');

// @desc    Create order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
    try {
        const { items, shippingAddress, billingAddress, sameAsShipping, paymentMethod, couponCode, notes } = req.body;

        // Validate and prepare order items
        const orderItems = [];
        let subtotal = 0;
        let discount = 0;

        for (const item of items) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({
                    statusCode: 404,
                    success: false,
                    message: `Product not found: ${item.product}`,
                });
            }

            if (!product.isAvailable || !product.isActive) {
                return res.status(400).json({
                    statusCode: 400,
                    success: false,
                    message: `Product not available: ${product.name}`,
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    statusCode: 400,
                    success: false,
                    message: `Insufficient stock for ${product.name}. Only ${product.stock} available.`,
                });
            }

            const itemSubtotal = product.finalPrice * item.quantity;
            const itemDiscount = (product.price - product.finalPrice) * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                sku: product.sku,
                quantity: item.quantity,
                price: product.price,
                discount: product.discount,
                finalPrice: product.finalPrice,
                subtotal: itemSubtotal,
            });

            subtotal += itemSubtotal;
            discount += itemDiscount;

            // Reduce stock
            product.stock -= item.quantity;
            await product.save();
        }

        // Calculate totals
        const tax = subtotal * 0.1; // 10% tax
        const shipping = subtotal > 50 ? 0 : 5; // Free shipping over $50
        const couponDiscount = 0; // TODO: Implement coupon logic
        const total = subtotal + tax + shipping - couponDiscount;

        // Create order
        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            shippingAddress,
            billingAddress: sameAsShipping ? shippingAddress : billingAddress,
            sameAsShipping,
            totals: {
                subtotal,
                discount,
                tax,
                shipping,
                total,
            },
            couponCode,
            couponDiscount,
            paymentMethod,
            notes,
        });

        // Clear user's cart
        const cart = await Cart.findOne({ user: req.user.id });
        if (cart) {
            await cart.clearCart();
        }

        logger.info(`Order created: ${order.orderNumber} by ${req.user.email}`);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: 'Order created successfully',
            data: order,
        });
    } catch (error) {
        logger.error(`Create order error: ${error.message}`);
        next(error);
    }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, sort = '-createdAt', status } = req.query;

        const query = { user: req.user.id };
        if (status) query.orderStatus = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const orders = await Order.find(query)
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Order.countDocuments(query);

        res.status(200).json({
            statusCode: 200,
            success: true,
            count: orders.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: orders,
        });
    } catch (error) {
        logger.error(`Get my orders error: ${error.message}`);
        next(error);
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/all
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            sort = '-createdAt',
            status,
            paymentStatus,
            startDate,
            endDate,
        } = req.query;

        const query = {};
        if (status) query.orderStatus = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const orders = await Order.find(query)
            .populate('user', 'firstName lastName email')
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Order.countDocuments(query);

        res.status(200).json({
            statusCode: 200,
            success: true,
            count: orders.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: orders,
        });
    } catch (error) {
        logger.error(`Get all orders error: ${error.message}`);
        next(error);
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'firstName lastName email phone')
            .populate('items.product', 'name images');

        if (!order) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Order not found',
            });
        }

        // Check if user owns the order or is admin
        if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                statusCode: 403,
                success: false,
                message: 'Not authorized to access this order',
            });
        }

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: order,
        });
    } catch (error) {
        logger.error(`Get order error: ${error.message}`);
        next(error);
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status, note, tracking } = req.body;

        let order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Order not found',
            });
        }

        // Update status
        await order.updateStatus(status, note, req.user.id);

        // Update tracking if provided
        if (tracking) {
            order.tracking = { ...order.tracking, ...tracking };
            await order.save();
        }

        logger.info(`Order status updated: ${order.orderNumber} to ${status} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Order status updated',
            data: order,
        });
    } catch (error) {
        logger.error(`Update order status error: ${error.message}`);
        next(error);
    }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
    try {
        const { reason } = req.body;

        let order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Order not found',
            });
        }

        // Check if user owns the order
        if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                statusCode: 403,
                success: false,
                message: 'Not authorized to cancel this order',
            });
        }

        // Check if order can be cancelled
        if (['shipped', 'delivered', 'cancelled'].includes(order.orderStatus)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: `Cannot cancel order with status: ${order.orderStatus}`,
            });
        }

        // Restore stock
        for (const item of order.items) {
            const product = await Product.findById(item.product);
            if (product) {
                product.stock += item.quantity;
                await product.save();
            }
        }

        // Update order
        order.cancellationReason = reason;
        await order.updateStatus('cancelled', reason, req.user.id);

        logger.info(`Order cancelled: ${order.orderNumber} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Order cancelled successfully',
            data: order,
        });
    } catch (error) {
        logger.error(`Cancel order error: ${error.message}`);
        next(error);
    }
};

// @desc    Get order statistics (Admin)
// @route   GET /api/orders/stats
// @access  Private/Admin
exports.getOrderStats = async (req, res, next) => {
    try {
        const stats = await Order.aggregate([
            {
                $group: {
                    _id: '$orderStatus',
                    count: { $sum: 1 },
                    totalRevenue: { $sum: '$totals.total' },
                },
            },
        ]);

        const totalOrders = await Order.countDocuments();
        const totalRevenue = await Order.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totals.total' },
                },
            },
        ]);

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: {
                totalOrders,
                totalRevenue: totalRevenue[0]?.total || 0,
                statusBreakdown: stats,
            },
        });
    } catch (error) {
        logger.error(`Get order stats error: ${error.message}`);
        next(error);
    }
};
