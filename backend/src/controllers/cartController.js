const Cart = require('../models/Cart');
const Product = require('../models/Product');
const logger = require('../config/logger');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

        if (!cart) {
            cart = await Cart.create({ user: req.user.id, items: [] });
        }

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: cart,
        });
    } catch (error) {
        logger.error(`Get cart error: ${error.message}`);
        next(error);
    }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
exports.addToCart = async (req, res, next) => {
    try {
        const { productId, quantity = 1 } = req.body;

        // Verify product exists and is available
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        if (!product.isAvailable || !product.isActive) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'Product is not available',
            });
        }

        // Check stock
        if (product.stock < quantity) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: `Only ${product.stock} items available in stock`,
            });
        }

        // Get or create cart
        let cart = await Cart.findOne({ user: req.user.id });
        if (!cart) {
            cart = await Cart.create({ user: req.user.id, items: [] });
        }

        // Add item to cart
        await cart.addItem(
            productId,
            quantity,
            product.price,
            product.discount,
            product.finalPrice
        );

        // Populate cart items
        cart = await Cart.findById(cart._id).populate('items.product');

        logger.info(`Item added to cart: ${product.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Item added to cart',
            data: cart,
        });
    } catch (error) {
        logger.error(`Add to cart error: ${error.message}`);
        next(error);
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:productId
// @access  Private
exports.updateCartItem = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        // Verify product and stock
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Product not found',
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: `Only ${product.stock} items available in stock`,
            });
        }

        // Get cart
        let cart = await Cart.findOne({ user: req.user.id });
        if (!cart) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Cart not found',
            });
        }

        // Update quantity
        await cart.updateItemQuantity(productId, quantity);

        // Populate cart items
        cart = await Cart.findById(cart._id).populate('items.product');

        logger.info(`Cart item updated: ${product.name} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Cart updated',
            data: cart,
        });
    } catch (error) {
        logger.error(`Update cart item error: ${error.message}`);
        next(error);
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:productId
// @access  Private
exports.removeFromCart = async (req, res, next) => {
    try {
        const { productId } = req.params;

        let cart = await Cart.findOne({ user: req.user.id });
        if (!cart) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Cart not found',
            });
        }

        await cart.removeItem(productId);

        // Populate cart items
        cart = await Cart.findById(cart._id).populate('items.product');

        logger.info(`Item removed from cart by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Item removed from cart',
            data: cart,
        });
    } catch (error) {
        logger.error(`Remove from cart error: ${error.message}`);
        next(error);
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ user: req.user.id });
        if (!cart) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Cart not found',
            });
        }

        await cart.clearCart();

        logger.info(`Cart cleared by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Cart cleared',
            data: cart,
        });
    } catch (error) {
        logger.error(`Clear cart error: ${error.message}`);
        next(error);
    }
};

// @desc    Apply coupon
// @route   POST /api/cart/coupon
// @access  Private
exports.applyCoupon = async (req, res, next) => {
    try {
        const { couponCode } = req.body;

        let cart = await Cart.findOne({ user: req.user.id });
        if (!cart) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Cart not found',
            });
        }

        // TODO: Implement coupon validation logic
        // For now, apply a fixed 10% discount
        const discountPercentage = 10;
        cart.couponCode = couponCode;
        cart.couponDiscount = (cart.totals.subtotal * discountPercentage) / 100;
        await cart.save();

        // Populate cart items
        cart = await Cart.findById(cart._id).populate('items.product');

        logger.info(`Coupon applied: ${couponCode} by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Coupon applied successfully',
            data: cart,
        });
    } catch (error) {
        logger.error(`Apply coupon error: ${error.message}`);
        next(error);
    }
};

// @desc    Remove coupon
// @route   DELETE /api/cart/coupon
// @access  Private
exports.removeCoupon = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ user: req.user.id });
        if (!cart) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Cart not found',
            });
        }

        cart.couponCode = undefined;
        cart.couponDiscount = 0;
        await cart.save();

        // Populate cart items
        cart = await Cart.findById(cart._id).populate('items.product');

        logger.info(`Coupon removed by ${req.user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Coupon removed',
            data: cart,
        });
    } catch (error) {
        logger.error(`Remove coupon error: ${error.message}`);
        next(error);
    }
};
