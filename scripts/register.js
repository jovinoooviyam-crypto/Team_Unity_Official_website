
/* =========================================================
   00. SUPABASE CONNECTION
========================================================= */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://wtyqoamsuhpxhvminyil.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// IMPORTANT: Replace this with your actual deployed website URL.
// Also add this URL to Supabase > Authentication > URL Configuration > Redirect URLs.
const EMAIL_REDIRECT_URL = "https://codehub2026.vercel.app/projects/Team-Unity-web-V3/login.html";

/* =========================================================
   01. ELEMENT REFERENCES
========================================================= */
const sections = [...document.querySelectorAll(".registration-section")];
const accountSection = document.getElementById("accountSection");
const registrationType = document.getElementById("registrationType");
const username = document.getElementById("username");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const passwordConditionsBox = document.getElementById("passwordConditions");
const passwordMatch = document.getElementById("passwordMatch");
const successSection = document.getElementById("registrationSuccess");
const submitButton = document.getElementById("submitRegistration");

let currentStep = 0;
let passwordTouched = false;

/* =========================================================
   02. CUSTOM REGISTRATION TYPE DROPDOWN
========================================================= */
const registrationTypeDropdown = document.getElementById("registrationTypeDropdown");
const registrationTypeButton = document.getElementById("registrationTypeButton");
const registrationTypeMenu = document.getElementById("registrationTypeMenu");
const registrationTypeLabel = document.getElementById("registrationTypeLabel");
const registrationTypeError = document.getElementById("registrationTypeError");

function closeRegistrationTypeMenu() {
    registrationTypeMenu.hidden = true;
    registrationTypeDropdown.classList.remove("open");
    registrationTypeButton.setAttribute("aria-expanded", "false");
}

registrationTypeButton.addEventListener("click", () => {
    const opening = registrationTypeMenu.hidden;
    registrationTypeMenu.hidden = !opening;
    registrationTypeDropdown.classList.toggle("open", opening);
    registrationTypeButton.setAttribute("aria-expanded", String(opening));
});

registrationTypeMenu.querySelectorAll(".custom-select-option").forEach(option => {
    option.addEventListener("click", () => {
        const value = option.dataset.value;
        const label = option.querySelector("strong").textContent;

        registrationType.value = value;
        registrationTypeLabel.textContent = label;

        registrationTypeButton.classList.add("has-value");
        registrationTypeButton.classList.remove("invalid");
        registrationTypeDropdown.classList.remove("invalid");
        registrationTypeError.textContent = "";

        registrationTypeMenu.querySelectorAll(".custom-select-option").forEach(item => {
            const selected = item === option;
            item.classList.toggle("selected", selected);
            item.setAttribute("aria-selected", String(selected));
        });

        closeRegistrationTypeMenu();
        registrationType.dispatchEvent(new Event("change", { bubbles: true }));
    });
});

document.addEventListener("click", event => {
    if (!registrationTypeDropdown.contains(event.target)) {
        closeRegistrationTypeMenu();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeRegistrationTypeMenu();
    }
});

