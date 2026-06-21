const Reservation = require('../models/Reservation');
const { logger } = require('../config/logger');

exports.getBook = (req, res) => {
  res.render('reservations/book', { title: 'Reserve a Table', userSession: req.session });
};

exports.postBook = async (req, res) => {
  const { date, time, guests, specialRequests, occasion } = req.body;
  try {
    if (!date || !time || !guests) {
      req.flash('error_msg', 'Please fill all required fields.');
      return res.redirect('/reservations/book');
    }
    if (new Date(date) < new Date().setHours(0, 0, 0, 0)) {
      req.flash('error_msg', 'Please select a future date.');
      return res.redirect('/reservations/book');
    }
    const reservation = new Reservation({
      customer: req.session.userId,
      date, time,
      guests: parseInt(guests),
      specialRequests,
      occasion
    });
    await reservation.save();
    logger.info(`Reservation created by user ${req.session.userId} for ${date} at ${time}`);
    req.flash('success_msg', `Table reserved for ${guests} guest(s) on ${date} at ${time}. We'll confirm shortly!`);
    res.redirect('/reservations');
  } catch (err) {
    logger.error('Reservation error: %s', err.message);
    req.flash('error_msg', 'An error occurred. Please try again.');
    res.redirect('/reservations/book');
  }
};

exports.getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ customer: req.session.userId }).sort({ createdAt: -1 });
    res.render('reservations/list', { title: 'My Reservations', reservations, userSession: req.session });
  } catch (err) {
    req.flash('error_msg', 'Could not load reservations.');
    res.redirect('/dashboard');
  }
};

exports.cancelReservation = async (req, res) => {
  try {
    const r = await Reservation.findById(req.body.reservationId);
    if (!r || r.customer.toString() !== req.session.userId) {
      req.flash('error_msg', 'Access denied.');
      return res.redirect('/reservations');
    }
    r.status = 'cancelled';
    await r.save();
    req.flash('success_msg', 'Reservation cancelled.');
    res.redirect('/reservations');
  } catch (err) {
    req.flash('error_msg', err.message);
    res.redirect('/reservations');
  }
};
