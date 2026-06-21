const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Review = require('../models/Review');
const ContactMessage = require('../models/ContactMessage');
const MenuItem = require('../models/MenuItem');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const { logger } = require('../config/logger');
const fs = require('fs');
const path = require('path');

// Helper to read log files
function readLogFile(filename, maxLines = 100) {
  const logPath = path.join(__dirname, '../../logs', filename);
  if (!fs.existsSync(logPath)) return [];
  try {
    const content = fs.readFileSync(logPath, 'utf8');
    const lines = content.trim().split('\n').filter(Boolean);
    return lines.slice(-maxLines).reverse().map(line => {
      try {
        return JSON.parse(line);
      } catch (e) {
        return { message: line, timestamp: new Date().toISOString() };
      }
    });
  } catch (error) {
    logger.error(`Error reading log file ${filename}: ${error.message}`);
    return [{ message: `Error reading log: ${error.message}`, level: 'error' }];
  }
}

// GET /admin - dashboard summary
exports.getDashboard = async (req, res) => {
  try {
    const stats = {
      customers: await User.countDocuments({ role: 'customer' }),
      staff: await User.countDocuments({ role: 'staff' }),
      appointments: await Reservation.countDocuments(),
      reviews: await Review.countDocuments(),
      messages: await ContactMessage.countDocuments(),
      ordersCount: await Order.countDocuments()
    };

    // Calculate total revenue
    const orders = await Order.find({ orderStatus: { $ne: 'cancelled' } });
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);

    const recentAppointments = await Reservation.find()
      .populate('customer', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentReviews = await Review.find()
      .populate('customer', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentMessages = await ContactMessage.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const recentOrders = await Order.find()
      .populate('customer', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      stats,
      revenue,
      recentAppointments,
      recentReviews,
      recentMessages,
      recentOrders,
      userSession: req.session
    });
  } catch (error) {
    logger.error('Admin dashboard error: %s', error.message);
    req.flash('error_msg', 'Could not render dashboard.');
    res.redirect('/dashboard');
  }
};

// GET /admin/users
exports.getUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const search = req.query.q || '';
  try {
    const query = {};
    if (search) {
      const escaped = search.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      query.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } }
      ];
    }
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.render('admin/users', {
      title: 'Manage Users',
      users,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      search,
      userSession: req.session
    });
  } catch (error) {
    logger.error('Get users error: %s', error.message);
    req.flash('error_msg', 'Could not load users list.');
    res.redirect('/admin');
  }
};

// POST /admin/users/role
exports.postUpdateUserRole = async (req, res) => {
  const { userId, role } = req.body;
  try {
    if (userId === req.session.userId) {
      req.flash('error_msg', 'You cannot change your own role.');
      return res.redirect('/admin/users');
    }
    await User.findByIdAndUpdate(userId, { role });
    req.flash('success_msg', 'User role updated.');
    res.redirect('/admin/users');
  } catch (error) {
    req.flash('error_msg', 'Failed to update user role.');
    res.redirect('/admin/users');
  }
};

// POST /admin/users/delete
exports.postDeleteUser = async (req, res) => {
  const { userId } = req.body;
  try {
    if (userId === req.session.userId) {
      req.flash('error_msg', 'You cannot delete yourself.');
      return res.redirect('/admin/users');
    }
    await Reservation.deleteMany({ customer: userId });
    await Review.deleteMany({ customer: userId });
    await Order.deleteMany({ customer: userId });
    await User.findByIdAndDelete(userId);
    req.flash('success_msg', 'User and all related records deleted.');
    res.redirect('/admin/users');
  } catch (error) {
    req.flash('error_msg', 'Failed to delete user.');
    res.redirect('/admin/users');
  }
};

// GET /admin/menu
exports.getMenu = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, name: 1 });
    res.render('admin/menu', { title: 'Manage Menu', items, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Failed to load menu items.');
    res.redirect('/admin');
  }
};

// POST /admin/menu/add
exports.postAddMenu = async (req, res) => {
  const { name, category, description, price, image, rating, isAvailable, isBestseller, isVeg, tags, preparationTime } = req.body;
  try {
    const item = new MenuItem({
      name,
      category,
      description,
      price: parseFloat(price),
      image: image || '/static/img/menu/default-item.jpg',
      rating: parseFloat(rating) || 4.0,
      isAvailable: isAvailable === 'true',
      isBestseller: isBestseller === 'true',
      isVeg: isVeg === 'true',
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      preparationTime: parseInt(preparationTime) || 10
    });
    await item.save();
    req.flash('success_msg', 'Menu item added successfully.');
    res.redirect('/admin/menu');
  } catch (error) {
    req.flash('error_msg', 'Failed to add menu item: ' + error.message);
    res.redirect('/admin/menu');
  }
};

