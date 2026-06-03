// Manual HMAC-SHA256 Implementation
const SHA256 = require('./sha256');

class HMAC {
  constructor(key, hashFunction = SHA256) {
    if (!key || (typeof key !== 'string' && !Buffer.isBuffer(key))) {
      throw new Error('HMAC key must be a non-empty string or Buffer');
    }

    this.HashFunction = hashFunction;
    this.blockSize = 64;

    let keyBuffer = typeof key === 'string' ? Buffer.from(key, 'utf8') : key;

    if (keyBuffer.length > this.blockSize) {
      keyBuffer = new this.HashFunction().hash(keyBuffer);
    }

    // Pad key to block size
    if (keyBuffer.length < this.blockSize) {
      const padded = Buffer.alloc(this.blockSize);
      keyBuffer.copy(padded);
      keyBuffer = padded;
    }

    // Pre-compute ipad/opad and store instead of raw key
    this._ipad = Buffer.alloc(this.blockSize);
    this._opad = Buffer.alloc(this.blockSize);
    for (let i = 0; i < this.blockSize; i++) {
      this._ipad[i] = keyBuffer[i] ^ 0x36;
      this._opad[i] = keyBuffer[i] ^ 0x5c;
    }

    // Zero out key material from memory
    keyBuffer.fill(0);
  }

  sign(message) {
    if (message === null || message === undefined) {
      throw new Error('Message cannot be null or undefined');
    }
    const msgBuffer = typeof message === 'string' ? Buffer.from(message, 'utf8') : message;

    // HMAC = H(opad || H(ipad || message))
    const innerHash = new this.HashFunction().hash(Buffer.concat([this._ipad, msgBuffer]));
    return new this.HashFunction().hash(Buffer.concat([this._opad, innerHash]));
  }

  verify(message, expectedHmac) {
    const actual = this.sign(message);
    const expected = typeof expectedHmac === 'string'
      ? Buffer.from(expectedHmac, 'hex')
      : expectedHmac;

    if (actual.length !== expected.length) return false;

    // Constant-time comparison to prevent timing attacks
    let diff = 0;
    for (let i = 0; i < actual.length; i++) {
      diff |= actual[i] ^ expected[i];
    }
    return diff === 0;
  }
}

module.exports = HMAC;
