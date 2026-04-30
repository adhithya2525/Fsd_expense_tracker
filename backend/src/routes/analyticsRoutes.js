const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/summary', analyticsController.getAnalyticsSummary);

module.exports = router;
