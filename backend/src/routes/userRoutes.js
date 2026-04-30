const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // Protect all routes in Settings/User

// User Settings endpoints
router.put('/update-password', userController.updatePassword);

// User Categories management endpoints
router.route('/categories')
    .get(userController.getCategories)
    .post(userController.createCategory);

router.delete('/categories/:id', userController.deleteCategory);

module.exports = router;
