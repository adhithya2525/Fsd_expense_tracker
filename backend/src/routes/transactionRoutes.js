const express = require('express');
const transactionController = require('../controllers/transactionController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Protect all transaction routes
router.use(protect);

router
    .route('/')
    .get(transactionController.getAllTransactions)
    .post(transactionController.createTransaction);

router
    .route('/:id')
    .get(transactionController.getTransaction)
    .put(transactionController.updateTransaction)
    .delete(transactionController.deleteTransaction);

module.exports = router;
