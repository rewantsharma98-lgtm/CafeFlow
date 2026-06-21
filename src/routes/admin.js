const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

// Apply admin protection to all routes
router.use(isAuthenticated, hasRole(['admin']));

// Dashboard & Analytics
router.get('/', adminController.getDashboard);
router.get('/analytics', adminController.getAnalytics);

// User Management
router.get('/users', adminController.getUsers);
router.post('/users/role', adminController.postUpdateUserRole);
router.post('/users/delete', adminController.postDeleteUser);

// Staff List
router.get('/staff', adminController.getStaff);

// Menu Management
router.get('/menu', adminController.getMenu);
router.post('/menu/add', adminController.postAddMenu);
router.post('/menu/edit/:id', adminController.postEditMenu);
router.post('/menu/delete/:id', adminController.postDeleteMenu);

// Coupon Management
router.get('/coupons', adminController.getCoupons);
router.post('/coupons/add', adminController.postAddCoupon);
router.post('/coupons/delete/:id', adminController.postDeleteCoupon);

// Orders & Reservations
router.get('/orders', adminController.getOrders);
router.get('/reservations', adminController.getReservations);
router.post('/reservations/update', adminController.postUpdateReservation);

// System Logs
router.get('/logs', adminController.getLogs);

// Contact message removal
router.post('/message/delete', adminController.postDeleteMessage);

module.exports = router;
