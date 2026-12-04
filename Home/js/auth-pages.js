/**
 * Direct Login & Sign Up Page Controller
 * Handles validation, show/hide password, ?next= return destination display,
 * and clean error/configuration states without faking authentication.
 */
import { initWaveParallax } from './waves.js';

document.addEventListener('DOMContentLoaded', () => {
    initWaveParallax();
    initAuthForm();
});

function initAuthForm() {
    const form = document.getElementById('authForm');
    if (!form) return;

    const mode = form.dataset.authMode === 'signup' ? 'signup' : 'login';
    const emailInput = document.getElementById('authEmail');
    const passwordInput = document.getElementById('authPassword');
    const confirmInput = document.getElementById('authConfirmPassword');
    const nameInput = document.getElementById('authFullName');
    const togglePwBtn = document.getElementById('togglePasswordBtn');
    const forgotBtn = document.getElementById('forgotPasswordBtn');
    const submitBtn = document.getElementById('authSubmitBtn');
    const errorBox = document.getElementById('authErrorBox');
    const infoBox = document.getElementById('authInfoBox');
    const nextPill = document.getElementById('authNextPill');

    const params = new URLSearchParams(window.location.search);
    const rawNext = params.get('redirectTo') || params.get('next');
    const feature = params.get('feature');

    if (nextPill && (rawNext || feature)) {
        const label = feature || rawNext;
        nextPill.textContent = `Continue to: ${label}`;
        nextPill.hidden = false;
    }

    const showMessage = (box, message) => {
        if (!box) return;
        box.textContent = message;
        box.classList.add('is-visible');
    };

    const clearMessages = () => {
        if (errorBox) {
            errorBox.textContent = '';
            errorBox.classList.remove('is-visible');
        }
        if (infoBox) {
            infoBox.textContent = '';
            infoBox.classList.remove('is-visible');
        }
    };

    if (togglePwBtn && passwordInput) {
        togglePwBtn.addEventListener('click', () => {
            const isHidden = passwordInput.type === 'password';
            passwordInput.type = isHidden ? 'text' : 'password';
            if (confirmInput) {
                confirmInput.type = isHidden ? 'text' : 'password';
            }
            togglePwBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
            togglePwBtn.textContent = isHidden ? 'Hide' : 'Show';
        });
    }

    if (forgotBtn) {
        forgotBtn.addEventListener('click', () => {
            clearMessages();
            const email = emailInput ? emailInput.value.trim() : '';
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMessage(errorBox, 'Enter your email address first to request a password reset.');
                if (emailInput) emailInput.focus();
                return;
            }
            showMessage(
                infoBox,
                'Password reset requires an active Supabase Auth configuration. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to send reset emails.'
            );
        });
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        clearMessages();

        if (mode === 'signup' && nameInput && !nameInput.value.trim()) {
            showMessage(errorBox, 'Please enter your full name.');
            nameInput.focus();
            return;
        }

        const email = emailInput ? emailInput.value.trim() : '';
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(errorBox, 'Please enter a valid email address.');
            if (emailInput) emailInput.focus();
            return;
        }

        const password = passwordInput ? passwordInput.value : '';
        if (password.length < 6) {
            showMessage(errorBox, 'Password must be at least 6 characters.');
            if (passwordInput) passwordInput.focus();
            return;
        }

        if (mode === 'signup' && confirmInput && password !== confirmInput.value) {
            showMessage(errorBox, 'Passwords do not match.');
            confirmInput.focus();
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
        }

        showMessage(
            infoBox,
            'Supabase credentials are not connected in this static preview yet. Configure your Supabase URL and Anon Key in .env.local (Next.js app on port 3000) to authenticate accounts.'
        );

        if (submitBtn) {
            submitBtn.disabled = false;
        }
    });
}
