const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: String,
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['General', 'Order Issue', 'Reservation', 'Feedback', 'Billing', 'Other'],
    default: 'General'
  },
  status: { type: String, enum: ['unread', 'read', 'replied', 'resolved'], default: 'unread' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

contactMessageSchema.pre('save', function(next) {
  if (!this.ticketId) {
    this.ticketId = 'TKT' + Date.now().toString().slice(-6);
  }
  next();
});

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
