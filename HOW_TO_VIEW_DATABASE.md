# 📦 How to View Your Database

## Database Location
**File:** `c:\Users\Namratha\OneDrive\Desktop\JWT Auth\auth.json`

## Method 1: Open with Text Editor (Easiest)

1. Navigate to: `c:\Users\Namratha\OneDrive\Desktop\JWT Auth\`
2. Find file: `auth.json`
3. Right-click → Open with → Notepad (or any text editor)
4. You'll see all your data in JSON format

## Method 2: View in Browser

1. Start the server: `npm start`
2. Open browser: http://localhost:3000/api/admin/users
3. See all registered users

## What's Inside auth.json?

```json
{
  "users": [
    {
      "id": 1,
      "username": "testuser",
      "password": "hashed_password_here",
      "salt": "random_salt_here",
      "created_at": "2024-01-01T12:00:00.000Z"
    }
  ],
  "refreshTokens": [
    {
      "id": 1,
      "token": "long_token_string",
      "username": "testuser",
      "created_at": "2024-01-01T12:00:00.000Z",
      "expires_at": "2024-01-08T12:00:00.000Z"
    }
  ],
  "tokenBlacklist": [
    {
      "id": 1,
      "token": "revoked_token",
      "blacklisted_at": "2024-01-01T12:00:00.000Z"
    }
  ],
  "loginAttempts": [
    {
      "id": 1,
      "username": "testuser",
      "attempt_time": "2024-01-01T12:00:00.000Z",
      "success": 1
    }
  ]
}
```

## Database Features

✅ **Persistent** - Data saved to disk, survives server restart
✅ **Human-readable** - JSON format, easy to read
✅ **No installation** - No database software needed
✅ **Easy backup** - Just copy the file
✅ **Automatic cleanup** - Old data removed every hour

## How to Backup

```bash
# Copy the file
copy auth.json auth_backup.json
```

## How to Reset Database

```bash
# Delete the file, it will be recreated on next server start
del auth.json
```

## View Database While Server Running

The database updates in real-time. You can:
1. Open `auth.json` in text editor
2. Register a new user in browser
3. Refresh the text editor to see new data
