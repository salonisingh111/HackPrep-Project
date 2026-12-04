/**
 * Smooth scroll-linked parallax controller for the multi-layer SVG wave background.
 * Uses rAF only while scroll interpolation is active and cleans up listeners on unload.
 */
export function initWaveParallax() {
    const layers = Array.from(document.querySelectorAll('.wave-layer'));
    if (layers.length === 0) return () => {};

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return () => {};

    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let rafId = null;

    const applyOffsets = () => {
        const mobileFactor = window.innerWidth <= 768 ? 0.45 : 1;
        layers.forEach((layer) => {
            const factorY = parseFloat(layer.dataset.parallaxY || '0') * mobileFactor;
            const factorX = parseFloat(layer.dataset.parallaxX || '0') * mobileFactor;
            const offsetY = Math.round(currentScroll * factorY * 100) / 100;
            const offsetX = Math.round(currentScroll * factorX * 100) / 100;
            layer.style.setProperty('--scroll-y', `${offsetY}px`);
            layer.style.setProperty('--scroll-x', `${offsetX}px`);
        });
    };

    const tick = () => {
        const delta = targetScroll - currentScroll;
        if (Math.abs(delta) < 0.25) {
            currentScroll = targetScroll;
            applyOffsets();
            rafId = null;
            return;
        }
        currentScroll += delta * 0.12;
        applyOffsets();
        rafId = window.requestAnimationFrame(tick);
    };

    const handleScroll = () => {
        if (motionQuery.matches) return;
        targetScroll = window.scrollY;
        if (rafId === null) {
            rafId = window.requestAnimationFrame(tick);
        }
    };

    const cleanup = () => {
        if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', applyOffsets);
        window.removeEventListener('pagehide', cleanup);
    };

    applyOffsets();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', applyOffsets, { passive: true });
    window.addEventListener('pagehide', cleanup, { passive: true });

    return cleanup;
}
