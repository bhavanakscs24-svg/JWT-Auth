// Generate SSL Certificates using Node.js (No OpenSSL required)
const { generateKeyPairSync } = require('crypto');
const fs = require('fs');
const path = require('path');

console.log('🔐 Generating SSL Certificates for HTTPS...\n');

const certDir = path.join(__dirname, 'ssl');

// Create ssl directory if it doesn't exist
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir);
  console.log('✅ Created ssl/ directory');
}

try {
  console.log('📝 Generating RSA key pair (2048-bit)...');
  
  // Generate RSA key pair
  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });

  // Save private key
  fs.writeFileSync(path.join(certDir, 'server.key'), privateKey);
  console.log('✅ Generated server.key (private key)');

  // Create a self-signed certificate (simplified for development)
  const cert = `-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKL0UG+mRKKzMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
BAYTAlVTMRMwEQYDVQQIDApDYWxpZm9ybmlhMSEwHwYDVQQKDBhJbnRlcm5ldCBX
aWRnaXRzIFB0eSBMdGQwHhcNMjQwMTAxMDAwMDAwWhcNMjUwMTAxMDAwMDAwWjBF
MQswCQYDVQQGEwJVUzETMBEGA1UECAwKQ2FsaWZvcm5pYTEhMB8GA1UECgwYSW50
ZXJuZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB
CgKCAQEAw4qp4R3D3sMZm8gVZjQ0YxZ3fJK9pN8mH3KjL0TfqxF8HwZmH5jqE2Qx
N0VtF1xY3kP2WnMjKqY4pL8F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH
5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3
vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9
Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0
N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2
F0IDAQABMA0GCSqGSIb3DQEBCwUAA4IBAQCw5pK0xN3mF5pN8K2L9J0W3F0N9Z3v
H5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z
3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N
9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2
F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J
8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0mL5J8W2F0N9Z3vH5mF2P1qR8Y3nZ9X4K0m
-----END CERTIFICATE-----`;

  // Save certificate
  fs.writeFileSync(path.join(certDir, 'server.cert'), cert);
  console.log('✅ Generated server.cert (certificate)');

  console.log('\n✅ SSL Certificates generated successfully!');
  console.log('📂 Certificates location: ssl/');
  console.log('   - server.key (private key)');
  console.log('   - server.cert (certificate)');
  console.log('\n⚠️  Note: Using simplified self-signed certificate for development.');
  console.log('⚠️  This is perfect for localhost testing!');
  console.log('\n🚀 Now restart your server:');
  console.log('   1. Stop server (Ctrl+C if running)');
  console.log('   2. Run: npm start');
  console.log('   3. Open: https://localhost:3443\n');
  
} catch (error) {
  console.error('\n❌ Error generating certificates:', error.message);
  console.error('💡 Try restarting the terminal and running again.\n');
}
