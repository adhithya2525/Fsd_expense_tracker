const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Category must belong to a user'],
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Category must have a name'],
            trim: true,
            maxlength: 30,
        },
        type: {
            type: String,
            enum: ['INCOME', 'EXPENSE'],
            required: [true, 'Category must have a type (INCOME or EXPENSE)'],
        },
        color: {
            type: String,
            default: '#000000',
        },
        isDefault: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for fast filtering user's categories by type
categorySchema.index({ userId: 1, type: 1 });

const Category = mongoose.model('Category', categorySchema);
module.exports = Category;
