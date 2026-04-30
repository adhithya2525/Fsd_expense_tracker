const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const Category = require('../models/Category');

exports.updatePassword = catchAsync(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return next(new AppError('Please provide current and new password', 400));
    }

    // Get user with password
    const user = await User.findById(req.user.id).select('+password');

    // Check if current password is correct
    if (!(await user.correctPassword(currentPassword, user.password))) {
        return next(new AppError('Current password is incorrect', 401));
    }

    // Set new password
    user.password = newPassword;
    await user.save(); // This triggers the pre-save hook to hash returning

    // Note: For high security you'd invalidate tokens here, but returning simple success for MVP API response
    res.status(200).json({
        status: 'success',
        message: 'Password updated successfully'
    });
});

// Category Settings Handlers (Since categories belong technically to the user context in settings)

exports.createCategory = catchAsync(async (req, res, next) => {
    const { name, color } = req.body;

    if (!name) {
        return next(new AppError('Please provide a category name.', 400));
    }

    // Using Category Model existing previously but tailored to Expenses
    const category = await Category.create({
        userId: req.user._id,
        name,
        type: 'EXPENSE', // Standardizing to Expense categories primarily for this app
        color: color || '#22c55e',
        isDefault: false,
    });

    res.status(201).json({
        status: 'success',
        data: { category }
    });
});

exports.getCategories = catchAsync(async (req, res, next) => {
    const categories = await Category.find({
        userId: req.user._id,
    }).sort({ name: 1 });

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
        data: { categories: uniqueCategories }
    });
});

exports.deleteCategory = catchAsync(async (req, res, next) => {
    const category = await Category.findOne({
        _id: req.params.id,
        userId: req.user._id,
        isDefault: false // Prevent deleting defaults if they exist
    });

    if (!category) {
        return next(new AppError('Category not found or cannot be deleted', 404));
    }

    await category.deleteOne();

    res.status(204).json({
        status: 'success',
        data: null
    });
});
