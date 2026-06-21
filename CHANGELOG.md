# Changelog

All notable changes to the CafeFlow project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-15

### Added

#### Core Features
- Complete cafe management system with customer, staff, and admin roles
- Multi-page menu browsing with search and filtering
- Shopping cart with session-based storage
- Checkout with multiple payment methods (UPI, Card, COD)
- Order management with real-time status tracking
- Table reservation system with special requests
- Customer review and rating system
- Support ticket system for customer inquiries
- Blog system for cafe content and news

#### Customer Features
- User registration and authentication
- Password reset functionality
- User dashboard with orders and reservations
- Profile management with image upload
- Multiple address management
- Wishlist functionality
- Loyalty points system
- Order history and tracking
- Reservation management
- Review writing and submission
- Support ticket tracking

#### Admin Features
- Admin dashboard with business metrics
- Analytics with daily revenue and best-selling items
- User management and role assignment
- Menu item management (CRUD operations)
- Coupon and discount management
- Order management with status updates
- Reservation management
- Support message management and prioritization
- System logs viewing
- Staff management

#### Staff Features
- Dedicated staff workstation
- Pending orders view
- Pending reservations view
- Order status updates
- Reservation confirmations

#### Technical Features
- Express.js based Node.js application
- MongoDB with Mongoose ODM
- EJS templating engine
- Bootstrap 5 responsive UI
- Winston logging system
- Session management with MongoDB store
- File upload with Multer
- Docker containerization
- Docker Compose orchestration
- Nginx reverse proxy
- bcryptjs password hashing

#### Educational & Security
- Level 1 Web Security Training Lab
- 12+ intentional vulnerabilities included:
  - Directory Enumeration
  - Insecure File Upload
  - User Enumeration
  - Weak Password Policy
  - Information Disclosure
  - Reflected XSS
  - Stored XSS
  - Hidden Routes
  - IDOR (Insecure Direct Object Reference)
  - Missing Access Control
  - Coupon Abuse
  - NoSQL Injection (Educational)

#### Documentation
- Comprehensive README with quick start
- ARCHITECTURE.md with system design details
- SECURITY.md with vulnerability documentation and fixes
- CONTRIBUTING.md with contribution guidelines
- LICENSE with MIT terms and educational use clause
- Improved .env.example with documentation
- This CHANGELOG

#### Deployment
- Docker image with Node.js 18 Alpine
- Docker Compose with MongoDB and Nginx
- Nginx configuration with reverse proxy and static serving
- MongoDB initialization with seeding script

### Database Schema
- User model with roles, addresses, wishlist, loyalty points
- MenuItem model with categories, ratings, availability
- Order model with tracking steps and payment info
- Reservation model with status and table management
- Review model with ratings and comments
- Coupon model with discount types and usage tracking
- Blog model with published posts and content
- ContactMessage model for support tickets
- Session model for express-session storage

### Default Data
- 1 admin user
- 2 staff members
- 3 test customers
- 2 sample coupons
- 15+ menu items in various categories (Beverages, Snacks, Desserts, Puja Specials)
- 3 sample reservations
- 10+ sample orders with tracking
- Multiple reviews

### Configuration
- Environment variable support via dotenv
- Configurable MongoDB connection
- Configurable session settings
- Configurable ports and environment modes
- Logging configuration via Winston

---

## [Unreleased]

### Planned Features
- Email notifications for orders and reservations
- SMS notifications
- Payment gateway integration (actual payment processing)
- Inventory management
- Staff scheduling system
- Customer loyalty program enhancements
- Mobile app
- Advanced analytics and reporting
- Real-time notifications via WebSockets
- Multi-location support

### Planned Improvements
- Unit and integration tests
- API documentation with Swagger/OpenAPI
- Rate limiting and DDoS protection
- HTTPS/SSL configuration
- Database backup automation
- Performance optimization
- SEO improvements
- Internationalization (i18n)
- Dark mode UI
- Progressive Web App (PWA)

### Security Roadmap
- Security patches for educational vulnerabilities (marked as such)
- Security audit recommendations
- OWASP compliance improvements
- Regular dependency updates
- Security best practices guide

---

## Version 1.0.0 Components Summary

### Dependencies (19 core packages)
- express@4.19.2 - Web framework
- mongoose@8.4.1 - MongoDB ODM
- ejs@3.1.10 - Template engine
- bcryptjs@2.4.3 - Password hashing
- express-session@1.18.0 - Session management
- connect-mongo@5.1.0 - MongoDB session store
- connect-flash@0.1.1 - Flash messages
- multer@1.4.5-lts.1 - File upload
- winston@3.13.0 - Logging
- dotenv@16.4.5 - Environment management

### DevDependencies
- nodemon@3.1.3 - Auto-reload in development

### File Structure
- 9 Controllers (950 lines)
- 9 Models (300 lines)
- 9 Routes (200 lines)
- 2 Middleware (150 lines)
- 18 EJS Views + Partials (1500 lines)
- 1 CSS Stylesheet (400 lines)
- 1 Main server.js (150 lines)
- 1 Seed script (500 lines)
- Docker configuration
- Nginx configuration

### Total Codebase
- ~4,000 lines of code
- ~80 files and directories

---

## Notes for Version 1.0.0

This is the initial release of CafeFlow, combining a fully functional cafe management SaaS platform with an intentional security vulnerabilities lab for educational purposes.

### Key Statistics
- **Controllers:** 9 (5 for customer, 3 for admin, 5 for general)
- **Models:** 9 collections in MongoDB
- **Routes:** 50+ endpoints
- **Views:** 35+ EJS templates
- **Security Vulnerabilities:** 12 intentional (all documented)
- **Menu Items:** 15+ categories with Indian cafe items
- **Test Accounts:** 6 default users (1 admin, 2 staff, 3 customers)

### Known Issues
- None. See SECURITY.md for intentional vulnerabilities.

### Breaking Changes
- N/A (Initial release)

---

## Roadmap

### Q1 2024
- v1.0.1 - Security patch recommendations
- Documentation improvements
- Bug fixes based on feedback

### Q2 2024
- v1.1.0 - Unit tests
- API documentation
- Performance improvements

### Q3 2024
- v2.0.0 - Major feature additions (email, SMS, payment gateway)
- Enhanced security features
- Mobile app support

### Q4 2024
- Multi-location support
- Advanced analytics
- Production hardening

---

## How to Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

Report vulnerabilities (non-educational) to the security team.

---

## References

- [GitHub Repository](https://github.com/yourusername/CafeFlow)
- [Documentation](./README.md)
- [Security Lab](./SECURITY.md)
- [Architecture](./ARCHITECTURE.md)

---

Last updated: January 15, 2024

