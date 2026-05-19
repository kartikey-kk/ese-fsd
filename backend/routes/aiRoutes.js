const express = require('express');
const router = express.Router();
const { analyzeComplaint } = require('../controllers/aiController');

// POST /api/ai/analyze - analyze complaint with AI
router.post('/analyze', analyzeComplaint);

module.exports = router;
