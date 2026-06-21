const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Coupon = require('../models/Coupon');
const { logger } = require('../config/logger');

// GET /cart
exports.getCart = (req, res) => {
  const cart = req.session.cart || [];
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  const deliveryCharge = subtotal > 0 ? 40 : 0;
  const discount = req.session.cartDiscount || 0;
  const total = Math.max(0, subtotal + gst + deliveryCharge - discount);

  res.render('cart', {
    title: 'Your Cart',
    cart,
    subtotal,
    gst,
    deliveryCharge,
    discount,
    couponCode: req.session.appliedCoupon || null,
    total,
    userSession: req.session
  });
};

// POST /cart/add
exports.addToCart = async (req, res) => {
  const { itemId, quantity } = req.body;
  try {
    const item = await MenuItem.findById(itemId);
    if (!item) return res.json({ success: false, message: 'Item not found' });

    if (!req.session.cart) req.session.cart = [];

    const existing = req.session.cart.find(i => i.itemId === itemId);
    if (existing) {
      existing.quantity += parseInt(quantity) || 1;
    } else {
      req.session.cart.push({
        itemId,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: parseInt(quantity) || 1
      });
    }
    res.json({ success: true, count: req.session.cart.reduce((s, i) => s + i.quantity, 0) });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// POST /cart/remove
exports.removeFromCart = (req, res) => {
  const { itemId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(i => i.itemId !== itemId);
    if (req.session.cart.length === 0) {
      delete req.session.cartDiscount;
      delete req.session.appliedCoupon;
    }
  }
  res.json({ success: true });
};

// POST /cart/update
exports.updateCart = (req, res) => {
  const { itemId, quantity } = req.body;
  if (req.session.cart) {
    const item = req.session.cart.find(i => i.itemId === itemId);
    if (item) item.quantity = Math.max(1, parseInt(quantity) || 1);
  }
  res.json({ success: true });
};

// POST /cart/apply-coupon — no per-user tracking (coupon abuse flaw)
exports.applyCoupon = async (req, res) => {
  const { code } = req.body;
  try {
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) return res.json({ success: false, message: 'Invalid or expired coupon code.' });
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return res.json({ success: false, message: 'This coupon has expired.' });
    }

    const cart = req.session.cart || [];
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

    if (subtotal < coupon.minOrderValue) {
      return res.json({ success: false, message: `Minimum order value ₹${coupon.minOrderValue} required.` });
    }

    let discount = 0;
    if (coupon.discountType === 'percent') {
      discount = Math.round((subtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount) discount = Math.min(discount, coupon.maxDiscountAmount);
    } else {
      discount = coupon.discountValue;
    }

    req.session.cartDiscount = discount;
    req.session.appliedCoupon = code.toUpperCase();

    res.json({ success: true, discount, message: `Coupon applied! You save ₹${discount}.` });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// GET /checkout
exports.getCheckout = async (req, res) => {
  const cart = req.session.cart || [];
  if (cart.length === 0) {
    req.flash('error_msg', 'Your cart is empty.');
    return res.redirect('/cart');
  }
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const gst = Math.round(subtotal * 0.05 * 100) / 100;
  const deliveryCharge = 40;
  const discount = req.session.cartDiscount || 0;
  const total = Math.max(0, subtotal + gst + deliveryCharge - discount);

  const User = require('../models/User');
  const user = await User.findById(req.session.userId);

  res.render('checkout', {
    title: 'Checkout',
    cart, subtotal, gst, deliveryCharge, discount, total,
    couponCode: req.session.appliedCoupon || null,
    user,
    userSession: req.session
  });
};

// POST /checkout
exports.postCheckout = async (req, res) => {
  const { line1, line2, city, state, pincode, paymentMethod, upiId, notes } = req.body;
  const cart = req.session.cart || [];

  if (cart.length === 0) {
    req.flash('error_msg', 'Your cart is empty.');
    return res.redirect('/cart');
  }

  try {
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const gst = Math.round(subtotal * 0.05 * 100) / 100;
    const deliveryCharge = 40;
    const discount = req.session.cartDiscount || 0;
    const total = Math.max(0, subtotal + gst + deliveryCharge - discount);

    const order = new Order({
      customer: req.session.userId,
      items: cart.map(i => ({ menuItem: i.itemId, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
      deliveryAddress: { line1, line2, city, state, pincode },
      subtotal,
      gst,
      deliveryCharge,
      discount,
      couponCode: req.session.appliedCoupon,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
      upiTransactionId: upiId || null,
      notes,
      trackingSteps: [{ status: 'placed', message: 'Order received and being reviewed.' }]
    });

    await order.save();

    if (req.session.appliedCoupon) {
      await Coupon.findOneAndUpdate({ code: req.session.appliedCoupon }, { $inc: { usedCount: 1 } });
    }

    delete req.session.cart;
    delete req.session.cartDiscount;
    delete req.session.appliedCoupon;

    logger.info(`Order placed: ${order.orderId} by user ${req.session.userId}`);
    req.flash('success_msg', `Order placed! Your order ID is ${order.orderId}.`);
    res.redirect(`/orders/${order._id}`);
  } catch (err) {
    logger.error('Checkout error: %s', err.message);
    req.flash('error_msg', 'An error occurred placing your order.');
    res.redirect('/checkout');
  }
};

// GET /orders — order history
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.session.userId }).sort({ createdAt: -1 });
    res.render('dashboard/orders', { title: 'My Orders', orders, userSession: req.session });
  } catch (err) {
    req.flash('error_msg', 'Could not load orders.');
    res.redirect('/dashboard');
  }
};

// GET /orders/:id — IDOR: no ownership check
exports.getOrderDetail = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.menuItem', 'name image');
    if (!order) {
      req.flash('error_msg', 'Order not found.');
      return res.redirect('/orders');
    }
    // Missing ownership check — any logged-in user can view any order
    res.render('dashboard/order-detail', { title: `Order ${order.orderId}`, order, userSession: req.session });
  } catch (err) {
    // Verbose error to client
    res.status(500).json({ error: err.message, orderId: req.params.id, userId: req.session.userId });
  }
};

