const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

// Public listing
router.get('/', reviewController.getReviewsList);

// Submit review (Customers only)
router.get('/write', isAuthenticated, hasRole(['customer']), reviewController.getWriteReview);
router.post('/write', isAuthenticated, hasRole(['customer']), reviewController.postWriteReview);

// Toggle visibility (Admin only)
router.post('/toggle', isAuthenticated, hasRole(['admin']), reviewController.postToggleVisibility);

module.exports = router;
