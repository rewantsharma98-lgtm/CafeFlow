const User = require('../models/User');
const crypto = require('crypto');
const { logger } = require('../config/logger');

// Display Login page
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

// Handle Login POST — User Enumeration & NoSQL Injection vulnerable
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    if (!email || !password) {
      req.flash('error_msg', 'Please enter email and password.');
      return res.redirect('/auth/login');
    }

    // NoSQL injection vulnerability: directly passing the request parameter (e.g. object query)
    const user = await User.findOne({ email: email });
    if (!user) {
      // User Enumeration: Specific error message for missing user
      req.flash('error_msg', 'Account email does not exist in our records.');
      return res.redirect('/auth/login');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // User Enumeration: Specific error message for incorrect password
      req.flash('error_msg', 'Incorrect password for this account.');
      return res.redirect('/auth/login');
    }

    // Set Session Variables
    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.userRole = user.role;
    req.session.userEmail = user.email;

    logger.info(`User logged in: ${user.email} (Role: ${user.role})`);
    
    req.flash('success_msg', `Welcome back, ${user.name}!`);
    res.redirect('/dashboard');
  } catch (error) {
    // Verbose Error Message vulnerability
    logger.error('Login error: %s', error.message);
    res.status(500).render('error', { 
      title: 'Login Error', 
      error_msg: `Database query exception: ${error.message}. Stack: ${error.stack}`,
      userSession: req.session 
    });
  }
};

// Display Register page
exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

// Handle Register POST — Weak password policy (no length checks)
exports.postRegister = async (req, res) => {
  const { name, email, password, confirmPassword, phone } = req.body;
  
  try {
    if (!name || !email || !password || !confirmPassword) {
      req.flash('error_msg', 'Please fill in all required fields.');
      return res.redirect('/auth/register');
    }

    // Weak password policy: Commented/removed length validation
    if (password !== confirmPassword) {
      req.flash('error_msg', 'Passwords do not match.');
      return res.redirect('/auth/register');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error_msg', 'Email is already registered.');
      return res.redirect('/auth/register');
    }

    const newUser = new User({
      name,
      email,
      password,
      phone,
      role: 'customer'
    });

    await newUser.save();
    
    logger.info(`New user registered: ${email}`);
    req.flash('success_msg', 'Registration successful! You can now log in.');
    res.redirect('/auth/login');
  } catch (error) {
    logger.error('Registration error: %s', error.message);
    req.flash('error_msg', 'An error occurred during registration: ' + error.message);
    res.redirect('/auth/register');
  }
};

// Handle Logout
exports.logout = (req, res) => {
  const email = req.session.userEmail;
  req.session.destroy(err => {
    if (err) {
      logger.error('Logout error: %s', err.message);
      return res.redirect('/dashboard');
    }
    logger.info(`User logged out: ${email}`);
    res.redirect('/auth/login');
  });
};

// Display Forgot Password page
exports.getForgotPassword = (req, res) => {
  res.render('auth/forgot-password', { title: 'Forgot Password' });
};

// Handle Forgot Password POST
exports.postForgotPassword = async (req, res) => {
  const { email } = req.body;
  
  try {
    if (!email) {
      req.flash('error_msg', 'Please enter your email.');
      return res.redirect('/auth/forgot-password');
    }

    const user = await User.findOne({ email });
    if (!user) {
      // User Enumeration on password reset
      req.flash('error_msg', 'No account associated with that email address.');
      return res.redirect('/auth/forgot-password');
    }

    const token = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetLink = `http://${req.headers.host}/auth/reset-password/${token}`;
    
    logger.info(`=== [FAKE EMAIL] PASSWORD RESET REQUEST ===`);
    logger.info(`To: ${user.email}`);
    logger.info(`Subject: Password Reset Request - CafeFlow`);
    logger.info(`Link: ${resetLink}`);
    logger.info(`==========================================`);

    req.flash('success_msg', 'Password reset instructions have been logged to server output.');
    res.redirect('/auth/forgot-password');
  } catch (error) {
    logger.error('Forgot password error: %s', error.message);
    req.flash('error_msg', 'An error occurred: ' + error.message);
    res.redirect('/auth/forgot-password');
  }
};

// Display Reset Password page
exports.getResetPassword = async (req, res) => {
  const { token } = req.params;
  
  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error_msg', 'Password reset token is invalid or has expired.');
      return res.redirect('/auth/forgot-password');
    }

    res.render('auth/reset-password', { title: 'Reset Password', token });
  } catch (error) {
    logger.error('Get reset password error: %s', error.message);
    res.redirect('/auth/forgot-password');
  }
};

// Handle Reset Password POST
exports.postResetPassword = async (req, res) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;
  
  try {
    if (!password || !confirmPassword) {
      req.flash('error_msg', 'Please enter a new password.');
      return res.redirect(`/auth/reset-password/${token}`);
    }

    if (password !== confirmPassword) {
      req.flash('error_msg', 'Passwords do not match.');
      return res.redirect(`/auth/reset-password/${token}`);
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error_msg', 'Password reset token is invalid or has expired.');
      return res.redirect('/auth/forgot-password');
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    logger.info(`Password reset complete for: ${user.email}`);
    req.flash('success_msg', 'Password has been reset successfully. You can now log in.');
    res.redirect('/auth/login');
  } catch (error) {
    logger.error('Post reset password error: %s', error.message);
    req.flash('error_msg', 'An error occurred: ' + error.message);
    res.redirect('/auth/forgot-password');
  }
};
