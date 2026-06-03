# 🔧 Troubleshooting: "Invalid Token Format"

## Quick Fix

### Option 1: Clear Browser Storage (Easiest)
1. Open browser: http://localhost:3000
2. Press **F12** (open Developer Tools)
3. Go to **Console** tab
4. Type: `localStorage.clear()`
5. Press **Enter**
6. Refresh page (**F5**)
7. Try registering/logging in again

### Option 2: Clear Manually
1. Press **F12** in browser
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **Local Storage** → **http://localhost:3000**
4. Right-click → **Clear**
5. Refresh page

### Option 3: Use Incognito/Private Window
1. Open **Incognito/Private** window
2. Go to: http://localhost:3000
3. Register and login fresh

---

## Why This Happens

You had old tokens from before the database changes. The new system expects tokens in a specific format with 3 parts (header.payload.signature).

---

## Test Steps After Clearing

1. **Register** new account:
   - Username: `testuser` (min 3 chars)
   - Password: `Password123` (min 8 chars, 1 uppercase, 1 number)

2. **Login** with same credentials

3. **Test Protected Route** - Should show "Access granted"

4. **Check Database**:
   - Open `auth.json` in Notepad
   - See your user data saved

---

## Common Errors & Solutions

### "Invalid token format"
- **Cause:** Old/corrupted token in localStorage
- **Fix:** Clear localStorage (see above)

### "Password must be at least 8 characters"
- **Cause:** Weak password
- **Fix:** Use password like `Password123`

### "Username already taken"
- **Cause:** User exists in database
- **Fix:** Use different username or delete `auth.json`

### "Too many login attempts"
- **Cause:** 5+ failed logins
- **Fix:** Wait 15 minutes or restart server

### "Token expired"
- **Cause:** Token older than 1 hour
- **Fix:** Login again (or wait for auto-refresh)

---

## Reset Everything

If nothing works, reset completely:

```bash
# Stop server (Ctrl+C)

# Delete database
del auth.json

# Clear browser
# Press F12 → Console → Type: localStorage.clear()

# Restart server
npm start

# Try again in browser
```

---

## Verify Server is Running

Check console output:
```
📦 Database connected: auth.json
✅ Database tables initialized
🚀 JWT Authentication Server
📡 Server running on http://localhost:3000
🔐 All crypto algorithms implemented manually
📦 Database: JSON File (auth.json)
```

If you see this, server is ready!

---

## Still Having Issues?

1. Check browser console (F12) for errors
2. Check server console for error messages
3. Make sure you're using: http://localhost:3000 (not https)
4. Try different browser
5. Restart server: Ctrl+C then `npm start`
