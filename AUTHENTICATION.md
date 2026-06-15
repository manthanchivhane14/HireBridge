# 🔐 Authentication & Credential Storage Guide

## Where User Credentials Are Stored

### 1. Database Storage (Backend)

**Location:** H2 In-Memory Database
- **Table:** `users`
- **Access:** http://localhost:8080/h2-console
- **Connection Details:**
  - JDBC URL: `jdbc:h2:mem:jobportaldb`
  - Username: `sa`
  - Password: (leave empty)

**User Table Structure:**
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,  -- BCrypt hashed
    full_name VARCHAR(255),
    phone VARCHAR(20),
    role VARCHAR(50),               -- JOBSEEKER, EMPLOYER, ADMIN
    active BOOLEAN,
    profile_image VARCHAR(500),
    created_at TIMESTAMP
);
```

### 2. Password Hashing (Security)

**Algorithm:** BCrypt
- **File:** `src/main/java/com/jobportal/config/PasswordEncoderConfig.java`
- **Strength:** 10 rounds (default)
- **Format:** `$2a$10$...` (60 characters)

**Example:**
```
Plain text: password123
Hashed: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
```

### 3. Frontend Storage (Client-Side)

**Location:** Browser LocalStorage
- **Key:** `token` - JWT authentication token
- **Key:** `user` - User information (JSON)

**What's Stored:**
```javascript
localStorage.setItem('token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
localStorage.setItem('user', JSON.stringify({
  userId: 1,
  email: 'user@example.com',
  fullName: 'John Doe',
  role: 'JOBSEEKER'
}));
```

**Files:**
- `frontend/src/context/AuthContext.js` - Manages auth state
- `frontend/src/services/api.js` - API calls with token

## Authentication Flow

### Registration Flow

1. **User submits registration form**
   - File: `frontend/src/components/Register.js`
   
2. **Frontend sends to backend**
   ```javascript
   POST /api/auth/register
   {
     "email": "user@example.com",
     "password": "password123",
     "fullName": "John Doe",
     "phone": "1234567890",
     "role": "JOBSEEKER"
   }
   ```

3. **Backend processes (AuthService)**
   - File: `src/main/java/com/jobportal/service/AuthService.java`
   - Checks if email exists
   - **Hashes password** using BCrypt
   - Saves to database
   - Generates JWT token

4. **Response sent to frontend**
   ```javascript
   {
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "userId": 1,
     "email": "user@example.com",
     "fullName": "John Doe",
     "role": "JOBSEEKER"
   }
   ```

5. **Frontend stores in LocalStorage**
   - Token saved for API authentication
   - User info saved for UI display

### Login Flow

1. **User submits login form**
   - File: `frontend/src/components/Login.js`

2. **Frontend sends credentials**
   ```javascript
   POST /api/auth/login
   {
     "email": "user@example.com",
     "password": "password123"
   }
   ```

3. **Backend verifies (AuthService)**
   - Finds user by email
   - **Compares password** using BCrypt
   - Generates new JWT token if valid

4. **Token returned and stored**
   - Same as registration flow

## Security Features

### ✅ Implemented

1. **Password Hashing**
   - BCrypt algorithm
   - Salt automatically generated
   - One-way encryption (cannot be decrypted)

2. **JWT Tokens**
   - Stateless authentication
   - Expires after 24 hours
   - Contains user ID, email, role

3. **CORS Protection**
   - Only allows requests from `http://localhost:3000`
   - Configured in `SecurityConfig.java`

4. **Role-Based Access**
   - JOBSEEKER: Can apply for jobs, save jobs
   - EMPLOYER: Can post jobs, view applications
   - ADMIN: Full access (not implemented yet)

### ⚠️ For Production (TODO)

1. **HTTPS Only**
   - Encrypt data in transit
   - Prevent man-in-the-middle attacks

2. **Refresh Tokens**
   - Long-lived refresh tokens
   - Short-lived access tokens

3. **Rate Limiting**
   - Prevent brute force attacks
   - Limit login attempts

4. **Email Verification**
   - Verify email before activation
   - Send confirmation emails

5. **Password Requirements**
   - Minimum length (8+ characters)
   - Complexity requirements
   - Password strength meter

6. **Session Management**
   - Track active sessions
   - Logout from all devices
   - Session timeout

## Demo Accounts

### Pre-loaded Test Accounts

**Job Seeker:**
```
Email: jobseeker@example.com
Password: password123
Role: JOBSEEKER
```

**Employer:**
```
Email: employer@example.com
Password: password123
Role: EMPLOYER
```

**Database Storage:**
- Passwords are BCrypt hashed
- Stored in `users` table
- Created by `DataInitializer.java` on startup

## How to View Stored Credentials

### 1. H2 Database Console

```bash
# Start the backend
mvn spring-boot:run

# Open browser
http://localhost:8080/h2-console

# Login with:
JDBC URL: jdbc:h2:mem:jobportaldb
Username: sa
Password: (leave empty)

# Query users
SELECT * FROM users;
```

### 2. Browser DevTools

```javascript
// Open browser console (F12)

// View stored token
console.log(localStorage.getItem('token'));

// View stored user
console.log(JSON.parse(localStorage.getItem('user')));

// Clear auth data
localStorage.removeItem('token');
localStorage.removeItem('user');
```

### 3. API Testing

```bash
# Test login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jobseeker@example.com","password":"password123"}'

# Test with token
curl -X GET http://localhost:8080/api/jobs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## File Locations

### Backend (Credential Handling)
```
src/main/java/com/jobportal/
├── config/
│   ├── PasswordEncoderConfig.java    # BCrypt configuration
│   ├── SecurityConfig.java           # Security settings
│   └── DataInitializer.java          # Demo users creation
├── controller/
│   └── AuthController.java           # Login/Register endpoints
├── service/
│   └── AuthService.java              # Authentication logic
├── security/
│   └── JwtUtil.java                  # JWT token generation
├── model/
│   └── User.java                     # User entity
└── repository/
    └── UserRepository.java           # Database access
```

### Frontend (Credential Management)
```
frontend/src/
├── context/
│   └── AuthContext.js                # Auth state management
├── components/
│   ├── Login.js                      # Login form
│   ├── Register.js                   # Registration form
│   └── Navbar.js                     # Shows user info
└── services/
    └── api.js                        # API calls with token
```

## Best Practices

### ✅ DO:
- Use BCrypt for password hashing
- Store JWT tokens in localStorage
- Validate tokens on every request
- Use HTTPS in production
- Implement password requirements
- Add rate limiting
- Log authentication attempts

### ❌ DON'T:
- Store plain text passwords
- Share JWT secrets
- Store sensitive data in localStorage
- Use weak passwords
- Ignore security updates
- Skip input validation

## Troubleshooting

### "Invalid credentials" error
- Check email is correct
- Verify password (case-sensitive)
- Ensure user exists in database
- Check H2 console for user data

### Token expired
- Tokens expire after 24 hours
- Login again to get new token
- Implement refresh token for production

### Can't login after registration
- Check browser console for errors
- Verify backend is running
- Check CORS settings
- Clear localStorage and try again

---

**Security Note:** This implementation is suitable for development and learning. For production, implement additional security measures listed in the "For Production" section.
