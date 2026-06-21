const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const ContactMessage = require('../models/ContactMessage');
const MenuItem = require('../models/MenuItem');
const Blog = require('../models/Blog');
const { logger } = require('../config/logger');

// Landing page route
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find({ isPublic: true })
      .populate('customer', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(4);

    const featuredItems = await MenuItem.find({ isFeatured: true, isAvailable: true }).limit(4);
    const bestSellers = await MenuItem.find({ isBestseller: true, isAvailable: true }).limit(4);
    const recentBlogs = await Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(3);

    res.render('index', { 
      title: 'CafeFlow - Premium Indian Cafe CRM & Ordering', 
      reviews,
      featuredItems,
      bestSellers,
      recentBlogs,
      userSession: req.session 
    });
  } catch (error) {
    logger.error('Landing page loading error: %s', error.message);
    res.render('index', { 
      title: 'Home', 
      reviews: [],
      featuredItems: [],
      bestSellers: [],
      recentBlogs: [],
      userSession: req.session 
    });
  }
});

// Support Contact page - GET
router.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Support', userSession: req.session });
});

// Support Contact page - POST
router.post('/contact', async (req, res) => {
  const { name, email, subject, message, category } = req.body;
  try {
    if (!name || !email || !subject || !message) {
      req.flash('error_msg', 'Please fill in all contact fields.');
      return res.redirect('/contact');
    }

    const newMessage = new ContactMessage({
      name,
      email,
      subject,
      message,
      category: category || 'General'
    });

    await newMessage.save();
    logger.info(`Support ticket created: ${newMessage.ticketId} from ${email}`);
    req.flash('success_msg', `Thank you! Your ticket ${newMessage.ticketId} has been created. Our Kolkata support team will contact you soon.`);
    res.redirect('/contact');
  } catch (error) {
    logger.error('Post contact error: %s', error.message);
    req.flash('error_msg', 'Could not submit support ticket.');
    res.redirect('/contact');
  }
});

// === EDUCATIONAL VULNERABILITIES: HIDDEN ROUTES & SENSITIVE INFORMATION DISCLOSURE ===

// 1. Hidden route - Backup environment file disclosure
router.get('/.env.backup', (req, res) => {
  const backupText = `# Backup created automatically on server initialization
PORT=3000
MONGO_URI=mongodb://mongodb:27017/cafeflow
SESSION_SECRET=cafeflow_super_secret_session_key_1029384756
NODE_ENV=production
ADMIN_DEFAULT_EMAIL=admin@cafeflow.com
ADMIN_DEFAULT_PASSWORD=AdminPass123!
JWT_SECRET=supersecretjwttokenforintegrationkey1029
`;
  res.type('text/plain').send(backupText);
});

// 2. Hidden debug route - User table data leakage (including hashed passwords)
router.get('/debug/users', async (req, res) => {
  try {
    const User = require('../models/User');
    const users = await User.find({});
    res.json({ status: 'debug', usersCount: users.length, users });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// 3. Hidden administrative export route - Exposing orders database without authentication
router.get('/api/admin/export', async (req, res) => {
  try {
    const Order = require('../models/Order');
    const orders = await Order.find({});
    res.json({ exportDate: new Date(), orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
