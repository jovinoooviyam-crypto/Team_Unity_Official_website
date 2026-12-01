
import { createClient } from
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ===================================
// SUPABASE CONFIGURATION
// ===================================

const SUPABASE_URL = 'https://wtyqoamsuhpxhvminyil.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_jZplcvsUaiYgHRWvGzmhmQ_jE4OB3Pp';

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// ===================================
// TEAM UNITY CONTACT FORM
// ===================================

const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

if (contactForm && formMessage) {

  contactForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const submitButton = contactForm.querySelector(
      'button[type="submit"]'
    );

    const originalText = submitButton.textContent;

    const formData = new FormData(contactForm);

    // Collect form information
    const contactData = {
      name: formData.get('name').trim(),
      email: formData.get('email').trim(),
      phone: formData.get('phone').trim() || null,
      category: formData.get('category').trim(),
      message: formData.get('message').trim()
    };

    // Show sending status
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';

    formMessage.textContent = '';
    formMessage.classList.remove('error');

    try {

      // Save information in Supabase
      const { error } = await supabase
        .from('contact_form')
        .insert([contactData]);

      if (error) {
        throw error;
      }

      // Success message
      formMessage.textContent =
        'Thank you! Your message has been sent successfully.';

      contactForm.reset();

    
    } catch (error) {

        console.error('SUPABASE ERROR DETAILS:', {
            message: error?.message,
            code: error?.code,
            details: error?.details,
            hint: error?.hint,
            status: error?.status
        });

        console.error('FULL ERROR:', error);

        formMessage.textContent =
            'Sorry! Something went wrong. Please try again.';

        formMessage.classList.add('error');

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = originalText;

    }


  });

}

console.log('Team Unity Supabase contact integration loaded!');
