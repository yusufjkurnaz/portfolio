import { initTheme } from './theme.js';
import { initLanguages } from './i18n.js';
import { initContactForm } from './contact.js';
import { initShortcuts } from './shortcuts.js';
import { initHero } from './hero.js';
import { initMotion } from './motion.js';

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguages();
    initHero();
    initMotion();
    initContactForm();
    initShortcuts();
});
