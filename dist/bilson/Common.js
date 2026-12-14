/* === BILSON WIKI PAGE EFFECTS === */

/* ============================================================
   SINFULLVERSE CATEGORY TAGGING
   Adds .sinfullverse-page to <body> on ANY page in the
   "Sinfullverse" category (not just the page literally named
   "Sin"), so the CSS can theme the whole category at once.
   This must run before the CSS below relies on the class, but
   since CSS is loaded separately and re-evaluates automatically,
   the only real requirement is that this runs on page load.
   ============================================================ */
(function () {
    var cats = mw.config.get('wgCategories') || [];
    var lowerCats = cats.map(function (c) { return c.toLowerCase(); });
    // Checks both "Sinfullverse" and "SinfullVerse" (and any other
    // casing) by comparing lowercase, since the wiki uses both
    // spellings inconsistently across pages.
    if (lowerCats.indexOf('sinfullverse') !== -1) {
        document.body.classList.add('sinfullverse-page');
    }
})();

/* ============================================================
   SIN PAGE
   Triggers on the page literally named "Sin" OR any page tagged
   with the Sinfullverse category — so this can't silently do
   nothing just because the category tag changed.
   ============================================================ */
(function () {
    var isSinPage = mw.config.get('wgPageName') === 'Sin';
    var cats = mw.config.get('wgCategories') || [];
    var lowerCats = cats.map(function (c) { return c.toLowerCase(); });
    var isSinfullverseCat = lowerCats.indexOf('sinfullverse') !== -1;
    if (!isSinPage && !isSinfullverseCat) return;

    /* Swap community header icon/wordmark <img> to Sinpage.png
       (new global nav uses a real <img>, not a CSS background)
       Replace the placeholder URL below with your real uploaded
       sinpage.png URL before using. */
    var sinIconUrl = 'https://static.wikia.nocookie.net/bilson/images/X/XX/Sinpage.png';
    function swapSinIcons() {
        document.querySelectorAll(
            '.wds-community-header__wordmark img, .fandom-community-header img.wds-community-header__logo, a.wiki-beacon img'
        ).forEach(function (img) {
            if (img.src !== sinIconUrl) img.src = sinIconUrl;
        });
    }
    swapSinIcons();
    // Header can render async on Fandom's newer skin — watch for it
    var sinIconObserver = new MutationObserver(swapSinIcons);
    sinIconObserver.observe(document.body, { childList: true, subtree: true });

    var style = document.createElement('style');
    style.textContent = [
        '.sin-flicker{animation:sinFlicker 4s infinite}',
        '@keyframes sinFlicker{0%,95%,100%{opacity:1}96%{opacity:0.1}97%{opacity:0.9}98%{opacity:0.2}99%{opacity:1}}',
        '.sin-glitch{position:relative;display:inline-block}',
        '.sin-glitch::before,.sin-glitch::after{content:attr(data-text);position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none}',
        '.sin-glitch::before{color:#ff0000;animation:sinGlitchTop 3s infinite;clip-path:polygon(0 0,100% 0,100% 35%,0 35%);transform:translateX(-3px)}',
        '.sin-glitch::after{color:#00ffff;animation:sinGlitchBottom 3s infinite;clip-path:polygon(0 65%,100% 65%,100% 100%,0 100%);transform:translateX(3px)}',
        '@keyframes sinGlitchTop{0%,80%,100%{transform:translateX(0);opacity:0}81%{transform:translateX(-4px);opacity:0.8}83%{transform:translateX(4px);opacity:0.5}85%{transform:translateX(0);opacity:0}}',
        '@keyframes sinGlitchBottom{0%,85%,100%{transform:translateX(0);opacity:0}86%{transform:translateX(3px);opacity:0.7}88%{transform:translateX(-3px);opacity:0.4}90%{transform:translateX(0);opacity:0}}',
        '.sin-pulse-text{animation:sinPulse 2.5s ease-in-out infinite}',
        '@keyframes sinPulse{0%,100%{text-shadow:0 0 4px #8b0000}50%{text-shadow:0 0 18px #ff0000,0 0 30px #8b0000}}',
        '.sin-scanline{position:relative;overflow:hidden}',
        '.sin-scanline::after{content:"";position:absolute;top:-100%;left:0;width:100%;height:3px;background:rgba(139,0,0,0.4);animation:sinScan 6s linear infinite;pointer-events:none}',
        '@keyframes sinScan{0%{top:-5%}100%{top:105%}}',
        '.sin-shake:hover{animation:sinShake 0.4s ease-in-out}',
        '@keyframes sinShake{0%,100%{transform:translateX(0)}15%{transform:translateX(-4px) rotate(-0.5deg)}30%{transform:translateX(4px) rotate(0.5deg)}45%{transform:translateX(-3px)}60%{transform:translateX(3px)}75%{transform:translateX(-2px)}}',
        '.sin-threat-blink{animation:sinThreatBlink 1.2s step-start infinite}',
        '@keyframes sinThreatBlink{0%,100%{opacity:1;color:#ff4444}50%{opacity:0.3;color:#8b0000}}',
        '.sin-redact{background-color:#8b0000;color:#8b0000;cursor:pointer;border-radius:2px;padding:0 3px;transition:background-color 0.3s,color 0.3s}',
        '.sin-redact:hover{background-color:transparent;color:#c0392b}',
        '.sin-typing::after{content:"|";animation:sinBlink 1s step-start infinite}',
        '@keyframes sinBlink{50%{opacity:0}}',
        '.sin-vhs{animation:sinVHS 8s infinite}',
        '@keyframes sinVHS{0%,93%,100%{filter:none;transform:none}94%{filter:hue-rotate(90deg) saturate(3);transform:skewX(1deg)}95%{filter:none;transform:skewX(-1deg)}96%{filter:saturate(0) brightness(2);transform:none}97%{filter:none}}'
    ].join('');
    document.head.appendChild(style);

    var audio = document.createElement('audio');
    audio.src = 'https://static.wikia.nocookie.net/bilson/images/f/fd/Sin.mp3/revision/latest?cb=20260610192951';
    audio.loop = true;
    audio.volume = 0.6;
    audio.addEventListener('pause', function () { setTimeout(function () { audio.play(); }, 10); });
    audio.addEventListener('volumechange', function () {
        if (audio.volume !== 0.6) audio.volume = 0.6;
        if (audio.muted) audio.muted = false;
    });
    var sinStarted = false;
    function sinStartAudio() {
        if (sinStarted) return; sinStarted = true;
        audio.play().catch(function () { sinStarted = false; });
    }
    document.addEventListener('click', sinStartAudio);
    document.addEventListener('keydown', sinStartAudio);
    document.addEventListener('scroll', sinStartAudio);
    document.addEventListener('mousemove', sinStartAudio);
    document.body.appendChild(audio);

    var whispers = [
        'he already knows you\'re here.','you shouldn\'t have opened this.',
        'he\'s been notified.','close the tab. now.','too late.',
        'he doesn\'t forget faces.','you were logged.','why did you look?',
        'he can see this screen.','you were warned.','there is no safe distance.',
        'he remembered your name.','the records have your name now.',
        'he let them go. he won\'t let you.','you were counted.',
    ];
    var whisperEl = document.createElement('div');
    whisperEl.id = 'sin-whisper';
    whisperEl.setAttribute('style',
        'position:fixed !important;bottom:30px !important;right:30px !important;' +
        'z-index:2147483647 !important;color:#8b0000 !important;font-family:Georgia,serif !important;' +
        'font-size:14px !important;font-style:italic !important;letter-spacing:2px !important;' +
        'pointer-events:none !important;max-width:240px !important;text-align:right !important;' +
        'line-height:1.4 !important;opacity:0;transition:opacity 1.2s ease !important;' +
        'text-shadow:0 0 8px #8b0000 !important;'
    );
    document.body.appendChild(whisperEl);
    function showSinWhisper() {
        whisperEl.textContent = whispers[Math.floor(Math.random() * whispers.length)];
        whisperEl.style.setProperty('opacity', '1', 'important');
        setTimeout(function () { whisperEl.style.setProperty('opacity', '0', 'important'); }, 3500);
        setTimeout(showSinWhisper, Math.random() * 15000 + 10000);
    }
    setTimeout(showSinWhisper, 5000);

    var sinTitle = document.getElementById('firstHeading');
    if (sinTitle) {
        var origSinTitle = sinTitle.textContent;
        setInterval(function () {
            if (Math.random() < 0.15) {
                sinTitle.textContent = origSinTitle.split('').map(function (c) {
                    return Math.random() < 0.2 ? String.fromCharCode(c.charCodeAt(0) + Math.floor(Math.random() * 6 - 3)) : c;
                }).join('');
                setTimeout(function () { sinTitle.textContent = origSinTitle; }, 150);
            }
        }, 3000);
    }

    var sinDots = [];
    document.addEventListener('mousemove', function (e) {
        var dot = document.createElement('div');
        dot.setAttribute('style',
            'position:fixed !important;width:4px !important;height:4px !important;' +
            'border-radius:50% !important;background:#8b0000 !important;pointer-events:none !important;' +
            'z-index:2147483646 !important;opacity:0.7;transition:opacity 0.6s;' +
            'top:' + e.clientY + 'px !important;left:' + e.clientX + 'px !important;'
        );
        document.body.appendChild(dot);
        sinDots.push(dot);
        setTimeout(function () {
            dot.style.setProperty('opacity', '0', 'important');
            setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 600);
        }, 100);
        if (sinDots.length > 30) { var old = sinDots.shift(); if (old.parentNode) old.parentNode.removeChild(old); }
    });

    /* --------------------------------------------------------
       FEAR EFFECTS
       -------------------------------------------------------- */

    /* Breathing vignette */
    var vignette = document.createElement('div');
    vignette.className = 'sin-vignette';
    document.body.appendChild(vignette);

    /* Recording indicator */
    var recIndicator = document.createElement('div');
    recIndicator.className = 'sin-rec-indicator';
    recIndicator.innerHTML = '<span class="sin-rec-dot"></span><span>REC &middot; YOU ARE BEING OBSERVED</span>';
    document.body.appendChild(recIndicator);

    /* Static/interference burst — fires occasionally, single quick
       flash, never sustained or repeating fast enough to strobe */
    var staticBurst = document.createElement('div');
    staticBurst.className = 'sin-static-burst';
    document.body.appendChild(staticBurst);
    function triggerStaticBurst() {
        staticBurst.classList.add('sin-active');
        setTimeout(function () { staticBurst.classList.remove('sin-active'); }, 180);
        setTimeout(triggerStaticBurst, Math.random() * 20000 + 15000);
    }
    setTimeout(triggerStaticBurst, 8000);

    /* Ghost cursor — lags behind the real cursor, slowly drifting
       toward it, then holding briefly before fading */
    var ghost = document.createElement('div');
    ghost.className = 'sin-ghost-cursor';
    ghost.style.opacity = '0';
    document.body.appendChild(ghost);
    var ghostActive = false;
    function releaseGhost(x, y) {
        if (ghostActive) return;
        ghostActive = true;
        var offsetX = (Math.random() - 0.5) * 220;
        var offsetY = (Math.random() - 0.5) * 220;
        ghost.style.transition = 'none';
        ghost.style.left = (x + offsetX) + 'px';
        ghost.style.top = (y + offsetY) + 'px';
        ghost.style.opacity = '0.7';
        requestAnimationFrame(function () {
            ghost.style.transition = 'left 1.4s cubic-bezier(0.2,0.8,0.2,1), top 1.4s cubic-bezier(0.2,0.8,0.2,1), opacity 0.6s';
            ghost.style.left = x + 'px';
            ghost.style.top = y + 'px';
        });
        setTimeout(function () {
            ghost.style.opacity = '0';
            ghostActive = false;
        }, 1800);
    }
    var lastMouseX = 0, lastMouseY = 0;
    document.addEventListener('mousemove', function (e) {
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
    });
    setInterval(function () {
        if (Math.random() < 0.25) releaseGhost(lastMouseX, lastMouseY);
    }, 12000);

    /* Scroll-triggered message near the bottom of the page */
    var endMsg = document.createElement('div');
    endMsg.className = 'sin-endmsg';
    endMsg.textContent = 'you made it this far. he noticed.';
    var contentRoot = document.getElementById('mw-content-text') || document.getElementById('content');
    if (contentRoot) contentRoot.appendChild(endMsg);
    var endMsgShown = false;
    window.addEventListener('scroll', function () {
        if (endMsgShown) return;
        var scrollBottom = window.innerHeight + window.scrollY;
        var pageHeight = document.body.scrollHeight;
        if (scrollBottom >= pageHeight - 200) {
            endMsg.classList.add('sin-visible');
            endMsgShown = true;
        }
    });
})();

