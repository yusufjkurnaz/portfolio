const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

function formatCount(el, value) {
    const lang = document.documentElement.lang || 'tr';
    el.textContent = el.dataset.format === 'percent'
        ? new Intl.NumberFormat(lang, { style: 'percent' }).format(value / 100)
        : new Intl.NumberFormat(lang).format(value);
}

function countUp(el) {
    const target = Number(el.dataset.count);
    if (!motionOK()) return formatCount(el, target);
    const t0 = performance.now();
    const duration = 1600;
    const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(2, -10 * p); // easeOutExpo
        formatCount(el, p === 1 ? target : Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

// Elements with [data-reveal] get .is-in once on screen; counters start there too
function initReveal() {
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            entry.target.querySelectorAll('[data-count]').forEach(countUp);
            io.unobserve(entry.target);
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

    // Numbers follow the language's format (1.248 / 1,248, %100 / 100%)
    document.addEventListener('langchange', () => {
        document.querySelectorAll('[data-count]').forEach(el => formatCount(el, Number(el.dataset.count)));
    });
}

// Highlight the nav link of the section in the middle of the screen
function initScrollSpy() {
    const links = [...document.querySelectorAll('.nav-links a')];
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(a => {
        const section = document.querySelector(a.getAttribute('href'));
        if (section) io.observe(section);
    });
}

function initScrollProgress() {
    const bar = document.querySelector('.scroll-progress');
    if (!bar) return;
    let pending = false;
    const update = () => {
        pending = false;
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    window.addEventListener('scroll', () => {
        if (!pending) { pending = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
}

// 3D tilt + glare that follows the pointer
function initTilt() {
    document.querySelectorAll('.tilt').forEach(card => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            card.classList.add('is-tilting');
            card.style.setProperty('--ry', `${(x - 0.5) * 6}deg`);
            card.style.setProperty('--rx', `${(0.5 - y) * 5}deg`);
            card.style.setProperty('--mx', `${x * 100}%`);
            card.style.setProperty('--my', `${y * 100}%`);
        });
        card.addEventListener('pointerleave', () => {
            card.classList.remove('is-tilting');
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
        });
    });
}

// Buttons lean toward the pointer, then spring back
function initMagnetic() {
    document.querySelectorAll('.magnetic').forEach(btn => {
        btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
        });
        btn.addEventListener('pointerleave', () => {
            btn.style.transform = '';
        });
    });
}

export function initMotion() {
    initReveal();
    initScrollSpy();
    initScrollProgress();
    if (motionOK() && matchMedia('(pointer: fine)').matches) {
        initTilt();
        initMagnetic();
    }
}
