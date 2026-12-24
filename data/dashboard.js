
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://wtyqoamsuhpxhvminyil.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp';

// ==========================================
// SUPABASE CLIENT
// ==========================================

const authStorage = {
    getItem: async key =>
        localStorage.getItem(key) ?? sessionStorage.getItem(key),

    setItem: async (key, value) => {
        if (
            sessionStorage.getItem(key) !== null &&
            localStorage.getItem(key) === null
        ) {
            sessionStorage.setItem(key, value);
        } else {
            localStorage.setItem(key, value);
        }
    },

    removeItem: async key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
    }
};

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

const $ = selector => document.querySelector(selector);


// ==========================================
// PROFILE FIELDS
// ==========================================

const profileFields = [
    ['Full name', 'full_name'],
    ['Username', 'username'],
    ['Email', 'email'],
    ['Date of birth', 'date_of_birth'],
    ['Blood group', 'blood_group'],
    ['Gender', 'gender'],
    ['Contact number', 'contact_number'],
    ['WhatsApp number', 'whatsapp_number'],
    ['Emergency number', 'emergency_number'],
    ['Address', 'address'],
    ['Profession', 'profession'],
    ['Other profession', 'other_profession'],
    ['School', 'school_name'],
    ['School year', 'school_year'],
    ['College', 'college_name'],
    ['College year', 'college_year'],
    ['Work role', 'work_role'],
    ['Art forms', 'art_form'],
    ['Interested art form', 'interested_art_form'],
    ['Known art forms', 'known_art_forms'],
    ['Prior experience', 'prior_experience'],
    ['Experience details', 'experience_details'],
    ['Specialisation', 'specialisation'],
    ['Previously part of an organisation', 'previous_organization'],
    ['Organisation name', 'organization_name'],
    ['Other skills', 'other_skills'],
    ['Portfolio', 'portfolio_link'],
    ['Additional information', 'additional_information'],
    ['Availability', 'availability'],
    ['Outreach availability', 'outreach_availability'],
    ['Previous events', 'previous_events'],
    ['Previous event details', 'previous_event_details']
];

const editableFields = [
    'full_name',
    'date_of_birth',
    'blood_group',
    'gender',
    'contact_number',
    'whatsapp_number',
    'emergency_number',
    'address',
    'profession',
    'other_profession',
    'school_name',
    'school_year',
    'college_name',
    'college_year',
    'work_role',
    'interested_art_form',
    'known_art_forms',
    'other_skills',
    'portfolio_link',
    'additional_information'
];

let currentUser;
let currentProfile;


// ==========================================
// GENERAL HELPERS
// ==========================================

function showMessage(element, message, type = '') {
    if (!element) return;

    element.textContent = message;
    element.className = `inline-message ${type}`.trim();
}

function displayValue(value) {
    if (Array.isArray(value)) {
        return value.length ? value.join(', ') : 'Not provided';
    }

    if (value === null || value === undefined || value === '') {
        return 'Not provided';
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    return String(value);
}

function initials(name = 'Team Unity') {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() || '')
        .join('') || 'TU';
}


// ==========================================
// DASHBOARD SECTION NAVIGATION
// ==========================================

function initializeDashboardNavigation() {

    const navLinks = document.querySelectorAll(
        '.dashboard-nav .nav-link'
    );

    const sections = document.querySelectorAll(
        '.dashboard-section'
    );

    function showSection(sectionId, updateHistory = true) {

        const target = document.getElementById(sectionId);

        if (!target || !target.classList.contains('dashboard-section')) {
            return;
        }

        // Hide all sections and show selected section.

        sections.forEach(section => {

            const isActive = section.id === sectionId;

            section.hidden = !isActive;

            section.classList.toggle('active', isActive);

        });


        // Update active navigation link.

        navLinks.forEach(link => {

            const isActive =
                link.dataset.section === sectionId;

            link.classList.toggle('active', isActive);

            if (isActive) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }

        });


        // Update URL without reloading the page.

        if (updateHistory) {

            history.replaceState(
                null,
                '',
                `#${sectionId}`
            );

        }

        // Start the selected section at its top.

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

    }


    // Sidebar navigation clicks.

    navLinks.forEach(link => {

        link.addEventListener('click', event => {

            event.preventDefault();

            const sectionId = link.dataset.section;

            showSection(sectionId);

        });

    });


    // Support browser back/forward navigation.

    window.addEventListener('hashchange', () => {

        const sectionId = window.location.hash.replace('#', '');

        showSection(
            sectionId || 'overview',
            false
        );

    });


    // Open the correct section from a direct URL.

    const initialSection =
        window.location.hash.replace('#', '');

    showSection(
        initialSection || 'overview',
        false
    );

}


