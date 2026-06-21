const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const ContactMessage = require('../models/ContactMessage');
const Review = require('../models/Review');
const { logger } = require('../config/logger');

// Render dashboard depending on user role
exports.getDashboard = async (req, res) => {
  const userId = req.session.userId;
  const role = req.session.userRole;

  try {
    if (role === 'admin') {
      return res.redirect('/admin');
    }

    if (role === 'staff') {
      // Staff dashboard console
      const reservations = await Reservation.find({ status: { $in: ['pending', 'confirmed'] } })
        .populate('customer', 'name email phone')
        .sort({ date: 1, time: 1 });

      const orders = await Order.find({ orderStatus: { $in: ['placed', 'confirmed', 'preparing', 'out_for_delivery'] } })
        .populate('customer', 'name email')
        .sort({ createdAt: 1 });

      const reviews = await Review.find().populate('customer', 'name').sort({ createdAt: -1 }).limit(10);

      const stats = {
        pendingOrders: orders.filter(o => o.orderStatus === 'placed').length,
        preparingOrders: orders.filter(o => o.orderStatus === 'preparing').length,
        pendingReservations: reservations.filter(r => r.status === 'pending').length,
        totalReservations: reservations.length
      };

      return res.render('dashboard/staff', {
        title: 'Staff Workstation',
        reservations,
        orders,
        reviews,
        stats,
        userSession: req.session
      });
    }

    // Customer dashboard
    const reservations = await Reservation.find({ customer: userId }).sort({ createdAt: -1 }).limit(5);
    const orders = await Order.find({ customer: userId }).sort({ createdAt: -1 }).limit(5);
    const user = await User.findById(userId).populate('wishlist');

    const stats = {
      ordersCount: await Order.countDocuments({ customer: userId }),
      reservationsCount: await Reservation.countDocuments({ customer: userId }),
      wishlistCount: user.wishlist.length,
      loyaltyPoints: user.loyaltyPoints || 0
    };

    res.render('dashboard/customer', {
      title: 'My Dashboard',
      reservations,
      orders,
      stats,
      user,
      userSession: req.session
    });
  } catch (error) {
    logger.error('Dashboard rendering error: %s', error.message);
    req.flash('error_msg', 'An error occurred loading your dashboard.');
    res.redirect('/');
  }
};

// Render profile edit page
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      req.flash('error_msg', 'User not found.');
      return res.redirect('/auth/login');
    }
    res.render('dashboard/profile', { title: 'My Profile', user, userSession: req.session });
  } catch (error) {
    logger.error('Get profile error: %s', error.message);
    req.flash('error_msg', 'An error occurred fetching your profile.');
    res.redirect('/dashboard');
  }
};

// Update profile details
exports.postProfile = async (req, res) => {
  const { name, phone, email } = req.body;
  try {
    if (!name || !email) {
      req.flash('error_msg', 'Name and Email are required.');
      return res.redirect('/dashboard/profile');
    }
    const existingUser = await User.findOne({ email, _id: { $ne: req.session.userId } });
    if (existingUser) {
      req.flash('error_msg', 'Email is already taken by another account.');
      return res.redirect('/dashboard/profile');
    }
    const user = await User.findById(req.session.userId);
    user.name = name;
    user.phone = phone;
    user.email = email;
    await user.save();

    req.session.userName = name;
    req.session.userEmail = email;

    logger.info(`Profile updated for user: ${email}`);
    req.flash('success_msg', 'Profile updated successfully.');
    res.redirect('/dashboard/profile');
  } catch (error) {
    logger.error('Update profile error: %s', error.message);
    req.flash('error_msg', 'An error occurred updating your profile.');
    res.redirect('/dashboard/profile');
  }
};

// Update profile picture
exports.postProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      req.flash('error_msg', 'No file was uploaded or invalid file format.');
      return res.redirect('/dashboard/profile');
    }
    const user = await User.findById(req.session.userId);
    user.profileImage = `/static/uploads/profiles/${req.file.filename}`;
    await user.save();
    req.flash('success_msg', 'Profile picture updated successfully.');
    res.redirect('/dashboard/profile');
  } catch (error) {
    logger.error('Update profile image error: %s', error.message);
    req.flash('error_msg', 'An error occurred uploading the profile picture.');
    res.redirect('/dashboard/profile');
  }
};

// GET /dashboard/addresses
exports.getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    res.render('dashboard/addresses', { title: 'Manage Addresses', user, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Could not load addresses.');
    res.redirect('/dashboard');
  }
};

// POST /dashboard/addresses/add
exports.postAddAddress = async (req, res) => {
  const { label, line1, line2, city, state, pincode, isDefault } = req.body;
  try {
    const user = await User.findById(req.session.userId);
    if (isDefault === 'true') {
      user.addresses.forEach(addr => { addr.isDefault = false; });
    }
    user.addresses.push({
      label: label || 'Home',
      line1, line2, city, state, pincode,
      isDefault: isDefault === 'true' || user.addresses.length === 0
    });
    await user.save();
    req.flash('success_msg', 'Address added successfully.');
    res.redirect('/dashboard/addresses');
  } catch (error) {
    req.flash('error_msg', 'Failed to add address.');
    res.redirect('/dashboard/addresses');
  }
};

// POST /dashboard/addresses/delete/:id
exports.postDeleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    user.addresses = user.addresses.filter(addr => addr._id.toString() !== req.params.id);
    await user.save();
    req.flash('success_msg', 'Address deleted successfully.');
    res.redirect('/dashboard/addresses');
  } catch (error) {
    req.flash('error_msg', 'Failed to delete address.');
    res.redirect('/dashboard/addresses');
  }
};

// GET /dashboard/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).populate('wishlist');
    res.render('dashboard/wishlist', { title: 'My Wishlist', wishlist: user.wishlist, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Could not load wishlist.');
    res.redirect('/dashboard');
  }
};

// POST /dashboard/wishlist/toggle
exports.postToggleWishlist = async (req, res) => {
  const { itemId } = req.body;
  try {
    const user = await User.findById(req.session.userId);
    const index = user.wishlist.indexOf(itemId);
    if (index > -1) {
      user.wishlist.splice(index, 1);
      await user.save();
      return res.json({ success: true, added: false, message: 'Removed from wishlist' });
    } else {
      user.wishlist.push(itemId);
      await user.save();
      return res.json({ success: true, added: true, message: 'Added to wishlist' });
    }
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// GET /dashboard/tickets
exports.getTickets = async (req, res) => {
  try {
    const tickets = await ContactMessage.find({ email: req.session.userEmail }).sort({ createdAt: -1 });
    res.render('dashboard/tickets', { title: 'Support Tickets', tickets, userSession: req.session });
  } catch (error) {
    req.flash('error_msg', 'Could not load support tickets.');
    res.redirect('/dashboard');
  }
};

// POST /dashboard/tickets/create
exports.postCreateTicket = async (req, res) => {
  const { subject, category, priority, message } = req.body;
  try {
    const ticket = new ContactMessage({
      name: req.session.userName,
      email: req.session.userEmail,
      phone: req.session.userPhone || '',
      subject,
      category,
      priority,
      message,
      status: 'unread'
    });
    await ticket.save();
    req.flash('success_msg', `Ticket ${ticket.ticketId} created successfully. Our team will look into it.`);
    res.redirect('/dashboard/tickets');
  } catch (error) {
    req.flash('error_msg', 'Failed to submit support ticket.');
    res.redirect('/dashboard/tickets');
  }
};
