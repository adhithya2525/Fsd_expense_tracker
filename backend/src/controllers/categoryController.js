const Category = require('../models/Category');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.getCategories = catchAsync(async (req, res, next) => {
    // Get all categories belonging to the current user (includes their seeded defaults)
    const categories = await Category.find({
        userId: req.user._id,
    }).sort({ type: 1, name: 1 });

    // Deduplicate by name (keep the first occurrence per name)
    const seen = new Set();
    const uniqueCategories = categories.filter(cat => {
        const key = cat.name.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });

    res.status(200).json({
        status: 'success',
        results: uniqueCategories.length,
        data: {
            categories: uniqueCategories,
        },
    });
});

exports.createCategory = catchAsync(async (req, res, next) => {
    const { name, type, color } = req.body;

    if (!name || !type) {
        return next(new AppError('Please provide a name and type (INCOME/EXPENSE) for the category.', 400));
    }

    const category = await Category.create({
        userId: req.user._id,
        name,
        type,
        color,
        isDefault: false,
    });

    res.status(201).json({
        status: 'success',
        data: {
            category,
        },
    });
});
