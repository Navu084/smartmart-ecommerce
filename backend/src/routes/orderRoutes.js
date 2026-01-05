const express = require('express');
const router = express.Router();
const {
    createOrder,
    getMyOrders,
    getAllOrders,
    getOrder,
    updateOrderStatus,
    cancelOrder,
    getOrderStats,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const { validate, validateQuery } = require('../middleware/validate');
const {
    createOrderSchema,
    updateOrderStatusSchema,
    cancelOrderSchema,
    orderQuerySchema,
} = require('../validators/orderValidator');

// Protected routes
router.post('/', protect, validate(createOrderSchema), createOrder);
router.get('/my-orders', protect, validateQuery(orderQuerySchema), getMyOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/cancel', protect, validate(cancelOrderSchema), cancelOrder);

// Admin routes
router.get(
    '/admin/all',
    protect,
    authorize('admin'),
    validateQuery(orderQuerySchema),
    getAllOrders
);
router.put(
    '/:id/status',
    protect,
    authorize('admin', 'storeManager'),
    validate(updateOrderStatusSchema),
    updateOrderStatus
);
router.get('/admin/stats', protect, authorize('admin'), getOrderStats);

module.exports = router;
