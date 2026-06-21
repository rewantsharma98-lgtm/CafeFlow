const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { logger } = require('../config/logger');

// Render booking page
exports.getBook = async (req, res) => {
  try {
    // Find all staff members to populate the select dropdown
    const staffMembers = await User.find({ role: 'staff' }).select('name email');
    res.render('dashboard/book', { title: 'Book Appointment', staffMembers });
  } catch (error) {
    logger.error('Get book page error: %s', error.message);
    req.flash('error_msg', 'An error occurred loading the booking page.');
    res.redirect('/dashboard');
  }
};

// Create new appointment booking
exports.postBook = async (req, res) => {
  const { staffId, dateTime, service, notes } = req.body;
  const customerId = req.session.userId;
  
  try {
    if (!staffId || !dateTime || !service) {
      req.flash('error_msg', 'Please fill in all required fields.');
      return res.redirect('/appointments/book');
    }

    const bookingDate = new Date(dateTime);
    if (bookingDate <= new Date()) {
      req.flash('error_msg', 'Appointment date/time must be in the future.');
      return res.redirect('/appointments/book');
    }

    // Verify staff exists and has staff role
    const staff = await User.findOne({ _id: staffId, role: 'staff' });
    if (!staff) {
      req.flash('error_msg', 'Selected staff member is invalid.');
      return res.redirect('/appointments/book');
    }

    const appointment = new Appointment({
      customer: customerId,
      staff: staffId,
      dateTime: bookingDate,
      service,
      notes
    });

    await appointment.save();

    logger.info(`Appointment booked: Customer ID ${customerId} with Staff ID ${staffId} on ${dateTime}`);
    req.flash('success_msg', 'Your appointment has been booked and is pending confirmation.');
    res.redirect('/dashboard');
  } catch (error) {
    logger.error('Post book error: %s', error.message);
    req.flash('error_msg', 'An error occurred booking your appointment.');
    res.redirect('/appointments/book');
  }
};

// Cancel an appointment
exports.postCancel = async (req, res) => {
  const { appointmentId } = req.body;
  const userId = req.session.userId;
  const role = req.session.userRole;
  
  try {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      req.flash('error_msg', 'Appointment not found.');
      return res.redirect('/dashboard');
    }

    // Authorization check: Customer can only cancel their own. Staff and Admin can cancel any.
    if (role === 'customer' && appointment.customer.toString() !== userId) {
      logger.warn(`Unauthorized appointment cancel attempt: User ${userId} tried to cancel Appointment ${appointmentId}`);
      req.flash('error_msg', 'Access denied.');
      return res.redirect('/dashboard');
    }

    appointment.status = 'cancelled';
    await appointment.save();

    logger.info(`Appointment ${appointmentId} cancelled by user ${userId} (${role})`);
    req.flash('success_msg', 'Appointment cancelled successfully.');
    res.redirect('/dashboard');
  } catch (error) {
    logger.error('Cancel appointment error: %s', error.message);
    req.flash('error_msg', 'An error occurred cancelling your appointment.');
    res.redirect('/dashboard');
  }
};

// Update appointment status (Staff or Admin only)
exports.postStatusUpdate = async (req, res) => {
  const { appointmentId, status } = req.body;
  const userId = req.session.userId;
  
  try {
    if (!['confirmed', 'completed', 'cancelled'].includes(status)) {
      req.flash('error_msg', 'Invalid status update request.');
      return res.redirect('/dashboard');
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      req.flash('error_msg', 'Appointment not found.');
      return res.redirect('/dashboard');
    }

    // Verify current user is the assigned staff or an admin
    if (req.session.userRole !== 'admin' && appointment.staff.toString() !== userId) {
      logger.warn(`Unauthorized status update attempt: User ${userId} tried to modify Appointment ${appointmentId}`);
      req.flash('error_msg', 'Access denied.');
      return res.redirect('/dashboard');
    }

    appointment.status = status;
    await appointment.save();

    logger.info(`Appointment ${appointmentId} status updated to '${status}' by staff/admin ${userId}`);
    req.flash('success_msg', `Appointment status updated to ${status}.`);
    res.redirect('/dashboard');
  } catch (error) {
    logger.error('Update appointment status error: %s', error.message);
    req.flash('error_msg', 'An error occurred updating appointment status.');
    res.redirect('/dashboard');
  }
};
