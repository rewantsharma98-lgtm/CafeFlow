const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isUnauthenticated } = require('../middleware/auth');

// Login routes
router.get('/login', isUnauthenticated, authController.getLogin);
router.post('/login', isUnauthenticated, authController.postLogin);

// Registration routes
router.get('/register', isUnauthenticated, authController.getRegister);
router.post('/register', isUnauthenticated, authController.postRegister);

// Forgot Password routes
router.get('/forgot-password', isUnauthenticated, authController.getForgotPassword);
router.post('/forgot-password', isUnauthenticated, authController.postForgotPassword);

// Reset Password routes
router.get('/reset-password/:token', isUnauthenticated, authController.getResetPassword);
router.post('/reset-password/:token', isUnauthenticated, authController.postResetPassword);

// Logout route
router.get('/logout', authController.logout);

module.exports = router;
