$(function () {
    "use strict";

    const fruits = [
        { id: "orange", file: "Orange.webp", name: "Orange" },
        { id: "apple", file: "Apple.png", name: "Apple" },
        { id: "pear", file: "Pear.png", name: "Pear" },
        { id: "banana", file: "Banana.png", name: "Banana" },
        { id: "watermelon", file: "Watermelon.png", name: "Watermelon" }
    ];

    const storageKey = "difficultyFlingFruits";
    const codeKey = "difficultyFlingFruitCode";
    const pagesKey = "difficultyFlingVisitedPages";
    const cooldownKey = "difficultyFlingLastSpawn";

    const COOLDOWN = 2 * 60 * 1000;
    const SPAWN_CHANCE = 0.25;

    function fileURL(filename) {
        return "https://alexcraft7192sdifficultfling.fandom.com/wiki/Special:FilePath/" +
            encodeURIComponent(filename);
    }

    let collected = [];
    let visitedPages = [];

    try {
        collected = JSON.parse(sessionStorage.getItem(storageKey)) || [];
        visitedPages = JSON.parse(sessionStorage.getItem(pagesKey)) || [];
    } catch (error) {
        collected = [];
        visitedPages = [];
    }

    collected = fruits
        .filter(fruit => collected.includes(fruit.id))
        .map(fruit => fruit.id);

    function generateCode() {
        const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let code = "DF-";

        for (let i = 0; i < 8; i++) {
            code += characters.charAt(
                Math.floor(Math.random() * characters.length)
            );
        }

        return code;
    }

    const counter = document.createElement("div");

    counter.style.cssText = `
        position:fixed;
        bottom:15px;
        right:15px;
        z-index:99999;
        background:#211323;
        color:#eee0d0;
        border:2px solid #a85c22;
        border-radius:8px;
        padding:9px 13px;
        font-family:Tahoma,Verdana,sans-serif;
        font-size:13px;
        box-shadow:0 3px 12px rgba(0,0,0,0.5);
        min-width:110px;
    `;

    document.body.appendChild(counter);

    function updateCounter() {
        const fruitImage = `
            <img src="${fileURL("Fruits.png")}"
            style="width:25px;height:25px;vertical-align:middle;object-fit:contain;">
        `;

        if (collected.length >= 5) {
            let code = sessionStorage.getItem(codeKey);

            if (!code) {
                code = generateCode();
                sessionStorage.setItem(codeKey, code);
            }

            counter.innerHTML = `
                ${fruitImage}
                <b>Fruit Hunt Complete!</b>
                <div style="font-size:11px;margin-top:5px;color:#ff963d;">
                    Code: <b>${code}</b>
                </div>
            `;
        } else {
            counter.innerHTML = `
                ${fruitImage}
                <b>Fruit Hunt</b>
                <div style="font-size:11px;margin-top:4px;">
                    Fruits: ${collected.length} / 5
                </div>
            `;
        }
    }

    updateCounter();

    if (collected.length >= 5) return;

    // Identify the current wiki page.
    const currentPage = mw.config.get("wgPageName");

    // Never spawn twice on the same page during this session.
    if (visitedPages.includes(currentPage)) return;

    // Check the spawn cooldown.
    const lastSpawn = Number(sessionStorage.getItem(cooldownKey)) || 0;

    if (Date.now() - lastSpawn < COOLDOWN) return;

    // Only a 25% chance to spawn.
    if (Math.random() > SPAWN_CHANCE) return;

    const availableFruits = fruits.filter(
        fruit => !collected.includes(fruit.id)
    );

    if (!availableFruits.length) return;

    const fruit = availableFruits[
        Math.floor(Math.random() * availableFruits.length)
    ];

    // Mark this page as visited for fruit spawning.
    visitedPages.push(currentPage);

    sessionStorage.setItem(
        pagesKey,
        JSON.stringify(visitedPages)
    );

    sessionStorage.setItem(cooldownKey, String(Date.now()));

    // Create the fruit.
    const fruitElement = document.createElement("img");

    fruitElement.src = fileURL(fruit.file);
    fruitElement.alt = fruit.name;
    fruitElement.title = "Click to collect " + fruit.name + "!";

    fruitElement.style.cssText = `
        position:fixed;
        width:48px;
        height:48px;
        object-fit:contain;
        cursor:pointer;
        z-index:99998;
        transition:transform 0.15s ease,opacity 0.15s ease;
        filter:drop-shadow(0 3px 5px rgba(0,0,0,0.5));
    `;

    fruitElement.style.left = (5 + Math.random() * 85) + "%";
    fruitElement.style.top = (10 + Math.random() * 75) + "%";

    fruitElement.addEventListener("mouseenter", function () {
        fruitElement.style.transform = "scale(1.2)";
    });

    fruitElement.addEventListener("mouseleave", function () {
        fruitElement.style.transform = "scale(1)";
    });

    // Collect fruit.
    fruitElement.addEventListener("click", function () {
        if (collected.includes(fruit.id)) return;

        collected.push(fruit.id);

        sessionStorage.setItem(
            storageKey,
            JSON.stringify(collected)
        );

        fruitElement.style.transform = "scale(1.5)";
        fruitElement.style.opacity = "0";

        setTimeout(function () {
            fruitElement.remove();
            updateCounter();

            if (collected.length >= 5) {
                const code = generateCode();
                sessionStorage.setItem(codeKey, code);

                updateCounter();

                alert(
                    "🎉 YOU FOUND ALL 5 FRUITS!\n\n" +
                    "Your secret code:\n" + code
                );
            }
        }, 180);
    });

    document.body.appendChild(fruitElement);
});


