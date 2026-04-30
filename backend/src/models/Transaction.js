const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Transaction must belong to a user'],
            index: true,
        },
        categoryId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Category',
            required: [true, 'Transaction must have a category'],
        },
        amount: {
            type: Number,
            required: [true, 'Transaction must have an amount'],
            // Assuming amount is stored in cents/smallest unit, but we will handle it in the controller/frontend
            min: [0, 'Amount cannot be negative'],
        },
        type: {
            type: String,
            enum: ['INCOME', 'EXPENSE'],
            required: [true, 'Transaction must have a type'],
        },
        date: {
            type: Date,
            required: [true, 'Transaction must have a date'],
            index: true,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 100,
            default: '',
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Compound index for high-performance monthly analytics queries
transactionSchema.index({ userId: 1, date: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
module.exports = Transaction;
