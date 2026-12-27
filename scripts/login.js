
/*
====================================================
 TEAM UNITY — LOGIN SYSTEM
 SUPABASE AUTHENTICATION
 PASSWORD RECOVERY REDIRECT
====================================================
*/

import { createClient } from
'https://esm.sh/@supabase/supabase-js@2';


// ==================================================
// SUPABASE CONFIGURATION
// ==================================================

const SUPABASE_URL =
'https://wtyqoamsuhpxhvminyil.supabase.co';

const SUPABASE_ANON_KEY =
'sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp';


// ==================================================
// AUTH STORAGE
// SUPPORT REMEMBER ME AND SESSION LOGIN
// ==================================================

const authStorage = {

  getItem: async (key) => {
    return localStorage.getItem(key) ??
           sessionStorage.getItem(key);
  },

  setItem: async (key, value) => {

    const remember =
      document.querySelector('#rememberMe')?.checked ?? true;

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


// ==================================================
// INITIALIZE SUPABASE
// ==================================================

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth: {
      storage: authStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);


// ==================================================
// HTML ELEMENTS
// ==================================================

const loginForm =
  document.querySelector('#loginForm');

const emailInput =
  document.querySelector('#loginEmail');

const passwordInput =
  document.querySelector('#loginPassword');

const message =
  document.querySelector('#formMessage');

const submitButton =
  loginForm?.querySelector('[type="submit"]');

const originalButtonHTML =
  submitButton?.innerHTML ??
  'Login to Account <span>→</span>';


// ==================================================
// DISPLAY MESSAGE
// ==================================================

function showMessage(text, type = 'error') {

  if (!message) return;

  message.textContent = text;

  message.className =
    `form-message ${type}`;

}


// ==================================================
// PASSWORD VISIBILITY TOGGLE
// ==================================================

document
  .querySelectorAll('.password-toggle[data-target]')
  .forEach(toggle => {

    toggle.addEventListener('click', () => {

      const input =
        document.getElementById(toggle.dataset.target);

      if (!input) return;

      const reveal =
        input.type === 'password';

      input.type =
        reveal ? 'text' : 'password';

      toggle.textContent =
        reveal ? 'Hide' : 'Show';

      toggle.setAttribute(
        'aria-label',
        reveal ? 'Hide password' : 'Show password'
      );

    });

  });


// ==================================================
// LOGIN FORM
// ==================================================

loginForm?.addEventListener('submit', async event => {

  event.preventDefault();

  const email =
    emailInput?.value.trim();

  const password =
    passwordInput?.value ?? '';

  if (!email || !password) {

    return showMessage(
      'Enter your email address and password.'
    );

  }

  if (submitButton) {

    submitButton.disabled = true;

    submitButton.textContent =
      'Signing in…';

  }

  showMessage('');

  try {

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    if (!data.session) {

      throw new Error(
        'A session could not be created. Please verify your email address and try again.'
      );

    }

    // Redirect to dashboard after successful login.
    window.location.replace(
      new URL('dashboard.html', window.location.href).href
    );

  } catch (error) {

    showMessage(
      error.message ||
      'Unable to sign in. Check your details and try again.'
    );

    if (submitButton) {

      submitButton.disabled = false;

      submitButton.innerHTML =
        originalButtonHTML;

    }

  }

});


// ==================================================
// FORGOT PASSWORD
// REDIRECT TO CUSTOM EMAIL VERIFICATION PAGE
// ==================================================

const forgotLink =
  document.querySelector('#forgotPassword');

forgotLink?.addEventListener('click', event => {

  event.preventDefault();

  window.location.href =
    new URL(
      'email-verification.html',
      window.location.href
    ).href;

});


// ==================================================
// EXISTING SESSION CHECK
// REDIRECT ALREADY LOGGED-IN USERS
// ==================================================

const {
  data: { session },
  error: sessionError
} = await supabase.auth.getSession();

if (sessionError) {

  console.error(
    'Session check failed:',
    sessionError.message
  );

}

if (session) {

  window.location.replace(
    new URL('dashboard.html', window.location.href).href
  );

}
