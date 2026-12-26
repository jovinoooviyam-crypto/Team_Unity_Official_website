

/*
====================================================
 TEAM UNITY — PASSWORD RECOVERY
 SUPABASE AUTHENTICATION
====================================================
*/

// ==================================================
// SUPABASE CONFIGURATION
// ==================================================

const SUPABASE_URL = "https://wtyqoamsuhpxhvminyil.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);


// ==================================================
// HTML ELEMENTS
// ==================================================

const el = {
  maidForm: document.getElementById("maidForm"),
  otpForm: document.getElementById("otpForm"),
  passwordForm: document.getElementById("passwordForm"),
  successScreen: document.getElementById("successScreen"),

  maidId: document.getElementById("maidId"),
  otp: document.getElementById("otp"),

  newPassword: document.getElementById("newPassword"),
  confirmPassword: document.getElementById("confirmPassword"),

  sendOtpBtn: document.getElementById("sendOtpBtn"),
  verifyOtpBtn: document.getElementById("verifyOtpBtn"),
  changePasswordBtn: document.getElementById("changePasswordBtn"),
  resendOtpBtn: document.getElementById("resendOtpBtn"),

  backToMaid: document.getElementById("backToMaid"),

  status: document.getElementById("statusMessage"),
  timer: document.getElementById("otpTimer"),

  progress1: document.getElementById("progress1"),
  progress2: document.getElementById("progress2"),
  progress3: document.getElementById("progress3"),

  line1: document.getElementById("line1"),
  line2: document.getElementById("line2")
};


// ==================================================
// RECOVERY STATE
// ==================================================

let currentMaidId = "";
let resetToken = null;

let otpExpiryInterval = null;
let resendInterval = null;

let otpExpiryTime = 0;
let resendAvailableTime = 0;


// ==================================================
// SCREEN MANAGEMENT
// ==================================================

function showStep(step) {

  const screens = [
    el.maidForm,
    el.otpForm,
    el.passwordForm,
    el.successScreen
  ];

  screens.forEach(screen => {
    screen.classList.remove("active");
  });

  if (step === 1) {
    el.maidForm.classList.add("active");
  }

  if (step === 2) {
    el.otpForm.classList.add("active");
  }

  if (step === 3) {
    el.passwordForm.classList.add("active");
  }

  if (step === 4) {
    el.successScreen.classList.add("active");
  }

  updateProgress(step);

  clearStatus();
}


// ==================================================
// PROGRESS INDICATOR
// ==================================================

function updateProgress(step) {

  const steps = [
    el.progress1,
    el.progress2,
    el.progress3
  ];

  steps.forEach((item, index) => {

    item.classList.remove("active", "completed");

    if (index + 1 < step) {
      item.classList.add("completed");
    }

    if (index + 1 === step) {
      item.classList.add("active");
    }
  });

  el.line1.classList.toggle("completed", step > 1);
  el.line2.classList.toggle("completed", step > 2);
}


// ==================================================
// STATUS MESSAGES
// ==================================================

function showStatus(message, type = "error") {

  el.status.textContent = message;

  el.status.className = `status-message show ${type}`;
}

function clearStatus() {

  el.status.textContent = "";
  el.status.className = "status-message";
}


// ==================================================
// BUTTON LOADING
// ==================================================

function setLoading(button, loading, text) {

  button.disabled = loading;

  if (loading) {
    button.dataset.originalText = button.innerHTML;
    button.textContent = "Please wait...";
  } else {
    button.innerHTML = button.dataset.originalText || text;
  }
}


// ==================================================
// TIMER MANAGEMENT
// ==================================================

function stopTimers() {

  clearInterval(otpExpiryInterval);
  clearInterval(resendInterval);

  otpExpiryInterval = null;
  resendInterval = null;
}


