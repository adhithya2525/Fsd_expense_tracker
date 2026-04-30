/**
 * Seed script — populates the database with realistic synthetic data
 * for a demo user. Run with: node seed.js
 *
 * Creates:
 *  - 1 demo user (demo@example.com / password123)
 *  - 8 default expense categories
 *  - ~60 expenses spread over the last 3 months
 *  - ~30 transactions (mix of INCOME & EXPENSE) over the last 3 months
 *  - Budget limits for the current month
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('./src/models/User');
const Category = require('./src/models/Category');
const Expense = require('./src/models/Expense');
const Transaction = require('./src/models/Transaction');
const Budget = require('./src/models/Budget');

// ── Helpers ──────────────────────────────────────────────────────────
function randomBetween(min, max) {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(monthsAgo) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0); // end of current month
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// ── Data Definitions ─────────────────────────────────────────────────
const CATEGORIES = [
    { name: 'Food & Dining', color: '#f87171', type: 'EXPENSE' },
    { name: 'Transportation', color: '#fb923c', type: 'EXPENSE' },
    { name: 'Housing', color: '#fbbf24', type: 'EXPENSE' },
    { name: 'Entertainment', color: '#a78bfa', type: 'EXPENSE' },
    { name: 'Shopping', color: '#34d399', type: 'EXPENSE' },
    { name: 'Healthcare', color: '#38bdf8', type: 'EXPENSE' },
    { name: 'Education', color: '#60a5fa', type: 'EXPENSE' },
    { name: 'Other', color: '#94a3b8', type: 'EXPENSE' },
];

const EXPENSE_TEMPLATES = [
    // Food & Dining
    { category: 'Food & Dining', titles: ['Swiggy Order', 'Zomato Dinner', 'Chai & Snacks', 'Dominos Pizza', 'Office Lunch', 'Grocery - BigBasket', 'Blinkit Groceries', 'Restaurant Dinner', 'Street Food', 'Coffee - Third Wave'], min: 80, max: 2500 },
    // Transportation
    { category: 'Transportation', titles: ['Ola Ride', 'Uber Auto', 'Metro Recharge', 'Petrol Fill-up', 'Rapido Bike', 'Bus Pass Renewal', 'Parking Charges'], min: 30, max: 3000 },
    // Housing
    { category: 'Housing', titles: ['Monthly Rent', 'Electricity Bill', 'Water Bill', 'Society Maintenance', 'WiFi Bill - Airtel', 'Gas Cylinder'], min: 300, max: 18000 },
    // Entertainment
    { category: 'Entertainment', titles: ['Netflix Subscription', 'Spotify Premium', 'Movie Tickets - PVR', 'Hotstar Annual Plan', 'PlayStation Game', 'YouTube Premium', 'BookMyShow Concert'], min: 100, max: 2000 },
    // Shopping
    { category: 'Shopping', titles: ['Amazon Purchase', 'Flipkart Order', 'Myntra Clothing', 'Decathlon Sports Gear', 'Nykaa Beauty Products', 'Croma Electronics', 'IKEA Home Decor'], min: 300, max: 8000 },
    // Healthcare
    { category: 'Healthcare', titles: ['Apollo Pharmacy', 'Doctor Consultation', 'Lab Tests - Thyrocare', 'Gym Membership', 'Practo Appointment', 'Meditation App'], min: 200, max: 5000 },
    // Education
    { category: 'Education', titles: ['Udemy Course', 'Book Purchase', 'Coursera Subscription', 'Stationery from Amazon', 'Domain Renewal', 'ChatGPT Plus'], min: 400, max: 3000 },
    // Other
    { category: 'Other', titles: ['Mobile Recharge', 'Charity Donation', 'Gift for Friend', 'Laundry Service', 'Courier Charges'], min: 50, max: 2000 },
];

const INCOME_DESCRIPTIONS = [
    'Monthly Salary', 'Freelance Payment', 'Cashback Reward', 'Interest Credit', 'Dividend Income', 'Sold Old Items on OLX',
];

const EXPENSE_NOTES = [
    '', '', '', // weight towards no notes
    'Paid via UPI',
    'Split with friends',
    'Reimbursement pending',
    'Monthly recurring',
    'One-time purchase',
    'Discounted price',
    'EMI payment',
];

// ── Main Seed Function ───────────────────────────────────────────────
async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Clean existing demo user data (if re-running)
        const existingUser = await User.findOne({ email: 'demo@example.com' });
        if (existingUser) {
            const uid = existingUser._id;
            await Promise.all([
                Expense.deleteMany({ userId: uid }),
                Transaction.deleteMany({ userId: uid }),
                Budget.deleteMany({ userId: uid }),
                Category.deleteMany({ userId: uid }),
                User.deleteOne({ _id: uid }),
            ]);
            console.log('🗑️  Cleaned previous demo data');
        }

        // 2. Create demo user
        const hashedPassword = await bcrypt.hash('password123', 12);
        const user = await User.create({
            name: 'Jai Demo',
            email: 'demo@example.com',
            password: hashedPassword,
        });
        // Bypass the pre-save hook since we already hashed
        await User.updateOne({ _id: user._id }, { password: hashedPassword });
        console.log('👤 Created demo user  →  demo@example.com / password123');

        // 3. Seed categories
        const categoryDocs = await Category.insertMany(
            CATEGORIES.map(c => ({ ...c, userId: user._id, isDefault: true }))
        );
        const categoryMap = {};
        categoryDocs.forEach(c => { categoryMap[c.name] = c._id; });
        console.log(`📂 Created ${categoryDocs.length} categories`);

        // 4. Seed expenses (~60 entries over the last 3 months)
        const expenses = [];
        for (let i = 0; i < 60; i++) {
            const template = pick(EXPENSE_TEMPLATES);
            expenses.push({
                userId: user._id,
                title: pick(template.titles),
                amount: randomBetween(template.min, template.max),
                category: template.category,
                date: randomDate(3),
                notes: pick(EXPENSE_NOTES),
            });
        }
        await Expense.insertMany(expenses);
        console.log(`💸 Created ${expenses.length} expenses`);

        // 5. Seed transactions (~30 — mix of income & expense)
        const transactions = [];

        // Income transactions (salary & freelance — roughly 6 entries)
        for (let m = 0; m < 3; m++) {
            const now = new Date();
            const salaryDate = new Date(now.getFullYear(), now.getMonth() - m, 1);
            transactions.push({
                userId: user._id,
                categoryId: categoryMap['Other'],
                amount: randomBetween(45000, 85000),
                type: 'INCOME',
                date: salaryDate,
                description: 'Monthly Salary',
            });
            if (Math.random() > 0.4) {
                transactions.push({
                    userId: user._id,
                    categoryId: categoryMap['Other'],
                    amount: randomBetween(5000, 25000),
                    type: 'INCOME',
                    date: randomDate(m === 0 ? 1 : m),
                    description: pick(INCOME_DESCRIPTIONS.slice(1)),
                });
            }
        }

        // Expense transactions (~20 entries)
        for (let i = 0; i < 20; i++) {
            const template = pick(EXPENSE_TEMPLATES);
            transactions.push({
                userId: user._id,
                categoryId: categoryMap[template.category],
                amount: randomBetween(template.min, template.max),
                type: 'EXPENSE',
                date: randomDate(3),
                description: pick(template.titles),
            });
        }

        await Transaction.insertMany(transactions);
        console.log(`📊 Created ${transactions.length} transactions`);

        // 6. Seed budgets for the current month
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        const budgetData = [
            { category: 'Food & Dining', limit: 8000 },
            { category: 'Transportation', limit: 3000 },
            { category: 'Housing', limit: 20000 },
            { category: 'Entertainment', limit: 2000 },
            { category: 'Shopping', limit: 5000 },
            { category: 'Healthcare', limit: 3000 },
        ];

        await Budget.insertMany(
            budgetData.map(b => ({
                userId: user._id,
                category: b.category,
                month: currentMonth,
                year: currentYear,
                limit: b.limit,
            }))
        );
        console.log(`🎯 Created ${budgetData.length} budgets for ${currentMonth}/${currentYear}`);

        console.log('\n🎉 Seeding complete! You can now login with:');
        console.log('   Email:    demo@example.com');
        console.log('   Password: password123\n');

        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err.message);
        process.exit(1);
    }
}

seed();
