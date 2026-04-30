const express = require('express');
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(expenseController.getAllExpenses)
    .post(expenseController.createExpense);

router
    .route('/:id')
    .get(expenseController.getExpense)
    .put(expenseController.updateExpense)
    .delete(expenseController.deleteExpense);

module.exports = router;
