(function () {
    'use strict';

    
    var PAGES = [
        'Ayush'
    ];

    function norm(s) { return String(s).replace(/[ _]/g, '').toLowerCase(); }
    var here = norm(mw.config.get('wgPageName'));
    var allowed = false;
    for (var i = 0; i < PAGES.length; i++) {
        if (norm(PAGES[i]) === here) { allowed = true; break; }
    }
    if (!allowed) return;

    
    if (document.getElementById('ayush-mercedes')) return;

    
    if (window.matchMedia) {
        if (window.matchMedia('(hover: none)').matches) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    }

    
    var svgMarkup = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 160" width="64" height="128" style="overflow:visible">',
        '<defs>',
        '<linearGradient id="aycBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ca6b3"/><stop offset="0.18" stop-color="#e8edf3"/><stop offset="0.5" stop-color="#ffffff"/><stop offset="0.82" stop-color="#e3e9f0"/><stop offset="1" stop-color="#949eab"/></linearGradient>',
        '<linearGradient id="aycChromeH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#58616c"/><stop offset="0.25" stop-color="#f6f9fc"/><stop offset="0.5" stop-color="#8b95a1"/><stop offset="0.75" stop-color="#ffffff"/><stop offset="1" stop-color="#525c65"/></linearGradient>',
        '<linearGradient id="aycChromeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58616c"/><stop offset="0.25" stop-color="#f6f9fc"/><stop offset="0.5" stop-color="#8b95a1"/><stop offset="0.75" stop-color="#ffffff"/><stop offset="1" stop-color="#525c65"/></linearGradient>',
        '<linearGradient id="aycGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#28466b"/><stop offset="0.55" stop-color="#0d1729"/><stop offset="1" stop-color="#060a12"/></linearGradient>',
        '<linearGradient id="aycRoof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1e222b"/><stop offset="0.5" stop-color="#0b0d12"/><stop offset="1" stop-color="#1e222b"/></linearGradient>',
        '<linearGradient id="aycBeam" gradientUnits="userSpaceOnUse" x1="0" y1="24" x2="0" y2="-48"><stop offset="0" stop-color="#e6f2ff" stop-opacity="0.65"/><stop offset="1" stop-color="#e6f2ff" stop-opacity="0"/></linearGradient>',
        '<radialGradient id="aycGlow"><stop offset="0" stop-color="#ff2424" stop-opacity="0.95"/><stop offset="1" stop-color="#ff2424" stop-opacity="0"/></radialGradient>',
        '<filter id="aycBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>',
        '</defs>',

        
        '<rect x="14" y="18" width="52" height="132" rx="20" fill="#000" opacity="0.45" filter="url(#aycBlur)"/>',

        
        '<g class="c-beams">',
        '<polygon points="15,24 26,24 38,-48 -6,-48" fill="url(#aycBeam)"/>',
        '<polygon points="54,24 65,24 86,-48 42,-48" fill="url(#aycBeam)"/>',
        '</g>',

        
        '<g class="c-fl"><rect x="11.5" y="29" width="7.5" height="22" rx="3.2" fill="#111116" stroke="#000" stroke-width="0.7"/><line class="c-tread" x1="15.2" y1="31" x2="15.2" y2="49" stroke="#2c2c37" stroke-width="5" stroke-dasharray="2.2 2.8"/></g>',
        '<g class="c-fr"><rect x="61" y="29" width="7.5" height="22" rx="3.2" fill="#111116" stroke="#000" stroke-width="0.7"/><line class="c-tread" x1="64.8" y1="31" x2="64.8" y2="49" stroke="#2c2c37" stroke-width="5" stroke-dasharray="2.2 2.8"/></g>',

        
        '<g><rect x="10.5" y="108" width="8.5" height="25" rx="3.5" fill="#111116" stroke="#000" stroke-width="0.7"/><line class="c-tread" x1="14.8" y1="110" x2="14.8" y2="131" stroke="#2c2c37" stroke-width="6" stroke-dasharray="2.2 2.8"/></g>',
        '<g><rect x="61" y="108" width="8.5" height="25" rx="3.5" fill="#111116" stroke="#000" stroke-width="0.7"/><line class="c-tread" x1="65.2" y1="110" x2="65.2" y2="131" stroke="#2c2c37" stroke-width="6" stroke-dasharray="2.2 2.8"/></g>',

        
        '<path d="M 19,17 Q 40,10 61,17 L 63,22 Q 40,15 17,22 Z" fill="#181a20" stroke="#090a0d" stroke-width="0.6"/>',

        
        '<path d="M 20,17 Q 40,10.5 60,17 C 65,20 67,27 67,38 L 65.5,56 L 65.5,98 C 67.5,107 68,122 65,134 C 63,141 56,144 40,144 C 24,144 17,141 15,134 C 12,122 12.5,107 14.5,98 L 14.5,56 L 13,38 C 13,27 15,20 20,17 Z" fill="url(#aycBody)" stroke="#7a8592" stroke-width="1.1" stroke-linejoin="round"/>',

        
        '<path d="M 14.2,58 L 14.2,98 M 65.8,58 L 65.8,98" stroke="#1b1e24" stroke-width="1.6" stroke-linecap="round"/>',

        
        '<path d="M 28,15.5 Q 40,11.5 52,15.5 L 50,19.5 Q 40,16.5 30,19.5 Z" fill="#111318" stroke="url(#aycChromeH)" stroke-width="0.9"/>',
        '<path d="M 32,15.2 L 32,18.8 M 34.7,14.5 L 34.7,18.2 M 37.3,14 L 37.3,17.8 M 40,13.8 L 40,17.6 M 42.7,14 L 42.7,17.8 M 45.3,14.5 L 45.3,18.2 M 48,15.2 L 48,18.8" stroke="url(#aycChromeV)" stroke-width="0.65"/>',

        
        '<path d="M 18,19.5 L 26,18.5 L 25,21.5 L 17.5,22.5 Z" fill="#14161c"/>',
        '<path d="M 62,19.5 L 54,18.5 L 55,21.5 L 62.5,22.5 Z" fill="#14161c"/>',

        
        '<circle cx="40" cy="21.5" r="2.7" fill="#12141a" stroke="url(#aycChromeH)" stroke-width="0.55"/>',
        '<path d="M 40,19.1 L 40,21.5 M 40,21.5 L 38,22.8 M 40,21.5 L 42,22.8" stroke="#ffffff" stroke-width="0.65" stroke-linecap="round"/>',

        
        '<path d="M 24,25 Q 40,21 56,25 L 58,64 L 22,64 Z" fill="none" stroke="#9aa5b2" stroke-width="0.65"/>',
        '<path d="M 31,29 L 30,58 M 49,29 L 50,58" fill="none" stroke="#b8c2ce" stroke-width="0.9" stroke-linecap="round"/>',
        '<path d="M 34.5,31 L 34,56 M 45.5,31 L 46,56" fill="none" stroke="#85909d" stroke-width="0.6" stroke-linecap="round"/>',
        
        '<rect x="25.5" y="39" width="3.5" height="6" rx="1" fill="#1c2026" stroke="#8d97a3" stroke-width="0.35"/>',
        '<rect x="51" y="39" width="3.5" height="6" rx="1" fill="#1c2026" stroke="#8d97a3" stroke-width="0.35"/>',

        
        '<path d="M 14.5,50 L 17.5,52 L 17.5,57 L 14.5,55 Z" fill="#181b20"/><path d="M 15.2,52.5 L 17.2,53.8 M 15.2,54.5 L 17.2,55.8" stroke="url(#aycChromeH)" stroke-width="0.5"/>',
        '<path d="M 65.5,50 L 62.5,52 L 62.5,57 L 65.5,55 Z" fill="#181b20"/><path d="M 64.8,52.5 L 62.8,53.8 M 64.8,54.5 L 62.8,55.8" stroke="url(#aycChromeH)" stroke-width="0.5"/>',

        
        '<path d="M 15.5,25.5 Q 20,20.5 26.5,22.5 Q 23.5,27 16,28.5 Z" fill="#dceeff" stroke="#6d7885" stroke-width="0.5"/>',
        '<path d="M 16.5,25 Q 20.5,21.5 25.5,23" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/>',
        '<path d="M 64.5,25.5 Q 60,20.5 53.5,22.5 Q 56.5,27 64,28.5 Z" fill="#dceeff" stroke="#6d7885" stroke-width="0.5"/>',
        '<path d="M 63.5,25 Q 59.5,21.5 54.5,23" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/>',

        
        '<path d="M 15,65 L 10.5,67.5 Q 10,69.5 12,70 L 15.5,68.5 Z" fill="url(#aycBody)" stroke="#7a8592" stroke-width="0.6"/>',
        '<path d="M 65,65 L 69.5,67.5 Q 70,69.5 68,70 L 64.5,68.5 Z" fill="url(#aycBody)" stroke="#7a8592" stroke-width="0.6"/>',

        
        '<path d="M 20,64 Q 40,57.5 60,64 L 56.5,77 Q 40,73 23.5,77 Z" fill="url(#aycGlass)" stroke="#9aa4b0" stroke-width="0.8" stroke-linejoin="round"/>',
        '<path d="M 25.5,66.2 L 33,64.8 L 30.2,74.2 L 24.8,75 Z" fill="#ffffff" opacity="0.26"/>',

        
        '<path d="M 23.5,77 Q 40,73 56.5,77 L 54.5,109 Q 40,112 25.5,109 Z" fill="url(#aycRoof)" stroke="#2c323d" stroke-width="0.7"/>',
        '<path d="M 27,81 Q 26,93 27.5,105" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1.8" stroke-linecap="round"/>',

        
        '<path d="M 18.5,68 L 22,78 L 23.5,106 L 19.5,103 Z" fill="url(#aycGlass)" stroke="#7a8592" stroke-width="0.5"/>',
        '<path d="M 61.5,68 L 58,78 L 56.5,106 L 60.5,103 Z" fill="url(#aycGlass)" stroke="#7a8592" stroke-width="0.5"/>',

        
        '<path d="M 25.5,109 Q 40,112 54.5,109 L 52.5,123 Q 40,126.5 27.5,123 Z" fill="url(#aycGlass)" stroke="#9aa4b0" stroke-width="0.7" stroke-linejoin="round"/>',

        
        '<path d="M 22,127 Q 40,131 58,127" fill="none" stroke="#85909d" stroke-width="0.7"/>',
        '<circle cx="40" cy="134.5" r="2.2" fill="none" stroke="#7a8592" stroke-width="0.55"/>',
        '<path d="M 40,132.5 L 40,134.5 M 40,134.5 L 38.4,135.6 M 40,134.5 L 41.6,135.6" stroke="#7a8592" stroke-width="0.55" stroke-linecap="round"/>',

        
        '<path d="M 24,142.5 L 56,142.5 L 54,145.5 L 26,145.5 Z" fill="#14161c"/>',
        '<rect x="26.5" y="144" width="3.5" height="2.6" rx="0.8" fill="url(#aycChromeH)" stroke="#2a2f36" stroke-width="0.35"/>',
        '<rect x="30.8" y="144" width="3.5" height="2.6" rx="0.8" fill="url(#aycChromeH)" stroke="#2a2f36" stroke-width="0.35"/>',
        '<rect x="45.7" y="144" width="3.5" height="2.6" rx="0.8" fill="url(#aycChromeH)" stroke="#2a2f36" stroke-width="0.35"/>',
        '<rect x="50" y="144" width="3.5" height="2.6" rx="0.8" fill="url(#aycChromeH)" stroke="#2a2f36" stroke-width="0.35"/>',

        
        '<path class="c-tail" d="M 18,139.5 Q 25,141.5 32,140.5 L 31.5,142.5 Q 24.5,143.5 17.5,141.2 Z" fill="#7d1515" stroke="#3b0707" stroke-width="0.35"/>',
        '<path class="c-tail" d="M 62,139.5 Q 55,141.5 48,140.5 L 48.5,142.5 Q 55.5,143.5 62.5,141.2 Z" fill="#7d1515" stroke="#3b0707" stroke-width="0.35"/>',
        '<g class="c-glow" opacity="0"><circle cx="24.5" cy="142.5" r="10" fill="url(#aycGlow)"/><circle cx="55.5" cy="142.5" r="10" fill="url(#aycGlow)"/></g>',
        '</svg>'
    ].join('');

    var S = 0.8;                         
    var CW = 80 * S, CH = 160 * S;       
    var el = document.createElement('div');
    el.id = 'ayush-mercedes';
    el.style.cssText = 'position:fixed;left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;pointer-events:none;' +
        'z-index:99999;opacity:0;transition:opacity 0.4s;transform-origin:' + (CW / 2) + 'px ' + (CH / 2) + 'px;will-change:transform;';
    el.innerHTML = svgMarkup;
    document.body.appendChild(el);

    var flEl = el.querySelector('.c-fl');
    var frEl = el.querySelector('.c-fr');
    var beamEl = el.querySelector('.c-beams');
    var glowEl = el.querySelector('.c-glow');
    var tailEls = el.querySelectorAll('.c-tail');
    var treadEls = el.querySelectorAll('.c-tread');

    
    var cv = document.createElement('canvas');
    cv.id = 'ayush-mercedes-fx';
    cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:99997;';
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

    var fx = [];                          
    function addFx(p) { if (fx.length < 320) fx.push(p); }

    function drawFx(dt) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (var i = fx.length - 1; i >= 0; i--) {
            var p = fx[i];
            p.life -= dt;
            if (p.life <= 0) { fx.splice(i, 1); continue; }
            var a = p.life / p.max;
            if (p.type === 'skid') {
                ctx.globalCompositeOperation = 'source-over';
                ctx.strokeStyle = 'rgba(10,10,12,' + (a * 0.5).toFixed(3) + ')';
                ctx.lineWidth = 3.4;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(p.x1, p.y1);
                ctx.lineTo(p.x2, p.y2);
                ctx.stroke();
            } else if (p.type === 'smoke') {
                p.x += p.vx * dt; p.y += p.vy * dt;
                p.r += 0.45 * dt;
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = 'rgba(205,205,212,' + (a * p.alpha).toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, 6.2832);
                ctx.fill();
            } else {                       
                p.x += p.vx * dt; p.y += p.vy * dt;
                var r = p.r * (0.35 + 0.65 * a);
                ctx.globalCompositeOperation = 'lighter';
                ctx.fillStyle = 'rgba(255,' + Math.floor(90 + 140 * a) + ',' + Math.floor(30 * a) + ',' + (a * 0.9).toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, 6.2832);
                ctx.fill();
            }
        }
        ctx.globalCompositeOperation = 'source-over';
    }

    
    var floaters = 0;
    function floatText(txt, px, py) {
        if (floaters > 6) return;
        var s = document.createElement('span');
        s.textContent = txt;
        s.style.cssText = 'position:fixed;left:' + px + 'px;top:' + py + 'px;pointer-events:none;z-index:99999;' +
            'font:italic bold 20px Georgia,serif;letter-spacing:2px;color:#f2d37a;opacity:1;' +
            'text-shadow:0 2px 0 #6e1218,0 0 8px rgba(0,0,0,0.7);' +
            'transition:transform 1.1s ease-out, opacity 1.1s ease-in;transform:translate(0,0);';
        document.body.appendChild(s);
        floaters++;
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                s.style.transform = 'translate(0,-46px)';
                s.style.opacity = '0';
            });
        });
        window.setTimeout(function () {
            if (s.parentNode) s.parentNode.removeChild(s);
            floaters--;
        }, 1200);
    }

    
    var RAD = Math.PI / 180;
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    function normAng(a) { while (a > 180) a -= 360; while (a < -180) a += 360; return a; }
    function now() { return new Date().getTime(); }

    var mx = 0, my = 0;
    var cx = 0, cy = 0;
    var heading = 0, velAng = 0, v = 0;
    var steer = 0;
    var seen = false;
    var treadOff = 0;
    var boost = 0, rev = 0;
    var tailLevel = 0.35, beamLevel = 0.4;
    var nextIdlePuff = 0;
    var lastTs = 0;
    var prevL = null, prevR = null;      

    var STOP = 95;                        
    var MAXV = 11;

    
    function toWorld(lx, ly) {
        var ox = (lx - 40) * S, oy = (ly - 80) * S;
        var c = Math.cos(heading * RAD), s = Math.sin(heading * RAD);
        return { x: cx + ox * c - oy * s, y: cy + ox * s + oy * c };
    }

    document.addEventListener('mousemove', function (e) {
        mx = e.clientX;
        my = e.clientY;
        if (!seen) {
            seen = true;
            cx = clamp(mx, 80, window.innerWidth - 80);
            cy = window.innerHeight + 130;             
            heading = 0; velAng = 0; v = 0;
            el.style.opacity = '1';
        }
    });

    
    document.addEventListener('mousedown', function () {
        if (!seen) return;
        boost = 70;
        rev = 45;
        floatText('VROOM!', cx - 34, cy - 70);
    });

    
    function frame(ts) {
        var dt = lastTs ? clamp((ts - lastTs) / 16.667, 0.4, 2.5) : 1;
        lastTs = ts;

        if (seen) {
            var dx = mx - cx, dy = my - cy;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var targetAng = Math.atan2(dy, dx) / RAD + 90;
            var err = normAng(targetAng - heading);

            
            var maxV = boost > 0 ? MAXV * 1.7 : MAXV;
            var want = 0;
            if (dist > STOP) {
                want = clamp((dist - STOP) * 0.07, 0, maxV);
                want *= 1 - clamp(Math.abs(err) / 150, 0, 0.7);      
            } else if (dist < 55 && Math.abs(err) < 70) {
                want = -2.4;                                          
            }
            if (boost > 0 && dist > STOP * 0.6) want = Math.max(want, maxV * 0.9);

            var accel = (boost > 0 ? 0.9 : 0.34) * dt;
            var brakeRate = 0.6 * dt;
            var vBefore = v;
            if (want > v) v = Math.min(want, v + accel);
            else v = Math.max(want, v - brakeRate);
            var braking = (want < vBefore - 0.05);

            
            var steerTarget = (Math.abs(v) > 0.2 && v > 0) ? clamp(err * 0.6, -26, 26) : 0;
            steer += (steerTarget - steer) * (1 - Math.pow(0.75, dt));
            if (v > 0.15) {
                var turn = clamp(err * 0.14, -4.5, 4.5) * clamp(v / 3, 0.25, 1.15);
                heading += turn * dt;
            }

            
            var grip = boost > 0 ? 0.1 : 0.18;
            velAng += normAng(heading - velAng) * (1 - Math.pow(1 - grip, dt));
            var slip = Math.abs(normAng(heading - velAng));
            var drifting = slip > 14 && Math.abs(v) > 3;

            
            cx += Math.sin(velAng * RAD) * v * dt;
            cy += -Math.cos(velAng * RAD) * v * dt;
            if (cx < 40 || cx > window.innerWidth - 40 || cy < 60 || cy > window.innerHeight + 140) {
                cx = clamp(cx, 40, window.innerWidth - 40);
                cy = clamp(cy, 60, window.innerHeight + 140);
                v *= 0.6;
            }

            var parked = Math.abs(v) < 0.3 && want === 0;

            
            var jx = 0, jy = 0;
            if (parked) {                                 
                jx = (Math.random() - 0.5) * 0.5;
                jy = (Math.random() - 0.5) * 0.5;
            }
            if (rev > 0) {                                
                jx += (Math.random() - 0.5) * 1.6;
                jy += (Math.random() - 0.5) * 1.6;
            }
            el.style.transform = 'translate3d(' + (cx - CW / 2 + jx) + 'px,' + (cy - CH / 2 + jy) + 'px,0) rotate(' + heading + 'deg)';

            
            flEl.setAttribute('transform', 'rotate(' + steer + ' 15.2 40)');
            frEl.setAttribute('transform', 'rotate(' + steer + ' 64.8 40)');

            
            treadOff -= (v * dt) / S * 0.9;
            for (var k = 0; k < treadEls.length; k++) {
                treadEls[k].setAttribute('stroke-dashoffset', treadOff);
            }

            
            var tailGoal = (braking || parked) ? 1 : 0.35;
            tailLevel += (tailGoal - tailLevel) * (1 - Math.pow(0.8, dt));
            glowEl.setAttribute('opacity', (tailLevel > 0.5 ? (tailLevel - 0.35) : 0).toFixed(2));
            var tailFill = tailLevel > 0.6 ? '#ff2424' : '#7d1515';
            for (var q = 0; q < tailEls.length; q++) tailEls[q].setAttribute('fill', tailFill);
            var beamGoal = parked ? 0.35 : 0.95;
            beamLevel += (beamGoal - beamLevel) * (1 - Math.pow(0.9, dt));
            beamEl.setAttribute('opacity', beamLevel.toFixed(2));

            
            var rl = toWorld(14.8, 124), rr = toWorld(65.2, 124);

            
            if (drifting || (boost > 55 && rev > 0)) {
                if (prevL && prevR) {
                    addFx({ type: 'skid', x1: prevL.x, y1: prevL.y, x2: rl.x, y2: rl.y, life: 180, max: 180 });
                    addFx({ type: 'skid', x1: prevR.x, y1: prevR.y, x2: rr.x, y2: rr.y, life: 180, max: 180 });
                }
                prevL = rl; prevR = rr;
                if (Math.random() < 0.8) {
                    var sp = Math.random() < 0.5 ? rl : rr;
                    addFx({ type: 'smoke', x: sp.x, y: sp.y, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, r: 4, life: 38, max: 38, alpha: 0.5 });
                }
            } else {
                prevL = null; prevR = null;
            }

            
            var pipeL = toWorld(30.4, 146.5), pipeR = toWorld(49.6, 146.5);
            if (boost > 0 || rev > 0) {
                var back = (heading + 180) * RAD;
                for (var f = 0; f < 2; f++) {
                    var pp = (f === 0) ? pipeL : pipeR;
                    var sp2 = 2.5 + Math.random() * 3;
                    addFx({
                        type: 'flame', x: pp.x, y: pp.y,
                        vx: Math.sin(back) * sp2 + (Math.random() - 0.5) * 1.2,
                        vy: -Math.cos(back) * sp2 + (Math.random() - 0.5) * 1.2,
                        r: 4 + Math.random() * 3, life: 14 + Math.random() * 8, max: 22
                    });
                }
            }

            
            var tm = now();
            if (parked && tm > nextIdlePuff) {
                var ip = Math.random() < 0.5 ? pipeL : pipeR;
                addFx({ type: 'smoke', x: ip.x, y: ip.y, vx: (Math.random() - 0.5) * 0.4, vy: -0.25 - Math.random() * 0.3, r: 2.5, life: 50, max: 50, alpha: 0.3 });
                nextIdlePuff = tm + 500 + Math.random() * 500;
            }

            if (boost > 0) boost -= dt;
            if (rev > 0) rev -= dt;
        }

        drawFx(dt);
        window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
})();