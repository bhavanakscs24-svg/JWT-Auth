// Manual Base64URL Encoding Implementation
class Base64URL {
  constructor() {
    this.base64Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  }

  encode(input) {
    const buffer = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
    let result = '';
    
    for (let i = 0; i < buffer.length; i += 3) {
      const byte1 = buffer[i];
      const byte2 = i + 1 < buffer.length ? buffer[i + 1] : 0;
      const byte3 = i + 2 < buffer.length ? buffer[i + 2] : 0;
      
      const combined = (byte1 << 16) | (byte2 << 8) | byte3;
      
      result += this.base64Chars[(combined >> 18) & 0x3F];
      result += this.base64Chars[(combined >> 12) & 0x3F];
      result += i + 1 < buffer.length ? this.base64Chars[(combined >> 6) & 0x3F] : '=';
      result += i + 2 < buffer.length ? this.base64Chars[combined & 0x3F] : '=';
    }
    
    // Convert to Base64URL: replace +/= with -_
    return result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  decode(input) {
    // Convert Base64URL to Base64
    let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
    
    // Add padding
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    
    const charToIndex = {};
    for (let i = 0; i < this.base64Chars.length; i++) {
      charToIndex[this.base64Chars[i]] = i;
    }
    
    const result = [];
    
    for (let i = 0; i < base64.length; i += 4) {
      const idx1 = charToIndex[base64[i]] || 0;
      const idx2 = charToIndex[base64[i + 1]] || 0;
      const idx3 = charToIndex[base64[i + 2]] || 0;
      const idx4 = charToIndex[base64[i + 3]] || 0;
      
      const combined = (idx1 << 18) | (idx2 << 12) | (idx3 << 6) | idx4;
      
      result.push((combined >> 16) & 0xFF);
      if (base64[i + 2] !== '=') result.push((combined >> 8) & 0xFF);
      if (base64[i + 3] !== '=') result.push(combined & 0xFF);
    }
    
    return Buffer.from(result);
  }
}

module.exports = Base64URL;
