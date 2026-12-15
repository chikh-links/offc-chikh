(() => {
    'use strict';

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canHover = matchMedia('(hover: hover)').matches;

    function initCounters() {
        const stats = document.querySelector('.stats');
        if (!stats) return;

        const obs = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            obs.disconnect();

            document.querySelectorAll('.stat-number').forEach((el) => {
                const target = +el.dataset.target;
                const start = performance.now();
                const duration = 800;

                const tick = (now) => {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.floor(target * eased).toLocaleString() + '+';
                    if (progress < 1) requestAnimationFrame(tick);
                    else el.textContent = target.toLocaleString() + '+';
                };
                requestAnimationFrame(tick);
            });
        }, { threshold: 0.3 });

        obs.observe(stats);
    }

    function initParticles() {
        const canvas = document.getElementById('particles');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0, raf = 0, active = true;
        const mouse = { x: -999, y: -999 };

        const resize = () => {
            w = canvas.width = innerWidth;
            h = canvas.height = innerHeight;
        };
        resize();
        addEventListener('resize', resize, { passive: true });

        if (canHover) {
            addEventListener('mousemove', (e) => {
                mouse.x = e.clientX;
                mouse.y = e.clientY;
            }, { passive: true });
            addEventListener('mouseleave', () => {
                mouse.x = -999;
                mouse.y = -999;
            });
        }

        const count = innerWidth < 600 ? 16 : 32;
        const pts = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.9 + 0.6,
            vx: (Math.random() - 0.5) * 0.65,
            vy: (Math.random() - 0.5) * 0.65,
            a: Math.random() * 0.45 + 0.22
        }));

        const maxDistSq = 140 * 140;
        const mouseSq = 120 * 120;

        const draw = () => {
            if (!active) return;
            ctx.clearRect(0, 0, w, h);

            for (let i = 0; i < count; i++) {
                const p = pts[i];
                p.x += p.vx;
                p.y += p.vy;

                if (canHover) {
                    const mdx = mouse.x - p.x;
                    const mdy = mouse.y - p.y;
                    if (mdx * mdx + mdy * mdy < mouseSq) {
                        p.x -= mdx * 0.025;
                        p.y -= mdy * 0.025;
                    }
                }

                if (p.x < 0) p.x += w;
                else if (p.x > w) p.x -= w;
                if (p.y < 0) p.y += h;
                else if (p.y > h) p.y -= h;

                ctx.fillStyle = `rgba(82,82,255,${p.a})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, 6.283);
                ctx.fill();

                for (let j = i + 1; j < count; j++) {
                    const q = pts[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < maxDistSq) {
                        ctx.strokeStyle = `rgba(30,45,220,${0.16 * (1 - d2 / maxDistSq)})`;
                        ctx.lineWidth = 0.65;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            }
            raf = requestAnimationFrame(draw);
        };

        raf = requestAnimationFrame(draw);

        document.addEventListener('visibilitychange', () => {
            active = !document.hidden;
            if (active) raf = requestAnimationFrame(draw);
            else cancelAnimationFrame(raf);
        });
    }

    function initCardEffects() {
        if (!canHover) return;

        document.querySelectorAll('.card').forEach((card) => {
            let frame = 0;
            card.addEventListener('mousemove', (e) => {
                if (frame) return;
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    card.style.setProperty('--mx', x + 'px');
                    card.style.setProperty('--my', y + 'px');
                    const rx = (y - rect.height / 2) / 16;
                    const ry = (rect.width / 2 - x) / 16;
                    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
                });
            }, { passive: true });

            card.addEventListener('mouseleave', () => {
                if (frame) { cancelAnimationFrame(frame); frame = 0; }
                card.style.transform = '';
            });
        });
    }

    initCounters();
    requestAnimationFrame(initParticles);
    initCardEffects();
})();
