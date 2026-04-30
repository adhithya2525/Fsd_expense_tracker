const Expense = require('../models/Expense');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// Get all expenses with filtering, search, and server-side pagination
exports.getAllExpenses = catchAsync(async (req, res, next) => {
    const { startDate, endDate, category, minAmount, maxAmount, search, page = 1, limit = 10 } = req.query;

    const query = { userId: req.user._id };

    // Filtering Options
    if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
    }

    if (category) query.category = category;

    if (minAmount || maxAmount) {
        query.amount = {};
        if (minAmount) query.amount.$gte = Number(minAmount);
        if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    if (search) {
        query.title = { $regex: search, $options: 'i' };
    }

    // Pagination logic
    const skip = (page - 1) * limit;

    const expenses = await Expense.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    const total = await Expense.countDocuments(query);

    res.status(200).json({
        status: 'success',
        results: expenses.length,
        pagination: {
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit),
            limit: parseInt(limit)
        },
        data: {
            expenses,
        },
    });
});

exports.createExpense = catchAsync(async (req, res, next) => {
    const { title, amount, category, date, notes } = req.body;

    if (!title || !amount || !category || !date) {
        return next(new AppError('Please provide title, amount, category, and date', 400));
    }

    const newExpense = await Expense.create({
        userId: req.user._id,
        title,
        amount,
        category,
        date,
        notes,
    });

    res.status(201).json({
        status: 'success',
        data: {
            expense: newExpense,
        },
    });
});

exports.getExpense = catchAsync(async (req, res, next) => {
    const expense = await Expense.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!expense) {
        return next(new AppError('No expense found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            expense,
        },
    });
});

exports.updateExpense = catchAsync(async (req, res, next) => {
    const filteredBody = {
        title: req.body.title,
        amount: req.body.amount,
        category: req.body.category,
        date: req.body.date,
        notes: req.body.notes,
    };

    // Remove undefined fields to not overwrite with nulls
    Object.keys(filteredBody).forEach(key => filteredBody[key] === undefined && delete filteredBody[key]);

    const expense = await Expense.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        filteredBody,
        {
            new: true,
            runValidators: true,
        }
    );

    if (!expense) {
        return next(new AppError('No expense found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            expense,
        },
    });
});

exports.deleteExpense = catchAsync(async (req, res, next) => {
    const expense = await Expense.findOneAndDelete({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!expense) {
        return next(new AppError('No expense found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null,
    });
});
