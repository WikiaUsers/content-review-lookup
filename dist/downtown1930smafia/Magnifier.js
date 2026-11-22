(function () {
    'use strict';

    var PAGES = [
        'Crime_Investigation_Department_(CID)'
    ];

    if (PAGES.indexOf(mw.config.get('wgPageName')) === -1) return;

    if (document.getElementById('ayush-magnifier')) return;

    if (window.matchMedia) {
        if (window.matchMedia('(hover: none)').matches) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    }

    var svgMarkup = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" width="72" height="72" style="overflow:visible">',
        '<defs>',
        '<linearGradient id="amgRing" x1="0" y1="0" x2="1" y2="1">',
        '<stop offset="0" stop-color="#fff1b8"/><stop offset="0.5" stop-color="#d4af37"/><stop offset="1" stop-color="#7a5a12"/>',
        '</linearGradient>',
        '<radialGradient id="amgGlass" cx="0.35" cy="0.3" r="0.9">',
        '<stop offset="0" stop-color="#cfe9ff" stop-opacity="0.38"/><stop offset="1" stop-color="#6fa8dc" stop-opacity="0.10"/>',
        '</radialGradient>',
        '<linearGradient id="amgHandle" x1="0" y1="0" x2="1" y2="0">',
        '<stop offset="0" stop-color="#2b1a12"/><stop offset="0.5" stop-color="#6a4429"/><stop offset="1" stop-color="#1c110b"/>',
        '</linearGradient>',
        '<clipPath id="amgClip"><circle cx="28" cy="28" r="19"/></clipPath>',
        '</defs>',
        '<g transform="rotate(-45 28 28)">',
        '<rect x="24.5" y="47" width="7" height="25" rx="3.5" fill="url(#amgHandle)" stroke="#120a06" stroke-width="0.8"/>',
        '<rect x="23" y="46" width="10" height="6" rx="2" fill="url(#amgRing)" stroke="#5c430d" stroke-width="0.8"/>',
        '</g>',
        '<circle cx="28" cy="28" r="20" fill="url(#amgGlass)" stroke="url(#amgRing)" stroke-width="5"/>',
        '<circle cx="28" cy="28" r="17.4" fill="none" stroke="rgba(0,0,0,0.35)" stroke-width="1"/>',
        '<path d="M 14,22 A 15,15 0 0 1 24,13" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>',
        '<g clip-path="url(#amgClip)">',
        '<rect x="-30" y="0" width="10" height="60" fill="#ffffff" opacity="0.35" transform="rotate(25 28 28)">',
        '<animate attributeName="x" values="-30;-30;70" keyTimes="0;0.6;1" dur="4s" repeatCount="indefinite"/>',
        '</rect>',
        '</g>',
        '</svg>'
    ].join('');

    var el = document.createElement('div');
    el.id = 'ayush-magnifier';
    el.style.cssText = 'position:fixed;left:0;top:0;width:72px;height:72px;pointer-events:none;' +
        'z-index:99999;opacity:0;transition:opacity 0.3s;transform-origin:28px 28px;will-change:transform;' +
        'filter:drop-shadow(0 6px 6px rgba(0,0,0,0.45));';
    el.innerHTML = svgMarkup;
    document.body.appendChild(el);

    var cv = document.createElement('canvas');
    cv.id = 'ayush-magnifier-dust';
    cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:99998;';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');

    function resize() {
        var d = window.devicePixelRatio || 1;
        cv.width = window.innerWidth * d;
        cv.height = window.innerHeight * d;
        cv.style.width = window.innerWidth + 'px';
        cv.style.height = window.innerHeight + 'px';
        ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var colors = ['#fff1b8', '#f2d37a', '#d4af37', '#ffe9a0'];
    var particles = [];

    function emit(px, py, vx, vy, size) {
        if (particles.length > 140) return;
        particles.push({
            x: px, y: py, vx: vx, vy: vy,
            size: size,
            life: 38 + Math.random() * 22,
            max: 60,
            c: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    function drawParticles() {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (var i = particles.length - 1; i >= 0; i--) {
            var p = particles[i];
            p.life -= 1;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.97;
            p.vy = p.vy * 0.97 + 0.03;
            ctx.globalAlpha = Math.min(1, p.life / 30);
            ctx.fillStyle = p.c;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y - p.size);
            ctx.lineTo(p.x + p.size * 0.6, p.y);
            ctx.lineTo(p.x, p.y + p.size);
            ctx.lineTo(p.x - p.size * 0.6, p.y);
            ctx.closePath();
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    var tx = -200, ty = -200;
    var x = -200, y = -200;
    var vx = 0, vy = 0;
    var t = 0, pulse = 0;
    var seen = false;

    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    document.addEventListener('mousemove', function (e) {
        tx = e.clientX;
        ty = e.clientY;
        if (!seen) {
            seen = true;
            x = tx;
            y = ty;
        }
        el.style.opacity = '1';
    });

    document.documentElement.addEventListener('mouseleave', function () {
        el.style.opacity = '0';
    });
    document.documentElement.addEventListener('mouseenter', function () {
        if (seen) el.style.opacity = '1';
    });

    document.addEventListener('mousedown', function () {
        if (!seen) return;
        pulse = 1;
        for (var i = 0; i < 16; i++) {
            var a = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
            var s = 1.5 + Math.random() * 2.5;
            emit(tx, ty, Math.cos(a) * s, Math.sin(a) * s, 2 + Math.random() * 2);
        }
    });

    function frame() {
        t += 0.05;

        vx = (vx + (tx - x) * 0.14) * 0.72;
        vy = (vy + (ty - y) * 0.14) * 0.72;
        x += vx;
        y += vy;

        var speed = Math.sqrt(vx * vx + vy * vy);

        var tilt = clamp(vx * 1.6, -30, 30) + Math.sin(t) * 3;
        var scale = 1 + Math.min(speed * 0.006, 0.12) - pulse * 0.18;
        pulse *= 0.85;

        el.style.transform = 'translate3d(' + (x - 28) + 'px,' + (y - 28) + 'px,0) rotate(' + tilt + 'deg) scale(' + scale + ')';

        if (speed > 3 && Math.random() < 0.7) {
            emit(
                x + (Math.random() - 0.5) * 16,
                y + (Math.random() - 0.5) * 16,
                (Math.random() - 0.5) * 0.8 - vx * 0.05,
                (Math.random() - 0.5) * 0.8 - vy * 0.05,
                1.5 + Math.random() * 2
            );
        }

        drawParticles();
        window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
})();