function startOtpTimers() {

  stopTimers();

  otpExpiryTime = Date.now() + (5 * 60 * 1000);
  resendAvailableTime = Date.now() + (60 * 1000);

  el.resendOtpBtn.disabled = true;

  otpExpiryInterval = setInterval(() => {

    const remaining = Math.max(
      0,
      Math.ceil((otpExpiryTime - Date.now()) / 1000)
    );

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    el.timer.textContent =
      `OTP expires in ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (remaining <= 0) {

      clearInterval(otpExpiryInterval);

      el.timer.textContent = "OTP expired. Please request a new OTP.";

      el.timer.style.color = "#d93636";
    }

  }, 1000);


  resendInterval = setInterval(() => {

    const remaining = Math.max(
      0,
      Math.ceil((resendAvailableTime - Date.now()) / 1000)
    );

    if (remaining <= 0) {

      el.resendOtpBtn.disabled = false;
      el.resendOtpBtn.textContent = "Resend OTP";

      clearInterval(resendInterval);

    } else {

      el.resendOtpBtn.textContent =
        `Resend OTP (${remaining}s)`;
    }

  }, 1000);
}


// ==================================================
// STEP 1 — MAID ID AND EMAIL CHECK
// ==================================================

el.maidForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  const maidId = el.maidId.value.trim().toUpperCase();

  if (!maidId) {
    showStatus("Please enter your MAID ID.");
    return;
  }

  if (!/^[A-Z0-9-]{3,30}$/.test(maidId)) {
    showStatus("Please enter a valid MAID ID.");
    return;
  }

  currentMaidId = maidId;

  setLoading(el.sendOtpBtn, true);

  try {

    /*
      Edge Function responsibilities:

      1. Find MAID ID in Supabase database.
      2. Retrieve its registered email.
      3. Confirm the email is registered.
      4. Generate a secure 6-digit OTP.
      5. Store only a hashed OTP with expiry.
      6. Send OTP to the registered email.

      No email address or OTP secret is
      returned to the frontend.
    */

    const { data, error } =
      await supabaseClient.functions.invoke(
        "password-recovery-start",
        {
          body: {
            maidId: currentMaidId
          }
        }
      );

    if (error) throw error;

    if (!data || data.success !== true) {
      throw new Error("Unable to process the recovery request.");
    }

    el.otp.value = "";

    showStep(2);
    startOtpTimers();

    showStatus(
      "If the MAID ID and registered email are valid, a verification code has been sent.",
      "success"
    );

  } catch (error) {

    console.error("OTP request error:", error);

    showStatus(
      "Unable to process your request. Please check your details and try again."
    );

  } finally {

    setLoading(
      el.sendOtpBtn,
      false,
      "Send OTP →"
    );
  }

});


// ==================================================
// STEP 2 — OTP VERIFICATION
// ==================================================

el.otpForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  const otp = el.otp.value.trim();

  if (!/^\d{6}$/.test(otp)) {
    showStatus("Please enter a valid 6-digit OTP.");
    return;
  }

  if (Date.now() >= otpExpiryTime) {
    showStatus("OTP has expired. Please request a new OTP.");
    return;
  }

  setLoading(el.verifyOtpBtn, true);

  try {

    /*
      Edge Function responsibilities:

      1. Find the OTP challenge for this MAID ID.
      2. Check the OTP hash.
      3. Check expiry.
      4. Check verification attempt limits.
      5. Mark OTP as used.
      6. Return a short-lived, single-use
         password reset authorization token.
    */

    const { data, error } =
      await supabaseClient.functions.invoke(
        "password-recovery-verify",
        {
          body: {
            maidId: currentMaidId,
            otp: otp
          }
        }
      );

    if (error) throw error;

    if (!data || data.success !== true || !data.resetToken) {
      throw new Error("Invalid or expired OTP.");
    }

    resetToken = data.resetToken;

    stopTimers();

    el.otp.value = "";

    showStep(3);

    showStatus(
      "Email verified successfully. You can now create a new password.",
      "success"
    );

  } catch (error) {

    console.error("OTP verification error:", error);

    showStatus(
      "Invalid or expired OTP. Please check the code and try again."
    );

  } finally {

    setLoading(
      el.verifyOtpBtn,
      false,
      "Verify OTP →"
    );
  }

});


// ==================================================
// RESEND OTP
// ==================================================

el.resendOtpBtn.addEventListener("click", async () => {

  if (el.resendOtpBtn.disabled) return;

  el.resendOtpBtn.disabled = true;

  try {

    /*
      The same Edge Function handles resend.

      The server must enforce the cooldown,
      rate limits and OTP invalidation.
    */

    const { data, error } =
      await supabaseClient.functions.invoke(
        "password-recovery-start",
        {
          body: {
            maidId: currentMaidId,
            resend: true
          }
        }
      );

    if (error) throw error;

    if (!data || data.success !== true) {
      throw new Error("Unable to resend OTP.");
    }

    showStatus(
      "If the account is eligible, a new OTP has been sent.",
      "success"
    );

    el.otp.value = "";

    startOtpTimers();

  } catch (error) {

    console.error("Resend OTP error:", error);

    showStatus(
      "Unable to resend OTP. Please try again later."
    );

    el.resendOtpBtn.disabled = false;
    el.resendOtpBtn.textContent = "Resend OTP";
  }

});


// ==================================================
// CHANGE MAID ID
// ==================================================

el.backToMaid.addEventListener("click", () => {

  stopTimers();

  resetToken = null;
  currentMaidId = "";

  el.otp.value = "";

  el.timer.style.color = "";

  showStep(1);
});


// ==================================================
// STEP 3 — PASSWORD VALIDATION
// ==================================================

el.passwordForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  const password = el.newPassword.value;
  const confirmPassword = el.confirmPassword.value;

  if (!resetToken) {
    showStatus("Your verification session has expired. Please start again.");
    return;
  }

  if (password.length < 8) {
    showStatus("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showStatus("Passwords do not match. Please try again.");
    return;
  }

  setLoading(el.changePasswordBtn, true);

  try {

    /*
      Edge Function responsibilities:

      1. Validate the reset authorization token.
      2. Check token expiry and single-use status.
      3. Identify the verified Supabase Auth user.
      4. Update that user's password using
         Supabase Admin Auth.
      5. Invalidate the reset token.
      6. Return success.

      The service-role key must NEVER be
      placed in this frontend JavaScript.
    */

    const { data, error } =
      await supabaseClient.functions.invoke(
        "password-recovery-complete",
        {
          body: {
            resetToken: resetToken,
            newPassword: password
          }
        }
      );

    if (error) throw error;

    if (!data || data.success !== true) {
      throw new Error("Password update failed.");
    }

    // Clear sensitive values.

    resetToken = null;

    el.newPassword.value = "";
    el.confirmPassword.value = "";

    stopTimers();

    showStep(4);

  } catch (error) {

    console.error("Password update error:", error);

    showStatus(
      "Unable to update your password. Please try again or restart recovery."
    );

  } finally {

    setLoading(
      el.changePasswordBtn,
      false,
      "Change Password →"
    );
  }

});


// ==================================================
// INITIALIZE
// ==================================================

showStep(1);