/* ============================================================
   GL4!TCH PAGE — FULL SCRIPT
   In MediaWiki:Common.js, DELETE both older GL4!TCH blocks:
     1) the one headed "GL4!TCH PAGE" (epilepsy banner, #gl-flash,
        slice glitch, mouse trail)
     2) the one headed "GL4!TCH PAGE — WORD GLITCH EFFECTS"
   then paste this whole file in their place.

   Pairs with the GL4!TCH CSS block.

   GL4!TCH page only:   warning banner, sound (with a mute button),
                        rare soft color flash, screen slice glitch.
   Also on any page in Category:GL4!TCHverse:
                        theme class, title glitch, cursor trail,
                        scan lines, and the word effects.

   Word effects fire at random times on random visible text:
     scramble letters, shuffle word order, zalgo, stutter, reverse,
     stretch, shrink, delete, add words, grab text and images from
     random other pages. Every change reverts itself after a few seconds.
   ============================================================ */
(function () {
  'use strict';

  var pageName = mw.config.get('wgPageName');
  var cats = mw.config.get('wgCategories') || [];
  var isMain = pageName === 'GL4!TCH';
  if (!isMain && cats.indexOf('GL4!TCHverse') === -1) return;

  /* ---------- settings ---------- */
  var AUDIO_FILE = 'GL4!TCHsound.mp3'; // File: name on the wiki
  var AUDIO_FALLBACK = 'https://static.wikia.nocookie.net/bilson/images/GL4!TCHsound.mp3';
  var AUDIO_VOLUME = 0.7;
  var MAX_ACTIVE = 10; // most word effects alive at once

  /* ---------- helpers ---------- */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var COLORS = ['#00ff41', '#ff00ff', '#00ffff'];

  /* ============================================================
     SETUP
     ============================================================ */
  $(function () {
    document.body.classList.add('gl4-page');

    var titleHost = document.querySelector('.page-header__title') || document.getElementById('firstHeading');
    var titleNode = titleHost ? (titleHost.querySelector('.mw-page-title-main') || titleHost) : null;
    var titleOrig = titleNode ? titleNode.textContent : '';
    if (titleHost) titleHost.setAttribute('data-text', titleOrig);

    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (isMain) buildWarning();
    if (reduceMotion) return;

    buildOverlays();
    cursorTrail();
    if (titleNode) titleGlitch(titleNode, titleOrig);
    if (isMain) {
      audioSystem();
      softFlash();
      sliceGlitch();
    }
    wordEffects();
  });

  /* ============================================================
     WARNING BANNER
     ============================================================ */
  function buildWarning() {
    var warn = el('div');
    warn.id = 'gl-epilepsy';
    warn.innerHTML = '⚠ EPILEPSY WARNING ⚠ &nbsp;&nbsp; THIS PAGE CONTAINS FLASHING LIGHTS AND INTENSE VISUAL EFFECTS &nbsp;&nbsp; ⚠ EPILEPSY WARNING ⚠';
    var close = el('span', 'gl4-warn-close', '✕');
    close.title = 'Dismiss';
    close.addEventListener('click', function () {
      warn.remove();
      document.body.style.paddingTop = '';
    });
    warn.appendChild(close);
    document.body.insertBefore(warn, document.body.firstChild);
    document.body.style.paddingTop = '50px';
  }

  /* ============================================================
     OVERLAYS: scanlines + slow scan bar
     ============================================================ */
  function buildOverlays() {
    document.body.appendChild(el('div', 'gl4-lines'));
    document.body.appendChild(el('div', 'gl4-scan'));
  }

  /* ============================================================
     AUDIO (starts on first interaction, has a mute button)
     ============================================================ */
  function audioSystem() {
    var audio = document.createElement('audio');
    audio.loop = true;
    audio.volume = AUDIO_VOLUME;
    audio.preload = 'none';
    document.body.appendChild(audio);

    // Resolve the real file URL through the API (same trick as the
    // {{Audio}} player), fall back to the direct link
    $.getJSON(mw.util.wikiScript('api'), {
      action: 'query', titles: 'File:' + AUDIO_FILE,
      prop: 'imageinfo', iiprop: 'url', format: 'json'
    }).done(function (d) {
      var pages = (d.query && d.query.pages) || {};
      var p = pages[Object.keys(pages)[0]];
      audio.src = (p && p.imageinfo && p.imageinfo[0].url) || AUDIO_FALLBACK;
    }).fail(function () {
      audio.src = AUDIO_FALLBACK;
    });

    var started = false;
    function start() {
      if (started || !audio.src) return;
      started = true;
      audio.play().catch(function () { started = false; });
    }
    ['click', 'keydown', 'scroll', 'mousemove'].forEach(function (ev) {
      document.addEventListener(ev, start, { passive: true });
    });

    var btn = el('button', 'gl4-mute', '🔊');
    btn.title = 'Toggle sound';
    btn.addEventListener('click', function () {
      audio.muted = !audio.muted;
      btn.textContent = audio.muted ? '🔇' : '🔊';
      if (!audio.muted && audio.paused && audio.src) {
        started = true;
        audio.play().catch(function () {});
      }
    });
    document.body.appendChild(btn);
  }

  /* ============================================================
     RARE SOFT FLASH: one color wash every 7-16 seconds,
     low opacity, fades in and out. Never a burst or a strobe.
     ============================================================ */
  function softFlash() {
    var f = el('div', 'gl4-flash');
    document.body.appendChild(f);
    (function next() {
      setTimeout(function () {
        if (!document.hidden) {
          f.style.background = pick(COLORS);
          f.style.opacity = String(rand(0.12, 0.28));
          setTimeout(function () { f.style.opacity = '0'; }, 170);
        }
        next();
      }, rand(7000, 16000));
    })();
  }

  /* ============================================================
     SLICE GLITCH: two colored bars plus a short sideways shift
     of the article, in three slow-ish steps, every 5-12 seconds.
     No brightness spikes.
     ============================================================ */
  function sliceGlitch() {
    var contentEl = document.getElementById('mw-content-text') || document.body;

    function run() {
      if (document.hidden) { setTimeout(run, 5000); return; }

      var bars = [0, 1].map(function () {
        var b = el('div', 'gl4-slice');
        b.style.top = rand(5, 80) + 'vh';
        b.style.height = rand(6, 22) + 'vh';
        b.style.background = pick(COLORS);
        b.style.transform = 'translateX(' + rand(-30, 30) + 'px)';
        document.body.appendChild(b);
        return b;
      });

      var origTransform = contentEl.style.transform;
      var origFilter = contentEl.style.filter;
      var steps = [
        { t: 'translateX(' + Math.round(rand(-14, 14)) + 'px)', f: 'hue-rotate(' + Math.round(rand(0, 360)) + 'deg) saturate(3)' },
        { t: 'translateX(' + Math.round(rand(-18, 18)) + 'px) skewX(' + Math.round(rand(-2, 2)) + 'deg)', f: 'hue-rotate(' + Math.round(rand(0, 360)) + 'deg) saturate(4)' },
        { t: origTransform, f: origFilter }
      ];
      var i = 0;
      (function nextStep() {
        if (i >= steps.length) {
          contentEl.style.transform = origTransform;
          contentEl.style.filter = origFilter;
          bars.forEach(function (b) { b.remove(); });
          setTimeout(run, rand(5000, 12000));
          return;
        }
        contentEl.style.transform = steps[i].t;
        contentEl.style.filter = steps[i].f;
        i++;
        setTimeout(nextStep, rand(100, 180));
      })();
    }
    setTimeout(run, 2500);
  }

  /* ============================================================
     TITLE GLITCH: now and then a few letters turn into blocks
     ============================================================ */
  function titleGlitch(node, orig) {
    var chars = '▓░▒█▄▀■□▪▫◆◇○●◉⚠⚡✕✗';
    setInterval(function () {
      if (document.hidden || Math.random() > 0.25) return;
      node.textContent = orig.split('').map(function (c) {
        return Math.random() < 0.35 ? chars.charAt(Math.floor(Math.random() * chars.length)) : c;
      }).join('');
      setTimeout(function () { node.textContent = orig; }, 140);
    }, 1800);
  }

  /* ============================================================
     CURSOR TRAIL
     ============================================================ */
  function cursorTrail() {
    var dots = [];
    document.addEventListener('mousemove', function (e) {
      var dot = el('div', 'gl4-dot');
      var col = pick(COLORS);
      dot.style.background = col;
      dot.style.boxShadow = '0 0 4px ' + col;
      dot.style.top = e.clientY + 'px';
      dot.style.left = e.clientX + 'px';
      document.body.appendChild(dot);
      dots.push(dot);
      setTimeout(function () {
        dot.style.opacity = '0';
        setTimeout(function () { dot.remove(); }, 500);
      }, 80);
      if (dots.length > 40) dots.shift().remove();
    });
  }

  /* ============================================================
     WORD EFFECTS
     ============================================================ */
  function wordEffects() {
    var POOL = [
      'ERROR', 'NULL', 'undefined', '0x00', '404', '▓▓▓', '█', 'SEGFAULT', 'NaN',
      'REBOOT', 'FATAL', 'glitch', 'stack overflow', '∅', 'DATA EXPUNGED', 'Sin',
      'Bildo', 'F̷A̸T̷A̸L̷', 'm̷i̷s̷s̷i̷n̷g̷', 'FILE CORRUPTED', 'N̵O̷ ̸E̵R̷R̸O̵R̷S̸', '01001110',
      'were you looking?', 'it forgot', 'again', 'not here', 'always here'
    ];
    var COMB = ['\u0300', '\u0301', '\u0302', '\u0303', '\u0308', '\u0315', '\u0334', '\u0335', '\u0336', '\u0337', '\u0338', '\u033f', '\u0346'];
    var active = 0;

    /* ---- text stolen from other pages ---- */
    var snips = [];
    function loadSnips() {
      $.getJSON(mw.util.wikiScript('api'), {
        action: 'query', format: 'json', generator: 'random',
        grnnamespace: 0, grnlimit: 15,
        prop: 'extracts|pageimages',
        exintro: 1, explaintext: 1, exsentences: 2, exlimit: 'max',
        piprop: 'thumbnail', pithumbsize: 140
      }).done(function (d) {
        var pages = (d.query && d.query.pages) || {};
        Object.keys(pages).forEach(function (k) {
          var p = pages[k];
          var t = (p.extract || '').replace(/\s+/g, ' ').trim();
          snips.push({
            title: p.title,
            words: (t || p.title).split(' '),
            img: p.thumbnail && p.thumbnail.source
          });
        });
        if (snips.length > 80) snips.splice(0, snips.length - 80);
      });
    }
    loadSnips();
    setInterval(loadSnips, 60000);

    /* ---- picking where to strike ---- */
    var TARGETS = [
      ['#mw-content-text .mw-parser-output', 7],
      ['.fandom-community-header__local-navigation', 1],
      ['.page__right-rail', 1],
      ['.page-header__categories', 1]
    ];
    function pickTarget() {
      var total = 0, i;
      for (i = 0; i < TARGETS.length; i++) total += TARGETS[i][1];
      var r = Math.random() * total;
      for (i = 0; i < TARGETS.length; i++) {
        r -= TARGETS[i][1];
        if (r <= 0) return document.querySelector(TARGETS[i][0]);
      }
      return null;
    }
    function textNodes(root) {
      var out = [], n;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
      while ((n = w.nextNode())) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.nodeName)) continue;
        if (p.closest && p.closest('.gl4-fx')) continue;
        if (n.nodeValue.replace(/\s+/g, '').length < 4) continue;
        out.push(n);
      }
      return out;
    }
    function inViewport(node) {
      var p = node.parentNode;
      if (!p || !p.getBoundingClientRect) return false;
      var r = p.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
    }
    function pickNode() {
      var root = pickTarget();
      if (!root) return null;
      var nodes = textNodes(root);
      if (!nodes.length) return null;
      for (var tries = 0; tries < 25; tries++) {
        var n = pick(nodes);
        if (inViewport(n)) return n;
      }
      return null;
    }

    /* ---- word helpers ---- */
    function tokenize(text) { return text.split(/(\s+)/); }
    function wordIdx(tk) {
      var r = [];
      for (var i = 0; i < tk.length; i++) if (tk[i].trim()) r.push(i);
      return r;
    }
    function chooseSome(idx, max) {
      var set = {}, k = 1 + Math.floor(Math.random() * max);
      for (var i = 0; i < k; i++) set[pick(idx)] = true;
      return set;
    }
    function scrambleWord(w) { return shuffle(w.split('')).join(''); }
    function zalgoWord(w) {
      return w.split('').map(function (c) {
        var n = 1 + Math.floor(Math.random() * 3), s = c;
        while (n--) s += pick(COMB);
        return s;
      }).join('');
    }
    function render(wrap, tk, fn) {
      for (var i = 0; i < tk.length; i++) {
        var out = fn(i, tk[i]);
        if (out === null || out === undefined) continue;
        if (typeof out === 'string') wrap.appendChild(document.createTextNode(out));
        else if (Array.isArray(out)) out.forEach(function (o) {
          wrap.appendChild(typeof o === 'string' ? document.createTextNode(o) : o);
        });
        else wrap.appendChild(out);
      }
    }
    function stolenFragment(s) {
      var len = 2 + Math.floor(Math.random() * 6);
      var start = Math.floor(Math.random() * Math.max(1, s.words.length - len));
      return s.words.slice(start, start + len).join(' ');
    }

    /* ---- the effects ---- */
    var EFFECTS = {
      scramble: function (text, wrap) {
        var tk = tokenize(text), idx = wordIdx(tk);
        if (Math.random() < 0.3 && idx.length > 2) {
          // shuffle word ORDER
          var words = shuffle(idx.map(function (i) { return tk[i]; }));
          idx.forEach(function (i, n) { tk[i] = words[n]; });
          wrap.textContent = tk.join('');
          return;
        }
        var set = chooseSome(idx, 4);
        render(wrap, tk, function (i, t) { return set[i] ? scrambleWord(t) : t; });
      },
      zalgo: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 3);
        render(wrap, tk, function (i, t) { return set[i] ? zalgoWord(t) : t; });
      },
      stutter: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 2);
        render(wrap, tk, function (i, t) {
          return set[i] ? [t, '-', t, '-', t] : t;
        });
      },
      reverse: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 3);
        render(wrap, tk, function (i, t) { return set[i] ? t.split('').reverse().join('') : t; });
      },
      stretch: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 3);
        render(wrap, tk, function (i, t) {
          return set[i] ? el('span', Math.random() < 0.5 ? 'gl4-stretch-x' : 'gl4-stretch-y', t) : t;
        });
      },
      shrink: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 4);
        render(wrap, tk, function (i, t) { return set[i] ? el('span', 'gl4-shrink', t) : t; });
      },
      del: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 4);
        var hide = Math.random() < 0.6; // hide keeps layout, otherwise really remove
        render(wrap, tk, function (i, t) {
          if (!set[i]) return t;
          return hide ? el('span', 'gl4-gone', t) : '';
        });
      },
      add: function (text, wrap) {
        var tk = tokenize(text), set = chooseSome(wordIdx(tk), 2);
        render(wrap, tk, function (i, t) {
          if (!set[i]) return t;
          return [t, ' ', el('span', 'gl4-added', pick(POOL))];
        });
      },
      grab: function (text, wrap) {
        var tk = tokenize(text), at = pick(wordIdx(tk));
        var s = snips.length ? pick(snips) : null;
        render(wrap, tk, function (i, t) {
          if (i !== at) return t;
          if (!s) return [t, ' ', el('span', 'gl4-added', pick(POOL))];
          var a = el('a', 'gl4-grab', stolenFragment(s));
          a.href = mw.util.getUrl(s.title);
          return [t, ' ', a, ' '];
        });
      },
      image: function (text, wrap) {
        var withImg = snips.filter(function (s) { return s.img; });
        var tk = tokenize(text), at = pick(wordIdx(tk));
        var s = withImg.length ? pick(withImg) : null;
        render(wrap, tk, function (i, t) {
          if (i !== at || !s) return t;
          var img = el('img', 'gl4-grab-img');
          img.src = s.img;
          img.alt = '';
          return [t, ' ', img, ' '];
        });
      }
    };
    var NAMES = [
      'scramble', 'scramble', 'zalgo', 'stutter', 'reverse',
      'stretch', 'shrink', 'del', 'add', 'grab', 'grab', 'image'
    ];

    function apply(node, effectName) {
      if (!node.parentNode) return;
      var original = node.nodeValue;
      var wrap = el('span', 'gl4-fx');
      EFFECTS[effectName](original, wrap);
      node.parentNode.replaceChild(wrap, node);
      active++;
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.replaceChild(document.createTextNode(original), wrap);
        active--;
      }, rand(1500, 6500));
    }

    function fire() {
      if (active >= MAX_ACTIVE) return;
      var node = pickNode();
      if (node) apply(node, pick(NAMES));
    }

    /* ---- scheduler: random times, sometimes in clusters ---- */
    function tick() {
      if (!document.hidden) {
        var n = Math.random() < 0.18 ? 3 + Math.floor(Math.random() * 4) : 1;
        for (var i = 0; i < n; i++) setTimeout(fire, i * rand(40, 250));
      }
      setTimeout(tick, rand(500, 2600));
    }
    setTimeout(tick, 1200);
  }
})();


