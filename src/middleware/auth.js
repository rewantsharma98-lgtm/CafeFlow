const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  req.flash('error_msg', 'Please log in to view this resource.');
  res.redirect('/auth/login');
};

const isUnauthenticated = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return next();
  }
  res.redirect('/dashboard');
};

const hasRole = (roles) => {
  return (req, res, next) => {
    if (!req.session || !req.session.userRole) {
      req.flash('error_msg', 'Access denied.');
      return res.redirect('/auth/login');
    }
    
    if (roles.includes(req.session.userRole)) {
      return next();
    }
    
    req.flash('error_msg', 'Access denied. You do not have the required permissions.');
    res.redirect('/dashboard');
  };
};

module.exports = {
  isAuthenticated,
  isUnauthenticated,
  hasRole
};
