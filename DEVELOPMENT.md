# CafeFlow Development Guide

## Getting Started with Development

This guide helps developers set up a local development environment and extend CafeFlow.

### Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- MongoDB 6.0+ ([Download](https://www.mongodb.com/try/download/community))
- Git
- VS Code (recommended) with extensions:
  - ES7+ React/Redux/React-Native snippets
  - MongoDB for VS Code
  - Thunder Client or REST Client

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd CafeFlow

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env for local development
# Change MONGO_URI if using MongoDB Atlas
# MONGO_URI=mongodb://localhost:27017/cafeflow

# Start MongoDB
mongod

# Seed database
npm run seed

# Start development server with auto-reload
npm run dev
```

Access at: http://localhost:3000

---

## Development Workflow

### Running in Development Mode

```bash
# Starts Node.js with nodemon (auto-reload on file changes)
npm run dev

# Server runs at http://localhost:3000
# Changes to .js, .ejs files automatically reload
# No need to restart server
```

### Project Structure for Development

```
src/
├── config/
│   ├── db.js          # MongoDB connection
│   └── logger.js      # Winston logging setup
├── controllers/
│   └── *.js           # Business logic (80% of your work)
├── middleware/
│   ├── auth.js        # Authentication middleware
│   └── upload.js      # File upload handling
├── models/
│   └── *.js           # Mongoose schemas
├── routes/
│   └── *.js           # Express route definitions
└── views/
    └── *.ejs          # EJS templates
```

---

## Adding a New Feature

### Example: Add Product Ratings API

#### 1. Create Model

**File: `src/models/Rating.js`**

```javascript
const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rating', ratingSchema);
```

#### 2. Create Controller

**File: `src/controllers/ratingController.js`**

```javascript
const Rating = require('../models/Rating');
const MenuItem = require('../models/MenuItem');
const { logger } = require('../config/logger');

exports.postRate = async (req, res) => {
  const { menuItemId, rating, comment } = req.body;
  
  try {
    // Validate input
    if (!menuItemId || !rating) {
      return res.json({ success: false, error: 'Missing fields' });
    }
    
    if (rating < 1 || rating > 5) {
      return res.json({ success: false, error: 'Invalid rating' });
    }
    
    // Check if menu item exists
    const item = await MenuItem.findById(menuItemId);
    if (!item) {
      return res.json({ success: false, error: 'Item not found' });
    }
    
    // Save rating
    const newRating = new Rating({
      customer: req.session.userId,
      menuItem: menuItemId,
      rating: parseInt(rating),
      comment: comment || null
    });
    
    await newRating.save();
    
    // Update menu item average rating
    const ratings = await Rating.find({ menuItem: menuItemId });
    const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
    await MenuItem.findByIdAndUpdate(menuItemId, {
      rating: avgRating,
      ratingCount: ratings.length
    });
    
    logger.info(`Rating created: ${newRating._id}`);
    res.json({ success: true, message: 'Rating saved' });
  } catch (error) {
    logger.error('Rating error: %s', error.message);
    res.json({ success: false, error: error.message });
  }
};
```

#### 3. Create Route

**File: `src/routes/ratings.js`**

```javascript
const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { isAuthenticated } = require('../middleware/auth');

router.post('/', isAuthenticated, ratingController.postRate);

module.exports = router;
```

#### 4. Mount Route in server.js

```javascript
const ratingRoutes = require('./src/routes/ratings');
// ... other routes ...
app.use('/ratings', ratingRoutes);
```

#### 5. Create View (if needed)

**File: `src/views/rating-form.ejs`**

```ejs
<div class="rating-form">
  <form id="ratingForm">
    <div class="form-group">
      <label>Rating:</label>
      <select name="rating" required>
        <option>1 - Poor</option>
        <option>2 - Fair</option>
        <option>3 - Good</option>
        <option>4 - Very Good</option>
        <option>5 - Excellent</option>
      </select>
    </div>
    
    <div class="form-group">
      <label>Comment:</label>
      <textarea name="comment" rows="3"></textarea>
    </div>
    
    <button type="submit">Submit Rating</button>
  </form>
</div>

<script>
  document.getElementById('ratingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const response = await fetch('/ratings', {
      method: 'POST',
      body: form
    });
    const result = await response.json();
    if (result.success) alert('Rating saved!');
    else alert('Error: ' + result.error);
  });
</script>
```

---

## Common Development Tasks

### Adding a New Route

1. Create controller method in `src/controllers/`
2. Create route file in `src/routes/` (or add to existing)
3. Mount in `server.js`: `app.use('/path', routes)`
4. Create view if rendering HTML
5. Test the endpoint

### Adding a New Database Model

1. Create file in `src/models/`
2. Define Mongoose schema
3. Use in controller with `await Model.find()`, etc.
4. Update seed.js if needed for testing

### Creating Middleware

1. Create file in `src/middleware/`
2. Export function: `module.exports = (req, res, next) => { ... }`
3. Use in routes: `router.get('/', middleware, controller)`

### Adding EJS Partials

1. Create file in `src/views/partials/`
2. Include in templates: `<%- include('partials/name') %>`
3. Pass variables: `<%- include('partials/name', {var: value}) %>`

---

## Database Operations

### Query Examples

```javascript
// Find one
const user = await User.findOne({ email: 'test@example.com' });

// Find multiple
const orders = await Order.find({ customer: userId }).limit(10);

// Find by ID
const item = await MenuItem.findById(itemId);

