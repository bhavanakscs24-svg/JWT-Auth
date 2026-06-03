// Extract hashes from auth.json for Hashcat
const fs = require('fs');
const path = require('path');

const authFile = path.join(__dirname, 'auth.json');
const outputFile = 'C:\\hashcat-7.1.2\\hashes.txt';

// Read auth.json
const data = JSON.parse(fs.readFileSync(authFile, 'utf8'));

// Extract all user hashes
const hashes = data.users.map(user => {
    return `${user.password}:${user.salt}`;
});

// Write to hashes.txt
fs.writeFileSync(outputFile, hashes.join('\n'), 'utf8');

console.log(`✅ Extracted ${hashes.length} hashes to ${outputFile}\n`);
console.log('Hashes:');
data.users.forEach((user, i) => {
    console.log(`${i + 1}. ${user.username}: ${user.password.substring(0, 16)}...`);
});

console.log('\n🔓 Now run:');
console.log('cd C:\\hashcat-7.1.2');
console.log('hashcat.exe -m 1420 -a 3 hashes.txt ?u?l?l?l?l?l?l?l?d');
