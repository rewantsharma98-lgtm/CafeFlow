const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

// Book appointment
router.get('/book', isAuthenticated, appointmentController.getBook);
router.post('/book', isAuthenticated, appointmentController.postBook);

// Cancel appointment
router.post('/cancel', isAuthenticated, appointmentController.postCancel);

// Update appointment status (Staff/Admin only)
router.post('/status', isAuthenticated, hasRole(['staff', 'admin']), appointmentController.postStatusUpdate);

module.exports = router;
