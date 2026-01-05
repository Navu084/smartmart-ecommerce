const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    addReview,
    updateStock,
    getLowStockProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { validate, validateQuery } = require('../middleware/validate');
const {
    createProductSchema,
    updateProductSchema,
    addReviewSchema,
    productQuerySchema,
} = require('../validators/productValidator');

// Public routes
router.get('/', validateQuery(productQuerySchema), getProducts);
router.get('/:id', getProduct);

// Protected routes
router.post('/:id/reviews', protect, validate(addReviewSchema), addReview);

// Admin/StoreManager routes
router.post(
    '/',
    protect,
    authorize('admin', 'storeManager'),
    validate(createProductSchema),
    createProduct
);
router.put(
    '/:id',
    protect,
    authorize('admin', 'storeManager'),
    validate(updateProductSchema),
    updateProduct
);
router.delete('/:id', protect, authorize('admin'), deleteProduct);
router.put(
    '/:id/stock',
    protect,
    authorize('admin', 'storeManager'),
    updateStock
);
router.get(
    '/admin/low-stock',
    protect,
    authorize('admin', 'storeManager'),
    getLowStockProducts
);

module.exports = router;