/* ============================================================
   FANART GALLERY PAGE
   ============================================================ */
(function () {
    if (mw.config.get('wgPageName') !== 'Fanart_Gallery') return;

    var style = document.createElement('style');
    style.textContent = [
        '#fg-brush{position:fixed !important;width:70px !important;z-index:2147483647 !important;' +
        'pointer-events:none !important;transition:left 1.8s ease,top 1.8s ease,transform 1.8s ease !important;' +
        'filter:drop-shadow(0 0 6px rgba(255,51,102,0.7)) !important;}',

        '.fg-splat{position:fixed !important;pointer-events:none !important;z-index:2147483646 !important;' +
        'opacity:0;transform:scale(0.3) rotate(0deg);' +
        'animation:fgSplatIn 0.5s ease-out forwards;}',
        '@keyframes fgSplatIn{0%{opacity:0;transform:scale(0.2) rotate(var(--r,0deg))}' +
        '60%{opacity:0.95;transform:scale(1.15) rotate(var(--r,0deg))}' +
        '100%{opacity:0.85;transform:scale(1) rotate(var(--r,0deg))}}',

        '#fg-title{animation:fgGlow 3s ease-in-out infinite}',
        '@keyframes fgGlow{0%,100%{text-shadow:0 0 12px #ff3366,0 0 24px #aa0033}' +
        '50%{text-shadow:0 0 25px #ff5588,0 0 45px #ff0044}}',

        '.fg-drip{position:fixed !important;width:6px !important;border-radius:0 0 4px 4px !important;' +
        'pointer-events:none !important;z-index:2147483645 !important;' +
        'animation:fgDrip 2.5s ease-in forwards;}',
        '@keyframes fgDrip{0%{height:0;opacity:0.9}100%{height:120px;opacity:0}}'
    ].join('');
    document.head.appendChild(style);

    var title = document.getElementById('firstHeading');
    if (title) title.setAttribute('id', 'fg-title');

    var brush = document.createElement('img');
    brush.id = 'fg-brush';
    brush.src = 'https://static.wikia.nocookie.net/bilson/images/Brush.png';
    document.body.appendChild(brush);

    var splatColors = ['#ff3366','#ff0044','#cc0033','#ff6699','#990022'];

    function randomPos() {
        return {
            x: Math.random() * (window.innerWidth - 70),
            y: Math.random() * (window.innerHeight - 70)
        };
    }

    function spawnSplat(x, y) {
        var splat = document.createElement('img');
        splat.className = 'fg-splat';
        splat.src = 'https://static.wikia.nocookie.net/bilson/images/Paint.png';
        var size = Math.random() * 50 + 50;
        var rot = Math.floor(Math.random() * 360);
        splat.style.width = size + 'px';
        splat.style.left = (x + 35 - size/2) + 'px';
        splat.style.top = (y + 35 - size/2) + 'px';
        splat.style.setProperty('--r', rot + 'deg');
        splat.style.filter = 'drop-shadow(0 0 8px ' + splatColors[Math.floor(Math.random()*splatColors.length)] + ')';
        document.body.appendChild(splat);

        if (Math.random() < 0.5) {
            var drip = document.createElement('div');
            drip.className = 'fg-drip';
            drip.style.left = (x + 35 + (Math.random()*20-10)) + 'px';
            drip.style.top = (y + 60) + 'px';
            drip.style.background = splatColors[Math.floor(Math.random()*splatColors.length)];
            document.body.appendChild(drip);
            setTimeout(function () { if (drip.parentNode) drip.parentNode.removeChild(drip); }, 2600);
        }

        setTimeout(function () {
            splat.style.transition = 'opacity 1.5s';
            splat.style.opacity = '0';
            setTimeout(function () { if (splat.parentNode) splat.parentNode.removeChild(splat); }, 1500);
        }, 6000);
    }

    function moveBrush() {
        var pos = randomPos();
        var rot = Math.floor(Math.random() * 40 - 20);
        brush.style.left = pos.x + 'px';
        brush.style.top = pos.y + 'px';
        brush.style.transform = 'rotate(' + rot + 'deg)';

        setTimeout(function () {
            spawnSplat(pos.x, pos.y);
            moveBrush();
        }, 1800);
    }

    var start = randomPos();
    brush.style.left = start.x + 'px';
    brush.style.top = start.y + 'px';
    setTimeout(moveBrush, 600);
})();

