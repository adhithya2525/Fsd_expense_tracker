const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Expense must belong to a user'],
            index: true,
        },
        title: {
            type: String,
            required: [true, 'Expense must have a title'],
            trim: true,
            maxlength: 100,
        },
        amount: {
            type: Number,
            required: [true, 'Expense must have an amount'],
            min: [0, 'Amount cannot be negative'],
        },
        category: {
            type: String, // Storing category directly as string to simplify schema per requirements
            required: [true, 'Expense must have a category'],
            index: true,
        },
        date: {
            type: Date,
            required: [true, 'Expense must have a date'],
            index: true,
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 500,
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes required by architecture
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

const Expense = mongoose.model('Expense', expenseSchema);
module.exports = Expense;
