const express = require('express');
const { breakdownTask, getDashboardSuggestions } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/breakdown', breakdownTask);
router.get('/suggestions', getDashboardSuggestions);

module.exports = router;