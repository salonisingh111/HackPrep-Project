/**
 * Authentication Redirect Bridge for static Home/ preview
 * Redirects protected module triggers, Log In, and Get Started actions
 * directly to login.html or signup.html with the requested destination preserved.
 */

const AUTH_RETURN_STORAGE_KEY = 'hackprep_pending_redirect';

export function savePendingRedirect(returnTo, featureName) {
    try {
        window.sessionStorage.setItem(
            AUTH_RETURN_STORAGE_KEY,
            JSON.stringify({
                returnTo,
                featureName,
                recordedAt: new Date().toISOString()
            })
        );
    } catch {
        // Ignore storage restrictions.
    }
}

export function initAuthBridge() {
    const requestAuthRedirect = ({
        mode = 'login',
        redirectTo = 'dashboard.html',
        featureName = 'HackPrep Module'
    } = {}) => {
        savePendingRedirect(redirectTo, featureName);
        const targetPage = mode === 'signup' ? 'signup.html' : 'login.html';
        const query = new URLSearchParams({
            redirectTo,
            feature: featureName
        });
        window.location.assign(`${targetPage}?${query.toString()}`);
    };

    document.querySelectorAll('[data-auth-target]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            requestAuthRedirect({
                mode: trigger.dataset.authMode || 'login',
                redirectTo: trigger.dataset.authTarget || 'dashboard.html',
                featureName: trigger.dataset.authFeature || 'Protected Module'
            });
        });
    });

    return { requestAuthRedirect };
}
