const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// Get all budgets for the current user and calculate usage
exports.getBudgets = catchAsync(async (req, res, next) => {
    const { month, year } = req.query;
    const currentMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const budgets = await Budget.find({
        userId: req.user._id,
        month: currentMonth,
        year: currentYear
    });

    // Calculate usage for each budget
    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0, 23, 59, 59);

    const expenses = await Expense.aggregate([
        {
            $match: {
                userId: req.user._id,
                date: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: '$category',
                totalSpent: { $sum: '$amount' }
            }
        }
    ]);

    const expensesMap = expenses.reduce((acc, curr) => {
        acc[curr._id] = curr.totalSpent;
        return acc;
    }, {});

    const budgetsWithUsage = budgets.map(budget => {
        const spent = expensesMap[budget.category] || 0;
        const progress = Math.min((spent / budget.limit) * 100, 100);
        const isExceeded = spent > budget.limit;
        const isWarning = progress >= 80 && !isExceeded;

        return {
            ...budget.toObject(),
            spent,
            progress: parseFloat(progress.toFixed(2)),
            isExceeded,
            isWarning
        };
    });

    res.status(200).json({
        status: 'success',
        results: budgetsWithUsage.length,
        data: {
            budgets: budgetsWithUsage
        }
    });
});

exports.createBudget = catchAsync(async (req, res, next) => {
    const { category, month, year, limit } = req.body;

    if (!category || !month || !year || limit === undefined) {
        return next(new AppError('Please provide category, month, year, and limit', 400));
    }

    // Check if budget already exists
    const existingBudget = await Budget.findOne({
        userId: req.user._id,
        category,
        month,
        year
    });

    if (existingBudget) {
        return next(new AppError('A budget for this category and month already exists.', 400));
    }

    const budget = await Budget.create({
        userId: req.user._id,
        category,
        month,
        year,
        limit
    });

    res.status(201).json({
        status: 'success',
        data: { budget }
    });
});

exports.updateBudget = catchAsync(async (req, res, next) => {
    const { limit } = req.body;

    if (limit === undefined || limit < 0) {
        return next(new AppError('Please provide a valid positive limit', 400));
    }

    const budget = await Budget.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        { limit },
        { new: true, runValidators: true }
    );

    if (!budget) {
        return next(new AppError('No budget found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { budget }
    });
});

exports.deleteBudget = catchAsync(async (req, res, next) => {
    const budget = await Budget.findOneAndDelete({
        _id: req.params.id,
        userId: req.user._id
    });

    if (!budget) {
        return next(new AppError('No budget found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null
    });
});
