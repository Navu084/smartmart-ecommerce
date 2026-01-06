const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: [1, 'Quantity must be at least 1'],
                    default: 1,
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
        totals: {
            subtotal: {
                type: Number,
                default: 0,
            },
            discount: {
                type: Number,
                default: 0,
            },
            tax: {
                type: Number,
                default: 0,
            },
            shipping: {
                type: Number,
                default: 0,
            },
            total: {
                type: Number,
                default: 0,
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
    },
    {
        timestamps: true,
    }
);

// Index for faster queries
cartSchema.index({ user: 1 });

// Calculate cart totals before saving
cartSchema.pre('save', function (next) {
    // Calculate subtotal
    this.totals.subtotal = this.items.reduce((sum, item) => {
        item.subtotal = item.finalPrice * item.quantity;
        return sum + item.subtotal;
    }, 0);

    // Calculate total discount
    this.totals.discount = this.items.reduce((sum, item) => {
        return sum + (item.price - item.finalPrice) * item.quantity;
    }, 0);

    // Add coupon discount
    this.totals.discount += this.couponDiscount;

    // Calculate tax (assuming 10% tax rate, can be customized)
    this.totals.tax = this.totals.subtotal * 0.1;

    // Calculate total
    this.totals.total = this.totals.subtotal + this.totals.tax + this.totals.shipping - this.couponDiscount;

    next();
});

// Method to add item to cart
cartSchema.methods.addItem = async function (productId, quantity, price, discount, finalPrice) {
    const existingItem = this.items.find(
        (item) => item.product.toString() === productId.toString()
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        this.items.push({
            product: productId,
            quantity,
            price,
            discount,
            finalPrice,
        });
    }

    await this.save();
    return this;
};

// Method to update item quantity
cartSchema.methods.updateItemQuantity = async function (productId, quantity) {
    const item = this.items.find(
        (item) => item.product.toString() === productId.toString()
    );

    if (!item) {
        throw new Error('Item not found in cart');
    }

    if (quantity <= 0) {
        this.items = this.items.filter(
            (item) => item.product.toString() !== productId.toString()
        );
    } else {
        item.quantity = quantity;
    }

    await this.save();
    return this;
};

// Method to remove item from cart
cartSchema.methods.removeItem = async function (productId) {
    this.items = this.items.filter(
        (item) => item.product.toString() !== productId.toString()
    );

    await this.save();
    return this;
};

// Method to clear cart
cartSchema.methods.clearCart = async function () {
    this.items = [];
    this.couponCode = undefined;
    this.couponDiscount = 0;
    await this.save();
    return this;
};

module.exports = mongoose.model('Cart', cartSchema);
