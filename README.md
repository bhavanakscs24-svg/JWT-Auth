# JWT Authentication - Manual Cryptographic Implementation

## Project Overview
Complete JWT authentication system with **ALL cryptographic algorithms implemented manually from scratch** - no built-in crypto libraries used.

### ✨ Enhanced Features:
- ✅ **Password Security**: SHA-256 with unique salt per user
- ✅ **Password Validation**: Minimum 8 chars, uppercase, lowercase, number
- ✅ **Rate Limiting**: Max 5 login attempts per 15 minutes
- ✅ **Refresh Tokens**: Auto-refresh without re-login (7-day expiry)
- ✅ **Token Blacklist**: Proper logout with server-side revocation
- ✅ **Input Sanitization**: Username validation and sanitization
- ✅ **Loading States**: Visual feedback during operations
- ✅ **Environment Config**: Secure configuration management
- ✅ **Logging**: Track all authentication events
- ✅ **HTTPS/SSL**: Secure encrypted communication (NEW!)

## Installation & Running

```bash
npm install

# Generate SSL certificates (one-time setup)
npm run setup-ssl

# Start HTTPS server
npm start
```

Open browser: `https://localhost:3443` (or `http://localhost:3000`)

## Architecture

```
Frontend (HTML/CSS/JS) → Backend (Express) → Manual Crypto Algorithms
                                              ├─ SHA-256
                                              ├─ HMAC-SHA256
                                              ├─ Base64URL
                                              └─ JWT
```

---

## ALGORITHMS EXPLAINED - WHERE, WHEN & WHY

### 1. **SHA-256 (Secure Hash Algorithm 256-bit)**

**File:** `sha256.js`

**Where Used:**
- Password hashing in `server.js` (line: `hashPassword` function)
- Inside HMAC algorithm for message authentication

**When Used:**
- During user registration (to store password securely)
- During login (to compare passwords)
- As part of HMAC signature generation

**How It Works:**
1. **Input:** Takes any message (string/buffer)
2. **Padding:** Adds padding bits to make message length a multiple of 512 bits
3. **Constants:** Uses 64 pre-defined constants (K array) and 8 initial hash values (H array)
4. **Processing:**
   - Breaks message into 512-bit chunks
   - Each chunk is processed through 64 rounds of bitwise operations
   - Uses right rotation, XOR, AND, NOT operations
   - Mixes data using mathematical functions (Σ0, Σ1, Ch, Maj)
5. **Output:** 256-bit (32-byte) hash value

