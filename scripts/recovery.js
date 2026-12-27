
/*
=========================================================
 TEAM UNITY — PASSWORD RECOVERY
 GOOGLE APPS SCRIPT BACKEND
 Email → OTP → Reset Password
=========================================================
*/


// =======================================================
// CONFIGURATION
// =======================================================

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzBS9gDbe9Ve7Cpq1f2XM4fGPXHYi6aQ7QWaOowojWXxe4ATePAxy2_bPGTFQqjrS1_/exec";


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


// =======================================================
// HTML HELPERS
// =======================================================

const $ = (id) => document.getElementById(id);


function showMessage(message, type = "") {

  const element = $("formMessage");

  if (!element) return;

  element.textContent = message;

  element.className = "form-message";

  if (type) {

    element.classList.add(type);

  }

}


function setLoading(
  button,
  loading,
  text = "Please wait..."
) {

  if (!button) return;

  if (loading) {

    button.dataset.originalText = button.innerHTML;

    button.innerHTML = text;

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


// =======================================================
// GENERATE REQUEST ID
// =======================================================

function generateRequestId() {

  if (
    window.crypto &&
    typeof window.crypto.randomUUID === "function"
  ) {

    return window.crypto.randomUUID();

  }

  return (
    Date.now() +
    "_" +
    Math.random().toString(36).slice(2)
  );

}


// =======================================================
// GOOGLE APPS SCRIPT COMMUNICATION
// HIDDEN IFRAME + POST MESSAGE
// =======================================================

function callRecovery(action, payload = {}) {

  return new Promise((resolve, reject) => {

    const iframe = document.createElement("iframe");

    const requestId = generateRequestId();

    const frameName = "tu_recovery_" + requestId;


    iframe.name = frameName;

    iframe.style.display = "none";

    iframe.setAttribute("aria-hidden", "true");

    document.body.appendChild(iframe);


    const form = document.createElement("form");

    form.method = "POST";

    form.action = GOOGLE_SCRIPT_URL;

    form.target = frameName;

    form.style.display = "none";


    const input = document.createElement("input");

    input.type = "hidden";

    input.name = "payload";


    input.value = JSON.stringify({

      action: action,

      requestId: requestId,

      ...payload

    });


    form.appendChild(input);

    document.body.appendChild(form);


    let completed = false;

    let timeout;


    // ---------------------------------------------------
    // CLEANUP
    // ---------------------------------------------------

    function cleanup() {

      window.removeEventListener(
        "message",
        messageHandler
      );

      if (timeout) {

        clearTimeout(timeout);

      }

      form.remove();

      iframe.remove();

    }


    // ---------------------------------------------------
    // FINISH REQUEST
    // ---------------------------------------------------

    function finish(callback, value) {

      if (completed) return;

      completed = true;

      cleanup();

      callback(value);

    }


    // ---------------------------------------------------
    // RECEIVE SERVER RESPONSE
    // ---------------------------------------------------

    function messageHandler(event) {

      const response = event.data;


      if (
        !response ||
        response.type !== "TEAM_UNITY_RECOVERY_RESPONSE"
      ) {

        return;

      }


      // Match response to this exact request.
      if (response.requestId !== requestId) {

        return;

      }


      const result = response.payload;


      if (
        !result ||
        typeof result.success !== "boolean"
      ) {

        finish(
          reject,
          new Error(
            "Invalid response from recovery server."
          )
        );

        return;

      }


      finish(resolve, result);

    }


    window.addEventListener(
      "message",
      messageHandler
    );


    // ---------------------------------------------------
    // TIMEOUT
    // ---------------------------------------------------

    timeout = setTimeout(() => {

      finish(

        reject,

        new Error(
          "The recovery server did not respond. Please try again."
        )

      );

    }, 60000);


    // ---------------------------------------------------
    // SUBMIT REQUEST
    // ---------------------------------------------------

    try {

      form.submit();

    } catch (error) {

      finish(reject, error);

    }

  });

}


// =======================================================
// PAGE 1 — EMAIL VERIFICATION
// =======================================================

function initEmailPage() {

  const form = $("emailForm");

  if (!form) return;


  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showMessage("");


    const emailInput = $("email");

    const button = $("sendOtpBtn");

    const email = normalizeEmail(emailInput.value);


    // Validate email.
    if (!emailInput.checkValidity()) {

      showMessage(
        "Please enter a valid email address.",
        "error"
      );

      emailInput.focus();

      return;

    }


    setLoading(
      button,
      true,
      "Sending code..."
    );


    try {

      const data = await callRecovery(
        "send_otp",
        {
          email: email
        }
      );


      if (!data.success) {

        throw new Error(
          data.message ||
          "Unable to send verification code."
        );

      }


      // Save email for OTP page.
      sessionStorage.setItem(
        STORAGE.email,
        email
      );


      sessionStorage.removeItem(
        STORAGE.resetToken
      );


      showMessage(
        "If this email is registered, a verification code will be sent.",
        "success"
      );


      // Redirect to OTP page.
      setTimeout(() => {

        redirectTo(PAGES.otp);

      }, 1000);


    } catch (error) {

      console.error(
        "Email verification error:",
        error
      );

      showMessage(
        error.message ||
        "Something went wrong. Please try again.",
        "error"
      );

    } finally {

      setLoading(button, false);

    }

  });

}


// =======================================================
// PAGE 2 — OTP VERIFICATION
// =======================================================

