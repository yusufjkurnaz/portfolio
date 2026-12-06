// Hero background: a grid with random walls. A click starts a real BFS from that
// cell; the wave front lights cells in order of their BFS distance, so it bends
// around walls. The pointer leaves a short trail. Idle -> automatic waves.

const CELL = 26;           // px per cell
const GAP = 3;             // px gap inside each cell
const WALL_RATIO = 0.17;
const SPEED = 24;          // cells per second
const MAX_RIPPLES = 4;
const IDLE_MS = 3500;

export function initHeroGrid() {
    const canvas = document.getElementById('hero-grid');
    const hero = document.getElementById('hero');
    if (!canvas || !hero) return null;

    const ctx = canvas.getContext('2d');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cols = 0, rows = 0, dpr = 1;
    let walls, energy, tint, colors;
    let ripples = [];
    let rafId = 0, inView = true, lastInput = 0, nextAuto = 0;

    function readColors() {
        const s = getComputedStyle(document.documentElement);
        colors = ['--wave-a', '--wave-b', '--wave-c'].map(v => s.getPropertyValue(v).trim());
        colors.wall = s.getPropertyValue('--wall').trim();
    }

    function resize() {
        const { width, height } = canvas.getBoundingClientRect();
        if (!width || !height) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        cols = Math.ceil(width / CELL);
        rows = Math.ceil(height / CELL);
        const n = cols * rows;
        walls = new Uint8Array(n);
        energy = new Float32Array(n);
        tint = new Uint8Array(n);
        for (let i = 0; i < n; i++) walls[i] = Math.random() < WALL_RATIO ? 1 : 0;
        ripples = [];
        draw();
    }

    // Plain BFS over 4-neighbours; returns distance per cell (-1 = unreachable)
    function bfs(start) {
        const n = cols * rows;
        const dist = new Int16Array(n).fill(-1);
        const queue = new Int32Array(n);
        let head = 0, tail = 0, max = 0;
        walls[start] = 0;
        dist[start] = 0;
        queue[tail++] = start;
        while (head < tail) {
            const c = queue[head++];
            const x = c % cols;
            const d = dist[c] + 1;
            const nbs = [x > 0 ? c - 1 : -1, x < cols - 1 ? c + 1 : -1, c - cols, c + cols];
            for (const nb of nbs) {
                if (nb >= 0 && nb < n && dist[nb] === -1 && !walls[nb]) {
                    dist[nb] = d;
                    if (d > max) max = d;
                    queue[tail++] = nb;
                }
            }
        }
        return { dist, max };
    }

    function cellAt(clientX, clientY) {
        const r = canvas.getBoundingClientRect();
        const x = Math.floor((clientX - r.left) / CELL);
        const y = Math.floor((clientY - r.top) / CELL);
        if (x < 0 || y < 0 || x >= cols || y >= rows) return -1;
        return y * cols + x;
    }

    function addRipple(cell) {
        if (cell < 0 || !cols) return;
        if (ripples.length >= MAX_RIPPLES) ripples.shift();
        ripples.push({ ...bfs(cell), t0: performance.now() });
        start();
    }

    function step(now) {
        for (let i = 0; i < energy.length; i++) energy[i] *= 0.93;

        ripples = ripples.filter(rp => {
            const front = (now - rp.t0) / 1000 * SPEED;
            const { dist } = rp;
            for (let i = 0; i < dist.length; i++) {
                const d = dist[i];
                if (d >= 0 && d <= front && d > front - 1.5) {
                    energy[i] = 1;
                    tint[i] = Math.floor(d / 7) % 3;
                }
            }
            return front < rp.max + 2;
        });

        if (now - lastInput > IDLE_MS && now > nextAuto) {
            nextAuto = now + IDLE_MS;
            addRipple(Math.floor(Math.random() * cols * rows));
        }
    }

    function draw() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const size = CELL - GAP * 2;
        for (let i = 0; i < cols * rows; i++) {
            const x = (i % cols) * CELL + GAP;
            const y = Math.floor(i / cols) * CELL + GAP;
            if (walls[i]) {
                ctx.globalAlpha = 1;
                ctx.fillStyle = colors.wall;
                ctx.fillRect(x, y, size, size);
            } else if (energy[i] > 0.03) {
                ctx.globalAlpha = energy[i] * 0.9;
                ctx.fillStyle = colors[tint[i]];
                ctx.fillRect(x, y, size, size);
            }
        }
        ctx.globalAlpha = 1;
    }

    function frame(now) {
        rafId = 0;
        step(now);
        draw();
        start();
    }

    function start() {
        if (!rafId && inView && !reduceMotion && !document.hidden) rafId = requestAnimationFrame(frame);
    }

    function stop() {
        cancelAnimationFrame(rafId);
        rafId = 0;
    }

    readColors();
    resize();
    new ResizeObserver(() => resize()).observe(canvas);
    document.addEventListener('themechange', () => { readColors(); draw(); });

    if (reduceMotion) return { addRipple: () => {}, cellAt };

    hero.addEventListener('pointermove', (e) => {
        lastInput = performance.now();
        const c = cellAt(e.clientX, e.clientY);
        if (c >= 0 && !walls[c]) {
            energy[c] = 1;
            tint[c] = 0;
        }
        start();
    });

    hero.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button, select, input, textarea')) return;
        lastInput = performance.now();
        addRipple(cellAt(e.clientX, e.clientY));
    });

    new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        inView ? start() : stop();
    }).observe(hero);

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

    start();
    return { addRipple, cellAt };
}
