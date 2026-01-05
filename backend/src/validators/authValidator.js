const Joi = require('joi');

// Register validation schema
exports.registerSchema = Joi.object({
    firstName: Joi.string().trim().max(50).required().messages({
        'string.empty': 'First name is required',
        'string.max': 'First name cannot exceed 50 characters',
    }),
    lastName: Joi.string().trim().max(50).required().messages({
        'string.empty': 'Last name is required',
        'string.max': 'Last name cannot exceed 50 characters',
    }),
    email: Joi.string().email().lowercase().trim().required().messages({
        'string.empty': 'Email is required',
        'string.email': 'Please provide a valid email',
    }),
    password: Joi.string().min(8).required().messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 8 characters',
    }),
    phone: Joi.string().pattern(/^[0-9]{10}$/).optional().messages({
        'string.pattern.base': 'Please provide a valid 10-digit phone number',
    }),
});

// Login validation schema
exports.loginSchema = Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
        'string.empty': 'Email is required',
        'string.email': 'Please provide a valid email',
    }),
    password: Joi.string().required().messages({
        'string.empty': 'Password is required',
    }),
});

// Forgot password validation schema
exports.forgotPasswordSchema = Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
        'string.empty': 'Email is required',
        'string.email': 'Please provide a valid email',
    }),
});

// Reset password validation schema
exports.resetPasswordSchema = Joi.object({
    password: Joi.string().min(8).required().messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 8 characters',
    }),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
        'any.only': 'Passwords do not match',
        'string.empty': 'Confirm password is required',
    }),
});

// Update profile validation schema
exports.updateProfileSchema = Joi.object({
    firstName: Joi.string().trim().max(50).optional(),
    lastName: Joi.string().trim().max(50).optional(),
    phone: Joi.string().pattern(/^[0-9]{10}$/).optional().messages({
        'string.pattern.base': 'Please provide a valid 10-digit phone number',
    }),
});

// Change password validation schema
exports.changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required().messages({
        'string.empty': 'Current password is required',
    }),
    newPassword: Joi.string().min(8).required().messages({
        'string.empty': 'New password is required',
        'string.min': 'New password must be at least 8 characters',
    }),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
        'any.only': 'Passwords do not match',
        'string.empty': 'Confirm password is required',
    }),
});

// Add address validation schema
exports.addAddressSchema = Joi.object({
    addressType: Joi.string().valid('home', 'work', 'other').default('home'),
    street: Joi.string().trim().required().messages({
        'string.empty': 'Street address is required',
    }),
    city: Joi.string().trim().required().messages({
        'string.empty': 'City is required',
    }),
    state: Joi.string().trim().required().messages({
        'string.empty': 'State is required',
    }),
    zipCode: Joi.string().trim().required().messages({
        'string.empty': 'ZIP code is required',
    }),
    country: Joi.string().trim().default('USA'),
    isDefault: Joi.boolean().default(false),
});
