# 📦 Database Implementation Guide

## What Database Are We Using?

**SQLite** - A lightweight, file-based database (no separate server needed!)

### Why SQLite?
- ✅ No installation required
- ✅ No separate server to run
- ✅ Single file database (`auth.db`)
- ✅ Perfect for learning and small projects
- ✅ Easy to backup (just copy the file)

---

## 📊 Database Structure

### Tables Created:

#### 1. **users** - Store user accounts
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**What it stores:**
- User ID (auto-generated)
- Username (unique)
- Hashed password
- Salt (for password security)
- Registration date

---

#### 2. **refresh_tokens** - Store refresh tokens
```sql
CREATE TABLE refresh_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL
)
```

**What it stores:**
- Refresh token ID
- Token string
- Which user owns it
- When it was created
- When it expires

---

#### 3. **token_blacklist** - Revoked tokens
```sql
CREATE TABLE token_blacklist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT UNIQUE NOT NULL,
  blacklisted_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**What it stores:**
- Blacklisted token ID
- Token that was revoked
- When it was blacklisted

---

#### 4. **login_attempts** - Track login attempts (rate limiting)
```sql
CREATE TABLE login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  attempt_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  success INTEGER DEFAULT 0
)
```

**What it stores:**
- Attempt ID
- Username that tried to login
- When the attempt happened
- Was it successful? (0 = failed, 1 = success)

---

## 🔧 How to Use the Database

### Install the Database Package:
```bash
npm install
```

This installs `better-sqlite3` - a fast SQLite library for Node.js

---

### Start the Server:
```bash
npm start
```

**What happens:**
1. Server starts
2. Creates `auth.db` file (if doesn't exist)
3. Creates all 4 tables automatically
4. Ready to use!

---

## 📂 Where is the Database?

**Location:** `c:\Users\Namratha\OneDrive\Desktop\JWT Auth\auth.db`

This is a single file that contains ALL your data:
- All users
- All refresh tokens
- All blacklisted tokens
- All login attempts

---

## 🔍 How to View Database Contents

### Option 1: Using DB Browser (Recommended)
1. Download **DB Browser for SQLite**: https://sqlitebrowser.org/
2. Open `auth.db` file
3. Browse tables visually

### Option 2: Using Command Line
```bash
# Install SQLite command line tool
# Then run:
sqlite3 auth.db

# View all users
SELECT * FROM users;

# View all refresh tokens
SELECT * FROM refresh_tokens;

# View blacklisted tokens
SELECT * FROM token_blacklist;

# View login attempts
SELECT * FROM login_attempts;

# Exit
.quit
```

### Option 3: Using the API
```bash
# View all users (admin endpoint)
curl http://localhost:3000/api/admin/users
```

---

## 🎯 Database Operations in Code

### Create User (Register)
```javascript
db.createUser(username, hashedPassword, salt);
```

### Get User (Login)
```javascript
const user = db.getUserByUsername(username);
```

### Save Refresh Token
```javascript
db.saveRefreshToken(token, username, expiresAt);
```

### Check if Token is Blacklisted
```javascript
const isBlacklisted = db.isTokenBlacklisted(token);
```

### Record Login Attempt
```javascript
db.recordLoginAttempt(username, success);
```

### Get Recent Login Attempts (Rate Limiting)
```javascript
const attempts = db.getRecentLoginAttempts(username, 15); // Last 15 minutes
```

---

## 🧹 Automatic Cleanup

The database automatically cleans up old data every hour:

```javascript
// Runs every 1 hour
setInterval(() => {
  db.cleanup();
}, 3600000);
```

**What gets cleaned:**
- Login attempts older than 24 hours
- Expired refresh tokens
- Blacklisted tokens older than 7 days

---

## 🔄 Before vs After Database

### Before (In-Memory):
```javascript
const users = []; // Lost when server restarts
const refreshTokens = new Set(); // Lost when server restarts
const tokenBlacklist = new Set(); // Lost when server restarts
```

### After (Database):
```javascript
const db = new DB(); // Persistent storage
db.createUser(...); // Saved to disk
db.saveRefreshToken(...); // Saved to disk
db.addToBlacklist(...); // Saved to disk
```

**Benefits:**
- ✅ Data survives server restart
- ✅ Can query historical data
- ✅ Can backup easily
- ✅ Can scale to thousands of users
- ✅ Can analyze login patterns

---

## 📊 Example Queries

### See all registered users:
```sql
SELECT username, created_at FROM users ORDER BY created_at DESC;
```

### See failed login attempts:
```sql
SELECT username, attempt_time 
FROM login_attempts 
WHERE success = 0 
ORDER BY attempt_time DESC;
```

### See active refresh tokens:
```sql
SELECT username, created_at, expires_at 
FROM refresh_tokens 
WHERE expires_at > datetime('now');
```

### Count users by registration date:
```sql
SELECT DATE(created_at) as date, COUNT(*) as users 
FROM users 
GROUP BY DATE(created_at);
```

---

## 🚀 Testing the Database

### 1. Register a user:
- Go to http://localhost:3000
- Register with username: `testuser`, password: `Password123`

### 2. Check database:
```bash
# Open DB Browser and look at users table
# You should see: testuser with hashed password and salt
```

### 3. Login:
- Login with the same credentials
- Check `refresh_tokens` table - you'll see a new token
- Check `login_attempts` table - you'll see successful attempt

### 4. Logout:
- Click logout
- Check `token_blacklist` table - your access token is there

### 5. Try wrong password 6 times:
- Check `login_attempts` table - you'll see 6 failed attempts
- 6th attempt will be blocked by rate limiting

---

## 🔐 Database Security

1. **Passwords are hashed** - Never stored in plain text
2. **Each user has unique salt** - Prevents rainbow table attacks
3. **Tokens are revoked on logout** - Can't reuse old tokens
4. **Rate limiting tracked** - Prevents brute force
5. **Auto cleanup** - Old data is removed

---

## 📦 Backup Your Database

### Simple backup:
```bash
# Just copy the file!
copy auth.db auth_backup.db
```

### Restore backup:
```bash
copy auth_backup.db auth.db
```

---

## 🎓 What You Learned

1. **SQLite basics** - File-based database
2. **Table design** - Users, tokens, attempts, blacklist
3. **CRUD operations** - Create, Read, Update, Delete
4. **Data persistence** - Survives server restart
5. **Database cleanup** - Automatic maintenance
6. **Querying data** - SQL queries to analyze data

---

## 🔄 Switching to Other Databases

Want to use MySQL or PostgreSQL instead?

Just replace `database.js` with a different implementation:
- Same functions (createUser, getUserByUsername, etc.)
- Different database connection
- Same API for server.js

**Current:** SQLite (file-based)
**Can switch to:** MySQL, PostgreSQL, MongoDB, etc.

---

## 📝 Summary

- **Database file:** `auth.db`
- **Tables:** 4 (users, refresh_tokens, token_blacklist, login_attempts)
- **Auto-created:** Yes, on first run
- **Persistent:** Yes, survives restart
- **Cleanup:** Automatic every hour
- **Backup:** Just copy the file

Your JWT authentication now has **permanent storage**! 🎉
