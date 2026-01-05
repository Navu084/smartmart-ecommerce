const Category = require('../models/Category');
const logger = require('../config/logger');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
    try {
        const { parentOnly } = req.query;

        const query = { isActive: true };
        if (parentOnly === 'true') {
            query.parentCategory = null;
        }

        const categories = await Category.find(query)
            .populate('parentCategory', 'name slug')
            .sort('displayOrder name');

        res.status(200).json({
            statusCode: 200,
            success: true,
            count: categories.length,
            data: categories,
        });
    } catch (error) {
        logger.error(`Get categories error: ${error.message}`);
        next(error);
    }
};

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
exports.getCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id)
            .populate('parentCategory', 'name slug');

        if (!category) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Category not found',
            });
        }

        // Get subcategories
        const subcategories = await Category.find({
            parentCategory: category._id,
            isActive: true,
        }).sort('displayOrder name');

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: {
                ...category.toObject(),
                subcategories,
            },
        });
    } catch (error) {
        logger.error(`Get category error: ${error.message}`);
        next(error);
    }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = async (req, res, next) => {
    try {
        const category = await Category.create(req.body);

        logger.info(`Category created: ${category.name} by ${req.user.email}`);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: 'Category created successfully',
            data: category,
        });
    } catch (error) {
        logger.error(`Create category error: ${error.message}`);
        next(error);
    }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res, next) => {
    try {
        let category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Category not found',
            });
        }

        category = await Category.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        logger.info(`Category updated: ${category.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Category updated successfully',
            data: category,
        });
    } catch (error) {
        logger.error(`Update category error: ${error.message}`);
        next(error);
    }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Category not found',
            });
        }

        // Soft delete
        category.isActive = false;
        await category.save();

        logger.info(`Category deleted: ${category.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Category deleted successfully',
        });
    } catch (error) {
        logger.error(`Delete category error: ${error.message}`);
        next(error);
    }
};
