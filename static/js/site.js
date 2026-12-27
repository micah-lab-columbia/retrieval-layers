const animationSpeed = 1.15;
const el = id => document.getElementById(id);

// Keep even the longest section jumps short, and yield to manual scrolling.
(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    const cancel = () => cancelAnimationFrame(frame);
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate']) {
        window.addEventListener(event, cancel, { passive: true });
    }

    document.querySelectorAll('nav a[href^="#"], footer a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
                event.shiftKey || event.altKey || reducedMotion.matches) return;
            const target = el(link.hash.slice(1));
            if (!target) return;
            cancel();
            if (location.hash !== link.hash) history.pushState(null, '', link.hash);
            event.preventDefault();

            const start = window.scrollY;
            const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
            const top = start + target.getBoundingClientRect().top - margin;
            const limit = document.documentElement.scrollHeight - window.innerHeight;
            const distance = Math.max(0, Math.min(top, limit)) - start;
            const duration = Math.min(440, 240 + Math.abs(distance) * 0.05);
            const began = performance.now();

            function scrollStep(now) {
                const t = Math.min(1, Math.max(0, (now - began) / duration));
                const eased = t * t * (3 - 2 * t);
                window.scrollTo(0, start + distance * eased);
                if (t < 1) frame = requestAnimationFrame(scrollStep);
            }
            frame = requestAnimationFrame(scrollStep);
        });
    });
})();

el('copy').onclick = async function () { try {
    await navigator.clipboard.writeText(el('bib').innerText);
    this.textContent = 'Copied ✓';
}
catch {
    const r = document.createRange();
    r.selectNodeContents(el('bib'));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    this.textContent = 'Press Ctrl/Cmd + C';
} setTimeout(() => this.textContent = 'Copy BibTeX', 2300); };
document.querySelectorAll('.switches').forEach(group => {
    const buttons = group.querySelectorAll('button');
    buttons.forEach(b => b.onclick = () => buttons.forEach(x => {
        x.setAttribute('aria-pressed', x === b);
        document.getElementById(x.getAttribute('aria-controls')).hidden = x !== b;
    }));
});
