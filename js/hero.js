import { initHeroGrid } from './grid.js';

// Wrap each letter in a span so it can animate in and react to the pointer.
// Re-runs on language change because i18n replaces the heading text.
function splitTitle(h1) {
    const text = h1.textContent.trim();
    h1.setAttribute('aria-label', text);
    h1.textContent = '';
    let i = 0;
    text.split(/\s+/).forEach((word, wi, words) => {
        const w = document.createElement('span');
        w.className = 'word';
        w.setAttribute('aria-hidden', 'true');
        for (const ch of word) {
            const c = document.createElement('span');
            c.className = 'char';
            c.textContent = ch;
            c.style.setProperty('--i', i++);
            w.append(c);
        }
        h1.append(w);
        if (wi < words.length - 1) h1.append(' ');
    });
}

export function initHero() {
    const h1 = document.querySelector('.hero-title');
    if (!h1) return;

    splitTitle(h1);
    document.addEventListener('langchange', () => splitTitle(h1));

    const grid = initHeroGrid();
    const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Opening wave starts under the headline once the letters have landed
    if (grid && motionOK) {
        setTimeout(() => {
            const r = h1.getBoundingClientRect();
            grid.addRipple(grid.cellAt(r.left + r.width * 0.6, r.top + r.height / 2));
        }, 700);
    }

    // Letters thin out near the pointer (variable font weight axis)
    if (!motionOK || !matchMedia('(pointer: fine)').matches) return;
    let pending = false, px = 0, py = 0;
    window.addEventListener('pointermove', (e) => {
        px = e.clientX;
        py = e.clientY;
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
            pending = false;
            h1.querySelectorAll('.char').forEach(c => {
                const r = c.getBoundingClientRect();
                const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
                const w = 800 - 600 * Math.max(0, 1 - d / 220);
                c.style.fontVariationSettings = `"wght" ${Math.round(w)}`;
            });
        });
    });
}
