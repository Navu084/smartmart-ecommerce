const User = require('../models/User');
const logger = require('../config/logger');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { firstName, lastName, email, password, phone } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'User already exists with this email',
            });
        }

        // Create user
        const user = await User.create({
            firstName,
            lastName,
            email,
            password,
            phone,
        });

        // Generate token
        const token = user.generateAuthToken();

        logger.info(`New user registered: ${email}`);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: 'User registered successfully',
            data: {
                user,
                token,
            },
        });
    } catch (error) {
        logger.error(`Registration error: ${error.message}`);
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                statusCode: 401,
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                statusCode: 401,
                success: false,
                message: 'Your account has been deactivated. Please contact support.',
            });
        }

        // Check password
        const isPasswordMatch = await user.comparePassword(password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                statusCode: 401,
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Generate token
        const token = user.generateAuthToken();

        logger.info(`User logged in: ${email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Login successful',
            data: {
                user: user.toJSON(),
                token,
            },
        });
    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        next(error);
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            statusCode: 200,
            success: true,
            data: user,
        });
    } catch (error) {
        logger.error(`Get me error: ${error.message}`);
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
    try {
        const { firstName, lastName, phone } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { firstName, lastName, phone },
            { new: true, runValidators: true }
        );

        logger.info(`User profile updated: ${user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Profile updated successfully',
            data: user,
        });
    } catch (error) {
        logger.error(`Update profile error: ${error.message}`);
        next(error);
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id).select('+password');

        // Check current password
        const isPasswordMatch = await user.comparePassword(currentPassword);
        if (!isPasswordMatch) {
            return res.status(401).json({
                statusCode: 401,
                success: false,
                message: 'Current password is incorrect',
            });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        logger.info(`Password changed: ${user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Password changed successfully',
        });
    } catch (error) {
        logger.error(`Change password error: ${error.message}`);
        next(error);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'No user found with this email',
            });
        }

        // Generate reset token
        const resetToken = user.generateResetPasswordToken();
        await user.save();

        // Create reset URL
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        // TODO: Send email with reset link
        // For now, just return the token in development
        logger.info(`Password reset requested: ${email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Password reset link sent to your email',
            ...(process.env.NODE_ENV === 'development' && { resetToken, resetUrl }),
        });
    } catch (error) {
        logger.error(`Forgot password error: ${error.message}`);
        next(error);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        // Find user with valid reset token
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: 'Invalid or expired reset token',
            });
        }

        // Update password
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        logger.info(`Password reset successful: ${user.email}`);

        res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Password reset successful',
        });
    } catch (error) {
        logger.error(`Reset password error: ${error.message}`);
        next(error);
    }
};

// @desc    Add address
// @route   POST /api/auth/addresses
// @access  Private
exports.addAddress = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        // If this is set as default, unset other defaults
        if (req.body.isDefault) {
            user.addresses.forEach((addr) => {
                addr.isDefault = false;
            });
        }

        user.addresses.push(req.body);
        await user.save();

        logger.info(`Address added for user: ${user.email}`);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: 'Address added successfully',
            data: user,
        });
    } catch (error) {
        logger.error(`Add address error: ${error.message}`);
        next(error);
    }
};

// @desc    Update address
// @route   PUT /api/auth/addresses/:addressId
// @access  Private
exports.updateAddress = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        const address = user.addresses.id(req.params.addressId);

        if (!address) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: 'Address not found',
            });
        }

        // If this is set as default, unset other defaults
        if (req.body.isDefault) {
            user.addresses.forEach((addr) => {
                addr.isDefault = false;
            });
        }

        Object.assign(address, req.body);
        await user.save();

        logger.info(`Address updated for user: ${user.email}`);

        res.status(200).json({
            success: true,
            message: 'Address updated successfully',
            data: user,
        });
    } catch (error) {
        logger.error(`Update address error: ${error.message}`);
        next(error);
    }
};

// @desc    Delete address
// @route   DELETE /api/auth/addresses/:addressId
// @access  Private
exports.deleteAddress = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        user.addresses = user.addresses.filter(
            (addr) => addr._id.toString() !== req.params.addressId
        );

        await user.save();

        logger.info(`Address deleted for user: ${user.email}`);

        res.status(200).json({
            success: true,
            message: 'Address deleted successfully',
            data: user,
        });
    } catch (error) {
        logger.error(`Delete address error: ${error.message}`);
        next(error);
    }
};
