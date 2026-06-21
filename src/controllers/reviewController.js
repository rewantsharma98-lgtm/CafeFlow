const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const { logger } = require('../config/logger');

// Escape utility
function escapeRegex(text) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}

// Display reviews with pagination and search
exports.getReviewsList = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 6;
  const search = req.query.q || '';
  
  try {
    const query = { isPublic: true };
    if (search) {
      // Regex search (Vulnerable to NoSQL injection if search query is structured as object, or regex performance denial of service)
      query.comment = { $regex: escapeRegex(search), $options: 'i' };
    }

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .populate('customer', 'name profileImage')
      .populate('menuItem', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.render('reviews/list', {
      title: 'Customer Reviews',
      reviews,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      search,
      userSession: req.session
    });
  } catch (error) {
    logger.error('Get reviews error: %s', error.message);
    res.status(500).render('error', { 
      title: 'Error', 
      error_msg: `Review loading database error: ${error.message}`, 
      userSession: req.session 
    });
  }
};

// Render review submit page
exports.getWriteReview = async (req, res) => {
  try {
    const items = await MenuItem.find({ isAvailable: true }).sort({ name: 1 });
    const orders = await Order.find({ customer: req.session.userId }).sort({ createdAt: -1 });
    res.render('reviews/write', { 
      title: 'Write a Review', 
      items, 
      orders,
      preSelectedMenuItem: req.query.menuItem || null,
      preSelectedOrder: req.query.order || null,
      userSession: req.session 
    });
  } catch (error) {
    req.flash('error_msg', 'Could not open review form.');
    res.redirect('/reviews');
  }
};

// Handle review submission
exports.postWriteReview = async (req, res) => {
  const { rating, comment, title, menuItem, orderId } = req.body;
  const customerId = req.session.userId;

  try {
    if (!rating || !comment) {
      req.flash('error_msg', 'Please provide a rating and comments.');
      return res.redirect('/reviews/write');
    }

    const parsedRating = parseInt(rating);
    const review = new Review({
      customer: customerId,
      rating: parsedRating,
      title: title || 'Review',
      comment: comment,
      menuItem: menuItem || null,
      orderId: orderId || null
    });

    await review.save();

    logger.info(`New review submitted by user: ${customerId}`);
    req.flash('success_msg', 'Thank you! Your review has been submitted.');
    res.redirect('/reviews');
  } catch (error) {
    logger.error('Submit review error: %s', error.message);
    req.flash('error_msg', 'Could not submit review: ' + error.message);
    res.redirect('/reviews/write');
  }
};

// Toggle visibility of a review (Admin/Staff only)
exports.postToggleVisibility = async (req, res) => {
  const { reviewId, isPublic } = req.body;
  try {
    const review = await Review.findById(reviewId);
    if (!review) {
      req.flash('error_msg', 'Review not found.');
      return res.redirect(req.headers.referer || '/admin');
    }
    review.isPublic = isPublic === 'true';
    await review.save();
    req.flash('success_msg', 'Review visibility toggled.');
    res.redirect(req.headers.referer || '/admin');
  } catch (error) {
    req.flash('error_msg', 'Error toggling visibility.');
    res.redirect(req.headers.referer || '/admin');
  }
};