// ==========================================
// DEFAULT PROFILE AVATAR
// ==========================================

function setDefaultSidebarAvatar() {

    const avatar = $('#sidebarAvatar');

    if (!avatar) return;

    avatar.replaceChildren();

    const icon = document.createElement('i');

    icon.className = 'bx bx-user-circle';

    icon.setAttribute('aria-hidden', 'true');

    avatar.appendChild(icon);

}


// ==========================================
// PROFILE PHOTO DISPLAY
// ==========================================

function showPhotoPreview(url) {

    const preview = $('#profilePhotoPreview');
    const defaultIcon = $('#defaultProfileIcon');
    const removeButton = $('#removePhotoButton');
    const sidebarAvatar = $('#sidebarAvatar');

    if (!preview || !sidebarAvatar) return;

    if (url) {

        preview.src = url;
        preview.hidden = false;

        if (defaultIcon) {
            defaultIcon.hidden = true;
        }

        sidebarAvatar.replaceChildren();

        const sideImage = document.createElement('img');

        sideImage.src = url;
        sideImage.alt = 'Profile photo';

        sidebarAvatar.appendChild(sideImage);

        if (removeButton) {
            removeButton.hidden = false;
        }

    } else {

        preview.removeAttribute('src');
        preview.hidden = true;

        if (defaultIcon) {
            defaultIcon.hidden = false;
        }

        setDefaultSidebarAvatar();

        if (removeButton) {
            removeButton.hidden = true;
        }

    }

}


// ==========================================
// LOAD PROFILE PHOTO
// ==========================================

async function loadProfilePhoto(user) {

    const path = user.user_metadata?.profile_photo_path;

    if (!path) {
        showPhotoPreview(null);
        return;
    }

    const { data, error } = await supabase.storage
        .from('profile-photos')
        .createSignedUrl(path, 60 * 60);

    if (error) {

        console.warn(
            'Could not load profile photo:',
            error.message
        );

        showPhotoPreview(null);
        return;
    }

    showPhotoPreview(data.signedUrl);

}


// ==========================================
// UPLOAD PROFILE PHOTO
// ==========================================

