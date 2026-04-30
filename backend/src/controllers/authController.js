const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Category = require('../models/Category');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const signToken = (id, secret, expiresIn) => {
    return jwt.sign({ id }, secret, {
        expiresIn,
    });
};

const sendTokens = (user, statusCode, res) => {
    const accessToken = signToken(
        user._id,
        process.env.JWT_ACCESS_SECRET,
        '15m'
    );

    const refreshToken = signToken(
        user._id,
        process.env.JWT_REFRESH_SECRET,
        '7d'
    );

    // Cookie options
    const cookieOptions = {
        expires: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Support cross-origin in prod if separated
    };

    res.cookie('jwt', refreshToken, cookieOptions);

    // Remove password from output
    user.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        accessToken,
        data: {
            user,
        },
    });
};

exports.register = catchAsync(async (req, res, next) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return next(new AppError('Please provide name, email and password!', 400));
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new AppError('Email already in use.', 400));
    }

    const newUser = await User.create({ name, email, password });

    // Seed default categories for the new user
    const defaultCategories = [
        { name: 'Food & Dining', color: '#f87171' },
        { name: 'Transportation', color: '#fb923c' },
        { name: 'Housing', color: '#fbbf24' },
        { name: 'Entertainment', color: '#a78bfa' },
        { name: 'Shopping', color: '#34d399' },
        { name: 'Healthcare', color: '#38bdf8' },
        { name: 'Education', color: '#60a5fa' },
        { name: 'Other', color: '#94a3b8' },
    ];
    await Category.insertMany(
        defaultCategories.map(c => ({ ...c, userId: newUser._id, type: 'EXPENSE', isDefault: true }))
    );

    sendTokens(newUser, 201, res);
});

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    // 1) Check if email and password exist
    if (!email || !password) {
        return next(new AppError('Please provide email and password!', 400));
    }

    // 2) Check if user exists && password is correct
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.correctPassword(password, user.password))) {
        return next(new AppError('Incorrect email or password', 401));
    }

    // 3) If everything ok, send tokens to client
    sendTokens(user, 200, res);
});

exports.refresh = catchAsync(async (req, res, next) => {
    const refreshToken = req.cookies.jwt;

    if (!refreshToken) {
        return next(new AppError('No refresh token found. Please log in again.', 401));
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        const currentUser = await User.findById(decoded.id);

        if (!currentUser) {
            return next(new AppError('User no longer exists.', 401));
        }

        // Issue a new access token
        const accessToken = signToken(
            currentUser._id,
            process.env.JWT_ACCESS_SECRET,
            '15m'
        );

        res.status(200).json({
            status: 'success',
            accessToken,
        });
    } catch (err) {
        return next(new AppError('Invalid or expired refresh token. Please log in again.', 401));
    }
});

exports.logout = (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
    });
    res.status(200).json({ status: 'success' });
};

exports.getMe = catchAsync(async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: {
            user: req.user
        }
    });
});
