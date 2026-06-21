# Contributing to CafeFlow

Thank you for your interest in contributing to CafeFlow! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and professional
- Focus on constructive feedback
- Avoid harassment or discrimination

## Reporting Issues

### Security Issues

**DO NOT** open a public issue for security vulnerabilities. Instead, email with details about the vulnerability. For educational vulnerabilities, see [SECURITY.md](SECURITY.md).

### Bug Reports

Include:
- Clear description of the bug
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment (OS, Node version, Docker version)
- Error logs

### Feature Requests

Include:
- Clear description of the feature
- Use case and motivation
- Proposed API/interface (if applicable)

## Development Setup

```bash
# Clone repository
git clone https://github.com/yourusername/CafeFlow.git
cd CafeFlow

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start MongoDB
mongod

# Start development server
npm run dev

# Seed database
npm run seed
```

## Branching

- `main` - Production-ready code
- `develop` - Integration branch
- `feature/name` - Feature branches
- `bugfix/name` - Bug fix branches
- `docs/name` - Documentation branches

## Commit Message Format

```
type(scope): description

body

footer
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (no logic change)
- `refactor`: Code restructuring
- `perf`: Performance improvement
- `test`: Tests
- `ci`: CI/CD changes

### Examples
```
feat(order): add order history pagination
fix(auth): prevent user enumeration
docs(security): update vulnerability documentation
style(css): format stylesheet
```

## Pull Requests

1. Fork the repository
2. Create feature branch from `develop`
3. Make your changes
4. Add tests if applicable
5. Update documentation
6. Submit PR to `develop` branch

### PR Description

```
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how changes were tested

## Checklist
- [ ] Code follows style guidelines
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] No new warnings generated
```

## Code Style

### JavaScript

- Use 2-space indentation
- Use `const` by default, `let` when needed
- Use arrow functions for callbacks
- Use template literals for strings with variables
- Use async/await, avoid `.then()`
- Comment complex logic
- Max line length: 100 characters

```javascript
// Good
const getUserOrders = async (userId) => {
  try {
    const orders = await Order.find({ customer: userId });
    return orders.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    logger.error(`Error fetching orders: ${error.message}`);
    throw error;
  }
};

// Bad
var getUserOrders = function(userId) {
  Order.find({customer: userId}, function(err, orders) {
    if(err) return;
    return orders;
  });
};
```

### EJS Templates

- Use consistent indentation
- Use `<%= %>` for escaped output (default)
- Use `<%- %>` only for trusted content (rare)
- Comments: `<%# comment %>`

```ejs
<% if (userRole === 'admin') { %>
  <div class="admin-panel">
    <!-- Escaped output for user input -->
    <p>Welcome, <%= userName %>!</p>
  </div>
<% } %>
```

### CSS

- Use CSS custom properties (variables)
- Use responsive design
- Follow BEM naming convention for components

```css
:root {
  --primary: #c68b59;
  --text: #f7f4eb;
}

.card-glass {
  background: var(--primary);
}
```

## Testing

Run tests before submitting PR:

```bash
# Run all tests
npm test

# Run specific test file
npm test -- test/auth.test.js

# Run with coverage
npm run test:coverage
```

## Documentation

- Update README.md for user-facing changes
- Update ARCHITECTURE.md for structural changes
- Update SECURITY.md for vulnerability-related changes
- Add inline comments for complex logic
- Use clear, concise language

## File Structure

When adding new features, follow the existing structure:

```
For a new "Notifications" feature:

src/
├── models/Notification.js         # Mongoose schema
├── controllers/notificationController.js
├── routes/notifications.js        # Express routes
├── views/notifications/
│   ├── list.ejs
│   └── detail.ejs
└── middleware/notifications.js    # Optional
```

## Database Migrations

For changes to MongoDB schema:

1. Document the change in a comment
2. Provide migration script if breaking change
3. Update ARCHITECTURE.md
4. Update seed.js if necessary

## Performance Considerations

- Avoid N+1 queries (use populate wisely)
- Use indexes for frequently queried fields
- Minimize data returned from queries
- Cache where appropriate
- Lazy-load relations

## Security

- Never commit secrets (.env files)
- Validate and sanitize all inputs
- Use parameterized queries (Mongoose does this)
- Escape output in templates
- Follow principle of least privilege for database
- Document security implications of changes

## Docker

If modifying Docker configuration:

```bash
# Build image
docker build -t cafeflow:local .

# Test container
docker run --rm -p 3000:3000 cafeflow:local

# Test compose
docker compose up --build

# Clean up
docker compose down -v
```

## Release Process

1. Update version in package.json
2. Update CHANGELOG.md
3. Create release branch
4. Merge to main
5. Tag release: `git tag v1.0.0`
6. Push tags: `git push origin v1.0.0`

## Questions?

- Open an issue with the `question` label
- Check existing documentation first
- Search closed issues for solutions

---

## Recognized Contributors

Contributors are recognized in CONTRIBUTORS.md. Thank you for helping improve CafeFlow!