async function uploadProfilePhoto(file) {

    if (!file || !currentUser) return;

    const message = $('#photoMessage');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {

        return showMessage(
            message,
            'Choose a JPG, PNG or WEBP image.',
            'error'
        );

    }

    if (file.size > 5 * 1024 * 1024) {

        return showMessage(
            message,
            'Your photo must be smaller than 5 MB.',
            'error'
        );

    }

    const button = document.querySelector('.upload-photo-button');

    if (!button) return;

    button.disabled = true;
    button.textContent = 'Uploading…';

    try {

        const extension =
            file.type === 'image/jpeg'
                ? 'jpg'
                : file.type.split('/')[1];

        const path =
            `${currentUser.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
            .from('profile-photos')
            .upload(path, file, {
                contentType: file.type,
                upsert: false
            });

        if (uploadError) throw uploadError;

        const { data: updated, error: updateError } =
            await supabase.auth.updateUser({
                data: {
                    profile_photo_path: path
                }
            });

        if (updateError) {

            await supabase.storage
                .from('profile-photos')
                .remove([path]);

            throw updateError;
        }

        currentUser = updated.user;

        await loadProfilePhoto(currentUser);

        showMessage(
            message,
            'Profile photo updated successfully.',
            'success'
        );

    } catch (error) {

        showMessage(
            message,
            error.message || 'Could not upload your photo.',
            'error'
        );

    } finally {

        button.disabled = false;
        button.textContent = 'Upload photo';

        $('#profilePhotoInput').value = '';

    }

}


// ==========================================
// REMOVE PROFILE PHOTO
// ==========================================

async function removeProfilePhoto() {

    if (!currentUser) return;

    const path = currentUser.user_metadata?.profile_photo_path;

    if (!path) return;

    const button = $('#removePhotoButton');

    button.disabled = true;

    try {

        const { data: updated, error } =
            await supabase.auth.updateUser({
                data: {
                    profile_photo_path: null
                }
            });

        if (error) throw error;

        currentUser = updated.user;

        showPhotoPreview(null);

        const { error: deleteError } = await supabase.storage
            .from('profile-photos')
            .remove([path]);

        if (deleteError) {

            console.warn(
                'Photo metadata was cleared, but storage cleanup failed:',
                deleteError.message
            );

        }

        showMessage(
            $('#photoMessage'),
            'Profile photo removed.',
            'success'
        );

    } catch (error) {

        showMessage(
            $('#photoMessage'),
            error.message || 'Could not remove your photo.',
            'error'
        );

    } finally {

        button.disabled = false;

    }

}


// ==========================================
// MEMBER VERIFICATION UI
// ==========================================

function updateVerificationUI(profile) {

    const button = $('#verifyButton');
    const status = $('#profileStatus');

    if (!button || !status) return;

    button.classList.remove('verified');

    if (profile.verified === true) {

        status.textContent = 'Verified';

        button.innerHTML = 'Official Member';

        button.classList.add('verified');

        button.disabled = true;

    } else if (profile.verification_requested === true) {

        status.textContent = 'Verification Pending';

        button.innerHTML =
            '<i class="bx bx-time-five"></i> Request Submitted';

        button.disabled = true;

    } else {

        status.textContent = 'Registered';

        button.innerHTML = 'Get Verified';

        button.disabled = false;

    }

}


// ==========================================
// VERIFICATION INFO POPUP
// ==========================================

function initializeVerificationInfo() {

    const infoButton = $('#verificationInfoButton');
    const infoPopup = $('#verificationInfoPopup');

    if (!infoButton || !infoPopup) return;

    function closePopup() {

        infoPopup.hidden = true;

        infoButton.setAttribute(
            'aria-expanded',
            'false'
        );

    }

    infoButton.addEventListener('click', event => {

        event.stopPropagation();

        const isOpening = infoPopup.hidden;

        infoPopup.hidden = !isOpening;

        infoButton.setAttribute(
            'aria-expanded',
            String(isOpening)
        );

    });

    infoPopup.addEventListener('click', event => {
        event.stopPropagation();
    });

    document.addEventListener('click', event => {

        if (!event.target.closest('.verification-info')) {
            closePopup();
        }

    });

    document.addEventListener('keydown', event => {

        if (event.key === 'Escape') {
            closePopup();
        }

    });

}


// ==========================================
// REQUEST MEMBER VERIFICATION
// ==========================================

async function requestVerification() {

    const button = $('#verifyButton');
    const message = $('#verificationMessage');

    if (!button || !currentUser || !currentProfile) return;

    if (
        currentProfile.verified === true ||
        currentProfile.verification_requested === true
    ) {
        return;
    }

    button.disabled = true;

    button.innerHTML =
        '<i class="bx bx-loader-alt bx-spin"></i> Submitting...';

    showMessage(message, '');

    try {

        const {
            data: { session },
            error: sessionError
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {

            throw new Error(
                'Your session has expired. Please log in again.'
            );

        }

        const { data, error } = await supabase.functions.invoke(
            'request-verification',
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                },
                body: {}
            }
        );

        if (error) {

            console.error('Edge Function error:', error);

            throw new Error(
                error.message ||
                'Could not contact the verification service.'
            );

        }

        if (!data?.success) {

            throw new Error(
                data?.message || 'Could not submit your request.'
            );

        }

        const {
            data: updatedProfile,
            error: refreshError
        } = await supabase
            .from('registrations')
            .select('*')
            .eq('user_id', currentUser.id)
            .single();

        if (refreshError) throw refreshError;

        currentProfile = updatedProfile;

        updateVerificationUI(currentProfile);

        showMessage(
            message,
            data.alreadyRequested
                ? 'Your verification request has already been submitted.'
                : data.message ||
                  'Your verification request has been submitted successfully!',
            'success'
        );

    } catch (error) {

        console.error('Verification request error:', error);

        updateVerificationUI(currentProfile);

        showMessage(
            message,
            error.message ||
            'Could not submit your request. Please try again.',
            'error'
        );

    }

}


// ==========================================
// RENDER PROFILE DETAILS
// ==========================================

function renderProfile(profile) {

    const container = $('#profileDetails');

    if (!container) return;

    container.replaceChildren();

    profileFields.forEach(([label, key]) => {

        if (!(key in profile)) return;

        const item = document.createElement('div');

        item.className = 'detail-item';

        const title = document.createElement('span');

        title.textContent = label;

        const value = document.createElement('strong');

        value.textContent = displayValue(profile[key]);

        item.append(title, value);

        container.append(item);

    });

}


// ==========================================
// EDIT PROFILE FORM
// ==========================================

function fillEditForm(profile) {

    const form = $('#profileForm');

    if (!form) return;

    editableFields.forEach(key => {

        const field = form.elements.namedItem(key);

        if (field) {
            field.value = profile[key] ?? '';
        }

    });

}


// ==========================================
// CONDITIONAL PROFESSION FIELDS
// ==========================================

function setConditionalProfessionFields() {

    const form = $('#profileForm');

    if (!form) return;

    const professionField =
        form.elements.namedItem('profession');

    if (!professionField) return;

    const profession = professionField.value;

    const fields = {
        School: ['school_name', 'school_year'],
        College: ['college_name', 'college_year'],
        Work: ['work_role'],
        Others: ['other_profession']
    };

    const relevant = fields[profession] || [];

    [
        'other_profession',
        'school_name',
        'school_year',
        'college_name',
        'college_year',
        'work_role'
    ].forEach(key => {

        const field = form.elements.namedItem(key);

        if (!field) return;

        field.disabled = !relevant.includes(key);

        if (field.disabled) {
            field.value = '';
        }

    });

}


// ==========================================
// LOAD DASHBOARD
// ==========================================

async function loadDashboard() {

    const profileDetails = $('#profileDetails');

    try {

        // STEP 1: CHECK SESSION

        const {
            data: { session },
            error: sessionError
        } = await supabase.auth.getSession();

        if (sessionError) {
            throw new Error(`Session error: ${sessionError.message}`);
        }

        if (!session) {
            window.location.replace('./login.html');
            return;
        }


        // STEP 2: VERIFY USER

        const {
            data: { user },
            error: userError
        } = await supabase.auth.getUser();

        if (userError) {
            throw new Error(`Authentication error: ${userError.message}`);
        }

        if (!user) {
            window.location.replace('./login.html');
            return;
        }

        currentUser = user;


        // STEP 3: FETCH REGISTRATION

        const {
            data: profile,
            error: profileError
        } = await supabase
            .from('registrations')
            .select('*')
            .eq('user_id', user.id)
            .single();

        if (profileError) {

            if (profileError.code === 'PGRST116') {

                throw new Error(
                    'Your account is signed in, but your member registration could not be found. Please contact TEAM UNITY support.'
                );

            }

            throw new Error(
                `Profile loading error: ${profileError.message}`
            );

        }

        if (!profile) {
            throw new Error('Your member profile could not be found.');
        }

        currentProfile = profile;


        // STEP 4: VERIFICATION STATUS

        updateVerificationUI(profile);


        // STEP 5: MEMBER INFORMATION

        const name =
            profile.full_name ||
            user.email ||
            'Member';

        const welcomeTitle = $('#welcomeTitle');
        const sidebarName = $('#sidebarName');
        const sidebarRole = $('#sidebarRole');

        if (welcomeTitle) {

            welcomeTitle.textContent =
                `Welcome back, ${name.split(' ')[0]}`;

        }

        if (sidebarName) {
            sidebarName.textContent = name;
        }

        if (sidebarRole) {

            sidebarRole.textContent =
                (profile.registration_type || 'Member').toUpperCase();

        }


        // STEP 6: PROFILE PHOTO

        setDefaultSidebarAvatar();

        try {

            await loadProfilePhoto(user);

        } catch (photoError) {

            console.warn(
                'Profile photo could not be loaded:',
                photoError
            );

            showPhotoPreview(null);

        }


        // STEP 7: DASHBOARD STATISTICS

        const statType = $('#statType');
        const statSince = $('#statSince');

        if (statType) {

            statType.textContent =
                profile.registration_type || 'Member';

        }

        if (statSince) {

            statSince.textContent = profile.created_at
                ? new Date(profile.created_at).toLocaleDateString(
                    undefined,
                    {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                    }
                )
                : '—';

        }


        // STEP 8: PROFILE DETAILS

        renderProfile(profile);


        // STEP 9: EDIT PROFILE

        fillEditForm(profile);

        setConditionalProfessionFields();


        // STEP 10: DASHBOARD LOADED

        console.log(
            'TEAM UNITY dashboard loaded successfully.',
            {
                userId: user.id,
                email: user.email
            }
        );

    } catch (error) {

        console.error('Dashboard load error:', error);

        if (profileDetails) {

            profileDetails.textContent =
                error.message ||
                'Unable to load your dashboard. Please try again.';

            profileDetails.className = 'loading-text';

        }

    }

}


// ==========================================
// PROFILE PHOTO EVENTS
// ==========================================

$('#profilePhotoInput')?.addEventListener('change', event => {

    uploadProfilePhoto(event.target.files?.[0]);

});

$('#removePhotoButton')?.addEventListener(
    'click',
    removeProfilePhoto
);


// ==========================================
// VERIFICATION EVENTS
// ==========================================

$('#verifyButton')?.addEventListener(
    'click',
    requestVerification
);


// ==========================================
// VERIFICATION POPUP EVENTS
// ==========================================

initializeVerificationInfo();


// ==========================================
// EDIT PROFILE EVENTS
// ==========================================

$('#editProfileButton')?.addEventListener('click', () => {

    $('#profileDetails').hidden = true;

    $('#profileForm').hidden = false;

    $('#editProfileButton').hidden = true;

    showMessage($('#profileMessage'), '');

});


$('#cancelEditButton')?.addEventListener('click', () => {

    fillEditForm(currentProfile);

    setConditionalProfessionFields();

    $('#profileForm').hidden = true;

    $('#profileDetails').hidden = false;

    $('#editProfileButton').hidden = false;

});


$('#profileForm')
    ?.elements.namedItem('profession')
    ?.addEventListener('change', setConditionalProfessionFields);


// ==========================================
// SAVE PROFILE CHANGES
// ==========================================

$('#profileForm')?.addEventListener('submit', async event => {

    event.preventDefault();

    const form = event.currentTarget;

    const button = $('#saveProfileButton');

    if (!form.reportValidity()) return;

    const updates = {
        other_profession: null,
        school_name: null,
        school_year: null,
        college_name: null,
        college_year: null,
        work_role: null
    };

    editableFields.forEach(key => {

        const field = form.elements.namedItem(key);

        if (field && !field.disabled) {
            updates[key] = field.value.trim() || null;
        }

    });


    // PHONE VALIDATION

    for (const key of [
        'contact_number',
        'whatsapp_number',
        'emergency_number'
    ]) {

        if (
            updates[key] &&
            !/^\d{10}$/.test(updates[key])
        ) {

            showMessage(
                $('#profileMessage'),
                'Phone numbers must contain exactly 10 digits.',
                'error'
            );

            return;
        }

    }


    // PROFESSION VALIDATION

    if (
        updates.profession === 'School' &&
        (!updates.school_name || !updates.school_year)
    ) {

        return showMessage(
            $('#profileMessage'),
            'Enter your school name and school year.',
            'error'
        );

    }

    if (
        updates.profession === 'College' &&
        (!updates.college_name || !updates.college_year)
    ) {

        return showMessage(
            $('#profileMessage'),
            'Enter your college name and college year.',
            'error'
        );

    }

    if (
        updates.profession === 'Work' &&
        !updates.work_role
    ) {

        return showMessage(
            $('#profileMessage'),
            'Enter your work role.',
            'error'
        );

    }

    if (
        updates.profession === 'Others' &&
        !updates.other_profession
    ) {

        return showMessage(
            $('#profileMessage'),
            'Enter your profession.',
            'error'
        );

    }


    button.disabled = true;

    button.textContent = 'Saving…';

    try {

        const {
            data,
            error
        } = await supabase
            .from('registrations')
            .update(updates)
            .eq('user_id', currentUser.id)
            .select('*')
            .single();

        if (error) throw error;

        currentProfile = data;

        renderProfile(data);

        updateVerificationUI(data);

        $('#profileForm').hidden = true;

        $('#profileDetails').hidden = false;

        $('#editProfileButton').hidden = false;

        showMessage(
            $('#profileMessage'),
            'Your profile has been updated.',
            'success'
        );

    } catch (error) {

        showMessage(
            $('#profileMessage'),
            error.message ||
            'Could not save your profile. Please try again.',
            'error'
        );

    } finally {

        button.disabled = false;

        button.textContent = 'Save changes';

    }

});


// ==========================================
// CHANGE PASSWORD
// ==========================================

$('#passwordForm')?.addEventListener('submit', async event => {

    event.preventDefault();

    const form = event.currentTarget;

    const password = form.elements.new_password.value;

    const confirm = form.elements.confirm_password.value;


    if (password.length < 8) {

        return showMessage(
            $('#passwordMessage'),
            'Password must contain at least 8 characters.',
            'error'
        );

    }

    if (password !== confirm) {

        return showMessage(
            $('#passwordMessage'),
            'The passwords do not match.',
            'error'
        );

    }

    const button = $('#changePasswordButton');

    button.disabled = true;

    button.textContent = 'Updating…';

    try {

        const { error } = await supabase.auth.updateUser({
            password
        });

        if (error) throw error;

        form.reset();

        showMessage(
            $('#passwordMessage'),
            'Password updated successfully.',
            'success'
        );

    } catch (error) {

        showMessage(
            $('#passwordMessage'),
            error.message,
            'error'
        );

    } finally {

        button.disabled = false;

        button.textContent = 'Update password';

    }

});


// ==========================================
// LOGOUT
// ==========================================

$('#logoutButton')?.addEventListener('click', async () => {

    const button = $('#logoutButton');

    button.disabled = true;

    try {

        const { error } = await supabase.auth.signOut();

        if (error) throw error;

        window.location.replace('login.html');

    } catch (error) {

        button.disabled = false;

        alert(`Could not log out: ${error.message}`);

    }

});


// ==========================================
// CURRENT YEAR
// ==========================================

const currentYear = $('#currentYear');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

// Initialize navigation independently of profile loading.

initializeDashboardNavigation();


// Load authenticated member information.

loadDashboard().catch(error => {

    console.error('Dashboard load error:', error);

    const content = $('#profileDetails');

    if (content) {

        content.textContent =
            error.message ||
            'Unable to load your dashboard. Please sign in again.';

        content.className = 'loading-text';

    }

});
