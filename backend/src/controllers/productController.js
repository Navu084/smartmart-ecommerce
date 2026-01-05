const Product = require('../models/Product');
const Category = require('../models/Category');
const logger = require('../config/logger');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            sort = '-createdAt',
            category,
            subcategory,
            minPrice,
            maxPrice,
            search,
            isFeatured,
            isAvailable,
        } = req.query;

        // Build query
        const query = { isActive: true };

        if (category) query.category = category;
        if (subcategory) query.subcategory = subcategory;
        if (isFeatured !== undefined) query.isFeatured = isFeatured === 'true';
        if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';

        // Price range filter
        if (minPrice || maxPrice) {
            query.finalPrice = {};
            if (minPrice) query.finalPrice.$gte = parseFloat(minPrice);
            if (maxPrice) query.finalPrice.$lte = parseFloat(maxPrice);
        }

        // Search filter
        if (search) {
            query.$text = { $search: search };
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const products = await Product.find(query)
            .populate('category', 'name slug')
            .populate('subcategory', 'name slug')
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        // Get total count
        const total = await Product.countDocuments(query);

        res.status(200).json({
            statusCode: 200,
            success: true,
            count: products.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: products,
        });
    } catch (error) {
        logger.error(`Get products error: ${error.message}`);
        next(error);
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug')
            .populate('subcategory', 'name slug')
            .populate('reviews.user', 'firstName lastName avatar');

        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: product,
        });
    } catch (error) {
        logger.error(`Get product error: ${error.message}`);
        next(error);
    }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
    try {
        // Verify category exists
        const category = await Category.findById(req.body.category);
        if (!category) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Category not found',
            });
        }

        // Verify subcategory if provided
        if (req.body.subcategory) {
            const subcategory = await Category.findById(req.body.subcategory);
            if (!subcategory) {
                return res.status(404).json({
                    statusCode: 404,
                    success: false,
                    message: 'Subcategory not found',
                });
            }
        }

        const product = await Product.create(req.body);

        logger.info(`Product created: ${product.name} by ${req.user.email}`);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (error) {
        logger.error(`Create product error: ${error.message}`);
        next(error);
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        // Verify category if being updated
        if (req.body.category) {
            const category = await Category.findById(req.body.category);
            if (!category) {
                return res.status(404).json({
                    statusCode: 404,
                    success: false,
                    message: 'Category not found',
                });
            }
        }

        // Verify subcategory if being updated
        if (req.body.subcategory) {
            const subcategory = await Category.findById(req.body.subcategory);
            if (!subcategory) {
                return res.status(404).json({
                    statusCode: 404,
                    success: false,
                    message: 'Subcategory not found',
                });
            }
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        logger.info(`Product updated: ${product.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Product updated successfully',
            data: product,
        });
    } catch (error) {
        logger.error(`Update product error: ${error.message}`);
        next(error);
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        // Soft delete - just mark as inactive
        product.isActive = false;
        await product.save();

        logger.info(`Product deleted: ${product.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error) {
        logger.error(`Delete product error: ${error.message}`);
        next(error);
    }
};

// @desc    Add product review
// @route   POST /api/products/:id/reviews
// @access  Private
exports.addReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        // Check if user already reviewed
        const existingReview = product.reviews.find(
            (review) => review.user.toString() === req.user.id
        );

        if (existingReview) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'You have already reviewed this product',
            });
        }

        // Add review
        product.reviews.push({
            user: req.user.id,
            rating,
            comment,
        });

        // Update average rating
        product.updateRating();
        await product.save();

        logger.info(`Review added for product: ${product.name} by ${req.user.email}`);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: 'Review added successfully',
            data: product,
        });
    } catch (error) {
        logger.error(`Add review error: ${error.message}`);
        next(error);
    }
};

// @desc    Update stock
// @route   PUT /api/products/:id/stock
// @access  Private/Admin/StoreManager
exports.updateStock = async (req, res, next) => {
    try {
        const { stock } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        product.stock = stock;
        await product.save();

        logger.info(`Stock updated for product: ${product.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Stock updated successfully',
            data: product,
        });
    } catch (error) {
        logger.error(`Update stock error: ${error.message}`);
        next(error);
    }
};

// @desc    Get low stock products
// @route   GET /api/products/low-stock
// @access  Private/Admin/StoreManager
exports.getLowStockProducts = async (req, res, next) => {
    try {
        const products = await Product.find({
            isActive: true,
            $expr: { $lte: ['$stock', '$lowStockThreshold'] },
        })
            .populate('category', 'name')
            .sort('stock');

        res.status(200).json({
            statusCode: 200,
            success: true,
            count: products.length,
            data: products,
        });
    } catch (error) {
        logger.error(`Get low stock products error: ${error.message}`);
        next(error);
    }
};
