const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Budget must belong to a user'],
        },
        category: {
            type: String,
            required: [true, 'Budget must have a category'],
            trim: true,
        },
        month: {
            type: Number, // 1-12
            required: [true, 'Budget must have a month'],
            min: 1,
            max: 12,
        },
        year: {
            type: Number,
            required: [true, 'Budget must have a year'],
        },
        limit: {
            type: Number,
            required: [true, 'Budget must have a limit amount'],
            min: [0, 'Limit cannot be negative'],
        },
    },
    {
        timestamps: true,
    }
);

// High-performance compound index for dashboard analytics and avoiding duplicates
budgetSchema.index({ userId: 1, category: 1, month: 1, year: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);
module.exports = Budget;
