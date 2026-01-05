const Joi = require('joi');

// Create order validation schema
exports.createOrderSchema = Joi.object({
    items: Joi.array().items(
        Joi.object({
            product: Joi.string().required().messages({
                'string.empty': 'Product ID is required',
            }),
            quantity: Joi.number().min(1).required().messages({
                'number.min': 'Quantity must be at least 1',
                'any.required': 'Quantity is required',
            }),
        })
    ).min(1).required().messages({
        'array.min': 'At least one item is required',
        'any.required': 'Order items are required',
    }),
    shippingAddress: Joi.object({
        firstName: Joi.string().required().messages({
            'string.empty': 'First name is required',
        }),
        lastName: Joi.string().required().messages({
            'string.empty': 'Last name is required',
        }),
        email: Joi.string().email().required().messages({
            'string.empty': 'Email is required',
            'string.email': 'Please provide a valid email',
        }),
        phone: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
            'string.empty': 'Phone is required',
            'string.pattern.base': 'Please provide a valid 10-digit phone number',
        }),
        street: Joi.string().required().messages({
            'string.empty': 'Street address is required',
        }),
        city: Joi.string().required().messages({
            'string.empty': 'City is required',
        }),
        state: Joi.string().required().messages({
            'string.empty': 'State is required',
        }),
        zipCode: Joi.string().required().messages({
            'string.empty': 'ZIP code is required',
        }),
        country: Joi.string().default('USA'),
    }).required(),
    billingAddress: Joi.object({
        firstName: Joi.string().optional(),
        lastName: Joi.string().optional(),
        email: Joi.string().email().optional(),
        phone: Joi.string().pattern(/^[0-9]{10}$/).optional(),
        street: Joi.string().optional(),
        city: Joi.string().optional(),
        state: Joi.string().optional(),
        zipCode: Joi.string().optional(),
        country: Joi.string().optional(),
    }).optional(),
    sameAsShipping: Joi.boolean().default(true),
    paymentMethod: Joi.string().valid('card', 'cash', 'upi').default('card'),
    couponCode: Joi.string().uppercase().optional(),
    notes: Joi.object({
        customer: Joi.string().optional(),
    }).optional(),
});

// Update order status validation schema
exports.updateOrderStatusSchema = Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned').required().messages({
        'any.only': 'Invalid order status',
        'any.required': 'Order status is required',
    }),
    note: Joi.string().optional(),
    tracking: Joi.object({
        carrier: Joi.string().optional(),
        trackingNumber: Joi.string().optional(),
        trackingUrl: Joi.string().uri().optional(),
        estimatedDelivery: Joi.date().optional(),
    }).optional(),
});

// Cancel order validation schema
exports.cancelOrderSchema = Joi.object({
    reason: Joi.string().max(500).required().messages({
        'string.empty': 'Cancellation reason is required',
        'string.max': 'Reason cannot exceed 500 characters',
    }),
});

// Order query validation schema
exports.orderQuerySchema = Joi.object({
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
    sort: Joi.string().valid('createdAt', '-createdAt', 'totals.total', '-totals.total').default('-createdAt'),
    status: Joi.string().valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned').optional(),
    paymentStatus: Joi.string().valid('pending', 'paid', 'failed', 'refunded').optional(),
    startDate: Joi.date().optional(),
    endDate: Joi.date().optional(),
});
