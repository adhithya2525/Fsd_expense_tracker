const express = require('express');
const budgetController = require('../controllers/budgetController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(budgetController.getBudgets)
    .post(budgetController.createBudget);

router
    .route('/:id')
    .put(budgetController.updateBudget)
    .delete(budgetController.deleteBudget);

module.exports = router;
