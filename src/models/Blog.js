const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  excerpt: { type: String, required: true },
  content: { type: String, required: true },
  coverImage: { type: String, default: '/static/img/blog/default-blog.jpg' },
  author: { type: String, default: 'CafeFlow Team' },
  tags: [String],
  category: { type: String, default: 'Coffee Culture' },
  readTime: { type: Number, default: 5 },
  isPublished: { type: Boolean, default: true },
  publishedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Blog', blogSchema);
