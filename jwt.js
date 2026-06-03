// Manual JWT Implementation
const HMAC = require('./hmac');
const Base64URL = require('./base64url');

class JWT {
  constructor(secret) {
    this.secret = secret;
    this.base64url = new Base64URL();
  }

  sign(payload, expiresIn = 300, tokenType = 'access') {
    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };

    const now = Math.floor(Date.now() / 1000);
    const claims = {
      ...payload,
      iat: now,
      exp: now + expiresIn,
      type: tokenType
    };

    // Encode header and payload
    const encodedHeader = this.base64url.encode(JSON.stringify(header));
    const encodedPayload = this.base64url.encode(JSON.stringify(claims));
    
    // Create signature
    const message = `${encodedHeader}.${encodedPayload}`;
    const hmac = new HMAC(this.secret);
    const signature = hmac.sign(message);
    const encodedSignature = this.base64url.encode(signature);
    
    return `${message}.${encodedSignature}`;
  }

  verify(token) {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid token format');
    }

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    
    // Verify signature
    const message = `${encodedHeader}.${encodedPayload}`;
    const hmac = new HMAC(this.secret);
    const expectedSignature = hmac.sign(message);
    const expectedEncoded = this.base64url.encode(expectedSignature);
    
    if (encodedSignature !== expectedEncoded) {
      throw new Error('Invalid signature');
    }
    
    // Decode payload
    const payloadBuffer = this.base64url.decode(encodedPayload);
    const payload = JSON.parse(payloadBuffer.toString('utf8'));
    
    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      throw new Error('Token expired');
    }
    
    return payload;
  }

  // Generate refresh token (longer expiry)
  signRefresh(payload) {
    return this.sign(payload, 604800, 'refresh'); // 7 days
  }
}

module.exports = JWT;
