/**
 * Elite Courts - Frontend Logic
 */

const CONFIG = {
    // IMPORTANT: Replace this with your deployed Google Apps Script URL
    SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbyuxBcm7CV4so40vABkFKBOP9xYVQ69IwkfxB5ktwH2m7u4iHgKe5CSUBWLSBm-QqEN/exec'
};

document.addEventListener('DOMContentLoaded', () => {
    const bookingForm = document.getElementById('bookingForm');
    const sportSelect = document.getElementById('sport');
    const courtSelect = document.getElementById('court');
    const toast = document.getElementById('toast');

    // 1. Dynamic Court Selection
    const courts = {
        'Basketball': ['Basketball Court 1', 'Basketball Court 2'],
        'Pickleball': ['Pickleball Court 1', 'Pickleball Court 2']
    };

    if (sportSelect) {
        sportSelect.addEventListener('change', (e) => {
            const selectedSport = e.target.value;
            courtSelect.innerHTML = '<option value="">Select a court...</option>';

            if (selectedSport && courts[selectedSport]) {
                courtSelect.disabled = false;
                courts[selectedSport].forEach(court => {
                    const option = document.createElement('option');
                    option.value = court;
                    option.textContent = court;
                    courtSelect.appendChild(option);
                });
            } else {
                courtSelect.disabled = true;
            }
        });
    }

    // 2. Form Submission
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!CONFIG.SCRIPT_URL) {
                showToast('Please set SCRIPT_URL in app.js after deploying the Apps Script.', true);
                return;
            }

            const formData = new FormData(bookingForm);
            const data = Object.fromEntries(formData.entries());

            // Basic Validation
            if (!validateBooking(data)) return;

            // UI State - Loading
            const submitBtn = document.getElementById('submitBtn');
            const btnText = submitBtn.querySelector('.btn-text');
            const loader = submitBtn.querySelector('.loader');

            submitBtn.disabled = true;
            btnText.textContent = 'Processing...';
            loader.classList.remove('hidden');

            try {
                // Post to Google Apps Script
                // We use a query parameter to tell GAS what to do
                const response = await fetch(`${CONFIG.SCRIPT_URL}?action=addBooking`, {
                    method: 'POST',
                    mode: 'no-cors', // Essential for Google Apps Script Web Apps
                    body: JSON.stringify(data),
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                // Since mode is 'no-cors', we can't read the response body directly 
                // but we can assume success if no error is thrown
                showToast('Booking submitted! Please check your email for confirmation.');
                bookingForm.reset();
                courtSelect.disabled = true;

            } catch (error) {
                console.error('Submission Error:', error);
                showToast('Something went wrong. Please try again.', true);
            } finally {
                submitBtn.disabled = false;
                btnText.textContent = 'Confirm Booking';
                loader.classList.add('hidden');
            }
        });
    }
});

// Validation Logic
function validateBooking(data) {
    const now = new Date();
    const selectedDate = new Date(data.date);

    // 1. Prevent Past Dates
    if (selectedDate < now.setHours(0, 0, 0, 0)) {
        showToast('Please select a future date.', true);
        return false;
    }

    // 2. Validate Time Range
    const start = data.startTime;
    const end = data.endTime;
    if (start >= end) {
        showToast('End time must be after start time.', true);
        return false;
    }

    return true;
}

// Toast Notification
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.display = 'block';
    toast.style.borderColor = isError ? 'var(--accent)' : 'var(--primary)';

    setTimeout(() => {
        toast.style.display = 'none';
    }, 4000);
}