/* =====================================================================
   FROZEN COILS  (all-in-one: styles + effects, no Common.css needed)
   Runs only when viewing a page that has [[Category:Coils]].
   ===================================================================== */
$(function () {
    "use strict";

    /* ---------- only on Coils pages, only when just viewing ---------- */
    var cats = mw.config.get("wgCategories") || [];
    if (cats.indexOf("Coils") === -1) return;
    if (mw.config.get("wgAction") !== "view") return;
    if (document.getElementById("frozen-snow")) return;      /* never run twice */

    var body = document.body;

    /* =================================================================
       1. STYLES (injected from here, so Common.css is not needed)
       ================================================================= */
    var css = `
/* variables + base */
body.frozen-page {
  --theme-page-text-color: #ffdf5d;
  --theme-link-color: #fff3a6;
  --theme-link-color--hover: #ffffff;
  background: #06142a !important;
  color: #ffdf5d;
}
html:has(body.frozen-page) { scrollbar-color: #7fcdf5 #0b2a49; }
body.frozen-page ::selection { background: #ffdf5d; color: #04223c; }

/* animated aurora sky */
body.frozen-page::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(60% 50% at 20% 10%, rgba(80,255,220,0.35), transparent 60%),
    radial-gradient(50% 45% at 80% 15%, rgba(120,140,255,0.38), transparent 60%),
    radial-gradient(70% 60% at 50% 100%, rgba(120,210,255,0.35), transparent 65%),
    linear-gradient(180deg, #06142a 0%, #0e2f52 55%, #1d5a86 100%);
  background-size: 140% 140%, 140% 140%, 100% 100%, 100% 100%;
  animation: frozen-aurora 18s ease-in-out infinite alternate;
}
@keyframes frozen-aurora {
  from { background-position: 0% 0%, 100% 0%, 50% 100%, 0 0; }
  to   { background-position: 100% 20%, 0% 30%, 50% 100%, 0 0; }
}

/* frost creeping in from the screen edges */
body.frozen-page::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 9990;
  pointer-events: none;
  box-shadow: inset 0 0 140px 30px rgba(200,235,255,0.55),
              inset 0 0 40px rgba(255,255,255,0.4);
}
body.frozen-blizzard::after {
  box-shadow: inset 0 0 220px 70px rgba(215,240,255,0.75),
              inset 0 0 60px rgba(255,255,255,0.6);
}

/* let the aurora show through Fandom's wrappers */
body.frozen-page .main-container,
body.frozen-page .resizable-container,
body.frozen-page .WikiaSiteWrapper,
body.frozen-page .fandom-community-header__background,
body.frozen-page .page__main,
body.frozen-page .page-content,
body.frozen-page .mw-body,
body.frozen-page .WikiaPage { background: transparent !important; }

/* frosted glass content panel */
body.frozen-page .page {
  background: linear-gradient(160deg, rgba(8,24,48,0.94), rgba(14,44,80,0.92)) !important;
  border: 1px solid rgba(150,215,255,0.6);
  border-radius: 14px;
  box-shadow: 0 0 0 1px rgba(150,215,255,0.5),
              0 0 30px rgba(140,215,255,0.55),
              0 12px 50px rgba(0,20,60,0.45),
              inset 0 0 60px rgba(120,200,255,0.18);
  color: #ffdf5d;
}
/* READABILITY: yellow text on the dark icy panel, whatever colours a page sets */
body.frozen-page .page,
body.frozen-page .page * { color: #ffdf5d !important; }

/* the wiki's own dark boxes (green content box, purple side rail, dark title bar)
   become see-through so the dark icy panel shows behind the text */
body.frozen-page .page :where(div, section, aside, header, nav, article, ul, ol, li, p, dl, dd, dt, figure, figcaption, blockquote, pre, details, summary, h1, h2, h3, h4, h5, h6, span):where(:not(.wds-dropdown__content, .wds-dropdown__content *)) {
  background: transparent !important;
  box-shadow: none !important;
  text-shadow: none;
}

/* table cells and coloured boxes get a dark background so yellow text is never lost */
body.frozen-page .page-content td,
body.frozen-page .page-content th,
body.frozen-page .page-content [style*="background"] {
  background-color: rgba(12,36,70,0.85) !important;
}
body.frozen-page .page-content th {
  background-color: rgba(25,75,125,0.92) !important;
}

/* text that sits on the dark sky outside the panel stays light */
body.frozen-page .global-footer,
body.frozen-page .global-footer *,
body.frozen-page .fandom-community-header__community-name,
body.frozen-page .fandom-community-header .wds-tabs__tab-label,
body.frozen-page .fandom-community-header .wds-tabs__tab-label a {
  color: #ffdf5d !important;
}

/* shimmering title */
body.frozen-page .page-header__title {
  background: linear-gradient(100deg, #ffb800 20%, #ffe066 40%, #fffbe0 50%, #ffe066 60%, #ffb800 80%);
  background-size: 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent !important;
  filter: drop-shadow(0 0 6px rgba(255,190,0,0.55));
  animation: frozen-shimmer 6s linear infinite;
}
@keyframes frozen-shimmer {
  from { background-position: 200% 0; }
  to   { background-position: -50% 0; }
}

/* headings, links */
body.frozen-page .page-content h2,
body.frozen-page .page-content h3,
body.frozen-page .page-content .mw-headline {
  color: #ffe98a !important;
  text-shadow: 0 0 8px rgba(255,190,0,0.5);
}
body.frozen-page .page-content h2 {
  border-bottom: 2px solid transparent !important;
  border-image: linear-gradient(90deg, #4aa8e8, #bff0ff, transparent) 1;
}
body.frozen-page .page a,
body.frozen-page .page a * { color: #fff3a6 !important; text-decoration: underline dotted rgba(255,243,166,0.6); transition: color 0.2s, text-shadow 0.2s; }
body.frozen-page .page a:hover,
body.frozen-page .page a:hover * { color: #ffffff !important; text-shadow: 0 0 8px rgba(255,200,0,0.9); }

/* the wiki's red buttons (Discuss, Save, Edit, In 1 category): white text */
body.frozen-page .page .wds-button,
body.frozen-page .page .wds-button *,
body.frozen-page .page .wds-dropdown__toggle,
body.frozen-page .page .wds-dropdown__toggle * { color: #ffffff !important; }

/* infobox rows: dark blue cells, yellow text */
body.frozen-page .portable-infobox .pi-data-label {
  background: rgba(22,70,120,0.95) !important;
  color: #ffe98a !important;
}
body.frozen-page .portable-infobox .pi-data-value {
  background: rgba(10,30,58,0.95) !important;
}

/* tables, infoboxes, images */
body.frozen-page .page-content table,
body.frozen-page .portable-infobox {
  background: rgba(10,30,58,0.9) !important;
  border: 1px solid #5aaee0 !important;
  border-radius: 8px;
  box-shadow: 0 0 14px rgba(150,215,255,0.55);
}
body.frozen-page .portable-infobox .pi-header,
body.frozen-page .portable-infobox .pi-title {
  background: linear-gradient(90deg, #12457a, #1c6aa8, #12457a) !important;
  color: #ffe98a !important;
}
body.frozen-page .page-content img { transition: filter 0.25s, transform 0.25s; }
body.frozen-page .page-content img:hover { filter: drop-shadow(0 0 10px #9fe0ff); transform: scale(1.03); }

/* snow canvas */
#frozen-snow { position: fixed; top: 0; left: 0; pointer-events: none; z-index: 9991; }

/* icicles */
#frozen-icicles { position: fixed; left: 0; top: 0; width: 100%; height: 0; z-index: 9992; pointer-events: none; }
#frozen-icicles .ice-spike {
  position: absolute;
  top: 0;
  background: linear-gradient(180deg, rgba(255,255,255,0.95), rgba(170,225,255,0.85) 60%, rgba(120,200,250,0.5));
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}
#frozen-icicles .ice-drop {
  position: absolute;
  width: 4px;
  height: 6px;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  background: rgba(190,235,255,0.95);
  opacity: 0;
  animation: frozen-drip 4s ease-in infinite;
}
@keyframes frozen-drip {
  0%   { transform: translateY(0) scaleY(0.4); opacity: 0; }
  15%  { transform: translateY(0) scaleY(1);   opacity: 1; }
  70%  { transform: translateY(90px);          opacity: 1; }
  100% { transform: translateY(130px);         opacity: 0; }
}

/* snow button (bottom-left, so it never covers the fruit counter) */
#frozen-snow-toggle {
  position: fixed;
  bottom: 16px;
  left: 16px;
  z-index: 9993;
  padding: 7px 14px;
  border: 1px solid #bfe4ff;
  border-radius: 18px;
  background: rgba(11,29,51,0.88);
  color: #e6f6ff;
  font-size: 13px;
  cursor: pointer;
  box-shadow: 0 0 12px rgba(120,210,255,0.5);
  transition: box-shadow 0.2s, transform 0.2s;
}
#frozen-snow-toggle:hover { box-shadow: 0 0 20px rgba(150,225,255,0.9); transform: translateY(-2px); }

@media (prefers-reduced-motion: reduce) {
  body.frozen-page::before,
  body.frozen-page .page-header__title,
  #frozen-icicles .ice-drop { animation: none !important; }
}
@media print {
  #frozen-snow, #frozen-icicles, #frozen-snow-toggle { display: none !important; }
  body.frozen-page::after { display: none; }
}
`;

    var styleEl = document.createElement("style");
    styleEl.id = "frozen-style";
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    body.classList.add("frozen-page");

    /* =================================================================
       2. SNOW ENGINE
       ================================================================= */
    var reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var MODES = [
        { name: "Off",      count: 0,   wind: 0,   fall: 1,   fog: 0 },
        { name: "Light",    count: 90,  wind: 0.6, fall: 1,   fog: 0 },
        { name: "Heavy",    count: 240, wind: 1.0, fall: 1.1, fog: 0 },
        { name: "Blizzard", count: 520, wind: 2.6, fall: 1.5, fog: 0.07 }
    ];

    var mode = reduceMotion ? 0 : 1;
    try {
        var saved = parseInt(localStorage.getItem("frozenSnowMode"), 10);
        if (saved >= 0 && saved < MODES.length) mode = saved;
    } catch (e) {}

    var canvas = document.createElement("canvas");
    canvas.id = "frozen-snow";
    body.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    var W = 0, H = 0, DPR = 1;

    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        canvas.style.width = W + "px";
        canvas.style.height = H + "px";
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();

    /* pre-rendered sprites (fast to draw) */
    function makeDot(size) {
        var c = document.createElement("canvas");
        c.width = c.height = size;
        var g = c.getContext("2d");
        var gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        gr.addColorStop(0, "rgba(255,255,255,1)");
        gr.addColorStop(0.4, "rgba(255,255,255,0.85)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, size, size);
        return c;
    }

    function makeCrystal(size) {
        var c = document.createElement("canvas");
        c.width = c.height = size;
        var g = c.getContext("2d");
        g.translate(size / 2, size / 2);
        g.strokeStyle = "rgba(255,255,255,0.95)";
        g.lineWidth = Math.max(1.2, size / 20);
        g.lineCap = "round";
        var R = size / 2 - 3;
        for (var i = 0; i < 6; i++) {
            g.save();
            g.rotate(i * Math.PI / 3);
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(0, -R);
            g.moveTo(0, -R * 0.55);
            g.lineTo(R * 0.24, -R * 0.82);
            g.moveTo(0, -R * 0.55);
            g.lineTo(-R * 0.24, -R * 0.82);
            g.moveTo(0, -R * 0.3);
            g.lineTo(R * 0.14, -R * 0.46);
            g.moveTo(0, -R * 0.3);
            g.lineTo(-R * 0.14, -R * 0.46);
            g.stroke();
            g.restore();
        }
        return c;
    }

    var dotSprite = makeDot(32);
    var crystalSprite = makeCrystal(64);

    /* snowflakes */
    var flakes = [];

    function newFlake(initial) {
        var z = Math.random();                 /* depth: 0 = far, 1 = near */
        return {
            x: Math.random() * W,
            y: initial ? Math.random() * H : -20,
            z: z,
            size: 3 + z * z * 15,
            vy: 0.35 + z * 1.5 + Math.random() * 0.3,
            phase: Math.random() * 6.283,
            sway: 0.3 + Math.random() * 0.8,
            crystal: z > 0.78 && Math.random() < 0.55,
            rot: Math.random() * 6.283,
            spin: (Math.random() - 0.5) * 0.03
        };
    }

    function syncCount() {
        var target = MODES[mode].count;
        while (flakes.length < target) flakes.push(newFlake(true));
        if (flakes.length > target) flakes.length = target;
    }
    syncCount();

    /* ice sparkles (mouse trail + click bursts) */
    var sparks = [];

    function burst(x, y, n, spread) {
        for (var i = 0; i < n; i++) {
            var a = Math.random() * 6.283;
            var s = Math.random() * spread + 0.4;
            sparks.push({
                x: x, y: y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s - 0.4,
                life: 1,
                decay: 0.015 + Math.random() * 0.02,
                size: 8 + Math.random() * 14
            });
        }
        if (sparks.length > 300) sparks.splice(0, sparks.length - 300);
    }

    var mouseX = W / 2;
    var lastSpark = 0;

    window.addEventListener("mousemove", function (e) {
        mouseX = e.clientX;
        var now = Date.now();
        if (mode > 0 && now - lastSpark > 45) {
            lastSpark = now;
            burst(e.clientX, e.clientY, 1, 1.1);
        }
    }, { passive: true });

    window.addEventListener("click", function (e) {
        if (mode > 0) burst(e.clientX, e.clientY, 18, 4);
    }, { passive: true });

    /* snow drifts on the ground (grow slowly, melt when snow is off) */
    var groundH = 0;
    var MAX_GROUND = 34;

    function drawGround() {
        if (groundH <= 0) return;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (var x = 0; x <= W + 10; x += 10) {
            var y = H - groundH * (0.7 + 0.2 * Math.sin(x * 0.013 + 1) + 0.1 * Math.sin(x * 0.037 + 2));
            ctx.lineTo(x, y);
        }
        ctx.lineTo(W + 10, H);
        ctx.closePath();
        var g = ctx.createLinearGradient(0, H - groundH, 0, H);
        g.addColorStop(0, "rgba(255,255,255,0.96)");
        g.addColorStop(1, "rgba(185,222,250,0.96)");
        ctx.fillStyle = g;
        ctx.fill();
    }

    /* main loop */
    var last = performance.now();
    var t = 0;
    var windSmooth = 0;

    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) { last = now; return; }

        var dt = Math.min((now - last) / 16.67, 3);
        last = now;
        t += dt;

        var m = MODES[mode];
        ctx.clearRect(0, 0, W, H);

        /* wind = mouse position + slow gusts */
        var targetWind = ((mouseX / W) - 0.5) * 2 * m.wind + Math.sin(t * 0.01) * m.wind * 0.6;
        windSmooth += (targetWind - windSmooth) * 0.02 * dt;

        if (m.fog) {
            ctx.fillStyle = "rgba(210,235,255," + m.fog + ")";
            ctx.fillRect(0, 0, W, H);
        }

        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.vy * m.fall * dt;
            f.x += (Math.sin(t * 0.02 * f.sway + f.phase) * f.sway * 0.5 +
                    windSmooth * (0.4 + f.z * 1.6)) * dt;
            f.rot += f.spin * dt;

            if (f.y > H + 20) {
                if (groundH < MAX_GROUND) groundH += 0.01;
                f.y = -20;
                f.x = Math.random() * W;
            }
            if (f.x > W + 25) f.x = -25;
            else if (f.x < -25) f.x = W + 25;

            ctx.globalAlpha = 0.35 + f.z * 0.6;

            if (f.crystal) {
                var cs = f.size * 2.6;
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.rotate(f.rot);
                ctx.drawImage(crystalSprite, -cs / 2, -cs / 2, cs, cs);
                ctx.restore();
            } else {
                var ds = f.size * 2;
                ctx.drawImage(dotSprite, f.x - ds / 2, f.y - ds / 2, ds, ds);
            }
        }

        /* ice sparkles */
        ctx.globalCompositeOperation = "lighter";
        for (var j = sparks.length - 1; j >= 0; j--) {
            var s = sparks[j];
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += 0.04 * dt;
            s.life -= s.decay * dt;
            if (s.life <= 0) { sparks.splice(j, 1); continue; }
            ctx.globalAlpha = Math.max(0, s.life) * 0.85;
            var ss = s.size * (0.5 + s.life * 0.5);
            ctx.drawImage(dotSprite, s.x - ss / 2, s.y - ss / 2, ss, ss);
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;

        /* drifts (melt away when snow is off) */
        if (mode === 0 && groundH > 0) groundH = Math.max(0, groundH - 0.15 * dt);
        drawGround();
    }
    requestAnimationFrame(frame);

    /* =================================================================
       3. ICICLES
       ================================================================= */
    var ice = document.createElement("div");
    ice.id = "frozen-icicles";
    body.appendChild(ice);

    function buildIcicles() {
        var x = 0, html = "";
        var width = window.innerWidth;
        while (x < width) {
            var w = 8 + Math.random() * 20;
            var h = 18 + Math.random() * (Math.random() < 0.2 ? 80 : 45);
            html += '<i class="ice-spike" style="left:' + x.toFixed(0) +
                    'px;width:' + w.toFixed(0) + 'px;height:' + h.toFixed(0) + 'px"></i>';
            if (Math.random() < 0.12) {
                html += '<b class="ice-drop" style="left:' + (x + w / 2 - 2).toFixed(0) +
                        'px;top:' + (h - 4).toFixed(0) +
                        'px;animation-delay:' + (Math.random() * 4).toFixed(2) + 's"></b>';
            }
            x += w * (0.55 + Math.random() * 0.3);
        }
        ice.innerHTML = html;
    }
    buildIcicles();

    var resizeTimer;
    window.addEventListener("resize", function () {
        resize();
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildIcicles, 250);
    });

    /* =================================================================
       4. SNOW BUTTON: Off -> Light -> Heavy -> Blizzard
       ================================================================= */
    var btn = document.createElement("button");
    btn.id = "frozen-snow-toggle";
    btn.type = "button";
    body.appendChild(btn);

    function updateButton() {
        btn.textContent = "\u2744 Snow: " + MODES[mode].name;
        body.classList.toggle("frozen-blizzard", MODES[mode].name === "Blizzard");
    }
    updateButton();

    btn.addEventListener("click", function (e) {
        e.stopPropagation();
        mode = (mode + 1) % MODES.length;
        try { localStorage.setItem("frozenSnowMode", String(mode)); } catch (err) {}
        syncCount();
        updateButton();
    });
});