**Why SHA-256:**
- One-way function (cannot reverse)
- Collision-resistant (two different inputs won't produce same hash)
- Deterministic (same input always gives same output)
- Avalanche effect (small change in input drastically changes output)

**Example:**
```
Input: "password123"
Output: 482c811da5d5b4bc6d497ffa98491e38... (64 hex characters)
```

---

### 2. **HMAC-SHA256 (Hash-based Message Authentication Code)**

**File:** `hmac.js`

**Where Used:**
- JWT signature generation in `jwt.js`
- JWT signature verification in `jwt.js`

**When Used:**
- Creating JWT token (signing the header + payload)
- Verifying JWT token (checking if signature is valid)

**How It Works:**
1. **Input:** Secret key + message to authenticate
2. **Key Processing:**
   - If key > 64 bytes: hash it with SHA-256
   - If key < 64 bytes: pad with zeros to 64 bytes
3. **Two-Pass Hashing:**
   ```
   ipad = key XOR 0x36 (repeated 64 times)
   opad = key XOR 0x5c (repeated 64 times)
   
   HMAC = SHA-256(opad || SHA-256(ipad || message))
   ```
4. **Output:** 256-bit authentication code

**Why HMAC:**
- Provides message integrity (detects tampering)
- Provides authentication (proves message came from someone with the secret)
- Prevents length extension attacks (unlike simple SHA-256)

**Example:**
```
Secret: "my-secret-key"
Message: "eyJhbGc...eyJ1c2Vy" (JWT header.payload)
Output: Signature that proves authenticity
```

---

### 3. **Base64URL Encoding**

**File:** `base64url.js`

**Where Used:**
- Encoding JWT header in `jwt.js`
- Encoding JWT payload in `jwt.js`
- Encoding JWT signature in `jwt.js`
- Decoding JWT parts during verification

**When Used:**
- Before sending JWT to client (encoding)
- When receiving JWT from client (decoding)

**How It Works:**
1. **Encoding:**
   - Takes binary data (bytes)
   - Groups into 3-byte chunks (24 bits)
   - Splits into 4 groups of 6 bits each
   - Maps each 6-bit value to Base64 character (A-Z, a-z, 0-9, +, /)
   - Replaces `+` with `-`, `/` with `_`, removes `=` padding (URL-safe)

2. **Decoding:**
   - Reverses the process
   - Converts Base64URL back to Base64
   - Maps characters back to 6-bit values
   - Combines into original bytes

**Why Base64URL:**
- Makes binary data text-safe (can be transmitted in URLs/JSON)
- URL-safe variant (no special characters that break URLs)
- Compact representation

**Example:**
```
Input: {"alg":"HS256","typ":"JWT"}
Base64: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
Base64URL: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 (same in this case)
```

---

### 4. **JWT (JSON Web Token)**

**File:** `jwt.js`

**Where Used:**
- Token generation in `server.js` `/api/login` endpoint
- Token verification in `server.js` `/api/protected` endpoint

**When Used:**
- After successful login (generate token)
- When accessing protected routes (verify token)

**How It Works:**

**Token Structure:** `header.payload.signature`

**Generation:**
1. Create header: `{"alg":"HS256","typ":"JWT"}`
2. Create payload: `{"username":"john","iat":1234567890,"exp":1234571490}`
3. Encode both with Base64URL
4. Concatenate: `encodedHeader.encodedPayload`
5. Sign with HMAC-SHA256 using secret key
6. Encode signature with Base64URL
7. Final token: `encodedHeader.encodedPayload.encodedSignature`

**Verification:**
1. Split token into 3 parts
2. Recreate signature from header + payload
3. Compare with provided signature
4. Check expiration time
5. Return payload if valid

**Why JWT:**
- Stateless authentication (no server-side session storage)
- Self-contained (carries user info)
- Tamper-proof (signature verification)
- Scalable (works across multiple servers)

---

## COMPLETE FLOW DIAGRAM

### Registration Flow:
```
User enters credentials
    ↓
Frontend sends to /api/register
    ↓
Backend receives username + password
    ↓
SHA-256 hashes password
    ↓
Stores {username, hashedPassword} in memory
    ↓
Returns success
```

### Login Flow:
```
User enters credentials
    ↓
Frontend sends to /api/login
    ↓
Backend hashes password with SHA-256
    ↓
Compares with stored hash
    ↓
If match:
    ├─ Create JWT payload {username, iat, exp}
    ├─ Encode header with Base64URL
    ├─ Encode payload with Base64URL
    ├─ Sign "header.payload" with HMAC-SHA256
    ├─ Encode signature with Base64URL
    └─ Return complete JWT token
    ↓
Frontend stores token in localStorage
```

### Protected Route Access:
```
User clicks "Test Protected Route"
    ↓
Frontend sends request with Authorization: Bearer <token>
    ↓
Backend extracts token
    ↓
JWT verification:
    ├─ Split token into parts
    ├─ Recreate signature using HMAC-SHA256
    ├─ Compare signatures
    ├─ Decode payload with Base64URL
    └─ Check expiration
    ↓
If valid: Return protected data
If invalid: Return 401 error
```

---

## SECURITY FEATURES

1. **Password Security:** 
   - SHA-256 hashing with unique salt per user
   - Prevents rainbow table attacks
   - Salt stored separately for each user

2. **Password Validation:**
   - Minimum 8 characters
   - At least 1 uppercase letter
   - At least 1 lowercase letter
   - At least 1 number

3. **Rate Limiting:**
   - Maximum 5 failed login attempts
   - 15-minute lockout period
   - Prevents brute force attacks

4. **Token Security:**
   - Access tokens (1 hour expiry)
   - Refresh tokens (7 days expiry)
   - Auto-refresh 5 minutes before expiry
   - Token blacklist on logout

5. **Input Sanitization:**
   - Username sanitization (lowercase, alphanumeric)
   - Minimum 3 characters for username

6. **Token Integrity:** 
   - HMAC-SHA256 signature (tamper-proof)
   - Token type validation (access vs refresh)

7. **URL Safety:** 
   - Base64URL encoding (no special characters)

---

## FILES SUMMARY

| File | Purpose | Algorithms |
|------|---------|------------|
| `sha256.js` | Hash function with salt support | SHA-256 |
| `hmac.js` | Message authentication | HMAC-SHA256 |
| `base64url.js` | Encoding/Decoding | Base64URL |
| `jwt.js` | Token management (access + refresh) | Uses all above |
| `server.js` | Backend API with security features | Uses JWT + SHA-256 |
| `config.js` | Environment variable loader | N/A |
| `public/app.js` | Frontend logic with auto-refresh | HTTP requests |
| `.env` | Configuration file | N/A |

---

## Testing

1. **Register:** Create account with strong password (min 8 chars, 1 uppercase, 1 number)
2. **Test Weak Password:** Try registering with "pass" - should fail
3. **Login:** Get JWT access and refresh tokens
4. **Test Protected:** Verify token works - see token expiry countdown
5. **Wait for Auto-Refresh:** Token refreshes automatically before expiry
6. **Logout:** Clear tokens with server-side revocation
7. **Try accessing protected route without token:** Should fail
8. **Test Rate Limiting:** Try 6 failed logins - should be blocked

---

## Key Takeaways

- **SHA-256:** One-way hashing for passwords with unique salt per user
- **HMAC:** Authenticated signatures for JWT tokens
- **Base64URL:** Safe encoding for web transmission
- **JWT:** Stateless authentication with access and refresh tokens
- **Security:** Rate limiting, password validation, token blacklist
- **UX:** Auto-refresh tokens, loading states, real-time expiry display

All algorithms implemented from scratch using only basic bitwise operations and mathematical functions!
