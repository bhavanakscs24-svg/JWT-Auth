// Brute Force Password Cracker Demo
const SHA256 = require('./sha256');

const targetHash = 'f095362674cc2ce2d67d425f80a0e4098c1ad28ef7d4e7f7ef84962adab4228e';
const salt = 'kSZUIfFtm71ZHFkl';

// Common password patterns
const wordlist = [
    'Password1', 'Admin123', 'Test1234', 'Hello123', 'User1234',
    'Welcome1', 'Qwerty123', 'Abc12345', 'Pass1234', 'Demo1234',
    'Bhavana1', 'Bhavanaks1', 'Somu1234', 'Poorna123'
];

console.log('🔓 Starting Password Cracking Demo...\n');
console.log(`Target Hash: ${targetHash}`);
console.log(`Salt: ${salt}\n`);

let attempts = 0;
const startTime = Date.now();

for (const password of wordlist) {
    attempts++;
    const sha256 = new SHA256();
    const hash = sha256.hashWithSalt(password, salt).toString('hex');
    
    if (hash === targetHash) {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(3);
        console.log(`✅ PASSWORD CRACKED!`);
        console.log(`Password: ${password}`);
        console.log(`Attempts: ${attempts}`);
        console.log(`Time: ${elapsed} seconds\n`);
        process.exit(0);
    }
}

console.log(`❌ Password not found in wordlist (${attempts} attempts)\n`);
console.log('💡 Try expanding the wordlist or use pattern-based brute force.');
