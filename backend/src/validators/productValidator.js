const Joi = require('joi');

// Create product validation schema
exports.createProductSchema = Joi.object({
    name: Joi.string().trim().max(200).required().messages({
        'string.empty': 'Product name is required',
        'string.max': 'Product name cannot exceed 200 characters',
    }),
    description: Joi.string().max(2000).required().messages({
        'string.empty': 'Product description is required',
        'string.max': 'Description cannot exceed 2000 characters',
    }),
    shortDescription: Joi.string().max(500).optional(),
    sku: Joi.string().uppercase().trim().required().messages({
        'string.empty': 'SKU is required',
    }),
    barcode: Joi.string().optional(),
    category: Joi.string().required().messages({
        'string.empty': 'Category is required',
    }),
    subcategory: Joi.string().optional(),
    price: Joi.number().min(0).required().messages({
        'number.base': 'Price must be a number',
        'number.min': 'Price cannot be negative',
        'any.required': 'Price is required',
    }),
    costPrice: Joi.number().min(0).optional(),
    discount: Joi.number().min(0).max(100).default(0),
    discountType: Joi.string().valid('percentage', 'fixed').default('percentage'),
    taxRate: Joi.number().min(0).default(0),
    stock: Joi.number().min(0).required().messages({
        'number.base': 'Stock must be a number',
        'number.min': 'Stock cannot be negative',
        'any.required': 'Stock quantity is required',
    }),
    lowStockThreshold: Joi.number().min(0).default(10),
    unit: Joi.string().valid('kg', 'g', 'l', 'ml', 'piece', 'pack', 'dozen').default('piece'),
    unitValue: Joi.number().min(0).default(1),
    brand: Joi.string().trim().optional(),
    manufacturer: Joi.string().trim().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    specifications: Joi.array().items(
        Joi.object({
            key: Joi.string().required(),
            value: Joi.string().required(),
        })
    ).optional(),
    isFeatured: Joi.boolean().default(false),
    isActive: Joi.boolean().default(true),
    isAvailable: Joi.boolean().default(true),
    metaTitle: Joi.string().optional(),
    metaDescription: Joi.string().optional(),
    metaKeywords: Joi.array().items(Joi.string()).optional(),
});

// Update product validation schema
exports.updateProductSchema = Joi.object({
    name: Joi.string().trim().max(200).optional(),
    description: Joi.string().max(2000).optional(),
    shortDescription: Joi.string().max(500).optional(),
    sku: Joi.string().uppercase().trim().optional(),
    barcode: Joi.string().optional(),
    category: Joi.string().optional(),
    subcategory: Joi.string().optional(),
    price: Joi.number().min(0).optional(),
    costPrice: Joi.number().min(0).optional(),
    discount: Joi.number().min(0).max(100).optional(),
    discountType: Joi.string().valid('percentage', 'fixed').optional(),
    taxRate: Joi.number().min(0).optional(),
    stock: Joi.number().min(0).optional(),
    lowStockThreshold: Joi.number().min(0).optional(),
    unit: Joi.string().valid('kg', 'g', 'l', 'ml', 'piece', 'pack', 'dozen').optional(),
    unitValue: Joi.number().min(0).optional(),
    brand: Joi.string().trim().optional(),
    manufacturer: Joi.string().trim().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    specifications: Joi.array().items(
        Joi.object({
            key: Joi.string().required(),
            value: Joi.string().required(),
        })
    ).optional(),
    isFeatured: Joi.boolean().optional(),
    isActive: Joi.boolean().optional(),
    isAvailable: Joi.boolean().optional(),
    metaTitle: Joi.string().optional(),
    metaDescription: Joi.string().optional(),
    metaKeywords: Joi.array().items(Joi.string()).optional(),
});

// Add review validation schema
exports.addReviewSchema = Joi.object({
    rating: Joi.number().min(1).max(5).required().messages({
        'number.base': 'Rating must be a number',
        'number.min': 'Rating must be at least 1',
        'number.max': 'Rating cannot exceed 5',
        'any.required': 'Rating is required',
    }),
    comment: Joi.string().max(500).optional(),
});

// Query validation schema
exports.productQuerySchema = Joi.object({
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
    sort: Joi.string().valid('name', '-name', 'price', '-price', 'createdAt', '-createdAt', 'ratings.average', '-ratings.average').default('-createdAt'),
    category: Joi.string().optional(),
    subcategory: Joi.string().optional(),
    minPrice: Joi.number().min(0).optional(),
    maxPrice: Joi.number().min(0).optional(),
    search: Joi.string().optional(),
    isFeatured: Joi.boolean().optional(),
    isAvailable: Joi.boolean().optional(),
});