// Subtle flicker effect on the main title, like a glitching signal
document.addEventListener('DOMContentLoaded', function () {
    var title = document.querySelector('.bilson-title');
    if (!title) return;

    setInterval(function () {
        var glow = 8 + Math.random() * 12;
        var glow2 = 18 + Math.random() * 20;
        title.style.textShadow =
            '0 0 ' + glow + 'px #6a4a9c, 0 0 ' + glow2 + 'px #6a4a9c, 0 0 30px rgba(106,74,156,0.4)';
    }, 250);
});

( function () {
    'use strict';

    /* Only run on pages that have the sevil wrapper */
    var sevilPage = document.querySelector( '[data-sevil]' );
    if ( !sevilPage ) {
        /* fallback: check for the warning banner as a marker */
        var banner = document.querySelector( '.sevil-warning-banner' );
        sevilPage = banner ? banner.closest( 'div' ) : null;
    }

    /* -------------------------------------------------------
       INFOBOX FIX
    ------------------------------------------------------- */
    var infobox = document.querySelector( '.portable-infobox, .pi-theme-wikia, table.infobox, .character-infobox, aside' );
    var styledWrapper = document.querySelector( 'div[style*="background-color:#0d0000"]' );

    if ( infobox && styledWrapper ) {
        var parent = styledWrapper.parentNode;
        if ( parent ) {
            parent.insertBefore( infobox, styledWrapper );
            infobox.style.position = 'relative';
            infobox.style.zIndex   = '10';
            infobox.style.float    = 'right';
            infobox.style.clear    = 'right';
            infobox.style.margin   = '0 0 16px 24px';
        }
    }

    /* -------------------------------------------------------
       TYPEWRITER — classified header lines
    ------------------------------------------------------- */
    var headerLines = document.querySelectorAll( 'div[style*="letter-spacing:0.14em"]' );

    if ( headerLines.length ) {
        var originals = [];
        headerLines.forEach( function ( l ) { originals.push( l.innerHTML ); } );
        headerLines.forEach( function ( l ) { l.textContent = ''; } );

        var delay = 0;
        headerLines.forEach( function ( line, idx ) {
            var plain    = originals[ idx ].replace( /<[^>]+>/g, '' );
            var original = originals[ idx ];
            var hasSpan  = /ff2020/.test( original );

            setTimeout( function () {
                var k  = 0;
                var iv = setInterval( function () {
                    if ( k < plain.length ) {
                        line.textContent += plain.charAt( k );
                        k++;
                    } else {
                        clearInterval( iv );
                        if ( hasSpan ) line.innerHTML = original;
                    }
                }, 20 );
            }, delay );

            delay += plain.length * 20 + 400;
        } );
    }

    /* -------------------------------------------------------
       REDACTED REVEAL — click to declassify
    ------------------------------------------------------- */
    var redactedBars = document.querySelectorAll( 'span[style*="background-color:#cc0000"][style*="color:#cc0000"]' );

    redactedBars.forEach( function ( bar ) {
        bar.style.cursor = 'pointer';
        bar.title        = 'Click to reveal';

        bar.addEventListener( 'click', function () {
            var box  = bar.parentNode;
            var text = box ? box.querySelector( 'span[style*="#b09090"]' ) : null;

            var flickers = 0;
            var fi = setInterval( function () {
                bar.style.opacity = ( bar.style.opacity === '0' ) ? '1' : '0';
                flickers++;
                if ( flickers >= 6 ) {
                    clearInterval( fi );
                    bar.style.backgroundColor = 'transparent';
                    bar.style.color           = '#cc4444';
                    bar.style.userSelect      = 'text';
                    bar.style.cursor          = 'default';
                    bar.style.opacity         = '1';
                    bar.style.padding         = '0';
                    bar.style.fontSize        = '10px';
                    bar.textContent           = 'DECLASSIFIED';
                    if ( text ) text.style.color = '#d4b8b8';
                }
            }, 80 );
        } );
    } );

    /* -------------------------------------------------------
       THREAT LEVEL PULSE
    ------------------------------------------------------- */
    var threatSpan = document.querySelector( 'span[style*="ff2020"]' );
    if ( threatSpan ) {
        var up = true;
        setInterval( function () {
            threatSpan.style.opacity = up ? '0.45' : '1';
            up = !up;
        }, 1000 );
    }

    /* -------------------------------------------------------
       WARNING BANNER MARQUEE on narrow screens
    ------------------------------------------------------- */
    var warningBanner = document.querySelector( 'div[style*="background-color:#8b0000"]' );
    if ( warningBanner && window.innerWidth < 700 ) {
        var msg = warningBanner.textContent.trim();
        warningBanner.style.overflow   = 'hidden';
        warningBanner.style.whiteSpace = 'nowrap';

        var span           = document.createElement( 'span' );
        span.textContent   = msg + '     ' + msg;
        span.style.display = 'inline-block';

        var styleTag       = document.createElement( 'style' );
        styleTag.textContent = '@keyframes sevilmarquee { from { transform:translateX(0); } to { transform:translateX(-50%); } }';
        document.head.appendChild( styleTag );

        span.style.animation  = 'sevilmarquee 18s linear infinite';
        span.style.paddingLeft = '100%';
        warningBanner.textContent = '';
        warningBanner.appendChild( span );
    }

}() );

