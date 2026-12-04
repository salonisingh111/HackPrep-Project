/**
 * Client-side guard for static Home/ module placeholder pages.
 * Redirects unauthenticated visitors directly to login.html with redirectTo preserved.
 */
import { initWaveParallax } from './waves.js';

const AUTH_SESSION_KEY = 'hackprep_supabase_session';

document.addEventListener('DOMContentLoaded', () => {
    const modulePath = document.body.dataset.modulePath || '/dashboard';
    const moduleTitle = document.body.dataset.moduleTitle || 'Module';

    let hasSession = false;
    try {
        hasSession = Boolean(window.localStorage.getItem(AUTH_SESSION_KEY));
    } catch {
        hasSession = false;
    }

    if (!hasSession) {
        const query = new URLSearchParams({
            redirectTo: modulePath,
            feature: moduleTitle
        });
        window.location.replace(`login.html?${query.toString()}`);
        return;
    }

    initWaveParallax();
});