/* =========================================================
   03. MULTI-STEP NAVIGATION
========================================================= */
function showStep(step) {
    if (step < 0 || step >= sections.length) return;

    sections.forEach((section, index) => {
        section.classList.toggle("active", index === step);
    });

    currentStep = step;
    closeRegistrationTypeMenu();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function nextStep() {
    if (!validateCurrentStep()) return;

    if (currentStep < sections.length - 1) {
        showStep(currentStep + 1);
    }
}

function previousStep() {
    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}

/* =========================================================
   04. NAVIGATION BUTTON EVENTS
========================================================= */
document.getElementById("accountNext").addEventListener("click", nextStep);
document.getElementById("personalNext").addEventListener("click", nextStep);
document.getElementById("artDetailsNext").addEventListener("click", nextStep);
document.getElementById("otherDetailsNext").addEventListener("click", nextStep);

document.querySelectorAll("[data-prev]").forEach(button => {
    button.addEventListener("click", previousStep);
});

/* =========================================================
   05. CONDITIONAL FIELD DETECTION
========================================================= */
const conditionalSelectors = [
    ".profession-conditional",
    ".artist-art-form",
    ".trainer-art-form",
    ".experience-conditional",
    ".organization-conditional",
    ".previous-events-conditional"
];

function isConditionalFieldHidden(field) {
    const parent = field.closest(conditionalSelectors.join(","));
    return parent && getComputedStyle(parent).display === "none";
}

/* =========================================================
   06. FIELD VALIDATION
========================================================= */
function validateFields(section) {
    const fields = section.querySelectorAll("input, select, textarea");

    for (const field of fields) {
        if (field.disabled) continue;
        if (field.type === "hidden") continue;
        if (field.id === "registrationType") continue;
        if (isConditionalFieldHidden(field)) continue;

        if (!field.checkValidity()) {
            field.reportValidity();
            field.focus();
            return false;
        }
    }

    return true;
}

/* =========================================================
   07. CURRENT STEP VALIDATION
========================================================= */
function validateCurrentStep() {
    const section = sections[currentStep];

    if (section === accountSection) {
        return validateAccount();
    }

    return validateFields(section);
}

/* =========================================================
   08. PASSWORD CONDITIONS
========================================================= */
const passwordRules = {
    length: /.{8,}/,
    uppercase: /[A-Z]/,
    lowercase: /[a-z]/,
    number: /[0-9]/,
    special: /[@#$!%&*]/
};

function validatePassword(showConditions = passwordTouched) {
    const value = password.value;

    passwordConditionsBox.hidden = !showConditions;

    let validPassword = true;

    Object.entries(passwordRules).forEach(([id, regex]) => {
        const element = document.getElementById(id);
        const valid = regex.test(value);

        element.classList.toggle("valid", valid);
        element.classList.toggle("invalid", !valid);
        element.style.display = showConditions && !valid ? "block" : "none";

        if (!valid) validPassword = false;
    });

    checkPasswordMatch();

    return validPassword;
}

/* =========================================================
   09. CONFIRM PASSWORD VALIDATION
========================================================= */
function checkPasswordMatch() {
    if (!confirmPassword.value) {
        passwordMatch.textContent = "";
        passwordMatch.className = "password-match";
        confirmPassword.setCustomValidity("");
        return false;
    }

    const matched = password.value === confirmPassword.value;

    passwordMatch.textContent = matched
        ? "Passwords match"
        : "Passwords do not match";

    passwordMatch.classList.toggle("valid", matched);
    passwordMatch.classList.toggle("invalid", !matched);

    confirmPassword.setCustomValidity(
        matched ? "" : "Passwords do not match."
    );

    return matched;
}

password.addEventListener("input", () => {
    passwordTouched = true;
    validatePassword(true);
});

confirmPassword.addEventListener("input", checkPasswordMatch);

/* =========================================================
   10. ACCOUNT VALIDATION
========================================================= */
function validateAccount() {
    if (!registrationType.value) {
        registrationTypeDropdown.classList.add("invalid");
        registrationTypeButton.classList.add("invalid");
        registrationTypeError.textContent = "Please select your registration type.";
        registrationTypeButton.focus();
        return false;
    }

    registrationTypeDropdown.classList.remove("invalid");
    registrationTypeButton.classList.remove("invalid");
    registrationTypeError.textContent = "";

    username.setCustomValidity(
        username.value.trim() ? "" : "Please enter a username."
    );

    if (!validateFields(accountSection)) return false;

    passwordTouched = true;

    if (!validatePassword(true)) {
        password.focus();
        return false;
    }

    if (!checkPasswordMatch()) {
        confirmPassword.reportValidity();
        confirmPassword.focus();
        return false;
    }

    return true;
}

/* =========================================================
   11. ARTIST AND TRAINER CONDITIONAL FIELDS
========================================================= */
const artistFields = document.querySelectorAll(".artist-art-form");
const trainerFields = document.querySelectorAll(".trainer-art-form");

function updateArtFormFields() {
    const selectedType = registrationType.value;

    artistFields.forEach(field => {
        const show = selectedType === "artist";
        field.style.display = show ? "flex" : "none";

        if (!show) {
            field.querySelectorAll("input, textarea").forEach(input => {
                input.value = "";
            });
        }
    });

    trainerFields.forEach(field => {
        const show = selectedType === "trainer";
        field.style.display = show ? "flex" : "none";

        if (!show) {
            field.querySelectorAll("input, textarea").forEach(input => {
                input.value = "";
            });
        }
    });
}

registrationType.addEventListener("change", updateArtFormFields);

/* =========================================================
   12. PROFESSION CONDITIONAL FIELDS
========================================================= */
const profession = document.getElementById("profession");

const professionConditions = {
    Others: ".profession-others",
    School: ".profession-school",
    College: ".profession-college",
    Work: ".profession-work"
};

function updateProfessionFields() {
    Object.values(professionConditions).forEach(selector => {
        const field = document.querySelector(selector);

        field.style.display = "none";

        field.querySelectorAll("input, select, textarea").forEach(input => {
            input.value = "";
        });
    });

    const selectedField = professionConditions[profession.value];

    if (selectedField) {
        document.querySelector(selectedField).style.display = "flex";
    }
}

profession.addEventListener("change", updateProfessionFields);

/* =========================================================
   13. PRIOR EXPERIENCE CONDITIONAL FIELD
========================================================= */
const priorExperience = document.getElementById("priorExperience");
const experienceField = document.querySelector(".experience-conditional");

function updateExperienceFields() {
    const show = priorExperience.value === "Yes";

    experienceField.style.display = show ? "flex" : "none";

    if (!show) {
        document.getElementById("experienceDetails").value = "";
    }
}

priorExperience.addEventListener("change", updateExperienceFields);

/* =========================================================
   14. PREVIOUS ORGANISATION CONDITIONAL FIELD
========================================================= */
const previousOrganization = document.getElementById("previousOrganization");
const organizationField = document.querySelector(".organization-conditional");

function updateOrganizationFields() {
    const show = previousOrganization.value === "Yes";

    organizationField.style.display = show ? "flex" : "none";

    if (!show) {
        document.getElementById("organizationName").value = "";
    }
}

previousOrganization.addEventListener("change", updateOrganizationFields);

/* =========================================================
   15. PREVIOUS EVENTS CONDITIONAL FIELD
========================================================= */
const previousEvents = document.getElementById("previousEvents");
const previousEventsField = document.querySelector(".previous-events-conditional");

function updatePreviousEventsFields() {
    const show = previousEvents.value === "Yes";

    previousEventsField.style.display = show ? "flex" : "none";

    if (!show) {
        document.getElementById("previousEventDetails").value = "";
    }
}

previousEvents.addEventListener("change", updatePreviousEventsFields);

/* =========================================================
   16. WHATSAPP SAME AS CONTACT NUMBER
========================================================= */
const sameWhatsapp = document.getElementById("sameWhatsapp");
const contactNumber = document.getElementById("contactNumber");
const whatsappNumber = document.getElementById("whatsappNumber");

function updateWhatsappNumber() {
    if (sameWhatsapp.checked) {
        whatsappNumber.value = contactNumber.value;
        whatsappNumber.readOnly = true;
    } else {
        whatsappNumber.readOnly = false;
        whatsappNumber.value = "";
    }
}

sameWhatsapp.addEventListener("change", updateWhatsappNumber);

contactNumber.addEventListener("input", () => {
    if (sameWhatsapp.checked) {
        whatsappNumber.value = contactNumber.value;
    }
});

/* =========================================================
   17. DATE OF BIRTH
========================================================= */
const dob = document.getElementById("dob");

const today = new Date();
const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

dob.max = localDate;

/* =========================================================
   18. DECLARATION VALIDATION
========================================================= */
const declaration = document.getElementById("declaration");

function validateDeclaration() {
    if (!declaration.checked) {
        alert("Please accept the declaration before submitting.");
        declaration.focus();
        return false;
    }

    return true;
}

/* =========================================================
   19. COLLECT REGISTRATION DATA
========================================================= */
function getRegistrationData() {
    const selectedArtForms = [
        ...document.querySelectorAll('input[name="art_form[]"]:checked')
    ].map(input => input.value);

    return {
        username: username.value.trim(),
        registration_type: registrationType.value,
        full_name: document.getElementById("fullName").value.trim(),
        date_of_birth: dob.value,
        blood_group: document.getElementById("bloodGroup").value,
        contact_number: contactNumber.value.trim(),
        whatsapp_number: whatsappNumber.value.trim(),
        emergency_number: document.getElementById("emergencyNumber").value.trim(),
        gender: document.getElementById("gender").value,
        address: document.getElementById("address").value.trim(),
        profession: profession.value,
        other_profession: document.getElementById("otherProfession").value.trim(),
        school_name: document.getElementById("schoolName").value.trim(),
        school_year: document.getElementById("schoolYear").value.trim(),
        college_name: document.getElementById("collegeName").value.trim(),
        college_year: document.getElementById("collegeYear").value,
        work_role: document.getElementById("workRole").value.trim(),
        art_form: selectedArtForms,
        interested_art_form: document.getElementById("interestedArtForm").value.trim(),
        known_art_forms: document.getElementById("knownArtForms").value.trim(),
        prior_experience: priorExperience.value,
        experience_details: document.getElementById("experienceDetails").value.trim(),
        specialisation: document.getElementById("specialisation").value.trim(),
        previous_organization: previousOrganization.value,
        organization_name: document.getElementById("organizationName").value.trim(),
        other_skills: document.getElementById("otherSkills").value.trim(),
        portfolio_link: document.getElementById("portfolioLink").value.trim(),
        additional_information: document.getElementById("additionalInformation").value.trim(),
        availability: document.getElementById("availability").value,
        outreach_availability: document.getElementById("outreachAvailability").value,
        previous_events: previousEvents.value,
        previous_event_details: document.getElementById("previousEventDetails").value.trim(),
        declaration: declaration.checked
    };
}

/* =========================================================
   20. FINAL REGISTRATION SUBMISSION
========================================================= */
submitButton.addEventListener("click", async event => {
    event.preventDefault();

    if (submitButton.disabled) return;

    // Validate all five sections before sending anything to Supabase.
    for (let i = 0; i < sections.length; i++) {
        showStep(i);

        const valid = i === 0
            ? validateAccount()
            : validateFields(sections[i]);

        if (!valid) return;
    }

    if (!validateDeclaration()) {
        showStep(4);
        return;
    }

    // Collect all registration details.
    const registrationData = getRegistrationData();

    // Keep the password separate from the registration details.
    const userEmail = email.value.trim().toLowerCase();
    const userPassword = password.value;

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const { data, error } = await supabase.auth.signUp({
            email: userEmail,
            password: userPassword,
            options: {
                data: registrationData,
                emailRedirectTo: EMAIL_REDIRECT_URL
            }
        });

        if (error) {
            throw error;
        }

        if (!data.user) {
            throw new Error("Account creation could not be confirmed. Please try again.");
        }

        // Supabase Auth creates the user.
        // Your database trigger inserts the registration details automatically.
        sections.forEach(section => {
            section.classList.remove("active");
        });

        successSection.classList.add("active");

        const successMessage = successSection.querySelector(".success-message");
        const successSubmessage = successSection.querySelector(".success-submessage");

        successMessage.textContent =
            "Your registration has been submitted. Please check your email to verify your account.";

        successSubmessage.textContent =
            "We have sent an account verification link to " + userEmail +
            ". Please verify your email to complete the account activation process.";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        console.error("TEAM UNITY registration error:", error);

        alert(
            "Registration failed: " +
            (error.message || "An unexpected error occurred. Please try again.")
        );

        submitButton.disabled = false;
        submitButton.textContent = "Submit Registration";
        showStep(4);
    }
});

/* =========================================================
   21. INITIALIZE REGISTRATION
========================================================= */
updateArtFormFields();
updateProfessionFields();
updateExperienceFields();
updateOrganizationFields();
updatePreviousEventsFields();

showStep(0);
