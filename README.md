# CafeFlow - Indian Cafe SaaS & Level 1 Security Lab

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Node.js: 18+](https://img.shields.io/badge/Node.js-18+-green.svg)
![MongoDB: 6.0+](https://img.shields.io/badge/MongoDB-6.0+-green.svg)

**CafeFlow** is a full-featured Indian cafe management and ordering platform built with **Node.js, Express, MongoDB**, and **EJS**. It features a complete customer interface, powerful admin dashboard, and serves as a **Level 1 Web Security Training Lab** with intentional vulnerabilities for educational purposes.

- 🏪 **Premium Cafe Platform** - Complete ordering, reservations, and management system
- 🎓 **Security Lab** - 12+ intentional vulnerabilities for learning
- 📊 **Admin Dashboard** - Analytics, user management, order tracking
- 🐳 **Docker Ready** - Quick deployment with Docker Compose
- 🌍 **Realistic Indian Cafe** - Kolkata-based menu and branding

**⚠️ EDUCATIONAL USE ONLY** - See [SECURITY.md](SECURITY.md) for vulnerability documentation.

## Table of Contents

- [Quick Start](#quick-start)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Default Accounts](#default-accounts)
- [Documentation](#documentation)
- [Security Lab](#security-lab)
- [Deployment](#deployment)

## Quick Start

### Docker Compose (Recommended)

```bash
# Clone repository
git clone https://github.com/yourusername/CafeFlow.git
cd CafeFlow

# Start all services
docker compose up --build -d

# Seed database with sample data
docker compose exec web npm run seed

# Access at http://localhost
```

### Local Development

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start MongoDB (ensure MongoDB is running)
mongod

# In another terminal, start Node.js
npm run dev

# Seed database
npm run seed

# Access at http://localhost:3000
```

## Features

### 🛍️ Customer Features
- Browse menu with search and filters
- Add items to cart
- Checkout with multiple payment methods (UPI, Card, COD)
- Place and track orders
- Book table reservations
- Write and view reviews
- Support tickets
- User profile and address management
- Wishlist
- Loyalty points

### 👨‍💼 Staff Features
- View pending orders and reservations
- Update order and reservation status
- Review management

### 👨‍💻 Admin Features
- Complete user management
- Menu management (add, edit, delete items)
- Coupon management
- Order analytics and reports
- Reservation management
- Support message management
- System logs viewing

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js 4.x |
| Database | MongoDB 6.0 |
| ODM | Mongoose 8.x |
| Templating | EJS |
| Frontend | Bootstrap 5 |
| Authentication | Express-session + bcryptjs |
| Logging | Winston 3.x |
| File Upload | Multer |
| Deployment | Docker, Docker Compose, Nginx |

## Installation

### Prerequisites

- Docker & Docker Compose, OR
- Node.js 18+ and MongoDB 6.0+

### Docker Compose Deployment

```bash
# Build and start
docker compose up --build -d

# View services
docker compose ps

# Seed database
docker compose exec web npm run seed

# View logs
docker compose logs -f web

# Stop services
docker compose down
```

### Local Development

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your MongoDB connection
# MONGO_URI=mongodb://localhost:27017/cafeflow

# Start MongoDB
mongod

# Start Node.js (with auto-reload)
npm run dev

# In another terminal, seed database
npm run seed
```

## Default Accounts

After running `npm run seed`:

### Admin
- **Email:** `admin@cafeflow.com`
- **Password:** `AdminPass123!`

### Staff
- **Email:** `aarav.barista@cafeflow.com`
- **Password:** `StaffPass123!`
- **Email:** `diya.barista@cafeflow.com`
- **Password:** `StaffPass123!`

### Customers
- **Email:** `sourav@gmail.com` | **Password:** `CustomerPass123!`
- **Email:** `priya@yahoo.com` | **Password:** `CustomerPass123!`
- **Email:** `anirban@outlook.com` | **Password:** `CustomerPass123!`

## Documentation

- **[README_IMPROVED.md](README_IMPROVED.md)** - Comprehensive feature documentation
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System design and component details
- **[SECURITY.md](SECURITY.md)** - Vulnerability documentation and fixes
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contribution guidelines
- **[LICENSE](LICENSE)** - MIT License with educational use terms

## Security Lab

⚠️ **This project contains 12+ intentional security vulnerabilities for educational purposes:**

### Vulnerabilities Included
1. Directory Enumeration
2. Insecure File Upload
3. User Enumeration
4. Weak Password Policy
5. Information Disclosure (Verbose Errors)
6. Reflected XSS
7. Stored XSS
8. Hidden Routes
9. IDOR (Insecure Direct Object Reference)
10. Missing Access Control
11. Coupon Abuse
12. NoSQL Injection (Educational)

### Learn More
See [SECURITY.md](SECURITY.md) for:
- Detailed vulnerability descriptions
- Testing instructions
- Secure implementations and fixes
- Security best practices

### Testing Vulnerabilities

```bash
# Test Reflected XSS
curl "http://localhost/blog/sample?q=<script>alert('XSS')</script>"

# Test User Enumeration (different error messages)
curl -d "email=nonexistent@example.com&password=test" \
     -X POST http://localhost/auth/login

# Test Directory Enumeration
curl http://localhost/static/uploads/profiles

# Test IDOR (view other user's orders)
curl http://localhost/orders/[order_id_from_other_user]

# More tests in SECURITY.md
```

## Deployment

### Using Docker Compose

```bash
# Production-like setup
docker compose -f docker-compose.yml up -d

# View running services
docker compose ps

# View logs
docker compose logs -f web

# Execute commands
docker compose exec web npm run seed

# Stop all services
docker compose down

# Remove volumes (careful!)
docker compose down -v
```

### Manual Deployment

```bash
# Install production dependencies only
npm install --production

# Set environment
export NODE_ENV=production
export MONGO_URI=mongodb://your-server:27017/cafeflow
export SESSION_SECRET=your-secret-key

# Start application
node server.js
```

## Project Structure

```
CafeFlow/
├── src/
│   ├── config/          # Database & logging config
│   ├── controllers/     # Route handlers
│   ├── models/          # Mongoose schemas
│   ├── middleware/      # Custom middleware
│   ├── routes/          # Express routes
│   └── views/           # EJS templates
├── public/
│   ├── css/            # Stylesheets
│   ├── js/             # Client scripts
│   └── uploads/        # User files
├── logs/               # Application logs
├── nginx/              # Nginx config
├── docker-compose.yml
├── Dockerfile
├── server.js           # Main app
├── seed.js             # Database seeding
└── package.json
```

Full structure explained in [ARCHITECTURE.md](ARCHITECTURE.md)

## Scripts

```bash
# Development
npm run dev              # Start with auto-reload (nodemon)

# Production
npm start                # Start server

# Database
npm run seed             # Seed database with sample data

# Testing (when added)
npm test                 # Run tests
npm run test:coverage    # Coverage report
```

## Configuration

### Environment Variables

Create `.env` file (see `.env.example`):

```env
# Server
PORT=3000
NODE_ENV=production

# Database
MONGO_URI=mongodb://mongodb:27017/cafeflow

# Session
SESSION_SECRET=your-secret-key-change-in-production
```

## API Endpoints

### Public
- `GET /` - Homepage
- `GET /menu` - Browse menu
- `GET /blog` - View blog
- `GET /reviews` - Customer reviews
- `GET /contact` - Contact form
- `POST /contact` - Submit support ticket

### Authentication
- `GET/POST /auth/login` - Login
- `GET/POST /auth/register` - Register
- `GET /auth/logout` - Logout
- `GET/POST /auth/forgot-password` - Password reset

### Customer (Authenticated)
- `GET /dashboard` - Customer dashboard
- `GET/POST /orders/*` - Order management
- `GET/POST /reservations/*` - Reservations
- `GET/POST /reviews/*` - Reviews
- `GET/POST /dashboard/*` - Profile, addresses, wishlist

### Admin (Authenticated + Admin Role)
- `GET /admin` - Admin dashboard
- `GET/POST /admin/users` - User management
- `GET/POST /admin/menu` - Menu management
- `GET/POST /admin/coupons` - Coupons
- `GET /admin/analytics` - Analytics
- `GET /admin/logs` - System logs

Full API docs in [ARCHITECTURE.md](ARCHITECTURE.md)

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
export PORT=3001
npm start
```

### MongoDB Connection Error
```bash
# Ensure MongoDB is running
mongod

# Or check connection string in .env
# Should be: mongodb://localhost:27017/cafeflow
```

### Docker Issues
```bash
# Rebuild containers
docker compose down
docker compose up --build -d

# Check logs
docker compose logs -f

# Execute shell in container
docker compose exec web bash
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Support

- 📖 **Documentation** - Read the docs files
- 🐛 **Issues** - Use GitHub issues
- 💬 **Questions** - Ask in discussions

## License

MIT License - See [LICENSE](LICENSE)

**Educational Use Only** - Contains intentional vulnerabilities. DO NOT deploy to production.

---

**Made with ☕ for learning.**

For detailed information:
- Complete features → [README_IMPROVED.md](README_IMPROVED.md)
- System architecture → [ARCHITECTURE.md](ARCHITECTURE.md)
- Security learning → [SECURITY.md](SECURITY.md)
- How to contribute → [CONTRIBUTING.md](CONTRIBUTING.md)
