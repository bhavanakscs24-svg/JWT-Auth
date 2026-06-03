// Manual SHA-256 Implementation
class SHA256 {
  constructor() {
    // SHA-256 constants (first 32 bits of fractional parts of cube roots of first 64 primes)
    this.K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    
    // Initial hash values (first 32 bits of fractional parts of square roots of first 8 primes)
    this.H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
  }

  rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

  hash(message) {
    const msg = typeof message === 'string' ? Buffer.from(message, 'utf8') : message;
    const msgLen = msg.length;
    const bitLen = msgLen * 8;

    // Padding
    const paddedLen = Math.ceil((msgLen + 9) / 64) * 64;
    const padded = Buffer.alloc(paddedLen);
    msg.copy(padded);
    padded[msgLen] = 0x80;
    
    // Append length as 64-bit big-endian
    padded.writeBigUInt64BE(BigInt(bitLen), paddedLen - 8);

    // Process each 512-bit chunk
    const h = [...this.H];
    
    for (let chunk = 0; chunk < paddedLen; chunk += 64) {
      const w = new Array(64);
      
      // Copy chunk into first 16 words
      for (let i = 0; i < 16; i++) {
        w[i] = padded.readUInt32BE(chunk + i * 4);
      }
      
      // Extend into remaining 48 words
      for (let i = 16; i < 64; i++) {
        const s0 = this.rightRotate(w[i - 15], 7) ^ this.rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = this.rightRotate(w[i - 2], 17) ^ this.rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      
      // Initialize working variables
      let [a, b, c, d, e, f, g, h_var] = h;
      
      // Main loop
      for (let i = 0; i < 64; i++) {
        const S1 = this.rightRotate(e, 6) ^ this.rightRotate(e, 11) ^ this.rightRotate(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h_var + S1 + ch + this.K[i] + w[i]) >>> 0;
        const S0 = this.rightRotate(a, 2) ^ this.rightRotate(a, 13) ^ this.rightRotate(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        
        h_var = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }
      
      // Add compressed chunk to hash value
      h[0] = (h[0] + a) >>> 0;
      h[1] = (h[1] + b) >>> 0;
      h[2] = (h[2] + c) >>> 0;
      h[3] = (h[3] + d) >>> 0;
      h[4] = (h[4] + e) >>> 0;
      h[5] = (h[5] + f) >>> 0;
      h[6] = (h[6] + g) >>> 0;
      h[7] = (h[7] + h_var) >>> 0;
    }
    
    // Produce final hash
    const result = Buffer.alloc(32);
    h.forEach((val, i) => result.writeUInt32BE(val, i * 4));
    return result;
  }

  // Hash with salt for password security
  hashWithSalt(message, salt) {
    const combined = message + salt;
    return this.hash(combined);
  }

  // Generate random salt
  static generateSalt(length = 16) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let salt = '';
    for (let i = 0; i < length; i++) {
      salt += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return salt;
  }
}

module.exports = SHA256;
