const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide product name'],
            trim: true,
            maxlength: [200, 'Product name cannot exceed 200 characters'],
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        description: {
            type: String,
            required: [true, 'Please provide product description'],
            maxlength: [2000, 'Description cannot exceed 2000 characters'],
        },
        shortDescription: {
            type: String,
            maxlength: [500, 'Short description cannot exceed 500 characters'],
        },
        sku: {
            type: String,
            required: [true, 'Please provide SKU'],
            unique: true,
            uppercase: true,
        },
        barcode: {
            type: String,
            unique: true,
            sparse: true,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Please provide category'],
        },
        subcategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
        },
        price: {
            type: Number,
            required: [true, 'Please provide price'],
            min: [0, 'Price cannot be negative'],
        },
        costPrice: {
            type: Number,
            min: [0, 'Cost price cannot be negative'],
        },
        discount: {
            type: Number,
            default: 0,
            min: [0, 'Discount cannot be negative'],
            max: [100, 'Discount cannot exceed 100%'],
        },
        discountType: {
            type: String,
            enum: ['percentage', 'fixed'],
            default: 'percentage',
        },
        finalPrice: {
            type: Number,
        },
        taxRate: {
            type: Number,
            default: 0,
            min: [0, 'Tax rate cannot be negative'],
        },
        stock: {
            type: Number,
            required: [true, 'Please provide stock quantity'],
            min: [0, 'Stock cannot be negative'],
            default: 0,
        },
        lowStockThreshold: {
            type: Number,
            default: 10,
        },
        unit: {
            type: String,
            required: [true, 'Please provide unit'],
            enum: ['kg', 'g', 'l', 'ml', 'piece', 'pack', 'dozen'],
            default: 'piece',
        },
        unitValue: {
            type: Number,
            default: 1,
        },
        images: [
            {
                url: {
                    type: String,
                    required: true,
                },
                alt: {
                    type: String,
                },
                isPrimary: {
                    type: Boolean,
                    default: false,
                },
            },
        ],
        brand: {
            type: String,
            trim: true,
        },
        manufacturer: {
            type: String,
            trim: true,
        },
        tags: [String],
        specifications: [
            {
                key: String,
                value: String,
            },
        ],
        ratings: {
            average: {
                type: Number,
                default: 0,
                min: 0,
                max: 5,
            },
            count: {
                type: Number,
                default: 0,
            },
        },
        reviews: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                    required: true,
                },
                rating: {
                    type: Number,
                    required: true,
                    min: 1,
                    max: 5,
                },
                comment: {
                    type: String,
                    maxlength: [500, 'Review cannot exceed 500 characters'],
                },
                createdAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        isFeatured: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        metaTitle: String,
        metaDescription: String,
        metaKeywords: [String],
    },
    {
        timestamps: true,
    }
);

// Indexes for faster queries
productSchema.index({ slug: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ category: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ 'ratings.average': -1 });
productSchema.index({ isActive: 1, isAvailable: 1 });

// Generate slug from name before saving
productSchema.pre('save', function (next) {
    if (this.isModified('name')) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});

// Calculate final price before saving
productSchema.pre('save', function (next) {
    if (this.isModified('price') || this.isModified('discount')) {
        if (this.discountType === 'percentage') {
            this.finalPrice = this.price - (this.price * this.discount) / 100;
        } else {
            this.finalPrice = this.price - this.discount;
        }
        this.finalPrice = Math.max(0, this.finalPrice);
    }
    next();
});

// Update average rating
productSchema.methods.updateRating = function () {
    if (this.reviews.length === 0) {
        this.ratings.average = 0;
        this.ratings.count = 0;
    } else {
        const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
        this.ratings.average = sum / this.reviews.length;
        this.ratings.count = this.reviews.length;
    }
};

// Check if product is low in stock
productSchema.virtual('isLowStock').get(function () {
    return this.stock <= this.lowStockThreshold;
});

// Check if product is out of stock
productSchema.virtual('isOutOfStock').get(function () {
    return this.stock === 0;
});

module.exports = mongoose.model('Product', productSchema);
