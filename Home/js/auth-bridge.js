/**
 * Authentication Redirect Bridge for static Home/ preview
 * Leaves module page navigation open directly for now; only intercepts
 * explicit Log In / Get Started buttons marked with data-auth-mode.
 */

export function initAuthBridge() {
    document.querySelectorAll('[data-auth-mode]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            const mode = trigger.dataset.authMode === 'signup' ? 'signup' : 'login';
            const targetPage = mode === 'signup' ? 'signup.html' : 'login.html';
            window.location.assign(targetPage);
        });
    });

    return {};
}