( function () {
    'use strict';

    var styleTag = document.createElement( 'style' );
    styleTag.textContent =
        '@keyframes sobWobble {' +
        '  0%   { transform: scaleX(1)   scaleY(1)    rotate(0deg);   }' +
        '  10%  { transform: scaleX(1.4) scaleY(0.6)  rotate(-8deg);  }' +
        '  20%  { transform: scaleX(0.7) scaleY(1.3)  rotate(6deg);   }' +
        '  30%  { transform: scaleX(1.3) scaleY(0.75) rotate(-10deg); }' +
        '  40%  { transform: scaleX(0.8) scaleY(1.2)  rotate(4deg);   }' +
        '  50%  { transform: scaleX(1.2) scaleY(0.85) rotate(-6deg);  }' +
        '  60%  { transform: scaleX(0.9) scaleY(1.15) rotate(8deg);   }' +
        '  70%  { transform: scaleX(1.15) scaleY(0.9) rotate(-4deg);  }' +
        '  80%  { transform: scaleX(0.95) scaleY(1.05) rotate(3deg);  }' +
        '  90%  { transform: scaleX(1.05) scaleY(0.97) rotate(-2deg); }' +
        '  100% { transform: scaleX(1)   scaleY(1)    rotate(0deg);   }' +
        '}' +
        '@keyframes sobRoll {' +
        '  0%   { transform: translateX(0px)   rotate(0deg);   }' +
        '  15%  { transform: translateX(12px)  rotate(25deg);  }' +
        '  30%  { transform: translateX(-14px) rotate(-30deg); }' +
        '  45%  { transform: translateX(10px)  rotate(20deg);  }' +
        '  60%  { transform: translateX(-8px)  rotate(-15deg); }' +
        '  75%  { transform: translateX(5px)   rotate(10deg);  }' +
        '  90%  { transform: translateX(-3px)  rotate(-5deg);  }' +
        '  100% { transform: translateX(0px)   rotate(0deg);   }' +
        '}' +
        '@keyframes sobBounce {' +
        '  0%,100% { transform: translateY(0px);  }' +
        '  20%     { transform: translateY(-10px); }' +
        '  40%     { transform: translateY(4px);   }' +
        '  60%     { transform: translateY(-6px);  }' +
        '  80%     { transform: translateY(2px);   }' +
        '}' +
        '@keyframes sobSpin {' +
        '  0%   { transform: rotate(0deg)   scale(1);   }' +
        '  25%  { transform: rotate(180deg) scale(1.3); }' +
        '  50%  { transform: rotate(360deg) scale(0.8); }' +
        '  75%  { transform: rotate(540deg) scale(1.2); }' +
        '  100% { transform: rotate(720deg) scale(1);   }' +
        '}' +
        '@keyframes sobShake {' +
        '  0%,100% { transform: translateX(0);   }' +
        '  10%     { transform: translateX(-6px); }' +
        '  20%     { transform: translateX(6px);  }' +
        '  30%     { transform: translateX(-5px); }' +
        '  40%     { transform: translateX(5px);  }' +
        '  50%     { transform: translateX(-4px); }' +
        '  60%     { transform: translateX(4px);  }' +
        '  70%     { transform: translateX(-3px); }' +
        '  80%     { transform: translateX(3px);  }' +
        '  90%     { transform: translateX(-1px); }' +
        '}' +
        '@keyframes sobStretch {' +
        '  0%,100% { transform: scaleX(1)   scaleY(1);   }' +
        '  25%     { transform: scaleX(1.6) scaleY(0.5); }' +
        '  50%     { transform: scaleX(0.6) scaleY(1.6); }' +
        '  75%     { transform: scaleX(1.4) scaleY(0.7); }' +
        '}';
    document.head.appendChild( styleTag );

    var animations = [
        'sobWobble 0.6s ease-in-out infinite',
        'sobRoll 1.2s ease-in-out infinite',
        'sobBounce 0.8s ease-in-out infinite',
        'sobSpin 1.4s ease-in-out infinite',
        'sobShake 0.5s ease-in-out infinite',
        'sobStretch 0.7s ease-in-out infinite',
        'sobWobble 0.5s ease-in-out infinite, sobBounce 0.9s ease-in-out infinite',
        'sobRoll 0.8s ease-in-out infinite, sobShake 0.4s ease-in-out infinite'
    ];

    function randomAnim() {
        return animations[ Math.floor( Math.random() * animations.length ) ];
    }

    function applyToElement( el ) {
        el.style.display         = 'inline-block';
        el.style.animation       = randomAnim();
        el.style.cursor          = 'pointer';
        el.style.transformOrigin = 'center center';

        el.addEventListener( 'click', function () {
            el.style.animation = randomAnim();
        } );
        el.addEventListener( 'mouseenter', function () {
            el.style.animationDuration = '0.15s';
        } );
        el.addEventListener( 'mouseleave', function () {
            el.style.animationDuration = '';
        } );
    }

    function isSob( el ) {
        var alt   = ( el.getAttribute( 'alt' )   || '' ).toLowerCase();
        var title = ( el.getAttribute( 'title' ) || '' ).toLowerCase();
        var src   = ( el.getAttribute( 'src' )   || '' ).toLowerCase();
        return (
            alt   === ':sob:' ||
            alt   === '😭'    ||
            alt.indexOf( 'sob' ) !== -1 ||
            title.indexOf( 'sob' ) !== -1 ||
            src.indexOf(  'sob' ) !== -1 ||
            src.indexOf(  '1f62d' ) !== -1
        );
    }

    function scanImages() {
        var imgs = document.querySelectorAll( 'img' );
        imgs.forEach( function ( img ) {
            if ( isSob( img ) ) applyToElement( img );
        } );
    }

    function scanText() {
        var targets = [ ':sob:', '\uD83D\uDE2D' ];

        targets.forEach( function ( token ) {
            var walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );

            var nodes = [];
            var node;
            while ( ( node = walker.nextNode() ) ) {
                if ( node.nodeValue && node.nodeValue.indexOf( token ) !== -1 ) {
                    var tag = node.parentNode && node.parentNode.tagName;
                    if ( tag !== 'SCRIPT' && tag !== 'STYLE' ) {
                        nodes.push( node );
                    }
                }
            }

            nodes.forEach( function ( textNode ) {
                var parts = textNode.nodeValue.split( token );
                var frag  = document.createDocumentFragment();
                parts.forEach( function ( part, i ) {
                    frag.appendChild( document.createTextNode( part ) );
                    if ( i < parts.length - 1 ) {
                        var span         = document.createElement( 'span' );
                        span.textContent = token;
                        if ( token === '\uD83D\uDE2D' ) span.style.fontSize = '1.3em';
                        applyToElement( span );
                        frag.appendChild( span );
                    }
                } );
                textNode.parentNode.replaceChild( frag, textNode );
            } );
        } );
    }

    function watchForLateRenders() {
        var observer = new MutationObserver( function ( mutations ) {
            mutations.forEach( function ( mutation ) {
                mutation.addedNodes.forEach( function ( added ) {
                    if ( added.nodeType === 1 ) {
                        if ( added.tagName === 'IMG' && isSob( added ) ) {
                            applyToElement( added );
                        }
                        var imgs = added.querySelectorAll ? added.querySelectorAll( 'img' ) : [];
                        imgs.forEach( function ( img ) {
                            if ( isSob( img ) ) applyToElement( img );
                        } );
                    }
                } );
            } );
        } );

        observer.observe( document.body, { childList: true, subtree: true } );
    }

    if ( document.readyState === 'loading' ) {
        document.addEventListener( 'DOMContentLoaded', function () {
            scanImages();
            scanText();
            watchForLateRenders();
        } );
    } else {
        scanImages();
        scanText();
        watchForLateRenders();
    }

}() );

