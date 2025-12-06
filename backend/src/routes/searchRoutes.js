import express from 'express';
import { universalSearch, searchSuggestions } from '../controllers/searchController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Universal search endpoint
router.get('/universal', protect, universalSearch);

// Search suggestions endpoint
router.get('/suggestions', protect, searchSuggestions);

export default router;
