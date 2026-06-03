// Generate Self-Signed SSL Certificates for Development
const { execSync } = require('child_process');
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
  // Generate private key
  console.log('📝 Generating private key...');
  execSync(`openssl genrsa -out ssl/server.key 2048`, { stdio: 'inherit' });
  
  // Generate certificate signing request (CSR)
  console.log('📝 Generating certificate signing request...');
  execSync(`openssl req -new -key ssl/server.key -out ssl/server.csr -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"`, { stdio: 'inherit' });
  
  // Generate self-signed certificate
  console.log('📝 Generating self-signed certificate...');
  execSync(`openssl x509 -req -days 365 -in ssl/server.csr -signkey ssl/server.key -out ssl/server.cert`, { stdio: 'inherit' });
  
  console.log('\n✅ SSL Certificates generated successfully!');
  console.log('📂 Certificates location: ssl/');
  console.log('   - server.key (private key)');
  console.log('   - server.cert (certificate)');
  console.log('   - server.csr (certificate signing request)');
  console.log('\n⚠️  Note: These are self-signed certificates for development only.');
  console.log('⚠️  For production, use Let\'s Encrypt or a trusted Certificate Authority.\n');
  
} catch (error) {
  console.error('\n❌ Error generating certificates.');
  console.error('💡 Make sure OpenSSL is installed on your system.');
  console.error('💡 Windows: Download from https://slproweb.com/products/Win32OpenSSL.html');
  console.error('💡 Or use the manual method in SSL_SETUP.md\n');
}
