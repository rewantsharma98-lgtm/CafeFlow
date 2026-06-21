const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/cart', orderController.getCart);
router.post('/cart/add', isAuthenticated, orderController.addToCart);
router.post('/cart/remove', isAuthenticated, orderController.removeFromCart);
router.post('/cart/update', isAuthenticated, orderController.updateCart);
router.post('/cart/apply-coupon', isAuthenticated, orderController.applyCoupon);

router.get('/checkout', isAuthenticated, orderController.getCheckout);
router.post('/checkout', isAuthenticated, orderController.postCheckout);

router.get('/orders', isAuthenticated, orderController.getOrders);
router.get('/orders/:id', isAuthenticated, orderController.getOrderDetail);
router.post('/orders/:id/status', isAuthenticated, orderController.postUpdateOrderStatus);
router.post('/orders/:id/cancel', isAuthenticated, orderController.cancelOrder);

module.exports = router;
