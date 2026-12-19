const API_BASE = '/api';

async function apiCall(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('cn_token');

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  };

  if (body) options.body = JSON.stringify(body);

  const response = await fetch(API_BASE + endpoint, options);
  const data     = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

function saveUserSession(token, user) {
  localStorage.setItem('cn_token',    token);
  localStorage.setItem('cn_userId',   user.id);
  localStorage.setItem('username',    user.name);
  localStorage.setItem('cn_email',    user.email);
  if (user.avatar) localStorage.setItem('cn_avatar', user.avatar);
}

function requireAuth() {
  const token = localStorage.getItem('cn_token');
  if (!token) {
    window.location.href = '/login';
  }
}

function showFormMsg(elementId, message, isError = true) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent    = message;
  el.style.display  = 'block';
  el.style.color    = isError ? '#DC2626' : '#16A34A';
  el.style.fontSize = '13px';
  el.style.marginTop= '10px';
  el.style.fontWeight = '500';
}


async function registerUser() {
  const name             = document.getElementById('fullName')?.value.trim();
  const email             = document.getElementById('regEmail')?.value.trim();
  const password          = document.getElementById('regPassword')?.value.trim();
  const confirm           = document.getElementById('confirmPassword')?.value.trim();
  const securityQuestion  = document.getElementById('securityQuestion')?.value;
  const securityAnswer    = document.getElementById('securityAnswer')?.value.trim();
  const terms             = document.getElementById('agreeTerms')?.checked;


  if (!name || !email || !password || !confirm) {
    showFormMsg('formMsg', 'Please fill all fields.');
    return;
  }
  if (!securityQuestion || !securityAnswer) {
    showFormMsg('formMsg', 'Please select a security question and answer.');
    return;
  }

 
  if (password.length < 6) {
    showFormMsg('formMsg', 'Password must be at least 6 characters.');
    return;
  }
  if (password !== confirm) {
    showFormMsg('formMsg', 'Passwords do not match.');
    return;
  }
  if (!terms) {
    showFormMsg('formMsg', 'Please agree to the Terms of Service.');
    return;
  }

  const btn = document.getElementById('registerBtn');
  if (btn) { btn.classList.add('loading'); btn.disabled = true; }

  try {
  const data = await apiCall('/auth/register', 'POST', { name, email, password, securityQuestion, securityAnswer });

    saveUserSession(data.token, data.user);
    showFormMsg('formMsg', 'Account created! Redirecting…', false);

    setTimeout(() => { window.location.href = '/dashboard'; }, 1200);

  } catch (error) {
    showFormMsg('formMsg', error.message);
    if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
  }
}


async function loginUser() {
  const email    = document.getElementById('loginEmail')?.value.trim();
  const password = document.getElementById('loginPassword')?.value.trim();

  if (!email || !password) {
    showFormMsg('formMsg', 'Please enter your email and password.');
    return;
  }

  const btn = document.getElementById('loginBtn');
  if (btn) { btn.classList.add('loading'); btn.disabled = true; }

  try {
    const data = await apiCall('/auth/login', 'POST', { email, password });

    saveUserSession(data.token, data.user);
    showFormMsg('formMsg', 'Login successful! Redirecting…', false);

    setTimeout(() => { window.location.href = '/dashboard'; }, 1200);

  } catch (error) {
    showFormMsg('formMsg', error.message);
    if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
  }
}


let GOOGLE_CLIENT_ID = '';

function waitForGoogleScript(retries = 20) {
  return new Promise((resolve, reject) => {
    (function check(remaining) {
      if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
        return resolve();
      }
      if (remaining <= 0) {
        return reject(new Error('Google Identity Services script did not load'));
      }
      setTimeout(() => check(remaining - 1), 150);
    })(retries);
  });
}

async function initGoogleSignIn() {
  const container = document.getElementById('googleSignInDiv');
  const fallback  = document.getElementById('googleFallbackBtn');

  try {
    const res    = await fetch(API_BASE + '/config');
    const config = await res.json();
    GOOGLE_CLIENT_ID = config.googleClientId || '';

    
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'your_google_client_id') {
      if (fallback) fallback.style.display = 'flex';
      return;
    }

    await waitForGoogleScript();

    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback:  handleGoogleCredential
    });

    if (container) {
   
      const buttonText = container.dataset.text || 'continue_with';
      google.accounts.id.renderButton(container, {
        theme:            'outline',
        size:             'large',
        shape:            'rectangular',
        text:             buttonText,
        logo_alignment:   'left',
        width:            380
      });
    }
  } catch (error) {
    console.warn('Google Sign-In setup skipped:', error.message);
    if (fallback) fallback.style.display = 'flex';
  }
}


