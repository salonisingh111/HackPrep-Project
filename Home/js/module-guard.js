/**
 * Initializes wave parallax on static Home/ module placeholder pages
 * without blocking direct page access with a login redirect for now.
 */
import { initWaveParallax } from './waves.js';

document.addEventListener('DOMContentLoaded', () => {
    initWaveParallax();
});
