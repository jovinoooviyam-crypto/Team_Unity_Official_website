import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://wtyqoamsuhpxhvminyil.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp';

// Support both Remember me (localStorage) and session-only login (sessionStorage).
const authStorage = {
  getItem: async (key) => localStorage.getItem(key) ?? sessionStorage.getItem(key),
  setItem: async (key, value) => {
    const remember = document.querySelector('#rememberMe')?.checked ?? true;
    if (remember) {
      localStorage.setItem(key, value);
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, value);
      localStorage.removeItem(key);
    }
  },
  removeItem: async (key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
};

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const loginForm = document.querySelector('#loginForm');
const emailInput = document.querySelector('#loginEmail');
const passwordInput = document.querySelector('#loginPassword');
const message = document.querySelector('#formMessage');
const submitButton = loginForm?.querySelector('[type="submit"]');
const originalButtonHTML = submitButton?.innerHTML ?? 'Login to Account <span>→</span>';

function showMessage(text, type = 'error') {
  if (!message) return;
  message.textContent = text;
  message.className = `form-message ${type}`;
}

// Show/hide password controls already present in the supplied login HTML.
document.querySelectorAll('.password-toggle[data-target]').forEach(toggle => {
  toggle.addEventListener('click', () => {
    const input = document.getElementById(toggle.dataset.target);
    if (!input) return;
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    toggle.textContent = reveal ? 'Hide' : 'Show';
    toggle.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
  });
});

loginForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const email = emailInput?.value.trim();
  const password = passwordInput?.value ?? '';
  if (!email || !password) return showMessage('Enter your email address and password.');

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Signing in…';
  }
  showMessage('');

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.session) throw new Error('A session could not be created. Please verify your email address and try again.');
    window.location.replace(new URL('dashboard.html', window.location.href).href);
  } catch (error) {
    showMessage(error.message || 'Unable to sign in. Check your details and try again.');
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonHTML;
    }
  }
});

const forgotLink = document.querySelector('#forgotPassword');
forgotLink?.addEventListener('click', async event => {
  event.preventDefault();
  const email = emailInput?.value.trim();
  if (!email) return showMessage('Enter your registered email address first.');

  try {
    const redirectTo = new URL('login.html', window.location.href).href;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
    showMessage('If this email belongs to an account, password reset instructions have been sent.', 'success');
  } catch (error) {
    showMessage(error.message || 'Could not request a password reset. Please try again.');
  }
});

// Handle a Supabase password-recovery link returning to this page.
const recoveryParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
if (recoveryParams.get('type') === 'recovery') {
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    const newPassword = window.prompt('Enter your new password (at least 8 characters):');
    if (newPassword) {
      if (newPassword.length < 8) {
        showMessage('Password must contain at least 8 characters. Request another reset link to try again.');
      } else {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) showMessage(error.message);
        else showMessage('Password updated successfully. You can now log in.', 'success');
      }
    }
    history.replaceState(null, '', window.location.pathname + window.location.search);
    await supabase.auth.signOut();
  }
}

// If a valid session already exists, skip the login screen.
const { data: { session } } = await supabase.auth.getSession();
if (session && recoveryParams.get('type') !== 'recovery') {
  window.location.replace(new URL('dashboard.html', window.location.href).href);
}