// Update
await MenuItem.findByIdAndUpdate(itemId, { price: 100 });

// Delete
await MenuItem.findByIdAndDelete(itemId);

// Aggregate
const stats = await Order.aggregate([
  { $match: { orderStatus: 'delivered' } },
  { $group: { _id: null, total: { $sum: '$total' } } }
]);

// Populate relations
const orders = await Order.find().populate('customer', 'name email');
```

### Working with Sessions

```javascript
// Store in session
req.session.userId = user._id;
req.session.userRole = user.role;

// Retrieve from session
const userId = req.session.userId;

// Check session
if (req.session && req.session.userId) {
  // User is authenticated
}

// Destroy session
req.session.destroy();
```

---

## Debugging

### Using Logger

```javascript
const { logger } = require('../config/logger');

// Log info
logger.info('User logged in: ' + email);

// Log error with stack
logger.error('Database error: %s', err.message, { stack: err.stack });

// Log warning
logger.warn('Unusual activity detected');

// View logs
// tail -f logs/application.log
// tail -f logs/error.log
```

### Console Debugging

```javascript
// Print to console (development only)
console.log('Debug info:', variable);

// Use VS Code debugger
// Set breakpoint, run with debugger, step through code
```

### MongoDB Queries

```bash
# Connect to MongoDB
mongosh

# List databases
show dbs

# Use database
use cafeflow

# List collections
show collections

# Query collection
db.users.findOne()
db.orders.find().limit(5)

# Update document
db.users.updateOne({email: 'test@example.com'}, {$set: {role: 'admin'}})

# Delete document
db.orders.deleteOne({_id: ObjectId('...')})
```

---

## Testing Locally

### Manual Testing

1. Create test data via seed.js
2. Login with test accounts
3. Perform actions (order, reservation, etc.)
4. Verify database changes
5. Check logs for errors

### API Testing with curl

```bash
# GET request
curl http://localhost:3000/menu

# POST request
curl -X POST http://localhost:3000/auth/login \
  -d "email=test@example.com&password=test" \
  -b "cookies.txt" -c "cookies.txt"

# With JSON
curl -X POST http://localhost:3000/api/endpoint \
  -H "Content-Type: application/json" \
  -d '{"key": "value"}'
```

### Testing with Postman

1. Download [Postman](https://www.postman.com/)
2. Create new request
3. Set method (GET, POST, etc.)
4. Enter URL
5. Add body data
6. Click "Send"
7. View response

---

## Performance Tips

1. **Database Indexing**
   ```javascript
   // Add index for frequently queried fields
   userSchema.index({ email: 1 });
   orderSchema.index({ customer: 1, createdAt: -1 });
   ```

2. **Pagination**
   ```javascript
   const page = req.query.page || 1;
   const limit = 10;
   const skip = (page - 1) * limit;
   const items = await Item.find().skip(skip).limit(limit);
   ```

3. **Selective Queries**
   ```javascript
   // Only get fields you need
   const users = await User.find().select('name email');
   ```

4. **Caching**
   ```javascript
   // Cache frequently accessed data
   const menuCache = {};
   const getMenu = async () => {
     if (menuCache.items) return menuCache.items;
     menuCache.items = await MenuItem.find();
     return menuCache.items;
   };
   ```

---

## Security Reminders for Development

⚠️ **Important:**
- Never commit `.env` with real secrets
- Validate all user inputs
- Escape output in templates
- Check user permissions before operations
- Log security events
- Use strong session secrets
- Keep dependencies updated
- Test for OWASP Top 10 vulnerabilities

---

## Useful VS Code Extensions

- **REST Client** - Test APIs within VS Code
- **Prettier** - Code formatter
- **ESLint** - JavaScript linter
- **Thunder Client** - API testing
- **MongoDB for VS Code** - Browse MongoDB
- **Postman** - API testing (alternative)

---

## Common Errors & Fixes

### "Cannot find module 'express'"
```bash
npm install
```

### "Cannot connect to MongoDB"
```bash
# Ensure MongoDB is running
mongod

# Check MONGO_URI in .env
MONGO_URI=mongodb://localhost:27017/cafeflow
```

### "Port 3000 already in use"
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Session data not persisting
```bash
# Ensure MongoDB is running and accessible
# Check SESSION_SECRET is set
# Clear browser cookies and cache
```

### Changes not reloading
```bash
# Ensure using npm run dev (not npm start)
# Check nodemon is installed: npm list nodemon
# Restart with npm run dev
```

---

## Resources for Developers

- **Express.js Docs**: https://expressjs.com/
- **Mongoose Docs**: https://mongoosejs.com/
- **EJS Template Syntax**: https://ejs.co/
- **Bootstrap 5**: https://getbootstrap.com/docs/5.0/
- **Node.js Best Practices**: https://github.com/goldbergyoni/nodebestpractices
- **Security**: https://owasp.org/

---

## Contributing Code

Before submitting pull request:

1. Code follows style guidelines (see CONTRIBUTING.md)
2. Add comments for complex logic
3. Test changes locally
4. Update documentation if needed
5. No debug console.log() statements
6. No hardcoded values

---

## Next Steps

- Study [ARCHITECTURE.md](ARCHITECTURE.md) for system design
- Review existing controllers for patterns
- Check [SECURITY.md](SECURITY.md) for security considerations
- Start by modifying existing features
- Then create new features
- Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting PRs

---

Happy coding! 🚀

