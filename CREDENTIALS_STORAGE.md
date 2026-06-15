# 📍 Where User Credentials Are Stored - Quick Reference

## Storage Locations

### 1. 💾 Database (Backend)
```
Location: H2 In-Memory Database
Table: users
Access: http://localhost:8080/h2-console

Credentials:
├── JDBC URL: jdbc:h2:mem:jobportaldb
├── Username: sa
└── Password: (empty)
```

**What's Stored:**
- ✅ Email (unique identifier)
- ✅ Password (BCrypt hashed - NOT plain text!)
- ✅ Full Name
- ✅ Phone
- ✅ Role (JOBSEEKER/EMPLOYER)
- ✅ Active status
- ✅ Created date

**Example Database Entry:**
```
ID: 1
Email: jobseeker@example.com
Password: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
Full Name: John Doe
Role: JOBSEEKER
```

### 2. 🌐 Browser (Frontend)
```
Location: Browser LocalStorage
Keys: 'token' and 'user'
```

**What's Stored:**
```javascript
// JWT Token (for API authentication)
localStorage.getItem('token')
// Example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

// User Info (for UI display)
localStorage.getItem('user')
// Example: {"userId":1,"email":"user@example.com","fullName":"John Doe","role":"JOBSEEKER"}
```

**View in Browser:**
1. Open DevTools (F12)
2. Go to Application tab
3. Click Local Storage → http://localhost:3000
4. See 'token' and 'user' keys

## 🔒 Security: Password Hashing

### Plain Text → BCrypt Hash

```
User enters: "password123"
           ↓
Backend hashes with BCrypt
           ↓
Stored in DB: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"
```

**Files Involved:**
- `PasswordEncoderConfig.java` - Configures BCrypt
- `AuthService.java` - Hashes passwords
- `DataInitializer.java` - Creates demo users with hashed passwords

## 📂 File Locations

### Backend Files (Java)
```
src/main/java/com/jobportal/
│
├── config/
│   ├── PasswordEncoderConfig.java    ← BCrypt setup
│   ├── SecurityConfig.java           ← Security rules
│   └── DataInitializer.java          ← Creates demo users
│
├── controller/
│   └── AuthController.java           ← /api/auth/login & /register
│
├── service/
│   └── AuthService.java              ← Password hashing & verification
│
├── security/
│   └── JwtUtil.java                  ← JWT token creation
│
├── model/
│   └── User.java                     ← User entity (email, password, etc.)
│
└── repository/
    └── UserRepository.java           ← Database queries
```

### Frontend Files (React)
```
frontend/src/
│
├── context/
│   └── AuthContext.js                ← Manages login state
│
├── components/
│   ├── Login.js                      ← Login form
│   ├── Register.js                   ← Registration form
│   └── Navbar.js                     ← Shows logged-in user
│
└── services/
    └── api.js                        ← API calls with token
```

## 🔄 Authentication Flow

### Registration
```
1. User fills form (Register.js)
   ↓
2. POST /api/auth/register
   ↓
3. AuthService.register()
   - Checks if email exists
   - Hashes password with BCrypt
   - Saves to database
   - Generates JWT token
   ↓
4. Returns: { token, userId, email, fullName, role }
   ↓
5. Frontend stores in localStorage
   ↓
6. User is logged in!
```

### Login
```
1. User enters credentials (Login.js)
   ↓
2. POST /api/auth/login
   ↓
3. AuthService.login()
   - Finds user by email
   - Compares password with BCrypt
   - Generates JWT token
   ↓
4. Returns: { token, userId, email, fullName, role }
   ↓
5. Frontend stores in localStorage
   ↓
6. User is logged in!
```

## 🔍 How to View Credentials

### Method 1: H2 Database Console
```bash
1. Start backend: mvn spring-boot:run
2. Open: http://localhost:8080/h2-console
3. Login:
   - JDBC URL: jdbc:h2:mem:jobportaldb
   - Username: sa
   - Password: (empty)
4. Run query: SELECT * FROM users;
```

### Method 2: Browser DevTools
```javascript
// Open Console (F12)

// View token
console.log(localStorage.getItem('token'));

// View user info
console.log(JSON.parse(localStorage.getItem('user')));

// Clear auth data (logout)
localStorage.clear();
```

### Method 3: API Testing
```bash
# Test login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jobseeker@example.com","password":"password123"}'
```

## 🎯 Demo Accounts

### Pre-loaded Users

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

**Note:** Passwords are hashed in database but you login with plain text "password123"

## 🛡️ Security Features

### ✅ Implemented
- BCrypt password hashing (one-way encryption)
- JWT token authentication
- CORS protection
- Role-based access control
- Secure password storage

### ⚠️ For Production
- HTTPS only
- Refresh tokens
- Rate limiting
- Email verification
- Password strength requirements
- Session management

## 💡 Quick Tips

1. **Never store plain text passwords** ✅ We use BCrypt
2. **JWT tokens expire** - Default: 24 hours
3. **LocalStorage is accessible** - Don't store sensitive data
4. **H2 is in-memory** - Data resets on restart
5. **For production** - Use PostgreSQL/MySQL

## 🆘 Common Issues

**Can't login?**
- Check email/password spelling
- Verify user exists in H2 console
- Clear browser cache/localStorage
- Check backend is running

**Token expired?**
- Login again to get new token
- Tokens last 24 hours

**Password not working?**
- Passwords are case-sensitive
- Use "password123" for demo accounts

---

**Quick Access:**
- Backend: http://localhost:8080
- Frontend: http://localhost:3000
- H2 Console: http://localhost:8080/h2-console
- API Docs: See README.md
