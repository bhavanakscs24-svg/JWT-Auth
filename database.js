// Database Module - JSON File Implementation (No external dependencies)
const fs = require('fs');
const path = require('path');

class DB {
  constructor() {
    this.dbPath = path.join(__dirname, 'auth.json');
    this.data = {
      users: [],
      refreshTokens: [],
      tokenBlacklist: [],
      loginAttempts: []
    };
    
    // Load existing data or create new file
    this.load();
    
    console.log('📦 Database connected: auth.json');
    console.log('✅ Database tables initialized');
  }

  load() {
    try {
      if (fs.existsSync(this.dbPath)) {
        const fileData = fs.readFileSync(this.dbPath, 'utf8');
        this.data = JSON.parse(fileData);
      } else {
        this.save();
      }
    } catch (error) {
      console.error('Error loading database:', error);
      this.save();
    }
  }

  save() {
    try {
      fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (error) {
      console.error('Error saving database:', error);
    }
  }

  // User operations
  createUser(username, password, salt) {
    const user = {
      id: this.data.users.length + 1,
      username,
      password,
      salt,
      created_at: new Date().toISOString()
    };
    this.data.users.push(user);
    this.save();
    return user;
  }

  getUserByUsername(username) {
    return this.data.users.find(u => u.username === username);
  }

  getAllUsers() {
    return this.data.users.map(u => ({
      id: u.id,
      username: u.username,
      created_at: u.created_at
    }));
  }

  // Refresh token operations
  saveRefreshToken(token, username, expiresAt) {
    const refreshToken = {
      id: this.data.refreshTokens.length + 1,
      token,
      username,
      created_at: new Date().toISOString(),
      expires_at: expiresAt
    };
    this.data.refreshTokens.push(refreshToken);
    this.save();
    return refreshToken;
  }

  getRefreshToken(token) {
    return this.data.refreshTokens.find(t => t.token === token);
  }

  deleteRefreshToken(token) {
    this.data.refreshTokens = this.data.refreshTokens.filter(t => t.token !== token);
    this.save();
  }

  deleteExpiredRefreshTokens() {
    const now = new Date().toISOString();
    this.data.refreshTokens = this.data.refreshTokens.filter(t => t.expires_at > now);
    this.save();
  }

  // Token blacklist operations
  addToBlacklist(token) {
    if (!this.data.tokenBlacklist.find(t => t.token === token)) {
      this.data.tokenBlacklist.push({
        id: this.data.tokenBlacklist.length + 1,
        token,
        blacklisted_at: new Date().toISOString()
      });
      this.save();
    }
  }

  isTokenBlacklisted(token) {
    return this.data.tokenBlacklist.some(t => t.token === token);
  }

  // Login attempts operations
  recordLoginAttempt(username, success) {
    this.data.loginAttempts.push({
      id: this.data.loginAttempts.length + 1,
      username,
      attempt_time: new Date().toISOString(),
      success: success ? 1 : 0
    });
    this.save();
  }

  getRecentLoginAttempts(username, minutes = 15) {
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000).toISOString();
    return this.data.loginAttempts
      .filter(a => a.username === username && a.attempt_time > cutoffTime)
      .sort((a, b) => b.attempt_time.localeCompare(a.attempt_time));
  }

  clearLoginAttempts(username) {
    this.data.loginAttempts = this.data.loginAttempts.filter(a => a.username !== username);
    this.save();
  }

  // Cleanup old data
  cleanup() {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    
    // Delete login attempts older than 24 hours
    this.data.loginAttempts = this.data.loginAttempts.filter(a => a.attempt_time > oneDayAgo);
    
    // Delete expired refresh tokens
    this.deleteExpiredRefreshTokens();
    
    // Delete blacklisted tokens older than 7 days
    this.data.tokenBlacklist = this.data.tokenBlacklist.filter(t => t.blacklisted_at > sevenDaysAgo);
    
    this.save();
  }

  close() {
    // No need to close file-based database
  }
}

module.exports = DB;
