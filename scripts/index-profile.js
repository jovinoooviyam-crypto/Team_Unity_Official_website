
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ==========================================
// TEAM UNITY - HOMEPAGE PROFILE PHOTO
// ==========================================

const SUPABASE_URL =
    'https://wtyqoamsuhpxhvminyil.supabase.co';

const SUPABASE_ANON_KEY =
    'sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp';


// ==========================================
// AUTH STORAGE
// Must match dashboard.js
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


// ==========================================
// SUPABASE CLIENT
// ==========================================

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


// ==========================================
// HTML ELEMENTS
// ==========================================

const profilePhoto =
    document.getElementById('indexProfilePhoto');

const defaultIcon =
    document.getElementById('indexDefaultProfileIcon');


// ==========================================
// DEFAULT ICON
// ==========================================

function showDefaultIcon() {

    if (profilePhoto) {
        profilePhoto.hidden = true;
        profilePhoto.removeAttribute('src');
    }

    if (defaultIcon) {
        defaultIcon.hidden = false;
    }

}


// ==========================================
// DISPLAY PROFILE PHOTO
// ==========================================

function showProfilePhoto(url) {

    if (!profilePhoto || !defaultIcon || !url) {
        showDefaultIcon();
        return;
    }

    profilePhoto.onload = () => {

        profilePhoto.hidden = false;
        defaultIcon.hidden = true;

    };

    profilePhoto.onerror = () => {

        showDefaultIcon();

    };

    profilePhoto.src = url;

}


// ==========================================
// LOAD PROFILE PHOTO
// ==========================================

let photoRequestId = 0;

async function loadIndexProfilePhoto() {

    const requestId = ++photoRequestId;

    try {

        // Get current session.

        const {
            data: { session },
            error: sessionError
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {

            showDefaultIcon();
            return;

        }


        // Get authenticated user.

        const {
            data: { user },
            error: userError
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {

            showDefaultIcon();
            return;

        }


        // Get the same photo path used by dashboard.js.

        const photoPath =
            user.user_metadata?.profile_photo_path;

        if (!photoPath) {

            showDefaultIcon();
            return;

        }


        // Generate signed URL from the existing bucket.

        const {
            data,
            error
        } = await supabase.storage
            .from('profile-photos')
            .createSignedUrl(photoPath, 60 * 60);

        if (error) throw error;

        // Ignore outdated requests.

        if (requestId !== photoRequestId) return;

        if (!data?.signedUrl) {

            showDefaultIcon();
            return;

        }

        showProfilePhoto(data.signedUrl);

    } catch (error) {

        if (requestId !== photoRequestId) return;

        console.error(
            'TEAM UNITY homepage profile photo error:',
            error
        );

        showDefaultIcon();

    }

}


// ==========================================
// INITIALIZE
// ==========================================

showDefaultIcon();

loadIndexProfilePhoto();


// ==========================================
// AUTHENTICATION CHANGES
// ==========================================

supabase.auth.onAuthStateChange((event, session) => {

    if (event === 'SIGNED_OUT' || !session) {

        photoRequestId++;

        showDefaultIcon();

        return;

    }

    if (
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED' ||
        event === 'TOKEN_REFRESHED'
    ) {

        // Run after the auth callback completes.

        setTimeout(() => {
            loadIndexProfilePhoto();
        }, 0);

    }

});
