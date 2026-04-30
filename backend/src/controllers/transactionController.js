const Transaction = require('../models/Transaction');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// Get all transactions for user with filtering and pagination
exports.getAllTransactions = catchAsync(async (req, res, next) => {
    const { startDate, endDate, type, categoryId, page = 1, limit = 20 } = req.query;

    const query = { userId: req.user._id };

    // Filtering
    if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
    }

    if (type) query.type = type;
    if (categoryId) query.categoryId = categoryId;

    // Pagination logic
    const skip = (page - 1) * limit;

    const transactions = await Transaction.find(query)
        .populate({ path: 'categoryId', select: 'name color type' })
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
        status: 'success',
        results: transactions.length,
        pagination: {
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit),
        },
        data: {
            transactions,
        },
    });
});

exports.createTransaction = catchAsync(async (req, res, next) => {
    const { categoryId, amount, type, date, description } = req.body;

    if (!categoryId || !amount || !type || !date) {
        return next(new AppError('Please provide category, amount, type, and date', 400));
    }

    const newTransaction = await Transaction.create({
        userId: req.user._id,
        categoryId,
        amount,
        type,
        date,
        description,
    });

    res.status(201).json({
        status: 'success',
        data: {
            transaction: newTransaction,
        },
    });
});

exports.getTransaction = catchAsync(async (req, res, next) => {
    const transaction = await Transaction.findOne({
        _id: req.params.id,
        userId: req.user._id,
    }).populate({ path: 'categoryId', select: 'name color type' });

    if (!transaction) {
        return next(new AppError('No transaction found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            transaction,
        },
    });
});

exports.updateTransaction = catchAsync(async (req, res, next) => {
    // Ensure users can't modify the core ownership via this route
    const filteredBody = {
        categoryId: req.body.categoryId,
        amount: req.body.amount,
        type: req.body.type,
        date: req.body.date,
        description: req.body.description,
    };

    // Remove undefined fields
    Object.keys(filteredBody).forEach(key => filteredBody[key] === undefined && delete filteredBody[key]);

    const transaction = await Transaction.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        filteredBody,
        {
            new: true,
            runValidators: true,
        }
    );

    if (!transaction) {
        return next(new AppError('No transaction found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            transaction,
        },
    });
});

exports.deleteTransaction = catchAsync(async (req, res, next) => {
    const transaction = await Transaction.findOneAndDelete({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!transaction) {
        return next(new AppError('No transaction found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null,
    });
});
