import { fetchCatalog } from '../catalog.js';
import { el, initShell, showToast } from '../ui-shell.js';

export const DEMO_USER_KEY = 'demoUser';

export function loadDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.signedIn !== true || typeof parsed.email !== 'string') {
      return null;
    }
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : 'Demo User',
      email: parsed.email.trim(),
      signedIn: true,
      mode: parsed.mode === 'signup' ? 'signup' : 'login',
      signedInAt: typeof parsed.signedInAt === 'string' ? parsed.signedInAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function saveDemoSession({ name, email, mode }) {
  // Store only session metadata — never persist any password
  const sessionRecord = {
    name,
    email,
    signedIn: true,
    mode,
    signedInAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(sessionRecord));
    return { ok: true, user: sessionRecord };
  } catch {
    return { ok: false, message: 'Unable to save demo session in browser storage.' };
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function deriveNameFromEmail(email) {
  const localPart = email.split('@')[0] || 'Demo User';
  const cleaned = localPart.replace(/[._-]+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, 40) : 'Demo User';
}

function showAuthError(message) {
  const errorBox = document.getElementById('auth-error-box');
  if (!errorBox) return;
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearAuthError() {
  const errorBox = document.getElementById('auth-error-box');
  if (!errorBox) return;
  errorBox.textContent = '';
  errorBox.hidden = true;
}

function renderActiveSessionBanner() {
  const banner = document.getElementById('auth-session-banner');
  if (!banner) return;
  const user = loadDemoUser();
  if (!user) {
    banner.hidden = true;
    return;
  }

  banner.replaceChildren(
    el('span', { textContent: `Active demo session: ${user.email}` }),
    el('a', { href: './account.html', textContent: 'Go to Account' })
  );
  banner.hidden = false;
}

function wireLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAuthError();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!isValidEmail(email)) {
      showAuthError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      showAuthError('Password must be at least 6 characters.');
      return;
    }

    const res = saveDemoSession({
      name: deriveNameFromEmail(email),
      email,
      mode: 'login',
    });

    if (!res.ok) {
      showAuthError(res.message);
      return;
    }

    passwordInput.value = '';
    showToast('Signed in to demo session.', 'success');
    window.location.href = './account.html';
  });
}

function wireSignupForm() {
  const form = document.getElementById('signup-form');
  if (!form) return;

  const nameInput = document.getElementById('signup-name');
  const emailInput = document.getElementById('signup-email');
  const passwordInput = document.getElementById('signup-password');
  const confirmInput = document.getElementById('signup-confirm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAuthError();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    if (name.length < 2 || name.length > 60) {
      showAuthError('Full name must be between 2 and 60 characters.');
      return;
    }

    if (!isValidEmail(email)) {
      showAuthError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      showAuthError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirm) {
      showAuthError('Passwords do not match.');
      return;
    }

    const res = saveDemoSession({
      name,
      email,
      mode: 'signup',
    });

    if (!res.ok) {
      showAuthError(res.message);
      return;
    }

    passwordInput.value = '';
    confirmInput.value = '';
    showToast('Demo account created locally.', 'success');
    window.location.href = './account.html';
  });
}

async function bootAuthPage() {
  fetchCatalog().then(initShell).catch(() => initShell([]));
  renderActiveSessionBanner();

  const pageType = document.body.dataset.authPage;
  if (pageType === 'login') {
    wireLoginForm();
  } else if (pageType === 'signup') {
    wireSignupForm();
  }
}

bootAuthPage();
