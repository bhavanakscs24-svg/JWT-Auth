const express = require('express');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const loadEnv = require('./config');
const JWT = require('./jwt');
const SHA256 = require('./sha256');
const DB = require('./database');

// Load environment variables
loadEnv();

const app = express();
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;
const SECRET = process.env.SECRET_KEY || 'my-super-secret-key-2024';
const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;
const LOGIN_TIMEOUT = parseInt(process.env.LOGIN_TIMEOUT) || 900000; // 15 minutes

// Initialize database
const db = new DB();

// Cleanup old data every hour
setInterval(() => {
  db.cleanup();
  console.log('🧹 Database cleanup completed');
}, 3600000);

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Hash password using SHA-256 with salt
function hashPassword(password, salt) {
  const sha256 = new SHA256();
  return sha256.hashWithSalt(password, salt).toString('hex');
}

// Validate password strength
function validatePassword(password) {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true };
}

// Sanitize username
function sanitizeUsername(username) {
  return username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
}

// Check rate limiting
function checkRateLimit(username) {
  const attempts = db.getRecentLoginAttempts(username, 15);
  const failedAttempts = attempts.filter(a => a.success === 0);
  
  if (failedAttempts.length >= MAX_LOGIN_ATTEMPTS) {
    const oldestAttempt = new Date(failedAttempts[failedAttempts.length - 1].attempt_time);
    const timeLeft = Math.ceil((LOGIN_TIMEOUT - (Date.now() - oldestAttempt.getTime())) / 1000);
    
    if (timeLeft > 0) {
      return { allowed: false, timeLeft };
    }
  }
  
  return { allowed: true };
}

// Record failed login attempt
function recordFailedAttempt(username) {
  db.recordLoginAttempt(username, false);
}

// Clear login attempts on success
function clearLoginAttempts(username) {
  db.clearLoginAttempts(username);
}

