# CafeFlow - Indian Cafe SaaS Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js: 18+](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![MongoDB: 6.0+](https://img.shields.io/badge/MongoDB-6.0+-green.svg)](https://www.mongodb.com/)

> **CafeFlow** is a premium Indian cafe management and ordering platform built with Node.js, Express, MongoDB, and EJS. It features an intuitive customer interface, powerful admin dashboard, and a Level 1 security lab environment for learning common web vulnerabilities.

## 🎯 Overview

CafeFlow is designed as a realistic Indian cafe SaaS platform with the following characteristics:
- **Location:** Kolkata, India (Sector V & South Kolkata)
- **Specialty:** Artisanal coffee, Indian snacks, and fusion desserts
- **Multi-role System:** Customers, Staff, and Administrators
- **Comprehensive Features:** Orders, Reservations, Reviews, Blog, Analytics

### ⚠️ Security Lab Note
This project includes intentional vulnerabilities for educational purposes (Level 1). See [SECURITY.md](SECURITY.md) for details on learning objectives and secure implementations.

---

## 🚀 Features

### Customer Features
- 🛒 **Online Ordering** - Browse menu, add to cart, checkout
- 📦 **Order Tracking** - Real-time order status updates
- 📅 **Table Reservations** - Book tables with special requests
- ⭐ **Reviews & Ratings** - Share feedback on menu items
- 💌 **Support Tickets** - Contact cafe support
- 🏠 **Dashboard** - Manage addresses, wishlist, orders, reservations
- 💳 **Multiple Payments** - UPI, Card, COD support
- 🎁 **Coupons & Loyalty** - Apply discount codes and earn loyalty points

### Staff Features
- 📋 **Order Management** - View and update order status
- 📞 **Reservation Management** - Confirm and seat customers
- ⭐ **Review Moderation** - Manage customer reviews

### Admin Features
- 📊 **Analytics Dashboard** - Revenue, sales trends, top items
- 👥 **User Management** - Manage customers, staff, and roles
- 🍴 **Menu Management** - Add, edit, delete menu items
- 🎟️ **Coupon Management** - Create and manage discount codes
- 📦 **Order Management** - View all orders and analytics
- 📅 **Reservation Management** - Manage all table reservations
- 📊 **System Logs** - Access application and error logs
- 💬 **Support Messages** - Manage customer inquiries

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Runtime** | Node.js 18+ |
| **Framework** | Express.js 4.x |
| **Database** | MongoDB 6.0 |
| **ODM** | Mongoose 8.x |
| **Templating** | EJS |
| **Frontend** | Bootstrap 5, Vanilla JS |
| **Authentication** | Express-session, bcryptjs |
| **Logging** | Winston 3.x |
| **File Upload** | Multer |
| **Deployment** | Docker, Docker Compose, Nginx |

---

## 📋 Prerequisites

- **Docker** & **Docker Compose** (recommended)
- OR
- **Node.js** 18+ and **MongoDB** 6.0+

---

## 🚀 Installation

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/CafeFlow.git
cd CafeFlow

# Build and start all services
docker compose up --build -d

# Seed the database with sample data
docker compose exec web npm run seed

# Access the application
# Open http://localhost in your browser
```

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Create .env file (see .env.example)
cp .env.example .env

# Start MongoDB locally
mongod

# Run the application
npm run dev

# In another terminal, seed the database
npm run seed

# Access at http://localhost:3000
```

---

## 📝 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# Database
MONGO_URI=mongodb://mongodb:27017/cafeflow

# Session
SESSION_SECRET=your-secret-key-here-change-in-production
```

See `.env.example` for all available options.

---

## 🔐 Default Accounts

After running `npm run seed`, use these credentials to log in:

### Administrator
- **Email:** `admin@cafeflow.com`
- **Password:** `AdminPass123!`
- **Access:** Full admin dashboard

### Barista Staff
- **Email:** `aarav.barista@cafeflow.com` 
- **Password:** `StaffPass123!`
- **Email:** `diya.barista@cafeflow.com`
- **Password:** `StaffPass123!`

### Customers
- **Email:** `sourav@gmail.com`
- **Password:** `CustomerPass123!`
- **Email:** `priya@yahoo.com`
- **Password:** `CustomerPass123!`
- **Email:** `anirban@outlook.com`
- **Password:** `CustomerPass123!`

---

## 📁 Project Structure

```
CafeFlow/
├── public/
│   ├── css/              # Stylesheets
│   ├── js/               # Client-side JavaScript
│   └── uploads/          # User uploads
├── src/
│   ├── config/           # Database & logger config
│   ├── controllers/      # Request handlers
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   ├── orderController.js
│   │   ├── dashboardController.js
│   │   ├── adminController.js
│   │   └── ...
│   ├── middleware/       # Custom middleware
│   │   ├── auth.js       # Authentication
│   │   └── upload.js     # File upload
│   ├── models/           # Mongoose schemas
│   │   ├── User.js
│   │   ├── MenuItem.js
│   │   ├── Order.js
│   │   └── ...
│   ├── routes/           # Express routes
│   │   ├── main.js
│   │   ├── auth.js
│   │   ├── menu.js
│   │   └── ...
│   └── views/            # EJS templates
│       ├── partials/
│       ├── admin/
│       ├── dashboard/
│       └── ...
├── nginx/                # Nginx configuration
├── logs/                 # Application logs
├── docker-compose.yml    # Docker services
├── Dockerfile            # Container image
├── package.json          # Dependencies
├── server.js             # Main application file
└── seed.js               # Database seeding

