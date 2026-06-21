require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const connectDB = require('./src/config/db');
const { logger, accessLogger } = require('./src/config/logger');

// Express App Initialization
const app = express();

// View Engine Configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// Body Parser Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Directory Enumeration vulnerability - custom index listing for uploads/profiles
app.get('/static/uploads/profiles', (req, res) => {
  const dirPath = path.join(__dirname, 'public/uploads/profiles');
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  fs.readdir(dirPath, (err, files) => {
    if (err) {
      return res.status(500).send('Error listing uploads');
    }
    res.setHeader('Content-Type', 'text/html');
    let html = `<!DOCTYPE html><html><head><title>Index of /static/uploads/profiles</title></head><body><h1>Index of /static/uploads/profiles</h1><hr><ul>`;
    html += `<li><a href="../">Parent Directory</a></li>`;
    files.forEach(file => {
      html += `<li><a href="/static/uploads/profiles/${file}">${file}</a></li>`;
    });
    html += `</ul><hr><address>CafeFlow SaaS WebServer</address></body></html>`;
    res.send(html);
  });
});

// Static Files Configuration
app.use('/static', express.static(path.join(__dirname, 'public')));

// Database Connection
connectDB();

// Express Session Configuration
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/cafeflow';
app.use(session({
  secret: process.env.SESSION_SECRET || 'cafeflow_super_secret_session_key_1029384756',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: mongoUri,
    collectionName: 'sessions',
    ttl: 14 * 24 * 60 * 60 // 14 days
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
    secure: process.env.NODE_ENV === 'production' && false // set to false for local dev under http proxy
  }
}));

// Connect Flash Middleware
app.use(flash());

// Request logger middleware (logs each request to access.log)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    accessLogger.info(`${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms - IP: ${req.ip} - Agent: ${req.headers['user-agent']}`);
  });
  next();
});

// Global Template Local Variables Injection
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.userSession = req.session;
  
  // Cart item count injector
  res.locals.cartCount = req.session.cart ? req.session.cart.reduce((s, i) => s + i.quantity, 0) : 0;
  next();
});

// Import Router Files
const mainRoutes = require('./src/routes/main');
const authRoutes = require('./src/routes/auth');
const dashboardRoutes = require('./src/routes/dashboard');
const menuRoutes = require('./src/routes/menu');
const orderRoutes = require('./src/routes/orders');
const reservationRoutes = require('./src/routes/reservations');
const reviewRoutes = require('./src/routes/reviews');
const blogRoutes = require('./src/routes/blog');
const adminRoutes = require('./src/routes/admin');

// Map Routes to Express App
app.use('/', mainRoutes);
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/menu', menuRoutes);
app.use('/orders', orderRoutes);
app.use('/reservations', reservationRoutes);
app.use('/reviews', reviewRoutes);
app.use('/blog', blogRoutes);
app.use('/admin', adminRoutes);

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).render('404', { title: '404 - Not Found', userSession: req.session });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled Server Exception: %s', err.message, { stack: err.stack });
  
  if (res.headersSent) {
    return next(err);
  }
  
  // Verbose Error Message vulnerability - returns stack traces to user
  res.status(500).render('error', { 
    title: '500 - Internal Server Error',
    error_msg: `System Exception: ${err.message}. Stack trace: ${err.stack}`,
    userSession: req.session 
  });
});

// Start Express Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`CafeFlow SaaS application is listening on port ${PORT}`);
});
