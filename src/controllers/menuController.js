const MenuItem = require('../models/MenuItem');
const { logger } = require('../config/logger');

exports.getMenu = async (req, res) => {
  const { category, q } = req.query;
  try {
    const filter = { isAvailable: true };
    if (category && category !== 'All') filter.category = category;
    if (q) filter.name = { $regex: q, $options: 'i' };

    const items = await MenuItem.find(filter).sort({ isBestseller: -1, rating: -1 });

    const categories = ['All', 'Coffee', 'Tea', 'Desserts', 'Sandwiches', 'Pizza', 'Pasta', 'Breakfast', 'Indian Snacks', 'Cold Drinks'];

    const grouped = {};
    categories.slice(1).forEach(cat => {
      grouped[cat] = items.filter(i => i.category === cat);
    });

    res.render('menu', {
      title: 'Our Menu',
      items,
      grouped,
      categories,
      activeCategory: category || 'All',
      search: q || '',
      userSession: req.session
    });
  } catch (err) {
    logger.error('Menu error: %s', err.message);
    res.status(500).render('error', { title: 'Error', userSession: req.session });
  }
};

// JSON API - intentionally verbose (exposes all fields including internal)
exports.getMenuApi = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) filter.category = category;
    const items = await MenuItem.find(filter);
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    // Verbose error disclosure
    res.status(500).json({ success: false, error: err.message, stack: err.stack });
  }
};