```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed explanation.

---

## 🎓 Learning Objectives

This project is designed to teach:

1. **Web Vulnerabilities** (OWASP Top 10):
   - Injection attacks (NoSQL)
   - Authentication & authorization flaws
   - Information disclosure
   - Insecure file uploads
   - Cross-site scripting (XSS)

2. **Web Development**:
   - Node.js & Express patterns
   - MongoDB & Mongoose
   - Authentication & sessions
   - Role-based access control
   - Logging & monitoring

3. **DevOps**:
   - Docker containerization
   - Docker Compose orchestration
   - Nginx reverse proxy
   - Multi-container applications

See [SECURITY.md](SECURITY.md) for vulnerability details and fixes.

---

## 📖 API Documentation

### Public Endpoints
- `GET /` - Homepage
- `GET /menu` - Browse menu items
- `GET /blog` - View blog posts
- `GET /reviews` - View customer reviews
- `GET /contact` - Contact form
- `POST /contact` - Submit support ticket

### Authentication (Public)
- `GET /auth/login` - Login page
- `POST /auth/login` - Submit login
- `GET /auth/register` - Registration page
- `POST /auth/register` - Submit registration
- `GET /auth/logout` - Logout
- `GET /auth/forgot-password` - Forgot password form
- `POST /auth/forgot-password` - Request password reset
- `GET /auth/reset-password/:token` - Reset password page
- `POST /auth/reset-password/:token` - Submit new password

### Customer Endpoints (Authenticated)
- `GET /dashboard` - Customer dashboard
- `GET /menu` - Browse menu
- `POST /orders/cart/add` - Add item to cart
- `GET /orders/checkout` - Checkout page
- `POST /orders/checkout` - Place order
- `GET /orders/:id` - View order details
- `POST /orders/:id/cancel` - Cancel order
- `GET /reservations/book` - Make reservation
- `POST /reservations/book` - Submit reservation
- `GET /reviews/write` - Write review form
- `POST /reviews/write` - Submit review
- `GET /dashboard/profile` - View profile
- `POST /dashboard/profile` - Update profile

### Staff Endpoints (Authenticated, Staff Role)
- `GET /dashboard` - Staff workstation
- Dashboard displays pending orders and reservations

### Admin Endpoints (Authenticated, Admin Role)
- `GET /admin` - Admin dashboard
- `GET /admin/users` - Manage users
- `GET /admin/menu` - Manage menu
- `GET /admin/coupons` - Manage coupons
- `GET /admin/orders` - View all orders
- `GET /admin/reservations` - View all reservations
- `GET /admin/analytics` - Business analytics
- `GET /admin/logs` - System logs

Full API documentation available in [API.md](API.md).

---

## 🐳 Docker Commands

```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# View logs
docker compose logs -f web

# Execute command in container
docker compose exec web npm run seed

# Rebuild images
docker compose up --build -d

# Remove all volumes (careful!)
docker compose down -v
```

---

## 📊 Database Schema

### Users
- `_id`, `name`, `email`, `password`, `role`, `phone`
- `profileImage`, `addresses`, `wishlist`
- `loyaltyPoints`, `isActive`, `createdAt`

### Menu Items
- `_id`, `name`, `category`, `description`, `price`
- `image`, `rating`, `ratingCount`, `isAvailable`
- `tags`, `preparationTime`, `calories`, `allergens`

### Orders
- `_id`, `orderId`, `customer`, `items`, `deliveryAddress`
- `subtotal`, `gst`, `deliveryCharge`, `discount`
- `paymentMethod`, `paymentStatus`, `orderStatus`
- `trackingSteps`, `notes`, `createdAt`

### Reservations
- `_id`, `customer`, `date`, `time`, `guests`
- `specialRequests`, `status`, `tableNumber`, `occasion`

### Reviews
- `_id`, `customer`, `menuItem`, `orderId`
- `rating`, `title`, `comment`, `isPublic`, `createdAt`

See [ARCHITECTURE.md](ARCHITECTURE.md) for complete schema details.

---

## 🧪 Testing Vulnerabilities

Refer to [SECURITY.md](SECURITY.md) for instructions on testing each intentional vulnerability in a controlled learning environment.

---

## 🤝 Contributing

This is an educational project. Contributions are welcome for:
- Bug fixes
- Documentation improvements
- New security lab scenarios (with proper documentation)
- UI/UX enhancements

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## ⚖️ Disclaimer

**This project contains intentional security vulnerabilities for educational purposes.** It is designed for learning and training in a controlled environment only. 

**Do NOT:**
- Deploy to production
- Expose to the internet
- Use in real business applications
- Use with real customer data

Always follow security best practices in production code. Vulnerabilities documented here are dangerous and should never appear in real applications.

---

## 📞 Support

For questions about:
- **Vulnerabilities & Fixes:** See [SECURITY.md](SECURITY.md)
- **Architecture:** See [ARCHITECTURE.md](ARCHITECTURE.md)
- **Installation:** See this README
- **API Details:** See [API.md](API.md)

---

## 🔄 Version History

- **v1.0.0** (2024) - Initial release
  - Complete cafe management system
  - Level 1 security lab
  - Docker deployment

---

**Made with ☕ for learning web development and security.**

