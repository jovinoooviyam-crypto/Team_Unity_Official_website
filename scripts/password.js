
/*
====================================================
 TEAM UNITY — PASSWORD RECOVERY
 SUPABASE AUTHENTICATION
====================================================
*

import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";


// ==================================================
// SUPABASE CONFIGURATION
// ==================================================

const SUPABASE_URL = "https://wtyqoamsuhpxhvminyil.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// ==================================================
// ELEMENTS
// ==================================================

const forgotForm = document.getElementById(
    "forgotPasswordForm"
);

const resetForm = document.getElementById(
    "resetPasswordForm"
);

const formMessage = document.getElementById(
    "formMessage"
);

const resetSuccess = document.getElementById(
    "resetSuccess"
);

const resetError = document.getElementById(
    "resetError"
);

const backToLogin = document.getElementById(
    "backToLogin"
);


// ==================================================
// MESSAGE FUNCTION
// ==================================================

function showMessage(message, type = "error") {

    if (!formMessage) return;

    formMessage.textContent = message;

    formMessage.className = `form-message ${type}`;

}


// ==================================================
// PASSWORD VALIDATION
// ==================================================

function validatePassword(password) {

    const conditions = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[@#$!%&*]/.test(password)
    };

    Object.entries(conditions).forEach(
        ([id, valid]) => {

            const element = document.getElementById(id);

            if (element) {
                element.classList.toggle("valid", valid);
                element.classList.toggle("invalid", !valid);
            }

        }
    );

    return Object.values(conditions).every(Boolean);

}


// ==================================================
// PASSWORD MATCH
// ==================================================

const newPassword = document.getElementById(
    "newPassword"
);

const confirmPassword = document.getElementById(
    "confirmPassword"
);

const passwordMatch = document.getElementById(
    "passwordMatch"
);

function checkPasswordMatch() {

    if (!confirmPassword || !passwordMatch) return false;

    const password = newPassword.value;
    const confirmation = confirmPassword.value;

    if (!confirmation) {

        passwordMatch.textContent = "";
        passwordMatch.className = "password-match";

        return false;
    }

    const matches = password === confirmation;

    passwordMatch.textContent = matches
        ? "✓ Passwords match"
        : "✕ Passwords do not match";

    passwordMatch.className = matches
        ? "password-match valid"
        : "password-match invalid";

    return matches;

}

if (newPassword) {
    newPassword.addEventListener("input", () => {
        validatePassword(newPassword.value);
        checkPasswordMatch();
    });
}

if (confirmPassword) {
    confirmPassword.addEventListener(
        "input",
        checkPasswordMatch
    );
}


// ==================================================
// 01. FORGOT PASSWORD
// ==================================================

if (forgotForm) {

    forgotForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById(
            "email"
        ).value.trim();

        const submitButton = document.getElementById(
            "sendResetLink"
        );

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        showMessage("");

        try {

            const redirectURL = new URL(
                "https://teamunityunofficial.vercel.app/forget_password.html",
                window.location.href
            ).href;

            const { error } =
                await supabase.auth.resetPasswordForEmail(
                    email,
                    {
                        redirectTo: redirectURL
                    }
                );

            if (error) throw error;

            showMessage(
                "If an account exists with this email, a password reset link will be sent. Please check your inbox and spam folder.",
                "success"
            );

            forgotForm.reset();

        } catch (error) {

            showMessage(
                error.message || "Unable to send reset link. Please try again."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Send Reset Link";

        }

    });

}


// ==================================================
// 02. RESET PASSWORD
// ==================================================

if (resetForm) {

    let recoveryVerified = false;

    function showResetError() {

        resetForm.hidden = true;

        if (resetError) {
            resetError.hidden = false;
        }

        if (backToLogin) {
            backToLogin.hidden = true;
        }

    }


    function enableResetForm() {

        recoveryVerified = true;

        resetForm.hidden = false;

        if (resetError) {
            resetError.hidden = true;
        }

    }


    // Listen for Supabase password recovery event.

    supabase.auth.onAuthStateChange(
        (event, session) => {

            if (event === "PASSWORD_RECOVERY" && session) {
                enableResetForm();
            }

        }
    );


    // Check whether a valid recovery session exists.

    const { data, error } =
        await supabase.auth.getSession();

    if (data.session && !error) {

        enableResetForm();

    } else {

        // Allow the URL recovery event to be processed
        // before declaring the link invalid.

        setTimeout(() => {

            if (!recoveryVerified) {
                showResetError();
            }

        }, 1200);

    }


    // Update password.

    resetForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            if (!recoveryVerified) {
                showMessage(
                    "Please open a valid password reset link."
                );
                return;
            }

            const password = newPassword.value;

            const confirmation = confirmPassword.value;

            if (!validatePassword(password)) {

                showMessage(
                    "Please satisfy all password requirements."
                );

                return;
            }

            if (password !== confirmation) {

                showMessage(
                    "Your passwords do not match."
                );

                return;
            }

            const submitButton = document.getElementById(
                "updatePassword"
            );

            submitButton.disabled = true;
            submitButton.textContent = "Updating...";

            try {

                const { error } =
                    await supabase.auth.updateUser({
                        password: password
                    });

                if (error) throw error;

                resetForm.hidden = true;

                resetSuccess.hidden = false;

                if (backToLogin) {
                    backToLogin.hidden = true;
                }

                // End the recovery session after updating.

                await supabase.auth.signOut();

            } catch (error) {

                showMessage(
                    error.message ||
                    "Unable to update password. Please try again."
                );

                submitButton.disabled = false;
                submitButton.textContent = "Update Password";

            }

        }
    );

}
*/