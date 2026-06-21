# CafeFlow Security Lab Documentation

## ⚠️ Educational Purpose

This project is a **Web Security Training Lab (Level 1)** designed to teach common web vulnerabilities in a controlled educational environment. **DO NOT use in production.** The intentional vulnerabilities documented below are present for learning purposes only.

---

## Intentional Vulnerabilities (Level 1)

### 1. **Directory Enumeration**
- **Location:** `server.js` - Route `/static/uploads/profiles`
- **Description:** The application returns a directory listing of all uploaded files
- **Risk:** Information disclosure - attackers can enumerate all user profile images
- **Learning:** Understand path traversal and information disclosure attacks

### 2. **Insecure File Upload**
- **Location:** `src/middleware/upload.js`
- **Description:** File extension validation using substring matching allows bypassing
- **Example:** A file named `shell.jpg.php` passes validation because it contains `.jpg`
- **Risk:** Remote Code Execution - attacker can upload and execute PHP shells
- **Learning:** Proper file upload validation and security

### 3. **User Enumeration**
- **Location:** `src/controllers/authController.js` - Login & Password Reset endpoints
- **Description:** Different error messages for "user not found" vs "wrong password"
- **Messages:**
  - "Account email does not exist in our records" (if user not found)
  - "Incorrect password for this account" (if wrong password)
- **Risk:** Attackers can enumerate valid usernames/emails
- **Learning:** Always use generic error messages ("Invalid credentials")

### 4. **Weak Password Policy**
- **Location:** `src/controllers/authController.js` - postRegister
- **Description:** No minimum length or complexity requirements
- **Accepted:** Any non-empty string as password (e.g., "a")
- **Risk:** Brute force attacks on weak passwords
- **Learning:** Implement strong password policies

### 5. **Information Disclosure (Verbose Errors)**
- **Location:** Multiple controllers
- **Description:** Stack traces and error details returned to clients
- **Examples:**
  - Error pages show full stack traces
  - API responses include error.stack
  - Password reset links logged to stdout
- **Risk:** Information leakage aids attackers in reconnaissance
- **Learning:** Generic error messages, detailed logging server-side only

### 6. **Reflected XSS (Cross-Site Scripting)**
- **Location:** `src/controllers/blogController.js` and `src/views/blog/post.ejs`
- **Vulnerable Parameter:** `q` (search query)
- **Payload Example:** `/blog/article?q=<script>alert('XSS')</script>`
- **Reason:** Template uses `<%- searchQuery %>` (unescaped output)
- **Risk:** Execute arbitrary JavaScript in victim's browser
- **Learning:** Always escape user input in templates

### 7. **Stored XSS (Cross-Site Scripting)**
- **Location:** `src/views/blog/post.ejs` - Line `<%- post.content %>`
- **Description:** Blog content rendered without escaping
- **Risk:** Admin injects malicious HTML/JS that runs for all users
- **Learning:** Sanitize all user-generated content

### 8. **Hidden/Undocumented Routes**
- **Location:** `src/routes/main.js`
- **Routes:**
  - `GET /.env.backup` - Returns environment variables including secrets
  - `GET /debug/users` - Returns all users with hashed passwords
  - `GET /api/admin/export` - Exports all orders without authentication
- **Risk:** Information disclosure and unauthorized access
- **Learning:** Avoid hidden debug routes in production; validate access

### 9. **IDOR (Insecure Direct Object Reference)**
- **Location:** `src/controllers/orderController.js` - getOrderDetail
- **Description:** Missing ownership verification
- **Vulnerable Code:**
  ```javascript
  exports.getOrderDetail = async (req, res) => {
    const order = await Order.findById(req.params.id);
    // NO check if order.customer === req.session.userId
    res.render('dashboard/order-detail', { order });
  };
  ```
- **Impact:** Any logged-in user can view any other user's orders
- **Learning:** Always verify authorization before returning resources

