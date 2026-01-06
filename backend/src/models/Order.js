const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
                },
                name: {
                    type: String,
                    required: true,
                },
                sku: {
                    type: String,
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                price: {
                    type: Number,
                    required: true,
                },
                discount: {
                    type: Number,
                    default: 0,
                },
                finalPrice: {
                    type: Number,
                    required: true,
                },
                subtotal: {
                    type: Number,
                    required: true,
                },
            },
        ],
        shippingAddress: {
            firstName: {
                type: String,
                required: true,
            },
            lastName: {
                type: String,
                required: true,
            },
            email: {
                type: String,
                required: true,
            },
            phone: {
                type: String,
                required: true,
            },
            street: {
                type: String,
                required: true,
            },
            city: {
                type: String,
                required: true,
            },
            state: {
                type: String,
                required: true,
            },
            zipCode: {
                type: String,
                required: true,
            },
            country: {
                type: String,
                required: true,
                default: 'USA',
            },
        },
        billingAddress: {
            firstName: String,
            lastName: String,
            email: String,
            phone: String,
            street: String,
            city: String,
            state: String,
            zipCode: String,
            country: String,
        },
        sameAsShipping: {
            type: Boolean,
            default: true,
        },
        totals: {
            subtotal: {
                type: Number,
                required: true,
            },
            discount: {
                type: Number,
                default: 0,
            },
            tax: {
                type: Number,
                required: true,
            },
            shipping: {
                type: Number,
                default: 0,
            },
            total: {
                type: Number,
                required: true,
            },
        },
        couponCode: {
            type: String,
            uppercase: true,
        },
        couponDiscount: {
            type: Number,
            default: 0,
        },
        paymentMethod: {
            type: String,
            enum: ['card', 'cash', 'upi'],
            default: 'card',
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid', 'failed', 'refunded'],
            default: 'pending',
        },
        paymentDetails: {
            transactionId: String,
            paymentIntentId: String,
            paidAt: Date,
        },
        orderStatus: {
            type: String,
            enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
            default: 'pending',
        },
        statusHistory: [
            {
                status: {
                    type: String,
                    required: true,
                },
                timestamp: {
                    type: Date,
                    default: Date.now,
                },
                note: String,
                updatedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                },
            },
        ],
        tracking: {
            carrier: String,
            trackingNumber: String,
            trackingUrl: String,
            estimatedDelivery: Date,
        },
        notes: {
            customer: String,
            admin: String,
        },
        deliveredAt: Date,
        cancelledAt: Date,
        cancellationReason: String,
    },
    {
        timestamps: true,
    }
);

// Indexes for faster queries
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

// Generate order number before saving
orderSchema.pre('save', async function (next) {
    if (!this.orderNumber) {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        // Count orders today
        const count = await this.constructor.countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999)),
            },
        });

        this.orderNumber = `ORD-${year}${month}${day}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

// Add status to history before saving
orderSchema.pre('save', function (next) {
    if (this.isModified('orderStatus')) {
        this.statusHistory.push({
            status: this.orderStatus,
            timestamp: new Date(),
        });
    }
    next();
});

// Method to update order status
orderSchema.methods.updateStatus = async function (status, note, updatedBy) {
    this.orderStatus = status;

    if (status === 'delivered') {
        this.deliveredAt = new Date();
    } else if (status === 'cancelled') {
        this.cancelledAt = new Date();
    }

    this.statusHistory.push({
        status,
        timestamp: new Date(),
        note,
        updatedBy,
    });

    await this.save();
    return this;
};

// Method to update payment status
orderSchema.methods.updatePaymentStatus = async function (status, details) {
    this.paymentStatus = status;

    if (status === 'paid') {
        this.paymentDetails = {
            ...this.paymentDetails,
            ...details,
            paidAt: new Date(),
        };
    }

    await this.save();
    return this;
};

module.exports = mongoose.model('Order', orderSchema);
