const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(categoryController.getCategories)
    .post(categoryController.createCategory);

module.exports = router;
