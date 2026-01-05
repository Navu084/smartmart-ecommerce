const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
            required: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            default: 'USD',
            uppercase: true,
        },
        paymentMethod: {
            type: String,
            enum: ['card', 'cash', 'upi'],
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'],
            default: 'pending',
        },
        stripePaymentIntentId: {
            type: String,
            sparse: true,
        },
        stripeCustomerId: {
            type: String,
        },
        transactionId: {
            type: String,
            unique: true,
            sparse: true,
        },
        paymentDetails: {
            cardBrand: String,
            cardLast4: String,
            cardExpMonth: Number,
            cardExpYear: Number,
            receiptUrl: String,
        },
        refund: {
            amount: Number,
            reason: String,
            refundedAt: Date,
            refundId: String,
        },
        metadata: {
            type: Map,
            of: String,
        },
        failureMessage: String,
        paidAt: Date,
    },
    {
        timestamps: true,
    }
);

// Indexes for faster queries
paymentSchema.index({ order: 1 });
paymentSchema.index({ user: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ stripePaymentIntentId: 1 });
paymentSchema.index({ transactionId: 1 });

// Generate transaction ID before saving
paymentSchema.pre('save', async function (next) {
    if (!this.transactionId && this.status === 'succeeded') {
        const date = new Date();
        const timestamp = date.getTime();
        const random = Math.floor(Math.random() * 10000);
        this.transactionId = `TXN-${timestamp}-${random}`;
    }
    next();
});

// Method to mark payment as succeeded
paymentSchema.methods.markAsSucceeded = async function (paymentIntent) {
    this.status = 'succeeded';
    this.paidAt = new Date();
    this.stripePaymentIntentId = paymentIntent.id;

    if (paymentIntent.charges && paymentIntent.charges.data.length > 0) {
        const charge = paymentIntent.charges.data[0];
        this.paymentDetails = {
            cardBrand: charge.payment_method_details?.card?.brand,
            cardLast4: charge.payment_method_details?.card?.last4,
            cardExpMonth: charge.payment_method_details?.card?.exp_month,
            cardExpYear: charge.payment_method_details?.card?.exp_year,
            receiptUrl: charge.receipt_url,
        };
    }

    await this.save();
    return this;
};

// Method to mark payment as failed
paymentSchema.methods.markAsFailed = async function (errorMessage) {
    this.status = 'failed';
    this.failureMessage = errorMessage;
    await this.save();
    return this;
};

// Method to process refund
paymentSchema.methods.processRefund = async function (amount, reason) {
    this.status = 'refunded';
    this.refund = {
        amount: amount || this.amount,
        reason,
        refundedAt: new Date(),
    };
    await this.save();
    return this;
};

module.exports = mongoose.model('Payment', paymentSchema);
