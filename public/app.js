let accessToken = localStorage.getItem('accessToken');
let refreshToken = localStorage.getItem('refreshToken');
let username = localStorage.getItem('username');
let refreshInterval;
let isTampered = false;

if (accessToken && accessToken.split('.').length === 3) {
    showDashboard();
    startTokenRefresh();
} else if (accessToken) {
    localStorage.clear();
    accessToken = null;
    refreshToken = null;
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const submitBtn = e.target.querySelector('button');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner">⏳</span> Logging in...';
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (response.ok) {
            accessToken = data.accessToken;
            refreshToken = data.refreshToken;
            const expiryTime = Date.now() + (data.expiresIn * 1000);
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('username', data.username);
            localStorage.setItem('tokenExpiry', expiryTime);
            showMessage('Login successful! ✓', 'success');
            setTimeout(() => { showDashboard(); startTokenRefresh(); }, 1000);
        } else {
            showMessage(data.error, 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    } catch (error) {
        showMessage('Connection error. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;
    const submitBtn = e.target.querySelector('button');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner">⏳</span> Registering...';
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (response.ok) {
            showMessage('Registration successful! ✓ Please login.', 'success');
            setTimeout(() => {
                showLogin();
                document.getElementById('registerForm').reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 1500);
        } else {
            showMessage(data.error, 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    } catch (error) {
        showMessage('Connection error. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.querySelectorAll('.tab')[0].classList.add('active');
    document.querySelectorAll('.tab')[1].classList.remove('active');
    clearMessage();
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.querySelectorAll('.tab')[0].classList.remove('active');
    document.querySelectorAll('.tab')[1].classList.add('active');
    clearMessage();
}

function showDashboard() {
    document.getElementById('authBox').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('userName').textContent = localStorage.getItem('username') || 'User';
    document.getElementById('tokenDisplay').textContent = accessToken || 'No token';
    if (accessToken) {
        updateTokenExpiry();
        displayTokenBreakdown(accessToken);
        populateTamperPayload(accessToken);
    }
}

function updateTokenExpiry() {
    if (isTampered) return;
    const expiry = parseInt(localStorage.getItem('tokenExpiry'));
    if (expiry) {
        const timeLeft = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        document.getElementById('tokenExpiry').textContent = `Token expires in: ${minutes}m ${seconds}s`;
    }
}

function startTokenRefresh() {
    if (isTampered) return;
    refreshInterval = setInterval(updateTokenExpiry, 1000);
    const expiry = parseInt(localStorage.getItem('tokenExpiry'));
    const timeUntilRefresh = expiry - Date.now() - (15 * 1000);
    if (timeUntilRefresh > 0) {
        setTimeout(async () => { if (!isTampered) await refreshAccessToken(); }, timeUntilRefresh);
    }
}

async function refreshAccessToken() {
    try {
        const response = await fetch('/api/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
        });
        const data = await response.json();
        if (response.ok) {
            accessToken = data.accessToken;
            const expiryTime = Date.now() + (data.expiresIn * 1000);
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('tokenExpiry', expiryTime);
            document.getElementById('tokenDisplay').textContent = accessToken;
            displayTokenBreakdown(accessToken);
            populateTamperPayload(accessToken);
            console.log('Token refreshed automatically');
            startTokenRefresh();
        } else {
            showMessage('Session expired. Please login again.', 'error');
            setTimeout(logout, 2000);
        }
    } catch (error) {
        console.error('Token refresh failed:', error);
    }
}

function base64UrlDecode(str) {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return JSON.parse(atob(b64));
}

function displayTokenBreakdown(token) {
    if (!token) return;
    const parts = token.split('.');
    if (parts.length !== 3) return;
    const [header, payload, signature] = parts;

    // Reset tamper state
    document.getElementById('tokenBreakdown').classList.remove('tampered');
    const banner = document.getElementById('tamperBanner');
    if (banner) { banner.textContent = ''; banner.classList.add('hidden'); }

    document.getElementById('rawHeader').textContent = header;
    document.getElementById('decodedHeader').textContent = JSON.stringify(base64UrlDecode(header), null, 2);

    const decodedPayload = base64UrlDecode(payload);
    decodedPayload.iat = new Date(decodedPayload.iat * 1000).toLocaleString();
    decodedPayload.exp = new Date(decodedPayload.exp * 1000).toLocaleString();
    document.getElementById('rawPayload').textContent = payload;
    document.getElementById('decodedPayload').textContent = JSON.stringify(decodedPayload, null, 2);

    document.getElementById('rawSignature').textContent = signature;
}

function populateTamperPayload(token) {
    const parts = token.split('.');
    if (parts.length !== 3) return;
    const payload = base64UrlDecode(parts[1]);
    document.getElementById('tamperPayload').value = JSON.stringify(payload, null, 2);
}

function base64UrlEncode(str) {
    return btoa(unescape(encodeURIComponent(str)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function sendTamperedToken() {
    const btn = event.target;
    const msgEl = document.getElementById('tamperMessage');
    let editedPayload;
    try {
        editedPayload = JSON.parse(document.getElementById('tamperPayload').value);
    } catch (e) {
        msgEl.textContent = '✗ Invalid JSON in payload';
        msgEl.className = 'message error';
        return;
    }

    const originalPayload = base64UrlDecode(accessToken.split('.')[1]);
    if (JSON.stringify(editedPayload) === JSON.stringify(originalPayload)) {
        msgEl.textContent = '⚠ No changes detected. Edit the payload first to tamper.';
        msgEl.className = 'message error';
        return;
    }

    const parts = accessToken.split('.');
    const newPayloadEncoded = base64UrlEncode(JSON.stringify(editedPayload));
    const tamperedToken = `${parts[0]}.${newPayloadEncoded}.${parts[2]}`;
    btn.disabled = true;
    btn.textContent = '⏳ Sending...';
    try {
        const response = await fetch('/api/protected', {
            headers: { 'Authorization': `Bearer ${tamperedToken}` }
        });
        const data = await response.json();
        if (response.ok) {
            msgEl.textContent = '⚠ Server accepted the token (unexpected)';
            msgEl.className = 'message error';
        } else {
            // Pause the timer and force logout
            isTampered = true;
            if (refreshInterval) { clearInterval(refreshInterval); refreshInterval = null; }
            document.getElementById('tokenExpiry').textContent = '⛔ Token Invalid — Please login again';
            document.getElementById('tokenExpiry').style.color = '#dc3545';

            // Show tampered breakdown
            displayTokenBreakdown(tamperedToken);
            document.getElementById('tokenDisplay').textContent = tamperedToken;
            document.getElementById('tokenBreakdown').classList.add('tampered');
            const banner = document.getElementById('tamperBanner');
            banner.textContent = '🚫 INVALID TOKEN — Server Rejected: ' + data.error;
            banner.classList.remove('hidden');
            msgEl.textContent = `🚫 Server rejected tampered token: "${data.error}". Please login again.`;
            msgEl.className = 'message error';

            // Redirect to login after 3 seconds
            setTimeout(() => logout(), 10000);
        }
    } catch (e) {
        msgEl.textContent = '✗ Connection error';
        msgEl.className = 'message error';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Send Tampered Token';
    }
}


function showMessage(msg, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = msg;
    messageEl.className = `message ${type}`;
}

function clearMessage() {
    document.getElementById('message').textContent = '';
    document.getElementById('message').className = 'message';
}

async function testProtected() {
    const btn = event.target;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner">⏳</span> Testing...';
    try {
        const response = await fetch('/api/protected', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const data = await response.json();
        const msgEl = document.getElementById('protectedMessage');
        if (response.ok) {
            msgEl.textContent = `✓ ${data.message} - User: ${data.user}`;
            msgEl.className = 'message success';
        } else {
            msgEl.textContent = `✗ ${data.error}`;
            msgEl.className = 'message error';
        }
    } catch (error) {
        document.getElementById('protectedMessage').textContent = '✗ Connection error';
        document.getElementById('protectedMessage').className = 'message error';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Test Protected Route';
    }
}

async function logout() {
    isTampered = false;
    if (refreshInterval) clearInterval(refreshInterval);
    try {
        await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify({ refreshToken })
        });
    } catch (error) {
        console.error('Logout request failed:', error);
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('username');
    localStorage.removeItem('tokenExpiry');
    accessToken = null;
    refreshToken = null;
    document.getElementById('authBox').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('loginForm').reset();
    document.getElementById('tokenExpiry').style.color = '';
    document.getElementById('tokenBreakdown').classList.remove('tampered');
    const banner = document.getElementById('tamperBanner');
    if (banner) { banner.textContent = ''; banner.classList.add('hidden'); }
    document.getElementById('tamperMessage').textContent = '';
    document.getElementById('tamperMessage').className = 'message';
    const loginBtn = document.querySelector('#loginForm button');
    if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = 'Login'; }
    showLogin();
    clearMessage();
}
