# CafeFlow Architecture

## System Overview

CafeFlow is a three-tier web application with the following architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Layer (Browser)                  │
│                   Bootstrap 5 + Vanilla JS                   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/HTTPS
┌──────────────────────▼──────────────────────────────────────┐
│                    Nginx Reverse Proxy                       │
│  - Static file serving (/public)                             │
│  - Request routing to Node.js                                │
│  - Connection pooling                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP
┌──────────────────────▼──────────────────────────────────────┐
│               Application Layer (Node.js)                    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Express.js Server                                  │    │
│  │  - Routing                                          │    │
│  │  - Middleware pipeline                              │    │
│  │  - Session management                               │    │
│  │  - Error handling                                   │    │
│  └─────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Controllers & Business Logic                       │    │
│  │  - authController.js      - Authentication          │    │
│  │  - menuController.js      - Menu management         │    │
│  │  - orderController.js     - Order processing        │    │
│  │  - dashboardController.js - User dashboards         │    │
│  │  - adminController.js     - Admin operations        │    │
│  │  - ...and more                                      │    │
│  └─────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Middleware                                         │    │
│  │  - auth.js     - Authentication & authorization    │    │
│  │  - upload.js   - File upload handling               │    │
│  └─────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  View Layer (EJS Templates)                         │    │
│  │  - index.ejs           - Homepage                   │    │
│  │  - menu.ejs            - Menu browsing              │    │
│  │  - dashboard/*.ejs     - User dashboards            │    │
│  │  - admin/*.ejs         - Admin interfaces           │    │
│  │  - auth/*.ejs          - Authentication pages       │    │
│  └─────────────────────────────────────────────────────┘    │
└──────────────────────┬──────────────────────────────────────┘
                       │ TCP/IP
┌──────────────────────▼──────────────────────────────────────┐
│               Data Layer (MongoDB)                           │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Mongoose ODM                                       │    │
│  │  - Schema definition                                │    │
│  │  - Validation                                       │    │
│  │  - Relationships                                    │    │
│  └─────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Database Collections                               │    │
│  │  - users          - User accounts & profiles        │    │
│  │  - menuitems      - Menu items & catalog            │    │
│  │  - orders         - Customer orders                 │    │
│  │  - reservations   - Table reservations              │    │
│  │  - reviews        - User reviews & ratings          │    │
│  │  - coupons        - Discount codes                  │    │
│  │  - blogs          - Blog posts                      │    │
│  │  - contactmessages - Support tickets               │    │
│  │  - sessions       - Express sessions                │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## Request Flow

### Example: Customer Places Order

```
1. User clicks "Order Online" on homepage
   ↓
2. Nginx receives HTTP request
   ↓
3. Nginx routes to Express app at http://web:3000/menu
   ↓
4. Express routes to menuController.getMenu()
   ↓
5. Controller queries MenuItem collection
   ↓
6. Mongoose returns menu items
   ↓
7. Controller renders menu.ejs with items
   ↓
8. Response sent back through Nginx
   ↓
9. Browser receives HTML and renders
   ↓
10. User adds items to cart (stored in session)
    ↓
11. User clicks checkout → orderController.getCheckout()
    ↓
12. User submits order → orderController.postCheckout()
    ↓
13. Order saved to MongoDB with tracking steps
    ↓
14. Customer redirected to order detail page
```

---

## Component Details

### 1. Express Application Server

**File:** `server.js`

Responsibilities:
- Express app initialization
- Middleware setup (body-parser, session, flash)
- Route mounting
- Error handling

**Middleware Pipeline:**
```
Request
  ↓
dotenv (load .env)
  ↓
express.json / urlencoded
  ↓
Express Session (MongoDB store)
  ↓
Connect Flash
  ↓
Access logging
  ↓
Template locals injection
  ↓
Route handlers
  ↓
404 handler
  ↓
Global error handler
  ↓
Response
```

### 2. Controllers

**Pattern:** Model-View-Controller (MVC)

Each controller exports handler functions:

```javascript
// Example: menuController.js
exports.getMenu = async (req, res) => {
  // 1. Extract parameters from request
  const { category, q } = req.query;
  
  // 2. Build query
  const filter = { isAvailable: true };
  if (category) filter.category = category;
  
  // 3. Query database
  const items = await MenuItem.find(filter);
  
  // 4. Render template with data
  res.render('menu', { items, categories });
};
```

**Key Controllers:**
- `authController.js` - Login, register, password reset (User Enumeration Vulnerability)
- `menuController.js` - Menu browsing and search
- `orderController.js` - Cart, checkout, order management (IDOR Vulnerability)
- `dashboardController.js` - Customer/Staff/Admin dashboards
- `adminController.js` - Admin operations (Analytics, User management)
- `reservationController.js` - Table reservations
- `reviewController.js` - Customer reviews
- `blogController.js` - Blog post display (Reflected XSS Vulnerability)

### 3. Middleware

**Authentication Middleware** (`src/middleware/auth.js`):

```javascript
// Checks if user is logged in
isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  res.redirect('/auth/login');
};

// Checks user role
hasRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.session.userRole))
      return res.redirect('/dashboard');
    next();
  };
};
```

**File Upload Middleware** (`src/middleware/upload.js`):

```javascript
// Multer configuration
// Stores files: public/uploads/profiles/
// Vulnerable: allows .php files via substring matching
```

### 4. Models (Mongoose Schemas)

**User Schema:**
```javascript
{
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  role: enum['customer', 'staff', 'admin'],
  phone: String,
  profileImage: String,
  addresses: [{...}],
  wishlist: [MenuItem._id],
  loyaltyPoints: Number,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: Date
}
```

**Order Schema:**
```javascript
{
  orderId: String (unique, generated),
  customer: User._id,
  items: [{menuItem, name, price, quantity, image}],
  deliveryAddress: {line1, line2, city, state, pincode},
  subtotal: Number,
  gst: Number (5%),
  deliveryCharge: Number (₹40),
  discount: Number (coupon discount),
  couponCode: String,
  total: Number,
  paymentMethod: enum['UPI', 'COD', 'Card'],
  paymentStatus: enum['pending', 'paid', 'failed'],
  orderStatus: enum['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
  trackingSteps: [{status, message, timestamp}],
  notes: String,
  createdAt: Date
}
```

Other Models:
- `MenuItem` - Menu items (name, price, category, rating, etc.)
- `Reservation` - Table reservations (customer, date, time, status, etc.)
- `Review` - User reviews (rating, comment, isPublic, etc.)
- `Coupon` - Discount codes (code, discountValue, maxUses, etc.)
- `Blog` - Blog posts (title, content, publishedAt, etc.)
- `ContactMessage` - Support tickets (name, email, subject, message, etc.)

### 5. Routes

**File Structure:** `src/routes/`

- `main.js` - Homepage, contact (Hidden vulnerable routes)
- `auth.js` - Login, register, password reset
- `menu.js` - Menu browsing, API
- `orders.js` - Cart, checkout, order management
- `reservations.js` - Booking, management
- `reviews.js` - Review listing and submission
- `blog.js` - Blog reading
- `dashboard.js` - Customer dashboard
- `admin.js` - Admin panel

**Route Mounting** (in server.js):
```javascript
app.use('/', mainRoutes);           // /
app.use('/auth', authRoutes);       // /auth/...
app.use('/menu', menuRoutes);       // /menu/...
app.use('/orders', orderRoutes);    // /orders/...
app.use('/reservations', routes);   // /reservations/...
app.use('/reviews', reviewRoutes);  // /reviews/...
app.use('/blog', blogRoutes);       // /blog/...
app.use('/dashboard', dashRoutes);  // /dashboard/...
app.use('/admin', adminRoutes);     // /admin/...
```

### 6. Views (EJS Templates)

**Directory Structure:** `src/views/`

**Partials** (included in other templates):
- `partials/header.ejs` - HTML head, fonts, stylesheets
- `partials/navbar.ejs` - Navigation bar with cart
- `partials/footer.ejs` - Footer content

**Main Pages:**
- `index.ejs` - Homepage (featured items, best sellers, blog, reviews)
- `menu.ejs` - Menu browsing with filters
- `contact.ejs` - Contact form
- `cart.ejs` - Shopping cart
- `checkout.ejs` - Order checkout
- `404.ejs` - Not found page
- `error.ejs` - Error page

**Customer Views** (`dashboard/`):
- `customer.ejs` - Main dashboard
- `profile.ejs` - User profile edit
- `addresses.ejs` - Manage delivery addresses
- `orders.ejs` - Order history
- `order-detail.ejs` - Order tracking details
- `wishlist.ejs` - Saved items
- `tickets.ejs` - Support tickets

**Admin Views** (`admin/`):
- `dashboard.ejs` - Admin overview
- `analytics.ejs` - Business metrics
- `users.ejs` - User management
- `menu.ejs` - Menu management
- `coupons.ejs` - Coupon management
- `orders.ejs` - Order management
- `reservations.ejs` - Reservation management
- `staff.ejs` - Staff management
- `logs.ejs` - System logs

### 7. Session Management

**Mechanism:** Express-session with MongoDB store

```javascript
session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: 'sessions',
    ttl: 14 * 24 * 60 * 60  // 14 days
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,  // 24 hours
    secure: false  // Set to true in production with HTTPS
  }
})
```

**Session Data Structure:**
```javascript
req.session = {
  userId: ObjectId,
  userName: String,
  userRole: 'customer' | 'staff' | 'admin',
  userEmail: String,
  cart: [{itemId, name, price, quantity}],
  cartDiscount: Number,
  appliedCoupon: String
}
```

### 8. Logging

**Winston Configuration** (`src/config/logger.js`):

```
logs/
├── application.log  - General application events
├── error.log        - Error stack traces
└── access.log       - HTTP request logs
```

Each log entry includes:
- Timestamp
- Log level (debug, info, warn, error)
- Message
- Stack trace (for errors)

**Access Logging** (in server.js):
```
[timestamp] METHOD URL status_code duration ms IP Agent
Example: [2024-01-15 10:30:45] GET /menu 200 - 45ms - IP: 192.168.1.1
```

### 9. Authentication & Authorization

**Password Hashing:**
- Using bcryptjs (10 salt rounds)
- Passwords never stored in plaintext

**Session-based Auth:**
1. User logs in with email/password
2. Password compared with bcrypt
3. User ID stored in session
4. Session cookie sent to client
5. Client sends cookie with each request
6. Middleware verifies session

**Role-based Access Control (RBAC):**
```javascript
// Route protection
router.get('/admin', isAuthenticated, hasRole(['admin']), ...);
router.get('/staff', isAuthenticated, hasRole(['staff', 'admin']), ...);
router.get('/customer', isAuthenticated, ...);  // Any logged-in user
```

---

## Database Design

### Collections Overview

| Collection | Purpose | Key Fields |
|-----------|---------|-----------|
| `users` | User accounts & profiles | email, role, password, addresses, wishlist |
| `menuitems` | Menu catalog | name, category, price, rating, isAvailable |
| `orders` | Customer orders | orderId, customer, items, total, orderStatus |
| `reservations` | Table bookings | customer, date, time, guests, status |
| `reviews` | User feedback | customer, rating, comment, isPublic |
| `coupons` | Discount codes | code, discountValue, maxUses, expiresAt |
| `blogs` | Blog articles | title, slug, content, publishedAt |
| `contactmessages` | Support tickets | ticketId, name, subject, message, status |
| `sessions` | Express sessions | sessionID, data, expires |

### Relationships

```
User
├── orders (1-to-many)
├── reservations (1-to-many)
├── reviews (1-to-many)
├── addresses (1-to-many, embedded)
└── wishlist (many-to-many, references MenuItem)

Order
├── customer (many-to-one, User)
├── items.menuItem (many-to-many via items)
└── trackingSteps (1-to-many, embedded)

MenuItem
├── reviews (1-to-many)
└── wishlist (many-to-many)

Review
├── customer (many-to-one, User)
└── menuItem (many-to-one, MenuItem)
```

---

## Security Architecture

### Authentication Flow

```
1. User visits /auth/login
   ↓
2. User enters email & password
   ↓
3. authController.postLogin() called
   ↓
4. User.findOne({email}) queries database
   ↓
5. bcrypt.compare(password, hash) verifies password
   ↓
6. If valid: session.userId = user._id
   ↓
7. Session stored in MongoDB
   ↓
8. Session cookie sent to client
   ↓
9. Client redirected to /dashboard
   ↓
10. Subsequent requests include session cookie
```

### Authorization Checks

```
isAuthenticated Middleware:
- Check: req.session && req.session.userId exists?
- If no: redirect to /auth/login
- If yes: proceed

hasRole Middleware:
- Check: req.session.userRole in allowed roles?
- If no: 403 Access denied
- If yes: proceed
```

### Intentional Vulnerabilities

1. **User Enumeration** - Different login error messages
2. **Weak Passwords** - No minimum length validation
3. **Information Disclosure** - Stack traces in error pages
4. **IDOR** - Order detail page doesn't check ownership
5. **Privilege Escalation** - Order status update missing role check
6. **Reflected XSS** - Blog search parameter unescaped
7. **Stored XSS** - Blog content rendered unescaped
8. **Insecure Upload** - File extension check allows bypassing
9. **Directory Enumeration** - Public upload directory listing
10. **Coupon Abuse** - No per-user usage tracking
11. **Hidden Routes** - Debug and backup endpoints exposed
12. **NoSQL Injection** - Placeholder for learning

---

## Deployment Architecture

### Docker Compose Services

```yaml
web:
  - Node.js application
  - Port: 3000 (internal), 80 (external via Nginx)
  - Environment: NODE_ENV=production
  - Volumes: logs/, public/uploads/

mongodb:
  - MongoDB database
  - Port: 27017 (internal only)
  - Volumes: mongo_data/

nginx:
  - Reverse proxy
  - Port: 80 (HTTP)
  - Static files: /public
  - Proxy: /api → web:3000
```

### Data Flow in Production

```
Internet Client
   ↓
Nginx (Port 80)
   ├→ Static files (CSS, JS, images)
   └→ Dynamic requests
      ↓
   Express App (Port 3000)
      ↓
   MongoDB (Port 27017)
```

---

## Performance Considerations

1. **Session Store** - MongoDB reduces memory usage vs. in-memory sessions
2. **Database Indexes** - Email, orderId, userId indexed for quick lookups
3. **Lazy Loading** - Relations loaded only when needed
4. **Static File Caching** - Nginx serves static files directly
5. **Connection Pooling** - MongoDB connection pool managed by Mongoose

---

## Error Handling

**Global Error Handler** (in server.js):

```javascript
app.use((err, req, res, next) => {
  logger.error('Unhandled Server Exception: %s', err.message, { stack: err.stack });
  
  // Intentional vulnerability: returns stack trace to user
  res.status(500).render('error', {
    error_msg: `System Exception: ${err.message}. Stack: ${err.stack}`
  });
});
```

**Best Practice:** Server-side logging only, generic error to client.

---

## Configuration Management

**Environment Variables** (`.env`):
```
PORT=3000
NODE_ENV=production
MONGO_URI=mongodb://mongodb:27017/cafeflow
SESSION_SECRET=cafeflow_super_secret_session_key_1029384756
```

**Runtime Behavior:**
- `NODE_ENV=production` disables verbose logging
- `NODE_ENV=development` enables detailed console logging
- Session secret should be strong and unique
- MongoDB URI points to containerized MongoDB

---

## Extensibility

### Adding a New Feature

**Example: Add Loyalty Points Redemption**

1. **Model** - Update User schema
   ```javascript
   loyaltyPoints: Number,
   redeemedPoints: [{date, amount}]
   ```

2. **Controller** - Add handler
   ```javascript
   exports.redeemPoints = async (req, res) => {
     const user = await User.findById(req.session.userId);
     if (user.loyaltyPoints >= 100) {
       user.loyaltyPoints -= 100;
       // Create discount/coupon
     }
   };
   ```

3. **Route** - Add endpoint
   ```javascript
   router.post('/redeem-points', isAuthenticated, redeemPoints);
   ```

4. **View** - Add UI element
   ```ejs
   <button onclick="redeemPoints()">Redeem <%= user.loyaltyPoints %> points</button>
   ```

---

## Monitoring & Maintenance

- **Logs** - Check application.log, error.log daily
- **Database** - Monitor MongoDB disk usage
- **Sessions** - MongoDB automatically cleans expired sessions (TTL index)
- **File Uploads** - Monitor public/uploads/ disk space

---

**For detailed API information, see [API.md](API.md)**
**For security vulnerabilities, see [SECURITY.md](SECURITY.md)**