/* Lapicnirp Page Effects */
(function () {
    if (!document.querySelector('.lapicnirp-page')) return;

    document.body.classList.add('lapicnirp-active');

    var overlay = document.createElement('div');
    overlay.className = 'jumpscare-overlay active';
    var scareText = document.createElement('div');
    scareText.className = 'jumpscare-text';
    scareText.innerHTML = '⚠ WARNING ⚠<br><span style="font-size:24px">You are about to enter his domain.</span><br><span style="font-size:18px; color:#c084fc;">Click to proceed... if you dare.</span>';
    overlay.appendChild(scareText);
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function () {
        overlay.classList.remove('active');
        overlay.style.display = 'none';
    });

    var fog = document.createElement('div');
    fog.className = 'fog-overlay';
    document.body.appendChild(fog);

    var dripContainer = document.createElement('div');
    dripContainer.className = 'drip-container';
    document.querySelector('.lapicnirp-page').appendChild(dripContainer);

    for (var i = 0; i < 12; i++) {
        (function (index) {
            var drip = document.createElement('div');
            drip.className = 'drip';
            var leftPos = Math.random() * 100;
            var height = Math.floor(Math.random() * 60) + 20;
            var duration = (Math.random() * 4 + 3).toFixed(1);
            var delay = (Math.random() * 5).toFixed(1);
            drip.style.left = leftPos + '%';
            drip.style.height = height + 'px';
            drip.style.animationDuration = duration + 's';
            drip.style.animationDelay = delay + 's';
            dripContainer.appendChild(drip);
        })(i);
    }

    var page = document.querySelector('.lapicnirp-page');
    page.addEventListener('mouseenter', function () {
        page.style.animation = 'shake 0.3s infinite';
    });
    page.addEventListener('mouseleave', function () {
        page.style.animation = '';
    });

    var title = document.querySelector('.lapicnirp-title');
    if (title) {
        setInterval(function () {
            var rand = Math.random();
            if (rand < 0.15) {
                title.style.opacity = '0';
                setTimeout(function () {
                    title.style.opacity = '1';
                }, 80);
            }
        }, 1500);
    }

})();

