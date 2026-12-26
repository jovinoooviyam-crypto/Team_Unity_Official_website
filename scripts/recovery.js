/*
=========================================================
 TEAM UNITY — PASSWORD RECOVERY
 Email Verification → OTP Verification → Reset Password
 Supabase Edge Functions
=========================================================
*/

import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";


// ========================================================
// SUPABASE CONFIGURATION
// ========================================================

// Replace these with your actual Supabase project details.

const SUPABASE_URL = "https://wtyqoamsuhpxhvminyil.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);


// ========================================================
// CONFIGURATION
// ========================================================

const PAGES = {
  email: "email-verification.html",
  otp: "otp-verification.html",
  reset: "reset-password.html",
  home: "index.html"
};

const STORAGE = {
  email: "tu_recovery_email",
  resetToken: "tu_recovery_reset_token"
};


// ========================================================
// SHARED HELPERS
// ========================================================

const $ = (id) => document.getElementById(id);


function showMessage(message, type = "") {

  const messageElement = $("formMessage");

  if (!messageElement) return;

  messageElement.textContent = message;

  messageElement.className = "form-message";

  if (type) {
    messageElement.classList.add(type);
  }
}


function setLoading(button, loading, loadingText = "Please wait...") {

  if (!button) return;

  if (loading) {

    button.dataset.originalText = button.innerHTML;

    button.innerHTML = loadingText;

    button.disabled = true;

  } else {

    button.innerHTML =
      button.dataset.originalText || button.innerHTML;

    button.disabled = false;

  }
}


function getStoredEmail() {

  return sessionStorage.getItem(STORAGE.email) || "";

}


function getStoredResetToken() {

  return sessionStorage.getItem(STORAGE.resetToken) || "";

}


function clearRecoveryData() {

  sessionStorage.removeItem(STORAGE.email);

  sessionStorage.removeItem(STORAGE.resetToken);

}


function redirectTo(page) {

  window.location.href = page;

}


function normalizeEmail(email) {

  return email.trim().toLowerCase();

}


// ========================================================
// PAGE 1 — EMAIL VERIFICATION
// ========================================================

async function initEmailPage() {

  const form = $("emailForm");

  if (!form) return;

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showMessage("");

    const emailInput = $("email");

    const button = $("sendOtpBtn");

    const email = normalizeEmail(emailInput.value);

    if (!emailInput.checkValidity()) {

      showMessage("Please enter a valid email address.", "error");

      emailInput.focus();

      return;

    }

    setLoading(button, true, "Sending code...");

    try {

      // Start the recovery process through the server.

      const { data, error } = await supabase.functions.invoke(
        "password-recovery-start",
        {
          body: {
            email: email
          }
        }
      );

      if (error) throw error;

      if (data?.success === false) {

        throw new Error(
          data.message || "Unable to process your request."
        );

      }

      // Store email temporarily for the next page.

      sessionStorage.setItem(STORAGE.email, email);

      sessionStorage.removeItem(STORAGE.resetToken);

      showMessage(
        "If this email is registered, a verification code will be sent.",
        "success"
      );

      // Move to OTP page.

      setTimeout(() => {

        redirectTo(PAGES.otp);

      }, 1200);

     if (error) throw error;

if (data?.success === false) {
  throw new Error(data.message || "Unable to process your request.");
}

sessionStorage.setItem(STORAGE.email, email);
sessionStorage.removeItem(STORAGE.resetToken);

showMessage(
  "If this email is registered, a verification code will be sent.",
  "success"
);

setTimeout(() => {
  window.location.href = "otp-verification.html";
}, 1200);

    } catch (error) {

      console.error("Email verification error:", error);

      showMessage(
        error.message || "Something went wrong. Please try again.",
        "error"
      );

    } finally {

      setLoading(button, false);

    }

  });

}


// ========================================================
// PAGE 2 — OTP VERIFICATION
// ========================================================

async function initOtpPage() {

  const form = $("otpForm");

  if (!form) return;

  const email = getStoredEmail();

  const emailDisplay = $("emailDisplay");

  const otpInput = $("otp");

  const verifyButton = $("verifyOtpBtn");

  const resendButton = $("resendBtn");


  // The user must first complete email verification.

  if (!email) {

    redirectTo(PAGES.email);

    return;

  }


  if (emailDisplay) {

    emailDisplay.textContent = email;

  }


  // Accept only numeric OTP characters.

  otpInput.addEventListener("input", () => {

    otpInput.value = otpInput.value
      .replace(/\D/g, "")
      .slice(0, 6);

  });


  // ------------------------------------------------------
  // VERIFY OTP
  // ------------------------------------------------------

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showMessage("");

    const otp = otpInput.value.trim();

    if (!/^\d{6}$/.test(otp)) {

      showMessage(
        "Please enter the complete six-digit code.",
        "error"
      );

      otpInput.focus();

      return;

    }

    setLoading(verifyButton, true, "Verifying...");

    try {

      const { data, error } = await supabase.functions.invoke(
        "password-recovery-verify",
        {
          body: {
            email: email,
            otp: otp
          }
        }
      );

      if (error) throw error;

      if (!data?.success || !data?.resetToken) {

        throw new Error(
          data?.message || "Invalid or expired verification code."
        );

      }

      // Store the temporary reset token.

      sessionStorage.setItem(
        STORAGE.resetToken,
        data.resetToken
      );

      showMessage(
        "Email verified successfully!",
        "success"
      );

      setTimeout(() => {

        redirectTo(PAGES.reset);

      }, 900);

    } catch (error) {

      console.error("OTP verification error:", error);

      showMessage(
        error.message || "Verification failed. Please try again.",
        "error"
      );

    } finally {

      setLoading(verifyButton, false);

    }

  });


  // ------------------------------------------------------
  // RESEND OTP
  // ------------------------------------------------------

  resendButton.addEventListener("click", async () => {

    showMessage("");

    setLoading(resendButton, true, "Sending...");

    try {

      const { data, error } = await supabase.functions.invoke(
        "password-recovery-start",
        {
          body: {
            email: email,
            resend: true
          }
        }
      );

      if (error) throw error;

      if (data?.success === false) {

        throw new Error(
          data.message || "Unable to resend the code."
        );

      }

      showMessage(
        "If this email is registered, a new code will be sent.",
        "success"
      );

      otpInput.value = "";

    } catch (error) {

      console.error("Resend OTP error:", error);

      showMessage(
        error.message || "Unable to resend the code.",
        "error"
      );

    } finally {

      setLoading(resendButton, false);

    }

  });

}


