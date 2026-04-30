const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const catchAsync = require('../utils/catchAsync');
const mongoose = require('mongoose');

exports.getAnalyticsSummary = catchAsync(async (req, res, next) => {
    const { startDate, endDate } = req.query;

    const matchStage = { userId: req.user._id };
    if (startDate || endDate) {
        matchStage.date = {};
        if (startDate) matchStage.date.$gte = new Date(startDate);
        if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    // 1. Total expenses
    const totalExpenseAgg = await Expense.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: null,
                totalAmount: { $sum: '$amount' },
            },
        },
    ]);
    const totalExpense = totalExpenseAgg.length > 0 ? totalExpenseAgg[0].totalAmount : 0;

    // 2. Category Breakdown
    const categorySummary = await Expense.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: '$category',
                totalAmount: { $sum: '$amount' },
            },
        },
        { $sort: { totalAmount: -1 } },
        { $limit: 10 }
    ]);

    // Format for pie chart
    const formattedCategorySummary = categorySummary.map(item => ({
        name: item._id,
        value: item.totalAmount
    }));

    // 3. Monthly Breakdown (Last 6 Months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1); // Start of month 6 months ago

    const monthlySummary = await Expense.aggregate([
        {
            $match: {
                userId: req.user._id,
                date: { $gte: sixMonthsAgo }
            }
        },
        {
            $group: {
                _id: {
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                totalAmount: { $sum: '$amount' }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedMonthlySummary = monthlySummary.map(item => ({
        month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
        amount: item.totalAmount
    }));

    // 4. Recent Transactions
    const recentExpenses = await Expense.find({ userId: req.user._id })
        .sort({ date: -1, createdAt: -1 })
        .limit(5);

    res.status(200).json({
        status: 'success',
        data: {
            totalExpense,
            categorySummary: formattedCategorySummary,
            monthlySummary: formattedMonthlySummary,
            recentExpenses
        },
    });
});