async function handleGoogleCredential(response) {
  try {
    const data = await apiCall('/auth/google', 'POST', { token: response.credential });

    saveUserSession(data.token, data.user);
    showFormMsg('formMsg', 'Google sign-in successful! Redirecting…', false);

    setTimeout(() => { window.location.href = '/dashboard'; }, 1200);

  } catch (error) {
    showFormMsg('formMsg', 'Google sign-in failed: ' + error.message);
  }
}


document.addEventListener('DOMContentLoaded', initGoogleSignIn);

function logoutUser() {
  if (!confirm('Are you sure you want to logout?')) return;
  localStorage.removeItem('cn_token');
  localStorage.removeItem('cn_userId');
  localStorage.removeItem('username');
  localStorage.removeItem('cn_email');
  localStorage.removeItem('cn_avatar');
  window.location.href = '/login';
}


async function loadUserProfile() {
  try {
    const data = await apiCall('/user/profile');
    const user = data.user;

   
    const nameEl   = document.getElementById('sidebarName');
    const avatarEl = document.getElementById('sidebarAvatar');
    if (nameEl)   nameEl.textContent   = user.name || 'User';
    if (avatarEl) avatarEl.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';

  
    const greetEl = document.getElementById('greetText');
    if (greetEl) {
      const h = new Date().getHours();
      const g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
      greetEl.textContent = `${g}, ${user.name}! Ready to code today?`;
    }

    
    localStorage.setItem('username', user.name);
  } catch (error) {
    console.error('Profile load error:', error.message);
  }
}


async function loadStats() {
  try {
    const data  = await apiCall('/stats');
    const stats = data.stats;

    const vc = document.getElementById('voiceCount');
    const cc = document.getElementById('codeCount');
    const hc = document.getElementById('historyCount');
    const sc = document.getElementById('streakCount');

    if (vc) vc.textContent = stats.voiceCommands  || 0;
    if (cc) cc.textContent = stats.linesGenerated  || 0;
    if (sc) sc.textContent = stats.streak          || 0;
  } catch (error) {
    console.error('Stats load error:', error.message);
  }
}

async function loadHistory() {
  try {
    const data = await apiCall('/history');
    const list = data.history || [];

    
    const hc = document.getElementById('historyCount');
    if (hc) hc.textContent = list.length;

    
    const ul = document.getElementById('historyList');
    if (!ul) return;

    if (!list.length) {
      ul.innerHTML = '<div class="history-empty"><i class="fa-solid fa-clock-rotate-left"></i><br>No history yet</div>';
      return;
    }

    ul.innerHTML = list.map(e => {
      const time = new Date(e.createdAt).toLocaleTimeString();
      return `<li><span>${e.command}</span><span class="time">${time}</span></li>`;
    }).join('');

  } catch (error) {
    console.error('History load error:', error.message);
  }
}


async function saveCommandToAPI(command, language, generatedCode) {
  try {
    await apiCall('/history', 'POST', { command, language, generatedCode });
  } catch (error) {
    console.error('Save history error:', error.message);
  }
}

async function clearHistoryAPI() {
  try {
    await apiCall('/history', 'DELETE');
    loadHistory();
  } catch (error) {
    console.error('Clear history error:', error.message);
  }
}

async function saveProjectToAPI(title, code, language) {
  try {
    const data = await apiCall('/projects', 'POST', { title, code, language });
    return data.project;
  } catch (error) {
    console.error('Save project error:', error.message);
    throw error;
  }
}


function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  const icon  = btn.querySelector('i');
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type     = isHidden ? 'text' : 'password';
  icon.className = isHidden ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
}


document.addEventListener('keydown', function(e) {
  if (e.key !== 'Enter') return;
  if (document.getElementById('loginBtn'))    loginUser();
  if (document.getElementById('registerBtn')) registerUser();
});