// POST /admin/menu/edit/:id
exports.postEditMenu = async (req, res) => {
  const { name, category, description, price, image, rating, isAvailable, isBestseller, isVeg, tags, preparationTime } = req.body;
  try {
    await MenuItem.findByIdAndUpdate(req.params.id, {
      name,
      category,
      description,
      price: parseFloat(price),
      image,
      rating: parseFloat(rating) || 4.0,
      isAvailable: isAvailable === 'true',
      isBestseller: isBestseller === 'true',
      isVeg: isVeg === 'true',
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      preparationTime: parseInt(preparationTime) || 10
    });
    req.flash('success_msg', 'Menu item updated successfully.');
    res.redirect('/admin/menu');
  } catch (error) {
    req.flash('error_msg', 'Failed to update menu item.');
    res.redirect('/admin/menu');
  }
};

// POST /admin/menu/delete/:id
exports.postDeleteMenu = async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Menu item deleted.');
    res.redirect('/admin/menu');
  } catch (error) {
    req.flash('error_msg', 'Failed to delete menu item.');
    res.redirect('/admin/menu');
  }
};

// GET /admin/coupons
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.render('admin/coupons', { title: 'Manage Coupons', coupons, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Failed to load coupons.');
    res.redirect('/admin');
  }
};

// POST /admin/coupons/add
exports.postAddCoupon = async (req, res) => {
  const { code, description, discountType, discountValue, minOrderValue, maxDiscountAmount, expiresAt, isActive } = req.body;
  try {
    const coupon = new Coupon({
      code: code.toUpperCase(),
      description,
      discountType,
      discountValue: parseFloat(discountValue),
      minOrderValue: parseFloat(minOrderValue) || 0,
      maxDiscountAmount: maxDiscountAmount ? parseFloat(maxDiscountAmount) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: isActive === 'true'
    });
    await coupon.save();
    req.flash('success_msg', 'Coupon created successfully.');
    res.redirect('/admin/coupons');
  } catch (error) {
    req.flash('error_msg', 'Failed to create coupon: ' + error.message);
    res.redirect('/admin/coupons');
  }
};

// POST /admin/coupons/delete/:id
exports.postDeleteCoupon = async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Coupon deleted.');
    res.redirect('/admin/coupons');
  } catch (error) {
    req.flash('error_msg', 'Failed to delete coupon.');
    res.redirect('/admin/coupons');
  }
};

// GET /admin/orders
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('customer', 'name email').sort({ createdAt: -1 });
    res.render('admin/orders', { title: 'All Orders', orders, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Failed to load orders.');
    res.redirect('/admin');
  }
};

// GET /admin/reservations
exports.getReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find().populate('customer', 'name email').sort({ date: 1, time: 1 });
    res.render('admin/reservations', { title: 'All Reservations', reservations, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Failed to load reservations.');
    res.redirect('/admin');
  }
};

// POST /admin/reservations/update
exports.postUpdateReservation = async (req, res) => {
  const { reservationId, status, tableNumber } = req.body;
  try {
    const update = { status };
    if (tableNumber) update.tableNumber = parseInt(tableNumber);
    await Reservation.findByIdAndUpdate(reservationId, update);
    req.flash('success_msg', 'Reservation status updated.');
    res.redirect('/admin/reservations');
  } catch (error) {
    req.flash('error_msg', 'Failed to update reservation.');
    res.redirect('/admin/reservations');
  }
};

// GET /admin/staff
exports.getStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff' }).sort({ name: 1 });
    res.render('admin/staff', { title: 'Manage Staff', staff, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Failed to load staff list.');
    res.redirect('/admin');
  }
};

// GET /admin/logs
exports.getLogs = (req, res) => {
  const appLogs = readLogFile('application.log');
  const errLogs = readLogFile('error.log');
  const accLogs = readLogFile('access.log');
  res.render('admin/logs', {
    title: 'System Logs',
    appLogs,
    errLogs,
    accLogs,
    userSession: req.session
  });
};

// POST /admin/message/delete
exports.postDeleteMessage = async (req, res) => {
  const { messageId } = req.body;
  try {
    await ContactMessage.findByIdAndDelete(messageId);
    req.flash('success_msg', 'Message deleted.');
    res.redirect('/admin');
  } catch (error) {
    req.flash('error_msg', 'Failed to delete message.');
    res.redirect('/admin');
  }
};

// GET /admin/analytics
exports.getAnalytics = async (req, res) => {
  try {
    const orders = await Order.find({ orderStatus: { $ne: 'cancelled' } });
    
    // Revenue calculations
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue = orders.length > 0 ? (totalRevenue / orders.length) : 0;
    
    // Daily revenue calculation for charts
    const dailyRev = {};
    orders.forEach(o => {
      const d = o.createdAt.toISOString().slice(0, 10);
      dailyRev[d] = (dailyRev[d] || 0) + o.total;
    });

    const dates = Object.keys(dailyRev).sort();
    const revenues = dates.map(d => dailyRev[d]);

    // Categories popularity
    const items = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', count: { $sum: '$items.quantity' } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.render('admin/analytics', {
      title: 'Business Analytics',
      totalRevenue,
      avgOrderValue,
      ordersCount: orders.length,
      dates,
      revenues,
      popularItems: items,
      userSession: req.session
    });
  } catch (error) {
    logger.error('Analytics error: %s', error.message);
    req.flash('error_msg', 'Failed to load analytics data.');
    res.redirect('/admin');
  }
};
