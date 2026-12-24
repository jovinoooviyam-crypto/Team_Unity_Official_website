
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ==========================================
// SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL =
    'https://wtyqoamsuhpxhvminyil.supabase.co';

const SUPABASE_ANON_KEY =
    'sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp';


// ==========================================
// AUTH STORAGE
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
// PROFILE PHOTO ELEMENTS
// ==========================================

const profilePhoto =
    document.getElementById('indexProfilePhoto');

const defaultIcon =
    document.getElementById('indexDefaultProfileIcon');


// ==========================================
// SHOW DEFAULT ICON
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
// SHOW PROFILE PHOTO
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
// LOAD LOGGED-IN USER PHOTO
// ==========================================

async function loadIndexProfilePhoto() {

    try {

        // Check logged-in session.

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


        // Get profile photo storage path.

        const photoPath =
            user.user_metadata?.profile_photo_path;

        if (!photoPath) {

            showDefaultIcon();
            return;

        }


        // Generate signed image URL.

        const {
            data,
            error
        } = await supabase.storage
            .from('profile-photos')
            .createSignedUrl(photoPath, 60 * 60);

        if (error) throw error;


        // Display profile picture.

        showProfilePhoto(data.signedUrl);

    } catch (error) {

        console.error(
            'Index profile photo error:',
            error
        );

        showDefaultIcon();

    }

}


// ==========================================
// INITIALIZE
// ==========================================

loadIndexProfilePhoto();


// ==========================================
// AUTH STATE CHANGES
// ==========================================

supabase.auth.onAuthStateChange((event, session) => {

    if (event === 'SIGNED_OUT' || !session) {

        showDefaultIcon();

    } else if (
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED'
    ) {

        // Defer Supabase calls until the auth callback completes.
        setTimeout(() => {
            loadIndexProfilePhoto();
        }, 0);

    }

});
