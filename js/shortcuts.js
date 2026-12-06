import { toggleTheme } from './theme.js';

function goTo(id) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}

export function initShortcuts() {
    window.addEventListener('keydown', (e) => {
        const activeElem = document.activeElement;
        if (activeElem && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeElem.tagName)) {
            return;
        }
        // Leave browser shortcuts (Ctrl+1, Ctrl+T...) alone
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        if (e.code === 'Digit1' || e.code === 'Numpad1') {
            goTo('hero');
        } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
            goTo('projects');
        } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
            goTo('contact');
        } else if (e.code === 'KeyT') {
            toggleTheme();
        }
    });
}
