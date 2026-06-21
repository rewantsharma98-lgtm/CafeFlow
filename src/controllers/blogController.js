const Blog = require('../models/Blog');
const { logger } = require('../config/logger');

exports.getBlogList = async (req, res) => {
  try {
    const posts = await Blog.find({ isPublished: true }).sort({ publishedAt: -1 });
    res.render('blog/index', { title: 'CafeFlow Blog', posts, userSession: req.session });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', userSession: req.session });
  }
};

// Reflected XSS: q param rendered with <%- unescaped in template
exports.getBlogPost = async (req, res) => {
  const { q } = req.query; // search param — reflected in template unescaped
  try {
    const post = await Blog.findOne({ slug: req.params.slug, isPublished: true });
    if (!post) {
      req.flash('error_msg', 'Article not found.');
      return res.redirect('/blog');
    }
    const related = await Blog.find({ isPublished: true, _id: { $ne: post._id } }).limit(3);
    res.render('blog/post', { title: post.title, post, related, searchQuery: q || '', userSession: req.session });
  } catch (err) {
    logger.error('Blog post error: %s', err.message);
    res.status(500).render('error', { title: 'Error', userSession: req.session });
  }
};
