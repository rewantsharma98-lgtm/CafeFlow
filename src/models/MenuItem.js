const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['Coffee', 'Tea', 'Desserts', 'Sandwiches', 'Pizza', 'Pasta', 'Breakfast', 'Indian Snacks', 'Cold Drinks']
  },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, default: '/static/img/menu/default-item.jpg' },
  rating: { type: Number, default: 4.0, min: 1, max: 5 },
  ratingCount: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isVeg: { type: Boolean, default: true },
  tags: [String],
  preparationTime: { type: Number, default: 10 }, // minutes
  calories: Number,
  allergens: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