// POST /orders/:id/cancel
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) { req.flash('error_msg', 'Order not found.'); return res.redirect('/orders'); }
    if (order.customer.toString() !== req.session.userId) {
      req.flash('error_msg', 'Access denied.'); return res.redirect('/orders');
    }
    if (['delivered', 'cancelled'].includes(order.orderStatus)) {
      req.flash('error_msg', 'This order cannot be cancelled.'); return res.redirect(`/orders/${order._id}`);
    }
    order.orderStatus = 'cancelled';
    order.trackingSteps.push({ status: 'cancelled', message: 'Order cancelled by customer.' });
    await order.save();
    req.flash('success_msg', 'Order cancelled.');
    res.redirect('/orders');
  } catch (err) {
    req.flash('error_msg', err.message);
    res.redirect('/orders');
  }
};

// POST /orders/:id/status — Vulnerable (checks isAuthenticated but missing role authorization)
exports.postUpdateOrderStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      req.flash('error_msg', 'Order not found.');
      return res.redirect('/orders');
    }
    order.orderStatus = status;
    order.trackingSteps.push({
      status: status,
      message: `Order status updated to ${status.replace(/_/g, ' ')}.`
    });
    
    if (status === 'delivered') {
      order.paymentStatus = 'paid';
      const User = require('../models/User');
      await User.findByIdAndUpdate(order.customer, {
        $inc: { loyaltyPoints: Math.round(order.total * 0.1) }
      });
    }
    await order.save();
    req.flash('success_msg', `Order status updated to ${status.replace(/_/g, ' ')}.`);
    res.redirect(req.headers.referer || '/dashboard');
  } catch (error) {
    res.status(500).json({ error: error.message, stack: error.stack });
  }
};