function initOtpPage() {

  const form = $("otpForm");

  if (!form) return;


  const email = getStoredEmail();

  const emailDisplay = $("emailDisplay");

  const otpInput = $("otp");

  const verifyButton = $("verifyOtpBtn");

  const resendButton = $("resendBtn");


  // Check stored email.
  if (!email) {

    redirectTo(PAGES.email);

    return;

  }


  if (emailDisplay) {

    emailDisplay.textContent = email;

  }


  if (!otpInput) return;


  // -----------------------------------------------------
  // OTP INPUT VALIDATION
  // -----------------------------------------------------

  otpInput.addEventListener("input", () => {

    otpInput.value = otpInput.value
      .replace(/\D/g, "")
      .slice(0, 6);

  });


  // -----------------------------------------------------
  // VERIFY OTP
  // -----------------------------------------------------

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


    setLoading(
      verifyButton,
      true,
      "Verifying..."
    );


    try {

      const data = await callRecovery(
        "verify_otp",
        {
          email: email,
          otp: otp
        }
      );


      if (
        !data.success ||
        !data.resetToken
      ) {

        throw new Error(
          data.message ||
          "Invalid or expired verification code."
        );

      }


      // Save reset token.
      sessionStorage.setItem(
        STORAGE.resetToken,
        data.resetToken
      );


      showMessage(
        "Email verified successfully!",
        "success"
      );


      // Redirect to reset password page.
      setTimeout(() => {

        redirectTo(PAGES.reset);

      }, 900);


    } catch (error) {

      console.error(
        "OTP verification error:",
        error
      );

      showMessage(
        error.message ||
        "Verification failed. Please try again.",
        "error"
      );

    } finally {

      setLoading(
        verifyButton,
        false
      );

    }

  });


  // -----------------------------------------------------
  // RESEND OTP
  // -----------------------------------------------------

  if (resendButton) {

    resendButton.addEventListener(
      "click",
      async () => {

        showMessage("");


        setLoading(
          resendButton,
          true,
          "Sending..."
        );


        try {

          const data = await callRecovery(
            "send_otp",
            {
              email: email
            }
          );


          if (!data.success) {

            throw new Error(
              data.message ||
              "Unable to resend the code."
            );

          }


          showMessage(
            "If this email is registered, a new code will be sent.",
            "success"
          );


          otpInput.value = "";


        } catch (error) {

          console.error(
            "Resend OTP error:",
            error
          );

          showMessage(
            error.message ||
            "Unable to resend the code.",
            "error"
          );

        } finally {

          setLoading(
            resendButton,
            false
          );

        }

      }
    );

  }

}


// =======================================================
// PAGE 3 — RESET PASSWORD
// =======================================================

function initResetPage() {

  const form = $("resetForm");

  if (!form) return;


  const resetToken = getStoredResetToken();

  const email = getStoredEmail();

  const passwordInput = $("newPassword");

  const confirmInput = $("confirmPassword");

  const resetButton = $("resetPasswordBtn");


  // Check reset session.
  if (!resetToken || !email) {

    redirectTo(PAGES.email);

    return;

  }


  if (!passwordInput || !confirmInput) return;


  // -----------------------------------------------------
  // PASSWORD VISIBILITY
  // -----------------------------------------------------

  document.querySelectorAll(".toggle-password")
    .forEach(button => {

      button.addEventListener("click", () => {

        const target = $(button.dataset.target);

        if (!target) return;


        const isPassword =
          target.type === "password";


        target.type = isPassword
          ? "text"
          : "password";


        button.textContent = isPassword
          ? "Hide"
          : "Show";


        button.setAttribute(
          "aria-label",
          isPassword
            ? "Hide password"
            : "Show password"
        );

      });

    });


  // -----------------------------------------------------
  // PASSWORD STRENGTH
  // -----------------------------------------------------

  passwordInput.addEventListener("input", () => {

    const password = passwordInput.value;

    const strengthBar = $("strengthBar");

    const strengthText = $("strengthText");


    if (!strengthBar || !strengthText) return;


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

      strengthBar.style.background =
        "var(--yellow-600)";

    } else {

      strengthBar.style.background =
        "var(--blue)";

    }

  });


  // -----------------------------------------------------
  // SUBMIT NEW PASSWORD
  // -----------------------------------------------------

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showMessage("");


    const newPassword = passwordInput.value;

    const confirmPassword = confirmInput.value;


    if (newPassword.length < 8) {

      showMessage(
        "Your password must contain at least 8 characters.",
        "error"
      );

      passwordInput.focus();

      return;

    }


    if (newPassword !== confirmPassword) {

      showMessage(
        "Your passwords do not match.",
        "error"
      );

      confirmInput.focus();

      return;

    }


    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {

      showMessage(
        "Use uppercase, lowercase and numeric characters.",
        "error"
      );

      return;

    }


    setLoading(
      resetButton,
      true,
      "Updating password..."
    );


    try {

      const data = await callRecovery(
        "reset_password",
        {
          resetToken: resetToken,
          newPassword: newPassword
        }
      );


      if (!data.success) {

        throw new Error(
          data.message ||
          "Unable to reset your password."
        );

      }


      // Clear recovery session.
      clearRecoveryData();


      showMessage(
        "Your password has been reset successfully!",
        "success"
      );


      // Return to home page.
      setTimeout(() => {

        redirectTo(PAGES.home);

      }, 1800);


    } catch (error) {

      console.error(
        "Password reset error:",
        error
      );

      showMessage(
        error.message ||
        "Password reset failed. Please try again.",
        "error"
      );

    } finally {

      setLoading(
        resetButton,
        false
      );

    }

  });

}


// =======================================================
// INITIALIZE CURRENT PAGE
// =======================================================

switch (document.body.dataset.page) {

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

    console.warn(
      "Unknown password recovery page."
    );

}