/* Vallvet Page Effects */
(function () {
    if (!document.querySelector('.vallvet-page')) return;

    var fog = document.createElement('div');
    fog.className = 'vallvet-fog-overlay';
    document.body.appendChild(fog);

    var page = document.querySelector('.vallvet-page');
    for (var i = 0; i < 15; i++) {
        (function () {
            var sparkle = document.createElement('div');
            sparkle.className = 'vallvet-sparkle';
            sparkle.style.left = (Math.random() * 100) + '%';
            sparkle.style.animationDuration = (Math.random() * 4 + 2).toFixed(1) + 's';
            sparkle.style.animationDelay = (Math.random() * 5).toFixed(1) + 's';
            page.appendChild(sparkle);
        })();
    }

})();

/* ============================================================
   BED WIKI — {{Audio}} TEMPLATE PLAYER (consolidated, with debug logging)
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.bed-audio-player').forEach(function (box) {
        var filename = box.getAttribute('data-audio-file');
        if (!filename) { console.warn('Audio player: no filename set'); return; }

        var apiUrl = mw.util.wikiScript('api') + '?action=query&titles=File:' + encodeURIComponent(filename) + '&prop=imageinfo&iiprop=url&format=json&origin=*';

        fetch(apiUrl)
            .then(function (r) { return r.json(); })
            .then(function (data) {
                var pages = data.query.pages;
                var page = pages[Object.keys(pages)[0]];
                console.log('Audio debug — file:', filename, page);

                if (!page.imageinfo) {
                    console.warn('Audio player: file not found on wiki ->', filename);
                    return;
                }

                var url = page.imageinfo[0].url;
                console.log('Audio debug — resolved URL:', url);

                var audio = document.createElement('audio');
                audio.src = url;
                audio.loop = (box.getAttribute('data-loop') === 'Yes');
                audio.controls = true;
                audio.muted = false;
                audio.volume = (parseInt(box.getAttribute('data-volume'), 10) || 100) / 100;
                audio.style.width = '300px';
                box.appendChild(audio);

                if (box.getAttribute('data-autoplay') === 'Yes') {
                    var tryPlay = function () {
                        audio.play().then(function () {
                            console.log('Audio debug — playing successfully');
                        }).catch(function (err) {
                            console.warn('Audio debug — play() blocked:', err);
                        });
                        document.removeEventListener('click', tryPlay);
                    };
                    document.addEventListener('click', tryPlay);
                }
            })
            .catch(function (err) {
                console.error('Audio player: API fetch failed', err);
            });
    });
});

/* ============================================================
   WATER DANIEL PAGE
   ============================================================ */