// ========================================================
// PAGE 3 — RESET PASSWORD
// ========================================================

async function initResetPage() {

  const form = $("resetForm");

  if (!form) return;

  const resetToken = getStoredResetToken();

  const email = getStoredEmail();

  const passwordInput = $("newPassword");

  const confirmInput = $("confirmPassword");

  const resetButton = $("resetPasswordBtn");


  // The user must have a verified reset token.

  if (!resetToken || !email) {

    redirectTo(PAGES.email);

    return;

  }


  // ------------------------------------------------------
  // SHOW / HIDE PASSWORD
  // ------------------------------------------------------

  document.querySelectorAll(".toggle-password").forEach((button) => {

    button.addEventListener("click", () => {

      const target = $(button.dataset.target);

      if (!target) return;

      const isPassword = target.type === "password";

      target.type = isPassword ? "text" : "password";

      button.textContent = isPassword ? "Hide" : "Show";

      button.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
      );

    });

  });


  // ------------------------------------------------------
  // PASSWORD STRENGTH
  // ------------------------------------------------------

  passwordInput.addEventListener("input", () => {

    const password = passwordInput.value;

    const strengthBar = $("strengthBar");

    const strengthText = $("strengthText");

    let score = 0;

    if (password.length >= 8) score++;

    if (/[A-Z]/.test(password)) score++;

    if (/[a-z]/.test(password)) score++;

    if (/[0-9]/.test(password)) score++;

    if (/[^A-Za-z0-9]/.test(password)) score++;


    const widths = [
      "0%",
      "20%",
      "40%",
      "60%",
      "80%",
      "100%"
    ];

    const labels = [
      "Use at least 8 characters.",
      "Very weak password.",
      "Weak password.",
      "Fair password.",
      "Good password.",
      "Strong password."
    ];

    strengthBar.style.width = widths[score];

    strengthText.textContent = labels[score];

    if (score <= 2) {

      strengthBar.style.background = "#b5502f";

    } else if (score <= 3) {

      strengthBar.style.background = "var(--yellow-600)";

    } else {

      strengthBar.style.background = "var(--blue)";

    }

  });


  // ------------------------------------------------------
  // SUBMIT NEW PASSWORD
  // ------------------------------------------------------

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showMessage("");

    const newPassword = passwordInput.value;

    const confirmPassword = confirmInput.value;


    // Minimum length.

    if (newPassword.length < 8) {

      showMessage(
        "Your password must contain at least 8 characters.",
        "error"
      );

      passwordInput.focus();

      return;

    }


    // Password match.

    if (newPassword !== confirmPassword) {

      showMessage(
        "Your passwords do not match.",
        "error"
      );

      confirmInput.focus();

      return;

    }


    // Basic strength requirement.

    const hasUppercase = /[A-Z]/.test(newPassword);

    const hasLowercase = /[a-z]/.test(newPassword);

    const hasNumber = /[0-9]/.test(newPassword);


    if (!hasUppercase || !hasLowercase || !hasNumber) {

      showMessage(
        "Use uppercase, lowercase and numeric characters.",
        "error"
      );

      return;

    }


    setLoading(resetButton, true, "Updating password...");


    try {

      const { data, error } = await supabase.functions.invoke(
        "password-recovery-complete",
        {
          body: {
            resetToken: resetToken,
            newPassword: newPassword
          }
        }
      );

      if (error) throw error;

      if (!data?.success) {

        throw new Error(
          data?.message || "Unable to reset your password."
        );

      }


      // Clear temporary recovery information.

      clearRecoveryData();


      showMessage(
        "Your password has been reset successfully!",
        "success"
      );


      // Redirect after success.

      setTimeout(() => {

        redirectTo(PAGES.home);

      }, 1800);


    } catch (error) {

      console.error("Password reset error:", error);

      showMessage(
        error.message || "Password reset failed. Please try again.",
        "error"
      );

    } finally {

      setLoading(resetButton, false);

    }

  });

}


// ========================================================
// INITIALIZE CORRECT PAGE
// ========================================================

const currentPage = document.body.dataset.page;

switch (currentPage) {

  case "email":

    initEmailPage();

    break;


  case "otp":

    initOtpPage();

    break;


  case "reset":

    initResetPage();

    break;


  default:

    console.warn("Unknown recovery page.");

}