// Register endpoint
app.post('/api/register', (req, res) => {
  let { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  
  // Sanitize username
  username = sanitizeUsername(username);
  
  if (username.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters long' });
  }
  
  // Validate password strength
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    return res.status(400).json({ error: passwordValidation.message });
  }
  
  // Check if user exists
  const existingUser = db.getUserByUsername(username);
  if (existingUser) {
    return res.status(400).json({ error: 'Username already taken' });
  }
  
  // Generate unique salt for this user
  const salt = SHA256.generateSalt();
  const hashedPassword = hashPassword(password, salt);
  
  try {
    db.createUser(username, hashedPassword, salt);
    console.log(`[${new Date().toISOString()}] User registered: ${username}`);
    res.json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
app.post('/api/login', (req, res) => {
  let { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  
  // Sanitize username
  username = sanitizeUsername(username);
  
  // Check rate limiting
  const rateLimit = checkRateLimit(username);
  if (!rateLimit.allowed) {
    return res.status(429).json({ 
      error: `Too many login attempts. Please try again in ${rateLimit.timeLeft} seconds` 
    });
  }
  
  // Get user from database
  const user = db.getUserByUsername(username);
  
  if (!user) {
    recordFailedAttempt(username);
    console.log(`[${new Date().toISOString()}] Login failed: User not found - ${username}`);
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  
  const hashedPassword = hashPassword(password, user.salt);
  
  if (user.password !== hashedPassword) {
    recordFailedAttempt(username);
    console.log(`[${new Date().toISOString()}] Login failed: Wrong password - ${username}`);
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  
  // Clear failed attempts on successful login
  clearLoginAttempts(username);
  
  const jwt = new JWT(SECRET);
  const accessToken = jwt.sign({ username }, 3600); // 1 hour
  const refreshToken = jwt.signRefresh({ username }); // 7 days
  
  // Save refresh token to database
  const expiresAt = new Date(Date.now() + 604800000).toISOString(); // 7 days
  db.saveRefreshToken(refreshToken, username, expiresAt);
  
  // Record successful login
  db.recordLoginAttempt(username, true);
  
  console.log(`[${new Date().toISOString()}] Login successful: ${username}`);
  res.json({ 
    accessToken, 
    refreshToken,
    username,
    expiresIn: 3600
  });
});

// Refresh token endpoint
app.post('/api/refresh', (req, res) => {
  const { refreshToken } = req.body;
  
  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token required' });
  }
  
  // Check if refresh token exists in database
  const tokenData = db.getRefreshToken(refreshToken);
  if (!tokenData) {
    return res.status(403).json({ error: 'Invalid refresh token' });
  }
  
  const jwt = new JWT(SECRET);
  
  try {
    const payload = jwt.verify(refreshToken);
    
    if (payload.type !== 'refresh') {
      return res.status(403).json({ error: 'Invalid token type' });
    }
    
    const newAccessToken = jwt.sign({ username: payload.username }, 3600);
    
    res.json({ accessToken: newAccessToken, expiresIn: 3600 });
  } catch (error) {
    db.deleteRefreshToken(refreshToken);
    res.status(403).json({ error: error.message });
  }
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  const { refreshToken } = req.body;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    db.addToBlacklist(token);
  }
  
  if (refreshToken) {
    db.deleteRefreshToken(refreshToken);
  }
  
  res.json({ message: 'Logged out successfully' });
});

// Protected endpoint
app.get('/api/protected', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const token = authHeader.substring(7);
  
  // Check if token is blacklisted
  if (db.isTokenBlacklisted(token)) {
    return res.status(401).json({ error: 'Token has been revoked' });
  }
  
  const jwt = new JWT(SECRET);
  
  try {
    const payload = jwt.verify(token);
    
    if (payload.type !== 'access') {
      return res.status(403).json({ error: 'Invalid token type' });
    }
    
    res.json({ 
      message: 'Access granted', 
      user: payload.username,
      tokenExpiry: payload.exp
    });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// Admin endpoint - View all users
app.get('/api/admin/users', (req, res) => {
  try {
    const users = db.getAllUsers();
    res.json({ users, count: users.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Check if SSL certificates exist
const sslKeyPath = path.join(__dirname, 'ssl', 'server.key');
const sslCertPath = path.join(__dirname, 'ssl', 'server.cert');

const hasSSL = fs.existsSync(sslKeyPath) && fs.existsSync(sslCertPath);

if (hasSSL) {
  // HTTPS Server (Secure)
  const httpsOptions = {
    key: fs.readFileSync(sslKeyPath),
    cert: fs.readFileSync(sslCertPath)
  };
  
  https.createServer(httpsOptions, app).listen(HTTPS_PORT, () => {
    console.log(`\n🚀 JWT Authentication Server (HTTPS)`);
    console.log(`🔒 HTTPS Server: https://localhost:${HTTPS_PORT}`);
    console.log(`🔐 All crypto algorithms implemented manually`);
    console.log(`📦 Database: JSON File (auth.json)`);
    console.log(`🛡️  SSL/TLS: Enabled ✅\n`);
  });
  
  // HTTP redirect to HTTPS
  http.createServer((req, res) => {
    res.writeHead(301, { Location: `https://localhost:${HTTPS_PORT}${req.url}` });
    res.end();
  }).listen(PORT, () => {
    console.log(`↪️  HTTP (Port ${PORT}) redirects to HTTPS (Port ${HTTPS_PORT})\n`);
  });
  
} else {
  // HTTP Server (Development - No SSL)
  http.createServer(app).listen(PORT, () => {
    console.log(`\n🚀 JWT Authentication Server (HTTP)`);
    console.log(`📡 Server running on http://localhost:${PORT}`);
    console.log(`🔐 All crypto algorithms implemented manually`);
    console.log(`📦 Database: JSON File (auth.json)`);
    console.log(`⚠️  SSL/TLS: Not enabled (HTTP only)`);
    console.log(`💡 Run 'npm run setup-ssl' to enable HTTPS\n`);
  });
}
