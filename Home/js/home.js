/**
 * HackPrep Landing Page Script
 * Handles wave parallax, navbar mobile drawer, FAQ accordion, scroll reveals,
 * and authentication redirect triggers for all five independent modules.
 */
import { initWaveParallax } from './waves.js';
import { initAuthBridge } from './auth-bridge.js';

document.addEventListener('DOMContentLoaded', () => {
    initWaveParallax();
    initAuthBridge();
    initNavbarAndMobileMenu();
    initFaqAccordion();
    initScrollReveals();
});

function initNavbarAndMobileMenu() {
    const navbar = document.getElementById('navbar');
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = Array.from(document.querySelectorAll('[data-mobile-link]'));

    const updateNavbarScroll = () => {
        if (navbar) {
            navbar.classList.toggle('is-scrolled', window.scrollY > 20);
        }
    };

    const setMenuOpen = (isOpen) => {
        if (!toggleBtn || !mobileMenu) return;
        mobileMenu.classList.toggle('is-open', isOpen);
        mobileMenu.setAttribute('aria-hidden', String(!isOpen));
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
    };

    if (toggleBtn && mobileMenu) {
        toggleBtn.addEventListener('click', () => {
            setMenuOpen(!mobileMenu.classList.contains('is-open'));
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });
    }

    window.addEventListener('scroll', updateNavbarScroll, { passive: true });
    updateNavbarScroll();
}

function initFaqAccordion() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (items.length === 0) return;

    items.forEach((item) => {
        const trigger = item.querySelector('.faq-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
            const isCurrentlyOpen = item.classList.contains('is-open');
            items.forEach((other) => {
                other.classList.remove('is-open');
                const otherBtn = other.querySelector('.faq-trigger');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            });

            if (!isCurrentlyOpen) {
                item.classList.add('is-open');
                trigger.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

function initScrollReveals() {
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    if (revealEls.length === 0) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-revealed'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
}