(function () {
    if (mw.config.get('wgPageName') !== 'Water_Daniel') return;

    /* "Surfacing" load transition — content blurs in over ~2.8s */
    document.body.classList.add('wd-surfacing');
    setTimeout(function () {
        document.body.classList.remove('wd-surfacing');
        document.body.classList.add('wd-surfaced');
    }, 200);

    /* Floating bubbles — slower, bigger, more languid than a first pass */
    var bubbleLayer = document.createElement('div');
    bubbleLayer.setAttribute('style',
        'position:fixed !important;top:0 !important;left:0 !important;' +
        'width:100% !important;height:100% !important;pointer-events:none !important;' +
        'z-index:2147483640 !important;overflow:hidden !important;'
    );
    document.body.appendChild(bubbleLayer);

    function spawnBubble() {
        var b = document.createElement('div');
        var size = Math.random() * 20 + 8;
        var left = Math.random() * 100;
        var duration = Math.random() * 10 + 12; // much slower drift, 12-22s
        b.setAttribute('style',
            'position:absolute !important;bottom:-30px !important;left:' + left + '% !important;' +
            'width:' + size + 'px !important;height:' + size + 'px !important;' +
            'border-radius:50% !important;' +
            'background:radial-gradient(circle at 35% 30%, rgba(255,255,255,0.55), rgba(79,216,255,0.12)) !important;' +
            'border:1px solid rgba(79,216,255,0.35) !important;' +
            'transition:none !important;'
        );
        bubbleLayer.appendChild(b);

        var start = Date.now();
        function rise() {
            var elapsed = (Date.now() - start) / 1000;
            var progress = elapsed / duration;
            if (progress >= 1) {
                if (b.parentNode) b.parentNode.removeChild(b);
                return;
            }
            var sway = Math.sin(progress * Math.PI * 3) * 16;
            b.style.transform = 'translate(' + sway + 'px, -' + (progress * (window.innerHeight + 60)) + 'px)';
            b.style.opacity = String(0.7 * (1 - progress * 0.6));
            requestAnimationFrame(rise);
        }
        requestAnimationFrame(rise);
    }

    setInterval(function () {
        if (Math.random() < 0.5) spawnBubble();
    }, 1800);

    /* Heavy-drag cursor blob — lags far behind the real cursor and
       eases toward it slowly, simulating movement through water
       resistance instead of a normal snappy trail */
    var dragBlob = document.createElement('div');
    dragBlob.className = 'wd-drag-blob';
    document.body.appendChild(dragBlob);
    var targetX = window.innerWidth / 2, targetY = window.innerHeight / 2;
    var blobX = targetX, blobY = targetY;
    document.addEventListener('mousemove', function (e) {
        targetX = e.clientX;
        targetY = e.clientY;
    });
    function dragLoop() {
        blobX += (targetX - blobX) * 0.035; // heavy lag, water-resistance feel
        blobY += (targetY - blobY) * 0.035;
        dragBlob.style.left = blobX + 'px';
        dragBlob.style.top = blobY + 'px';
        requestAnimationFrame(dragLoop);
    }
    requestAnimationFrame(dragLoop);

    /* Subtle title ripple — occasional wavy distortion, slower/gentler
       than before to match the sluggish theme */
    var wdTitle = document.getElementById('firstHeading');
    if (wdTitle) {
        setInterval(function () {
            if (Math.random() < 0.2) {
                wdTitle.style.transition = 'transform 2.2s ease-in-out';
                wdTitle.style.transform = 'skewX(0.8deg)';
                setTimeout(function () {
                    wdTitle.style.transform = 'skewX(-0.4deg)';
                    setTimeout(function () {
                        wdTitle.style.transform = 'none';
                    }, 1100);
                }, 1100);
            }
        }, 6000);
    }
})();