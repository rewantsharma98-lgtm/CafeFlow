const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { isAuthenticated } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Base dashboard route
router.get('/', isAuthenticated, dashboardController.getDashboard);

// Profile view & update routes
router.get('/profile', isAuthenticated, dashboardController.getProfile);
router.post('/profile', isAuthenticated, dashboardController.postProfile);
router.post('/profile/image', isAuthenticated, upload.single('profileImage'), dashboardController.postProfileImage);

// Address Management
router.get('/addresses', isAuthenticated, dashboardController.getAddresses);
router.post('/addresses/add', isAuthenticated, dashboardController.postAddAddress);
router.post('/addresses/delete/:id', isAuthenticated, dashboardController.postDeleteAddress);

// Wishlist
router.get('/wishlist', isAuthenticated, dashboardController.getWishlist);
router.post('/wishlist/toggle', isAuthenticated, dashboardController.postToggleWishlist);

// Support Tickets
router.get('/tickets', isAuthenticated, dashboardController.getTickets);
router.post('/tickets/create', isAuthenticated, dashboardController.postCreateTicket);

module.exports = router;