### 10. **Missing Access Control (Privilege Escalation)**
- **Location:** `src/controllers/orderController.js` - postUpdateOrderStatus
- **Description:** Order status update only checks authentication, not admin role
- **Vulnerable Code:**
  ```javascript
  exports.postUpdateOrderStatus = async (req, res) => {
    // Only isAuthenticated middleware, no hasRole check
    const order = await Order.findById(req.params.id);
    order.orderStatus = status; // No validation of who can update
  };
  ```
- **Impact:** Any logged-in customer can change their order status to "delivered"
- **Learning:** Implement proper role-based access control (RBAC)

### 11. **Coupon Abuse (No Rate Limiting or Per-User Tracking)**
- **Location:** `src/controllers/orderController.js` - applyCoupon
- **Description:** No per-user limit on coupon usage
- **Impact:** Single coupon used unlimited times by same user
- **Learning:** Implement usage tracking and rate limiting

### 12. **NoSQL Injection (Commented/Educational)**
- **Location:** `src/controllers/authController.js` - postLogin
- **Comment:** "NoSQL injection vulnerability: directly passing the request parameter"
- **Current Code:** Safe (properly uses `email: email`)
- **Learning:** While current code is safe, shows where NoSQL injection could occur if not careful

---

## How to Test Vulnerabilities

### Test Reflected XSS
```
1. Visit /blog/sample-post?q=<script>alert('XSS')</script>
2. Observe the search query is rendered without escaping
```

### Test User Enumeration
```
1. Attempt login with non-existent email: Get "email does not exist" message
2. Attempt login with correct email, wrong password: Get "incorrect password" message
3. These different messages allow user enumeration
```

### Test IDOR
```
1. Place an order as Customer A
2. Login as Customer B
3. Visit /orders/[Order_ID_from_Customer_A]
4. Observe you can view Customer A's order details (should be blocked)
```

### Test Directory Enumeration
```
1. Visit /static/uploads/profiles
2. Observe directory listing of all uploaded files
```

### Test Weak Password
```
1. Register with password: "a"
2. System accepts it (should require minimum length)
```

### Test Hidden Routes
```
1. Visit /.env.backup - Get environment variables
2. Visit /debug/users - Get all users with hashed passwords
3. Visit /api/admin/export - Get all orders without authentication
```

---

## Secure Versions / Fixes

### Fix #1: Secure File Upload
```javascript
const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
const fileExt = path.extname(file.originalname).toLowerCase();
if (!allowedExtensions.includes(fileExt)) {
  return cb(new Error('Invalid file type'));
}
```

### Fix #2: Generic Error Messages
```javascript
// Instead of specific messages
if (!user) {
  req.flash('error_msg', 'Invalid credentials.');
  return res.redirect('/auth/login');
}
const isMatch = await user.comparePassword(password);
if (!isMatch) {
  req.flash('error_msg', 'Invalid credentials.');
  return res.redirect('/auth/login');
}
```

### Fix #3: Escape Output in Templates
```ejs
<!-- Instead of <%- searchQuery %> use: -->
<%= searchQuery %>
```

### Fix #4: Verify Ownership
```javascript
const order = await Order.findById(req.params.id);
if (!order || order.customer.toString() !== req.session.userId) {
  req.flash('error_msg', 'Access denied');
  return res.redirect('/orders');
}
```

### Fix #5: Role-Based Access Control
```javascript
router.post('/orders/:id/status', 
  isAuthenticated, 
  hasRole(['admin', 'staff']),  // Add role check
  orderController.postUpdateOrderStatus
);
```

---

## Security Best Practices (Applied in Fixes)

1. **Input Validation:** Validate all user inputs strictly
2. **Output Encoding:** Always escape output in templates
3. **Authentication:** Verify user identity
4. **Authorization:** Verify user has permission for the resource
5. **Generic Error Messages:** Don't reveal system information
6. **Rate Limiting:** Prevent brute force and abuse
7. **Secure Defaults:** Allow operations only when explicitly approved
8. **Defense in Depth:** Multiple layers of security

---

## References

- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)

---

## Disclaimer

This project is for **educational purposes only**. Do not deploy to production. The intentional vulnerabilities are dangerous and should never appear in real applications. Always follow security best practices in production code.

