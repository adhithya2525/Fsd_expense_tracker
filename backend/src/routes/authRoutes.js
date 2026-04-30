const express = require('express');
const authController = require('../controllers/authController');
const { authLimiter } = require('../middlewares/rateLimiter');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.get('/refresh', authController.refresh); // Frontend GETs refresh
router.post('/logout', authController.logout);

// Protected routes
router.use(protect); // Applies auth verify middleware to all below routes
router.get('/me', authController.getMe);

module.exports = router;
