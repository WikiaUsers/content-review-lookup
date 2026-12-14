/* =====================================================================
   MINI WAR WIKI: MediaWiki:Common.js  (paste this whole file, replacing the old one)
   ORDER OF THE PARTS
    1. Release gate .............. hides the Christmas Hunt + Golden theme until Sun Dec 13 2026, 5:00 PM EST
    2. Theme picker .............. themes, Achievements tab, Golden unlock
    3. Wiki data feed, Lua buildings, tool data
    4. Event countdown (.mw-countdown)
    5. Search, Calculator, theme decorations, Trade checker, Black Market, tables
    6. Advent Calendar + Research Tree
    7. Upcoming Update "Notify me" button
    8. Christmas Scavenger Hunt
    9. Admin panel (owner only, last)
   ===================================================================== */

/* ===== Release gate: the Christmas Scavenger Hunt and the Golden theme stay hidden until Sunday, December 13, 2026 at 5:00 PM EST (22:00 UTC).
   Admin debug mode bypasses it. Everyone else sees nothing new until that moment. Other scripts read window.mwRelease. ===== */
(function () {
  try {
    var UNLOCK = Date.UTC(2026, 11, 13, 22, 0, 0); // month 11 = December. To change the time, edit this line only.
    var root = document.documentElement;
    var off = 0;
    try {
      off = parseInt(sessionStorage.getItem('mwSrvOff'), 10) || 0;
    } catch (e) {}
    function now() {
      return Date.now() + off;
    }
    function natural() {
      return now() >= UNLOCK;
    }
    function bypass() {
      try {
        return (
          localStorage.getItem('mwAdminDebug') === '1' &&
          sessionStorage.getItem('mwAdminViewAs') !== '1'
        );
      } catch (e) {
        return false;
      }
    }
    function open() {
      return natural() || bypass();
    }
    var wasNatural = natural();
    function apply() {
      root.classList.toggle('mw-hunt-open', open());
    }
    function leaks() {
      var all = document.querySelectorAll('.mw-leak'),
        any = false,
        i;
      for (i = 0; i < all.length; i++) {
        var r = Date.parse(all[i].getAttribute('data-reveal') || '');
        var on = isNaN(r) || now() >= r || bypass();
        all[i].classList.toggle('is-on', on);
        if (on) {
          any = true;
        }
      }
      var box = document.querySelectorAll('.mw-leaks');
      for (i = 0; i < box.length; i++) {
        box[i].classList.toggle('is-on', any);
      }
    }
    function fire() {
      try {
        var ev = document.createEvent('Event');
        ev.initEvent('mwrelease', true, true);
        document.dispatchEvent(ev);
      } catch (e) {}
    }
    window.mwRelease = { at: UNLOCK, now: now, natural: natural, open: open, bypass: bypass };
    apply();
    var iv = setInterval(function () {
      apply();
      if (!wasNatural && natural()) {
        wasNatural = true;
        fire();
      }
      if (wasNatural) {
        clearInterval(iv);
      }
    }, 1000);
    setInterval(leaks, 30000);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', leaks);
    } else {
      leaks();
    }
    window.addEventListener('load', leaks);
    // get the real server time once per visit so a wrong device clock cannot open it early
    if (window.mw && mw.loader && mw.loader.using) {
      mw.loader.using('mediawiki.api').then(function () {
        new mw.Api().get({ action: 'query', curtimestamp: 1, formatversion: 2 }).then(function (d) {
          var t = Date.parse(d.curtimestamp);
          if (t) {
            off = t - Date.now();
            try {
              sessionStorage.setItem('mwSrvOff', String(off));
            } catch (e) {}
            wasNatural = natural();
            apply();
            leaks();
          }
        });
      });
    }
  } catch (err) {
    console.error('[Release gate] failed:', err);
  }
})();

/* ===== Theme picker (kept at the very top so it runs first) ===== */
(function () {
  try {
    // New key on purpose: everyone starts on the default (Christmas) once, then their own pick is remembered.
    // The default theme is pure CSS: while nothing is picked, this script does not touch any theme classes.
    var KEY = 'mwTheme4';
    var STYLE_KEY = 'mwStyle1';
    var DEFAULT_THEME = 'christmas';
    // Styles are a second step after picking a theme. Only themes listed here show the Styles prompt.
    var STYLES = {
      christmas: [
        { id: 'default', name: 'Default', desc: 'Red, green and gold' },
        {
          id: 'golden',
          name: 'Golden',
          desc: 'Black and gold. You earned it.',
          lockedDesc: 'Locked: find all 12 presents in the Christmas Scavenger Hunt'
        }
      ]
    };
    var root = document.documentElement;

    // 'autumn' is the default look. 'classic' and 'autumn' both use the mw-classic base; autumn then recolors it.
    // group = which section of the picker the theme is listed under
    var GROUPS = ['Seasonal', 'Secret', 'Standard', 'Locked', 'Coming soon'];
    var THEMES = [
      {
        id: 'christmas',
        group: 'Seasonal',
        name: 'Christmas',
        desc: 'Default. Red, green and gold with snow and a lit tree'
      },
      {
        id: 'coldwar',
        group: 'Seasonal',
        name: 'Cold War',
        desc: 'Optional. Freezing ice, snow and a frozen town'
      },
      {
        id: 'autumn',
        group: 'Locked',
        name: 'Autumn',
        desc: 'Locked'
      },
      {
        id: 'halloween',
        group: 'Locked',
        name: 'Halloween',
        desc: 'Spooky orange and purple'
      },
      {
        id: 'classic',
        group: 'Standard',
        name: 'Classic',
        desc: 'The original look'
      },
      {
        id: 'frosted',
        group: 'Standard',
        name: 'Frosted Glass',
        desc: 'Glass city and frosted panels'
      },
      {
        id: 'radioactive',
        group: 'Standard',
        name: 'Radioactive',
        desc: 'Toxic green with glowing hazards'
      }
    ];
    // Theme colors (including the swatches in the picker) live in Common.css, not here.
    var USES_CLASSIC_BASE = {
      classic: true,
      autumn: true,
      coldwar: true,
      christmas: true,
      frosted: true,
      radioactive: true
    };

    // ---- Halloween lock ----
    // Halloween is locked until Halloween. It unlocks by itself at 9:00 AM (visitor's local time) on October 31
    // and stays open for UNLOCK_DAYS days. To change the date or time, edit these four numbers (month 9 = October).
    var HALLOWEEN_MONTH = 9;
    var HALLOWEEN_DAY = 31;
    var HALLOWEEN_HOUR = 9;
    var UNLOCK_DAYS = 7;
    var DAY_MS = 86400000;

    // Returns { open: true/false, target: the date the countdown counts to }
    function halloweenState() {
      var now = new Date();
      var year = now.getFullYear();
      var start = new Date(year, HALLOWEEN_MONTH, HALLOWEEN_DAY, HALLOWEEN_HOUR, 0, 0);
      var end = new Date(start.getTime() + UNLOCK_DAYS * DAY_MS);
      if (now >= start && now < end) {
        return { open: true, target: start };
      }
      if (now < start) {
        return { open: false, target: start };
      }
      return {
        open: false,
        target: new Date(year + 1, HALLOWEEN_MONTH, HALLOWEEN_DAY, HALLOWEEN_HOUR, 0, 0)
      };
    }
    // ---- Scavenger hunt (Christmas) ----
    var HUNT_KEY = 'mwHuntXmas26';
    var HUNT_PAGE = 'Christmas Scavenger Hunt';
    var HUNT_ACH = [
      ['first', 'First Find', 'Find your first hidden present.'],
      ['half', 'Halfway There', 'Find 6 of the 12 presents.'],
      ['combo', 'Combo Elf', 'Find two presents within 2 minutes of each other.'],
      ['nohint', 'No Hints Needed', 'Find all 12 without asking an elf for a hint.'],
      ['speed', 'Speed Runner', 'Finish the whole hunt in under 15 minutes.'],
      ['golden', 'Golden Ticket', 'Find all 12 presents. Unlocks the secret Golden theme.']
    ];
    function huntState() {
      try {
        var o = JSON.parse(localStorage.getItem(HUNT_KEY));
        if (o && typeof o === 'object') {
          return o;
        }
      } catch (e) {}
      return { found: {}, ach: {}, hints: {}, score: 0, time: 0, done: 0 };
    }
    function huntFound(st) {
      var n = 0,
        k;
      for (k in st.found || {}) {
        if (st.found[k]) {
          n++;
        }
      }
      return n;
    }
    function released() {
      return !!(window.mwRelease && window.mwRelease.open());
    }
    function debugOn() {
      try {
        return (
          localStorage.getItem('mwAdminDebug') === '1' &&
          sessionStorage.getItem('mwAdminViewAs') !== '1'
        );
      } catch (e) {
        return false;
      }
    }
    function goldenOpen() {
      if (debugOn()) {
        return true;
      }
      try {
        if (localStorage.getItem('mwHuntGolden') === '1') {
          return true;
        }
      } catch (e) {}
      return !!huntState().done;
    }
    function styleLocked(theme, style) {
      return theme === 'christmas' && style === 'golden' && (!released() || !goldenOpen());
    }
    function isLocked(id) {
      if (id === 'autumn') {
        return true; // locked
      }
      return id === 'halloween' && !halloweenState().open;
    }
    function countdownText() {
      var ms = halloweenState().target.getTime() - new Date().getTime();
      if (ms < 0) {
        ms = 0;
      }
      var d = Math.floor(ms / DAY_MS);
      var h = Math.floor((ms % DAY_MS) / 3600000);
      var m = Math.floor((ms % 3600000) / 60000);
      var sec = Math.floor((ms % 60000) / 1000);
      return 'Unlocks in ' + d + 'd ' + h + 'h ' + m + 'm ' + sec + 's';
    }

    function isValid(id) {
      return THEMES.some(function (t) {
        return t.id === id;
      });
    }
    function read() {
      try {
        var v = localStorage.getItem(KEY);
        if (isValid(v) && !isLocked(v)) {
          return v;
        }
      } catch (e) {}
      return DEFAULT_THEME;
    }
    // true only when the visitor picked something other than the default
    function hasPick() {
      try {
        var v = localStorage.getItem(KEY);
        return isValid(v) && v !== DEFAULT_THEME && !isLocked(v);
      } catch (e) {}
      return false;
    }
    function readStyle(theme) {
      try {
        var o = JSON.parse(localStorage.getItem(STYLE_KEY)) || {};
        var v = o[theme];
        if (v && v !== 'default' && !styleLocked(theme, v)) {
          return v;
        }
      } catch (e) {}
      return 'default';
    }
    function saveStyle(theme, style) {
      try {
        var o = JSON.parse(localStorage.getItem(STYLE_KEY)) || {};
        o[theme] = style;
        localStorage.setItem(STYLE_KEY, JSON.stringify(o));
      } catch (e) {}
    }
    function save(id) {
      try {
        if (id === DEFAULT_THEME) {
          localStorage.removeItem(KEY);
        } else {
          localStorage.setItem(KEY, id);
        }
      } catch (e) {}
    }
    // only run apply() on page load when there is something to apply
    function applySaved() {
      if (hasPick() || readStyle(DEFAULT_THEME) !== 'default') {
        apply(read());
      }
    }
    // ---- Reduce animations (works on every theme) ----
    var ANIM_KEY = 'mwNoAnim';
    function readNoAnim() {
      try {
        var v = localStorage.getItem(ANIM_KEY);
        if (v === '1') {
          return true;
        }
        if (v === '0') {
          return false;
        }
      } catch (e) {}
      // Nothing saved yet: follow the device setting
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function applyNoAnim(on) {
      root.classList.toggle('mw-no-anim', on);
      if (animSwitch) {
        animSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
        animSwitch.classList.toggle('is-on', on);
      }
    }
    // ---- High contrast (works on every theme; only raises text and border contrast) ----
    var HC_KEY = 'mwHighContrast';
    function readHC() {
      try {
        var v = localStorage.getItem(HC_KEY);
        if (v === '1') {
          return true;
        }
        if (v === '0') {
          return false;
        }
      } catch (e) {}
      return !!(window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches);
    }
    function applyHC(on) {
      root.classList.toggle('mw-hc', on);
      if (hcSwitch) {
        hcSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
        hcSwitch.classList.toggle('is-on', on);
      }
    }
    function nameOf(id) {
      for (var i = 0; i < THEMES.length; i++) {
        if (THEMES[i].id === id) {
          return THEMES[i].name;
        }
      }
      return '';
    }

    var btn,
      btnLabel,
      modal,
      animSwitch,
      hcSwitch,
      lockTimer,
      optionEls = {};

    function updateUI(id) {
      if (btnLabel) {
        btnLabel.textContent = 'Theme';
      }
      if (btn) {
        btn.title = 'Theme: ' + nameOf(id) + ' (click to change)';
      }
      if (statusEl) {
        var stl = STYLES[id] && readStyle(id) !== 'default' ? ' \u00b7 ' + readStyle(id) + ' style' : '';
        statusEl.textContent = 'Now using: ' + nameOf(id) + stl + (id === DEFAULT_THEME ? ' (default)' : '');
      }
      Object.keys(optionEls).forEach(function (k) {
        var on = k === id;
        optionEls[k].classList.toggle('is-active', on);
        optionEls[k].setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }

    var ALL_CLASSES = ['mw-classic', 'mw-theme-autumn', 'mw-theme-golden', 'mw-has-cw'];
    function apply(id) {
      if (isLocked(id)) {
        id = DEFAULT_THEME;
      }
      var targets = [root];
      if (document.body) {
        targets.push(document.body);
      }
      if (id === DEFAULT_THEME) {
        // back to the pure CSS default: remove everything this script ever added
        targets.forEach(function (el) {
          THEMES.forEach(function (t) {
            el.classList.remove('mw-theme-' + t.id);
          });
          ALL_CLASSES.forEach(function (c) {
            el.classList.remove(c);
          });
          // Styles for the default theme (Golden)
          if (readStyle(DEFAULT_THEME) === 'golden') {
            el.classList.add('mw-theme-golden');
          }
        });
        root.removeAttribute('data-mw-theme');
        updateUI(id);
        return;
      }
      targets.forEach(function (el) {
        el.classList.remove('mw-theme-golden');
        THEMES.forEach(function (t) {
          el.classList.toggle('mw-theme-' + t.id, t.id === id);
        });
        el.classList.toggle('mw-classic', !!USES_CLASSIC_BASE[id]);
      });
      // Cold War is built on the Autumn layout, so it also carries the autumn class. Real Autumn never gets the coldwar class.
      if (id === 'coldwar') {
        targets.forEach(function (el) {
          el.classList.add('mw-theme-autumn');
        });
      }
      root.classList.add('mw-has-cw');
      root.setAttribute('data-mw-theme', id);
      updateUI(id);
    }

    // used by the admin panel to preview a theme without saving it
    window.mwThemeAPI = {
      apply: function (id) {
        apply(id);
      },
      read: read,
      themes: THEMES.map(function (t) {
        return { id: t.id, name: t.name };
      })
    };

    // Apply right now, as soon as this file runs, but only if the visitor picked something
    applySaved();
    applyNoAnim(readNoAnim());
    applyHC(readHC());
    root.classList.add('mw-ready');

    // Apply again once <body> exists
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', applySaved);
    }

    /* Styles for the button and the box (every declaration gets !important so site CSS can't override) */
    function injectStyles() {
      if (document.getElementById('mw-theme-styles')) {
        return;
      }
      var css =
        '#mw-theme-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;' +
        'width:auto;min-width:0;max-width:max-content;height:auto;flex:none;box-sizing:border-box;' +
        'padding:9px 16px;border-radius:999px;' +
        'border:2px solid rgba(255,255,255,.35);background:rgba(30,20,40,.92);color:#fff;' +
        'font:600 14px/1 sans-serif;' +
        'cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35);' +
        'transition:transform .15s,box-shadow .15s,border-color .15s;user-select:none;' +
        'visibility:visible;opacity:1;margin:0;text-decoration:none;}' +
        '#mw-theme-btn:hover{transform:translateY(-1px);border-color:var(--mw-accent,#ff9a3c);' +
        'box-shadow:0 4px 14px rgba(255,122,24,.45);}' +
        '#mw-theme-btn:active{transform:scale(.97);}' +
        '#mw-theme-btn:focus-visible{outline:3px solid var(--mw-accent,#ff9a3c);outline-offset:2px;}' +
        '#mw-theme-btn .mw-theme-caret{font-size:11px;opacity:.8;}' +
        '#mw-theme-btn:not(.mw-theme-inline){position:fixed;left:16px;bottom:16px;right:auto;top:auto;' +
        'z-index:99998;}' +
        '.mw-theme-modal{position:fixed;top:0;left:0;right:0;bottom:0;z-index:100000;display:none;' +
        'align-items:center;justify-content:center;background:rgba(0,0,0,.6);}' +
        '.mw-theme-modal.is-open{display:flex;}' +
        '.mw-theme-box{position:relative;width:min(94vw,760px);max-height:88vh;overflow-y:auto;' +
        'box-sizing:border-box;padding:0 20px 20px;border-radius:16px;background:#1b2036;color:#fff;' +
        'border:1px solid rgba(255,255,255,.2);box-shadow:0 10px 40px rgba(0,0,0,.6);' +
        'font-family:sans-serif;}' +
        '.mw-theme-title{position:sticky;top:0;z-index:2;display:flex;align-items:center;' +
        'min-height:48px;margin:0 -20px 4px;padding:0 60px 0 20px;font-size:16px;font-weight:700;' +
        'color:#fff;background:#232a44;border-bottom:1px solid rgba(255,255,255,.14);' +
        'border-radius:16px 16px 0 0;}' +
        '.mw-theme-cat{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;' +
        'color:var(--mw-accent-2,#ffb347);margin:12px 2px 6px;opacity:.9;}' +
        '.mw-theme-cat:first-of-type{margin-top:4px;}' +
        '.mw-theme-close{position:absolute;top:10px;right:14px;z-index:3;width:32px;height:32px;' +
        'display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;' +
        'background:rgba(255,255,255,.14);color:#fff;font-size:15px;line-height:1;cursor:pointer;' +
        'padding:0;margin:0;}' +
        '.mw-theme-close:hover{background:rgba(255,255,255,.25);}' +
        '.mw-theme-opt{border-radius:16px !important;border-width:2px !important;' +
        'box-shadow:0 4px 0 rgba(0,0,0,.35) !important;' +
        'transition:transform .18s cubic-bezier(.34,1.56,.64,1),box-shadow .18s !important;}' +
        '.mw-theme-opt:not(.is-locked):hover{transform:translateY(-3px) rotate(-1.2deg) !important;' +
        'box-shadow:0 8px 0 rgba(0,0,0,.35) !important;}' +
        '.mw-theme-opt:not(.is-locked):active{transform:translateY(1px) scale(.97) !important;' +
        'box-shadow:0 2px 0 rgba(0,0,0,.35) !important;}' +
        '.mw-theme-opt.is-active{animation:mwPop .4s cubic-bezier(.34,1.56,.64,1);}' +
        '.mw-theme-switch{border-radius:16px !important;box-shadow:0 4px 0 rgba(0,0,0,.35) !important;}' +
        '.mw-theme-swatch{border-radius:12px !important;transform:rotate(-6deg);' +
        'transition:transform .25s cubic-bezier(.34,1.56,.64,1);}' +
        '.mw-theme-opt:hover .mw-theme-swatch{transform:rotate(8deg) scale(1.15);}' +
        '.mw-theme-box{border-radius:22px !important;border:2px solid rgba(255,255,255,.18) !important;' +
        'animation:mwPop .35s cubic-bezier(.34,1.56,.64,1);}' +
        '.mw-theme-title{font-size:18px !important;letter-spacing:.02em;}' +
        '.mw-theme-knob{transition:transform .25s cubic-bezier(.34,1.56,.64,1) !important;}' +
        '@keyframes mwPop{0%{transform:scale(.9);}100%{transform:scale(1);}}' +
        '.mw-theme-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;}' +
        '.mw-theme-switches{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;' +
        'margin-top:18px;}' +
        '@media (max-width:640px){.mw-theme-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}' +
        '@media (max-width:420px){.mw-theme-grid,.mw-theme-switches{grid-template-columns:1fr;}}' +
        '.mw-theme-opt{display:flex;align-items:center;gap:10px;width:100%;min-width:0;' +
        'box-sizing:border-box;margin:0;padding:10px 12px;border-radius:10px;' +
        'border:2px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;' +
        'text-align:left;cursor:pointer;font:inherit;transition:border-color .15s,background .15s;}' +
        '.mw-theme-opt:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.4);}' +
        '.mw-theme-opt.is-active{border-color:var(--mw-accent,#ff9a3c);' +
        'background:var(--mw-accent-soft,rgba(255,154,60,.15));}' +
        '.mw-theme-swatch{flex:0 0 auto;width:38px;height:38px;border-radius:8px;' +
        'border:1px solid rgba(255,255,255,.3);}' +
        '.mw-theme-text{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;' +
        'line-height:1.25;}' +
        '.mw-theme-text b{font-size:15px;color:#fff;}' +
        '.mw-theme-text span{font-size:11.5px;line-height:1.25;opacity:.75;color:#fff;}' +
        '.mw-theme-check{flex:0 0 auto;font-size:18px;color:var(--mw-accent,#ff9a3c);visibility:hidden;}' +
        '.mw-theme-opt.is-active .mw-theme-check{visibility:visible;}' +
        '.mw-theme-cat-locked{margin-top:20px;padding-top:14px;' +
        'border-top:1px dashed rgba(255,255,255,.25);color:#9a9a9a;}' +
        '.mw-theme-opt.is-locked{opacity:.5;filter:grayscale(1);cursor:not-allowed;}' +
        '.mw-theme-opt.is-locked:hover{background:rgba(255,255,255,.06);' +
        'border-color:rgba(255,255,255,.15);}' +
        '.mw-theme-opt.is-locked .mw-theme-text span{font-variant-numeric:tabular-nums;opacity:1;' +
        'color:#d8d8d8;}' +
        '.mw-theme-switch{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;' +
        'margin:0;padding:10px 12px;border-radius:10px;' +
        'border:2px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;' +
        'text-align:left;cursor:pointer;font:inherit;}' +
        '.mw-theme-switch:hover{background:rgba(255,255,255,.14);}' +
        '.mw-theme-switch .mw-theme-text{flex:1 1 auto;}' +
        '.mw-theme-track{flex:0 0 auto;position:relative;width:42px;height:24px;border-radius:999px;' +
        'background:rgba(255,255,255,.25);transition:background .15s;}' +
        '.mw-theme-knob{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;' +
        'background:#fff;transition:left .15s;}' +
        '.mw-theme-switch.is-on .mw-theme-track{background:var(--mw-accent,#ff9a3c);}' +
        '.mw-theme-switch.is-on .mw-theme-knob{left:21px;}' +
        '.mw-theme-swatch-golden{background:linear-gradient(135deg,#f6d36a,#b8860b 55%,#14100a);}' +
        '.mw-theme-tabs{display:flex;gap:6px;margin:10px 0 6px;}' +
        '.mw-theme-tab{cursor:pointer;border:2px solid rgba(255,255,255,.18);' +
        'background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:6px 16px;' +
        'font:700 13px/1 sans-serif;}' +
        '.mw-theme-tab.is-on{background:var(--mw-accent,#ff9a3c);border-color:var(--mw-accent,#ff9a3c);' +
        'color:#111;}' +
        '.mw-theme-pane[hidden]{display:none;}' +
        '.mw-theme-status{margin:8px 0 4px;padding:8px 12px;border-radius:12px;font-size:13px;font-weight:700;' +
        'color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);}' +
        '.mw-theme-tag{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:99px;font-style:normal;' +
        'font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#1a1006;' +
        'background:var(--mw-accent,#ff9a3c);vertical-align:middle;}' +
        '.mw-theme-style-head{font-size:13px;margin:10px 0 8px;}' +
        '.mw-theme-back{margin-top:14px;padding:9px 18px;border-radius:99px;cursor:pointer;font-size:13px;' +
        'font-weight:800;color:#fff;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25);}' +
        '.mw-theme-back:hover{background:rgba(255,255,255,.2);}' +
        '.mw-theme-opt:focus-visible{outline:3px solid var(--mw-accent,#ff9a3c);outline-offset:2px;}' +
        '.mw-ach-sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:8px 0 12px;}' +
        '.mw-ach-box{padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.07);' +
        'text-align:center;}' +
        '.mw-ach-box small{display:block;font-size:9px;letter-spacing:.15em;opacity:.65;}' +
        '.mw-ach-box b{font-size:17px;color:#ffd36b;}' +
        '.mw-ach-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;' +
        'margin-bottom:12px;}' +
        '.mw-ach-fill{height:100%;background:linear-gradient(90deg,#d7263d,#ff8a3a,#f3c01c);}' +
        '.mw-ach-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}' +
        '.mw-ach-it{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;' +
        'border:2px dashed rgba(255,255,255,.2);background:rgba(255,255,255,.04);opacity:.55;}' +
        '.mw-ach-it.is-on{opacity:1;border:2px solid #f3c01c;background:rgba(243,192,28,.13);}' +
        '.mw-ach-ic{flex:0 0 32px;height:32px;border-radius:50%;display:flex;align-items:center;' +
        'justify-content:center;background:rgba(255,255,255,.12);font-weight:900;}' +
        '.mw-ach-it.is-on .mw-ach-ic{background:#f3c01c;color:#3a2600;}' +
        '.mw-ach-it b{display:block;font-size:13px;}' +
        '.mw-ach-it span.d{font-size:11px;opacity:.8;line-height:1.3;}' +
        '.mw-ach-gold{margin-top:12px;padding:10px 12px;border-radius:12px;font-size:12px;' +
        'border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);}' +
        '.mw-ach-gold a{color:#ffd36b;font-weight:700;}' +
        '.mw-theme-box{width:min(94vw,860px);padding:0 22px 22px;background:linear-gradient(180deg,#1a2038,#0f1220);' +
        'border:1px solid rgba(255,255,255,.14);border-radius:22px;box-shadow:0 24px 70px rgba(0,0,0,.65);}' +
        '.mw-theme-modal{background:rgba(6,8,16,.8);}' +
        '.mw-theme-title{margin:0 -22px 6px;padding:0 64px 0 22px;min-height:56px;font-size:19px;font-weight:800;' +
        'background:#1a2038;border-bottom:1px solid rgba(255,255,255,.1);z-index:5;border-radius:22px 22px 0 0;}' +
        '.mw-theme-box{animation:none;box-shadow:0 12px 36px rgba(0,0,0,.6);overscroll-behavior:contain;}' +
        '.mw-theme-opt{contain:layout paint;transition:border-color .12s,background .12s,transform .12s;}' +
        '.mw-theme-opt:not(.is-locked):hover{box-shadow:none;}' +
        '.mw-theme-opt.is-active{animation:none;}' +
        '.mw-theme-tabs{display:inline-flex;gap:0;margin:12px 0 4px;padding:3px;border-radius:99px;' +
        'background:rgba(255,255,255,.08);}' +
        '.mw-theme-tab{border:0;border-radius:99px;padding:7px 18px;font-size:13px;font-weight:800;color:rgba(255,255,255,.75);background:transparent;cursor:pointer;}' +
        '.mw-theme-tab.is-on{color:#1a1006;background:var(--mw-accent,#ffb347);}' +
        '.mw-theme-status{display:inline-block;margin:10px 0 2px;padding:6px 14px;border-radius:99px;font-size:12.5px;font-weight:700;' +
        'color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);}' +
        '.mw-theme-cat{margin:18px 2px 8px;font-size:11px;letter-spacing:.14em;color:rgba(255,255,255,.55);}' +
        '.mw-theme-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;}' +
        '.mw-theme-opt{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:10px;padding:10px 10px 12px;' +
        'border-radius:16px;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);box-shadow:none;transform:none;}' +
        '.mw-theme-opt:not(.is-locked):hover{transform:translateY(-4px);border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.09);box-shadow:0 12px 26px rgba(0,0,0,.4);}' +
        '.mw-theme-opt.is-active{border-color:var(--mw-accent,#ffb347);background:rgba(255,255,255,.08);box-shadow:0 0 0 3px rgba(255,179,71,.2);}' +
        '.mw-theme-text{padding:0 4px;}' +
        '.mw-theme-text b{font-size:15px;}' +
        '.mw-theme-text span{font-size:12px;line-height:1.35;}' +
        '.mw-theme-check{position:absolute;top:16px;right:16px;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
        'font-size:14px;font-weight:900;color:#1a1006;background:var(--mw-accent,#ffb347);box-shadow:0 2px 8px rgba(0,0,0,.5);}' +
        '.mw-theme-opt.is-locked{opacity:.55;filter:grayscale(.7);}' +
        '.mw-tp{--p-bg:#101826;--p-bar:#ff7a18;--p-acc:#ffb347;--p-c:#1a2336;position:relative;display:block;height:92px;border-radius:11px;overflow:hidden;' +
        'background:var(--p-bg);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);transform:none;}' +
        '.mw-tp-bar{position:absolute;left:0;right:0;top:0;height:13px;background:var(--p-bar);}' +
        '.mw-tp-bar::after{content:"";position:absolute;left:8px;top:5px;width:34px;height:3px;border-radius:2px;background:var(--p-acc);}' +
        '.mw-tp-hero{position:absolute;left:8px;right:8px;top:21px;height:30px;border-radius:7px;background:linear-gradient(135deg,var(--p-c),var(--p-bar));' +
        'box-shadow:inset 0 0 0 1px var(--p-acc);}' +
        '.mw-tp-c1,.mw-tp-c2{position:absolute;bottom:8px;height:26px;width:calc(50% - 12px);border-radius:6px;background:var(--p-c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);}' +
        '.mw-tp-c1{left:8px;}.mw-tp-c2{right:8px;}' +
        '.mw-theme-opt[data-t="christmas"] .mw-tp{--p-bg:#0d2a1a;--p-bar:#c0262d;--p-acc:#ffd479;--p-c:#1a5c2e;}' +
        '.mw-theme-opt[data-t="coldwar"] .mw-tp{--p-bg:#050d18;--p-bar:#1f6fb2;--p-acc:#7fd4ff;--p-c:#0e2a44;}' +
        '.mw-theme-opt[data-t="classic"] .mw-tp{--p-bg:#070b11;--p-bar:#ff7a18;--p-acc:#ffb347;--p-c:#101826;}' +
        '.mw-theme-opt[data-t="frosted"] .mw-tp{--p-bg:#0e2742;--p-bar:#3d73a8;--p-acc:#cfe9ff;--p-c:#1b4a75;}' +
        '.mw-theme-opt[data-t="radioactive"] .mw-tp{--p-bg:#07120a;--p-bar:#14331b;--p-acc:#8dff2e;--p-c:#0f2a15;}' +
        '.mw-theme-opt[data-t="autumn"] .mw-tp{--p-bg:#1c0a05;--p-bar:#ff8a1f;--p-acc:#ffc15a;--p-c:#2e1409;}' +
        '.mw-theme-opt[data-t="halloween"] .mw-tp{--p-bg:#100b19;--p-bar:#ff8a24;--p-acc:#b36bff;--p-c:#3a1a52;}' +
        '.mw-theme-opt[data-t="golden"] .mw-tp{--p-bg:#1c1710;--p-bar:#e5bb48;--p-acc:#ffe180;--p-c:#3e3525;}' +
        '.mw-theme-switches{margin-top:22px;}' +
        '.mw-theme-switch{border-radius:14px;padding:12px 14px;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);box-shadow:none;}' +
        '.mw-theme-back{display:inline-block;margin:14px 0 2px;}' +
        '@media (max-width:640px){.mw-theme-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}' +
        '@media (max-width:420px){.mw-theme-grid{grid-template-columns:1fr;}}' +
        '@media (max-width:520px){.mw-ach-list{grid-template-columns:1fr;}' +
        '.mw-ach-sum{grid-template-columns:repeat(2,minmax(0,1fr));}}';
      var s = document.createElement('style');
      s.id = 'mw-theme-styles';
      s.textContent = css.replace(/;/g, ' !important;');
      (document.head || document.documentElement).appendChild(s);
    }

    // Updates the locked/unlocked look of Halloween and its countdown text
    function refreshLock() {
      var au = optionEls.autumn;
      if (au) {
        au.classList.add('is-locked');
        au.disabled = true;
        au.setAttribute('aria-disabled', 'true');
        var ad = au.querySelector('.mw-theme-desc');
        if (ad) {
          ad.textContent = 'Locked';
        }
      }
      var el = optionEls.halloween;
      if (!el) {
        return;
      }
      var locked = isLocked('halloween');
      el.classList.toggle('is-locked', locked);
      el.disabled = locked;
      el.setAttribute('aria-disabled', locked ? 'true' : 'false');
      var desc = el.querySelector('.mw-theme-desc');
      if (desc) {
        desc.textContent = locked ? countdownText() : 'Spooky orange and purple';
      }
    }
    function openBox() {
      if (modal) {
        root.classList.add('mw-theme-open'); // CSS pauses the page animations while the box is open
        modal.classList.add('is-open');
        refreshLock();
        renderAch();
        // the countdown only ticks while the box is open
        lockTimer = setInterval(refreshLock, 1000);
      }
    }
    function closeBox() {
      root.classList.remove('mw-theme-open');
      if (modal) {
        modal.classList.remove('is-open');
      }
      if (stylePane && !stylePane.hidden) {
        stylePane.hidden = true;
        if (themePane) {
          themePane.hidden = false;
        }
      }
      if (lockTimer) {
        clearInterval(lockTimer);
        lockTimer = null;
      }
    }

    var achPane, themePane, stylePane, statusEl, tabThemes, tabAch;
    function esc(t) {
      return String(t).replace(/[<>&"]/g, '');
    }
    function renderAch() {
      if (!achPane) {
        return;
      }
      var st = huntState(),
        n = huntFound(st),
        hints = 0,
        k;
      for (k in st.hints || {}) {
        if (st.hints[k]) {
          hints++;
        }
      }
      var onCount = 0;
      HUNT_ACH.forEach(function (a) {
        if (st.ach && st.ach[a[0]]) {
          onCount++;
        }
      });
      var ranks = [
          [0, 'Rookie Elf'],
          [3, 'Junior Elf'],
          [6, 'Head Elf'],
          [9, "Santa's Helper"],
          [12, 'Polar Conductor']
        ],
        rk = ranks[0][1];
      ranks.forEach(function (r) {
        if (n >= r[0]) {
          rk = r[1];
        }
      });
      var tm = '--:--';
      if (st.time) {
        var s = Math.floor(st.time / 1000);
        tm =
          (Math.floor(s / 60) < 10 ? '0' : '') +
          Math.floor(s / 60) +
          ':' +
          (s % 60 < 10 ? '0' : '') +
          (s % 60);
      }
      var h =
        '<div class="mw-ach-sum"><div class="mw-ach-box"><small>RANK</small><b>' +
        rk +
        '</b></div><div class="mw-ach-box"><small>PRESENTS</small><b>' +
        n +
        '/12</b></div><div class="mw-ach-box"><small>SCORE</small><b>' +
        (st.score || 0) +
        '</b></div><div class="mw-ach-box"><small>BEST TIME</small><b>' +
        tm +
        '</b></div></div>';
      h +=
        '<div class="mw-ach-bar"><div class="mw-ach-fill" style="width:' +
        (n / 12) * 100 +
        '%"></div></div><div class="mw-ach-list">';
      HUNT_ACH.forEach(function (a) {
        var on = !!(st.ach && st.ach[a[0]]);
        h +=
          '<div class="mw-ach-it' +
          (on ? ' is-on' : '') +
          '"><div class="mw-ach-ic">' +
          (on ? '&#10003;' : '?') +
          '</div><div><b>' +
          esc(a[1]) +
          '</b><span class="d">' +
          esc(a[2]) +
          '</span></div></div>';
      });
      h +=
        '</div><div class="mw-ach-gold">' +
        (goldenOpen()
          ? '<b>Golden theme unlocked.</b> Pick it as a Christmas style under the Themes tab.'
          : '<b>Golden theme is locked.</b> ' +
            onCount +
            ' of ' +
            HUNT_ACH.length +
            ' achievements earned. Find all 12 presents to unlock it.') +
        ' <a href="' +
        (window.mw && mw.util
          ? mw.util.getUrl(HUNT_PAGE)
          : '/wiki/' + HUNT_PAGE.replace(/ /g, '_')) +
        '">' +
        (n ? 'Back to the hunt' : 'Start the hunt') +
        '</a></div>';
      achPane.innerHTML = h;
    }
    function showTab(which) {
      if (!themePane || !achPane) {
        return;
      }
      themePane.hidden = which !== 'themes';
      achPane.hidden = which !== 'ach';
      if (stylePane) {
        stylePane.hidden = true;
      }
      tabThemes.classList.toggle('is-on', which === 'themes');
      tabAch.classList.toggle('is-on', which === 'ach');
      if (which === 'ach') {
        renderAch();
      }
    }

    // Little mock of the site in the theme's colors, used on every theme / style card
    function makePreview() {
      var pv = document.createElement('span');
      pv.className = 'mw-tp';
      ['bar', 'hero', 'c1', 'c2'].forEach(function (n) {
        var e = document.createElement('span');
        e.className = 'mw-tp-' + n;
        pv.appendChild(e);
      });
      return pv;
    }

    function makeOption(t) {
      var o = document.createElement('button');
      o.type = 'button';
      o.className = 'mw-theme-opt';
      o.setAttribute('role', 'radio');
      o.setAttribute('data-t', t.id);
      var sw = makePreview();
      var tx = document.createElement('span');
      tx.className = 'mw-theme-text';
      var b = document.createElement('b');
      b.textContent = t.name;
      if (t.id === DEFAULT_THEME) {
        var tag = document.createElement('i');
        tag.className = 'mw-theme-tag';
        tag.textContent = 'Default';
        b.appendChild(tag);
      }
      var d = document.createElement('span');
      d.className = 'mw-theme-desc';
      d.textContent = t.desc;
      tx.appendChild(b);
      tx.appendChild(d);
      var ck = document.createElement('span');
      ck.className = 'mw-theme-check';
      ck.textContent = '✓';
      o.appendChild(sw);
      o.appendChild(tx);
      o.appendChild(ck);
      o.addEventListener('click', function () {
        if (isLocked(t.id)) {
          return;
        }
        save(t.id);
        apply(t.id);
        if (STYLES[t.id]) {
          showStyles(t.id);
        } else {
          closeBox();
        }
      });
      if (t.soon) {
        o.className += ' is-locked';
        o.disabled = true;
        o.setAttribute('aria-disabled', 'true');
      }
      optionEls[t.id] = o;
      return o;
    }

    // Second step: ask which style the picked theme should use
    function showStyles(themeId) {
      if (!stylePane) {
        return;
      }
      stylePane.innerHTML = '';
      var head = document.createElement('div');
      head.className = 'mw-theme-cat mw-theme-style-head';
      head.textContent = 'Pick a style for ' + nameOf(themeId);
      stylePane.appendChild(head);
      var grid = document.createElement('div');
      grid.className = 'mw-theme-grid';
      var cur = readStyle(themeId);
      STYLES[themeId].forEach(function (st) {
        var locked = styleLocked(themeId, st.id);
        var o = document.createElement('button');
        o.type = 'button';
        o.className = 'mw-theme-opt' + (locked ? ' is-locked' : '') + (st.id === cur ? ' is-active' : '');
        o.setAttribute('data-t', st.id === 'default' ? themeId : st.id);
        var sw = makePreview();
        var tx = document.createElement('span');
        tx.className = 'mw-theme-text';
        var b = document.createElement('b');
        b.textContent = st.name;
        var d = document.createElement('span');
        d.className = 'mw-theme-desc';
        d.textContent = locked && st.lockedDesc ? st.lockedDesc : st.desc;
        tx.appendChild(b);
        tx.appendChild(d);
        var ck = document.createElement('span');
        ck.className = 'mw-theme-check';
        ck.textContent = '\u2713';
        o.appendChild(sw);
        o.appendChild(tx);
        o.appendChild(ck);
        if (locked) {
          o.disabled = true;
          o.setAttribute('aria-disabled', 'true');
        }
        o.addEventListener('click', function () {
          if (locked) {
            return;
          }
          saveStyle(themeId, st.id);
          apply(read());
          closeBox();
        });
        grid.appendChild(o);
      });
      stylePane.appendChild(grid);
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'mw-theme-back';
      back.textContent = '\u2190 Back to themes';
      back.addEventListener('click', function () {
        showTab('themes');
      });
      stylePane.insertBefore(back, stylePane.firstChild);
      themePane.hidden = true;
      achPane.hidden = true;
      stylePane.hidden = false;
    }

    // Builds one on/off switch. rootClass is the class put on <html>, store is the localStorage key.
    function makeSwitch(title, text, store, rootClass, onChange) {
      var sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'mw-theme-switch';
      sw.setAttribute('role', 'switch');
      var tx = document.createElement('span');
      tx.className = 'mw-theme-text';
      var b = document.createElement('b');
      b.textContent = title;
      var d = document.createElement('span');
      d.textContent = text;
      tx.appendChild(b);
      tx.appendChild(d);
      var track = document.createElement('span');
      track.className = 'mw-theme-track';
      var knob = document.createElement('span');
      knob.className = 'mw-theme-knob';
      track.appendChild(knob);
      sw.appendChild(tx);
      sw.appendChild(track);
      sw.addEventListener('click', function () {
        var on = !root.classList.contains(rootClass);
        try {
          localStorage.setItem(store, on ? '1' : '0');
        } catch (e) {}
        onChange(on);
      });
      return sw;
    }

    function build() {
      if (!document.body) {
        return;
      }
      if (document.getElementById('mw-theme-btn')) {
        return;
      }
      injectStyles();

      // Button (text + arrow, no emoji)
      btn = document.createElement('button');
      btn.id = 'mw-theme-btn';
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      btnLabel = document.createElement('span');
      var caret = document.createElement('span');
      caret.className = 'mw-theme-caret';
      caret.textContent = '▼';
      btn.appendChild(btnLabel);
      btn.appendChild(caret);
      btn.addEventListener('click', openBox);

      // Box
      modal = document.createElement('div');
      modal.className = 'mw-theme-modal';
      var box = document.createElement('div');
      box.className = 'mw-theme-box';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', 'Choose a theme');

      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'mw-theme-close';
      close.textContent = '✕';
      close.addEventListener('click', closeBox);
      box.appendChild(close);

      var title = document.createElement('div');
      title.className = 'mw-theme-title';
      title.textContent = 'Choose your look';
      box.appendChild(title);

      // two tabs: Themes and Hunt achievements
      var tabs = document.createElement('div');
      tabs.className = 'mw-theme-tabs';
      tabThemes = document.createElement('button');
      tabThemes.type = 'button';
      tabThemes.className = 'mw-theme-tab is-on';
      tabThemes.textContent = 'Themes';
      tabAch = document.createElement('button');
      tabAch.type = 'button';
      tabAch.className = 'mw-theme-tab';
      tabAch.textContent = 'Achievements';
      tabThemes.addEventListener('click', function () {
        showTab('themes');
      });
      tabAch.addEventListener('click', function () {
        showTab('ach');
      });
      tabs.appendChild(tabThemes);
      tabs.appendChild(tabAch);
      if (released()) {
        box.appendChild(tabs);
      }
      themePane = document.createElement('div');
      themePane.className = 'mw-theme-pane';
      achPane = document.createElement('div');
      achPane.className = 'mw-theme-pane';
      achPane.hidden = true;
      stylePane = document.createElement('div');
      stylePane.className = 'mw-theme-pane';
      stylePane.hidden = true;
      box.appendChild(themePane);
      box.appendChild(stylePane);
      box.appendChild(achPane);

      // what is on right now
      statusEl = document.createElement('div');
      statusEl.className = 'mw-theme-status';
      themePane.appendChild(statusEl);

      // one heading per group, then that group's themes
      GROUPS.forEach(function (g) {
        var inGroup = THEMES.filter(function (t) {
          return t.group === g;
        });
        if (!inGroup.length) {
          return;
        }
        var head = document.createElement('div');
        head.className =
          'mw-theme-cat' + (g === 'Locked' || g === 'Coming soon' ? ' mw-theme-cat-locked' : '');
        head.textContent = g === 'Locked' ? 'Locked' : g;
        themePane.appendChild(head);
        var grid = document.createElement('div');
        grid.className = 'mw-theme-grid';
        inGroup.forEach(function (t) {
          grid.appendChild(makeOption(t));
        });
        themePane.appendChild(grid);
      });

      // Two switches that work on every theme
      var switches = document.createElement('div');
      switches.className = 'mw-theme-switches';
      animSwitch = makeSwitch(
        'Reduce animations',
        'Turns off motion',
        ANIM_KEY,
        'mw-no-anim',
        applyNoAnim
      );
      hcSwitch = makeSwitch('High contrast', 'Stronger text and borders', HC_KEY, 'mw-hc', applyHC);
      switches.appendChild(animSwitch);
      switches.appendChild(hcSwitch);
      themePane.appendChild(switches);
      applyHC(root.classList.contains('mw-hc'));
      applyNoAnim(root.classList.contains('mw-no-anim'));
      refreshLock();

      modal.appendChild(box);
      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          closeBox();
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeBox();
        }
      });
      document.body.appendChild(modal);

      var slot = document.getElementById('mw-theme-slot');
      if (slot) {
        btn.className = 'mw-theme-inline';
        slot.appendChild(btn);
      } else {
        document.body.appendChild(btn);
      }
      updateUI(read());
      console.log('[Theme] picker built');
    }

    function safeBuild() {
      try {
        build();
      } catch (err) {
        console.error('[Theme] build failed:', err);
      }
    }

    // Keep other open tabs in sync
    window.addEventListener('storage', function (e) {
      if (e.key === KEY) {
        apply(read());
      }
      if (e.key === ANIM_KEY) {
        applyNoAnim(readNoAnim());
      }
    });

    // Build as early as possible, with several fallbacks
    if (document.body) {
      safeBuild();
    }
    document.addEventListener('DOMContentLoaded', safeBuild);
    window.addEventListener('load', safeBuild);
    if (window.mw && mw.loader && mw.loader.using) {
      mw.loader.using('jquery').then(function () {
        $(safeBuild);
      });
    }
  } catch (err) {
    console.error('[Theme] failed to start:', err);
  }
})();

/* ===== Wiki data feed =====
   Reads Module:Json through the API (action=expandtemplates), so Compare and the Trade Value Checker
   use the same data as the wiki tables. Cached for 5 minutes. If it fails, both tools fall back to their old way. */
(function () {
  var KEY = 'mwdata-v2';
  var TTL = 5 * 60 * 1000;
  var promise = null;

  function fetchData() {
    var dfd = $.Deferred();
    $.ajax({
      url: mw.util.wikiScript('api'),
      data: {
        action: 'expandtemplates',
        text: '{{#invoke:Json|all}}',
        prop: 'wikitext',
        format: 'json',
        formatversion: 2
      },
      dataType: 'json',
      timeout: 8000
    })
      .done(function (r) {
        try {
          var d = JSON.parse(r.expandtemplates.wikitext);
          if (!d || !d.items) {
            throw new Error('no items');
          }
          dfd.resolve(d);
        } catch (e) {
          dfd.reject(e);
        }
      })
      .fail(function (e) {
        dfd.reject(e);
      });
    return dfd.promise();
  }

  window.mwData = {
    load: function () {
      if (promise) {
        return promise;
      }
      try {
        var c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        if (c && c.d && Date.now() - c.t < TTL) {
          promise = $.Deferred().resolve(c.d).promise();
          return promise;
        }
      } catch (e) {}
      promise = fetchData().done(function (d) {
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d }));
        } catch (e) {}
      });
      return promise;
    }
  };
})();

/* ===== Buildings from Lua =====
   The Planner and Calculator used to read every gallery page and building page. Now they get the same pieces from
   Module:Json (buildings). If Module:Json is not updated yet, or a page is not in it, the old page reading is used. */
(function () {
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .replace(/s$/, '');
  }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function plain(s) {
    return String(s || '')
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
      .replace(/'''?/g, '');
  }
  function imgUrl(f) {
    return f ? mw.util.getUrl('Special:FilePath/' + f) + '?width=150' : '';
  }

  function buildingHtml(b) {
    var h =
      '<div class="mw-detail-hero tier-' +
      esc(String(b.rarity || '').toLowerCase()) +
      '"><div class="mw-detail-hero-content">' +
      '<div class="mw-detail-hero-tier">' +
      esc(b.rarity) +
      '</div><div class="mw-detail-hero-title">' +
      esc(b.name) +
      '</div></div></div>';
    h += '<div class="mw-detail-stats">';
    (b.stats || []).forEach(function (s) {
      h +=
        '<div class="mw-detail-stat"><div class="mw-detail-stat-label">' +
        esc(s[0]) +
        '</div><div class="mw-detail-stat-value">' +
        esc(s[1]) +
        '</div></div>';
    });
    h += '</div>';
    if (b.intro) {
      h += '<div class="mw-text-block">' + esc(plain(b.intro)) + '</div>';
    }
    (b.units || []).forEach(function (u) {
      h +=
        '<div class="mw-data-card mw-spawned-unit-card"><div class="mw-card-title">' +
        esc(u.name) +
        '</div>';
      (u.stats || []).forEach(function (s) {
        h +=
          '<span class="mw-stat"><span class="mw-stat-label">' +
          esc(s[0]) +
          '</span><span class="mw-stat-value">' +
          esc(s[1]) +
          '</span></span>';
      });
      h += '</div>';
    });
    return h;
  }

  function galleryHtml(list) {
    return list
      .map(function (b) {
        return (
          '<div class="mw-gallery-card tier-' +
          esc(String(b.rarity || '').toLowerCase()) +
          '" data-rarity="' +
          esc(b.rarity) +
          '">' +
          '<div class="mw-gallery-card-img"><img src="' +
          esc(imgUrl(b.image)) +
          '"></div>' +
          '<div class="mw-gallery-card-name"><a title="' +
          esc(b.name) +
          '">' +
          esc(b.name) +
          '</a></div></div>'
        );
      })
      .join('');
  }

  function htmlFor(d, page) {
    var all = d && d.buildings;
    if (!all || !all.length || !(d.v >= 2)) {
      return null;
    }
    var i;
    for (i = 0; i < all.length; i++) {
      if (all[i].name === page) {
        return buildingHtml(all[i]);
      }
    }
    var target = norm(page);
    var list = all.filter(function (b) {
      return norm(b.group) === target || (target === 'blackmarket' && b.bm);
    });
    return list.length ? galleryHtml(list) : null;
  }

  window.mwLuaOrParse = function (page) {
    var dfd = $.Deferred();
    function real() {
      $.getJSON(mw.util.wikiScript('api'), {
        action: 'parse',
        page: page,
        prop: 'text',
        format: 'json',
        formatversion: 2,
        disablelimitreport: 1
      }).then(
        function (r) {
          dfd.resolve(new DOMParser().parseFromString(r.parse.text, 'text/html'));
        },
        function (e) {
          dfd.reject(e);
        }
      );
    }
    if (!window.mwData) {
      real();
      return dfd.promise();
    }
    window.mwData
      .load()
      .done(function (d) {
        var html = null;
        try {
          html = htmlFor(d, page);
        } catch (e) {}
        if (html) {
          dfd.resolve(new DOMParser().parseFromString(html, 'text/html'));
        } else {
          real();
        }
      })
      .fail(real);
    return dfd.promise();
  };
})();

/* ===== Tool data (Lua) =====
   Reads Module:ToolData through the API, so the Generals Combiner, Calculator and Country Planner share one data source.
   Cached for 5 minutes. If it fails, each tool uses the copy of the data built into this file. */
(function () {
  var KEY = 'mwtools-v1';
  var TTL = 5 * 60 * 1000;

  // Tools build themselves from window.mwToolData. If newer data arrives after they were built, rebuild them.
  function remount() {
    var $r = $('#mw-gen-combo, #mw-calc, #mw-planner, .mw-planner');
    if (document.documentElement.classList.contains('mw-pl2-lock')) {
      $r = $r.not('#mw-planner, .mw-planner');
    }
    if (!$r.length) {
      return;
    }
    $r.each(function () {
      $(this).removeData('ready').empty();
    });
    mw.hook('wikipage.content').fire($r.parent());
  }
  var before = null;
  try {
    var c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (c && c.d && c.d.generals) {
      window.mwToolData = c.d;
      before = JSON.stringify(c.d);
    }
    if (c && Date.now() - c.t < TTL) {
      return;
    }
  } catch (e) {}

  if (!window.$ || !window.mw) {
    return;
  }
  $.ajax({
    url: mw.util.wikiScript('api'),
    data: {
      action: 'expandtemplates',
      text: '{{#invoke:ToolData|all}}',
      prop: 'wikitext',
      format: 'json',
      formatversion: 2
    },
    dataType: 'json',
    timeout: 8000
  }).done(function (r) {
    try {
      var d = JSON.parse(r.expandtemplates.wikitext);
      if (!d || !d.generals) {
        throw new Error('no generals');
      }
      window.mwToolData = d;
      sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d }));
      if (JSON.stringify(d) !== before) {
        remount();
      }
    } catch (e) {}
  });
})();

/* Each helper returns the Lua data in the shape the tool expects, or null so the tool keeps its built-in copy */
window.mwToolPick = {
  part: function (name) {
    var d = window.mwToolData;
    return d && d[name] && (d[name].length || Object.keys(d[name]).length) ? d[name] : null;
  },
  generals: function () {
    var d = window.mwToolData;
    if (!d || !d.generals || !d.generals.length) {
      return null;
    }
    return d.generals.map(function (g) {
      return [g.name, g.rarity, g.stats];
    });
  },
  stats: function () {
    var d = window.mwToolData;
    if (!d || !d.stats || !d.stats.length) {
      return null;
    }
    var o = {};
    d.stats.forEach(function (s) {
      o[s.key] = [s.label, s.unit];
    });
    return o;
  },
  effective: function () {
    var d = window.mwToolData;
    if (!d || !d.effective || !d.effective.length) {
      return null;
    }
    return d.effective.map(function (e) {
      return [e.label, e.keys];
    });
  }
};

/* ===== Compare (Module:Compare) =====
   window.mwCompareRender(a, b) asks Module:Compare for the comparison and returns its HTML.
   The Compare page (#mw-cmp-page) uses it too, with two pickers and ?a=...&b=... in the address. */
(function () {
  function parseWikitext(text) {
    return $.ajax({
      url: mw.util.wikiScript('api'),
      type: 'POST',
      data: {
        action: 'parse',
        text: text,
        contentmodel: 'wikitext',
        prop: 'text',
        disablelimitreport: 1,
        format: 'json',
        formatversion: 2
      },
      dataType: 'json',
      timeout: 10000
    }).then(function (r) {
      var html = r && r.parse && r.parse.text;
      if (!html || html.indexOf('mw-cmp') === -1 || html.indexOf('Script error') !== -1) {
        return $.Deferred().reject().promise();
      }
      return html;
    });
  }

  window.mwCompareRender = function (a, b) {
    return parseWikitext('{{#invoke:Compare|render|1=' + a + '|2=' + b + '}}').then(function (html) {
      /* Fandom lazy-loads images: put the real address in src so pictures show in the popup */
      var box = document.createElement('div');
      box.innerHTML = html;
      Array.prototype.forEach.call(box.querySelectorAll('img'), function (im) {
        var src = im.getAttribute('src') || '';
        var real = im.getAttribute('data-src');
        if (!real && im.getAttribute('data-image-name'))
          real = mw.util.getUrl('Special:FilePath/' + im.getAttribute('data-image-name'));
        if (real && (!src || src.indexOf('data:') === 0)) im.setAttribute('src', real);
        if (im.getAttribute('data-srcset')) im.setAttribute('srcset', im.getAttribute('data-srcset'));
        im.classList.remove('lazyload');
      });
      return box.innerHTML;
    });
  };

  function names() {
    return $.ajax({
      url: mw.util.wikiScript('api'),
      data: {
        action: 'expandtemplates',
        text: '{{#invoke:Compare|names}}',
        prop: 'wikitext',
        format: 'json',
        formatversion: 2
      },
      dataType: 'json',
      timeout: 8000
    }).then(function (r) {
      return JSON.parse(r.expandtemplates.wikitext);
    });
  }

  function query(key) {
    var m = location.search.match(new RegExp('[?&]' + key + '=([^&]*)'));
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }

  function initPage() {
    var $pick = $('#mw-cmp-pick');
    if (!$pick.length || $pick.data('ready')) {
      return;
    }
    $pick.data('ready', true);
    var $result = $('#mw-cmp-result');
    names().then(
      function (list) {
        var $a = $('<select class="mw-cmp-sel">');
        var $b = $('<select class="mw-cmp-sel">');
        var groups = {};
        list.forEach(function (x) {
          var g = x.group || 'Other';
          groups[g] = groups[g] || [];
          groups[g].push(x);
        });
        function fill($s, current) {
          $s.append($('<option value="">Choose a building...</option>'));
          Object.keys(groups).forEach(function (g) {
            var $g = $('<optgroup>').attr('label', g);
            groups[g].forEach(function (x) {
              $g.append(
                $('<option>')
                  .val(x.name)
                  .text(x.name + (x.rarity ? ' (' + x.rarity + ')' : ''))
              );
            });
            $s.append($g);
          });
          $s.val(current);
        }
        fill($a, query('a'));
        fill($b, query('b'));
        var $swap = $('<button type="button" class="mw-cmp-swap" title="Swap">⇄</button>');
        $pick.empty().append($a, $swap, $b);

        function run() {
          var a = $a.val();
          var b = $b.val();
          try {
            history.replaceState(null, '', mw.util.getUrl('Compare', { a: a, b: b }));
          } catch (e) {}
          if (!a || !b) {
            $result.empty();
            return;
          }
          $result.html('<div class="mw-cmp mw-cmp-msg">Comparing...</div>');
          window.mwCompareRender(a, b).then(
            function (html) {
              $result.html(html);
            },
            function () {
              $result.html('<div class="mw-cmp mw-cmp-msg">Could not load the comparison.</div>');
            }
          );
        }
        $a.on('change', run);
        $b.on('change', run);
        $swap.on('click', function () {
          var t = $a.val();
          $a.val($b.val());
          $b.val(t);
          run();
        });
        if ($a.val() && $b.val()) {
          run();
        }
      },
      function () {
        $pick.text('The building list could not be loaded.');
      }
    );
  }

  mw.hook('wikipage.content').add(initPage);
  $(initPage);
})();

mw.hook('wikipage.content').add(function ($content) {
  if ($('#mw-compare-bar').length) return;
  if ($content.find('.mw-detail-hero').length) return; // skip building pages
  var $cards = $content.find('.mw-gallery-card');
  if (!$cards.length) return;
  console.log('[Compare] loaded,', $cards.length, 'cards');

  var picked = [];
  var $bar = $('<div id="mw-compare-bar" class="mw-compare-bar"></div>').appendTo('body').hide();
  var $modal = $('<div class="mw-compare-modal"></div>').appendTo('body').hide();

  function nameOf($card) {
    return $card.find('.mw-gallery-card-name a').text().trim();
  }

  function refreshBar() {
    $cards.each(function () {
      $(this).toggleClass('mw-compare-picked', picked.indexOf(nameOf($(this))) !== -1);
    });
    if (!picked.length) {
      $bar.hide();
      return;
    }
    $bar
      .empty()
      .append(
        $('<span class="mw-compare-names">').text(
          picked.join('  vs  ') + (picked.length < 2 ? '  (pick one more)' : '')
        )
      )
      .append(
        $('<button class="mw-compare-go">')
          .text('Compare')
          .prop('disabled', picked.length < 2)
          .on('click', showCompare)
      )
      .append(
        $('<button class="mw-compare-clear">')
          .text('Clear')
          .on('click', function () {
            picked = [];
            refreshBar();
          })
      )
      .show();
  }

  $cards.each(function () {
    var $card = $(this);
    if ($card.find('.mw-compare-btn').length) return;
    $('<button class="mw-compare-btn" type="button">⚖ Compare</button>')
      .on('click', function (e) {
        e.preventDefault();
        var n = nameOf($card),
          i = picked.indexOf(n);
        if (i !== -1) picked.splice(i, 1);
        else {
          if (picked.length === 2) picked.shift();
          picked.push(n);
        }
        refreshBar();
      })
      .appendTo($card);
  });

  function getPageData(name) {
    return $.getJSON(mw.util.wikiScript('api'), {
      action: 'parse',
      page: name,
      prop: 'text',
      format: 'json',
      formatversion: 2,
      disablelimitreport: 1
    }).then(function (r) {
      var doc = new DOMParser().parseFromString(r.parse.text, 'text/html');
      var t = function (el, sel) {
        var n = el.querySelector(sel);
        return n ? n.textContent.trim() : '';
      };
      var stats = [];
      doc.querySelectorAll('.mw-detail-stat').forEach(function (el) {
        stats.push([t(el, '.mw-detail-stat-label'), t(el, '.mw-detail-stat-value')]);
      });
      var units = [];
      doc.querySelectorAll('.mw-spawned-unit-card').forEach(function (el) {
        var u = { name: t(el, '.mw-card-title'), stats: [] };
        el.querySelectorAll('.mw-headline-stat').forEach(function (s) {
          u.stats.push([t(s, '.mw-headline-label'), t(s, '.mw-headline-value')]);
        });
        el.querySelectorAll('.mw-stat').forEach(function (s) {
          u.stats.push([t(s, '.mw-stat-label'), t(s, '.mw-stat-value')]);
        });
        units.push(u);
      });
      return { name: name, tier: t(doc, '.mw-detail-hero-tier'), stats: stats, units: units };
    });
  }

  // Building data comes from Module:Json. Buildings not in the modules yet are read from their page, as before.
  function getData(name) {
    var dfd = $.Deferred();
    function fromPage() {
      getPageData(name).done(dfd.resolve).fail(dfd.reject);
    }
    window.mwData
      .load()
      .done(function (d) {
        var b = (d.buildings || []).filter(function (x) {
          return x.name === name;
        })[0];
        if (!b) {
          fromPage();
          return;
        }
        dfd.resolve({
          name: name,
          tier: b.rarity || '',
          stats: b.stats || [],
          units: (b.units || []).map(function (u) {
            return { name: u.name, stats: u.stats || [] };
          })
        });
      })
      .fail(fromPage);
    return dfd.promise();
  }

  function get(list, label) {
    var f = list.filter(function (s) {
      return s[0] === label;
    })[0];
    return f ? f[1] : '—';
  }

  function num(s) {
    s = String(s).replace(/,/g, '');
    var r = s.match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);
    if (r) return (parseFloat(r[1]) + parseFloat(r[2])) / 2;
    if (/\d\s*x\s*\d/i.test(s)) return null;
    var m = s.match(/-?\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  function lowerIsBetter(label) {
    return /cost|time|cooldown|delay/i.test(label);
  }

  function dps(u) {
    var d = num(get(u.stats, 'Damage')),
      c = num(get(u.stats, 'Attack Cooldown'));
    return d !== null && c ? (d / c).toFixed(1) : null;
  }

  // Fun loading screen: shimmering skeleton rows and a random silly message
  function cmpSkeleton() {
    var msgs = [
      'Counting bricks...',
      'Warming up the tanks...',
      'Asking the generals...',
      'Polishing the helmets...',
      'Sharpening pixels...'
    ];
    var $s = $('<div class="mw-compare-skel">');
    $s.append(
      $('<div class="mw-compare-skel-msg">').text(msgs[Math.floor(Math.random() * msgs.length)])
    );
    $s.append($('<div class="mw-sk mw-sk-title">'));
    for (var i = 0; i < 6; i++) {
      $s.append(
        $('<div class="mw-sk-row">').append(
          $('<div class="mw-sk mw-sk-a">'),
          $('<div class="mw-sk mw-sk-b">'),
          $('<div class="mw-sk mw-sk-b">')
        )
      );
    }
    $s.append($('<div class="mw-sk mw-sk-sub">'));
    $s.append(
      $('<div class="mw-sk-cols">').append(
        $('<div class="mw-sk mw-sk-card">'),
        $('<div class="mw-sk mw-sk-card">')
      )
    );
    return $s;
  }

  // New: the detailed comparison is built by Module:Compare. If that fails, the older popup below is used.
  function showCompare() {
    $modal.empty().append(cmpSkeleton()).show();
    window.mwCompareRender(picked[0], picked[1]).then(
      function (html) {
        var $wrap = $('<div class="mw-compare-lua">');
        $wrap.append(
          $('<button class="mw-compare-close">✕</button>').on('click', function () {
            $modal.hide();
          })
        );
        $wrap.append(
          $('<a class="mw-compare-full">Open full page ↗</a>').attr(
            'href',
            mw.util.getUrl('Compare', { a: picked[0], b: picked[1] })
          )
        );
        $wrap.append($('<div class="mw-compare-luabody">').html(html));
        $modal.empty().append($wrap);
      },
      showCompareOld
    );
  }

  function showCompareOld() {
    $modal.empty().append(cmpSkeleton()).show();
    $.when(getData(picked[0]), getData(picked[1])).then(
      function (A, B) {
        var $wrap = $('<div>');
        $wrap.append(
          $('<button class="mw-compare-close">✕</button>').on('click', function () {
            $modal.hide();
          })
        );
        $wrap.append($('<div class="mw-compare-title">').text(A.name + '  vs  ' + B.name));

        // building stats
        var labels = [];
        A.stats.concat(B.stats).forEach(function (s) {
          if (labels.indexOf(s[0]) === -1) labels.push(s[0]);
        });
        var $t = $('<table>').append(
          $('<tr>').append($('<th>').text('Stat'), $('<th>').text(A.name), $('<th>').text(B.name))
        );
        $t.append(
          $('<tr>').append(
            $('<td>').text('Rarity'),
            $('<td>').text(A.tier || '—'),
            $('<td>').text(B.tier || '—')
          )
        );
        labels.forEach(function (l) {
          var a = get(A.stats, l),
            b = get(B.stats, l),
            na = num(a),
            nb = num(b);
          var $tr = $('<tr>').append($('<td>').text(l), $('<td>').text(a), $('<td>').text(b));
          if (na !== null && nb !== null && na !== nb) {
            var aWins = lowerIsBetter(l) ? na < nb : na > nb;
            $tr
              .children()
              .eq(aWins ? 1 : 2)
              .addClass('mw-better');
          }
          $t.append($tr);
        });
        $wrap.append($('<div class="mw-table-wrapper">').append($t));

        // spawned units
        // Only military buildings spawn units, so skip this whole part when neither page has spawned-unit cards
        var isMilitary = A.units.length > 0 || B.units.length > 0;
        if (isMilitary) {
          $wrap.append($('<div class="mw-compare-sub">').text('Spawned Units'));
        }
        var $cols = $('<div class="mw-compare-cols">');
        [A, B].forEach(function (b) {
          var $c = $('<div class="mw-compare-col">').append(
            $('<div class="mw-compare-col-head">').text(b.name)
          );
          if (!b.units.length)
            $c.append($('<div class="mw-compare-unit">').text('No unit data found.'));
          b.units.forEach(function (u) {
            var $chips = $('<div class="mw-compare-chips">');
            u.stats.forEach(function (s) {
              $chips.append(
                $('<span>').append($('<i>').text(s[0]), document.createTextNode(' ' + s[1]))
              );
            });
            var d = dps(u);
            if (d)
              $chips.append(
                $('<span class="mw-compare-dps">').append(
                  $('<i>').text('DPS'),
                  document.createTextNode(' ' + d)
                )
              );
            $c.append(
              $('<div class="mw-compare-unit">').append(
                $('<div class="mw-compare-unit-name">').text(u.name),
                $chips
              )
            );
          });
          $cols.append($c);
        });
        if (isMilitary) {
          $wrap.append($cols);
        }

        $modal.empty().append($wrap);
      },
      function () {
        $modal.text('Could not load one of the pages.');
      }
    );
  }
});

mw.hook('wikipage.content').add(function ($content) {
  var $root = $content.find('#mw-gen-combo');
  if (!$root.length || $root.data('ready')) return;
  $root.data('ready', true);

  // [name, rarity, bonuses]
  var GENERALS = mwToolPick.generals() || [
    ['Air General', 'Common', { airDamage: 5, airSpeed: 5 }],
    ['Farmer General', 'Common', { productionTime: 5, civilians: 5 }],
    ['Junior General', 'Common', { troopDamage: 10, troopHealth: 10 }],
    ['Armored General', 'Uncommon', { troopHealth: 20, vehicleHealth: 5 }],
    ['Camo General', 'Uncommon', { troopRange: 10, vehicleRange: 10 }],
    ['Infantry General', 'Uncommon', { troopDamage: 15, troopHealth: 15 }],
    ['Senior General', 'Uncommon', { troopHealth: 20, vehicleSpeed: 10, troopDamage: 20 }],
    ['Air Commander', 'Rare', { airHealth: 10, airDamage: 10, healBoost: 100 }],
    [
      'Nuclear Researcher',
      'Rare',
      { nuclearResearchSpeed: 30, researchSpeed: 15, rocketCooldown: -5 }
    ],
    ['President', 'Rare', { questLimit: 1, income: 10, civilians: 10 }],
    ['Crazy Scientist', 'Epic', { scientistSlots: 1, researchSpeed: 20, vehicleSpeed: 10 }],
    ['Dark Lord', 'Epic', { vehicleDamage: 10, vehicleHealth: 20, conquerSpeed: 50 }],
    [
      'General of Doom',
      'Legendary',
      { vehicleDamage: 20, vehicleHealth: 10, conquerLimit: 1, civilians: 10 }
    ],
    [
      'Nuclear General',
      'Legendary',
      { troopHealth: 10, vehicleHealth: 10, nuclearRocketCooldown: -30, rocketCooldown: -15 }
    ],
    ['Rich Businessman', 'Legendary', { productionTime: 10, income: 10, restockTime: -15 }],
    [
      'Emperor',
      'Mythic',
      { airHealth: 30, civilians: 20, radioactiveChance: 15, productionTime: 5, conquerLimit: 1 }
    ],
    [
      'Empress',
      'Mythic',
      { vehicleHealth: 25, income: 10, civilians: 25, superChargeChance: 15, conquerLimit: 1 }
    ],
    [
      'Death General',
      'Secret',
      { burnChance: 20, vehicleHealth: 30, builders: 2, conquerLimit: 4 }
    ],
    [
      'Shark Queen',
      'Secret',
      { vehicleHealth: 50, income: 10, civilians: 30, lifesteal: 10, conquerLimit: 2 }
    ],
    [
      'Toxic Overlord',
      'Secret',
      { vehicleHealth: 20, civilians: 30, radioactiveChance: 10, rocketLimit: 2, conquerLimit: 1 }
    ],
    ['Warlord', 'Secret', { rocketLimit: 5, vehicleHealth: 30, civilians: 30, conquerLimit: 2 }],
    [
      'Alien General',
      'Cosmic',
      { alienMutationChance: 20, vehicleHealth: 50, civilians: 40, conquerLimit: 3 }
    ],
    [
      'Airforce Elite General',
      'Titan',
      { airHealth: 40, income: 5, civilians: 30, airDamage: 40, conquerLimit: 3 }
    ],
    [
      'Angel Elite General',
      'Titan',
      { airHealth: 40, income: 5, civilians: 30, troopHealth: 40, vehicleHealth: 40 }
    ],
    [
      'Builder Elite General',
      'Titan',
      {
        restockTime: -30,
        income: 10,
        builders: 3,
        buildSpeed: 10,
        researchSpeed: 15,
        civilians: 50
      }
    ],
    [
      'Communication Elite General',
      'Titan',
      { troopRange: 10, civilians: 30, income: 5, vehicleSpeed: 20, conquerLimit: 3 }
    ],
    [
      'Corrupted General',
      'Titan',
      { productionTime: 7.5, income: 5, civilians: 30, allDamage: 25, allHealth: 25 }
    ],
    [
      'Mech Elite General',
      'Titan',
      {
        vehicleDamage: 50,
        vehicleHealth: 30,
        vehicleRange: 10,
        allSpeed: -10,
        civilians: 30,
        conquerLimit: 5
      }
    ],
    [
      'Necromancer General',
      'Titan',
      { productionTime: 5, income: 10, civilians: 40, lifesteal: 5, rocketLimit: 3 }
    ],
    [
      'Null General',
      'Titan',
      {
        productionTime: 5,
        income: 5,
        civilians: 25,
        allSpeed: 5,
        conquerLimit: 4,
        allDamage: 30,
        allHealth: 30
      }
    ],
    [
      'Orbital Elite General',
      'Titan',
      { vehicleDamage: 40, income: 5, civilians: 30, airDamage: 40, conquerLimit: 4 }
    ],
    [
      'Rage Elite General',
      'Titan',
      { income: 10, civilians: 40, conquerLimit: 3, allDamage: 40, allSpeed: 10 }
    ]
  ];

  var RARITIES = mwToolPick.part('rarities') || [
    'Common',
    'Uncommon',
    'Rare',
    'Epic',
    'Legendary',
    'Mythic',
    'Secret',
    'Cosmic',
    'Titan'
  ];

  // key: [label, unit]   unit: '%' percent, '' flat number, 's' seconds
  var STATS = mwToolPick.stats() || {
    income: ['Income', '%'],
    civilians: ['Civilians', ''],
    productionTime: ['Production Speed', '%'],
    troopHealth: ['Troop Health', '%'],
    troopDamage: ['Troop Damage', '%'],
    troopRange: ['Troop Range', '%'],
    vehicleHealth: ['Vehicle Health', '%'],
    vehicleDamage: ['Vehicle Damage', '%'],
    vehicleRange: ['Vehicle Range', '%'],
    vehicleSpeed: ['Vehicle Speed', '%'],
    airHealth: ['Air Unit Health', '%'],
    airDamage: ['Air Unit Damage', '%'],
    airSpeed: ['Air Unit Speed', '%'],
    allHealth: ['All Health', '%'],
    allDamage: ['All Damage', '%'],
    allSpeed: ['All Speed', '%'],
    lifesteal: ['Lifesteal', '%'],
    healBoost: ['Med Heli Heal', '%'],
    burnChance: ['Burn Chance', '%'],
    radioactiveChance: ['Radioactive Mutation Chance', '%'],
    superChargeChance: ['Super Charge Chance', '%'],
    alienMutationChance: ['Alien Mutation', '%'],
    conquerLimit: ['Conquer Limit', ''],
    conquerSpeed: ['Conquer Speed', '%'],
    buildSpeed: ['Build Speed', '%'],
    builders: ['Builders', ''],
    restockTime: ['Restock Time', 's'],
    researchSpeed: ['Research Speed', '%'],
    nuclearResearchSpeed: ['Nuclear Research (Fallout)', '%'],
    scientistSlots: ['Research Slots', ''],
    rocketCooldown: ['Rocket Cooldown', 's'],
    nuclearRocketCooldown: ['Nuclear Rocket CD (Fallout)', 's'],
    rocketLimit: ['Rocket Limit', ''],
    questLimit: ['Quest Limit', '']
  };
  var ORDER = Object.keys(STATS);

  // effective totals: category stat + the matching "all" stat
  var EFFECTIVE = mwToolPick.effective() || [
    ['Troop Damage', ['troopDamage', 'allDamage']],
    ['Troop Health', ['troopHealth', 'allHealth']],
    ['Vehicle Damage', ['vehicleDamage', 'allDamage']],
    ['Vehicle Health', ['vehicleHealth', 'allHealth']],
    ['Vehicle Speed', ['vehicleSpeed', 'allSpeed']],
    ['Air Unit Damage', ['airDamage', 'allDamage']],
    ['Air Unit Health', ['airHealth', 'allHealth']],
    ['Air Unit Speed', ['airSpeed', 'allSpeed']]
  ];

  var SLOT_LABELS = mwToolPick.part('slotLabels') || [
    'Slot 1',
    'Slot 2 (+1 General Slot research)',
    'Slot 3 (Extra General gamepass)'
  ];
  var picks = [null, null, null];

  function fmt(v, unit) {
    var n = Math.round(v * 100) / 100;
    return (n > 0 ? '+' : '') + n + unit; // unit is '%', 's' or ''
  }

  var $ui = $('<div class="mw-gc"></div>');
  var $slots = $('<div class="mw-gc-slots"></div>').appendTo($ui);
  var $out = $('<div class="mw-gc-out"></div>').appendTo($ui);
  var $selects = [];

  SLOT_LABELS.forEach(function (label, i) {
    var $wrap = $('<label class="mw-gc-slot"></label>').append(
      $('<span class="mw-gc-slot-label">').text(label)
    );
    var $sel = $('<select class="mw-gc-select"></select>').appendTo($wrap);
    $sel.on('change', function () {
      picks[i] = this.value === '' ? null : parseInt(this.value, 10);
      refresh();
    });
    $selects.push($sel);
    $slots.append($wrap);
  });

  function fillSelects() {
    $selects.forEach(function ($sel, i) {
      $sel.empty().append($('<option value="">— none —</option>'));
      RARITIES.forEach(function (r) {
        var $g = $('<optgroup>').attr('label', r);
        GENERALS.forEach(function (g, idx) {
          if (g[1] !== r) return;
          var takenElsewhere = picks.some(function (p, j) {
            return j !== i && p === idx;
          });
          var $o = $('<option>').val(idx).text(g[0]).prop('disabled', takenElsewhere);
          if (picks[i] === idx) $o.prop('selected', true);
          $g.append($o);
        });
        if ($g.children().length) $sel.append($g);
      });
    });
  }

  function refresh() {
    fillSelects();
    var chosen = picks.map(function (p) {
      return p === null ? null : GENERALS[p];
    });
    var any = chosen.filter(Boolean);
    $out.empty();
    if (!any.length) {
      $out.append(
        $(
          '<div class="mw-gc-empty">Pick two or three generals to see their combined bonuses.</div>'
        )
      );
      return;
    }
    if (any.length === 1)
      $out.append($('<div class="mw-gc-hint">Pick a second general to combine.</div>'));

    var total = {};
    any.forEach(function (g) {
      Object.keys(g[2]).forEach(function (k) {
        total[k] = (total[k] || 0) + g[2][k];
      });
    });

    // main table
    var $t = $('<table class="mw-gc-table"></table>');
    var $h = $('<tr><th>Bonus</th></tr>');
    chosen.forEach(function (g) {
      if (g) $h.append($('<th>').text(g[0]));
    });
    $h.append('<th class="mw-gc-total">Total</th>');
    $t.append($h);
    ORDER.forEach(function (k) {
      if (total[k] === undefined) return;
      var u = STATS[k][1];
      var $r = $('<tr>').append($('<td>').text(STATS[k][0]));
      chosen.forEach(function (g) {
        if (g)
          $r.append(
            $('<td>')
              .text(g[2][k] !== undefined ? fmt(g[2][k], u) : '—')
              .toggleClass('mw-gc-dim', g[2][k] === undefined)
          );
      });
      $r.append($('<td class="mw-gc-total">').text(fmt(total[k], u)));
      $t.append($r);
    });
    $out.append(
      $('<div class="mw-gc-sub">Combined bonuses</div>'),
      $('<div class="mw-gc-scroll">').append($t)
    );

    // effective by unit type
    var $e = $('<div class="mw-gc-eff"></div>');
    EFFECTIVE.forEach(function (row) {
      var v = 0,
        has = false;
      row[1].forEach(function (k) {
        if (total[k] !== undefined) {
          v += total[k];
          has = true;
        }
      });
      if (has)
        $e.append(
          $('<div class="mw-gc-chip">').append(
            $('<i>').text(row[0]),
            document.createTextNode(' ' + fmt(v, '%'))
          )
        );
    });
    if ($e.children().length) {
      $out.append(
        $(
          '<div class="mw-gc-sub">Effective by unit type <span class="mw-gc-note">' +
            '(All-bonuses added in)</span></div>'
        ),
        $e
      );
    }
    $out.append(
      $(
        '<div class="mw-gc-foot">Assumes bonuses add together. Civilians, Conquer Limit, Builders, ' +
          'Rocket Limit, Research Slots and Quest Limit are flat numbers. Cooldown and restock bonuses ' +
          'are in seconds. Duplicate generals can’t be equipped twice.</div>'
      )
    );
  }

  $root.empty().append($ui);
  refresh();
});

/* ===== Event countdown: <span class="mw-countdown" data-end="2026-11-07T18:00:00Z" data-ended="Event ended">Ends soon</span> ===== */
(function () {
  var nodes = [];
  function collect() {
    nodes = Array.prototype.slice.call(document.querySelectorAll('.mw-countdown[data-end]'));
  }
  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }
  function tick() {
    var now = Date.now();
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var end = Date.parse(el.getAttribute('data-end'));
      if (isNaN(end)) {
        continue;
      }
      var pre = el.getAttribute('data-prefix') || '';
      var left = Math.floor((end - now) / 1000);
      if (left <= 0) {
        el.textContent = el.getAttribute('data-ended') || 'Ended';
        el.classList.add('mw-countdown-done');
        continue;
      }
      var d = Math.floor(left / 86400);
      var h = Math.floor((left % 86400) / 3600);
      var m = Math.floor((left % 3600) / 60);
      var s = left % 60;
      if (el.classList.contains('mw-cd-boxes')) {
        // built with DOM nodes and textContent, so data-prefix can never inject HTML
        while (el.firstChild) {
          el.removeChild(el.firstChild);
        }
        if (pre) {
          var preNode = document.createElement('span');
          preNode.className = 'mw-cd-pre';
          preNode.textContent = pre;
          el.appendChild(preNode);
        }
        var parts = [
          [String(d), 'days'],
          [pad(h), 'hours'],
          [pad(m), 'min'],
          [pad(s), 'sec']
        ];
        for (var p = 0; p < parts.length; p++) {
          var cell = document.createElement('span');
          cell.className = 'mw-cd-cell';
          var num = document.createElement('b');
          num.textContent = parts[p][0];
          var label = document.createElement('i');
          label.textContent = parts[p][1];
          cell.appendChild(num);
          cell.appendChild(label);
          el.appendChild(cell);
        }
      } else {
        el.textContent =
          pre + (d > 0 ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
      }
    }
  }
  /* Starts no matter when the countdown shows up: page load, late-loaded content, or a page that was cached. */
  var timer = null;
  function run() {
    collect();
    if (nodes.length) {
      tick();
    }
  }
  function start() {
    run();
    if (!timer) {
      timer = setInterval(function () {
        if (!document.hidden) {
          tick();
        }
      }, 1000);
    }
  }
  var pending = null;
  function changed() {
    var q = document.querySelectorAll('.mw-countdown[data-end]');
    if (q.length !== nodes.length) {
      return true;
    }
    for (var i = 0; i < q.length; i++) {
      if (q[i] !== nodes[i]) {
        return true;
      }
    }
    return false;
  }
  function later() {
    clearTimeout(pending);
    pending = setTimeout(function () {
      // the countdown rewrites its own boxes every second, so only react when the list of countdowns changed
      if (changed()) {
        run();
      }
    }, 120);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  window.addEventListener('load', start);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      run();
    }
  });
  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(start);
  }
  if (window.MutationObserver) {
    new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  }
})();

/* ===== Search suggestions for the homepage search bar ===== */
(function () {
  function init() {
    var box = document.querySelector('.mw-search-box');
    if (!box) {
      return;
    }
    var input = box.querySelector('input[type="search"], input[name="search"]');
    if (!input || input.getAttribute('data-suggest')) {
      return;
    }
    input.setAttribute('data-suggest', '1');
    input.setAttribute('autocomplete', 'off');

    var api = ((window.mw && mw.config && mw.config.get('wgScriptPath')) || '') + '/api.php';
    var list = document.createElement('div');
    list.className = 'mw-suggest';
    list.setAttribute('role', 'listbox');
    list.style.display = 'none';
    box.appendChild(list);

    var items = [],
      active = -1,
      timer = null,
      ctrl = null,
      cache = {};

    function close() {
      list.style.display = 'none';
      active = -1;
    }
    function highlight(i) {
      var kids = list.children;
      for (var k = 0; k < kids.length; k++) {
        kids[k].classList.toggle('is-active', k === i);
      }
      active = i;
    }
    function render(titles, urls, q) {
      list.innerHTML = '';
      items = [];
      if (!titles.length) {
        close();
        return;
      }
      titles.forEach(function (t, i) {
        var a = document.createElement('a');
        a.href = urls[i];
        a.setAttribute('role', 'option');
        var low = t.toLowerCase(),
          at = low.indexOf(q.toLowerCase());
        if (at > -1) {
          a.appendChild(document.createTextNode(t.slice(0, at)));
          var b = document.createElement('b');
          b.textContent = t.slice(at, at + q.length);
          a.appendChild(b);
          a.appendChild(document.createTextNode(t.slice(at + q.length)));
        } else {
          a.textContent = t;
        }
        list.appendChild(a);
        items.push(a);
      });
      list.style.display = 'block';
      active = -1;
    }
    function fetchSuggestions(q) {
      if (cache[q]) {
        render(cache[q][0], cache[q][1], q);
        return;
      }
      if (ctrl && ctrl.abort) {
        ctrl.abort();
      }
      ctrl = window.AbortController ? new AbortController() : null;
      var url =
        api + '?action=opensearch&format=json&namespace=0&limit=8&search=' + encodeURIComponent(q);
      fetch(url, { credentials: 'same-origin', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          if (input.value.trim() !== q) {
            return;
          }
          cache[q] = [data[1] || [], data[3] || []];
          render(cache[q][0], cache[q][1], q);
        })
        .catch(function () {});
    }

    input.addEventListener('input', function () {
      var q = input.value.trim();
      clearTimeout(timer);
      if (q.length < 2) {
        close();
        return;
      }
      timer = setTimeout(function () {
        fetchSuggestions(q);
      }, 120);
    });
    input.addEventListener('keydown', function (e) {
      if (list.style.display === 'none') {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlight((active + 1) % items.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlight((active - 1 + items.length) % items.length);
      } else if (e.key === 'Enter' && active > -1) {
        e.preventDefault();
        window.location.href = items[active].href;
      } else if (e.key === 'Escape') {
        close();
      }
    });
    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) {
        close();
      }
    });
    input.addEventListener('focus', function () {
      if (items.length) {
        list.style.display = 'block';
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ===== Search bar: turn off the browser's own white dropdown, and rotate the placeholder ===== */
(function () {
  function init() {
    var box = document.querySelector('.mw-search-box');
    if (!box) {
      return;
    }
    var input = box.querySelector('input[type="search"], input[name="search"]');
    if (!input) {
      return;
    }
    input.removeAttribute('list');
    input.setAttribute('autocomplete', 'off');
    var lists = box.querySelectorAll('datalist');
    for (var i = 0; i < lists.length; i++) {
      lists[i].parentNode.removeChild(lists[i]);
    }

    var tips = [
      'Search the wiki...',
      'Try: Generals',
      'Try: War Pass',
      'Try: Crates',
      'Try: Halloween Event',
      'Try: Territories'
    ];
    var n = 0;
    setInterval(function () {
      if (document.activeElement === input || input.value) {
        return;
      }
      n = (n + 1) % tips.length;
      input.placeholder = tips[n];
    }, 3000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* ===== Mini War Calculator =====
   Put this on any page:   <div id="mw-calc"></div>
   Optional:  <div id="mw-calc" data-factories="Factories" data-military="Military"></div>
   data-factories / data-military = the pages whose gallery cards list the buildings (default: Factories and Military).
   Tabs: Generals, Factories, Army.
   Factories and Army read the building pages live from the wiki (same stat boxes the Compare tool reads). */
mw.hook('wikipage.content').add(function ($content) {
  var $root = $content.find('#mw-calc');
  if (!$root.length || $root.data('ready')) return;
  $root.data('ready', true);

  var PAGES = {
    factories: $root.attr('data-factories') || 'Factories',
    military: $root.attr('data-military') || 'Military'
  };

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function fmt(n, d) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    var p = Math.pow(10, d === undefined ? 2 : d);
    return (Math.round(n * p) / p).toLocaleString();
  }
  function num(s) {
    s = String(s).replace(/,/g, '');
    var r = s.match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);
    if (r) return (parseFloat(r[1]) + parseFloat(r[2])) / 2;
    var m = s.match(/-?\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }
  function seconds(s) {
    // "1m 30s", "28s", "2h" -> seconds
    s = String(s).toLowerCase();
    var t = 0,
      any = false,
      m,
      re = /(\d+(?:\.\d+)?)\s*(d|h|m|s)/g;
    while ((m = re.exec(s))) {
      any = true;
      t += parseFloat(m[1]) * { d: 86400, h: 3600, m: 60, s: 1 }[m[2]];
    }
    return any ? t : num(s);
  }
  function field(label, value, cb, step) {
    var w = el('label', 'mw-calc-field');
    w.appendChild(el('span', '', label));
    var i = el('input');
    i.type = 'number';
    i.value = value;
    i.step = step || 'any';
    i.min = 0;
    i.addEventListener('input', function () {
      cb(parseFloat(i.value) || 0);
    });
    w.appendChild(i);
    return w;
  }
  function sumField(label, cb, hint) {
    // accepts "25" or "25+10+5": boosts add together
    var w = el('label', 'mw-calc-field');
    w.appendChild(el('span', '', label));
    var i = el('input');
    i.type = 'text';
    i.value = '0';
    i.placeholder = hint || 'e.g. 25+10';
    i.addEventListener('input', function () {
      var t = 0;
      i.value.split('+').forEach(function (x) {
        t += parseFloat(x) || 0;
      });
      cb(t);
    });
    w.appendChild(i);
    return w;
  }
  function check(label, cb) {
    var w = el('label', 'mw-calc-check'),
      c = el('input');
    c.type = 'checkbox';
    c.addEventListener('change', function () {
      cb(c.checked);
    });
    w.appendChild(c);
    w.appendChild(document.createTextNode(' ' + label));
    return w;
  }
  function out(rows) {
    // rows: [[label, value], ...]
    var g = el('div', 'mw-calc-out');
    rows.forEach(function (r) {
      var c = el('div', 'mw-calc-chip');
      c.appendChild(el('i', '', r[0]));
      c.appendChild(document.createTextNode(' ' + r[1]));
      g.appendChild(c);
    });
    return g;
  }
  function btn(text, fn, cls) {
    var b = el('button', 'mw-calc-btn ' + (cls || ''), text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  /* ---------- shell ---------- */
  var shell = el('div', 'mw-calc');
  var tabs = el('div', 'mw-calc-tabs');
  var body = el('div', 'mw-calc-body');
  shell.appendChild(tabs);
  shell.appendChild(body);
  var TABS = [
    ['gen', 'Generals'],
    ['fac', 'Factories'],
    ['army', 'Army']
  ];
  var panels = {},
    tabBtns = {};
  TABS.forEach(function (t) {
    var b = btn(
      t[1],
      function () {
        show(t[0]);
      },
      'mw-calc-tab'
    );
    tabBtns[t[0]] = b;
    tabs.appendChild(b);
    var p = el('div', 'mw-calc-panel');
    p.style.display = 'none';
    panels[t[0]] = p;
    body.appendChild(p);
  });
  var built = {};
  function show(k) {
    TABS.forEach(function (t) {
      panels[t[0]].style.display = t[0] === k ? '' : 'none';
      tabBtns[t[0]].classList.toggle('is-on', t[0] === k);
    });
    if (!built[k]) {
      built[k] = true;
      ({ gen: buildGen, fac: buildFac, army: buildArmy })[k](panels[k]);
    }
  }

  /* ================= 2. GENERAL COMBOS ================= */
  /* Each general: [name, rarity, { stat: value, ... }] */
  var GENERALS = [
    ['Air General', 'Common', { airDamage: 5, airSpeed: 5 }],
    ['Farmer General', 'Common', { productionTime: 5, civilians: 5 }],
    ['Junior General', 'Common', { troopDamage: 10, troopHealth: 10 }],
    ['Armored General', 'Uncommon', { troopHealth: 20, vehicleHealth: 5 }],
    ['Camo General', 'Uncommon', { troopRange: 10, vehicleRange: 10 }],
    ['Infantry General', 'Uncommon', { troopDamage: 15, troopHealth: 15 }],
    ['Senior General', 'Uncommon', { troopHealth: 20, vehicleSpeed: 10, troopDamage: 20 }],
    ['Air Commander', 'Rare', { airHealth: 10, airDamage: 10, healBoost: 100 }],
    [
      'Nuclear Researcher',
      'Rare',
      { nuclearResearchSpeed: 30, researchSpeed: 15, rocketCooldown: -5 }
    ],
    ['President', 'Rare', { questLimit: 1, income: 10, civilians: 10 }],
    ['Crazy Scientist', 'Epic', { scientistSlots: 1, researchSpeed: 20, vehicleSpeed: 10 }],
    ['Dark Lord', 'Epic', { vehicleDamage: 10, vehicleHealth: 20, conquerSpeed: 50 }],
    [
      'General of Doom',
      'Legendary',
      { vehicleDamage: 20, vehicleHealth: 10, conquerLimit: 1, civilians: 10 }
    ],
    [
      'Nuclear General',
      'Legendary',
      { troopHealth: 10, vehicleHealth: 10, nuclearRocketCooldown: -30, rocketCooldown: -15 }
    ],
    ['Rich Businessman', 'Legendary', { productionTime: 10, income: 10, restockTime: -15 }],
    [
      'Emperor',
      'Mythic',
      { airHealth: 30, civilians: 20, radioactiveChance: 15, productionTime: 5, conquerLimit: 1 }
    ],
    [
      'Empress',
      'Mythic',
      { vehicleHealth: 25, income: 10, civilians: 25, superChargeChance: 15, conquerLimit: 1 }
    ],
    [
      'Death General',
      'Secret',
      { burnChance: 20, vehicleHealth: 30, builders: 2, conquerLimit: 4 }
    ],
    [
      'Shark Queen',
      'Secret',
      { vehicleHealth: 50, income: 10, civilians: 30, lifesteal: 10, conquerLimit: 2 }
    ],
    [
      'Toxic Overlord',
      'Secret',
      { vehicleHealth: 20, civilians: 30, radioactiveChance: 10, rocketLimit: 2, conquerLimit: 1 }
    ],
    ['Warlord', 'Secret', { rocketLimit: 5, vehicleHealth: 30, civilians: 30, conquerLimit: 2 }],
    [
      'Alien General',
      'Cosmic',
      { alienMutationChance: 20, vehicleHealth: 50, civilians: 40, conquerLimit: 3 }
    ],
    [
      'Airforce Elite General',
      'Titan',
      { airHealth: 40, income: 5, civilians: 30, airDamage: 40, conquerLimit: 3 }
    ],
    [
      'Angel Elite General',
      'Titan',
      { airHealth: 40, income: 5, civilians: 30, troopHealth: 40, vehicleHealth: 40 }
    ],
    [
      'Builder Elite General',
      'Titan',
      {
        restockTime: -30,
        income: 10,
        builders: 3,
        buildSpeed: 10,
        researchSpeed: 15,
        civilians: 50
      }
    ],
    [
      'Communication Elite General',
      'Titan',
      { troopRange: 10, civilians: 30, income: 5, vehicleSpeed: 20, conquerLimit: 3 }
    ],
    [
      'Corrupted General',
      'Titan',
      { productionTime: 7.5, income: 5, civilians: 30, allDamage: 25, allHealth: 25 }
    ],
    [
      'Mech Elite General',
      'Titan',
      {
        vehicleDamage: 50,
        vehicleHealth: 30,
        vehicleRange: 10,
        allSpeed: -10,
        civilians: 30,
        conquerLimit: 5
      }
    ],
    [
      'Necromancer General',
      'Titan',
      { productionTime: 5, income: 10, civilians: 40, lifesteal: 5, rocketLimit: 3 }
    ],
    [
      'Null General',
      'Titan',
      {
        productionTime: 5,
        income: 5,
        civilians: 25,
        allSpeed: 5,
        conquerLimit: 4,
        allDamage: 30,
        allHealth: 30
      }
    ],
    [
      'Orbital Elite General',
      'Titan',
      { vehicleDamage: 40, income: 5, civilians: 30, airDamage: 40, conquerLimit: 4 }
    ],
    [
      'Rage Elite General',
      'Titan',
      { income: 10, civilians: 40, conquerLimit: 3, allDamage: 40, allSpeed: 10 }
    ]
  ];
  var STATS = {
    income: ['Income', '%'],
    civilians: ['Civilians', ''],
    productionTime: ['Production Speed', '%'],
    troopHealth: ['Troop Health', '%'],
    troopDamage: ['Troop Damage', '%'],
    troopRange: ['Troop Range', '%'],
    vehicleHealth: ['Vehicle Health', '%'],
    vehicleDamage: ['Vehicle Damage', '%'],
    vehicleRange: ['Vehicle Range', '%'],
    vehicleSpeed: ['Vehicle Speed', '%'],
    airHealth: ['Air Unit Health', '%'],
    airDamage: ['Air Unit Damage', '%'],
    airSpeed: ['Air Unit Speed', '%'],
    allHealth: ['All Health', '%'],
    allDamage: ['All Damage', '%'],
    allSpeed: ['All Speed', '%'],
    lifesteal: ['Lifesteal', '%'],
    healBoost: ['Med Heli Heal', '%'],
    burnChance: ['Burn Chance', '%'],
    radioactiveChance: ['Radioactive Mutation Chance', '%'],
    superChargeChance: ['Super Charge Chance', '%'],
    alienMutationChance: ['Alien Mutation', '%'],
    conquerLimit: ['Conquer Limit', ''],
    conquerSpeed: ['Conquer Speed', '%'],
    buildSpeed: ['Build Speed', '%'],
    builders: ['Builders', ''],
    restockTime: ['Restock Time', 's'],
    researchSpeed: ['Research Speed', '%'],
    nuclearResearchSpeed: ['Nuclear Research (Fallout)', '%'],
    scientistSlots: ['Research Slots', ''],
    rocketCooldown: ['Rocket Cooldown', 's'],
    nuclearRocketCooldown: ['Nuclear Rocket CD (Fallout)', 's'],
    rocketLimit: ['Rocket Limit', ''],
    questLimit: ['Quest Limit', '']
  };
  var RARS = mwToolPick.part('rarities') || [
    'Common',
    'Uncommon',
    'Rare',
    'Epic',
    'Legendary',
    'Mythic',
    'Secret',
    'Cosmic',
    'Titan'
  ];
  function signed(v, u) {
    var n = Math.round(v * 100) / 100;
    return (n > 0 ? '+' : '') + n + u;
  }
  function buildGen(p) {
    var picks = [null, null, null],
      selects = [],
      res = el('div');
    var slots = el('div', 'mw-calc-row');
    ['Slot 1', 'Slot 2', 'Slot 3'].forEach(function (lab, i) {
      var w = el('label', 'mw-calc-field');
      w.appendChild(el('span', '', lab));
      var s = el('select');
      selects.push(s);
      w.appendChild(s);
      s.addEventListener('change', function () {
        picks[i] = s.value === '' ? null : parseInt(s.value, 10);
        fill();
        render();
      });
      slots.appendChild(w);
    });
    function fill() {
      selects.forEach(function (s, i) {
        s.innerHTML = '';
        s.appendChild(new Option('— none —', ''));
        RARS.forEach(function (r) {
          var g = document.createElement('optgroup');
          g.label = r;
          GENERALS.forEach(function (x, idx) {
            if (x[1] !== r) return;
            var o = new Option(x[0], idx);
            o.disabled = picks.some(function (q, j) {
              return j !== i && q === idx;
            });
            o.selected = picks[i] === idx;
            g.appendChild(o);
          });
          s.appendChild(g);
        });
      });
    }
    function render() {
      res.innerHTML = '';
      var chosen = picks
        .filter(function (x) {
          return x !== null;
        })
        .map(function (x) {
          return GENERALS[x];
        });
      if (!chosen.length) {
        res.appendChild(
          el('div', 'mw-calc-hint', 'Pick up to three generals to see their combined bonuses.')
        );
        return;
      }
      var total = {};
      chosen.forEach(function (g) {
        Object.keys(g[2]).forEach(function (k) {
          total[k] = (total[k] || 0) + g[2][k];
        });
      });
      var t = el('table', 'mw-calc-table'),
        hr = el('tr');
      hr.appendChild(el('th', '', 'Bonus'));
      chosen.forEach(function (g) {
        hr.appendChild(el('th', '', g[0]));
      });
      hr.appendChild(el('th', 'is-total', 'Total'));
      t.appendChild(hr);
      Object.keys(STATS).forEach(function (k) {
        if (total[k] === undefined) return;
        var tr = el('tr');
        tr.appendChild(el('td', '', STATS[k][0]));
        chosen.forEach(function (g) {
          tr.appendChild(el('td', '', g[2][k] !== undefined ? signed(g[2][k], STATS[k][1]) : '—'));
        });
        tr.appendChild(el('td', 'is-total', signed(total[k], STATS[k][1])));
        t.appendChild(tr);
      });
      var wrap = el('div', 'mw-calc-scroll');
      wrap.appendChild(t);
      res.appendChild(wrap);
      var eff = [
        ['Troop Damage', ['troopDamage', 'allDamage']],
        ['Troop Health', ['troopHealth', 'allHealth']],
        ['Vehicle Damage', ['vehicleDamage', 'allDamage']],
        ['Vehicle Health', ['vehicleHealth', 'allHealth']],
        ['Vehicle Speed', ['vehicleSpeed', 'allSpeed']],
        ['Air Unit Damage', ['airDamage', 'allDamage']],
        ['Air Unit Health', ['airHealth', 'allHealth']],
        ['Air Unit Speed', ['airSpeed', 'allSpeed']]
      ];
      var rows = [];
      eff.forEach(function (r) {
        var v = 0,
          has = false;
        r[1].forEach(function (k) {
          if (total[k] !== undefined) {
            v += total[k];
            has = true;
          }
        });
        if (has) rows.push([r[0], signed(v, '%')]);
      });
      if (rows.length) {
        res.appendChild(el('div', 'mw-calc-sub', 'Effective by unit type (All-bonuses added in)'));
        res.appendChild(out(rows));
      }
    }
    slots.appendChild(
      btn(
        'Clear',
        function () {
          picks = [null, null, null];
          fill();
          render();
        },
        'mw-calc-go is-clear'
      )
    );
    p.appendChild(slots);
    p.appendChild(res);
    fill();
    render();
  }

  /* ================= wiki loading ================= */
  var cache = {};
  function api(page) {
    if (cache[page]) return cache[page];
    return (cache[page] = mwLuaOrParse(page));
  }
  function listPage(page) {
    // names of the buildings on a gallery page
    return api(page).then(function (doc) {
      var names = [];
      doc.querySelectorAll('.mw-gallery-card-name a').forEach(function (a) {
        var n = a.textContent.trim();
        if (n && names.indexOf(n) === -1) names.push(n);
      });
      return names;
    });
  }
  function txt(root, sel) {
    var n = root.querySelector(sel);
    return n ? n.textContent.trim() : '';
  }
  function building(name) {
    return api(name).then(function (doc) {
      var stats = {};
      doc.querySelectorAll('.mw-detail-stat').forEach(function (e) {
        var l = txt(e, '.mw-detail-stat-label');
        if (l) stats[l] = txt(e, '.mw-detail-stat-value');
      });
      var units = [];
      doc.querySelectorAll('.mw-spawned-unit-card').forEach(function (e) {
        var u = { name: txt(e, '.mw-card-title'), stats: {} };
        e.querySelectorAll('.mw-headline-stat').forEach(function (s) {
          var l = txt(s, '.mw-headline-label');
          if (l) u.stats[l] = txt(s, '.mw-headline-value');
        });
        e.querySelectorAll('.mw-stat').forEach(function (s) {
          var l = txt(s, '.mw-stat-label');
          if (l) u.stats[l] = txt(s, '.mw-stat-value');
        });
        units.push(u);
      });
      return { name: name, stats: stats, units: units };
    });
  }
  function find(stats, re) {
    for (var k in stats) {
      if (re.test(k)) return stats[k];
    }
    return null;
  }

  /* generic "pick buildings" list used by Factories and Army */
  function picker(p, pageName, onChange, loadingText) {
    var sel = el('select'),
      add = btn(
        'Add',
        function () {
          if (sel.value) {
            onAdd(sel.value);
          }
        },
        'mw-calc-go'
      );
    var row = el('div', 'mw-calc-row');
    var w = el('label', 'mw-calc-field mw-calc-grow');
    w.appendChild(el('span', '', 'Building'));
    w.appendChild(sel);
    row.appendChild(w);
    row.appendChild(add);
    p.appendChild(row);
    sel.appendChild(new Option(loadingText || 'Loading…', ''));
    var onAdd = function () {};
    listPage(pageName).then(
      function (names) {
        sel.innerHTML = '';
        sel.appendChild(new Option('— choose a building —', ''));
        names.forEach(function (n) {
          sel.appendChild(new Option(n, n));
        });
        if (!names.length) sel.firstChild.textContent = 'No buildings found on "' + pageName + '"';
      },
      function () {
        sel.innerHTML = '';
        sel.appendChild(new Option('Could not load "' + pageName + '"', ''));
      }
    );
    return {
      onAdd: function (f) {
        onAdd = f;
      }
    };
  }

  /* ================= 3. FACTORIES ================= */
  function buildFac(p) {
    var items = []; // { name, d, n }
    var boosts = { market: 0, extra: 0 };
    var boxes = el('div', 'mw-calc-boxes'),
      list = el('div', 'mw-calc-list'),
      res = el('div');
    var admin = false;
    boxes.appendChild(
      sumField('Market boost % (max 45)', function (v) {
        boosts.market = v;
        render();
      })
    );
    boxes.appendChild(
      sumField('Other boosts % (statues, generals… add them: 10+25)', function (v) {
        boosts.extra = v;
        render();
      })
    );
    boxes.appendChild(
      check('Admin Abuse is active (removes the market cap)', function (v) {
        admin = v;
        render();
      })
    );
    var pk = picker(p, PAGES.factories, null);
    p.appendChild(boxes);
    p.appendChild(list);
    p.appendChild(res);
    p.appendChild(
      btn(
        'Clear all',
        function () {
          items = [];
          render();
        },
        'mw-calc-go is-clear'
      )
    );
    pk.onAdd(function (name) {
      var ex = items.filter(function (i) {
        return i.name === name;
      })[0];
      if (ex) {
        ex.n++;
        render();
        return;
      }
      var it = { name: name, d: null, n: 1 };
      items.push(it);
      render();
      building(name).then(function (d) {
        it.d = d;
        render();
      });
    });
    function perSec(d) {
      var prod = find(d.stats, /production|income|output/i);
      if (!prod) return null;
      var m = /\(\s*([\d,.]+)\s*\/\s*s\s*\)/i.exec(prod);
      if (m) return parseFloat(m[1].replace(/,/g, ''));
      m = /([\d,.]+)\s*\/\s*([\d,.]+\s*[smhd]?)/i.exec(prod);
      if (m) {
        var t = seconds(/[smhd]/i.test(m[2]) ? m[2] : m[2] + 's');
        if (t) return parseFloat(m[1].replace(/,/g, '')) / t;
      }
      var a = num(prod),
        cyc = find(d.stats, /grow time|cycle|production time/i),
        t2 = cyc ? seconds(cyc) : null;
      return a !== null && t2 ? a / t2 : null;
    }
    function render() {
      list.innerHTML = '';
      res.innerHTML = '';
      if (!items.length) {
        res.appendChild(
          el(
            'div',
            'mw-calc-hint',
            'Add factories to see their output per second, minute and hour.'
          )
        );
        return;
      }
      var mk = admin ? boosts.market : Math.min(boosts.market, 45),
        mult = 1 + (mk + boosts.extra) / 100,
        ps = 0,
        cost = 0,
        civ = 0,
        miss = [];
      items.forEach(function (it, idx) {
        var r = el('div', 'mw-calc-item');
        r.appendChild(el('a', 'mw-calc-item-name', it.name)).href = mw.util.getUrl(it.name);
        if (!it.d) {
          r.appendChild(el('span', 'mw-calc-item-note', 'loading…'));
        } else {
          var s = perSec(it.d);
          if (s === null) {
            miss.push(it.name);
            r.appendChild(el('span', 'mw-calc-item-note', 'no production info found'));
          } else r.appendChild(el('span', 'mw-calc-item-note', fmt(s * mult, 3) + '/s each'));
          if (s !== null) ps += s * mult * it.n;
          var c = num(find(it.d.stats, /^cost/i) || '');
          if (c !== null) cost += c * it.n;
          var cv = num(find(it.d.stats, /civilian/i) || '');
          if (cv !== null) civ += cv * it.n;
        }
        r.appendChild(
          btn(
            '−',
            function () {
              if (--it.n <= 0) items.splice(idx, 1);
              render();
            },
            'mw-calc-mini'
          )
        );
        r.appendChild(el('span', 'mw-calc-count', String(it.n)));
        r.appendChild(
          btn(
            '+',
            function () {
              it.n++;
              render();
            },
            'mw-calc-mini'
          )
        );
        r.appendChild(
          btn(
            '✕',
            function () {
              items.splice(idx, 1);
              render();
            },
            'mw-calc-mini is-danger'
          )
        );
        list.appendChild(r);
      });
      var rows = [
        ['Per second', fmt(ps, 3)],
        ['Per minute', fmt(ps * 60)],
        ['Per hour', fmt(ps * 3600)],
        ['Per day', fmt(ps * 86400)],
        ['Total cost', '$' + fmt(cost, 0)],
        ['Civilian slots', fmt(civ, 0)]
      ];
      if (ps > 0 && cost > 0)
        rows.push(['Payback (if output is cash)', fmt(cost / ps / 60, 1) + ' min']);
      res.appendChild(out(rows));
      if (miss.length)
        res.appendChild(
          el(
            'div',
            'mw-calc-hint',
            'No production stat found for: ' +
              miss.join(', ') +
              '. They are left out of the totals.'
          )
        );
    }
    render();
  }

  /* ================= 4. ARMY ================= */
  function buildArmy(p) {
    var items = []; // { name, d, units:[{u, qty}] }
    var boost = { dmg: 0, hp: 0 };
    var boxes = el('div', 'mw-calc-boxes'),
      list = el('div', 'mw-calc-list'),
      res = el('div');
    boxes.appendChild(
      sumField('Damage boosts % (general + statue + research: 20+10+5)', function (v) {
        boost.dmg = v;
        render();
      })
    );
    boxes.appendChild(
      sumField('Health boosts % (add them: 20+10+5)', function (v) {
        boost.hp = v;
        render();
      })
    );
    var pk = picker(p, PAGES.military, null);
    p.appendChild(boxes);
    p.appendChild(list);
    p.appendChild(res);
    p.appendChild(
      btn(
        'Clear all',
        function () {
          items = [];
          render();
        },
        'mw-calc-go is-clear'
      )
    );
    pk.onAdd(function (name) {
      if (
        items.filter(function (i) {
          return i.name === name;
        }).length
      )
        return;
      var it = { name: name, d: null, units: [], n: 1 };
      items.push(it);
      render();
      building(name).then(function (d) {
        it.d = d;
        it.units = d.units.map(function (u) {
          return { u: u, qty: 1 };
        });
        render();
      });
    });
    function render() {
      list.innerHTML = '';
      res.innerHTML = '';
      if (!items.length) {
        res.appendChild(
          el(
            'div',
            'mw-calc-hint',
            'Add military buildings, then set how many of each unit you will have.'
          )
        );
        return;
      }
      var HP = 0,
        DPS = 0,
        count = 0;
      items.forEach(function (it, idx) {
        var box = el('div', 'mw-calc-group'),
          head = el('div', 'mw-calc-item');
        head.appendChild(el('a', 'mw-calc-item-name', it.name)).href = mw.util.getUrl(it.name);
        if (!it.d) head.appendChild(el('span', 'mw-calc-item-note', 'loading…'));
        else {
          var st = num(find(it.d.stats, /^strength/i) || ''),
            ups = find(it.d.stats, /units per spawn/i),
            spt = find(it.d.stats, /spawn time/i);
          head.appendChild(
            el(
              'span',
              'mw-calc-item-note',
              (st !== null ? 'Strength ' + fmt(st, 0) + ' · ' : '') +
                (ups ? ups + ' units' : '') +
                (spt ? ' / ' + spt : '')
            )
          );
        }
        head.appendChild(
          btn(
            '−',
            function () {
              if (--it.n <= 0) items.splice(idx, 1);
              render();
            },
            'mw-calc-mini'
          )
        );
        head.appendChild(el('span', 'mw-calc-count', '×' + it.n));
        head.appendChild(
          btn(
            '+',
            function () {
              it.n++;
              render();
            },
            'mw-calc-mini'
          )
        );
        head.appendChild(
          btn(
            '✕',
            function () {
              items.splice(idx, 1);
              render();
            },
            'mw-calc-mini is-danger'
          )
        );
        box.appendChild(head);
        if (it.d && !it.units.length)
          box.appendChild(el('div', 'mw-calc-hint', 'This page has no spawned-unit cards.'));
        it.units.forEach(function (x) {
          var s = x.u.stats,
            hp = num(find(s, /health|hp/i) || ''),
            dmg = num(find(s, /^damage|dmg/i) || ''),
            cd = num(find(s, /cooldown|reload/i) || '');
          var r = el('div', 'mw-calc-item mw-calc-unit');
          r.appendChild(el('span', 'mw-calc-item-name', x.u.name));
          var dps = dmg !== null && cd ? (dmg * (1 + boost.dmg / 100)) / cd : null,
            h = hp !== null ? hp * (1 + boost.hp / 100) : null;
          r.appendChild(
            el(
              'span',
              'mw-calc-item-note',
              (h !== null ? fmt(h, 0) + ' HP' : 'no HP') +
                ' · ' +
                (dps !== null ? fmt(dps, 1) + ' DPS' : 'no DPS')
            )
          );
          var q = el('input', 'mw-calc-qty');
          q.type = 'number';
          q.min = 0;
          q.value = x.qty;
          q.addEventListener('input', function () {
            x.qty = Math.max(0, parseInt(q.value, 10) || 0);
            update();
          });
          r.appendChild(q);
          box.appendChild(r);
          x._h = h;
          x._d = dps;
        });
        list.appendChild(box);
      });
      var summary = el('div');
      res.appendChild(summary);
      function update() {
        HP = 0;
        DPS = 0;
        count = 0;
        var STR = 0;
        items.forEach(function (it) {
          if (it.d) {
            var sv = num(find(it.d.stats, /^strength/i) || '');
            if (sv !== null) STR += sv * it.n;
          }
          it.units.forEach(function (x) {
            count += x.qty;
            if (x._h) HP += x._h * x.qty;
            if (x._d) DPS += x._d * x.qty;
          });
        });
        summary.innerHTML = '';
        summary.appendChild(
          out([
            ['Game Strength (buildings)', fmt(STR, 0)],
            ['Units', fmt(count, 0)],
            ['Total HP', fmt(HP, 0)],
            ['Total DPS', fmt(DPS, 1)],
            ['Power score (HP × DPS)', fmt(HP * DPS, 0)],
            ['Time to deal 100,000 dmg', DPS ? fmt(100000 / DPS, 1) + ' s' : '—']
          ])
        );
        summary.appendChild(
          el(
            'div',
            'mw-calc-hint',
            "Game Strength is the sum of each building's Strength stat × how many you have. Power score is " +
              'a separate comparison number (HP × DPS).'
          )
        );
      }
      update();
    }
    render();
  }

  $root.empty().append(shell);
  show('gen');
});
/* Mini War Country Planner.
   Put <div id="mw-planner"></div> on a page. Options:
   data-pages="Houses,Factories,Military"       palette categories
   data-layout-page="Base Layouts/Economy 1"    wiki page holding an exported layout to place automatically
   data-layout-title="Economy Layout"           title shown on the open button */
mw.hook('wikipage.content').add(function ($content) {
  $content.find('.mw-planner, #mw-planner').each(function () {
    mwPlannerMount($(this));
  });
});

function mwPlannerMount($root) {
  if ($root.data('ready')) return;
  $root.data('ready', true);

  /* data tables */

  /* statues and labs: r = base radius */
  var INFLUENCE = mwToolPick.part('influence') || {
    'Worker Statue': { r: 10, kind: 'speed', val: 10 },
    'Worker Statue V2': { r: 20, kind: 'speed', val: 20 },
    'Manager Statue': { r: 15.5, kind: 'speed', val: 25 },
    'Silver Beast Statue': { r: 21, kind: 'speed', val: 30 },
    'Gold Beast Statue': { r: 20, kind: 'speed', val: 50 },
    'Soldier Statue': { r: 15.5, kind: 'mil', dmg: 20 },
    'Tank Statue': { r: 15.5, kind: 'mil', veh: 10 },
    'Helicopter Statue': { r: 15.5, kind: 'mil', air: 10 },
    'Spider Mech Statue': { r: 14.5, kind: 'mil', veh: 20, air: 20 },
    'Minigun Statue': { r: 15, kind: 'mil', dmg: 35, veh: 35, air: 35, inf: 35 },
    'Golden Pumpkin Boss Statue': {
      r: 14.5,
      kind: 'mil',
      dmg: 40,
      veh: 40,
      air: 40,
      inf: 40,
      better: 19
    },
    'Silver Pumpkin Boss Statue': {
      r: 14.5,
      kind: 'mil',
      dmg: 20,
      veh: 20,
      air: 20,
      inf: 20,
      better: 19
    },
    'UFO Research Lab': { r: 25, kind: 'lab' },
    'Drone Research Station': { r: 25, kind: 'lab' },
    'Anomaly Laboratory': { r: 25, kind: 'lab' },
    'Anomaly Research Center': { r: 36, kind: 'lab', fast: true, better: 48 },
    'Statue Of Snow': { r: 20, kind: 'chance', target: 'Cold War', val: 25 },
    'Halloween Statue': { r: 20, kind: 'chance', target: 'Anomaly', val: 25 },
    'Silver Halloween Statue': { r: 20, kind: 'chance', target: 'Anomaly', val: 100 },
    'Golden Halloween Statue': { r: 20, kind: 'chance', target: 'Anomaly', val: 200 },
    'Alien Statue': { r: 40, kind: 'chance', target: 'Alien', val: 50 },
    'Big Magnet': { r: 25, kind: 'visual' },
    'Storage Center': { r: 10, kind: 'visual' },
    'Super Worker Statue': { r: 20, kind: 'visual' },
    'Logistics Center': { r: 30, kind: 'visual' },
    'Shield Generator': { r: 30, kind: 'visual' }
  };

  /* research: needs = parent research */
  var RESEARCH = mwToolPick.part('research') || [
    { id: 'plot', name: 'Bigger Plot', note: 'Grid becomes 160 × 128' },
    { id: 'pop', name: 'Population', note: '+1 citizen per house' },
    { id: 'auto1', name: 'Automation', note: '+1 output per worker slot' },
    { id: 'auto2', name: 'Advanced Automation', note: '+2 per worker slot', needs: 'auto1' },
    { id: 'auto3', name: 'Autonomous Automation', note: '+3 per worker slot', needs: 'auto2' },
    { id: 'smart', name: 'Smart Factories', note: '-25% factory cycle time' },
    { id: 'civ3', name: 'Civilians III', note: '+15 max citizens' },
    { id: 'civpass', name: 'x2 Civilians Pass', note: '+50 max citizens' },
    { id: 'money', name: 'x2 Money Pass', note: 'Doubles income' },
    { id: 'radius', name: 'Statue Radius', note: '+25% statue radius' },
    { id: 'radius2', name: 'Better Statue Radius', note: '+35% statue radius', needs: 'radius' },
    { id: 'sw', name: '+1 Max Super Workers', note: '+1 Super Worker per house' }
  ];
  var CLAN = mwToolPick.part('clan') || [
    { id: 'conquer', name: 'Bigger Conquer', note: '+2 cap' },
    { id: 'cpop', name: 'Population', note: '+20 civilians' },
    { id: 'civil', name: 'Civilization', note: '+30 civilians', needs: 'cpop' },
    { id: 'cbuild', name: 'Clan Builders', note: '+2 builders' },
    { id: 'carch', name: 'Clan Architects', note: '+2 builders', needs: 'cbuild' }
  ];
  var CASH = mwToolPick.part('cash') || [
    ['None', 0],
    ['T1  +5%', 5],
    ['T2  +10%', 10],
    ['T3  +15%', 15],
    ['T4  +25%', 25],
    ['T5  +30%', 30],
    ['T6  +40%', 40]
  ];

  /* general: name, income%, speed%, civilians, conquer, builders, rockets */
  var GENERALS = mwToolPick.part('plannerGenerals') || [
    ['None', 0, 0, 0, 0, 0, 0],
    ['Empress', 10, 0, 25, 1, 0, 0],
    ['Rich Businessman', 10, 10, 0, 0, 0, 0],
    ['President', 10, 0, 10, 0, 0, 0],
    ['Shark Queen', 10, 0, 30, 2, 0, 0],
    ['Emperor', 0, 5, 20, 1, 0, 0],
    ['Farmer General', 0, 5, 5, 0, 0, 0],
    ['General of Doom', 0, 0, 10, 1, 0, 0],
    ['Toxic Overlord', 0, 0, 30, 1, 0, 2],
    ['Warlord', 0, 0, 30, 2, 0, 5],
    ['Death General', 0, 0, 0, 4, 2, 0],
    ['Alien General', 0, 0, 40, 3, 0, 0],
    ['Mech Elite General', 0, 0, 30, 5, 0, 0],
    ['Rage Elite General', 10, 0, 40, 3, 0, 0],
    ['Communication Elite General', 5, 0, 30, 3, 0, 0],
    ['Orbital Elite General', 5, 0, 30, 4, 0, 0],
    ['Builder Elite General', 10, 0, 50, 0, 3, 0],
    ['Airforce Elite General', 5, 0, 30, 3, 0, 0],
    ['Angel Elite General', 5, 0, 30, 0, 0, 0],
    ['Null General', 5, 5, 25, 4, 0, 0],
    ['Corrupted General', 5, 7.5, 30, 0, 0, 0],
    ['Necromancer General', 10, 5, 40, 0, 0, 3]
  ];
  var GENERALS_ROWS = GENERALS;
  var GEN_FIELDS = { name: 0, income: 1, speed: 2, civ: 3, conquer: 4, builders: 5, rockets: 6 };

  /* conquered: id, label, max, sell%, citizens */
  var CONQUERED = mwToolPick.part('conquered') || [
    ['camps', 'Camps', 6, 5, 5],
    ['garrisons', 'Garrisons', 6, 15, 10],
    ['bases', 'Mil. Bases', 6, 20, 15],
    ['labs', 'Labs', 6, 20, 15],
    ['rigs', 'Oil Rigs', 6, 15, 20],
    ['city', 'City', 1, 25, 30]
  ];

  var HELP = [
    [
      'Navigation',
      [
        ['Pan', 'Scroll'],
        ['Zoom', 'Ctrl + scroll, or the + / − buttons'],
        ['Fit to window', 'Fit button']
      ]
    ],
    [
      'Pieces',
      [
        ['Place a piece', 'Drag from the palette onto the board (or double-click it)'],
        ['Select', 'Click a piece'],
        ['Add to selection', 'Shift + click or Ctrl + click'],
        ['Select an area', 'Drag on an empty part of the board'],
        ['Deselect all', 'Esc'],
        ['Move 1 / 5 cells', 'Arrow keys / Shift + arrow keys'],
        ['Rotate 90°', 'R'],
        ['Copy / Paste', 'Ctrl + C / Ctrl + V'],
        ['Undo / Redo', 'Ctrl + Z / Ctrl + Shift + Z or Ctrl + Y'],
        ['Delete', 'Delete key'],
        ['Snap to buildings', 'S'],
        ['Rename', 'Double-click a piece or use the Name field'],
        ['Recolor', 'Color picker in the left panel']
      ]
    ],
    [
      'Saving',
      [
        ['Export / Import', 'Saves or loads your layout as a .md file'],
        ['Auto-save', 'Your layout is also saved in this browser']
      ]
    ]
  ];

  var RARITIES = [
    ['Common', '#9aa4b2'],
    ['Uncommon', '#3fb950'],
    ['Rare', '#3b82f6'],
    ['Epic', '#a855f7'],
    ['Legendary', '#f59e0b'],
    ['Mythic', '#ef4444'],
    ['Secret', '#14b8a6'],
    ['Cosmic', '#d946ef'],
    ['Titan', '#e5e7eb']
  ];
  var RARITY_RE =
    /\b(uncommon|common|rare|epic|legendary|mythic|secret|cosmic|titan|divine|winter|christmas|halloween|limited|alien|event)\b/i;

  var RAR_ORDER = [
    'Common',
    'Uncommon',
    'Rare',
    'Epic',
    'Legendary',
    'Mythic',
    'Secret',
    'Cosmic',
    'Titan',
    'Divine',
    'Winter',
    'Christmas',
    'Halloween',
    'Limited',
    'Alien',
    'Event'
  ];
  /* tile colors per rarity: top, bottom */
  var RARITY = {
    Common: ['#7a8599', '#434c5e'],
    Uncommon: ['#44b064', '#1f6136'],
    Rare: ['#4a8dff', '#1f50ad'],
    Epic: ['#b062ff', '#6a2aae'],
    Legendary: ['#ffb02e', '#a85d06'],
    Mythic: ['#ff5a5a', '#8f1d2c'],
    Secret: ['#22c7b3', '#0b6a5f'],
    Cosmic: ['#7b7dff', '#2f2f94'],
    Titan: ['#ffd24a', '#e0245e'],
    Divine: ['#fff3b0', '#e6b422'],
    Winter: ['#8edaff', '#2b7fb8'],
    Christmas: ['#ff6b6b', '#1f7a3a'],
    Limited: ['#ff9ad5', '#9d2f78'],
    Alien: ['#7dff9a', '#1f8a4a'],
    Event: ['#ff9a3c', '#a8430a'],
    Halloween: ['#ff9a3c', '#a8430a'],
    'Crafted Lv 1': ['#9bd16b', '#4a7a1f'],
    'Crafted Lv 2': ['#5fb3ff', '#1f5fa8'],
    'Crafted Lv 3': ['#f0a23c', '#a85d06'],
    Unsorted: ['#4d5b78', '#2a3347']
  };
  var SUFFIX = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, q: 1e15, qa: 1e15, qi: 1e18, sx: 1e21, sp: 1e24, oc: 1e27 };

  var STAT_WORDS = {
    builder: /workshop|builders? hub|architect/i,
    rocket: /rocket|warhead|missile/i,
    cloner: /military cloner|titan replicator/i,
    house: /house|residen|apartment|villa|mansion/i
  };

  /* state */
  var PAGES = ($root.attr('data-pages') || 'Houses,Factories,Military,Special,Black Market')
    .split(',')
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);
  /* an old data-pages on the wiki page must not hide Special and Black Market */
  ['Special', 'Black Market', 'Crafting'].forEach(function (p) {
    if (PAGES.indexOf(p) < 0) PAGES.push(p);
  });
  var LAYOUT_PAGE = $root.attr('data-layout-page') || '',
    LAYOUT_TITLE = $root.attr('data-layout-title') || $root.attr('data-title') || '';
  var layoutPage = $root.attr('data-layout-page') || '',
    layoutInline = $root.attr('data-layout') || '';
  var layoutMode = false,
    layoutTitle = LAYOUT_TITLE;
  var KEY =
      'mwPlanner2' +
      (LAYOUT_PAGE || layoutInline
        ? ':' + (LAYOUT_PAGE || 'inline-' + layoutInline.length + '-' + LAYOUT_TITLE)
        : ''),
    SIZEKEY = 'mwPlannerSizes1',
    PRICEKEY = 'mwPlannerPrices2';
  var preset = null;
  var CELL = 12,
    PAD = 160,
    zoom = 1,
    snap = true,
    showGrid = true,
    showRings = false,
    showMini = true,
    tool = 'select';
  var pieces = [],
    selected = [],
    nextId = 1,
    defs = {},
    imgs = {},
    sizes = {},
    prices = {},
    born = {};
  var gemDefs = {};
  /* numbers copied from the game config (Module:Production): per = ResourcesPerGrow, grow = GrowTime in seconds */
  var PRODUCTION = mwToolPick.part('production') || {};
  var SW_MAX = mwToolPick.part('superWorkers') || {};
  var SW_BONUS = mwToolPick.part('swBonus') || 1.25;
  var GEM_SW_BONUS = mwToolPick.part('gemSwBonus') || 1.25;
  var CRAFTING = mwToolPick.part('crafting') || { recipes: [], skip: [], baseSlots: 2 };
  var craftByName = {};
  (CRAFTING.recipes || []).forEach(function (r) {
    craftByName[r.name] = r;
  });
  function swCapOf(p) {
    var d = defOf(p);
    if (SW_MAX[p.name]) return SW_MAX[p.name].max + (isOn('research', 'sw') ? 1 : 0);
    if (typeof d.sw === 'number' && d.sw > 0) return d.sw + (isOn('research', 'sw') ? 1 : 0);
    return null;
  }
  function isHouse(p) {
    var d = defOf(p);
    return !!(d.civ || SW_MAX[p.name] || d.group === 'Houses' || d.page === 'Houses');
  }
  function isProd(p) {
    return !!(gemDefs[p.name] || PRODUCTION[p.name] || defOf(p).prod);
  }
  function swOf(p) {
    var v = Math.max(0, Math.floor(p.sw || 0)),
      cap = swCapOf(p);
    return cap === null ? v : Math.min(v, cap);
  }
  var settings = {
    research: {},
    clan: {},
    cash: 0,
    generals: [0, 0, 0],
    conquered: {},
    market: 0,
    sw: 0
  };
  var drag = null,
    hoverPiece = null,
    clipboard = [],
    undoStack = [],
    redoStack = [],
    cache = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null');
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
    return null;
  }
  function toNum(t) {
    var m = /-?[\d,]*\.?\d+/.exec(String(t || '').replace(/\s/g, ''));
    return m ? parseFloat(m[0].replace(/,/g, '')) : null;
  }
  function fmt(n, d) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return n.toLocaleString(undefined, { maximumFractionDigits: d === undefined ? 0 : d });
  }
  function perSec(t) {
    var m = /\(\s*([\d,.]+)\s*\/\s*s\s*\)/i.exec(t || '');
    if (m) return parseFloat(m[1].replace(/,/g, ''));
    m = /([\d,.]+)\s*(?:\/|per)\s*(s|sec|second|m|min|minute|h|hr|hour)s?\b/i.exec(t || '');
    if (m)
      return (
        parseFloat(m[1].replace(/,/g, '')) /
        ({ s: 1, m: 60, h: 3600 }[m[2].charAt(0).toLowerCase()] || 1)
      );
    m = /([\d,.]+)\s*\/\s*([\d,.]+)\s*([smh]?)/i.exec(t || '');
    if (m) {
      var secs = parseFloat(m[2]) * ({ s: 1, m: 60, h: 3600 }[(m[3] || 's').toLowerCase()] || 1);
      if (secs) return parseFloat(m[1].replace(/,/g, '')) / secs;
    }
    return null;
  }
  /* "500Q" -> 5e17 */
  function parseQty(t) {
    var m = /^\s*([\d.,]+)\s*(qi|qa|sx|sp|oc|k|m|b|t|q)?\s*$/i.exec(String(t || ''));
    if (!m) return 0;
    return parseFloat(m[1].replace(/,/g, '')) * (m[2] ? SUFFIX[m[2].toLowerCase()] : 1);
  }
  function bigFmt(n) {
    var names = [
      ['Oc', 1e27],
      ['Sp', 1e24],
      ['Sx', 1e21],
      ['Qi', 1e18],
      ['Q', 1e15],
      ['T', 1e12],
      ['B', 1e9],
      ['M', 1e6],
      ['K', 1e3]
    ];
    for (var i = 0; i < names.length; i++)
      if (n >= names[i][1]) return fmt(n / names[i][1], 2) + names[i][0];
    return fmt(n, 0);
  }
  sizes = store(SIZEKEY) || {};
  prices = store(PRICEKEY) || {};

  function isOn(group, id) {
    var list = group === 'research' ? RESEARCH : CLAN,
      r;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) r = list[i];
    if (!settings[group][id]) return false;
    return !(r && r.needs) || isOn(group, r.needs);
  }
  function plotSize() {
    return isOn('research', 'plot') ? [160, 128] : [128, 112];
  }

  function button(label, cb, cls, title) {
    var b = el('button', 'mw-pl2-btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    if (title) b.title = title;
    b.addEventListener('click', cb);
    return b;
  }

  /* shell: header, left dock, board, right dock, status bar */
  $root.empty().addClass('mw-pl2-host');
  var shell = el('div', 'mw-pl2'),
    isOpen = false;
  var head = el('div', 'mw-pl2-head'),
    body = el('div', 'mw-pl2-body'),
    status = el('div', 'mw-pl2-status');
  var left = el('div', 'mw-pl2-left'),
    mid = el('div', 'mw-pl2-mid'),
    right = el('div', 'mw-pl2-right');
  body.appendChild(left);
  body.appendChild(mid);
  body.appendChild(right);
  shell.appendChild(head);
  shell.appendChild(body);
  shell.appendChild(status);
  var launch = el('div', 'mw-pl2-launch');
  launch.appendChild(el('div', 'mw-pl2-launchtitle', LAYOUT_TITLE || 'Country Planner'));
  var thumbCv = el('canvas', 'mw-pl2-thumbcv');
  thumbCv.style.display = 'none';
  launch.appendChild(thumbCv);
  launch.appendChild(
    el(
      'div',
      'mw-pl2-launchtext',
      LAYOUT_PAGE
        ? 'Open this base layout in the full-screen planner. You can move things around and make it your own.'
        : 'Plan your whole base on a full-screen grid. Place buildings, see statue boosts, and check your stats, income and calculators.'
    )
  );
  launch.appendChild(
    button(
      LAYOUT_PAGE || layoutInline ? 'Open Layout' : 'Open Planner',
      function () {
        openPlanner();
      },
      'is-gold is-big'
    )
  );
  $root[0].appendChild(launch);

  var wrap = el('div', 'mw-pl2-wrap'),
    canvas = el('canvas', 'mw-pl2-canvas');
  wrap.appendChild(canvas);
  var selCard = el('div', 'mw-pl2-selcard'),
    tip = el('div', 'mw-pl2-tip'),
    toast = el('div', 'mw-pl2-toast');
  var mini = el('canvas', 'mw-pl2-mini');
  mid.appendChild(wrap);
  mid.appendChild(selCard);
  mid.appendChild(mini);
  mid.appendChild(tip);
  mid.appendChild(toast);
  var ctx = canvas.getContext('2d'),
    mctx = mini.getContext('2d');
  var coordEl = el('span', 'mw-pl2-coord', 'x 0 · y 0');

  function say(text) {
    toast.textContent = text;
    toast.classList.remove('is-on');
    void toast.offsetWidth;
    toast.classList.add('is-on');
  }

  /* left dock: search, category chips, big icon grid */
  var search = el('input', 'mw-pl2-search');
  search.type = 'search';
  search.placeholder = 'Search buildings…';
  var chips = el('div', 'mw-pl2-chips'),
    grids = el('div', 'mw-pl2-grids');
  var sortSel = el('select', 'mw-pl2-sort');
  [
    ['auto', 'Sort: Auto'],
    ['rarity', 'Sort: Rarity'],
    ['source', 'Sort: Event / source'],
    ['tier', 'Sort: Black Market tier'],
    ['name', 'Sort: A to Z']
  ].forEach(function (o) {
    var op = el('option', '', o[1]);
    op.value = o[0];
    sortSel.appendChild(op);
  });
  sortSel.value = store('mwPlanner2Sort') || 'auto';
  sortSel.addEventListener('change', function () {
    store('mwPlanner2Sort', sortSel.value);
    renderPalette();
  });
  left.appendChild(search);
  left.appendChild(sortSel);
  left.appendChild(chips);
  left.appendChild(grids);

  /* wiki data */
  function api(page) {
    return cache[page] || (cache[page] = mwLuaOrParse(page));
  }
  function loadImg(name, src) {
    if (imgs[name] || !src) return;
    var i = new Image();
    i.onload = draw;
    imgs[name] = i;
    i.src = src;
  }
  function sizeOf(name) {
    var s = sizes[name] || (defs[name] && defs[name].size) || [4, 4];
    return [s[0], s[1]];
  }
  var RAR_WORD =
    /\b(common|uncommon|rare|epic|legendary|mythic|secret|cosmic|titan|divine|winter|christmas|halloween|limited|alien|event)\b/i;
  function rarityWord(t) {
    var m = RAR_WORD.exec(String(t || ''));
    return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() : null;
  }
  function fetchInfo(name) {
    var d = defs[name];
    if (!d || d.infoTried) return null;
    d.infoTried = true;
    return api(name).then(
      function (doc) {
        /* rarity is the tier label in the page's top banner */
        var tier = doc.querySelector('.mw-detail-hero-tier'),
          hero = doc.querySelector('.mw-detail-hero');
        d.rarity =
          (tier && rarityWord(tier.textContent)) ||
          (hero && rarityWord(hero.className)) ||
          d.rarity;
        var intro = doc.querySelector('.mw-text-block'),
          made = intro && /\bproduces\s+([A-Za-z ]+?)(?:\.|,|$)/i.exec(intro.textContent);
        if (made) d.res = made[1].trim();
        Array.prototype.forEach.call(doc.querySelectorAll('.mw-detail-stat'), function (s) {
          var l = s.querySelector('.mw-detail-stat-label'),
            v = s.querySelector('.mw-detail-stat-value');
          if (!l || !v) return;
          var lab = l.textContent.trim(),
            val = v.textContent.trim(),
            m;
          if (/^(size|footprint|grid|plot)/i.test(lab)) {
            m = /(\d+)\s*[x×*]\s*(\d+)/i.exec(val);
            if (m && !d.fixedSize) d.size = [parseInt(m[1], 10), parseInt(m[2], 10)];
          } else if (/^rarity/i.test(lab)) d.rarity = rarityWord(val) || d.rarity;
          else if (/^(jobs?|civilian slots?|worker slots?)$/i.test(lab)) d.jobs = toNum(val);
          else if (/^military slots?$/i.test(lab)) d.slots = toNum(val);
          else if (/^(civilians?|housing|population)/i.test(lab)) d.civ = toNum(val);
          else if (/super worker/i.test(lab)) d.sw = toNum(val);
          else if (/^strength/i.test(lab)) d.strength = toNum(val);
          else if (/^cost/i.test(lab)) d.cost = toNum(val);
          else if (/^(produces?|resource|product|item|output)$/i.test(lab)) d.res = val;
          else if (/^(sell|base price|price|value)/i.test(lab)) d.price = toNum(val);
          else if (/prod|income|output|generat|earn/i.test(lab) && !d.prod) {
            var ps = perSec(val);
            if (ps !== null) d.prod = { label: lab, perSec: ps };
          }
        });
        /* layout pieces added without a size take the real size now */
        [pieces, (preset && preset.pieces) || []].forEach(function (list) {
          list.forEach(function (p) {
            if (p.auto && p.name === name && d.size) {
              p.w = d.size[0];
              p.h = d.size[1];
              delete p.auto;
            }
          });
        });
        schedulePalette();
        refresh();
      },
      function () {}
    );
  }
  /* read a few buildings at a time, so the wiki is not hit with hundreds of requests at once */
  var infoQueue = [],
    infoActive = 0;
  function queueInfo(name) {
    if (defs[name] && !defs[name].infoTried) infoQueue.push(name);
    pumpInfo();
  }
  function pumpInfo() {
    while (infoActive < 4 && infoQueue.length) {
      var p = fetchInfo(infoQueue.shift());
      if (!p) continue;
      infoActive++;
      p.always(function () {
        infoActive--;
        pumpInfo();
      });
    }
  }
  /* reads a page's gallery cards into defs and imgs */
  function collectCards(doc, page) {
    var names = [];
    Array.prototype.forEach.call(doc.querySelectorAll('.mw-gallery-card'), function (c) {
      var a = c.querySelector('.mw-gallery-card-name a');
      if (!a) return;
      var name = (a.getAttribute('title') || a.textContent).trim();
      var im = c.querySelector('img'),
        src = im ? im.getAttribute('data-src') || im.getAttribute('src') || '' : '';
      if (src.indexOf('data:') === 0) src = '';
      var rc = c.querySelector('[class*="rarity"]');
      var rar =
        rarityWord(c.getAttribute('data-rarity')) ||
        (rc && (rarityWord(rc.textContent) || rarityWord(rc.className))) ||
        rarityWord(c.className);
      if (!defs[name]) defs[name] = { name: name, src: src, page: page };
      defs[name].src = defs[name].src || src;
      if (rar) defs[name].rarity = rar;
      loadImg(name, defs[name].src);
      names.push(name);
    });
    return names;
  }
  function rarityColor(r) {
    return (RARITY[r] || RARITY.Unsorted)[0];
  }
  function rarityColors(name) {
    return RARITY[(defs[name] && defs[name].rarity) || 'Unsorted'] || RARITY.Unsorted;
  }
  function paletteItem(name) {
    var it = el('div', 'mw-pl2-item'),
      d = defs[name],
      th = el('div', 'mw-pl2-thumb'),
      rc = rarityColors(name);
    it.setAttribute('data-name', name);
    th.style.background = 'linear-gradient(160deg, ' + rc[0] + ', ' + rc[1] + ')';
    if (d.src) {
      var im = el('img');
      im.src = d.src;
      im.draggable = false;
      th.appendChild(im);
    }
    it.appendChild(th);
    it.appendChild(el('div', 'mw-pl2-iname', name));
    it.appendChild(el('div', 'mw-pl2-isize', sizeOf(name)[0] + '×' + sizeOf(name)[1]));
    it.title = name + ' (drag onto the board, or double-click)';
    it.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault();
      var s = sizeOf(name);
      drag = {
        kind: 'new',
        name: name,
        offx: s[0] / 2,
        offy: s[1] / 2,
        ghost: { x: -99, y: -99, w: s[0], h: s[1], name: name }
      };
      listen();
    });
    it.addEventListener('dblclick', function () {
      var c = viewCenter(),
        s = sizeOf(name);
      addPiece(name, Math.round(c.x - s[0] / 2), Math.round(c.y - s[1] / 2));
    });
    return it;
  }

  /* palette grouped by rarity, with filter pills that wrap onto more lines */
  var curCat = 'All',
    palTimer = 0;
  function schedulePalette() {
    clearTimeout(palTimer);
    palTimer = setTimeout(renderPalette, 120);
  }
  /* pills are the wiki pages (Factories, Houses...); inside, buildings sit under their rarity line */
  function renderPalette() {
    var q = search.value.trim().toLowerCase(),
      names = Object.keys(defs);
    if (curCat !== 'All' && PAGES.indexOf(curCat) < 0) curCat = 'All';
    chips.innerHTML = '';
    ['All'].concat(PAGES).forEach(function (p) {
      chips.appendChild(
        button(
          p,
          function () {
            curCat = p;
            store('mwPlanner2Cat', p);
            renderPalette();
          },
          'mw-pl2-chip' + (p === curCat ? ' is-on' : '')
        )
      );
    });
    grids.innerHTML = '';
    if (!names.length) {
      grids.appendChild(el('div', 'mw-pl2-hint', 'Loading buildings…'));
      return;
    }
    var mode = sortSel.value;
    if (mode === 'auto') mode = curCat === 'Black Market' ? 'tier' : curCat === 'Special' ? 'source' : 'rarity';
    var TIERS = ['Rare', 'Epic', 'Legendary', 'Mythic', 'Secret', 'Divine'];
    var groups = {},
      order = [];
    function secOf(d) {
      if (mode === 'name') return 'A to Z';
      if (d.craft && curCat === 'Crafting') return 'Crafted Lv ' + d.craft.level;
      if (mode === 'tier') return d.tier || (d.bm ? 'Black Market' : 'Not in the Black Market');
      if (mode === 'source') {
        if (d.event === 'Event') return 'Event Exclusive';
        if (d.event === 'ColdWar') return 'Cold War Event';
        return d.rarity || 'Unsorted';
      }
      return d.rarity || 'Unsorted';
    }
    names.forEach(function (n) {
      var d = defs[n];
      if (curCat !== 'All' && (d.group || d.page) !== curCat && !(curCat === 'Black Market' && d.bm) && !(curCat === 'Crafting' && d.craft)) return;
      if (q && n.toLowerCase().indexOf(q) < 0) return;
      var r = secOf(d);
      (groups[r] = groups[r] || []).push(n);
    });
    if (mode === 'tier') order = TIERS.concat(['Black Market', 'Not in the Black Market']);
    else if (mode === 'source') order = RAR_ORDER.concat(['Unsorted', 'Cold War Event', 'Event Exclusive']);
    else if (mode === 'name') order = ['A to Z'];
    else order = RAR_ORDER.concat(['Unsorted']);
    if (curCat === 'Crafting' && mode !== 'name') order = ['Crafted Lv 1', 'Crafted Lv 2', 'Crafted Lv 3'].concat(order);
    else if (mode !== 'name') order = order.concat(['Crafted Lv 1', 'Crafted Lv 2', 'Crafted Lv 3']);
    var SEC_COLOR = {
      'Cold War Event': RARITY.Winter,
      'Event Exclusive': RARITY.Event,
      'Black Market': RARITY.Epic,
      'Not in the Black Market': RARITY.Unsorted,
      'A to Z': RARITY.Unsorted
    };
    order.forEach(function (r) {
      if (!groups[r]) return;
      var h = el('div', 'mw-pl2-rhead'),
        rc = RARITY[r] || SEC_COLOR[r] || RARITY.Unsorted;
      h.style.color = rc[0];
      h.appendChild(el('span', '', r));
      h.appendChild(el('i', '', String(groups[r].length)));
      grids.appendChild(h);
      var g = el('div', 'mw-pl2-grid');
      groups[r].sort().forEach(function (n) {
        g.appendChild(paletteItem(n));
      });
      grids.appendChild(g);
    });
    if (!grids.children.length) grids.appendChild(el('div', 'mw-pl2-hint', 'No buildings match.'));
  }
  search.addEventListener('input', renderPalette);
  curCat = store('mwPlanner2Cat') || 'All';

  /* pieces */
  function colorFor(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return 'hsl(' + h + ',50%,36%)';
  }
  function defOf(p) {
    return defs[p.name] || {};
  }
  function pushUndo() {
    undoStack.push(JSON.stringify(pieces));
    if (undoStack.length > 100) undoStack.shift();
    redoStack = [];
  }
  function restore(json) {
    pieces = JSON.parse(json);
    selected = selected.filter(function (id) {
      return byId(id);
    });
    changed();
  }
  function byId(id) {
    for (var i = 0; i < pieces.length; i++) if (pieces[i].id === id) return pieces[i];
    return null;
  }
  function selPieces() {
    return selected.map(byId).filter(Boolean);
  }
  function clamp(p) {
    var s = plotSize();
    p.x = Math.max(0, Math.min(s[0] - p.w, Math.round(p.x)));
    p.y = Math.max(0, Math.min(s[1] - p.h, Math.round(p.y)));
  }
  function addPiece(name, x, y) {
    var s = sizeOf(name);
    pushUndo();
    var p = {
      id: nextId++,
      name: name,
      label: '',
      x: x,
      y: y,
      w: s[0],
      h: s[1],
      color: '',
      born: Date.now()
    };
    clamp(p);
    pieces.push(p);
    born[p.id] = performance.now();
    selected = [p.id];
    fetchInfo(name);
    changed();
    return p;
  }
  function overlaps(p) {
    for (var i = 0; i < pieces.length; i++) {
      var q = pieces[i];
      if (q !== p && p.x < q.x + q.w && p.x + p.w > q.x && p.y < q.y + q.h && p.y + p.h > q.y)
        return true;
    }
    return false;
  }
  function pieceAt(cx, cy) {
    for (var i = pieces.length - 1; i >= 0; i--) {
      var p = pieces[i];
      if (cx >= p.x && cx < p.x + p.w && cy >= p.y && cy < p.y + p.h) return p;
    }
    return null;
  }
  function center(p) {
    return [p.x + p.w / 2, p.y + p.h / 2];
  }

  /* influence */
  function radiusOf(name) {
    var inf = INFLUENCE[name];
    if (!inf) return 0;
    if (isOn('research', 'radius2')) return inf.better || Math.floor(inf.r * 1.35);
    if (isOn('research', 'radius')) return Math.floor(inf.r * 1.25);
    return inf.r;
  }
  function inRing(src, target) {
    var a = center(src),
      b = center(target),
      r = radiusOf(src.name);
    return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) <= r * r;
  }
  function isProducer(p) {
    return !!defOf(p).prod || /factory|farm|clone|gem mine|deep mine|prototype/i.test(p.name);
  }
  function isMilitary(p) {
    var d = defOf(p);
    return !!d.slots || d.page === 'Military';
  }
  /* strongest statue of each kind wins (no stacking) */
  function badgesFor(p) {
    var out = { speed: 0, dmg: 0, veh: 0, air: 0, inf: 0, mutation: 0, chance: {} };
    pieces.forEach(function (s) {
      var inf = INFLUENCE[s.name];
      if (!inf || s === p || !inRing(s, p)) return;
      if (inf.kind === 'speed' && isProducer(p)) out.speed = Math.max(out.speed, inf.val);
      if (inf.kind === 'mil' && isMilitary(p)) {
        ['dmg', 'veh', 'air', 'inf'].forEach(function (k) {
          if (inf[k]) out[k] = Math.max(out[k], inf[k]);
        });
      }
      if (inf.kind === 'chance' && isProducer(p))
        out.chance[inf.target] = Math.max(out.chance[inf.target] || 0, inf.val);
      if (inf.kind === 'lab' && isProducer(p))
        out.mutation = Math.max(out.mutation, inf.fast ? 2 : 1);
    });
    return out;
  }

  /* totals */
  function generalSum(field) {
    var t = 0;
    settings.generals.forEach(function (g) {
      t += (GENERALS[g] || GENERALS[0])[GEN_FIELDS[field]] || 0;
    });
    return t;
  }
  function conqSum(field) {
    var t = 0;
    CONQUERED.forEach(function (c) {
      var n = settings.conquered[c[0]] || 0;
      t += field === 'sell' ? n * c[3] : n * c[4];
    });
    return t;
  }
  function cashPct() {
    return (CASH[settings.cash] || CASH[0])[1];
  }
  function totals() {
    var t = {
      civ: 0,
      jobs: 0,
      builders: 0,
      rockets: 0,
      troops: 0,
      power: 0,
      swMax: 0,
      swAssigned: 0,
      swUnlisted: 0,
      houses: 0,
      cost: 0
    };
    pieces.forEach(function (p) {
      var d = defOf(p);
      if (d.civ) {
        t.civ += d.civ;
        t.houses++;
      }
      if (isHouse(p)) {
        var cap = swCapOf(p);
        if (cap === null) t.swUnlisted++;
        else t.swMax += cap;
        t.swAssigned += swOf(p);
      }
      if (d.jobs) t.jobs += d.jobs;
      if (STAT_WORDS.builder.test(p.name)) t.builders++;
      if (STAT_WORDS.rocket.test(p.name)) t.rockets++;
      else if (d.slots) t.troops += d.slots;
      if (/military cloner v2|titan replicator/i.test(p.name)) t.troops += 3;
      else if (/military cloner/i.test(p.name)) t.troops += 5;
      if (d.strength) t.power += d.strength;
      if (d.cost) t.cost += d.cost;
    });
    if (isOn('research', 'pop')) t.civ += t.houses;
    t.civCap =
      50 +
      conqSum('civ') +
      generalSum('civ') +
      (isOn('research', 'civ3') ? 15 : 0) +
      (isOn('research', 'civpass') ? 50 : 0) +
      (isOn('clan', 'civil') ? 30 : isOn('clan', 'cpop') ? 20 : 0);
    t.builderCap =
      10 +
      (isOn('clan', 'cbuild') ? 2 : 0) +
      (isOn('clan', 'carch') ? 2 : 0) +
      generalSum('builders');
    t.rocketCap = 6 + generalSum('rockets');
    t.troopCap = 35;
    t.conqCap = 10 + generalSum('conquer') + (isOn('clan', 'conquer') ? 2 : 0);
    t.citizens = Math.min(t.civ, t.civCap);
    return t;
  }
  function resourceOf(p) {
    var d = defOf(p);
    if (d.res) return d.res;
    return p.name.replace(/\s*(farm|factory|mine|plant)\s*$/i, '') || p.name;
  }
  function priceOf(res, name) {
    if (prices[res] !== undefined) return prices[res];
    var d = defs[name] || {};
    return d.price || null;
  }
  /* estimated income, grouped by building and by resource */
  function income() {
    var t = totals(),
      groups = {},
      res = {},
      gems = 0,
      gemsBase = 0,
      unknown = false;
    var staff = t.jobs ? Math.min(t.citizens, t.jobs) / t.jobs : 1;
    var bonus = 1 + (conqSum('sell') + generalSum('income') + cashPct()) / 100;
    var market = 1 + (settings.market || 0) / 100,
      pass = isOn('research', 'money') ? 2 : 1;
    /* Super Workers live in houses (t.swAssigned) and work in production buildings.
       Confirmed: a Super Worker gives +25% to a Gem Mine / Gem Deep Mine (config 1.25). Not confirmed: whether several
       workers in one building stack. So the default is  flat = ×1.25 for a building that has at least one.
       Option share = every worker fills one job slot and adds its share of the 25%.   off = ignore Super Workers.
       A building's own number (blank = automatic) is used first, the rest of the pool is handed out automatically. */
    var swMode = settings.swMode || 'flat',
      S = t.swAssigned,
      left = S,
      workers = {};
    var slotsOf = function (p) {
      var g = gemDefs[p.name],
        pr = PRODUCTION[p.name];
      return (g && g.slots) || (pr && pr.slots) || defOf(p).jobs || 1;
    };
    /* 'building' = ResourcesPerGrow is what the whole building makes (your formula, default).
       'slots' = it is per worker, so a fully staffed building makes ResourcesPerGrow x its job slots.
       The wiki pages list the 'slots' numbers for almost every building, the config alone does not say which is right. */
    var scaleOf = function (p) {
      return settings.prodScale === 'slots' ? slotsOf(p) : 1;
    };
    var prodPieces = pieces.filter(isProd);
    prodPieces.forEach(function (p) {
      if (p.swWork === undefined || p.swWork === null || p.swWork === '') return;
      var k = Math.max(0, Math.min(slotsOf(p), Math.floor(p.swWork), left));
      workers[p.id] = k;
      left -= k;
    });
    prodPieces
      .filter(function (p) {
        return workers[p.id] === undefined;
      })
      .sort(function (x, y) {
        return (gemDefs[y.name] ? 1 : 0) - (gemDefs[x.name] ? 1 : 0);
      })
      .forEach(function (p) {
        var k = swMode === 'share' ? Math.min(slotsOf(p), left) : Math.min(1, left);
        workers[p.id] = k;
        left -= k;
      });
    var swUsed = 0;
    function swMult(p, bonusVal) {
      var k = workers[p.id] || 0;
      if (swMode === 'off' || k <= 0) return 1;
      if (swMode === 'share') return 1 + (bonusVal - 1) * Math.min(1, k / slotsOf(p));
      return bonusVal;
    }
    prodPieces.forEach(function (p) {
      if (swMode !== 'off') swUsed += workers[p.id] || 0;
    });
    var gemRows = {};
    pieces.forEach(function (p) {
      var gd = gemDefs[p.name];
      if (!gd) return;
      var gb = badgesFor(p),
        gspeed = 1 + ((isOn('research', 'smart') ? 25 : 0) + gb.speed + generalSum('speed')) / 100,
        glab = gb.mutation === 2 ? 1.25 : gb.mutation === 1 ? 1.115 : 1,
        baseHr = (gd.amount / gd.seconds) * 3600 * scaleOf(p),
        perHr = baseHr * gspeed * glab * swMult(p, GEM_SW_BONUS) * staff;
      var r = gemRows[p.name] || (gemRows[p.name] = { name: p.name, count: 0, perHr: 0, noSw: 0, base: baseHr, workers: 0, def: gd });
      r.count++;
      r.perHr += perHr;
      r.noSw += baseHr * gspeed * glab * staff;
      r.workers += swMode === 'off' ? 0 : workers[p.id] || 0;
      gems += perHr;
      gemsBase += baseHr * gspeed * glab * staff;
    });
    pieces.forEach(function (p) {
      var d = defOf(p),
        cfg = PRODUCTION[p.name],
        perSec = cfg && cfg.kind === 'farm' ? cfg.per / cfg.grow : d.prod ? d.prod.perSec : null;
      if (perSec === null || gemDefs[p.name]) return;
      var b = badgesFor(p),
        isGem = !cfg && /gem/i.test(p.name + ' ' + (d.prod ? d.prod.label : ''));
      var speed = 1 + ((isOn('research', 'smart') ? 25 : 0) + b.speed + generalSum('speed')) / 100;
      var lab =
        b.mutation === 2 ? (isGem ? 1.25 : 1.347) : b.mutation === 1 ? (isGem ? 1.115 : 1.172) : 1;
      var units = perSec * scaleOf(p) * 60 * speed * lab * swMult(p, SW_BONUS) * staff;
      var g =
        groups[p.name] ||
        (groups[p.name] = {
          name: p.name,
          count: 0,
          units: 0,
          baseSec: perSec,
          fromConfig: !!cfg,
          statue: 0,
          mutation: 0,
          workers: 0,
          res: resourceOf(p),
          gem: isGem
        });
      g.count++;
      g.units += units;
      g.workers += swMode === 'off' ? 0 : workers[p.id] || 0;
      g.statue = Math.max(g.statue, b.speed);
      g.mutation = Math.max(g.mutation, b.mutation);
      if (isGem) gems += units * 60;
      else {
        var r =
          res[g.res] || (res[g.res] = { name: g.res, units: 0, price: priceOf(g.res, p.name) });
        r.units += units;
      }
    });
    var base = 0;
    Object.keys(res).forEach(function (k) {
      if (res[k].price === null) {
        unknown = true;
        res[k].income = 0;
      } else res[k].income = res[k].units * res[k].price;
      base += res[k].income;
    });
    var mult = bonus * market * pass;
    return {
      perMin: base * mult,
      base: base,
      mult: mult,
      gemsHr: gems,
      gemsBase: gemsBase,
      gemRows: gemRows,
      groups: groups,
      res: res,
      unknown: unknown,
      staff: staff,
      bonus: bonus,
      market: market,
      pass: pass,
      swMode: swMode,
      swAssigned: S,
      swUsed: swUsed,
      workers: workers,
      jobs: t.jobs,
      citizens: t.citizens,
      t: t
    };
  }

  /* refresh */
  var statEls = {},
    incomeEl = null,
    gemsEl = null,
    zoomEl = null,
    conqEl = null,
    statusEls = {};
  var undoBtn = null,
    redoBtn = null,
    sizeLine = el('span', 'mw-pl2-sub', '128 × 112 grid');
  function refresh() {
    var s = plotSize();
    sizeLine.textContent =
      s[0] + ' × ' + s[1] + ' grid' + (layoutMode ? ' · ' + layoutTitle + ' (not saved)' : '');
    pieces.forEach(clamp);
    sizeCanvas();
    var t = totals(),
      inc = income();
    function setStat(k, text, over) {
      if (statEls[k]) {
        statEls[k].textContent = text;
        statEls[k].classList.toggle('is-over', !!over);
      }
    }
    setStat('civ', fmt(t.citizens) + '/' + fmt(t.civCap), t.civ > t.civCap);
    setStat('jobs', fmt(t.jobs));
    setStat('builders', t.builders + '/' + t.builderCap, t.builders > t.builderCap);
    setStat('rockets', t.rockets + '/' + t.rocketCap, t.rockets > t.rocketCap);
    setStat('troops', t.troops + '/' + t.troopCap, t.troops > t.troopCap);
    setStat('power', fmt(t.power));
    if (statEls.swmax)
      statEls.swmax.textContent =
        t.swAssigned + ' / ' + (t.swMax || t.swUnlisted ? t.swMax + (t.swUnlisted ? '+' : '') : '—');
    renderSW();
    var incText = inc.unknown ? 'set prices' : inc.perMin ? '$' + bigFmt(inc.perMin) + '/min' : '—';
    if (incomeEl) incomeEl.textContent = incText;
    if (gemsEl) gemsEl.textContent = inc.gemsHr ? fmt(inc.gemsHr) + '/hr' : '—';
    var area = 0,
      bad = 0;
    pieces.forEach(function (p) {
      area += p.w * p.h;
      if (overlaps(p)) bad++;
    });
    var st = statusEls;
    st.count.textContent =
      pieces.length + ' pieces · ' + ((area / (s[0] * s[1])) * 100).toFixed(1) + '% of plot';
    st.civ.textContent = 'Citizens ' + fmt(t.citizens) + '/' + fmt(t.civCap);
    st.troops.textContent = 'Troops ' + t.troops + '/' + t.troopCap;
    st.income.textContent = 'Income ' + incText;
    st.warn.textContent = bad + ' overlapping';
    st.warn.style.display = bad ? '' : 'none';
    st.civ.classList.toggle('is-over', t.civ > t.civCap);
    st.troops.classList.toggle('is-over', t.troops > t.troopCap);
    if (zoomEl) zoomEl.textContent = Math.round(zoom * 100) + '%';
    if (undoBtn) {
      undoBtn.disabled = !undoStack.length;
      redoBtn.disabled = !redoStack.length;
    }
    if (conqEl) {
      var c = 0;
      CONQUERED.forEach(function (r) {
        c += settings.conquered[r[0]] || 0;
      });
      conqEl.textContent = c + ' / ' + t.conqCap;
      conqEl.classList.toggle('is-over', c > t.conqCap);
    }
    Array.prototype.forEach.call(grids.querySelectorAll('.mw-pl2-item'), function (it) {
      var z = sizeOf(it.getAttribute('data-name'));
      it.querySelector('.mw-pl2-isize').textContent = z[0] + '×' + z[1];
    });
    renderSelection();
    draw();
  }
  function save() {
    if (layoutMode) return;
    store(KEY, { pieces: pieces, nextId: nextId, settings: settings });
  }
  function changed() {
    save();
    refresh();
  }

  /* drawing */
  function cs() {
    return CELL * zoom;
  }
  function sizeCanvas() {
    var s = plotSize(),
      w = Math.round(s[0] * cs()),
      h = Math.round(s[1] * cs());
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.style.margin = PAD + 'px';
  }
  function badgeList(b) {
    var out = [];
    if (b.speed) out.push(['+' + b.speed + '%', '#3fb950']);
    if (b.dmg) out.push(['+' + b.dmg + '% dmg', '#f0883e']);
    if (b.veh) out.push(['+' + b.veh + '% veh', '#58a6ff']);
    if (b.air) out.push(['+' + b.air + '% air', '#79c0ff']);
    if (b.inf) out.push(['+' + b.inf + '% inf', '#d2a8ff']);
    if (b.mutation) out.push([b.mutation === 2 ? 'Mutation+' : 'Mutation', '#e879f9']);
    Object.keys(b.chance || {}).forEach(function (k) {
      out.push(['+' + b.chance[k] + '% ' + k, k === 'Cold War' ? '#7fd4ff' : '#e879f9']);
    });
    return out;
  }
  var now = 0,
    animating = false;
  function easeOutBack(t) {
    var c = 1.70158;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  }
  function popScale(p) {
    var t = (now - (born[p.id] || -1e9)) / 260;
    return t >= 1 ? 1 : Math.max(0.01, easeOutBack(Math.max(0, t)));
  }
  function needsAnim() {
    var ring = hoverPiece && INFLUENCE[hoverPiece.name];
    selPieces().forEach(function (p) {
      if (INFLUENCE[p.name]) ring = true;
    });
    if (ring || selected.length || showRings) return true;
    var fresh = false;
    Object.keys(born).forEach(function (id) {
      if (now - born[id] < 300) fresh = true;
      else delete born[id];
    });
    return fresh;
  }
  /* about 30 frames a second is plenty for the dashes and pulses */
  var lastFrame = 0;
  function frame(ts) {
    animating = false;
    if (ts - lastFrame < 32) {
      animating = true;
      requestAnimationFrame(frame);
      return;
    }
    lastFrame = ts;
    now = ts;
    draw();
  }
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function drawPiece(p, ghost) {
    var c = cs(),
      d = defOf(p),
      k = ghost ? 1 : popScale(p);
    var w = p.w * c * k,
      h = p.h * c * k,
      x = p.x * c + (p.w * c - w) / 2,
      y = p.y * c + (p.h * c - h) / 2;
    var rc = rarityColors(p.name),
      rad = Math.max(2, Math.min(8, c * 0.6));
    ctx.globalAlpha = ghost ? 0.78 : Math.min(1, k + 0.2);
    /* tile background: rarity gradient, or the piece's own color with a soft shade */
    var g = ctx.createLinearGradient(x, y, x, y + h);
    if (p.color) {
      g.addColorStop(0, p.color);
      g.addColorStop(1, p.color);
    } else {
      g.addColorStop(0, rc[0]);
      g.addColorStop(1, rc[1]);
    }
    rr(x + 0.5, y + 0.5, w - 1, h - 1, rad);
    ctx.fillStyle = g;
    ctx.fill();
    if (p.color) {
      var sh = ctx.createLinearGradient(x, y, x, y + h);
      sh.addColorStop(0, 'rgba(255,255,255,.18)');
      sh.addColorStop(1, 'rgba(0,0,0,.35)');
      ctx.fillStyle = sh;
      ctx.fill();
    }
    /* light from the top left */
    var hl = ctx.createRadialGradient(
      x + w * 0.3,
      y + h * 0.2,
      1,
      x + w * 0.3,
      y + h * 0.2,
      Math.max(w, h) * 0.9
    );
    hl.addColorStop(0, 'rgba(255,255,255,.22)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl;
    ctx.fill();
    var im = imgs[p.name];
    if (im && im.complete && im.naturalWidth) {
      var f = Math.min(w / im.naturalWidth, h / im.naturalHeight) * 0.88;
      ctx.shadowColor = 'rgba(0,0,0,.45)';
      ctx.shadowBlur = Math.min(8, c);
      ctx.shadowOffsetY = Math.min(3, c / 3);
      ctx.drawImage(
        im,
        x + (w - im.naturalWidth * f) / 2,
        y + (h - im.naturalHeight * f) / 2,
        im.naturalWidth * f,
        im.naturalHeight * f
      );
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
    var bad = !ghost && overlaps(p);
    rr(x + 0.5, y + 0.5, w - 1, h - 1, rad);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = bad ? '#ff5d5d' : 'rgba(255,255,255,.4)';
    ctx.stroke();
    if (bad) {
      ctx.fillStyle = 'rgba(255,60,60,.28)';
      ctx.fill();
    }
    if (!ghost && w > 44) {
      ctx.font = '600 ' + Math.max(9, Math.min(12, c * 0.9)) + 'px sans-serif';
      ctx.textBaseline = 'bottom';
      var label = p.label || p.name;
      ctx.fillStyle = 'rgba(0,0,0,.62)';
      rr(x + 2, y + h - 16, Math.min(w - 4, ctx.measureText(label).width + 8), 14, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(label, x + 6, y + h - 4, w - 10);
    }
    if (!ghost && k === 1) {
      var bx = x + 3;
      badgeList(badgesFor(p)).forEach(function (b) {
        ctx.font = '700 9px sans-serif';
        var tw = ctx.measureText(b[0]).width + 6;
        if (bx + tw > x + w) return;
        ctx.fillStyle = b[1];
        rr(bx, y + 3, tw, 12, 3);
        ctx.fill();
        ctx.fillStyle = '#0d1117';
        ctx.textBaseline = 'top';
        ctx.fillText(b[0], bx + 3, y + 4);
        bx += tw + 2;
      });
    }
    ctx.globalAlpha = 1;
  }
  function drawRing(p, soft) {
    var r = radiusOf(p.name);
    if (!r) return;
    var c = cs(),
      m = center(p),
      pulse = 0.5 + 0.5 * Math.sin(now / 350);
    ctx.beginPath();
    ctx.arc(m[0] * c, m[1] * c, r * c, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,154,61,' + (soft ? 0.05 : 0.07 + 0.05 * pulse) + ')';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,154,61,' + (soft ? 0.4 : 0.9) + ')';
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -now / 60;
    ctx.stroke();
    ctx.setLineDash([]);
    if (soft) return;
    pieces.forEach(function (q) {
      if (q !== p && inRing(p, q)) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.strokeRect(q.x * c + 1, q.y * c + 1, q.w * c - 2, q.h * c - 2);
      }
    });
  }
  function draw() {
    now = performance.now();
    var s = plotSize(),
      c = cs(),
      W = s[0] * c,
      H = s[1] * c,
      i;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f1520';
    ctx.fillRect(0, 0, W, H);
    if (showGrid) {
      ctx.lineWidth = 1;
      for (i = 0; i <= s[0]; i++) {
        ctx.strokeStyle = i % 8 === 0 ? 'rgba(120,140,200,.20)' : 'rgba(120,140,200,.07)';
        ctx.beginPath();
        ctx.moveTo(i * c + 0.5, 0);
        ctx.lineTo(i * c + 0.5, H);
        ctx.stroke();
      }
      for (i = 0; i <= s[1]; i++) {
        ctx.strokeStyle = i % 8 === 0 ? 'rgba(120,140,200,.20)' : 'rgba(120,140,200,.07)';
        ctx.beginPath();
        ctx.moveTo(0, i * c + 0.5);
        ctx.lineTo(W, i * c + 0.5);
        ctx.stroke();
      }
    }
    if (showRings)
      pieces.forEach(function (p) {
        if (INFLUENCE[p.name]) drawRing(p, true);
      });
    var ringFor = hoverPiece && INFLUENCE[hoverPiece.name] ? hoverPiece : null;
    if (!ringFor)
      selPieces().forEach(function (p) {
        if (INFLUENCE[p.name] && !ringFor) ringFor = p;
      });
    if (ringFor) drawRing(ringFor, false);
    pieces.forEach(function (p) {
      drawPiece(p, false);
    });
    selPieces().forEach(function (p) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ff9a3d';
      ctx.setLineDash([7, 4]);
      ctx.lineDashOffset = -now / 50;
      ctx.strokeRect(p.x * c + 1, p.y * c + 1, p.w * c - 2, p.h * c - 2);
      ctx.setLineDash([]);
    });
    if (drag && drag.ghost && drag.kind === 'new') drawPiece(drag.ghost, true);
    if (drag && drag.kind === 'marquee') {
      var m = drag.rect;
      ctx.fillStyle = 'rgba(88,166,255,.15)';
      ctx.strokeStyle = '#58a6ff';
      ctx.lineWidth = 1;
      ctx.fillRect(m.x * c, m.y * c, m.w * c, m.h * c);
      ctx.strokeRect(m.x * c, m.y * c, m.w * c, m.h * c);
    }
    drawMini();
    if (!animating && needsAnim() && isOpen) {
      animating = true;
      requestAnimationFrame(frame);
    }
  }

  /* minimap */
  var MINI_W = 170;
  function drawMini() {
    mini.style.display = showMini && isOpen ? '' : 'none';
    if (!showMini || !isOpen) return;
    var s = plotSize(),
      k = MINI_W / s[0];
    mini.width = MINI_W;
    mini.height = Math.round(s[1] * k);
    mctx.fillStyle = '#0f1520';
    mctx.fillRect(0, 0, mini.width, mini.height);
    pieces.forEach(function (p) {
      mctx.fillStyle =
        selected.indexOf(p.id) > -1
          ? '#ff9a3d'
          : p.color || rarityColor(defOf(p).rarity) || '#6f86bd';
      mctx.fillRect(p.x * k, p.y * k, Math.max(2, p.w * k), Math.max(2, p.h * k));
    });
    var c = cs(),
      vx = ((wrap.scrollLeft - PAD) / c) * k,
      vy = ((wrap.scrollTop - PAD) / c) * k;
    var vw = (wrap.clientWidth / c) * k,
      vh = (wrap.clientHeight / c) * k;
    mctx.strokeStyle = '#58a6ff';
    mctx.lineWidth = 1.5;
    mctx.strokeRect(
      Math.max(0.5, vx),
      Math.max(0.5, vy),
      Math.min(vw, mini.width - 1),
      Math.min(vh, mini.height - 1)
    );
  }
  function miniGo(e) {
    var r = mini.getBoundingClientRect(),
      s = plotSize(),
      k = r.width / s[0],
      c = cs();
    wrap.scrollLeft = ((e.clientX - r.left) / k) * c + PAD - wrap.clientWidth / 2;
    wrap.scrollTop = ((e.clientY - r.top) / k) * c + PAD - wrap.clientHeight / 2;
  }
  mini.addEventListener('pointerdown', function (e) {
    miniGo(e);
    var mv = function (ev) {
      miniGo(ev);
    };
    var up = function () {
      document.removeEventListener('pointermove', mv);
      document.removeEventListener('pointerup', up);
    };
    document.addEventListener('pointermove', mv);
    document.addEventListener('pointerup', up);
  });
  wrap.addEventListener('scroll', function () {
    if (showMini) drawMini();
  });

  /* view helpers */
  function viewCenter() {
    var c = cs();
    return {
      x: (wrap.scrollLeft + wrap.clientWidth / 2 - PAD) / c,
      y: (wrap.scrollTop + wrap.clientHeight / 2 - PAD) / c
    };
  }
  function setZoom(z, ax, ay) {
    z = Math.max(0.2, Math.min(2.5, z));
    if (z === zoom) return;
    var r = wrap.getBoundingClientRect();
    ax = ax === undefined ? r.width / 2 : ax - r.left;
    ay = ay === undefined ? r.height / 2 : ay - r.top;
    var cx = (wrap.scrollLeft + ax - PAD) / cs(),
      cy = (wrap.scrollTop + ay - PAD) / cs();
    zoom = z;
    refresh();
    wrap.scrollLeft = cx * cs() + PAD - ax;
    wrap.scrollTop = cy * cs() + PAD - ay;
  }
  function fit(widthOnly) {
    var s = plotSize(),
      zw = (wrap.clientWidth - 40) / (s[0] * CELL),
      zh = (wrap.clientHeight - 40) / (s[1] * CELL);
    zoom = 1;
    setZoom(widthOnly ? zw : Math.min(zw, zh));
    var c = cs();
    wrap.scrollLeft = PAD - (wrap.clientWidth - s[0] * c) / 2;
    wrap.scrollTop = PAD - (wrap.clientHeight - s[1] * c) / 2;
  }
  function zoomToSelection() {
    var list = selPieces();
    if (!list.length) return fit(false);
    var x0 = 1e9,
      y0 = 1e9,
      x1 = 0,
      y1 = 0;
    list.forEach(function (p) {
      x0 = Math.min(x0, p.x);
      y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x + p.w);
      y1 = Math.max(y1, p.y + p.h);
    });
    zoom = 1;
    setZoom(
      Math.min(
        2.5,
        Math.min(
          (wrap.clientWidth - 80) / ((x1 - x0) * CELL),
          (wrap.clientHeight - 80) / ((y1 - y0) * CELL)
        )
      )
    );
    wrap.scrollLeft = ((x0 + x1) / 2) * cs() + PAD - wrap.clientWidth / 2;
    wrap.scrollTop = ((y0 + y1) / 2) * cs() + PAD - wrap.clientHeight / 2;
  }

  /* tools: select (drag empty space to pan), pan, area (box select) */
  var spaceDown = false;
  function setTool(t) {
    tool = t;
    Object.keys(toolBtns).forEach(function (k) {
      toolBtns[k].classList.toggle('is-on', k === t);
    });
    canvas.style.cursor = t === 'pan' ? 'grab' : t === 'area' ? 'crosshair' : '';
  }

  /* mouse */
  function cellAt(e) {
    var r = canvas.getBoundingClientRect(),
      c = cs();
    return { x: (e.clientX - r.left) / c, y: (e.clientY - r.top) / c };
  }
  function listen() {
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  }
  function edgeSnap(box, skip) {
    if (!snap) return { dx: 0, dy: 0 };
    var dx = 0,
      dy = 0,
      best = 1.6,
      bestY = 1.6;
    pieces.forEach(function (q) {
      if (skip.indexOf(q.id) > -1) return;
      [
        [box.x, q.x + q.w],
        [box.x + box.w, q.x],
        [box.x, q.x],
        [box.x + box.w, q.x + q.w]
      ].forEach(function (pr) {
        if (Math.abs(pr[1] - pr[0]) < best) {
          best = Math.abs(pr[1] - pr[0]);
          dx = pr[1] - pr[0];
        }
      });
      [
        [box.y, q.y + q.h],
        [box.y + box.h, q.y],
        [box.y, q.y],
        [box.y + box.h, q.y + q.h]
      ].forEach(function (pr) {
        if (Math.abs(pr[1] - pr[0]) < bestY) {
          bestY = Math.abs(pr[1] - pr[0]);
          dy = pr[1] - pr[0];
        }
      });
    });
    return { dx: dx, dy: dy };
  }
  /* the wrap (the dark area around the board) takes the pointer too, so you can drag from anywhere */
  wrap.addEventListener('pointerdown', function (e) {
    if (e.button > 1) return;
    var wr = wrap.getBoundingClientRect();
    if (e.clientX > wr.left + wrap.clientWidth || e.clientY > wr.top + wrap.clientHeight) return;
    var onBoard = e.target === canvas,
      c = cellAt(e);
    var p = onBoard ? pieceAt(c.x, c.y) : null,
      multi = e.shiftKey || e.ctrlKey || e.metaKey;
    var wantPan = e.button === 1 || tool === 'pan' || spaceDown;
    if (p && !wantPan) {
      if (multi) {
        var i = selected.indexOf(p.id);
        if (i > -1) selected.splice(i, 1);
        else selected.push(p.id);
      } else if (selected.indexOf(p.id) < 0) selected = [p.id];
      drag = {
        kind: 'move',
        start: c,
        moved: false,
        origs: selPieces().map(function (q) {
          return { p: q, x: q.x, y: q.y };
        })
      };
    } else if (!wantPan && (tool === 'area' || e.shiftKey) && onBoard) {
      drag = {
        kind: 'marquee',
        start: c,
        rect: { x: c.x, y: c.y, w: 0, h: 0 },
        base: multi ? selected.slice() : []
      };
      if (!multi) selected = [];
    } else {
      drag = {
        kind: 'pan',
        sx: e.clientX,
        sy: e.clientY,
        sl: wrap.scrollLeft,
        st: wrap.scrollTop,
        moved: false
      };
      wrap.classList.add('is-panning');
    }
    renderSelection();
    draw();
    listen();
    e.preventDefault();
  });
  canvas.addEventListener('dblclick', function (e) {
    var c = cellAt(e),
      p = pieceAt(c.x, c.y);
    if (!p) return;
    var n = prompt('Name for this piece:', p.label || p.name);
    if (n !== null) {
      pushUndo();
      p.label = n.trim() === p.name ? '' : n.trim();
      changed();
    }
  });
  wrap.addEventListener('pointermove', function (e) {
    var c = cellAt(e);
    coordEl.textContent = 'x ' + Math.floor(c.x) + ' · y ' + Math.floor(c.y);
    if (drag) return;
    var h = e.target === canvas ? pieceAt(c.x, c.y) : null;
    if (h !== hoverPiece) {
      hoverPiece = h;
      draw();
    }
    canvas.style.cursor =
      tool === 'pan' ? 'grab' : tool === 'area' ? 'crosshair' : h ? 'move' : 'grab';
    if (h) {
      var b = badgeList(badgesFor(h))
        .map(function (x) {
          return x[0];
        })
        .join(' ');
      tip.textContent = (h.label || h.name) + ' · ' + h.w + '×' + h.h + (b ? ' · ' + b : '');
      var r = mid.getBoundingClientRect();
      tip.style.left = e.clientX - r.left + 14 + 'px';
      tip.style.top = e.clientY - r.top + 14 + 'px';
      tip.classList.add('is-on');
    } else tip.classList.remove('is-on');
  });
  wrap.addEventListener('pointerleave', function () {
    tip.classList.remove('is-on');
    if (hoverPiece && !drag) {
      hoverPiece = null;
      draw();
    }
  });
  function onMove(e) {
    if (!drag) return;
    if (drag.kind === 'pan') {
      var dx0 = e.clientX - drag.sx,
        dy0 = e.clientY - drag.sy;
      if (Math.abs(dx0) + Math.abs(dy0) > 3) drag.moved = true;
      wrap.scrollLeft = drag.sl - dx0;
      wrap.scrollTop = drag.st - dy0;
      return;
    }
    var c = cellAt(e);
    tip.classList.remove('is-on');
    if (drag.kind === 'new') {
      var g = drag.ghost;
      g.x = Math.round(c.x - drag.offx);
      g.y = Math.round(c.y - drag.offy);
      var sn = edgeSnap(g, []);
      g.x += sn.dx;
      g.y += sn.dy;
      clamp(g);
    } else if (drag.kind === 'move') {
      var dx = Math.round(c.x - drag.start.x),
        dy = Math.round(c.y - drag.start.y);
      if (!drag.moved && (dx || dy)) {
        pushUndo();
        drag.moved = true;
      }
      if (!drag.moved) return;
      var minx = 1e9,
        miny = 1e9,
        maxx = -1,
        maxy = -1;
      drag.origs.forEach(function (o) {
        minx = Math.min(minx, o.x + dx);
        miny = Math.min(miny, o.y + dy);
        maxx = Math.max(maxx, o.x + dx + o.p.w);
        maxy = Math.max(maxy, o.y + dy + o.p.h);
      });
      var sn2 = edgeSnap({ x: minx, y: miny, w: maxx - minx, h: maxy - miny }, selected);
      drag.origs.forEach(function (o) {
        o.p.x = o.x + dx + sn2.dx;
        o.p.y = o.y + dy + sn2.dy;
        clamp(o.p);
      });
    } else if (drag.kind === 'marquee') {
      var r = drag.rect;
      r.x = Math.min(drag.start.x, c.x);
      r.y = Math.min(drag.start.y, c.y);
      r.w = Math.abs(c.x - drag.start.x);
      r.h = Math.abs(c.y - drag.start.y);
      var hit = pieces
        .filter(function (p) {
          return p.x < r.x + r.w && p.x + p.w > r.x && p.y < r.y + r.h && p.y + p.h > r.y;
        })
        .map(function (p) {
          return p.id;
        });
      selected = drag.base.concat(
        hit.filter(function (id) {
          return drag.base.indexOf(id) < 0;
        })
      );
    }
    draw();
  }
  function onUp(e) {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    var d = drag;
    drag = null;
    wrap.classList.remove('is-panning');
    if (!d) return;
    if (d.kind === 'pan') {
      if (!d.moved && tool === 'select' && selected.length) {
        selected = [];
        refresh();
      }
      return;
    }
    if (d.kind === 'new') {
      var r = canvas.getBoundingClientRect();
      if (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      )
        addPiece(d.name, d.ghost.x, d.ghost.y);
      else draw();
      return;
    }
    if (d.kind === 'move' && d.moved) {
      changed();
      return;
    }
    renderSelection();
    draw();
  }

  /* editing actions */
  function rotateSel() {
    var list = selPieces();
    if (!list.length) return;
    pushUndo();
    list.forEach(function (p) {
      var t = p.w;
      p.w = p.h;
      p.h = t;
      clamp(p);
    });
    changed();
  }
  function deleteSel() {
    if (!selected.length) return;
    pushUndo();
    pieces = pieces.filter(function (p) {
      return selected.indexOf(p.id) < 0;
    });
    selected = [];
    changed();
  }
  function copySel() {
    clipboard = JSON.parse(JSON.stringify(selPieces()));
    say(clipboard.length + ' copied');
  }
  function pasteSel() {
    if (!clipboard.length) return;
    pushUndo();
    selected = [];
    clipboard.forEach(function (o) {
      var p = JSON.parse(JSON.stringify(o));
      p.id = nextId++;
      p.x += 2;
      p.y += 2;
      clamp(p);
      pieces.push(p);
      born[p.id] = performance.now();
      selected.push(p.id);
    });
    clipboard = JSON.parse(JSON.stringify(selPieces()));
    changed();
  }
  function undo() {
    if (undoStack.length) {
      redoStack.push(JSON.stringify(pieces));
      restore(undoStack.pop());
    }
  }
  function redo() {
    if (redoStack.length) {
      undoStack.push(JSON.stringify(pieces));
      restore(redoStack.pop());
    }
  }

  /* open and close (full screen) */
  var pointerInside = false;
  function openPlanner() {
    isOpen = true;
    pointerInside = true;
    shell.classList.add('mw-pl2-full');
    document.body.appendChild(shell);
    document.documentElement.classList.add('mw-pl2-lock');
    if (!openPlanner.done) {
      openPlanner.done = true;
      renderPalette();
      Object.keys(defs).forEach(queueInfo);
    }
    refresh();
    setTimeout(function () {
      fit(false);
    }, 30);
  }
  function closePlanner() {
    isOpen = false;
    pointerInside = false;
    shell.classList.remove('mw-pl2-full');
    if (shell.parentNode) shell.parentNode.removeChild(shell);
    document.documentElement.classList.remove('mw-pl2-lock');
  }
  window.addEventListener('resize', function () {
    if (isOpen) draw();
  });

  /* keyboard (only while open) */
  document.addEventListener('keyup', function (e) {
    if (e.key === ' ') {
      spaceDown = false;
      wrap.classList.remove('is-space');
    }
  });
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (!isOpen || /INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var k = e.key,
      lk = k.toLowerCase(),
      mod = e.ctrlKey || e.metaKey,
      step = e.shiftKey ? 5 : 1,
      used = true;
    if (k === ' ') {
      spaceDown = true;
      wrap.classList.add('is-space');
    } else if (mod && lk === 'z') {
      if (e.shiftKey) redo();
      else undo();
    } else if (mod && lk === 'y') redo();
    else if (mod && lk === 'c') copySel();
    else if (mod && lk === 'v') pasteSel();
    else if (mod && lk === 'a') {
      selected = pieces.map(function (p) {
        return p.id;
      });
      refresh();
    } else if (mod && lk === 'd') {
      copySel();
      pasteSel();
    } else if (k === 'Delete' || k === 'Backspace') deleteSel();
    else if (k === 'Escape') {
      if (selected.length) {
        selected = [];
        refresh();
      } else closePlanner();
    } else if (mod) used = false;
    else if (lk === 'r') rotateSel();
    else if (lk === 's') {
      snap = !snap;
      snapBtn.classList.toggle('is-on', snap);
      say('Snap ' + (snap ? 'on' : 'off'));
    } else if (lk === 'v') setTool('select');
    else if (lk === 'h') setTool('pan');
    else if (lk === 'a') setTool('area');
    else if (lk === 'f') zoomToSelection();
    else if (/^Arrow/.test(k) && selected.length) {
      pushUndo();
      selPieces().forEach(function (p) {
        if (k === 'ArrowLeft') p.x -= step;
        if (k === 'ArrowRight') p.x += step;
        if (k === 'ArrowUp') p.y -= step;
        if (k === 'ArrowDown') p.y += step;
        clamp(p);
      });
      changed();
    } else used = false;
    if (used) e.preventDefault();
  });
  /* scrolling zooms toward the cursor */
  /* scroll wheel zooms toward the mouse (drag to move around) */
  wrap.addEventListener(
    'wheel',
    function (e) {
      e.preventDefault();
      var dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      setZoom(zoom * Math.exp(-Math.max(-200, Math.min(200, dy)) * 0.0016), e.clientX, e.clientY);
    },
    { passive: false }
  );

  /* selection card (floats over the board) */
  function field(label, input) {
    var f = el('label', 'mw-pl2-field');
    f.appendChild(el('span', '', label));
    f.appendChild(input);
    return f;
  }
  function renderSelection() {
    selCard.innerHTML = '';
    var list = selPieces();
    selCard.classList.toggle('is-on', list.length > 0);
    if (!list.length) return;
    var title = el(
      'div',
      'mw-pl2-seltitle',
      list.length > 1 ? list.length + ' pieces selected' : list[0].label || list[0].name
    );
    selCard.appendChild(title);
    if (list.length === 1) {
      var p = list[0],
        d = defOf(p),
        row = el('div', 'mw-pl2-two');
      var nm = el('input');
      nm.value = p.label || p.name;
      nm.addEventListener('change', function () {
        pushUndo();
        p.label = nm.value.trim() === p.name ? '' : nm.value.trim();
        changed();
      });
      selCard.appendChild(field('Name', nm));
      var col = el('input');
      col.type = 'color';
      col.value = /^#/.test(p.color || d.color || '') ? p.color || d.color : '#3b6ea5';
      col.addEventListener('change', function () {
        pushUndo();
        p.color = col.value;
        changed();
      });
      var w = el('input'),
        h = el('input');
      w.type = 'number';
      h.type = 'number';
      w.min = 1;
      h.min = 1;
      w.value = p.w;
      h.value = p.h;
      var resize = function () {
        pushUndo();
        p.w = Math.max(1, parseInt(w.value, 10) || p.w);
        p.h = Math.max(1, parseInt(h.value, 10) || p.h);
        sizes[p.name] = [p.w, p.h];
        store(SIZEKEY, sizes);
        changed();
      };
      w.addEventListener('change', resize);
      h.addEventListener('change', resize);
      row.appendChild(field('W', w));
      row.appendChild(field('H', h));
      row.appendChild(field('Color', col));
      selCard.appendChild(row);
      var facts = [];
      if (d.civ) facts.push('Civilians ' + d.civ);
      if (d.jobs) facts.push('Jobs ' + d.jobs);
      if (d.slots) facts.push('Slots ' + d.slots);
      if (d.strength) facts.push('Strength ' + fmt(d.strength));
      if (INFLUENCE[p.name] && radiusOf(p.name)) facts.push('Radius ' + radiusOf(p.name));
      if (facts.length) selCard.appendChild(el('div', 'mw-pl2-facts', facts.join(' · ')));
    }
    /* Super Workers living in the selected house(s) */
    var hs = list.filter(isHouse);
    if (hs.length) {
      var hcap = swCapOf(hs[0]),
        cfg0 = SW_MAX[hs[0].name],
        swIn = el('input');
      swIn.type = 'number';
      swIn.min = 0;
      if (hcap !== null) swIn.max = hcap;
      swIn.value = swOf(hs[0]);
      swIn.addEventListener('change', function () {
        var v = Math.max(0, Math.floor(parseFloat(swIn.value) || 0));
        pushUndo();
        hs.forEach(function (h) {
          var c = swCapOf(h);
          h.sw = c === null ? v : Math.min(v, c);
        });
        swIn.value = swOf(hs[0]);
        swSig = '';
        changed();
      });
      selCard.appendChild(field('Super Workers in this house', swIn));
      selCard.appendChild(
        el(
          'div',
          'mw-pl2-facts',
          hcap === null
            ? 'No capacity listed in the config for this house.'
            : 'Max ' + hcap + (cfg0 ? ' · guaranteed ' + cfg0.guaranteed : '')
        )
      );
    }
    var acts = el('div', 'mw-pl2-acts');
    acts.appendChild(button('Rotate', rotateSel, 'is-small', 'R'));
    acts.appendChild(
      button(
        'Duplicate',
        function () {
          copySel();
          pasteSel();
        },
        'is-small',
        'Ctrl+D'
      )
    );
    acts.appendChild(button('Zoom', zoomToSelection, 'is-small', 'F'));
    acts.appendChild(button('Delete', deleteSel, 'is-small is-danger', 'Delete'));
    selCard.appendChild(acts);
  }

  /* right dock: tabs */
  var tabsBar = el('div', 'mw-pl2-tabs'),
    panes = {},
    tabBtns = {},
    curTab = 'stats',
    calcMounted = false;
  var TABS = [
    ['stats', 'Stats'],
    ['research', 'Research'],
    ['team', 'Team'],
    ['calc', 'Calc']
  ];
  right.appendChild(tabsBar);
  var paneWrap = el('div', 'mw-pl2-panes');
  right.appendChild(paneWrap);
  TABS.forEach(function (t) {
    var b = button(
      t[1],
      function () {
        showTab(t[0]);
      },
      'mw-pl2-tab'
    );
    tabBtns[t[0]] = b;
    tabsBar.appendChild(b);
    panes[t[0]] = el('div', 'mw-pl2-pane');
    paneWrap.appendChild(panes[t[0]]);
  });
  function showTab(k) {
    curTab = k;
    TABS.forEach(function (t) {
      panes[t[0]].style.display = t[0] === k ? '' : 'none';
      tabBtns[t[0]].classList.toggle('is-on', t[0] === k);
    });
    shell.classList.toggle('is-wide', k === 'calc');
    store('mwPlanner2Tab', k);
    if (k === 'calc' && !calcMounted) {
      calcMounted = true;
      mountCalculator(panes.calc);
    }
    setTimeout(function () {
      if (isOpen) draw();
    }, 280);
  }
  function block(pane, title) {
    var b = el('div', 'mw-pl2-block');
    if (title) b.appendChild(el('div', 'mw-pl2-label', title));
    pane.appendChild(b);
    return b;
  }
  function checkRows(box, list, group) {
    list.forEach(function (r) {
      var row = el('label', 'mw-pl2-check'),
        c = el('input'),
        locked = r.needs && !isOn(group, r.needs);
      c.type = 'checkbox';
      c.checked = !!settings[group][r.id];
      c.disabled = !!locked;
      c.addEventListener('change', function () {
        settings[group][r.id] = c.checked;
        if (!c.checked)
          list.forEach(function (o) {
            if (o.needs === r.id) settings[group][o.id] = false;
          });
        changed();
        renderRight();
      });
      row.classList.toggle('is-locked', !!locked);
      row.appendChild(c);
      var t = el('span', '', r.name);
      row.appendChild(t);
      row.appendChild(el('em', '', r.note));
      box.appendChild(row);
    });
  }
  var swBox = null,
    swSig = '',
    swSumEl = null;
  function renderSW() {
    if (!swBox) return;
    var houses = pieces.filter(isHouse);
    var sig =
      (settings.swMode || 'flat') +
      (settings.prodScale || '') +
      '|' +
      pieces
        .filter(isProd)
        .map(function (p) {
          return p.id;
        })
        .join(',') +
      '|' +
      houses
        .map(function (p) {
          var c = swCapOf(p);
          return p.id + ':' + (c === null ? 'x' : c);
        })
        .join(',');
    var t = totals(),
      inc = income();
    var gemLine = '';
    if (Object.keys(inc.gemRows).length)
      gemLine = t.swAssigned
        ? ' · Gems ≈ ' + fmt(inc.gemsHr, 2) + '/hr (' + fmt(inc.gemsBase, 2) + '/hr without Super Workers)'
        : ' · Gems ≈ ' + fmt(inc.gemsHr, 2) + '/hr. Gem Mines need a house: Super Workers live in houses.';
    var sumText =
      t.swAssigned +
      ' assigned · capacity ' +
      t.swMax +
      (t.swUnlisted ? ' + ' + t.swUnlisted + ' house' + (t.swUnlisted > 1 ? 's' : '') + ' with no listed capacity' : '') +
      gemLine;
    if (sig === swSig) {
      if (swSumEl) swSumEl.textContent = sumText;
      return;
    }
    swSig = sig;
    swBox.innerHTML = '';
    var mode = el('select', 'mw-pl2-sort');
    [
      ['flat', '×' + SW_BONUS + ' for each building that has a Super Worker'],
      ['share', 'Each SW fills one job slot (bonus shared by slots)'],
      ['off', 'Ignore Super Workers']
    ].forEach(function (o) {
      var op = el('option', '', o[1]);
      op.value = o[0];
      op.selected = (settings.swMode || 'flat') === o[0];
      mode.appendChild(op);
    });
    mode.addEventListener('change', function () {
      settings.swMode = mode.value;
      swSig = '';
      changed();
    });
    swBox.appendChild(mode);
    var scale = el('select', 'mw-pl2-sort');
    [
      ['building', 'Config rate = whole building (ResourcesPerGrow ÷ GrowTime)'],
      ['slots', 'Config rate = per worker (× job slots, like the wiki pages)']
    ].forEach(function (o) {
      var op = el('option', '', o[1]);
      op.value = o[0];
      op.selected = (settings.prodScale || 'building') === o[0];
      scale.appendChild(op);
    });
    scale.addEventListener('change', function () {
      settings.prodScale = scale.value;
      swSig = '';
      changed();
    });
    swBox.appendChild(scale);
    swSumEl = el('div', 'mw-pl2-hint', sumText);
    swBox.appendChild(swSumEl);
    if (!houses.length) {
      swBox.appendChild(el('div', 'mw-pl2-hint', 'Place houses on the board, then set how many Super Workers live in each.'));
      return;
    }
    var sameWrap = el('label', 'mw-pl2-hint'),
      same = el('input');
    same.type = 'checkbox';
    same.checked = settings.swSame !== false;
    same.addEventListener('change', function () {
      settings.swSame = same.checked;
      save();
    });
    sameWrap.appendChild(same);
    sameWrap.appendChild(document.createTextNode(' Change every house of the same type together'));
    swBox.appendChild(sameWrap);
    var bar = el('div', 'mw-pl2-swbar');
    [
      ['Guaranteed', function (p) { var m = SW_MAX[p.name]; return m ? m.guaranteed : null; }],
      ['Max', function (p) { return swCapOf(p); }],
      ['Clear', function () { return 0; }]
    ].forEach(function (b) {
      bar.appendChild(
        button(b[0], function () {
          pushUndo();
          houses.forEach(function (p) {
            var v = b[1](p);
            if (v !== null) p.sw = v;
          });
          swSig = '';
          changed();
        })
      );
    });
    swBox.appendChild(bar);
    var list = el('div', 'mw-pl2-swlist'),
      seen = {};
    houses.forEach(function (p) {
      seen[p.name] = (seen[p.name] || 0) + 1;
      var cap = swCapOf(p),
        cfg = SW_MAX[p.name],
        row = el('div', 'mw-pl2-swrowi');
      row.appendChild(el('span', 'mw-pl2-swname', (p.label || p.name) + (p.label ? '' : ' #' + seen[p.name])));
      var inp = el('input', 'mw-pl2-num');
      inp.type = 'number';
      inp.min = 0;
      if (cap !== null) inp.max = cap;
      inp.value = p.sw || 0;
      inp.addEventListener('input', function () {
        var v = Math.max(0, Math.floor(parseFloat(inp.value) || 0));
        if (cap !== null && v > cap) {
          v = cap;
          inp.value = cap;
        }
        p.sw = v;
        if (settings.swSame !== false)
          houses.forEach(function (q) {
            if (q.name === p.name && q !== p) q.sw = cap === null ? v : Math.min(v, swCapOf(q));
          });
        swSig = settings.swSame !== false ? '' : swSig;
        changed();
      });
      row.appendChild(inp);
      row.appendChild(
        el(
          'em',
          '',
          cap === null
            ? 'no listed cap'
            : '/ ' + cap + (cfg ? ' · guaranteed ' + cfg.guaranteed : '')
        )
      );
      list.appendChild(row);
    });
    swBox.appendChild(list);
    /* Super Workers working in each production building. Blank = automatic. */
    var prods = pieces.filter(isProd);
    if (prods.length) {
      swBox.appendChild(el('div', 'mw-pl2-label', 'Working in buildings (blank = automatic)'));
      swBox.appendChild(
        button('Reset all to automatic', function () {
          prods.forEach(function (p) {
            delete p.swWork;
          });
          swSig = '';
          changed();
        })
      );
      var plist = el('div', 'mw-pl2-swlist'),
        seenP = {};
      prods.forEach(function (p) {
        seenP[p.name] = (seenP[p.name] || 0) + 1;
        var gd = gemDefs[p.name],
          pr = PRODUCTION[p.name],
          slots = (gd && gd.slots) || (pr && pr.slots) || defOf(p).jobs || 1,
          row = el('div', 'mw-pl2-swrowi');
        row.appendChild(el('span', 'mw-pl2-swname', (p.label || p.name) + (p.label ? '' : ' #' + seenP[p.name])));
        var inp = el('input', 'mw-pl2-num');
        inp.type = 'number';
        inp.min = 0;
        inp.max = slots;
        inp.placeholder = 'auto';
        inp.value = p.swWork === undefined || p.swWork === null ? '' : p.swWork;
        inp.addEventListener('input', function () {
          if (inp.value === '') delete p.swWork;
          else {
            var v = Math.max(0, Math.min(slots, Math.floor(parseFloat(inp.value) || 0)));
            if (String(v) !== inp.value) inp.value = v;
            p.swWork = v;
          }
          changed();
        });
        row.appendChild(inp);
        row.appendChild(el('em', '', '/ ' + slots + ' slots'));
        plist.appendChild(row);
      });
      swBox.appendChild(plist);
    }
  }
  function statCell(key, label, input) {
    var cell = el('div', 'mw-pl2-stat');
    cell.appendChild(el('span', 'mw-pl2-statlabel', label));
    if (input) cell.appendChild(input);
    else {
      statEls[key] = el('b', '', '0');
      cell.appendChild(statEls[key]);
    }
    return cell;
  }
  function numInput(value, max, cb) {
    var i = el('input', 'mw-pl2-num');
    i.type = 'number';
    i.min = 0;
    if (max) i.max = max;
    i.value = value || 0;
    i.addEventListener('input', function () {
      cb(Math.max(0, parseFloat(i.value) || 0));
    });
    return i;
  }
  function perkText(g) {
    var x = GENERALS[g],
      out = [];
    if (x[1]) out.push('+' + x[1] + '% income');
    if (x[2]) out.push('+' + x[2] + '% speed');
    if (x[3]) out.push('+' + x[3] + ' civilians');
    if (x[4]) out.push('+' + x[4] + ' conquer');
    if (x[5]) out.push('+' + x[5] + ' builders');
    if (x[6]) out.push('+' + x[6] + ' rockets');
    return out.join(' · ') || (g ? 'Combat perks only' : '');
  }
  function renderRight() {
    statEls = {};
    ['stats', 'research', 'team'].forEach(function (k) {
      panes[k].innerHTML = '';
    });

    var sb = block(panes.stats, 'Base stats'),
      grid = el('div', 'mw-pl2-statgrid');
    var swWrap = el('div', 'mw-pl2-swrow');
    statEls.swmax = el('b', '', '0');
    swWrap.appendChild(statEls.swmax);
    grid.appendChild(statCell('civ', 'Civilians'));
    grid.appendChild(statCell('sw', 'Super Workers', swWrap));
    grid.appendChild(statCell('jobs', 'Jobs'));
    grid.appendChild(statCell('builders', 'Builders'));
    grid.appendChild(statCell('rockets', 'Rockets'));
    grid.appendChild(statCell('troops', 'Troops'));
    var power = statCell('power', 'Base Power');
    power.classList.add('is-wide');
    grid.appendChild(power);
    sb.appendChild(grid);
    sb.appendChild(
      el(
        'div',
        'mw-pl2-hint',
        'Red means over the cap. Numbers come from the stats on each building page.'
      )
    );

    swBox = block(panes.stats, 'Super Workers in houses');
    swSig = '';
    var mb = block(panes.stats, 'Market'),
      mrow = el('div', 'mw-pl2-swrow');
    mrow.appendChild(el('span', '', 'Market price'));
    mrow.appendChild(
      numInput(settings.market, 0, function (v) {
        settings.market = v;
        changed();
      })
    );
    mrow.appendChild(el('span', '', '%'));
    mb.appendChild(mrow);
    var tot = el('div', 'mw-pl2-income'),
      a = el('div', 'mw-pl2-stat'),
      b = el('div', 'mw-pl2-stat');
    a.appendChild(el('span', 'mw-pl2-statlabel', 'Income'));
    incomeEl = el('b', '', '—');
    a.appendChild(incomeEl);
    b.appendChild(el('span', 'mw-pl2-statlabel', 'Gems'));
    gemsEl = el('b', '', '—');
    b.appendChild(gemsEl);
    tot.appendChild(a);
    tot.appendChild(b);
    mb.appendChild(tot);
    var acts = el('div', 'mw-pl2-acts');
    acts.appendChild(button('Breakdown', showBreakdown, 'is-pill'));
    acts.appendChild(button('Sell Calc', showSell, 'is-pill'));
    mb.appendChild(acts);

    checkRows(block(panes.research, 'Research'), RESEARCH, 'research');
    var clan = block(panes.research, 'Clan research');
    var sel = el('select');
    CASH.forEach(function (c, i) {
      sel.appendChild(new Option('Cash Boost: ' + c[0], i));
    });
    sel.value = settings.cash;
    sel.addEventListener('change', function () {
      settings.cash = parseInt(sel.value, 10);
      changed();
    });
    clan.appendChild(sel);
    checkRows(clan, CLAN, 'clan');

    var gen = block(panes.team, 'Generals');
    for (var s = 0; s < 3; s++) {
      (function (slot) {
        var g = el('select'),
          perk = el('div', 'mw-pl2-perk', perkText(settings.generals[slot]));
        GENERALS.forEach(function (x, i) {
          g.appendChild(new Option(x[0], i));
        });
        g.value = settings.generals[slot];
        g.addEventListener('change', function () {
          settings.generals[slot] = parseInt(g.value, 10);
          perk.textContent = perkText(settings.generals[slot]);
          changed();
        });
        gen.appendChild(g);
        gen.appendChild(perk);
      })(s);
    }
    var conq = block(panes.team, 'Conquered bases'),
      cg = el('div', 'mw-pl2-statgrid');
    CONQUERED.forEach(function (c) {
      var cell = el('div', 'mw-pl2-stat');
      cell.appendChild(el('span', 'mw-pl2-statlabel', c[1]));
      cell.appendChild(
        numInput(settings.conquered[c[0]], c[2], function (v) {
          settings.conquered[c[0]] = Math.min(c[2], v);
          changed();
        })
      );
      cg.appendChild(cell);
    });
    conq.appendChild(cg);
    conqEl = el('div', 'mw-pl2-conqcount', '0 / 10');
    conq.appendChild(conqEl);
    refresh();
  }

  /* windows */
  function modal(title, content) {
    var back = el('div', 'mw-pl2-modal'),
      box = el('div', 'mw-pl2-modalbox');
    var close = function () {
      back.classList.add('is-out');
      setTimeout(function () {
        if (back.parentNode) back.parentNode.removeChild(back);
      }, 160);
    };
    box.appendChild(button('×', close, 'mw-pl2-x'));
    box.appendChild(el('div', 'mw-pl2-modaltitle', title));
    box.appendChild(content);
    back.appendChild(box);
    back.addEventListener('click', function (e) {
      if (e.target === back) close();
    });
    shell.appendChild(back);
  }
  function table(head, rows, total) {
    var t = el('table', 'mw-pl2-table');
    if (head) {
      var hr = el('tr');
      head.forEach(function (h) {
        hr.appendChild(el('th', '', h));
      });
      t.appendChild(hr);
    }
    rows.forEach(function (r) {
      var tr = el('tr');
      r.forEach(function (c, i) {
        tr.appendChild(el('td', i && head ? 'is-num' : '', c));
      });
      t.appendChild(tr);
    });
    return t;
  }
  function showBreakdown() {
    var inc = income(),
      box = el('div');
    box.appendChild(el('div', 'mw-pl2-label', 'Production'));
    var gtot = 0;
    Object.keys(inc.groups).forEach(function (k) {
      var g = inc.groups[k],
        pr = g.gem ? null : priceOf(g.res, g.name);
      g.cash = pr === null || pr === undefined ? null : g.units * pr * inc.mult;
      if (g.cash) gtot += g.cash;
    });
    var rows = Object.keys(inc.groups)
      .sort(function (a, b) {
        return (inc.groups[b].cash || 0) - (inc.groups[a].cash || 0);
      })
      .map(function (k) {
        var g = inc.groups[k];
        return [
          g.name,
          '×' + g.count,
          g.statue ? '+' + g.statue + '%' : g.mutation ? 'Mutation' : 'none',
          fmt(g.units, 1) + '/min',
          fmt(g.units * 60, 0) + '/hr',
          g.cash === null ? '—' : '$' + bigFmt(g.cash) + '/min',
          g.cash && gtot ? Math.round((g.cash / gtot) * 100) + '%' : '—'
        ];
      });
    box.appendChild(
      rows.length
        ? table(['Building', 'Count', 'Statue', 'Units/min', 'Units/hr', 'Income', 'Share'], rows)
        : el('div', 'mw-pl2-hint', 'Place factories on the board to see their production.')
    );
    box.appendChild(
      el(
        'div',
        'mw-pl2-note',
        'Staffing ' +
          Math.round(inc.staff * 100) +
          '% (' +
          fmt(inc.citizens) +
          '/' +
          fmt(inc.jobs) +
          ' jobs) is applied to everything as an approximation. Rates are ResourcesPerGrow ÷ GrowTime from the game config. ' +
          (inc.swMode === 'off'
            ? 'Super Workers ignored.'
            : inc.swAssigned
              ? 'Super Workers: ' +
                inc.swAssigned +
                ' in houses, ' +
                inc.swUsed +
                ' working in buildings. A building with one gets ×' +
                SW_BONUS +
                (inc.swMode === 'share' ? ' (shared by job slots).' : '.')
              : 'No Super Workers in houses, so no Super Worker bonus.') +
          ' Automation upgrades are not counted yet.'
      )
    );
    box.appendChild(el('div', 'mw-pl2-label', 'Revenue'));
    var rrows = Object.keys(inc.res).map(function (k) {
      var r = inc.res[k];
      return [
        r.name,
        fmt(r.units, 1) + '/min',
        r.price === null ? 'set in Sell Calc' : '$' + fmt(r.price, 2),
        r.price === null ? '—' : '$' + fmt(r.income)
      ];
    });
    if (rrows.length)
      box.appendChild(table(['Resource', 'Units/min', 'Base price', 'Base income/min'], rrows));
    var line = el('div', 'mw-pl2-total');
    line.appendChild(
      el(
        'span',
        '',
        'Combined multiplier ×' +
          inc.mult.toFixed(2) +
          ' (' +
          Math.round((inc.mult - 1) * 100) +
          '%)'
      )
    );
    line.appendChild(el('b', '', '$' + fmt(inc.perMin) + '/min'));
    box.appendChild(line);
    if (inc.perMin)
      box.appendChild(
        table(
          ['Per hour', 'Per day', 'Per week', 'Per 30 days'],
          [
            [
              '$' + bigFmt(inc.perMin * 60),
              '$' + bigFmt(inc.perMin * 1440),
              '$' + bigFmt(inc.perMin * 10080),
              '$' + bigFmt(inc.perMin * 43200)
            ]
          ]
        )
      );
    /* gems: rate = ResourcesPerGrow / GrowTime x 3600, ×1.25 for a building with a Super Worker */
    var gemKeys = Object.keys(inc.gemRows || {});
    if (gemKeys.length) {
      box.appendChild(el('div', 'mw-pl2-label', 'Gems'));
      var grows = [],
        totHr = 0,
        totBase = 0;
      gemKeys.forEach(function (k) {
        var r = inc.gemRows[k];
        totHr += r.perHr;
        totBase += r.noSw;
        grows.push([
          r.name,
          '×' + r.count,
          fmt(r.noSw / r.count, 2) + '/hr each',
          r.workers + ' SW',
          fmt(r.perHr, 2) + '/hr',
          fmt(r.perHr * 24, 1) + '/day'
        ]);
      });
      box.appendChild(table(['Building', 'Count', 'No Super Worker', 'Working', 'Total per hour', 'Per day'], grows));
      box.appendChild(
        table(
          ['', 'Per hour', 'Per day', 'Per week', 'Per 30 days'],
          [
            ['Without Super Workers', fmt(totBase, 2), fmt(totBase * 24, 1), fmt(totBase * 168, 1), fmt(totBase * 720, 1)],
            ['With your Super Workers', fmt(totHr, 2), fmt(totHr * 24, 1), fmt(totHr * 168, 1), fmt(totHr * 720, 1)]
          ]
        )
      );
      if (!inc.swAssigned)
        box.appendChild(
          el(
            'div',
            'mw-pl2-note mw-pl2-warn',
            'Gem Mines need a house: Super Workers live in houses. Place a house and set its Super Workers to get +' +
              Math.round((GEM_SW_BONUS - 1) * 100) +
              '%.'
          )
        );
    } else if (inc.gemsHr) {
      box.appendChild(el('div', 'mw-pl2-note', 'Gems: ' + fmt(inc.gemsHr) + ' per hour.'));
    }
    /* crafting: what the crafted buildings you placed cost */
    var crafted = {};
    pieces.forEach(function (p) {
      if (craftByName[p.name]) crafted[p.name] = (crafted[p.name] || 0) + 1;
    });
    var ck = Object.keys(crafted);
    if (ck.length) {
      var dur = function (sec) {
        var dd = Math.floor(sec / 86400),
          h = Math.floor((sec % 86400) / 3600),
          m = Math.floor((sec % 3600) / 60);
        return (dd ? dd + 'd ' : '') + (h ? h + 'h ' : '') + (m || (!dd && !h) ? m + 'm' : '').trim();
      };
      box.appendChild(el('div', 'mw-pl2-label', 'Crafting'));
      var money = 0,
        totalTime = 0,
        longest = 0,
        need = {},
        maxLv = 0;
      var crows = ck.map(function (n) {
        var r = craftByName[n],
          c = crafted[n];
        totalTime += r.time * c;
        longest = Math.max(longest, r.time);
        maxLv = Math.max(maxLv, r.level);
        r.ingredients.forEach(function (i) {
          if (i.type === 'money') money += i.amount * c;
          else need[i.item] = (need[i.item] || 0) + i.amount * c;
        });
        return [n, '×' + c, 'Level ' + r.level, dur(r.time * c)];
      });
      box.appendChild(table(['Crafted item', 'Count', 'Crafting level', 'Craft time'], crows));
      var nrows = Object.keys(need).map(function (k) {
        return [k, fmt(need[k])];
      });
      if (money) nrows.unshift(['Money', '$' + bigFmt(money)]);
      box.appendChild(table(['Ingredient', 'Total needed'], nrows));
      var slots = CRAFTING.baseSlots || 2;
      box.appendChild(
        el(
          'div',
          'mw-pl2-note',
          'Needs the Crafting building at level ' +
            maxLv +
            '. One after another: ' +
            dur(totalTime) +
            '. With ' +
            slots +
            ' slots running together: about ' +
            dur(Math.max(longest, Math.ceil(totalTime / slots))) +
            '. Ingredient buildings are used up when the craft starts.'
        )
      );
    }
    modal('Income & Production Breakdown', box);
  }
  function showSell() {
    var inc = income(),
      box = el('div'),
      mult = inc.bonus * inc.market * inc.pass;
    box.appendChild(
      el(
        'div',
        'mw-pl2-note',
        'Price multiplier ×' +
          mult.toFixed(3) +
          ' (conquest + clan + general + market bonuses from your settings). Enter quantities with a ' +
          'suffix: K · M · B · T · Q · Qi · Sx · Sp · Oc'
      )
    );
    var names = Object.keys(inc.res);
    if (!names.length) {
      box.appendChild(
        el(
          'div',
          'mw-pl2-hint',
          'Place factories on the board first. Their resources will be listed here.'
        )
      );
    }
    var t = el('table', 'mw-pl2-table'),
      totalEl = el('b', '', '—'),
      rowsData = [];
    var hr = el('tr');
    ['Resource', 'Base price', 'Quantity', 'Value'].forEach(function (h) {
      hr.appendChild(el('th', '', h));
    });
    t.appendChild(hr);
    function recalc() {
      var sum = 0;
      rowsData.forEach(function (r) {
        var v = parseQty(r.qty.value) * (parseFloat(r.price.value) || 0) * mult;
        r.val.textContent = v ? '$' + bigFmt(v) : '—';
        sum += v;
      });
      totalEl.textContent = sum ? '$' + bigFmt(sum) : '—';
    }
    names.forEach(function (k) {
      var r = inc.res[k],
        tr = el('tr'),
        price = el('input'),
        qty = el('input'),
        val = el('td', 'is-num', '—');
      tr.appendChild(el('td', '', r.name));
      price.type = 'number';
      price.min = 0;
      price.step = 'any';
      price.className = 'mw-pl2-num';
      price.value = r.price === null ? '' : r.price;
      price.placeholder = '$';
      price.addEventListener('input', function () {
        prices[r.name] = parseFloat(price.value) || 0;
        store(PRICEKEY, prices);
        recalc();
        refresh();
      });
      qty.className = 'mw-pl2-num is-qty';
      qty.placeholder = 'e.g. 500Q';
      qty.addEventListener('input', recalc);
      var c1 = el('td'),
        c2 = el('td');
      c1.appendChild(price);
      c2.appendChild(qty);
      tr.appendChild(c1);
      tr.appendChild(c2);
      tr.appendChild(val);
      t.appendChild(tr);
      rowsData.push({ price: price, qty: qty, val: val });
    });
    if (names.length) box.appendChild(t);
    var line = el('div', 'mw-pl2-total');
    line.appendChild(el('span', '', 'Total'));
    line.appendChild(totalEl);
    box.appendChild(line);
    box.appendChild(
      el(
        'div',
        'mw-pl2-note',
        'Base prices come from the building pages when they list one. Type one in here if it is ' +
          'missing, and it is remembered.'
      )
    );
    modal('Sell Calculator', box);
  }
  function showHelp() {
    var box = el('div');
    HELP.forEach(function (g) {
      box.appendChild(el('div', 'mw-pl2-label', g[0]));
      box.appendChild(table(null, g[1]));
    });
    box.appendChild(el('div', 'mw-pl2-label', 'Influence rings'));
    box.appendChild(
      el(
        'div',
        'mw-pl2-note',
        'Hover or select a statue or lab to see its ring. Buildings inside get a badge. Only the ' +
          'strongest statue of each kind applies. The Rings button shows every ring at once.'
      )
    );
    var rows = [];
    Object.keys(INFLUENCE).forEach(function (n) {
      if (INFLUENCE[n].kind !== 'visual')
        rows.push([
          n,
          'Radius ' + INFLUENCE[n].r + ' (' + Math.floor(INFLUENCE[n].r * 1.25) + ' with research)'
        ]);
    });
    box.appendChild(table(null, rows));
    modal('Help', box);
  }

  /* save, load, share */
  function layoutText() {
    return (
      '# Mini War Country Planner layout\n\nImport this file back into the planner.\n\n```json\n' +
      JSON.stringify({ pieces: pieces, settings: settings }, null, 1) +
      '\n```\n'
    );
  }
  function copyLayout() {
    var text = layoutText();
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(
        function () {
          say('Layout copied. Paste it into a wiki page.');
        },
        function () {
          prompt('Copy this layout:', text);
        }
      );
    else prompt('Copy this layout:', text);
  }
  function resetPreset() {
    if (!preset || !confirm('Go back to the original layout? You can undo with Ctrl+Z.')) return;
    loadData(JSON.parse(JSON.stringify(preset)));
    say('Original layout restored');
  }
  function drawThumb() {
    if (!preset || !preset.pieces) return;
    var s = isOn('research', 'plot') ? [160, 128] : [128, 112],
      k = 360 / s[0],
      t = thumbCv.getContext('2d');
    thumbCv.width = 360;
    thumbCv.height = Math.round(s[1] * k);
    thumbCv.style.display = '';
    t.fillStyle = '#0f1520';
    t.fillRect(0, 0, thumbCv.width, thumbCv.height);
    preset.pieces.forEach(function (p) {
      var d = defs[p.name] || {};
      t.fillStyle = p.color || rarityColor(d.rarity) || '#6f86bd';
      t.globalAlpha = 0.9;
      t.fillRect(p.x * k, p.y * k, Math.max(2, p.w * k - 1), Math.max(2, p.h * k - 1));
    });
    t.globalAlpha = 1;
  }
  function exportPlan() {
    var text = layoutText();
    var a = el('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    a.download = 'mini-war-layout.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    say('Layout exported');
  }
  function loadData(d) {
    pushUndo();
    pieces = d.pieces || d;
    settings = merge(d.settings);
    nextId = 1;
    pieces.forEach(function (p) {
      nextId = Math.max(nextId, p.id + 1);
      fetchInfo(p.name);
    });
    selected = [];
    renderRight();
    changed();
  }
  function importPlan() {
    var f = el('input');
    f.type = 'file';
    f.accept = '.md,.json,.txt';
    f.addEventListener('change', function () {
      var r = new FileReader();
      r.onload = function () {
        try {
          var m = /```json\s*([\s\S]*?)```/.exec(r.result);
          loadData(JSON.parse(m ? m[1] : r.result));
          say('Layout imported');
        } catch (err) {
          alert('That file could not be read.');
        }
      };
      if (f.files[0]) r.readAsText(f.files[0]);
    });
    f.click();
  }
  function shareLink() {
    var url =
      location.href.split('#')[0] +
      '#plan=' +
      encodeURIComponent(JSON.stringify({ pieces: pieces, settings: settings }));
    try {
      history.replaceState(null, '', url);
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(url).then(
        function () {
          say('Link copied');
        },
        function () {
          prompt('Copy this link:', url);
        }
      );
    else prompt('Copy this link:', url);
  }
  /* the layout as a line of text: Name@x,y,WxH; ... */
  function embedCode() {
    var items = pieces
      .map(function (p) {
        return p.name + '@' + p.x + ',' + p.y + ',' + p.w + 'x' + p.h;
      })
      .join('; ');
    var code =
      '<div id="mw-planner" data-layout-title="My layout" data-layout="' +
      items.replace(/"/g, '&quot;') +
      '"></div>';
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(code).then(
        function () {
          say('Embed code copied');
        },
        function () {
          prompt('Copy this code:', code);
        }
      );
    else prompt('Copy this code:', code);
  }
  function parseCompact(text) {
    var out = [];
    String(text || '')
      .split(';')
      .forEach(function (part) {
        var m = /^\s*(.+?)\s*@\s*(-?\d+)\s*,\s*(-?\d+)(?:\s*,\s*(\d+)\s*x\s*(\d+))?\s*$/i.exec(
          part
        );
        if (!m) return;
        var sz = sizeOf(m[1]);
        out.push({
          id: out.length + 1,
          name: m[1],
          label: '',
          x: parseInt(m[2], 10),
          y: parseInt(m[3], 10),
          w: m[4] ? parseInt(m[4], 10) : sz[0],
          h: m[5] ? parseInt(m[5], 10) : sz[1],
          color: '',
          auto: !m[4]
        });
      });
    return out;
  }
  function layoutFromText(text) {
    text = String(text || '');
    var m = /```json\s*([\s\S]*?)```/.exec(text),
      d = null;
    try {
      d = JSON.parse(m ? m[1] : text);
    } catch (e) {
      var a = text.indexOf('{'),
        b = text.lastIndexOf('}');
      if (a > -1 && b > a) {
        try {
          d = JSON.parse(text.slice(a, b + 1));
        } catch (e2) {}
      }
    }
    if (d) return d.pieces ? d : { pieces: d };
    return { pieces: parseCompact(text) };
  }
  function merge(s) {
    var base = {
      research: {},
      clan: {},
      cash: 0,
      generals: [0, 0, 0],
      conquered: {},
      market: 0,
      sw: 0
    };
    s = s || {};
    Object.keys(base).forEach(function (k) {
      if (s[k] !== undefined) base[k] = s[k];
    });
    return base;
  }

  /* header and status bar */
  var toolBtns = {},
    snapBtn,
    gridBtn,
    ringBtn,
    mapBtn;
  var brand = el('div', 'mw-pl2-brand');
  brand.appendChild(el('b', '', 'Country Planner'));
  brand.appendChild(sizeLine);
  head.appendChild(brand);
  function group(cls) {
    var g = el('div', 'mw-pl2-group' + (cls ? ' ' + cls : ''));
    head.appendChild(g);
    return g;
  }
  var g1 = group('is-seg');
  [
    ['select', 'Select', 'V · drag empty space to pan'],
    ['pan', 'Pan', 'H · or hold Space'],
    ['area', 'Area', 'A · drag a box to select']
  ].forEach(function (t) {
    toolBtns[t[0]] = button(
      t[1],
      function () {
        setTool(t[0]);
      },
      'is-small',
      t[2]
    );
    g1.appendChild(toolBtns[t[0]]);
  });
  var g2 = group();
  undoBtn = button('↶', undo, 'is-small', 'Undo (Ctrl+Z)');
  redoBtn = button('↷', redo, 'is-small', 'Redo (Ctrl+Shift+Z)');
  g2.appendChild(undoBtn);
  g2.appendChild(redoBtn);
  var g3 = group();
  g3.appendChild(
    button(
      '−',
      function () {
        setZoom(zoom / 1.2);
      },
      'is-small'
    )
  );
  zoomEl = el('span', 'mw-pl2-zoom', '100%');
  g3.appendChild(zoomEl);
  g3.appendChild(
    button(
      '+',
      function () {
        setZoom(zoom * 1.2);
      },
      'is-small'
    )
  );
  g3.appendChild(
    button(
      'Fit',
      function () {
        fit(false);
      },
      'is-small'
    )
  );
  g3.appendChild(
    button(
      'Width',
      function () {
        fit(true);
      },
      'is-small'
    )
  );
  var g4 = group();
  function toggle(label, on, cb, title) {
    var b = button(
      label,
      function () {
        on = !on;
        b.classList.toggle('is-on', on);
        cb(on);
      },
      'is-small is-toggle' + (on ? ' is-on' : ''),
      title
    );
    g4.appendChild(b);
    return b;
  }
  snapBtn = toggle(
    'Snap',
    true,
    function (v) {
      snap = v;
    },
    'S'
  );
  gridBtn = toggle('Grid', true, function (v) {
    showGrid = v;
    draw();
  });
  ringBtn = toggle(
    'Rings',
    false,
    function (v) {
      showRings = v;
      draw();
    },
    'Show every statue and lab ring'
  );
  mapBtn = toggle(
    'Map',
    true,
    function (v) {
      showMini = v;
      draw();
    },
    'Minimap'
  );
  head.appendChild(el('div', 'mw-pl2-spacer'));
  var g5 = group();
  g5.appendChild(button('Export', exportPlan, 'is-small is-gold'));
  g5.appendChild(button('Import', importPlan, 'is-small is-gold'));
  g5.appendChild(
    button('Copy', copyLayout, 'is-small', 'Copy the layout text, to paste into a wiki page')
  );
  g5.appendChild(button('Link', shareLink, 'is-small', 'Copy a share link'));
  g5.appendChild(
    button('Embed', embedCode, 'is-small', 'Copy code that shows this layout on any wiki page')
  );
  if (LAYOUT_PAGE || layoutInline)
    g5.appendChild(button('Reset', resetPreset, 'is-small', 'Back to the original layout'));
  g5.appendChild(
    button(
      'Clear',
      function () {
        if (
          pieces.length &&
          confirm('Remove every piece from the board? You can undo with Ctrl+Z.')
        ) {
          pushUndo();
          pieces = [];
          selected = [];
          changed();
        }
      },
      'is-small is-danger'
    )
  );
  g5.appendChild(button('Help', showHelp, 'is-small is-pill'));
  g5.appendChild(button('✕', closePlanner, 'is-small is-danger', 'Close (Esc)'));

  status.appendChild(coordEl);
  ['count', 'civ', 'troops', 'income', 'warn'].forEach(function (k) {
    statusEls[k] = el('span', 'mw-pl2-chipstat' + (k === 'warn' ? ' is-warn' : ''));
    status.appendChild(statusEls[k]);
  });
  status.appendChild(el('span', 'mw-pl2-spacer'));
  status.appendChild(
    el(
      'span',
      'mw-pl2-keys',
      'Scroll to zoom · drag to pan · V select · H pan · A area · R rotate · F zoom to selection'
    )
  );
  setTool('select');

  /* calculator: generals combos, factories, army */
  function mountCalculator(container) {
    var ALL_PLANNER_GENERALS = GENERALS_ROWS;
    function GENERALS_PLANNER_NAME(i) {
      return (GENERALS_ROWS[i] || ['None'])[0];
    }
    var PAGES = { factories: 'Factories', military: 'Military' };

    /* ---------- helpers ---------- */
    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    }
    function fmt(n, d) {
      if (n === null || n === undefined || isNaN(n)) return '—';
      var p = Math.pow(10, d === undefined ? 2 : d);
      return (Math.round(n * p) / p).toLocaleString();
    }
    function num(s) {
      s = String(s).replace(/,/g, '');
      var r = s.match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);
      if (r) return (parseFloat(r[1]) + parseFloat(r[2])) / 2;
      var m = s.match(/-?\d+(?:\.\d+)?/);
      return m ? parseFloat(m[0]) : null;
    }
    function seconds(s) {
      // "1m 30s", "28s", "2h" -> seconds
      s = String(s).toLowerCase();
      var t = 0,
        any = false,
        m,
        re = /(\d+(?:\.\d+)?)\s*(d|h|m|s)/g;
      while ((m = re.exec(s))) {
        any = true;
        t += parseFloat(m[1]) * { d: 86400, h: 3600, m: 60, s: 1 }[m[2]];
      }
      return any ? t : num(s);
    }
    function field(label, value, cb, step) {
      var w = el('label', 'mw-calc-field');
      w.appendChild(el('span', '', label));
      var i = el('input');
      i.type = 'number';
      i.value = value;
      i.step = step || 'any';
      i.min = 0;
      i.addEventListener('input', function () {
        cb(parseFloat(i.value) || 0);
      });
      w.appendChild(i);
      return w;
    }
    function sumField(label, cb, hint) {
      // accepts "25" or "25+10+5": boosts add together
      var w = el('label', 'mw-calc-field');
      w.appendChild(el('span', '', label));
      var i = el('input');
      i.type = 'text';
      i.value = '0';
      i.placeholder = hint || 'e.g. 25+10';
      i.addEventListener('input', function () {
        var t = 0;
        i.value.split('+').forEach(function (x) {
          t += parseFloat(x) || 0;
        });
        cb(t);
      });
      w.appendChild(i);
      return w;
    }
    function check(label, cb) {
      var w = el('label', 'mw-calc-check'),
        c = el('input');
      c.type = 'checkbox';
      c.addEventListener('change', function () {
        cb(c.checked);
      });
      w.appendChild(c);
      w.appendChild(document.createTextNode(' ' + label));
      return w;
    }
    function out(rows) {
      // rows: [[label, value], ...]
      var g = el('div', 'mw-calc-out');
      rows.forEach(function (r) {
        var c = el('div', 'mw-calc-chip');
        c.appendChild(el('i', '', r[0]));
        c.appendChild(document.createTextNode(' ' + r[1]));
        g.appendChild(c);
      });
      return g;
    }
    function btn(text, fn, cls) {
      var b = el('button', 'mw-calc-btn ' + (cls || ''), text);
      b.type = 'button';
      b.addEventListener('click', fn);
      return b;
    }

    /* ---------- shell ---------- */
    var shell = el('div', 'mw-calc');
    var tabs = el('div', 'mw-calc-tabs');
    var body = el('div', 'mw-calc-body');
    shell.appendChild(tabs);
    shell.appendChild(body);
    var TABS = [
      ['gen', 'Generals'],
      ['fac', 'Factories'],
      ['army', 'Army']
    ];
    var panels = {},
      tabBtns = {};
    TABS.forEach(function (t) {
      var b = btn(
        t[1],
        function () {
          show(t[0]);
        },
        'mw-calc-tab'
      );
      tabBtns[t[0]] = b;
      tabs.appendChild(b);
      var p = el('div', 'mw-calc-panel');
      p.style.display = 'none';
      panels[t[0]] = p;
      body.appendChild(p);
    });
    var built = {};
    function show(k) {
      TABS.forEach(function (t) {
        panels[t[0]].style.display = t[0] === k ? '' : 'none';
        tabBtns[t[0]].classList.toggle('is-on', t[0] === k);
      });
      if (!built[k]) {
        built[k] = true;
        ({ gen: buildGen, fac: buildFac, army: buildArmy })[k](panels[k]);
      }
    }

    /* 2. general combos */
    var GENERALS = [
      ['Air General', 'Common', { airDamage: 5, airSpeed: 5 }],
      ['Farmer General', 'Common', { productionTime: 5, civilians: 5 }],
      ['Junior General', 'Common', { troopDamage: 10, troopHealth: 10 }],
      ['Armored General', 'Uncommon', { troopHealth: 20, vehicleHealth: 5 }],
      ['Camo General', 'Uncommon', { troopRange: 10, vehicleRange: 10 }],
      ['Infantry General', 'Uncommon', { troopDamage: 15, troopHealth: 15 }],
      ['Senior General', 'Uncommon', { troopHealth: 20, vehicleSpeed: 10, troopDamage: 20 }],
      ['Air Commander', 'Rare', { airHealth: 10, airDamage: 10, healBoost: 100 }],
      [
        'Nuclear Researcher',
        'Rare',
        { nuclearResearchSpeed: 30, researchSpeed: 15, rocketCooldown: -5 }
      ],
      ['President', 'Rare', { questLimit: 1, income: 10, civilians: 10 }],
      ['Crazy Scientist', 'Epic', { scientistSlots: 1, researchSpeed: 20, vehicleSpeed: 10 }],
      ['Dark Lord', 'Epic', { vehicleDamage: 10, vehicleHealth: 20, conquerSpeed: 50 }],
      [
        'General of Doom',
        'Legendary',
        { vehicleDamage: 20, vehicleHealth: 10, conquerLimit: 1, civilians: 10 }
      ],
      [
        'Nuclear General',
        'Legendary',
        { troopHealth: 10, vehicleHealth: 10, nuclearRocketCooldown: -30, rocketCooldown: -15 }
      ],
      ['Rich Businessman', 'Legendary', { productionTime: 10, income: 10, restockTime: -15 }],
      [
        'Emperor',
        'Mythic',
        { airHealth: 30, civilians: 20, radioactiveChance: 15, productionTime: 5, conquerLimit: 1 }
      ],
      [
        'Empress',
        'Mythic',
        { vehicleHealth: 25, income: 10, civilians: 25, superChargeChance: 15, conquerLimit: 1 }
      ],
      [
        'Death General',
        'Secret',
        { burnChance: 20, vehicleHealth: 30, builders: 2, conquerLimit: 4 }
      ],
      [
        'Shark Queen',
        'Secret',
        { vehicleHealth: 50, income: 10, civilians: 30, lifesteal: 10, conquerLimit: 2 }
      ],
      [
        'Toxic Overlord',
        'Secret',
        { vehicleHealth: 20, civilians: 30, radioactiveChance: 10, rocketLimit: 2, conquerLimit: 1 }
      ],
      ['Warlord', 'Secret', { rocketLimit: 5, vehicleHealth: 30, civilians: 30, conquerLimit: 2 }],
      [
        'Alien General',
        'Cosmic',
        { alienMutationChance: 20, vehicleHealth: 50, civilians: 40, conquerLimit: 3 }
      ],
      [
        'Airforce Elite General',
        'Titan',
        { airHealth: 40, income: 5, civilians: 30, airDamage: 40, conquerLimit: 3 }
      ],
      [
        'Angel Elite General',
        'Titan',
        { airHealth: 40, income: 5, civilians: 30, troopHealth: 40, vehicleHealth: 40 }
      ],
      [
        'Builder Elite General',
        'Titan',
        {
          restockTime: -30,
          income: 10,
          builders: 3,
          buildSpeed: 10,
          researchSpeed: 15,
          civilians: 50
        }
      ],
      [
        'Communication Elite General',
        'Titan',
        { troopRange: 10, civilians: 30, income: 5, vehicleSpeed: 20, conquerLimit: 3 }
      ],
      [
        'Corrupted General',
        'Titan',
        { productionTime: 7.5, income: 5, civilians: 30, allDamage: 25, allHealth: 25 }
      ],
      [
        'Mech Elite General',
        'Titan',
        {
          vehicleDamage: 50,
          vehicleHealth: 30,
          vehicleRange: 10,
          allSpeed: -10,
          civilians: 30,
          conquerLimit: 5
        }
      ],
      [
        'Necromancer General',
        'Titan',
        { productionTime: 5, income: 10, civilians: 40, lifesteal: 5, rocketLimit: 3 }
      ],
      [
        'Null General',
        'Titan',
        {
          productionTime: 5,
          income: 5,
          civilians: 25,
          allSpeed: 5,
          conquerLimit: 4,
          allDamage: 30,
          allHealth: 30
        }
      ],
      [
        'Orbital Elite General',
        'Titan',
        { vehicleDamage: 40, income: 5, civilians: 30, airDamage: 40, conquerLimit: 4 }
      ],
      [
        'Rage Elite General',
        'Titan',
        { income: 10, civilians: 40, conquerLimit: 3, allDamage: 40, allSpeed: 10 }
      ]
    ];
    var STATS = {
      income: ['Income', '%'],
      civilians: ['Civilians', ''],
      productionTime: ['Production Speed', '%'],
      troopHealth: ['Troop Health', '%'],
      troopDamage: ['Troop Damage', '%'],
      troopRange: ['Troop Range', '%'],
      vehicleHealth: ['Vehicle Health', '%'],
      vehicleDamage: ['Vehicle Damage', '%'],
      vehicleRange: ['Vehicle Range', '%'],
      vehicleSpeed: ['Vehicle Speed', '%'],
      airHealth: ['Air Unit Health', '%'],
      airDamage: ['Air Unit Damage', '%'],
      airSpeed: ['Air Unit Speed', '%'],
      allHealth: ['All Health', '%'],
      allDamage: ['All Damage', '%'],
      allSpeed: ['All Speed', '%'],
      lifesteal: ['Lifesteal', '%'],
      healBoost: ['Med Heli Heal', '%'],
      burnChance: ['Burn Chance', '%'],
      radioactiveChance: ['Radioactive Mutation Chance', '%'],
      superChargeChance: ['Super Charge Chance', '%'],
      alienMutationChance: ['Alien Mutation', '%'],
      conquerLimit: ['Conquer Limit', ''],
      conquerSpeed: ['Conquer Speed', '%'],
      buildSpeed: ['Build Speed', '%'],
      builders: ['Builders', ''],
      restockTime: ['Restock Time', 's'],
      researchSpeed: ['Research Speed', '%'],
      nuclearResearchSpeed: ['Nuclear Research (Fallout)', '%'],
      scientistSlots: ['Research Slots', ''],
      rocketCooldown: ['Rocket Cooldown', 's'],
      nuclearRocketCooldown: ['Nuclear Rocket CD (Fallout)', 's'],
      rocketLimit: ['Rocket Limit', ''],
      questLimit: ['Quest Limit', '']
    };
    var RARS = [
      'Common',
      'Uncommon',
      'Rare',
      'Epic',
      'Legendary',
      'Mythic',
      'Secret',
      'Cosmic',
      'Titan'
    ];
    function signed(v, u) {
      var n = Math.round(v * 100) / 100;
      return (n > 0 ? '+' : '') + n + u;
    }
    function buildGen(p) {
      var picks = [null, null, null],
        selects = [],
        res = el('div');
      var slots = el('div', 'mw-calc-row');
      ['Slot 1', 'Slot 2', 'Slot 3'].forEach(function (lab, i) {
        var w = el('label', 'mw-calc-field');
        w.appendChild(el('span', '', lab));
        var s = el('select');
        selects.push(s);
        w.appendChild(s);
        s.addEventListener('change', function () {
          picks[i] = s.value === '' ? null : parseInt(s.value, 10);
          fill();
          render();
        });
        slots.appendChild(w);
      });
      function fill() {
        selects.forEach(function (s, i) {
          s.innerHTML = '';
          s.appendChild(new Option('— none —', ''));
          RARS.forEach(function (r) {
            var g = document.createElement('optgroup');
            g.label = r;
            GENERALS.forEach(function (x, idx) {
              if (x[1] !== r) return;
              var o = new Option(x[0], idx);
              o.disabled = picks.some(function (q, j) {
                return j !== i && q === idx;
              });
              o.selected = picks[i] === idx;
              g.appendChild(o);
            });
            s.appendChild(g);
          });
        });
      }
      function render() {
        res.innerHTML = '';
        var chosen = picks
          .filter(function (x) {
            return x !== null;
          })
          .map(function (x) {
            return GENERALS[x];
          });
        if (!chosen.length) {
          res.appendChild(
            el('div', 'mw-calc-hint', 'Pick up to three generals to see their combined bonuses.')
          );
          return;
        }
        var total = {};
        chosen.forEach(function (g) {
          Object.keys(g[2]).forEach(function (k) {
            total[k] = (total[k] || 0) + g[2][k];
          });
        });
        var t = el('table', 'mw-calc-table'),
          hr = el('tr');
        hr.appendChild(el('th', '', 'Bonus'));
        chosen.forEach(function (g) {
          hr.appendChild(el('th', '', g[0]));
        });
        hr.appendChild(el('th', 'is-total', 'Total'));
        t.appendChild(hr);
        Object.keys(STATS).forEach(function (k) {
          if (total[k] === undefined) return;
          var tr = el('tr');
          tr.appendChild(el('td', '', STATS[k][0]));
          chosen.forEach(function (g) {
            tr.appendChild(
              el('td', '', g[2][k] !== undefined ? signed(g[2][k], STATS[k][1]) : '—')
            );
          });
          tr.appendChild(el('td', 'is-total', signed(total[k], STATS[k][1])));
          t.appendChild(tr);
        });
        var wrap = el('div', 'mw-calc-scroll');
        wrap.appendChild(t);
        res.appendChild(wrap);
        var eff = [
          ['Troop Damage', ['troopDamage', 'allDamage']],
          ['Troop Health', ['troopHealth', 'allHealth']],
          ['Vehicle Damage', ['vehicleDamage', 'allDamage']],
          ['Vehicle Health', ['vehicleHealth', 'allHealth']],
          ['Vehicle Speed', ['vehicleSpeed', 'allSpeed']],
          ['Air Unit Damage', ['airDamage', 'allDamage']],
          ['Air Unit Health', ['airHealth', 'allHealth']],
          ['Air Unit Speed', ['airSpeed', 'allSpeed']]
        ];
        var rows = [];
        eff.forEach(function (r) {
          var v = 0,
            has = false;
          r[1].forEach(function (k) {
            if (total[k] !== undefined) {
              v += total[k];
              has = true;
            }
          });
          if (has) rows.push([r[0], signed(v, '%')]);
        });
        if (rows.length) {
          res.appendChild(
            el('div', 'mw-calc-sub', 'Effective by unit type (All-bonuses added in)')
          );
          res.appendChild(out(rows));
        }
      }
      slots.appendChild(
        btn(
          'Clear',
          function () {
            picks = [null, null, null];
            fill();
            render();
          },
          'mw-calc-go is-clear'
        )
      );
      p.appendChild(slots);
      var teamRow = el('div', 'mw-calc-row');
      teamRow.appendChild(
        btn(
          'Use my Team generals',
          function () {
            picks = settings.generals.map(function (g) {
              var name = GENERALS_PLANNER_NAME(g);
              for (var i = 0; i < GENERALS.length; i++) if (GENERALS[i][0] === name) return i;
              return null;
            });
            fill();
            render();
          },
          'mw-calc-go'
        )
      );
      teamRow.appendChild(
        btn(
          'Send to my Team',
          function () {
            picks.forEach(function (idx, slot) {
              var name = idx === null ? 'None' : GENERALS[idx][0],
                found = 0;
              ALL_PLANNER_GENERALS.forEach(function (x, i) {
                if (x[0] === name) found = i;
              });
              settings.generals[slot] = found;
            });
            changed();
            renderRight();
            say('Generals sent to the Team tab');
          },
          'mw-calc-go'
        )
      );
      p.appendChild(teamRow);
      p.appendChild(res);
      fill();
      render();
    }

    /* wiki loading */
    var cache = {};
    function api(page) {
      if (cache[page]) return cache[page];
      return (cache[page] = mwLuaOrParse(page));
    }
    function listPage(page) {
      // names of the buildings on a gallery page
      return api(page).then(function (doc) {
        var names = [];
        doc.querySelectorAll('.mw-gallery-card-name a').forEach(function (a) {
          var n = a.textContent.trim();
          if (n && names.indexOf(n) === -1) names.push(n);
        });
        return names;
      });
    }
    function txt(root, sel) {
      var n = root.querySelector(sel);
      return n ? n.textContent.trim() : '';
    }
    function building(name) {
      return api(name).then(function (doc) {
        var stats = {};
        doc.querySelectorAll('.mw-detail-stat').forEach(function (e) {
          var l = txt(e, '.mw-detail-stat-label');
          if (l) stats[l] = txt(e, '.mw-detail-stat-value');
        });
        var units = [];
        doc.querySelectorAll('.mw-spawned-unit-card').forEach(function (e) {
          var u = { name: txt(e, '.mw-card-title'), stats: {} };
          e.querySelectorAll('.mw-headline-stat').forEach(function (s) {
            var l = txt(s, '.mw-headline-label');
            if (l) u.stats[l] = txt(s, '.mw-headline-value');
          });
          e.querySelectorAll('.mw-stat').forEach(function (s) {
            var l = txt(s, '.mw-stat-label');
            if (l) u.stats[l] = txt(s, '.mw-stat-value');
          });
          units.push(u);
        });
        return { name: name, stats: stats, units: units };
      });
    }
    function find(stats, re) {
      for (var k in stats) {
        if (re.test(k)) return stats[k];
      }
      return null;
    }

    /* generic "pick buildings" list used by Factories and Army */
    function picker(p, pageName, onChange, loadingText) {
      var sel = el('select'),
        add = btn(
          'Add',
          function () {
            if (sel.value) {
              onAdd(sel.value);
            }
          },
          'mw-calc-go'
        );
      var row = el('div', 'mw-calc-row');
      var w = el('label', 'mw-calc-field mw-calc-grow');
      w.appendChild(el('span', '', 'Building'));
      w.appendChild(sel);
      row.appendChild(w);
      row.appendChild(add);
      p.appendChild(row);
      sel.appendChild(new Option(loadingText || 'Loading…', ''));
      var onAdd = function () {};
      listPage(pageName).then(
        function (names) {
          sel.innerHTML = '';
          sel.appendChild(new Option('— choose a building —', ''));
          names.forEach(function (n) {
            sel.appendChild(new Option(n, n));
          });
          if (!names.length)
            sel.firstChild.textContent = 'No buildings found on "' + pageName + '"';
        },
        function () {
          sel.innerHTML = '';
          sel.appendChild(new Option('Could not load "' + pageName + '"', ''));
        }
      );
      return {
        onAdd: function (f) {
          onAdd = f;
        }
      };
    }

    /* 3. factories */
    function buildFac(p) {
      var items = []; // { name, d, n }
      var boosts = { market: 0, extra: 0 };
      var boxes = el('div', 'mw-calc-boxes'),
        list = el('div', 'mw-calc-list'),
        res = el('div');
      var admin = false;
      boxes.appendChild(
        sumField('Market boost % (max 45)', function (v) {
          boosts.market = v;
          render();
        })
      );
      boxes.appendChild(
        sumField('Other boosts % (statues, generals… add them: 10+25)', function (v) {
          boosts.extra = v;
          render();
        })
      );
      boxes.appendChild(
        check('Admin Abuse is active (removes the market cap)', function (v) {
          admin = v;
          render();
        })
      );
      var pk = picker(p, PAGES.factories, null);
      var boardRow = el('div', 'mw-calc-row'),
        boardNote = el('div', 'mw-calc-hint');
      boardRow.appendChild(
        btn(
          'Load from my board',
          function () {
            var counts = {},
              best = 0;
            pieces.forEach(function (pc) {
              if (!isProducer(pc)) return;
              counts[pc.name] = (counts[pc.name] || 0) + 1;
              best = Math.max(best, badgesFor(pc).speed);
            });
            items = Object.keys(counts).map(function (name) {
              var it = { name: name, d: null, n: counts[name] };
              building(name).then(function (d) {
                it.d = d;
                render();
              });
              return it;
            });
            var extra = best + generalSum('speed') + (isOn('research', 'smart') ? 25 : 0);
            var inputs = boxes.querySelectorAll('input[type=text]');
            boosts.market = settings.market || 0;
            boosts.extra = extra;
            if (inputs[0]) inputs[0].value = boosts.market;
            if (inputs[1]) inputs[1].value = boosts.extra;
            boardNote.textContent = items.length
              ? 'Loaded ' +
                items.length +
                ' factory type(s). Other boosts = best statue + generals + Smart Factories.'
              : 'No factories on your board yet.';
            render();
          },
          'mw-calc-go'
        )
      );
      p.appendChild(boardRow);
      p.appendChild(boardNote);
      p.appendChild(boxes);
      p.appendChild(list);
      p.appendChild(res);
      p.appendChild(
        btn(
          'Clear all',
          function () {
            items = [];
            render();
          },
          'mw-calc-go is-clear'
        )
      );
      pk.onAdd(function (name) {
        var ex = items.filter(function (i) {
          return i.name === name;
        })[0];
        if (ex) {
          ex.n++;
          render();
          return;
        }
        var it = { name: name, d: null, n: 1 };
        items.push(it);
        render();
        building(name).then(function (d) {
          it.d = d;
          render();
        });
      });
      function perSec(d) {
        var prod = find(d.stats, /production|income|output/i);
        if (!prod) return null;
        var m = /\(\s*([\d,.]+)\s*\/\s*s\s*\)/i.exec(prod);
        if (m) return parseFloat(m[1].replace(/,/g, ''));
        m = /([\d,.]+)\s*\/\s*([\d,.]+\s*[smhd]?)/i.exec(prod);
        if (m) {
          var t = seconds(/[smhd]/i.test(m[2]) ? m[2] : m[2] + 's');
          if (t) return parseFloat(m[1].replace(/,/g, '')) / t;
        }
        var a = num(prod),
          cyc = find(d.stats, /grow time|cycle|production time/i),
          t2 = cyc ? seconds(cyc) : null;
        return a !== null && t2 ? a / t2 : null;
      }
      function render() {
        list.innerHTML = '';
        res.innerHTML = '';
        if (!items.length) {
          res.appendChild(
            el(
              'div',
              'mw-calc-hint',
              'Add factories to see their output per second, minute and hour.'
            )
          );
          return;
        }
        var mk = admin ? boosts.market : Math.min(boosts.market, 45),
          mult = 1 + (mk + boosts.extra) / 100,
          ps = 0,
          cost = 0,
          civ = 0,
          miss = [];
        items.forEach(function (it, idx) {
          var r = el('div', 'mw-calc-item');
          r.appendChild(el('a', 'mw-calc-item-name', it.name)).href = mw.util.getUrl(it.name);
          if (!it.d) {
            r.appendChild(el('span', 'mw-calc-item-note', 'loading…'));
          } else {
            var s = perSec(it.d);
            if (s === null) {
              miss.push(it.name);
              r.appendChild(el('span', 'mw-calc-item-note', 'no production info found'));
            } else r.appendChild(el('span', 'mw-calc-item-note', fmt(s * mult, 3) + '/s each'));
            if (s !== null) ps += s * mult * it.n;
            var c = num(find(it.d.stats, /^cost/i) || '');
            if (c !== null) cost += c * it.n;
            var cv = num(find(it.d.stats, /civilian/i) || '');
            if (cv !== null) civ += cv * it.n;
          }
          r.appendChild(
            btn(
              '−',
              function () {
                if (--it.n <= 0) items.splice(idx, 1);
                render();
              },
              'mw-calc-mini'
            )
          );
          r.appendChild(el('span', 'mw-calc-count', String(it.n)));
          r.appendChild(
            btn(
              '+',
              function () {
                it.n++;
                render();
              },
              'mw-calc-mini'
            )
          );
          r.appendChild(
            btn(
              '✕',
              function () {
                items.splice(idx, 1);
                render();
              },
              'mw-calc-mini is-danger'
            )
          );
          list.appendChild(r);
        });
        var rows = [
          ['Per second', fmt(ps, 3)],
          ['Per minute', fmt(ps * 60)],
          ['Per hour', fmt(ps * 3600)],
          ['Per day', fmt(ps * 86400)],
          ['Total cost', '$' + fmt(cost, 0)],
          ['Civilian slots', fmt(civ, 0)]
        ];
        if (ps > 0 && cost > 0)
          rows.push(['Payback (if output is cash)', fmt(cost / ps / 60, 1) + ' min']);
        res.appendChild(out(rows));
        if (miss.length)
          res.appendChild(
            el(
              'div',
              'mw-calc-hint',
              'No production stat found for: ' +
                miss.join(', ') +
                '. They are left out of the totals.'
            )
          );
      }
      render();
    }

    /* 4. army */
    function buildArmy(p) {
      var items = []; // { name, d, units:[{u, qty}] }
      var boost = { dmg: 0, hp: 0 };
      var boxes = el('div', 'mw-calc-boxes'),
        list = el('div', 'mw-calc-list'),
        res = el('div');
      boxes.appendChild(
        sumField('Damage boosts % (general + statue + research: 20+10+5)', function (v) {
          boost.dmg = v;
          render();
        })
      );
      boxes.appendChild(
        sumField('Health boosts % (add them: 20+10+5)', function (v) {
          boost.hp = v;
          render();
        })
      );
      var pk = picker(p, PAGES.military, null);
      var boardRow = el('div', 'mw-calc-row'),
        boardNote = el('div', 'mw-calc-hint');
      boardRow.appendChild(
        btn(
          'Load from my board',
          function () {
            var counts = {},
              dmg = 0,
              hp = 0;
            pieces.forEach(function (pc) {
              if (!isMilitary(pc)) return;
              counts[pc.name] = (counts[pc.name] || 0) + 1;
              var b = badgesFor(pc);
              dmg = Math.max(dmg, b.dmg);
              hp = Math.max(hp, b.veh, b.air, b.inf);
            });
            items = Object.keys(counts).map(function (name) {
              var it = { name: name, d: null, units: [], n: counts[name] };
              building(name).then(function (d) {
                it.d = d;
                it.units = d.units.map(function (u) {
                  return { u: u, qty: it.n };
                });
                render();
              });
              return it;
            });
            boost.dmg = dmg;
            boost.hp = hp;
            var inputs = boxes.querySelectorAll('input[type=text]');
            if (inputs[0]) inputs[0].value = dmg;
            if (inputs[1]) inputs[1].value = hp;
            boardNote.textContent = items.length
              ? 'Loaded ' +
                items.length +
                ' military building type(s). Boosts use the strongest statue covering them.'
              : 'No military buildings on your board yet.';
            render();
          },
          'mw-calc-go'
        )
      );
      p.appendChild(boardRow);
      p.appendChild(boardNote);
      p.appendChild(boxes);
      p.appendChild(list);
      p.appendChild(res);
      p.appendChild(
        btn(
          'Clear all',
          function () {
            items = [];
            render();
          },
          'mw-calc-go is-clear'
        )
      );
      pk.onAdd(function (name) {
        if (
          items.filter(function (i) {
            return i.name === name;
          }).length
        )
          return;
        var it = { name: name, d: null, units: [], n: 1 };
        items.push(it);
        render();
        building(name).then(function (d) {
          it.d = d;
          it.units = d.units.map(function (u) {
            return { u: u, qty: 1 };
          });
          render();
        });
      });
      function render() {
        list.innerHTML = '';
        res.innerHTML = '';
        if (!items.length) {
          res.appendChild(
            el(
              'div',
              'mw-calc-hint',
              'Add military buildings, then set how many of each unit you will have.'
            )
          );
          return;
        }
        var HP = 0,
          DPS = 0,
          count = 0;
        items.forEach(function (it, idx) {
          var box = el('div', 'mw-calc-group'),
            head = el('div', 'mw-calc-item');
          head.appendChild(el('a', 'mw-calc-item-name', it.name)).href = mw.util.getUrl(it.name);
          if (!it.d) head.appendChild(el('span', 'mw-calc-item-note', 'loading…'));
          else {
            var st = num(find(it.d.stats, /^strength/i) || ''),
              ups = find(it.d.stats, /units per spawn/i),
              spt = find(it.d.stats, /spawn time/i);
            head.appendChild(
              el(
                'span',
                'mw-calc-item-note',
                (st !== null ? 'Strength ' + fmt(st, 0) + ' · ' : '') +
                  (ups ? ups + ' units' : '') +
                  (spt ? ' / ' + spt : '')
              )
            );
          }
          head.appendChild(
            btn(
              '−',
              function () {
                if (--it.n <= 0) items.splice(idx, 1);
                render();
              },
              'mw-calc-mini'
            )
          );
          head.appendChild(el('span', 'mw-calc-count', '×' + it.n));
          head.appendChild(
            btn(
              '+',
              function () {
                it.n++;
                render();
              },
              'mw-calc-mini'
            )
          );
          head.appendChild(
            btn(
              '✕',
              function () {
                items.splice(idx, 1);
                render();
              },
              'mw-calc-mini is-danger'
            )
          );
          box.appendChild(head);
          if (it.d && !it.units.length)
            box.appendChild(el('div', 'mw-calc-hint', 'This page has no spawned-unit cards.'));
          it.units.forEach(function (x) {
            var s = x.u.stats,
              hp = num(find(s, /health|hp/i) || ''),
              dmg = num(find(s, /^damage|dmg/i) || ''),
              cd = num(find(s, /cooldown|reload/i) || '');
            var r = el('div', 'mw-calc-item mw-calc-unit');
            r.appendChild(el('span', 'mw-calc-item-name', x.u.name));
            var dps = dmg !== null && cd ? (dmg * (1 + boost.dmg / 100)) / cd : null,
              h = hp !== null ? hp * (1 + boost.hp / 100) : null;
            r.appendChild(
              el(
                'span',
                'mw-calc-item-note',
                (h !== null ? fmt(h, 0) + ' HP' : 'no HP') +
                  ' · ' +
                  (dps !== null ? fmt(dps, 1) + ' DPS' : 'no DPS')
              )
            );
            var q = el('input', 'mw-calc-qty');
            q.type = 'number';
            q.min = 0;
            q.value = x.qty;
            q.addEventListener('input', function () {
              x.qty = Math.max(0, parseInt(q.value, 10) || 0);
              update();
            });
            r.appendChild(q);
            box.appendChild(r);
            x._h = h;
            x._d = dps;
          });
          list.appendChild(box);
        });
        var summary = el('div');
        res.appendChild(summary);
        function update() {
          HP = 0;
          DPS = 0;
          count = 0;
          var STR = 0;
          items.forEach(function (it) {
            if (it.d) {
              var sv = num(find(it.d.stats, /^strength/i) || '');
              if (sv !== null) STR += sv * it.n;
            }
            it.units.forEach(function (x) {
              count += x.qty;
              if (x._h) HP += x._h * x.qty;
              if (x._d) DPS += x._d * x.qty;
            });
          });
          summary.innerHTML = '';
          summary.appendChild(
            out([
              ['Game Strength (buildings)', fmt(STR, 0)],
              ['Units', fmt(count, 0)],
              ['Total HP', fmt(HP, 0)],
              ['Total DPS', fmt(DPS, 1)],
              ['Power score (HP × DPS)', fmt(HP * DPS, 0)],
              ['Time to deal 100,000 dmg', DPS ? fmt(100000 / DPS, 1) + ' s' : '—']
            ])
          );
          summary.appendChild(
            el(
              'div',
              'mw-calc-hint',
              "Game Strength is the sum of each building's Strength stat × how many you have. Power score is " +
                'a separate comparison number (HP × DPS).'
            )
          );
        }
        update();
      }
      render();
    }

    container.appendChild(shell);
    show('gen');
  }

  /* start */
  var fromLink = null,
    saved = store(KEY);
  try {
    var hm = /#plan=([^&]+)/.exec(location.hash);
    if (hm) fromLink = JSON.parse(decodeURIComponent(hm[1]));
  } catch (e) {}
  function applyData(d) {
    pieces = d.pieces || [];
    nextId = 1;
    settings = merge(d.settings);
    pieces.forEach(function (p) {
      nextId = Math.max(nextId, p.id + 1);
    });
  }
  var hasSaved = !!((fromLink || saved) && (fromLink || saved).pieces);
  if (hasSaved) applyData(fromLink || saved);

  /* a page can show a ready-made layout: data-layout="Name@x,y; ..." or data-layout-page="Page name".
     Your own changes are saved separately for each layout, and Reset brings the original back. */
  function usePreset(d) {
    preset = d;
    if (!hasSaved) applyData(JSON.parse(JSON.stringify(d)));
    pieces.forEach(function (p) {
      fetchInfo(p.name);
    });
    drawThumb();
    refresh();
  }
  function loadLayout() {
    if (layoutInline) {
      usePreset({ pieces: parseCompact(layoutInline) });
      return;
    }
    $.get(
      mw.util.wikiScript('index'),
      { title: layoutPage, action: 'raw', ctype: 'text/plain' },
      null,
      'text'
    ).then(
      function (text) {
        usePreset(layoutFromText(text));
      },
      function () {
        say('Could not load the layout page');
      }
    );
  }

  /* Black Market items come straight from Module:BlackMarket (through Module:ToolData) */
  /* sizes typed in Module:Planner (sizes) win over the 4x4 default */
  function applySizes() {
    var sz = mwToolPick.part('sizes');
    if (!sz) return;
    Object.keys(sz).forEach(function (name) {
      var m = /(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/i.exec(sz[name]);
      if (!m || !defs[name]) return;
      defs[name].size = [parseFloat(m[1]), parseFloat(m[2])];
      defs[name].fixedSize = true;
    });
  }
  function addBlackMarket() {
    var cat = mwToolPick.part('catalog') || [];
    var bm = mwToolPick.part('blackmarket') || [];
    function ensure(name, image) {
      var d = defs[name];
      if (!d) {
        d = defs[name] = { name: name, src: image ? mw.util.getUrl('Special:FilePath/' + image) : '' };
      }
      if (!d.src && image) d.src = mw.util.getUrl('Special:FilePath/' + image);
      return d;
    }
    /* everything in the building modules, with its group, rarity, event and Black Market tier */
    cat.forEach(function (c) {
      var d = ensure(c.name, c.image);
      d.group = c.group;
      if (!d.page) d.page = c.group;
      d.rarity = (c.rarity && rarityWord(c.rarity)) || d.rarity;
      d.event = c.event || d.event;
      if (craftByName[c.name]) d.craft = craftByName[c.name];
      if (c.crafted && d.craft) d.rarity = 'Crafted Lv ' + d.craft.level;
      if (c.bm) {
        d.bm = true;
        d.tier = c.tier;
        d.tierIdx = c.tierIdx;
      }
      loadImg(c.name, d.src);
    });
    /* Black Market list, in case an item is not in the catalog */
    bm.forEach(function (b) {
      var d = ensure(b.name, b.image);
      d.bm = true;
      d.tier = d.tier || b.rarity;
      if (!d.page) d.page = 'Black Market';
      if (!d.rarity && b.rarity) d.rarity = rarityWord(b.rarity) || b.rarity;
      loadImg(b.name, d.src);
    });
    /* gem producers from the modules, so gem gain does not depend on reading a page */
    var gp = mwToolPick.part('gems') || [];
    gp.forEach(function (g) {
      gemDefs[g.name] = g;
    });
    schedulePalette();
  }

  /* learn every building picture first, then read the stats of the buildings already on the board */
  var pending = PAGES.length;
  PAGES.forEach(function (page) {
    api(page)
      .then(
        function (doc) {
          collectCards(doc, page);
        },
        function () {}
      )
      .always(function () {
        if (--pending) return;
        addBlackMarket();
        applySizes();
        if (layoutPage || layoutInline) loadLayout();
        else
          pieces.forEach(function (p) {
            fetchInfo(p.name);
          });
        renderPalette();
        draw();
      });
  });
  renderRight();
  renderPalette();
  var lastTab = store('mwPlanner2Tab');
  showTab(lastTab && lastTab !== 'calc' && panes[lastTab] ? lastTab : 'stats');
  if (fromLink && !layoutPage && !layoutInline) openPlanner();
}
/* copy buttons v2 */
$(function () {
  $('.mw-code').each(function () {
    var $code = $(this),
      text = $code.text().trim();
    if ($code.parent().hasClass('mw-code-row')) return;
    var $btn = $('<span class="mw-copy-btn" role="button" tabindex="0">Copy</span>');
    function done(ok) {
      $btn.text(ok ? 'Copied!' : 'Press Ctrl+C').addClass('is-done');
      setTimeout(function () {
        $btn.text('Copy').removeClass('is-done');
      }, 1500);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(ta);
      done(ok);
    }
    function copy() {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          done(true);
        }, fallback);
      } else {
        fallback();
      }
    }
    $btn.on('click', copy).on('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        copy();
      }
    });
    $code.wrap('<span class="mw-code-row"></span>').after($btn);
  });
});

/* ===== Theme decorations: adds small decoration spans to the hero, sections and data cards ===== */
/* The spans are hidden by default. Common.css only shows them on the Classic Reimagined and Radioactive themes. */
(function () {
  'use strict';

  // selector -> which little pieces to add (t = tape/hazard strip, b1-b3 = bubbles/dots, scan = hero light sweep, tre = badge/star)
  var TARGETS = [
    { selector: '.mw-welcome', pieces: ['t', 'b1', 'b2', 'b3', 'scan', 'tre'] },
    { selector: '.mw-home-section', pieces: ['t', 'b1', 'b2', 'b3'] },
    { selector: '.mw-detail-hero', pieces: ['t', 'b1', 'b2', 'b3', 'tre'] },
    { selector: '.mw-detail-stat', pieces: ['t'] },
    { selector: '.mw-info-box', pieces: ['t', 'b1'] },
    { selector: '.mw-home-card', pieces: ['t'] }
  ];

  function addDecor() {
    TARGETS.forEach(function (target) {
      var nodes = document.querySelectorAll(target.selector);
      var i;
      for (i = 0; i < nodes.length; i++) {
        var host = nodes[i];
        // skip cards that already have one
        if (host.querySelector(':scope > .mw-deco')) {
          continue;
        }
        var deco = document.createElement('span');
        deco.className = 'mw-deco';
        deco.setAttribute('aria-hidden', 'true');
        target.pieces.forEach(function (name) {
          var piece = document.createElement('i');
          piece.className = name;
          deco.appendChild(piece);
        });
        host.appendChild(deco);
      }
    });
  }

  function start() {
    addDecor();
    // pages load some content later, so try again a couple of times
    setTimeout(addDecor, 1500);
    setTimeout(addDecor, 4000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ===== Trade Value Checker =====
   Put <div id="mw-trade"></div> on the Trading page. Values come from the community Mini War Value List (not RAP).
   To update values: edit the ITEMS list and LAST_UPDATED below. */
(function () {
  'use strict';

  var LAST_UPDATED = 'November 13, 2026';
  var USING_DATA = false;

  // c = category, n = name, v = value, p = value last week (for the trend arrow)
  // plus = "at least this much", est = estimated from the trend tab, note = small hint
  // Fallback list, only used if the wiki data feed (Module:Json) cannot be loaded.
  var ITEMS = [
    { c: 'Halloween', n: 'Pumpkin Boss Facility', v: 180000000, p: 175000000 },
    { c: 'Halloween', n: 'Anomaly Builder Workshop', v: 30000000, p: 26500000 },
    { c: 'Halloween', n: 'Halloween Spider Base', v: 5000000, p: 4000000 },
    { c: 'Halloween', n: 'Gold Pumpkin Statue', v: 30000000, p: 28000000 },
    { c: 'Halloween', n: 'Silver Pumpkin Statue', v: 350000, p: 300000 },
    { c: 'Halloween', n: 'Anomaly Titan Carrier Hanger', v: 135000000, p: 115000000 },
    { c: 'Halloween', n: 'Anomaly Reinforcements Hub', v: 18000000, p: 12750000 },
    { c: 'Halloween', n: 'Anomaly Mech Titan Factory', v: 1200000, p: 850000 },
    { c: 'Halloween', n: 'Anomaly Orbital Cannon', v: 300000, p: 100000 },
    {
      c: 'Halloween',
      n: 'Anomaly Skyscraper',
      v: 120000,
      p: 80000,
      note: '12/12 stars is worth about 5,000,000+'
    },
    { c: 'Halloween', n: 'Anomaly Helipad', v: 200000, p: 100000 },
    { c: 'Halloween', n: 'Golden Halloween Statue', v: 250000000, p: 250000000, plus: true },
    { c: 'Halloween', n: 'Silver Halloween Statue', v: 65000000, p: 60000000, plus: true },
    { c: 'Halloween', n: 'Halloween Statue', v: 250000, p: 250000 },
    { c: 'Military', n: 'Drone Carrier', v: 320000000, p: 195000000 },
    { c: 'Military', n: 'Plane Carrier', v: 67500000, p: 67500000 },
    {
      c: 'Military',
      n: 'Titan Replicator',
      v: 170000000,
      p: 150000000,
      plus: true,
      note: 'Very few on the market'
    },
    { c: 'Military', n: 'Void Colossus', v: 40000000, p: 35000000, plus: true },
    { c: 'Military', n: 'Tank Carrier', v: 38000000, p: 35000000 },
    { c: 'Military', n: 'Anomaly CC', v: 100000000, p: 55000000, note: 'Barely any sales' },
    { c: 'Military', n: 'Military Cloner v1', v: 25000000, p: 10000000 },
    { c: 'Military', n: 'Military Cloner v2', v: 60000000, p: 25000000 },
    { c: 'Military', n: 'Titan Assembly', v: 10000000, p: 9250000 },
    { c: 'Rockets', n: 'Armaggedon Mortar', v: 12000000, p: 9500000 },
    { c: 'Rockets', n: 'Nuke Cannon', v: 8500000, p: 7000000 },
    { c: 'Rockets', n: 'Siege Artillery', v: 625000, p: 550000 },
    { c: 'Rockets', n: 'Orbital Strike', v: 600000, p: 500000 },
    { c: 'Rockets', n: 'Planet Destroyer', v: 300000, p: 300000 },
    { c: 'Rockets', n: 'Nuclear Warhead', v: 15000000, p: 6750000 },
    {
      c: 'Production',
      n: 'Anomaly Research Centre',
      v: 40000000,
      p: 27000000,
      note: 'Halloween list says 38M, Production list says 40M'
    },
    { c: 'Production', n: 'Anomaly Lab', v: 60000000, p: 50000000, note: 'Very few on the market' },
    { c: 'Production', n: 'Silver Beast', v: 300000, p: 225000 },
    { c: 'Production', n: 'Gold Beast', v: 1500000, p: 1250000 },
    { c: 'Production', n: 'UFO Research Lab', v: 650000, p: 500000 },
    { c: 'Production', n: 'Drone Research Station', v: 1100000, p: 900000 },
    { c: 'Production', n: 'Mega Drill', v: 250000 },
    { c: 'Generals', n: 'Mech General', v: 3000000, p: 2250000 },
    {
      c: 'Generals',
      n: 'Null General',
      v: 150000000,
      p: 65000000,
      note: 'No set price, rising by the hour'
    },
    {
      c: 'Generals',
      n: 'Alien General',
      v: 20000000,
      p: 3500000,
      est: true,
      note: 'No recent sale, using the latest trend value'
    },
    { c: 'Generals', n: 'Necromancer General', v: 225000, p: 120000 },
    { c: 'Generals', n: 'Corrupted General', v: 35000000, p: 11500000 },
    { c: 'Aliens', n: 'Alien Hive', v: 20000000, p: 11250000 },
    { c: 'Aliens', n: 'Alien Starport', v: 45000, p: 45000 },
    { c: 'Aliens', n: 'Alien CC', v: 5000000, p: 4000000 },
    { c: 'Aliens', n: 'Alien Construction Yard', v: 7500000, p: 6000000 },
    {
      c: 'Aliens',
      n: 'Alien Skyscraper',
      v: 3500000,
      p: 3000000,
      est: true,
      note: 'No recent sales, using the latest trend value'
    },
    { c: 'Builders', n: 'Colossus Workshop', v: 18000000, p: 16000000 },
    { c: 'Builders', n: 'Titan Workshop', v: 7000000, p: 5000000 },
    { c: 'Builders', n: 'Builders Hub', v: 2250000, p: 1250000 },
    { c: 'Builders', n: 'Upgraded Workshop', v: 12000, p: 7500 },
    { c: 'Statues', n: 'Minigun Statue', v: 35000000, p: 50000000 },
    { c: 'Statues', n: 'Mech Statue', v: 5000, p: 5000 },
    { c: 'Statues', n: 'Spider Mech Statue', v: 30000, p: 30000 },
    { c: 'Battle Pass', n: 'Aircraft CC', v: 35000 },
    { c: 'Battle Pass', n: 'Drone Communication Centre', v: 275000 },
    { c: 'Battle Pass', n: 'Drone Control Centre', v: 300000 },
    { c: 'Battle Pass', n: 'Teleport Centre', v: 6000000 },
    { c: 'Tokens', n: 'General +1 Token', v: 13000000, note: 'Approximate' },
    { c: 'Tokens', n: 'War Pass Token', v: 12000000, note: 'Approximate' },
    { c: 'Tokens', n: 'Crates Token', v: 4500000, note: 'Approximate' },
    { c: 'Tokens', n: '2x Money Token', v: 2500000, note: 'Approximate' },
    { c: 'Tokens', n: '2x Building Speed Token', v: 1500000, note: 'Approximate' },
    { c: 'Tokens', n: '2x Research Speed Token', v: 1500000, note: 'Approximate' },
    { c: 'Tokens', n: '2x Civilians Token', v: 700000, note: 'Approximate' },
    { c: 'Tokens', n: 'Auto Collect Token', v: 475000, note: 'Approximate' },
    { c: 'Tokens', n: 'Instant Build Token', v: 250000, note: 'Approximate' },
    { c: 'Tokens', n: 'Instant Craft Token', v: 250000, note: 'Approximate' }
  ];

  var CATEGORIES = [
    'Halloween',
    'Military',
    'Rockets',
    'Production',
    'Generals',
    'Aliens',
    'Builders',
    'Statues',
    'Battle Pass',
    'Tokens'
  ];

  // Turn the Module:Json feed into the list the checker uses.
  function applyData(d) {
    var list = [];
    var cats = [];
    var order = [
      'Halloween',
      'Apocalypse',
      'Generals',
      'Limited Buildings',
      'Special Items',
      'Decorations',
      'Tokens'
    ];
    (d.items || []).forEach(function (x) {
      if (!x.rap || x.rap <= 0) {
        return;
      }
      var c = x.cat || x.group || 'Other';
      list.push({
        c: c,
        n: x.name,
        v: x.rap,
        p: x.prev || 0,
        plus: !!x.plus,
        est: !!x.est,
        note: x.note || ''
      });
      if (cats.indexOf(c) === -1) {
        cats.push(c);
      }
    });
    if (list.length < 5) {
      return;
    }
    cats.sort(function (a, b) {
      var ia = order.indexOf(a),
        ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    ITEMS = list;
    CATEGORIES = cats;
    if (d.updated) {
      LAST_UPDATED = d.updated;
    }
    USING_DATA = true;
  }

  // ---------- helpers ----------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = text;
    }
    return node;
  }

  function short(n) {
    if (n >= 1e9) {
      return trim(n / 1e9) + 'B';
    }
    if (n >= 1e6) {
      return trim(n / 1e6) + 'M';
    }
    if (n >= 1e3) {
      return trim(n / 1e3) + 'K';
    }
    return String(Math.round(n));
  }

  function trim(x) {
    return String(Math.round(x * 100) / 100);
  }

  function full(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // Understands 250000, 250k, 1.5m, 2b
  function parseValue(text) {
    var m = /^\s*([\d.,]+)\s*([kmb]?)\s*$/i.exec(String(text));
    if (!m) {
      return 0;
    }
    var num = parseFloat(m[1].replace(/,/g, ''));
    var unit = m[2].toLowerCase();
    if (unit === 'k') {
      num *= 1e3;
    }
    if (unit === 'm') {
      num *= 1e6;
    }
    if (unit === 'b') {
      num *= 1e9;
    }
    return isNaN(num) ? 0 : num;
  }

  // Bigger trades get a smaller allowed difference: 15% around 1M, 12% around 10M, 9% around 100M, 6% around 1B (never below 3%)
  function tolerance(total) {
    var big = Math.max(total, 1e6);
    return Math.max(15 - 3 * (Math.log(big / 1e6) / Math.LN10), 3);
  }

  function trendOf(item) {
    if (!item.p) {
      return null;
    }
    var change = ((item.v - item.p) / item.p) * 100;
    return Math.round(change);
  }

  // ---------- one checker ----------
  function mount(root) {
    if (root.getAttribute('data-mounted')) {
      return;
    }
    root.setAttribute('data-mounted', '1');
    root.textContent = '';
    root.className = 'mwtc';

    var sides = { give: [], get: [] };
    var parts = {};

    // header
    var head = el('div', 'mwtc-head');
    var titleBox = el('div', 'mwtc-head-main');
    titleBox.appendChild(el('div', 'mwtc-title', 'Trade Value Checker'));
    titleBox.appendChild(
      el('div', 'mwtc-sub', 'Add what you give and what you get to see if the trade is fair.')
    );
    head.appendChild(titleBox);
    head.appendChild(el('div', 'mwtc-updated', 'Last updated: ' + LAST_UPDATED));
    var toggle = el('button', 'mwtc-toggle', 'Hide');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'true');
    head.appendChild(toggle);
    root.appendChild(head);

    // everything below the header lives in one body so it can be collapsed
    var body = el('div', 'mwtc-body');
    root.appendChild(body);
    toggle.addEventListener('click', function () {
      var closed = root.classList.toggle('is-collapsed');
      toggle.textContent = closed ? 'Show' : 'Hide';
      toggle.setAttribute('aria-expanded', closed ? 'false' : 'true');
    });

    body.appendChild(
      el(
        'div',
        'mwtc-intro',
        'Add the items you give and the items you get to see if a trade is fair. Prices come from the ' +
          'community value list (not RAP) and are updated by the wiki team.'
      )
    );

    // two sides
    var grid = el('div', 'mwtc-grid');
    grid.appendChild(buildSide('give', 'You give'));
    grid.appendChild(buildSide('get', 'You get'));
    body.appendChild(grid);

    // result
    var result = el('div', 'mwtc-result');
    body.appendChild(result);

    // buttons
    var actions = el('div', 'mwtc-actions');
    var status = el('div', 'mwtc-status');
    var clear = el('button', 'mwtc-btn mwtc-btn-ghost', 'Clear all');
    clear.type = 'button';
    clear.addEventListener('click', function () {
      sides.give = [];
      sides.get = [];
      renderAll();
    });
    actions.appendChild(clear);
    body.appendChild(actions);
    body.appendChild(status);

    body.appendChild(
      el(
        'div',
        'mwtc-foot',
        'Values are community prices from the Mini War Value List, not RAP. Items marked "+" are worth ' +
          'at least that much, and "est" values are estimates. Always double check before trading.'
      )
    );

    renderAll();

    // ----- side panel -----
    function buildSide(key, label) {
      var box = el('div', 'mwtc-side');
      var top = el('div', 'mwtc-side-top');
      top.appendChild(el('div', 'mwtc-side-title', label));
      var total = el('div', 'mwtc-side-total', '0');
      top.appendChild(total);
      box.appendChild(top);

      var searchWrap = el('div', 'mwtc-search');
      var input = el('input', 'mwtc-input');
      input.type = 'search';
      input.placeholder = 'Search items to add...';
      input.setAttribute('autocomplete', 'off');
      var list = el('div', 'mwtc-drop');
      list.hidden = true;
      searchWrap.appendChild(input);
      searchWrap.appendChild(list);
      box.appendChild(searchWrap);

      var rows = el('div', 'mwtc-rows');
      box.appendChild(rows);

      // custom item
      var custom = el('div', 'mwtc-custom');
      var cName = el('input', 'mwtc-input mwtc-custom-name');
      cName.placeholder = 'Other item (name)';
      var cVal = el('input', 'mwtc-input mwtc-custom-val');
      cVal.placeholder = 'Value, e.g. 2.5m';
      var cAdd = el('button', 'mwtc-btn mwtc-btn-small', 'Add');
      cAdd.type = 'button';
      cAdd.addEventListener('click', function () {
        var value = parseValue(cVal.value);
        if (!value) {
          return;
        }
        sides[key].push({ custom: true, n: cName.value || 'Other item', v: value, qty: 1 });
        cName.value = '';
        cVal.value = '';
        renderAll();
      });
      custom.appendChild(cName);
      custom.appendChild(cVal);
      custom.appendChild(cAdd);
      box.appendChild(custom);

      parts[key] = { rows: rows, total: total };

      function showResults() {
        var q = input.value.toLowerCase().replace(/^\s+|\s+$/g, '');
        list.innerHTML = '';
        var shown = 0;
        var lastCat = '';
        var c;
        var i;
        for (c = 0; c < CATEGORIES.length; c++) {
          for (i = 0; i < ITEMS.length; i++) {
            var item = ITEMS[i];
            if (item.c !== CATEGORIES[c]) {
              continue;
            }
            if (
              q &&
              item.n.toLowerCase().indexOf(q) === -1 &&
              item.c.toLowerCase().indexOf(q) === -1
            ) {
              continue;
            }
            if (item.c !== lastCat) {
              list.appendChild(el('div', 'mwtc-drop-cat', item.c));
              lastCat = item.c;
            }
            list.appendChild(buildOption(item));
            shown++;
          }
        }
        if (!shown) {
          list.appendChild(el('div', 'mwtc-drop-empty', 'No items found'));
        }
        list.hidden = false;
      }

      function buildOption(item) {
        var b = el('button', 'mwtc-opt');
        b.type = 'button';
        b.appendChild(el('span', 'mwtc-opt-name', item.n));
        b.appendChild(el('span', 'mwtc-opt-val', (item.plus ? '+' : '') + short(item.v)));
        b.addEventListener('mousedown', function (event) {
          event.preventDefault();
        });
        b.addEventListener('click', function () {
          addItem(key, item);
          input.value = '';
          list.hidden = true;
        });
        return b;
      }

      input.addEventListener('focus', showResults);
      input.addEventListener('input', showResults);
      input.addEventListener('blur', function () {
        list.hidden = true;
      });
      return box;
    }

    function addItem(key, item) {
      var i;
      for (i = 0; i < sides[key].length; i++) {
        if (sides[key][i].item === item) {
          sides[key][i].qty += 1;
          renderAll();
          return;
        }
      }
      sides[key].push({ item: item, n: item.n, v: item.v, qty: 1 });
      renderAll();
    }

    // ----- drawing -----
    function renderSide(key) {
      var rows = parts[key].rows;
      rows.innerHTML = '';
      var list = sides[key];
      var total = 0;
      if (!list.length) {
        rows.appendChild(el('div', 'mwtc-empty', 'Nothing added yet'));
      }
      list.forEach(function (entry, index) {
        total += entry.v * entry.qty;
        rows.appendChild(buildRow(key, entry, index));
      });
      parts[key].total.textContent = short(total);
      return total;
    }

    function buildRow(key, entry, index) {
      var row = el('div', 'mwtc-row');
      var info = el('div', 'mwtc-row-info');
      var name = el('div', 'mwtc-row-name', entry.n);
      info.appendChild(name);
      var meta = el('div', 'mwtc-row-meta');
      var item = entry.item;
      meta.appendChild(el('span', 'mwtc-chip', item ? item.c : 'Custom'));
      meta.appendChild(
        el(
          'span',
          '',
          (item && item.plus ? '+' : '') +
            short(entry.v) +
            ' each' +
            (item && item.est ? ' (est)' : '')
        )
      );
      var trend = item ? trendOf(item) : null;
      if (trend !== null && trend !== 0) {
        var up = trend > 0;
        meta.appendChild(
          el(
            'span',
            'mwtc-trend ' + (up ? 'is-up' : 'is-down'),
            (up ? '▲ ' : '▼ ') + Math.abs(trend) + '%'
          )
        );
      }
      info.appendChild(meta);
      if (item && item.note) {
        info.appendChild(el('div', 'mwtc-row-note', item.note));
      }
      row.appendChild(info);

      var qty = el('div', 'mwtc-qty');
      var minus = el('button', 'mwtc-q', '-');
      minus.type = 'button';
      var number = el('input', 'mwtc-q-input');
      number.type = 'number';
      number.min = '1';
      number.value = String(entry.qty);
      var plus = el('button', 'mwtc-q', '+');
      plus.type = 'button';
      minus.addEventListener('click', function () {
        entry.qty = Math.max(1, entry.qty - 1);
        renderAll();
      });
      plus.addEventListener('click', function () {
        entry.qty += 1;
        renderAll();
      });
      number.addEventListener('change', function () {
        var q = parseInt(number.value, 10);
        entry.qty = q > 0 ? q : 1;
        renderAll();
      });
      qty.appendChild(minus);
      qty.appendChild(number);
      qty.appendChild(plus);
      row.appendChild(qty);

      row.appendChild(el('div', 'mwtc-row-total', short(entry.v * entry.qty)));

      var remove = el('button', 'mwtc-x', '×');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + entry.n);
      remove.addEventListener('click', function () {
        sides[key].splice(index, 1);
        renderAll();
      });
      row.appendChild(remove);
      return row;
    }

    function renderAll() {
      var give = renderSide('give');
      var get = renderSide('get');
      renderResult(give, get);
    }

    function renderResult(give, get) {
      result.innerHTML = '';
      result.className = 'mwtc-result';
      var big = Math.max(give, get);
      if (!give || !get) {
        result.classList.add('is-idle');
        result.appendChild(el('div', 'mwtc-verdict', 'Add items to both sides'));
        result.appendChild(
          el('div', 'mwtc-verdict-sub', 'Search for an item above, or add your own value.')
        );
        return;
      }
      var diff = Math.abs(give - get);
      var percent = (diff / big) * 100;
      var tol = tolerance(big);
      var state = 'fair';
      var title = 'Fair trade';
      if (percent > tol * 1.6) {
        state = 'bad';
        title = give > get ? 'Unfair: you are overpaying' : 'Unfair: they are overpaying';
      } else if (percent > tol) {
        state = 'warn';
        title = give > get ? 'Close, slightly in their favor' : 'Close, slightly in your favor';
      }
      result.classList.add('is-' + state);
      result.appendChild(el('div', 'mwtc-verdict', title));
      result.appendChild(
        el(
          'div',
          'mwtc-verdict-sub',
          'Difference: ' +
            short(diff) +
            ' (' +
            Math.round(percent * 10) / 10 +
            '%). Allowed for a trade this size: about ' +
            Math.round(tol * 10) / 10 +
            '%.'
        )
      );

      // balance meter: the green zone is the allowed difference
      var meter = el('div', 'mwtc-meter');
      var zone = el('div', 'mwtc-meter-zone');
      zone.style.left = 50 - tol + '%';
      zone.style.width = tol * 2 + '%';
      var ratio = (get - give) / big;
      var pos = 50 + 50 * Math.max(-1, Math.min(1, ratio / 0.5));
      var dot = el('div', 'mwtc-meter-dot');
      dot.style.left = pos + '%';
      meter.appendChild(zone);
      meter.appendChild(dot);
      result.appendChild(meter);
      var labels = el('div', 'mwtc-meter-labels');
      labels.appendChild(el('span', '', 'You give more'));
      labels.appendChild(el('span', '', 'Even'));
      labels.appendChild(el('span', '', 'You get more'));
      result.appendChild(labels);

      if (state !== 'fair') {
        var who = give > get ? 'they should add' : 'you should add';
        var ideas = suggest(diff, tol);
        var line = 'To balance it, ' + who + ' about ' + short(diff) + '.';
        if (ideas.length) {
          line += ' Ideas: ' + ideas.join(', ') + '.';
        }
        result.appendChild(el('div', 'mwtc-suggest', line));
      }

      var uncertain = false;
      var s;
      for (s in sides) {
        if (sides.hasOwnProperty(s)) {
          sides[s].forEach(function (entry) {
            if (entry.item && (entry.item.plus || entry.item.est)) {
              uncertain = true;
            }
          });
        }
      }
      if (uncertain) {
        result.appendChild(
          el(
            'div',
            'mwtc-warn',
            'This trade includes items worth "at least" a value or estimated values, so the real price can ' +
              'be higher.'
          )
        );
      }
    }

    // finds a few items (or 2x / 3x of one) close to the missing value
    function suggest(gap, tol) {
      var found = [];
      var i;
      var q;
      for (i = 0; i < ITEMS.length; i++) {
        for (q = 1; q <= 3; q++) {
          var value = ITEMS[i].v * q;
          var off = Math.abs(value - gap) / gap;
          if (off <= tol / 100) {
            found.push({
              text: (q > 1 ? q + 'x ' : '') + ITEMS[i].n + ' (' + short(value) + ')',
              off: off
            });
          }
        }
      }
      found.sort(function (a, b) {
        return a.off - b.off;
      });
      return found.slice(0, 3).map(function (f) {
        return f.text;
      });
    }
  }

  function start() {
    var roots = document.querySelectorAll('#mw-trade');
    var i;
    function go(root) {
      if (root.getAttribute('data-mounted') || root.getAttribute('data-loading')) {
        return;
      }
      root.setAttribute('data-loading', '1');
      root.textContent = 'Loading values...';
      window.mwData
        .load()
        .done(function (d) {
          if (!USING_DATA) {
            applyData(d);
          }
        })
        .always(function () {
          mount(root);
        });
    }
    for (i = 0; i < roots.length; i++) {
      go(roots[i]);
    }
  }

  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(start);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ===== Black Market Tracker ===== */
(function () {
  'use strict';

  var INTERVAL = 20 * 60 * 1000; // a black market every 20 minutes
  var HERE_FOR = 60 * 1000; // how long the "It's here" state shows
  var KEY = 'mwBlackMarketNotify';

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) {
      e.className = cls;
    }
    if (text !== undefined) {
      e.textContent = text;
    }
    return e;
  }

  function readOpt() {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch (e) {
      return false;
    }
  }
  function saveOpt(on) {
    try {
      localStorage.setItem(KEY, on ? '1' : '0');
    } catch (e) {}
  }

  // The schedule is based on UTC time, so it is the same for everyone
  function lastStart(now) {
    return Math.floor(now / INTERVAL) * INTERVAL;
  }
  function nextStart(now) {
    return lastStart(now) + INTERVAL;
  }

  function clock(ms) {
    var d = new Date(ms);
    var h = d.getHours();
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) {
      h = 12;
    }
    return h + ':' + pad(d.getMinutes()) + ' ' + ap;
  }

  function planeSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 64 32');
    svg.setAttribute('width', '64');
    svg.setAttribute('height', '32');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(ns, 'path');
    path.setAttribute(
      'd',
      'M2 14 L40 14 L52 4 L58 4 L52 14 L62 14 L62 18 L52 18 L58 28 L52 28 L40 18 L2 18 Z'
    );
    path.setAttribute('fill', 'currentColor');
    svg.appendChild(path);
    return svg;
  }

  function mount(root) {
    if (root.getAttribute('data-bm-ready')) {
      return;
    }
    root.setAttribute('data-bm-ready', '1');

    var wantNotify = readOpt();
    var lastNotified = 0;
    var lastSeen = lastStart(Date.now());

    var box = el('div', 'mwbm');
    var sky = el('div', 'mwbm-sky');
    var plane = el('div', 'mwbm-plane');
    plane.appendChild(planeSvg());
    var crate = el('div', 'mwbm-crate');
    sky.appendChild(plane);
    sky.appendChild(crate);

    var info = el('div', 'mwbm-info');
    var eyebrow = el('div', 'mwbm-eyebrow', 'Black Market');
    var status = el('div', 'mwbm-status');
    var timer = el('div', 'mwbm-timer');
    var when = el('div', 'mwbm-when');
    var bar = el('div', 'mwbm-bar');
    var fill = el('i', 'mwbm-fill');
    bar.appendChild(fill);

    var actions = el('div', 'mwbm-actions');
    var notifyBtn = el('button', 'mwbm-btn');
    notifyBtn.type = 'button';
    var previewBtn = el('button', 'mwbm-btn mwbm-btn-ghost', 'Preview flight');
    previewBtn.type = 'button';
    actions.appendChild(notifyBtn);
    actions.appendChild(previewBtn);

    var note = el('div', 'mwbm-note');

    info.appendChild(eyebrow);
    info.appendChild(status);
    info.appendChild(timer);
    info.appendChild(when);
    info.appendChild(bar);
    info.appendChild(actions);
    info.appendChild(note);
    box.appendChild(sky);
    box.appendChild(info);
    root.appendChild(box);

    function fly() {
      box.className = 'mwbm';
      void box.offsetWidth; // restart the animation
      box.className = 'mwbm is-flying';
      window.setTimeout(function () {
        box.className = 'mwbm' + (isHere() ? ' is-here' : '');
      }, 5200);
    }

    function isHere() {
      return Date.now() - lastStart(Date.now()) < HERE_FOR;
    }

    function updateButton() {
      var supported = typeof window.Notification !== 'undefined';
      if (!supported) {
        notifyBtn.textContent = 'Notifications not supported';
        notifyBtn.disabled = true;
        return;
      }
      if (Notification.permission === 'denied') {
        notifyBtn.textContent = 'Notifications blocked';
        notifyBtn.disabled = true;
        note.textContent =
          'Allow notifications for this site in your browser settings to use this.';
        return;
      }
      notifyBtn.disabled = false;
      if (wantNotify && Notification.permission === 'granted') {
        notifyBtn.textContent = 'Notifications on (click to turn off)';
        notifyBtn.className = 'mwbm-btn is-on';
        note.textContent =
          'Keep this page open in a tab and you will get a notification at the start of every black market.';
      } else {
        notifyBtn.textContent = 'Notify me';
        notifyBtn.className = 'mwbm-btn';
        note.textContent =
          'Click Notify me to get an alert when a black market starts. This only works while this page is ' +
          'open.';
      }
    }

    function sendNotification(startMs) {
      if (!wantNotify) {
        return;
      }
      if (typeof window.Notification === 'undefined') {
        return;
      }
      if (Notification.permission !== 'granted') {
        return;
      }
      if (lastNotified === startMs) {
        return;
      }
      lastNotified = startMs;
      try {
        new Notification('Black Market is here!', {
          body: 'A black market just started in Mini War.',
          tag: 'mw-blackmarket'
        });
      } catch (e) {}
    }

    notifyBtn.addEventListener('click', function () {
      if (typeof window.Notification === 'undefined') {
        return;
      }
      if (wantNotify && Notification.permission === 'granted') {
        wantNotify = false;
        saveOpt(false);
        updateButton();
        return;
      }
      var done = function (perm) {
        if (perm === 'granted') {
          wantNotify = true;
          saveOpt(true);
        }
        updateButton();
      };
      try {
        var r = Notification.requestPermission(done);
        if (r && typeof r.then === 'function') {
          r.then(done);
        }
      } catch (e) {
        updateButton();
      }
    });

    previewBtn.addEventListener('click', fly);

    function tick() {
      var now = Date.now();
      var start = lastStart(now);
      var next = nextStart(now);
      var left = Math.max(0, next - now);
      var mins = Math.floor(left / 60000);
      var secs = Math.floor((left % 60000) / 1000);

      if (start !== lastSeen) {
        lastSeen = start;
        fly();
        sendNotification(start);
      }

      var here = isHere();
      status.textContent = here ? 'The Black Market is here!' : 'Next Black Market in';
      timer.textContent = pad(mins) + ':' + pad(secs);
      when.textContent = 'Next one at ' + clock(next) + ' (your time)';
      fill.style.width = ((now - start) / INTERVAL) * 100 + '%';
      if (!/is-flying/.test(box.className)) {
        box.className = 'mwbm' + (here ? ' is-here' : '');
      }
    }

    updateButton();
    tick();
    window.setInterval(tick, 1000);
  }

  function run() {
    var nodes = document.querySelectorAll('#mw-blackmarket');
    for (var i = 0; i < nodes.length; i++) {
      mount(nodes[i]);
    }
  }

  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(run);
  } else {
    document.addEventListener('DOMContentLoaded', run);
  }
})();
/* ===== Count-up numbers (Trading page tables) ===== */
(function () {
  'use strict';

  var DURATION = 1200;
  var reduce = false;
  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  function format(n) {
    var s = String(Math.round(n));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function animate(cell, target, suffix) {
    var start = null;
    function step(now) {
      if (start === null) {
        start = now;
      }
      var t = Math.min(1, (now - start) / DURATION);
      var eased = 1 - Math.pow(1 - t, 3);
      cell.textContent = format(target * eased) + suffix;
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        cell.textContent = format(target) + suffix;
      }
    }
    window.requestAnimationFrame(step);
  }

  function collect(root) {
    var cells = [];
    var tables = root.querySelectorAll('table.mwt-t-val');
    for (var i = 0; i < tables.length; i++) {
      var heads = tables[i].querySelectorAll('tr:first-child th');
      var cols = [];
      for (var h = 0; h < heads.length; h++) {
        var label = heads[h].textContent.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
        if (label === 'RAP' || label === 'Market Value') {
          cols.push(h);
        }
      }
      var rows = tables[i].querySelectorAll('tr');
      for (var r = 1; r < rows.length; r++) {
        var tds = rows[r].children;
        for (var c = 0; c < cols.length; c++) {
          var cell = tds[cols[c]];
          if (!cell) {
            continue;
          }
          var text = cell.textContent.replace(/^\s+|\s+$/g, '');
          var m = /^([\d,]+)(\+?)$/.exec(text);
          if (m) {
            cells.push({ cell: cell, value: parseInt(m[1].replace(/,/g, ''), 10), suffix: m[2] });
          }
        }
      }
    }
    return cells;
  }

  function run(content) {
    var root = content && content[0] ? content[0] : document;
    if (reduce || !('IntersectionObserver' in window)) {
      return;
    }
    var items = collect(root);
    if (!items.length) {
      return;
    }
    var seen = [];
    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) {
            continue;
          }
          var cell = entries[i].target;
          observer.unobserve(cell);
          for (var j = 0; j < seen.length; j++) {
            if (seen[j].cell === cell) {
              cell.textContent = '0' + seen[j].suffix;
              animate(cell, seen[j].value, seen[j].suffix);
            }
          }
        }
      },
      { threshold: 0.6 }
    );
    for (var k = 0; k < items.length; k++) {
      if (items[k].cell.getAttribute('data-counted')) {
        continue;
      }
      items[k].cell.setAttribute('data-counted', '1');
      seen.push(items[k]);
      observer.observe(items[k].cell);
    }
  }

  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(run);
  } else {
    document.addEventListener('DOMContentLoaded', run);
  }
})();

/* trend arrows (text nodes are split, no HTML is ever re-parsed) */
function wrapTrendArrows(root) {
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
  var found = [];
  var node;
  while ((node = walker.nextNode())) {
    if (/[▲▼]/.test(node.nodeValue)) {
      found.push(node);
    }
  }
  for (var i = 0; i < found.length; i++) {
    var pieces = found[i].nodeValue.split(/([▲▼])/);
    var frag = document.createDocumentFragment();
    for (var j = 0; j < pieces.length; j++) {
      if (pieces[j] === '') {
        continue;
      }
      if (pieces[j] === '▲' || pieces[j] === '▼') {
        var arrow = document.createElement('span');
        arrow.className = 'mw-trend ' + (pieces[j] === '▲' ? 'is-up' : 'is-down');
        arrow.textContent = pieces[j];
        frag.appendChild(arrow);
      } else {
        frag.appendChild(document.createTextNode(pieces[j]));
      }
    }
    found[i].parentNode.replaceChild(frag, found[i]);
  }
}
mw.hook('wikipage.content').add(function ($content) {
  var cells = $content.find('td, .mw-trend-cell');
  cells.each(function () {
    if (this.getAttribute('data-trend') || !/[▲▼]/.test(this.textContent)) return;
    this.setAttribute('data-trend', '1');
    wrapTrendArrows(this);
  });
  var arrows = $content.find('.mw-trend').get();
  if (!('IntersectionObserver' in window)) {
    arrows.forEach(function (a) {
      a.classList.add('is-in');
    });
    return;
  }
  var io = new IntersectionObserver(
    function (items) {
      items.forEach(function (i) {
        if (i.isIntersecting) {
          i.target.classList.add('is-in');
          io.unobserve(i.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  arrows.forEach(function (a) {
    io.observe(a);
  });
});

/* trade verdict pop */
mw.hook('wikipage.content').add(function ($content) {
  var SEL = '.mw-trade-verdict'; // change this to your verdict element
  $content.find(SEL).each(function () {
    var el = this,
      last = el.textContent.trim();
    if (el.getAttribute('data-pop')) return;
    el.setAttribute('data-pop', '1');
    new MutationObserver(function () {
      var now = el.textContent.trim();
      if (now === last) return;
      last = now;
      el.classList.remove('mw-pop');
      void el.offsetWidth;
      el.classList.add('mw-pop');
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });
});
/* ===== Navigation card categories (adds data-mw-cat so the CSS can color them) ===== */
(function () {
  'use strict';

  // Edit the words to move a card into another category. Anything not listed stays "units" (orange).
  var CATEGORIES = [
    {
      name: 'economy',
      words: [
        'trading',
        'trade',
        'shop',
        'cash',
        'resource',
        'value',
        'planner',
        'calculator',
        'codes',
        'market',
        'economy',
        'money'
      ]
    },
    {
      name: 'events',
      words: [
        'halloween',
        'event',
        'update',
        'patch',
        'battle',
        'pass',
        'quest',
        'season',
        'admin',
        'cold war',
        'christmas'
      ]
    },
    {
      name: 'community',
      words: [
        'clan',
        'youtube',
        'help',
        'rules',
        'discord',
        'community',
        'staff',
        'wiki',
        'guide',
        'faq',
        'about'
      ]
    }
  ];

  function pick(text) {
    var t = String(text || '').toLowerCase();
    for (var i = 0; i < CATEGORIES.length; i++) {
      for (var j = 0; j < CATEGORIES[i].words.length; j++) {
        if (t.indexOf(CATEGORIES[i].words[j]) !== -1) {
          return CATEGORIES[i].name;
        }
      }
    }
    return 'units';
  }

  function run() {
    var cards = document.querySelectorAll('.mw-nav-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-mw-cat')) {
        continue;
      }
      var link = card.querySelector('a');
      var title = card.querySelector('.mw-nav-card-title');
      var text =
        (title ? title.textContent : '') +
        ' ' +
        (link ? link.getAttribute('title') || link.getAttribute('href') || '' : '');
      card.setAttribute('data-mw-cat', pick(text));
    }
  }

  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(run);
  } else {
    document.addEventListener('DOMContentLoaded', run);
  }
})();

/* ===== Everything table: search + filters (sorting is built into the wiki: class "sortable") ===== */
(function () {
  'use strict';
  function init() {
    var table = document.querySelector('table.mwt-every');
    if (!table || table.getAttribute('data-mw-ev')) {
      return;
    }
    table.setAttribute('data-mw-ev', '1');
    var rows = Array.prototype.slice.call(table.querySelectorAll('tr[data-cat]'));
    if (!rows.length) {
      return;
    }
    var cats = {},
      rars = {};
    rows.forEach(function (r) {
      r._t = r.textContent.toLowerCase();
      cats[r.getAttribute('data-cat')] = 1;
      rars[r.getAttribute('data-rarity')] = 1;
    });
    var wrap = table.closest('.mw-every') || table.parentNode;
    var bar = document.createElement('div');
    bar.className = 'mw-every-tools';
    var input = document.createElement('input');
    input.type = 'search';
    input.className = 'mw-every-search';
    input.placeholder = 'Search ' + rows.length + ' buildings…';
    input.setAttribute('aria-label', 'Search the table');
    function makeSelect(label, map) {
      var s = document.createElement('select');
      s.className = 'mw-every-select';
      s.setAttribute('aria-label', label);
      s.appendChild(new Option('All ' + label, ''));
      Object.keys(map).forEach(function (k) {
        s.appendChild(new Option(k, k));
      });
      return s;
    }
    var selCat = makeSelect('categories', cats);
    var selRar = makeSelect('rarities', rars);
    var market = document.createElement('label');
    market.className = 'mw-every-select';
    var mk = document.createElement('input');
    mk.type = 'checkbox';
    market.appendChild(mk);
    market.appendChild(document.createTextNode(' Black Market only'));
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'mw-every-reset';
    reset.textContent = 'Reset';
    var count = document.createElement('span');
    count.className = 'mw-every-count';
    [input, selCat, selRar, market, reset, count].forEach(function (el) {
      bar.appendChild(el);
    });
    wrap.parentNode.insertBefore(bar, wrap);
    var empty = document.createElement('tr');
    empty.className = 'mw-every-empty';
    empty.hidden = true;
    empty.innerHTML = '<td colspan="7">Nothing matches. Try fewer words.</td>';
    table.appendChild(empty);

    function apply() {
      var q = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      var c = selCat.value,
        r = selRar.value,
        m = mk.checked,
        shown = 0;
      rows.forEach(function (row) {
        var ok =
          (!c || row.getAttribute('data-cat') === c) &&
          (!r || row.getAttribute('data-rarity') === r) &&
          (!m || row.getAttribute('data-market') === '1');
        for (var i = 0; ok && i < q.length; i++) {
          if (row._t.indexOf(q[i]) === -1) {
            ok = false;
          }
        }
        row.hidden = !ok;
        if (ok) {
          shown++;
        }
      });
      empty.hidden = shown !== 0;
      count.textContent = 'Showing ' + shown + ' of ' + rows.length;
    }
    var timer;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(apply, 120);
    });
    selCat.addEventListener('change', apply);
    selRar.addEventListener('change', apply);
    mk.addEventListener('change', apply);
    reset.addEventListener('click', function () {
      input.value = '';
      selCat.value = '';
      selRar.value = '';
      mk.checked = false;
      apply();
      input.focus();
    });
    apply();
  }
  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(init);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* Cold War Event: advent calendar + research tree. Add to MediaWiki:Common.js (replace the old advent/research script). */
(function () {
  'use strict';
  var START = Date.UTC(2026, 11, 1, 11, 0, 0); // Dec 1, 12:00 UTC+1
  var TOTAL = 25;

  function adventDay() {
    var d = Math.floor((Date.now() - START) / 86400000) + 1;
    return Math.max(0, Math.min(TOTAL, d));
  }

  /* ---------- one shared pop-up ---------- */
  var pop,
    cur = null,
    raf = 0,
    hideT = 0;
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function getPop() {
    if (!pop) {
      pop = el('div', 'cw-pop');
      document.body.appendChild(pop);
    }
    return pop;
  }
  function imgSrc(img) {
    var s = img.currentSrc || img.src || '';
    if (!s || s.indexOf('data:') === 0) s = img.getAttribute('data-src') || '';
    return s;
  }
  function place() {
    raf = 0;
    if (!cur || !pop) return;
    var r = cur.getBoundingClientRect(),
      w = pop.offsetWidth,
      h = pop.offsetHeight,
      m = 8;
    var x = r.left + r.width / 2 - w / 2;
    var y = r.top - h - 10;
    if (y < m) y = r.bottom + 10;
    x = Math.max(m, Math.min(x, window.innerWidth - w - m));
    y = Math.max(m, Math.min(y, window.innerHeight - h - m));
    pop.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(place);
  }
  function show(target, build) {
    clearTimeout(hideT);
    var p = getPop();
    if (cur !== target) {
      cur = target;
      while (p.firstChild) p.removeChild(p.firstChild);
      build(p);
    }
    p.classList.add('is-visible');
    place();
  }
  function hide() {
    cur = null;
    if (pop) pop.classList.remove('is-visible');
  }

  /* ---------- advent calendar ---------- */
  function buildDoor(door) {
    return function (p) {
      var day = door.getAttribute('data-day');
      var name = door.getAttribute('data-name');
      var locked = door.classList.contains('is-locked');
      p.appendChild(el('span', 'cw-pop-sub', 'Day ' + day));
      if (locked) {
        p.appendChild(el('span', 'cw-pop-title', 'Locked'));
        p.appendChild(el('span', 'cw-pop-note', 'Opens Dec ' + day + ' at 12:00 UTC+1'));
        return;
      }
      if (!name) {
        p.appendChild(el('span', 'cw-pop-title', 'Reward not added yet'));
        return;
      }
      p.appendChild(el('span', 'cw-pop-title', name));
      var box = el('span', 'cw-pop-img');
      var src = door.querySelector('.cwa-gift img');
      if (src && imgSrc(src)) {
        var im = document.createElement('img');
        im.src = imgSrc(src);
        im.alt = name;
        box.appendChild(im);
      } else {
        box.className += ' is-empty';
      }
      p.appendChild(box);
      p.appendChild(el('span', 'cw-pop-amt', door.getAttribute('data-amt')));
      var rar = door.getAttribute('data-rar') || '';
      p.appendChild(el('span', 'cw-pop-rar r-' + rar.toLowerCase(), rar));
    };
  }

  function initAdvent() {
    var scene = document.querySelector('.cwa-scene');
    if (!scene) return;
    var today = adventDay();
    var doors = scene.querySelectorAll('.cwa-door');
    var ready = [];
    Array.prototype.forEach.call(doors, function (d) {
      var n = parseInt(d.getAttribute('data-day'), 10);
      d.setAttribute('tabindex', '0');
      d.setAttribute('role', 'button');
      if (n > today) {
        d.classList.add('is-locked');
        d.setAttribute('aria-disabled', 'true');
      } else {
        d.classList.add('is-ready');
        if (n === today) d.classList.add('is-today');
        ready.push(d);
      }
    });

    function openAll() {
      ready.forEach(function (d, i) {
        setTimeout(
          function () {
            d.classList.add('is-open');
          },
          120 + i * 140
        );
      });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (en) {
          if (en[0].isIntersecting) {
            io.disconnect();
            openAll();
          }
        },
        { threshold: 0.35 }
      );
      io.observe(scene);
    } else {
      openAll();
    }

    function door(e) {
      return e.target.closest ? e.target.closest('.cwa-door') : null;
    }
    scene.addEventListener('mouseover', function (e) {
      var d = door(e);
      if (!d) return;
      if (!d.classList.contains('is-locked')) d.classList.add('is-open');
      show(d, buildDoor(d));
    });
    scene.addEventListener('mouseout', function (e) {
      var d = door(e);
      if (d && !d.contains(e.relatedTarget)) hide();
    });
    scene.addEventListener('click', function (e) {
      var d = door(e);
      if (!d) return;
      if (!d.classList.contains('is-locked')) d.classList.add('is-open');
      if (cur === d && pop.classList.contains('is-visible') && e.detail === 0) {
        hide();
        return;
      }
      show(d, buildDoor(d));
    });
    scene.addEventListener('keydown', function (e) {
      var d = door(e);
      if (d && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        d.click();
      }
    });
    scene.addEventListener('focusout', hide);
  }

  /* ---------- research tree ---------- */
  function buildHex(h) {
    return function (p) {
      p.appendChild(el('span', 'cw-pop-title', h.getAttribute('data-name')));
      var eff = h.getAttribute('data-eff');
      if (eff) p.appendChild(el('span', 'cw-pop-tip', eff));
      var meta = el('span', 'cw-pop-meta');
      meta.appendChild(el('span', '', h.getAttribute('data-cost') || ''));
      meta.appendChild(el('span', '', h.getAttribute('data-time') || ''));
      p.appendChild(meta);
    };
  }
  function initTree() {
    var tree = document.querySelector('.cwr-tree');
    if (!tree) return;
    Array.prototype.forEach.call(tree.querySelectorAll('.cwr-hex'), function (h) {
      h.setAttribute('tabindex', '0');
      h.setAttribute('role', 'button');
    });
    function hex(e) {
      return e.target.closest ? e.target.closest('.cwr-hex') : null;
    }
    tree.addEventListener('mouseover', function (e) {
      var h = hex(e);
      if (h) show(h, buildHex(h));
    });
    tree.addEventListener('mouseout', function (e) {
      var h = hex(e);
      if (h && !h.contains(e.relatedTarget)) hide();
    });
    tree.addEventListener('click', function (e) {
      var h = hex(e);
      if (!h) return;
      if (cur === h && pop.classList.contains('is-visible') && e.detail === 0) hide();
      else show(h, buildHex(h));
    });
    tree.addEventListener('focusin', function (e) {
      var h = hex(e);
      if (h) show(h, buildHex(h));
    });
    tree.addEventListener('focusout', hide);
  }

  window.addEventListener(
    'scroll',
    function () {
      if (cur) schedule();
    },
    { passive: true }
  );
  window.addEventListener('resize', function () {
    if (cur) schedule();
  });
  document.addEventListener(
    'touchstart',
    function (e) {
      if (
        cur &&
        !(e.target.closest && (e.target.closest('.cwa-door') || e.target.closest('.cwr-hex')))
      )
        hide();
    },
    { passive: true }
  );

  function init() {
    initAdvent();
    initTree();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
/* ===== Upcoming Update: "Notify me" button for .mw-countdown timers =====
   Works on every <span class="mw-countdown mw-cd-boxes" data-end="..."> on the page.
   Optional on that span: data-title="Christmas Admin Abuse" (used in the notification).
   Add data-nonotify="1" to a countdown that should not get a button.
   Same limits as the Black Market tracker: the page must stay open in a tab. */
(function () {
  var PREFIX = 'mwUpdateNotify:';
  var items = [];

  function supported() {
    return typeof window.Notification !== 'undefined';
  }
  function read(key) {
    try {
      return localStorage.getItem(key) === '1';
    } catch (e) {
      return false;
    }
  }
  function write(key, on) {
    try {
      if (on) {
        localStorage.setItem(key, '1');
      } else {
        localStorage.removeItem(key);
      }
    } catch (e) {}
  }

  function titleFor(cd) {
    var t = cd.getAttribute('data-title');
    if (t) {
      return t;
    }
    var box = cd.closest('.mw-home-card, .mw-upcoming, section, article') || cd.parentNode;
    var h = box && box.querySelector('h2, h3, h4, [class*="title"]');
    return (h && h.textContent.replace(/\s+/g, ' ').trim()) || 'The next update';
  }

  function build(cd) {
    var end = Date.parse(cd.getAttribute('data-end'));
    if (
      isNaN(end) ||
      end <= Date.now() ||
      cd.getAttribute('data-nonotify') ||
      cd.getAttribute('data-notify-ready')
    ) {
      return;
    }
    cd.setAttribute('data-notify-ready', '1');

    var key = PREFIX + cd.getAttribute('data-end');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mw-un-btn';
    var item = { end: end, key: key, title: titleFor(cd), btn: btn, fired: false };

    function paint() {
      if (!supported()) {
        btn.textContent = 'Notifications not supported';
        btn.disabled = true;
        return;
      }
      if (Notification.permission === 'denied') {
        btn.textContent = 'Notifications blocked';
        btn.disabled = true;
        btn.title = 'Allow notifications for this site in your browser settings.';
        return;
      }
      btn.disabled = false;
      if (read(key) && Notification.permission === 'granted') {
        btn.textContent = '🔔 Notifications on';
        btn.className = 'mw-un-btn is-on';
        btn.title = 'Click to turn off. Keep this page open in a tab to get the alert.';
      } else {
        btn.textContent = '🔔 Notify me';
        btn.className = 'mw-un-btn';
        btn.title = 'Get an alert when this starts. Works while this page is open.';
      }
    }
    item.paint = paint;

    btn.addEventListener('click', function () {
      if (!supported()) {
        return;
      }
      if (read(key) && Notification.permission === 'granted') {
        write(key, false);
        paint();
        return;
      }
      var done = function (perm) {
        if (perm === 'granted') {
          write(key, true);
        }
        paint();
      };
      try {
        var r = Notification.requestPermission(done);
        if (r && typeof r.then === 'function') {
          r.then(done);
        }
      } catch (e) {
        paint();
      }
    });

    var wrap = document.createElement('div');
    wrap.className = 'mw-un-wrap';
    wrap.appendChild(btn);

    // countdown inside the update banner: put the Notify button in its footer, no pinning
    var strip = cd.closest ? cd.closest('.mw-ub-soon') : null;
    if (strip) {
      var foot = strip.querySelector('.mw-ub-foot') || strip;
      foot.appendChild(wrap);
      paint();
      items.push(item);
      return;
    }
    // the card = closest ancestor that holds both the countdown and the banner image
    var card = cd.parentNode,
      pic = null;
    while (card && card !== document.body) {
      pic = card.querySelector('img');
      if (pic) {
        break;
      }
      card = card.parentNode;
    }
    if (pic) {
      if (getComputedStyle(card).position === 'static') {
        card.style.position = 'relative';
      }
      wrap.className = 'mw-un-wrap is-pinned';
      card.appendChild(wrap);
      item.place = function () {
        var c = card.getBoundingClientRect(),
          p = pic.getBoundingClientRect();
        if (!p.width) {
          return;
        }
        wrap.style.top = Math.round(p.bottom - c.top + 10) + 'px';
        wrap.style.right = Math.round(c.right - p.right) + 'px';
      };
      item.place();
      window.addEventListener('resize', item.place);
      pic.addEventListener('load', item.place);
      setTimeout(item.place, 600);
    } else {
      var host = cd.parentNode;
      host.parentNode.insertBefore(wrap, host.nextSibling);
    }
    paint();
    items.push(item);
  }

  function check() {
    var now = Date.now();
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.fired || now < it.end) {
        continue;
      }
      it.fired = true;
      if (supported() && Notification.permission === 'granted' && read(it.key)) {
        try {
          new Notification(it.title + ' is here!', {
            body: 'It just started in Mini War.',
            tag: 'mw-upcoming-' + it.end
          });
        } catch (e) {}
        write(it.key, false);
      }
      if (it.btn.parentNode) {
        it.btn.parentNode.removeChild(it.btn);
      }
      if (it.place) {
        window.removeEventListener('resize', it.place);
      }
    }
  }

  function init() {
    var list = document.querySelectorAll('.mw-countdown.mw-cd-boxes[data-end]');
    for (var i = 0; i < list.length; i++) {
      build(list[i]);
    }
    if (items.length && !init.timer) {
      init.timer = setInterval(check, 1000);
    }
  }

  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(init);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('load', init);
  setTimeout(init, 1500);
})();
/* Christmas Scavenger Hunt (Polar Express). Add to Common.js. ES5, no dependencies. */
(function () {
  'use strict';
  var KEY = 'mwHuntXmas26',
    MUTE = 'mwHuntMute',
    HIDE = 'mwHuntHideHints';
  var HUNT_PAGE = 'Christmas Scavenger Hunt';

  /* ---- 12 hidden items. page = the wiki page it hides on (underscores or spaces both fine).
         Change pages to match your wiki. ---- */
  var ITEMS = [
    { id: 'ornament', name: 'Glass Ornament', page: 'Home' },
    { id: 'cane', name: 'Candy Cane', page: 'Factories' },
    { id: 'gift', name: 'Wrapped Gift', page: 'Houses' },
    { id: 'bell', name: "Conductor's Bell", page: 'Crates' },
    { id: 'star', name: 'Tree Topper Star', page: 'Technology Tree' },
    { id: 'mitten', name: 'Lost Mitten', page: 'Military' },
    { id: 'cookie', name: 'Burnt Cookie', page: 'Secret Page' },
    { id: 'globe', name: 'Snow Globe', page: 'Black Market' },
    { id: 'stocking', name: 'Stocking', page: 'Quests' },
    { id: 'wreath', name: 'Door Wreath', page: 'Territories' },
    { id: 'hat', name: "Santa's Hat", page: 'Cold War Event' },
    { id: 'whistle', name: 'Train Whistle', page: 'Codes' }
  ];

  /* ---- icons (inline SVG, 32x32) ---- */
  var IC = {
    ornament:
      '<circle cx="16" cy="19" r="10" fill="#d7263d"/>' +
      '<rect x="13" y="6" width="6" height="5" fill="#d9c27a"/>' +
      '<path d="M16 2v5" stroke="#d9c27a" stroke-width="1.5"/>' +
      '<path d="M9 17q2-6 8-6" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>' +
      '<path d="M7 21h18" stroke="#ffd66b" stroke-width="2"/>',
    cane:
      '<path d="M10 29V12q0-8 7-8t7 6" stroke="#fff" stroke-width="6" fill="none" ' +
      'stroke-linecap="round"/><path d="M10 29V12q0-8 7-8t7 6" stroke="#d7263d" stroke-width="6" ' +
      'fill="none" stroke-dasharray="4 5"/>',
    gift:
      '<rect x="4" y="13" width="24" height="16" rx="2" fill="#1f7a4d"/>' +
      '<rect x="14" y="13" width="4" height="16" fill="#ffd66b"/>' +
      '<rect x="3" y="9" width="26" height="6" rx="2" fill="#2a9460"/>' +
      '<path d="M16 9q-8-8-9-2t9 2q9 4 9-2t-9 2z" fill="#ffd66b"/>',
    bell:
      '<path d="M16 4q-9 2-9 13l-3 6h24l-3-6q0-11-9-13z" fill="#f3c01c"/>' +
      '<circle cx="16" cy="26" r="3" fill="#a87f0a"/>' +
      '<path d="M10 14q1-6 6-7" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>',
    star:
      '<path d="M16 2l4 9h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z" fill="#ffe27a" stroke="#f3c01c" ' +
      'stroke-width="1.5"/>',
    mitten:
      '<path d="M9 28V14q-3-4 0-8t5 2q1-6 5-4t0 8l6 4q2 4 0 10z" fill="#2a6fd0"/>' +
      '<rect x="9" y="24" width="14" height="5" fill="#fff"/>',
    cookie:
      '<circle cx="16" cy="16" r="12" fill="#5a3a1c"/><circle cx="11" cy="12" r="2" fill="#2b1608"/>' +
      '<circle cx="20" cy="14" r="2" fill="#2b1608"/><circle cx="14" cy="21" r="2" fill="#2b1608"/>' +
      '<circle cx="21" cy="21" r="1.6" fill="#2b1608"/>' +
      '<path d="M22 6l6-3" stroke="#aaa" stroke-width="2" opacity=".7"/>',
    globe:
      '<circle cx="16" cy="14" r="11" fill="#bfe6ff" opacity=".85"/>' +
      '<path d="M6 14q10 8 20 0" stroke="#fff" stroke-width="1.5" fill="none"/>' +
      '<path d="M12 14l4-8 4 8z" fill="#1f7a4d"/>' +
      '<rect x="7" y="24" width="18" height="6" rx="2" fill="#7a3b1a"/>' +
      '<circle cx="12" cy="9" r="1" fill="#fff"/><circle cx="21" cy="11" r="1" fill="#fff"/>',
    stocking:
      '<path d="M10 3h12v15q7 3 7 9-5 4-12 2-7-2-7-10z" fill="#d7263d"/>' +
      '<rect x="9" y="3" width="14" height="6" rx="2" fill="#fff"/>' +
      '<path d="M12 24q6 3 14 0" stroke="#fff" stroke-width="2" fill="none"/>',
    wreath:
      '<circle cx="16" cy="16" r="11" fill="none" stroke="#1f7a4d" stroke-width="8"/>' +
      '<circle cx="16" cy="16" r="11" fill="none" stroke="#2a9460" stroke-width="3" ' +
      'stroke-dasharray="3 4"/><circle cx="9" cy="22" r="2.4" fill="#d7263d"/>' +
      '<circle cx="12" cy="24" r="2.4" fill="#d7263d"/>' +
      '<path d="M16 27l-5 4 3-5zM16 27l5 4-3-5z" fill="#d7263d"/>',
    hat:
      '<path d="M4 24L10 8q6-6 14 2l4 14z" fill="#d7263d"/>' +
      '<rect x="3" y="22" width="26" height="7" rx="3.5" fill="#fff"/>' +
      '<circle cx="26" cy="9" r="4" fill="#fff"/>',
    whistle:
      '<rect x="5" y="12" width="20" height="10" rx="4" fill="#9aa3ad"/>' +
      '<rect x="21" y="10" width="7" height="6" fill="#6f7882"/>' +
      '<circle cx="12" cy="17" r="2" fill="#2b2f33"/>' +
      '<path d="M26 6q3 2 3 5M23 4q4 1 5 4" stroke="#fff" stroke-width="1.5" fill="none" ' +
      'opacity=".8"/>',
    ticket:
      '<path d="M2 8h28v6a3 3 0 0 0 0 6v6H2v-6a3 3 0 0 0 0-6z" fill="#f3c01c"/>' +
      '<path d="M10 8v18" stroke="#a87f0a" stroke-dasharray="2 2"/>' +
      '<path d="M15 15h10M15 19h7" stroke="#7a5a05" stroke-width="2"/>'
  };
  function icon(id, size) {
    return (
      '<svg viewBox="0 0 32 32" width="' +
      size +
      '" height="' +
      size +
      '" aria-hidden="true">' +
      (IC[id] || '') +
      '</svg>'
    );
  }

  /* ---- state ---- */
  var RANKS = [
    [0, 'Rookie Elf'],
    [3, 'Junior Elf'],
    [6, 'Head Elf'],
    [9, "Santa's Helper"],
    [12, 'Polar Conductor']
  ];
  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || fresh();
    } catch (e) {
      return fresh();
    }
  }
  function fresh() {
    return {
      found: {},
      started: 0,
      done: 0,
      t0: 0,
      time: 0,
      score: 0,
      last: 0,
      hints: {},
      ach: {}
    };
  }
  function save(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {}
  }
  var S = load();
  if (!S.hints) S.hints = {};
  if (!S.ach) S.ach = {};
  function count() {
    var n = 0,
      i;
    for (i = 0; i < ITEMS.length; i++) if (S.found[ITEMS[i].id]) n++;
    return n;
  }
  function nHints() {
    var n = 0,
      k;
    for (k in S.hints) if (S.hints[k]) n++;
    return n;
  }
  function byId(id) {
    var i;
    for (i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
  }
  function rank(n) {
    var r = RANKS[0][1],
      i;
    for (i = 0; i < RANKS.length; i++) if (n >= RANKS[i][0]) r = RANKS[i][1];
    return r;
  }
  function fmt(ms) {
    var s = Math.floor(ms / 1000),
      m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ---- sound ---- */
  var ac;
  function tone(notes, step, vol) {
    try {
      if (localStorage.getItem(MUTE) === '1') return;
    } catch (e) {}
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime,
        i;
      for (i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(),
          g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = notes[i];
        g.gain.setValueAtTime(0.0001, t + i * step);
        g.gain.exponentialRampToValueAtTime(vol || 0.15, t + i * step + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * step + 0.7);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t + i * step);
        o.stop(t + i * step + 0.75);
      }
    } catch (e) {}
  }
  function ding() {
    tone([988, 1319], 0.12);
  }
  function fanfare() {
    tone([523, 659, 784, 1047, 1319, 1568], 0.13, 0.17);
  }
  function ping() {
    tone([660, 880], 0.18, 0.1);
  }

  /* ---- helpers ---- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function pageName() {
    return (
      (window.mw && mw.config.get('wgPageName')) ||
      location.pathname.replace(/^.*\//, '')
    ).replace(/_/g, ' ');
  }
  function same(a, b) {
    return (
      String(a).replace(/_/g, ' ').toLowerCase() === String(b).replace(/_/g, ' ').toLowerCase()
    );
  }
  function hash(s) {
    var h = 7,
      i;
    for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function rm(n) {
    if (n && n.parentNode) n.parentNode.removeChild(n);
  }
  function url(t) {
    return window.mw && mw.util ? mw.util.getUrl(t) : '/wiki/' + t.replace(/ /g, '_');
  }

  function toast(html, cls) {
    var box = document.getElementById('mw-hunt-toasts');
    if (!box) {
      box = el('div', '');
      box.id = 'mw-hunt-toasts';
      document.body.appendChild(box);
    }
    while (box.children.length >= 4) rm(box.children[0]);
    var t = el('div', 'mw-hunt-toast' + (cls ? ' ' + cls : ''), html);
    box.appendChild(t);
    setTimeout(function () {
      t.className += ' is-in';
    }, 20);
    setTimeout(function () {
      t.className = t.className.replace(' is-in', '') + ' is-out';
      setTimeout(function () {
        rm(t);
      }, 450);
    }, 4200);
  }
  function burst(x, y, n, hue) {
    var i;
    for (i = 0; i < n; i++) {
      var p = el('span', 'mw-hunt-spark'),
        a = (Math.PI * 2 * i) / n,
        d = 40 + Math.random() * 70;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      if (hue) p.style.background = hue;
      document.body.appendChild(p);
      (function (q) {
        setTimeout(function () {
          rm(q);
        }, 900);
      })(p);
    }
    var r = el('span', 'mw-hunt-ring');
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    document.body.appendChild(r);
    setTimeout(function () {
      rm(r);
    }, 800);
  }
  function flyTo(id, x, y) {
    var tgt = document.querySelector('.mw-hunt-chip') || document.querySelector('.mw-hunt-score');
    var f = el('div', 'mw-hunt-fly', icon(id, 52));
    f.style.left = x - 26 + 'px';
    f.style.top = y - 26 + 'px';
    document.body.appendChild(f);
    var dx = innerWidth * 0.1 - x,
      dy = innerHeight - 30 - y;
    if (tgt) {
      var r = tgt.getBoundingClientRect();
      dx = r.left + r.width / 2 - x;
      dy = r.top + r.height / 2 - y;
    }
    if (f.animate) {
      var a = f.animate(
        [
          { transform: 'translate(0,0) scale(.6) rotate(0)', opacity: 1 },
          {
            transform:
              'translate(' + dx * 0.25 + 'px,' + (dy * 0.25 - 90) + 'px) scale(1.7) rotate(-20deg)',
            opacity: 1,
            offset: 0.35
          },
          {
            transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.25) rotate(300deg)',
            opacity: 0.3
          }
        ],
        { duration: 1000, easing: 'cubic-bezier(.45,0,.3,1)' }
      );
      a.onfinish = function () {
        rm(f);
        bump();
      };
    } else {
      setTimeout(function () {
        rm(f);
        bump();
      }, 600);
    }
  }
  function bump() {
    var t = document.querySelector('.mw-hunt-chip');
    if (t) {
      t.className = t.className.replace(' is-bump', '') + ' is-bump';
      setTimeout(function () {
        t.className = t.className.replace(' is-bump', '');
      }, 500);
    }
    var sc = document.querySelector('.mw-hunt-score');
    if (sc) {
      sc.className = sc.className.replace(' is-bump', '') + ' is-bump';
      setTimeout(function () {
        sc.className = sc.className.replace(' is-bump', '');
      }, 500);
    }
  }

  /* ---- scoring + achievements ---- */
  var ACH = [
    [
      'first',
      'First Find',
      function () {
        return count() >= 1;
      }
    ],
    [
      'half',
      'Halfway There',
      function () {
        return count() >= 6;
      }
    ],
    [
      'combo',
      'Combo Elf',
      function () {
        return !!S.combo;
      }
    ],
    [
      'nohint',
      'No Hints Needed',
      function () {
        return count() === ITEMS.length && nHints() === 0;
      }
    ],
    [
      'speed',
      'Speed Runner',
      function () {
        return S.done && S.time && S.time < 15 * 60 * 1000;
      }
    ],
    [
      'golden',
      'Golden Ticket',
      function () {
        return !!S.done;
      }
    ]
  ];
  function checkAch() {
    var i,
      newOnes = [];
    for (i = 0; i < ACH.length; i++)
      if (!S.ach[ACH[i][0]] && ACH[i][2]()) {
        S.ach[ACH[i][0]] = 1;
        newOnes.push(ACH[i][1]);
      }
    for (i = 0; i < newOnes.length; i++)
      (function (n, d) {
        setTimeout(function () {
          toast('<span><b>Achievement: ' + n + '</b></span>', 'is-ach');
        }, d);
      })(newOnes[i], 1400 + i * 900);
  }

  /* ---- collect ---- */
  function find(id, ev) {
    if (S.found[id]) return;
    var now = Date.now(),
      it = byId(id),
      x = ev ? ev.clientX : innerWidth / 2,
      y = ev ? ev.clientY : innerHeight / 2,
      bonus = 0;
    if (!S.t0) S.t0 = now;
    if (S.last && now - S.last < 120000) {
      bonus = 50;
      S.combo = 1;
    }
    S.last = now;
    S.found[id] = now;
    S.started = 1;
    S.score = (S.score || 0) + 100 + bonus;
    var n = count();
    save(S);
    burst(x, y, 16);
    flyTo(id, x, y);
    ding();
    toast(
      '<span class="mw-hunt-toast-ic">' +
        icon(id, 30) +
        '</span><span><b>Found: ' +
        it.name +
        '</b><br><small>+' +
        (100 + bonus) +
        (bonus ? ' (combo +50)' : '') +
        ' &middot; ' +
        n +
        ' of ' +
        ITEMS.length +
        '</small></span>'
    );
    if (!chip) makeChip();
    refresh(id);
    checkAch();
    save(S);
    if (n === ITEMS.length) setTimeout(finish, 1500);
  }
  function finish() {
    if (S.done) return;
    S.done = Date.now();
    S.time = S.done - (S.t0 || S.done);
    S.score += 500;
    save(S);
    try {
      localStorage.setItem('mwHuntGolden', '1');
    } catch (e) {}
    checkAch();
    save(S);
    showFinale(S.time, S.score);
  }
  function showFinale(time, score) {
    fanfare();
    var who = ((window.mw && mw.config.get('wgUserName')) || 'Anonymous Passenger').replace(
      /[<>&"]/g,
      ''
    );
    var o = el('div', 'mw-hunt-modal');
    o.innerHTML =
      '<div class="mw-hunt-modal-box"><div class="mw-hunt-modal-h">ALL ABOARD</div>' +
      '<div class="mw-hunt-ticket"><div class="mw-hunt-ticket-ic">' +
      icon('ticket', 58) +
      '</div><div class="mw-hunt-ticket-t"><b>GOLDEN TICKET</b><br>Admit one: ' +
      who +
      '<br><small>Time ' +
      fmt(time) +
      ' &middot; Score ' +
      score +
      ' &middot; ' +
      rank(12) +
      '</small></div></div>' +
      '<p>Every present is back on the train. Santa owes you one, blown-up secret page and all.</p>' +
      '<p class="mw-hunt-unlock"><b>Golden style unlocked!</b> Find it under Themes, Christmas, Styles.</p>' +
      '<button type="button" class="mw-hunt-btn mw-hunt-equip">Equip Golden style</button>' +
      ' <button type="button" class="mw-hunt-btn mw-hunt-btn-s mw-hunt-later">Later</button></div>';
    document.body.appendChild(o);
    o.querySelector('.mw-hunt-later').onclick = function () {
      rm(o);
      refresh();
    };
    o.querySelector('.mw-hunt-equip').onclick = function () {
      try {
        localStorage.removeItem('mwTheme4');
        localStorage.setItem('mwStyle1', JSON.stringify({ christmas: 'golden' }));
      } catch (e) {}
      location.reload();
    };
    var i;
    for (i = 0; i < 44; i++) {
      var f = el('span', 'mw-hunt-flake');
      f.style.left = Math.random() * 100 + 'vw';
      f.style.animationDelay = Math.random() * 2 + 's';
      f.style.animationDuration = 3 + Math.random() * 3 + 's';
      o.appendChild(f);
    }
    var k;
    for (k = 0; k < 7; k++)
      (function (d) {
        setTimeout(function () {
          burst(
            innerWidth * (0.15 + Math.random() * 0.7),
            innerHeight * (0.12 + Math.random() * 0.4),
            20,
            ['#ffd66b', '#ff6b78', '#7dffb0', '#8ad8ff'][d % 4]
          );
        }, d * 450);
      })(k);
  }

  /* ---- hidden item placement (3 different hiding styles) ---- */
  var hidden = [];
  function place(it) {
    if (S.found[it.id]) return;
    var root =
      document.querySelector('.mw-parser-output') ||
      document.getElementById('mw-content-text') ||
      document.body;
    var all = root.querySelectorAll(
        '.mw-section-title, h2, h3, .mw-card-title, .mw-nav-card-title, .mw-detail-stat, ' +
          '.mw-gallery-card, .mw-data-card, p, li, td'
      ),
      cand = [],
      i;
    for (i = 0; i < all.length; i++)
      if (all[i].offsetWidth > 60 && all[i].offsetHeight > 10) cand.push(all[i]);
    var host = cand.length ? cand[hash(it.id + pageName()) % cand.length] : root,
      v = hash(it.id) % 3;
    var b = el('button', 'mw-hunt-hidden mw-hunt-v' + v, icon(it.id, 26));
    b.type = 'button';
    b.setAttribute('aria-label', 'Something shiny');
    b.setAttribute('data-id', it.id);
    b.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      hidden = hidden.filter(function (h) {
        return h !== b;
      });
      rm(b);
      find(it.id, e);
    };
    if (v > 0 && host !== root) {
      var cs = window.getComputedStyle(host);
      if (cs.position === 'static') host.style.position = 'relative';
    }
    host.appendChild(b);
    hidden.push(b);
  }
  /* hot / cold: hidden items twinkle more the closer your cursor gets */
  var moving = 0;
  function onMove(e) {
    if (moving || !hidden.length) return;
    moving = 1;
    requestAnimationFrame(function () {
      moving = 0;
      for (var i = 0; i < hidden.length; i++) {
        var r = hidden[i].getBoundingClientRect(),
          dx = e.clientX - (r.left + r.width / 2),
          dy = e.clientY - (r.top + r.height / 2),
          d = Math.sqrt(dx * dx + dy * dy);
        hidden[i].setAttribute('data-heat', d < 80 ? 3 : d < 190 ? 2 : d < 340 ? 1 : 0);
      }
    });
  }

  /* ---- Elf Radar ---- */
  var radarAt = 0;
  function radar() {
    var now = Date.now(),
      wait = 45000 - (now - radarAt);
    if (wait > 0) {
      toast(
        '<span><b>Radar recharging</b><br><small>' +
          Math.ceil(wait / 1000) +
          's left</small></span>'
      );
      return;
    }
    radarAt = now;
    ping();
    if (!hidden.length) {
      toast('<span><b>Radar: nothing on this page.</b><br><small>Try another one.</small></span>');
      return;
    }
    var h = hidden[0];
    h.scrollIntoView({ behavior: 'smooth', block: 'center' });
    h.className += ' is-radar';
    setTimeout(function () {
      h.className = h.className.replace(' is-radar', '');
    }, 4500);
    toast('<span><b>Radar: something is on this page!</b></span>');
  }

  /* ---- chip ---- */
  var chip;
  function makeChip() {
    if (chip || same(pageName(), HUNT_PAGE)) return;
    chip = el(
      'div',
      'mw-hunt-chip',
      '<a class="mw-hunt-chip-a">' +
        icon('ticket', 20) +
        '<span>Hunt <b>0/' +
        ITEMS.length +
        '</b></span></a><button type="button" class="mw-hunt-radar" title="Elf Radar (45s cooldown)">' +
        'Radar</button>'
    );
    chip.querySelector('a').href = url(HUNT_PAGE);
    chip.querySelector('button').onclick = radar;
    document.body.appendChild(chip);
    refresh();
  }

  /* ---- refresh all ui ---- */
  var tickT;
  function roll(node, to) {
    if (!node) return;
    var from = parseInt(node.getAttribute('data-v') || '0', 10);
    node.setAttribute('data-v', to);
    if (from === to) {
      node.textContent = to;
      return;
    }
    var t0 = Date.now(),
      dur = 700;
    (function step() {
      var k = Math.min(1, (Date.now() - t0) / dur);
      node.textContent = Math.round(from + (to - from) * k);
      if (k < 1) requestAnimationFrame(step);
    })();
  }
  function refresh(justId) {
    var n = count();
    if (chip) chip.querySelector('b').textContent = n + '/' + ITEMS.length;
    var app = document.getElementById('mw-hunt-app');
    if (!app) return;
    var q = function (s) {
      return app.querySelector(s);
    };
    var fill = q('.mw-hunt-bar-fill');
    if (fill) fill.style.width = (n / ITEMS.length) * 100 + '%';
    var num = q('.mw-hunt-num');
    if (num) num.textContent = n + ' / ' + ITEMS.length;
    roll(q('.mw-hunt-score'), S.score || 0);
    var rk = q('.mw-hunt-rank');
    if (rk && rk.textContent !== rank(n)) {
      rk.textContent = rank(n);
      rk.className = 'mw-hunt-rank is-up';
      setTimeout(function () {
        rk.className = 'mw-hunt-rank';
      }, 900);
    }
    var hn = q('.mw-hunt-hints');
    if (hn) hn.textContent = nHints();
    var tr = q('.mw-hunt-train-mk');
    if (tr) tr.style.left = (n / ITEMS.length) * 100 + '%';
    var stops = app.querySelectorAll('.mw-hunt-stop'),
      i;
    for (i = 0; i < stops.length; i++)
      stops[i].className = 'mw-hunt-stop' + (i < n ? ' is-lit' : '');
    var clues = app.querySelectorAll('.mw-hunt-clue');
    for (i = 0; i < clues.length; i++) {
      var id = clues[i].getAttribute('data-hunt'),
        f = !!S.found[id],
        was = /is-found/.test(clues[i].className);
      clues[i].className =
        'mw-hunt-clue' +
        (f ? ' is-found' : '') +
        (f && !was && justId === id ? ' is-new' : '') +
        (S.hints[id] && !f ? ' has-hint' : '');
      var st = clues[i].querySelector('.mw-hunt-clue-st');
      if (st) st.textContent = f ? 'FOUND' : 'MISSING';
      var hb = clues[i].querySelector('.mw-hunt-hintbtn');
      if (hb) hb.style.display = f || S.hints[id] ? 'none' : '';
      var hp = clues[i].querySelector('.mw-hunt-hintp'),
        hit = byId(id);
      if (hp && hit)
        hp.innerHTML =
          S.hints[id] && !f
            ? 'Elf says: check <a href="' + url(hit.page) + '">' + hit.page + '</a>'
            : '';
    }
    var ab = q('.mw-hunt-ach');
    if (ab) {
      var h = '',
        j;
      for (j = 0; j < ACH.length; j++)
        h +=
          '<span class="mw-hunt-badge' +
          (S.ach[ACH[j][0]] ? ' is-on' : '') +
          '">' +
          ACH[j][1] +
          '</span>';
      ab.innerHTML = h;
    }
    var tk = q('.mw-hunt-golden');
    if (tk) tk.style.display = S.done ? 'flex' : 'none';
    clearInterval(tickT);
    var tm = q('.mw-hunt-time');
    if (tm) {
      var upd = function () {
        tm.textContent = S.done ? fmt(S.time) : S.t0 ? fmt(Date.now() - S.t0) : '00:00';
      };
      upd();
      if (!S.done && S.t0) tickT = setInterval(upd, 1000);
    }
  }

  /* ---- hunt page ---- */
  function huntPage() {
    var app = document.getElementById('mw-hunt-app');
    if (!app) return;
    app.className += ' mw-hunt-js';
    try {
      if (localStorage.getItem(HIDE) === '1') app.className += ' mw-hunt-nohints';
    } catch (e) {}
    var clues = app.querySelectorAll('.mw-hunt-clue'),
      i;
    for (i = 0; i < clues.length; i++)
      (function (c) {
        var id = c.getAttribute('data-hunt'),
          ic = c.querySelector('.mw-hunt-clue-ic');
        if (ic && !ic.innerHTML) ic.innerHTML = icon(id, 34);
        if (!c.querySelector('.mw-hunt-clue-st'))
          c.appendChild(el('div', 'mw-hunt-clue-st', 'MISSING'));
        if (!c.querySelector('.mw-hunt-hintbtn')) {
          var hb = el('button', 'mw-hunt-hintbtn', 'Ask an elf for a hint');
          hb.type = 'button';
          var pg = el('div', 'mw-hunt-hintp', '');
          var it = byId(id);
          hb.onclick = function () {
            S.hints[id] = 1;
            save(S);
            refresh();
          };
          c.querySelector('div:nth-child(2)').appendChild(hb);
          c.querySelector('div:nth-child(2)').appendChild(pg);
        }
      })(clues[i]);
    var route = app.querySelector('.mw-hunt-route-stops');
    if (route && !route.children.length)
      for (i = 0; i < ITEMS.length; i++) route.appendChild(el('i', 'mw-hunt-stop'));
    var ctl = app.querySelector('.mw-hunt-controls');
    if (ctl && !ctl.children.length) {
      var mute = el('button', 'mw-hunt-btn mw-hunt-btn-s', ''),
        hh = el('button', 'mw-hunt-btn mw-hunt-btn-s', ''),
        rs = el('button', 'mw-hunt-btn mw-hunt-btn-s mw-hunt-btn-r', 'Reset hunt');
      var hidH = function () {
        try {
          return localStorage.getItem(HIDE) === '1';
        } catch (e) {
          return false;
        }
      };
      var setH = function () {
        var h = hidH();
        hh.textContent = h ? 'Elf hints: hidden' : 'Elf hints: shown';
        app.className =
          app.className.replace(' mw-hunt-nohints', '') + (h ? ' mw-hunt-nohints' : '');
      };
      hh.onclick = function () {
        try {
          localStorage.setItem(HIDE, hidH() ? '0' : '1');
        } catch (e) {}
        setH();
      };
      var setM = function () {
        var m = 0;
        try {
          m = localStorage.getItem(MUTE) === '1';
        } catch (e) {}
        mute.textContent = m ? 'Sound: off' : 'Sound: on';
      };
      mute.onclick = function () {
        var m = 0;
        try {
          m = localStorage.getItem(MUTE) === '1';
          localStorage.setItem(MUTE, m ? '0' : '1');
        } catch (e) {}
        setM();
      };
      rs.onclick = function () {
        if (
          confirm(
            'Reset all your hunt progress, achievements and elf hints? (The Golden theme stays unlocked if ' +
              'you already earned it.)'
          )
        ) {
          S = fresh();
          S.started = 1;
          save(S);
          refresh();
        }
      };
      setM();
      setH();
      ctl.appendChild(mute);
      ctl.appendChild(hh);
      ctl.appendChild(rs);
    }
    if (!S.started) {
      S.started = 1;
      save(S);
    }
    refresh();
  }

  /* ---- small API used by the admin panel (testing only; does not change normal play) ---- */
  window.mwHuntAPI = {
    items: ITEMS,
    huntPage: HUNT_PAGE,
    previewFinale: function () {
      showFinale(612000, 1850);
    },
    previewFind: function (id) {
      id = id || 'ornament';
      var x = innerWidth / 2,
        y = innerHeight / 2;
      burst(x, y, 16);
      flyTo(id, x, y);
      ding();
      toast(
        '<span class="mw-hunt-toast-ic">' +
          icon(id, 30) +
          '</span><span><b>Found: ' +
          byId(id).name +
          '</b><br><small>+150 (combo +50) &middot; preview</small></span>'
      );
    },
    previewAch: function (name) {
      toast('<span><b>Achievement: ' + (name || 'Combo Elf') + '</b></span>', 'is-ach');
    },
    previewRadar: function () {
      ping();
      toast('<span><b>Radar: something is on this page!</b></span>');
    },
    toast: toast,
    hiddenHere: function () {
      return hidden.length;
    },
    revealHere: function (on) {
      for (var i = 0; i < hidden.length; i++) {
        hidden[i].setAttribute('data-heat', on ? 3 : 0);
        hidden[i].className =
          hidden[i].className.replace(' is-radar', '') + (on ? ' is-radar' : '');
      }
      if (on && hidden[0]) hidden[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    findHere: function () {
      var h = hidden.slice(),
        i;
      for (i = 0; i < h.length; i++) h[i].click();
    }
  };

  /* ---- release gate: nothing is visible or playable before the unlock time (admin debug bypasses) ---- */
  function released() {
    return window.mwRelease
      ? window.mwRelease.open()
      : Date.now() >= Date.UTC(2026, 11, 13, 22, 0, 0);
  }
  function unlockAt() {
    return window.mwRelease ? window.mwRelease.at : Date.UTC(2026, 11, 13, 22, 0, 0);
  }
  function nowMs() {
    return window.mwRelease ? window.mwRelease.now() : Date.now();
  }
  function lockScreen() {
    var cd = document.querySelector('.mw-hunt-lock-cd');
    if (!cd) return;
    cd.innerHTML =
      '<div class="mw-hunt-cd"><b data-u="d">--</b><small>DAYS</small></div><div class="mw-hunt-cd">' +
      '<b data-u="h">--</b><small>HOURS</small></div><div class="mw-hunt-cd"><b data-u="m">--</b>' +
      '<small>MIN</small></div><div class="mw-hunt-cd"><b data-u="s">--</b><small>SEC</small></div>';
    var t;
    function tick() {
      var ms = Math.max(0, unlockAt() - nowMs()),
        s = Math.floor(ms / 1000);
      var v = {
          d: Math.floor(s / 86400),
          h: Math.floor((s % 86400) / 3600),
          m: Math.floor((s % 3600) / 60),
          s: s % 60
        },
        k;
      for (k in v) {
        var n = cd.querySelector('[data-u="' + k + '"]');
        if (n) {
          var txt = (v[k] < 10 ? '0' : '') + v[k];
          if (n.textContent !== txt) {
            n.textContent = txt;
            n.className = 'tick';
            (function (q) {
              setTimeout(function () {
                q.className = '';
              }, 300);
            })(n);
          }
        }
      }
      if (ms <= 0) {
        clearInterval(t);
        setTimeout(function () {
          location.reload();
        }, 600);
      }
    }
    tick();
    t = setInterval(tick, 1000);
  }
  function adminBanner() {
    var app = document.getElementById('mw-hunt-app');
    if (!app || !window.mwRelease || window.mwRelease.natural() || !window.mwRelease.bypass())
      return;
    var b = el(
      'div',
      'mw-hunt-adminbar',
      'ADMIN PREVIEW. This is locked for visitors until Sunday, December 13 at 5:00 PM EST. You can ' +
        'see it because debug mode is on.'
    );
    app.insertBefore(b, app.firstChild);
  }

  function init() {
    if (window.mw && mw.config && mw.config.get('wgAction') !== 'view') return;
    if (!released()) {
      lockScreen();
      return;
    }
    var here = pageName(),
      i;
    for (i = 0; i < ITEMS.length; i++)
      if (ITEMS[i].page && same(ITEMS[i].page, here)) place(ITEMS[i]);
    if (hidden.length) document.addEventListener('mousemove', onMove);
    if (S.started) makeChip();
    huntPage();
    adminBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
/* Mini War Wiki Admin Panel. Add to Common.js (needs staff approval).
   Visible ONLY to the owner (OWNER below) and to the admins the owner adds.
   NOTE: this is a client-side tool. It hides the panel from everyone else, and every "cheat" only changes
   the viewer's OWN browser storage, so nothing here can affect other players or the wiki. */
(function () {
  'use strict';
  if (!window.mw || !mw.config) {
    try {
      console.log('[AdminPanel] loaded, but mw is not ready');
    } catch (e) {}
    return;
  }
  var OWNER = 'thecatcops'; // compared lowercase with spaces removed, so "The Cat Cops" matches
  var LIST_PAGE = 'MediaWiki:Custom-MwAdmins'; // JSON list of extra admins. Protect this page (admins only).
  var user = mw.config.get('wgUserName');
  try {
    console.log('[AdminPanel] script loaded. user =', user);
  } catch (e) {}
  if (!user) return;
  function key(n) {
    return String(n)
      .toLowerCase()
      .replace(/[\s_]+/g, '');
  }
  var me = key(user);
  var isOwner = me === OWNER;

  /* keys that cheats / "fresh visitor" mode may touch. They are snapshotted first and restored exactly. */
  var KEYS = [
    'mwHuntXmas26',
    'mwHuntGolden',
    'mwHuntMute',
    'mwHuntHideHints',
    'mwTheme4',
    'mwStyle1',
    'mwNoAnim',
    'mwHighContrast',
    'mwAdminDebug'
  ];
  var SNAP = 'mwAdminSnapshot',
    VSNAP = 'mwAdminViewSnap',
    VIEW = 'mwAdminViewAs',
    POS = 'mwAdminPos';

  function ls(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function lset(k, v) {
    try {
      if (v === null || v === undefined) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch (e) {}
  }
  function ss(k) {
    try {
      return sessionStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function sset(k, v) {
    try {
      if (v === null) sessionStorage.removeItem(k);
      else sessionStorage.setItem(k, v);
    } catch (e) {}
  }
  function el(t, c, h) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (h != null) e.innerHTML = h;
    return e;
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function url(t) {
    return mw.util ? mw.util.getUrl(t) : '/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
  }

  function snapshot(key) {
    var o = {},
      i;
    for (i = 0; i < KEYS.length; i++) o[KEYS[i]] = ls(KEYS[i]);
    lset(key, JSON.stringify(o));
  }
  function restore(key) {
    var raw = ls(key);
    if (!raw) return false;
    try {
      var o = JSON.parse(raw),
        i;
      for (i = 0; i < KEYS.length; i++) lset(KEYS[i], o[KEYS[i]] === undefined ? null : o[KEYS[i]]);
    } catch (e) {
      return false;
    }
    lset(key, null);
    return true;
  }
  function debugOn() {
    return ls('mwAdminDebug') === '1';
  }
  function viewMode() {
    return ss(VIEW);
  }

  /* ================== who is an admin ================== */
  var admins = [];
  function api() {
    return new mw.Api();
  }
  function loadAdmins() {
    return api()
      .get({
        action: 'query',
        prop: 'revisions',
        titles: LIST_PAGE,
        rvprop: 'content',
        rvslots: 'main',
        formatversion: 2,
        uselang: 'content'
      })
      .then(
        function (d) {
          var pg = d.query && d.query.pages && d.query.pages[0],
            txt = pg && pg.revisions && pg.revisions[0] && pg.revisions[0].slots.main.content;
          try {
            var a = JSON.parse(txt);
            admins = Array.isArray(a)
              ? a.map(function (x) {
                  return String(x);
                })
              : [];
          } catch (e) {
            admins = [];
          }
          return admins;
        },
        function () {
          admins = [];
          return admins;
        }
      );
  }
  function saveAdmins(list) {
    return api()
      .postWithEditToken({
        action: 'edit',
        title: LIST_PAGE,
        text: JSON.stringify(list),
        summary: 'Admin panel: update admin list',
        contentmodel: 'text'
      })
      .then(function () {
        admins = list;
      });
  }
  function norm(n) {
    return key(n);
  }

  function start() {
    if (isOwner) {
      boot();
      return;
    }
    var c = ss('mwAdminCache');
    if (c) {
      try {
        var o = JSON.parse(c);
        if (Date.now() - o.t < 600000) {
          if (o.ok) boot();
          return;
        }
      } catch (e) {}
    }
    loadAdmins().then(function (list) {
      var ok = list.some(function (n) {
        return norm(n) === me;
      });
      sset('mwAdminCache', JSON.stringify({ t: Date.now(), ok: ok }));
      try {
        console.log('[AdminPanel] not owner. on admin list =', ok);
      } catch (e) {}
      if (ok) boot();
    });
  }

  /* ================== boot ================== */
  var panel, btn, banner, pill;
  function boot() {
    try {
      console.log('[AdminPanel] access granted, building button');
    } catch (e) {}
    injectCss();
    if (viewMode()) {
      showPill();
      return;
    } // viewing as a normal visitor: no admin UI at all
    makeButton();
    if (debugOn()) showBanner();
  }

  function injectCss() {
    if (document.getElementById('mw-adm-css')) return;
    var rules = [
      /* floating button */
      '#mw-adm-btn {',
      '  position: fixed; z-index: 100001; top: 160px; right: 12px;',
      '  display: flex; align-items: center; gap: 6px; padding: 8px 14px;',
      '  border-radius: 999px; border: 1px solid rgba(125, 255, 176, 0.6);',
      '  background: linear-gradient(135deg, #0f2a20, #0a1812); color: #7dffb0;',
      '  font: 800 12px/1 system-ui, sans-serif; letter-spacing: 1.5px; cursor: pointer;',
      '  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5), 0 0 14px rgba(125, 255, 176, 0.25);',
      '  transition: transform 0.15s, box-shadow 0.15s;',
      '}',
      '#mw-adm-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(0, 0, 0, 0.55), 0 0 20px rgba(125, 255, 176, 0.4); }',
      '#mw-adm-btn.is-dbg { border-color: #ff6b78; color: #ff8a94; animation: mwAdmBlink 1.4s ease-in-out infinite; }',
      '@keyframes mwAdmBlink { 50% { box-shadow: 0 0 20px rgba(255, 107, 120, 0.7); } }',
      /* slide-in panel */
      '#mw-adm-panel {',
      '  position: fixed; z-index: 100002; top: 0; right: 0; bottom: 0; width: min(480px, 100vw);',
      '  display: flex; flex-direction: column; color: #e6f0ea; font: 13px/1.5 system-ui, sans-serif;',
      '  background: radial-gradient(circle at 100% 0, rgba(125, 255, 176, 0.1), transparent 45%), #0a110e;',
      '  border-left: 1px solid rgba(125, 255, 176, 0.35);',
      '  box-shadow: -14px 0 50px rgba(0, 0, 0, 0.65);',
      '  transform: translateX(105%); transition: transform 0.28s cubic-bezier(0.3, 0.9, 0.3, 1);',
      '}',
      '#mw-adm-panel.is-open { transform: none; }',
      /* header */
      '.mw-adm-h {',
      '  display: flex; align-items: center; gap: 10px; padding: 14px 16px;',
      '  background: linear-gradient(180deg, #14291f, #0d1b15);',
      '  border-bottom: 1px solid rgba(125, 255, 176, 0.25);',
      '}',
      '.mw-adm-h b { font-size: 15px; color: #7dffb0; letter-spacing: 2px; }',
      '.mw-adm-h small { flex: 1; opacity: 0.6; }',
      '.mw-adm-x {',
      '  cursor: pointer; width: 30px; height: 30px; border: 0; border-radius: 50%;',
      '  background: rgba(255, 255, 255, 0.08); color: #fff; transition: background 0.15s;',
      '}',
      '.mw-adm-x:hover { background: rgba(255, 107, 120, 0.5); }',
      /* tabs */
      '.mw-adm-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.07); }',
      '.mw-adm-tab {',
      '  cursor: pointer; padding: 6px 13px; border-radius: 999px; background: rgba(255, 255, 255, 0.04);',
      '  border: 1px solid rgba(255, 255, 255, 0.14); color: #cfe9dc; font: 700 12px system-ui, sans-serif;',
      '  transition: background 0.15s, color 0.15s;',
      '}',
      '.mw-adm-tab:hover { background: rgba(125, 255, 176, 0.14); }',
      '.mw-adm-tab.is-on { background: #7dffb0; color: #04120b; border-color: #7dffb0; box-shadow: 0 0 14px rgba(125, 255, 176, 0.35); }',
      /* body + section cards */
      '.mw-adm-body { flex: 1; overflow-y: auto; padding: 14px 16px 34px; }',
      '.mw-adm-sec {',
      '  margin: 0 0 14px; padding: 12px 14px; border-radius: 12px;',
      '  background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08);',
      '}',
      '.mw-adm-sec h4 { margin: 0 0 8px; font-size: 11px; letter-spacing: 2.5px; color: #7dffb0; text-transform: uppercase; }',
      '.mw-adm-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }',
      /* buttons + inputs */
      '.mw-adm-b {',
      '  cursor: pointer; padding: 7px 12px; border-radius: 8px; color: #d9fbe8;',
      '  border: 1px solid rgba(125, 255, 176, 0.4); background: rgba(125, 255, 176, 0.08);',
      '  font: 700 12px system-ui, sans-serif; transition: background 0.15s, transform 0.1s;',
      '}',
      '.mw-adm-b:hover { background: rgba(125, 255, 176, 0.22); }',
      '.mw-adm-b:active { transform: scale(0.97); }',
      '.mw-adm-b.red { border-color: rgba(255, 107, 120, 0.55); background: rgba(255, 107, 120, 0.1); color: #ffd0d4; }',
      '.mw-adm-b.red:hover { background: rgba(255, 107, 120, 0.28); }',
      '.mw-adm-b[disabled] { opacity: 0.35; cursor: not-allowed; }',
      '.mw-adm-in {',
      '  flex: 1; min-width: 0; padding: 7px 10px; border-radius: 8px; color: #fff;',
      '  background: #060d0a; border: 1px solid rgba(255, 255, 255, 0.18); font: 13px system-ui, sans-serif;',
      '}',
      '.mw-adm-in:focus { outline: 0; border-color: #7dffb0; box-shadow: 0 0 0 2px rgba(125, 255, 176, 0.2); }',
      '.mw-adm-note { font-size: 11.5px; opacity: 0.7; }',
      '.mw-adm-warn { color: #ffb347; opacity: 1; }',
      /* lists */
      '.mw-adm-list { border: 1px solid rgba(255, 255, 255, 0.09); border-radius: 10px; overflow: hidden; }',
      '.mw-adm-li { display: flex; align-items: center; gap: 8px; padding: 8px 11px; border-bottom: 1px solid rgba(255, 255, 255, 0.06); }',
      '.mw-adm-li:last-child { border: 0; }',
      '.mw-adm-li:nth-child(odd) { background: rgba(255, 255, 255, 0.025); }',
      '.mw-adm-li a { color: #8ad8ff; text-decoration: none; font-weight: 600; }',
      '.mw-adm-li a:hover { text-decoration: underline; }',
      '.mw-adm-li .m { margin-left: auto; font-size: 11px; opacity: 0.6; text-align: right; }',
      '.mw-adm-tag { padding: 2px 8px; border-radius: 99px; background: #1f7a4d; color: #fff; font-size: 10px; font-weight: 800; letter-spacing: 1px; }',
      '.mw-adm-tag.off { background: #555; }',
      /* debug banner + view-as pill */
      '#mw-adm-banner {',
      '  position: fixed; z-index: 100003; top: 0; left: 50%; transform: translateX(-50%);',
      '  display: flex; align-items: center; gap: 10px; padding: 6px 16px; border-radius: 0 0 12px 12px;',
      '  background: #ff6b78; color: #1a0306; font: 800 11px/1.2 system-ui, sans-serif; letter-spacing: 1.5px;',
      '  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);',
      '}',
      '#mw-adm-banner button, #mw-adm-pill button {',
      '  cursor: pointer; border: 0; border-radius: 99px; padding: 3px 11px;',
      '  background: #1a0306; color: #fff; font: 800 11px system-ui, sans-serif;',
      '}',
      '#mw-adm-pill {',
      '  position: fixed; z-index: 100003; top: 160px; right: 12px; display: flex; align-items: center; gap: 8px;',
      '  padding: 7px 13px; border-radius: 999px; background: #151b30; color: #cde;',
      '  border: 1px solid #8ad8ff; font: 700 11px system-ui, sans-serif; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);',
      '}',
      /* broadcast tab + small polish */
      '.mw-adm-sec { transition: border-color 0.15s; }',
      '.mw-adm-sec:hover { border-color: rgba(125, 255, 176, 0.22); }',
      '.mw-adm-b.pri { background: #7dffb0; color: #04120b; border-color: #7dffb0; }',
      '.mw-adm-b.pri:hover { background: #a6ffcb; }',
      'textarea.mw-adm-in { width: 100%; min-height: 84px; resize: vertical; box-sizing: border-box; font: 13px system-ui, sans-serif; }',
      '.mw-adm-bcwrap { padding: 12px 10px; border-radius: 10px; background: #1b2026; overflow: hidden; }',
      '.mw-adm-bcwrap .mw-bc-strip { font-size: 15px; }',
      '.mw-adm-bcwrap .mw-bc-pfp { width: 28px; height: 28px; font-size: 13px; }',
      'html.mw-adm-outline * { outline: 1px solid rgba(125, 255, 176, 0.35) !important; }',
      '.mw-adm-pre {',
      '  padding: 10px; border-radius: 8px; background: #060d0a; border: 1px solid rgba(255, 255, 255, 0.08);',
      '  font: 11px/1.5 monospace; white-space: pre-wrap; word-break: break-all;',
      '}'
    ];
    var s = el('style');
    s.id = 'mw-adm-css';
    s.textContent = rules.join('\n');
    document.head.appendChild(s);
  }

  /* ================== button + panel ================== */
  function makeButton() {
    btn = el('button', debugOn() ? 'is-dbg' : '', 'ADMIN');
    btn.id = 'mw-adm-btn';
    btn.type = 'button';
    btn.title = 'Admin panel (only you can see this)';
    try {
      var p = JSON.parse(ls(POS) || 'null');
      if (p) {
        btn.style.top = p.t + 'px';
        btn.style.right = 'auto';
        btn.style.left = p.l + 'px';
      }
    } catch (e) {}
    var moved = false;
    btn.addEventListener('mousedown', function (e) {
      var sx = e.clientX,
        sy = e.clientY,
        r = btn.getBoundingClientRect(),
        ox = r.left,
        oy = r.top;
      moved = false;
      function mv(ev) {
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 5) moved = true;
        if (!moved) return;
        btn.style.left = Math.max(0, ox + ev.clientX - sx) + 'px';
        btn.style.top = Math.max(0, oy + ev.clientY - sy) + 'px';
        btn.style.right = 'auto';
      }
      function up() {
        document.removeEventListener('mousemove', mv);
        document.removeEventListener('mouseup', up);
        if (moved)
          lset(
            POS,
            JSON.stringify({ t: parseInt(btn.style.top, 10), l: parseInt(btn.style.left, 10) })
          );
      }
      document.addEventListener('mousemove', mv);
      document.addEventListener('mouseup', up);
    });
    btn.addEventListener('click', function () {
      if (!moved) openPanel();
    });
    document.body.appendChild(btn);
  }
  var tabs = [
      ['over', 'Overview'],
      ['bc', 'Broadcast'],
      ['mods', 'Lua modules'],
      ['dbg', 'Debug'],
      ['view', 'View as']
    ],
    cur = 'over';
  function openPanel() {
    if (!panel) {
      panel = el('div');
      panel.id = 'mw-adm-panel';
      panel.innerHTML =
        '<div class="mw-adm-h"><b>ADMIN PANEL</b><small>' +
        esc(user) +
        (isOwner ? ' (owner)' : ' (admin)') +
        '</small><button class="mw-adm-x" type="button">&#10005;</button></div><div class="mw-adm-tabs">' +
        '</div><div class="mw-adm-body"></div>';
      panel.querySelector('.mw-adm-x').onclick = function () {
        panel.classList.remove('is-open');
      };
      document.body.appendChild(panel);
      if (isOwner) tabs.splice(4, 0, ['admins', 'Admins']);
      var tb = panel.querySelector('.mw-adm-tabs');
      tabs.forEach(function (t) {
        var b = el('button', 'mw-adm-tab', t[1]);
        b.type = 'button';
        b.setAttribute('data-t', t[0]);
        b.onclick = function () {
          show(t[0]);
        };
        tb.appendChild(b);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') panel.classList.remove('is-open');
      });
    }
    panel.classList.add('is-open');
    show(cur);
  }
  function show(t) {
    cur = t;
    var bs = panel.querySelectorAll('.mw-adm-tab'),
      i;
    for (i = 0; i < bs.length; i++)
      bs[i].className = 'mw-adm-tab' + (bs[i].getAttribute('data-t') === t ? ' is-on' : '');
    var body = panel.querySelector('.mw-adm-body');
    body.innerHTML = '';
    ({ over: tOver, bc: tBc, mods: tMods, dbg: tDbg, admins: tAdmins, view: tView })[t](body);
  }
  function sec(body, title) {
    var s = el('div', 'mw-adm-sec', '<h4>' + title + '</h4>');
    body.appendChild(s);
    return s;
  }
  function button(parent, label, fn, cls) {
    var b = el('button', 'mw-adm-b ' + (cls || ''), label);
    b.type = 'button';
    b.onclick = fn;
    parent.appendChild(b);
    return b;
  }

  /* ---------- Broadcast ---------- */
  var bcUnsub = null;
  function tBc(body) {
    var B = window.mwBroadcast;
    if (!B) {
      sec(body, 'Broadcast').appendChild(
        el('div', 'mw-adm-note mw-adm-warn', 'Broadcast is not loaded on this page.')
      );
      return;
    }
    if (bcUnsub) bcUnsub();

    var live = sec(body, 'Live now');
    var box = el('div');
    live.appendChild(box);
    function drawLive() {
      box.innerHTML = '';
      var m = B.current();
      if (!m) {
        box.appendChild(el('div', 'mw-adm-note', 'Nothing is live.'));
        return;
      }
      var left = Math.max(0, Math.ceil((Date.parse(m.until) - Date.now()) / 1000));
      var wrap = el('div', 'mw-adm-bcwrap');
      wrap.appendChild(B.strip(m, false));
      box.appendChild(wrap);
      box.appendChild(el('div', 'mw-adm-note', 'about ' + fmtLeft(left) + ' left'));
      var row = el('div', 'mw-adm-row');
      button(
        row,
        'Clear now',
        function () {
          B.clear().then(function () {
            toast('Broadcast cleared');
          }, fail);
        },
        'red'
      );
      box.appendChild(row);
    }
    function fmtLeft(s) {
      return s >= 3600 ? Math.round(s / 360) / 10 + ' h' : s >= 60 ? Math.ceil(s / 60) + ' min' : s + ' s';
    }
    bcUnsub = B.onChange(drawLive);
    drawLive();

    var c = sec(body, 'Send a message');
    var ta = el('textarea', 'mw-adm-in');
    ta.placeholder = 'Type the message everyone will see...';
    ta.maxLength = 300;
    c.appendChild(ta);

    var r = el('div', 'mw-adm-row');
    r.appendChild(el('span', 'mw-adm-note', 'Stays up for'));
    var num = el('input', 'mw-adm-in');
    num.type = 'number';
    num.min = 1;
    num.value = 1;
    num.style.cssText = 'flex:0 0 76px';
    var unit = el('select', 'mw-adm-in', '<option value="1">seconds</option><option value="60" selected>minutes</option><option value="3600">hours</option>');
    unit.style.cssText = 'flex:0 0 110px';
    r.appendChild(num);
    r.appendChild(unit);
    c.appendChild(r);

    var go = el('div', 'mw-adm-row');
    var sendBtn = button(
      go,
      'Send',
      function () {
        var t = ta.value.trim();
        if (!t) {
          toast('Type a message first');
          return;
        }
        var secs = (parseFloat(num.value) || 1) * parseInt(unit.value, 10);
        sendBtn.disabled = true;
        B.send(t, secs).then(
          function () {
            sendBtn.disabled = false;
            ta.value = '';
            toast('Sent');
          },
          function (e) {
            sendBtn.disabled = false;
            fail(e);
          }
        );
      },
      'pri'
    );
    c.appendChild(go);
    c.appendChild(
      el('div', 'mw-adm-note', 'Shows your profile picture and username. Visitors see it in about 4 seconds.')
    );
    function fail(e) {
      toast('Failed: ' + (e && e.message ? e.message : e));
    }
  }

  /* ---------- Overview ---------- */
  function tOver(body) {
    var s = sec(body, 'This page'),
      c = mw.config;
    s.appendChild(
      el(
        'div',
        'mw-adm-pre',
        'page: ' +
          esc(c.get('wgPageName')) +
          '\nnamespace: ' +
          c.get('wgNamespaceNumber') +
          '\nrevision: ' +
          c.get('wgCurRevisionId') +
          '\naction: ' +
          c.get('wgAction') +
          '\ngroups: ' +
          esc((c.get('wgUserGroups') || []).join(', ')) +
          '\nskin: ' +
          esc(c.get('skin') || '')
      )
    );
    var h = sec(body, 'Status');
    h.innerHTML +=
      '<div class="mw-adm-li"><span>Debug mode</span><span class="m"><span class="mw-adm-tag ' +
      (debugOn() ? '' : 'off') +
      '">' +
      (debugOn() ? 'ON' : 'OFF') +
      '</span></span></div>' +
      '<div class="mw-adm-li"><span>Role</span><span class="m">' +
      (isOwner ? 'Owner' : 'Admin') +
      '</span></div>' +
      '<div class="mw-adm-li"><span>Hunt API loaded</span><span class="m">' +
      (window.mwHuntAPI ? 'yes' : 'no') +
      '</span></div>' +
      '<div class="mw-adm-li"><span>Theme API loaded</span><span class="m">' +
      (window.mwThemeAPI ? 'yes' : 'no') +
      '</span></div>';
    var q = sec(body, 'Quick links'),
      r = el('div', 'mw-adm-row');
    q.appendChild(r);
    [
      ['Christmas Scavenger Hunt', 'Christmas Scavenger Hunt'],
      ['Recent changes', 'Special:RecentChanges'],
      ['All modules', 'Special:AllPages?namespace=828'],
      ['Admin list page', LIST_PAGE]
    ].forEach(function (l) {
      var a = el('a', 'mw-adm-b', l[0]);
      a.href = url(l[1]);
      a.style.textDecoration = 'none';
      r.appendChild(a);
    });
  }

  /* ---------- Lua modules ---------- */
  var modCache = null;
  function tMods(body) {
    var top = sec(body, 'Active Lua modules'),
      row = el('div', 'mw-adm-row');
    top.appendChild(row);
    var inp = el('input', 'mw-adm-in');
    inp.placeholder = 'Filter modules...';
    row.appendChild(inp);
    var only = el('label', 'mw-adm-note', '<input type="checkbox" checked> active only');
    row.appendChild(only);
    button(row, 'Refresh', function () {
      modCache = null;
      tMods(((body.innerHTML = ''), body));
    });
    var out = el('div', 'mw-adm-list', '<div class="mw-adm-li">Loading modules...</div>');
    body.appendChild(out);
    var note = el(
      'div',
      'mw-adm-note',
      'Active = the module is used by at least one page (via #invoke or require). Counts come from ' +
        'the wiki API.'
    );
    body.appendChild(note);
    function draw() {
      var q = inp.value.toLowerCase(),
        act = only.querySelector('input').checked,
        h = '',
        n = 0;
      modCache.forEach(function (m) {
        if (act && !m.used) return;
        if (q && m.name.toLowerCase().indexOf(q) < 0) return;
        n++;
        h +=
          '<div class="mw-adm-li"><span class="mw-adm-tag ' +
          (m.used ? '' : 'off') +
          '">' +
          (m.used ? 'ACTIVE' : 'UNUSED') +
          '</span><a href="' +
          url('Module:' + m.name) +
          '">' +
          esc(m.name) +
          '</a><span class="m">' +
          (m.used
            ? m.used +
              (m.more ? '+' : '') +
              ' page' +
              (m.used === 1 ? '' : 's') +
              '<br>' +
              esc(m.sample.slice(0, 2).join(', '))
            : '') +
          '</span></div>';
      });
      out.innerHTML = h || '<div class="mw-adm-li">No modules match.</div>';
      note.textContent =
        n +
        ' shown of ' +
        modCache.length +
        ' modules. Active = used by at least one page (#invoke or require).';
    }
    inp.oninput = function () {
      if (modCache) draw();
    };
    only.querySelector('input').onchange = function () {
      if (modCache) draw();
    };
    if (modCache) {
      draw();
      return;
    }
    var names = [];
    (function page(cont) {
      var p = {
        action: 'query',
        list: 'allpages',
        apnamespace: 828,
        aplimit: 'max',
        formatversion: 2
      };
      if (cont) p.apcontinue = cont;
      api()
        .get(p)
        .then(
          function (d) {
            (d.query.allpages || []).forEach(function (x) {
              if (!/\/(doc|sandbox|testcases)$/i.test(x.title))
                names.push(x.title.replace(/^Module:/, ''));
            });
            if (d.continue && d.continue.apcontinue) page(d.continue.apcontinue);
            else usage();
          },
          function () {
            out.innerHTML =
              '<div class="mw-adm-li mw-adm-warn">Could not load modules from the API.</div>';
          }
        );
    })();
    function usage() {
      var map = {};
      names.forEach(function (n) {
        map[n] = { name: n, used: 0, more: false, sample: [] };
      });
      var i = 0,
        batches = [];
      while (i < names.length) {
        batches.push(names.slice(i, i + 40));
        i += 40;
      }
      (function next(bi) {
        if (bi >= batches.length) {
          modCache = names
            .map(function (n) {
              return map[n];
            })
            .sort(function (a, b) {
              return b.used - a.used || (a.name < b.name ? -1 : 1);
            });
          draw();
          return;
        }
        (function go(cont) {
          var p = {
            action: 'query',
            prop: 'transcludedin',
            titles: batches[bi]
              .map(function (n) {
                return 'Module:' + n;
              })
              .join('|'),
            tilimit: 'max',
            tishow: '',
            formatversion: 2
          };
          delete p.tishow;
          if (cont) p.ticontinue = cont;
          api()
            .get(p)
            .then(
              function (d) {
                ((d.query && d.query.pages) || []).forEach(function (pg) {
                  var m = map[pg.title.replace(/^Module:/, '')];
                  if (!m) return;
                  (pg.transcludedin || []).forEach(function (t) {
                    m.used++;
                    if (m.sample.length < 3) m.sample.push(t.title);
                  });
                });
                if (d.continue && d.continue.ticontinue) go(d.continue.ticontinue);
                else next(bi + 1);
              },
              function () {
                next(bi + 1);
              }
            );
        })();
      })(0);
    }
  }

  /* ---------- Debug mode ---------- */
  function huntState() {
    try {
      return JSON.parse(ls('mwHuntXmas26')) || {};
    } catch (e) {
      return {};
    }
  }
  function setHunt(n, done) {
    var items = (window.mwHuntAPI && window.mwHuntAPI.items) || [],
      st = huntState(),
      i;
    st.found = {};
    for (i = 0; i < n && i < items.length; i++) st.found[items[i].id] = Date.now();
    st.started = 1;
    st.t0 = st.t0 || Date.now() - 300000;
    st.done = done ? Date.now() : 0;
    st.time = done ? 300000 : 0;
    st.score = n * 100;
    st.ach = st.ach || {};
    st.hints = st.hints || {};
    lset('mwHuntXmas26', JSON.stringify(st));
  }
  function enableDebug() {
    if (!ls(SNAP)) snapshot(SNAP);
    lset('mwAdminDebug', '1');
  }
  function disableDebug() {
    restore(SNAP);
    lset('mwAdminDebug', null);
    document.documentElement.classList.remove('mw-adm-outline');
    location.reload();
  }
  function tDbg(body) {
    var m = sec(body, 'Debug mode');
    if (!debugOn()) {
      m.appendChild(
        el(
          'div',
          'mw-adm-note',
          'Turn this on to use the cheats and previews. Before anything changes, your current hunt ' +
            'progress, theme and settings are saved. Turning debug off restores all of it exactly as it was.'
        )
      );
      var r = el('div', 'mw-adm-row');
      m.appendChild(r);
      button(r, 'Turn debug mode ON', function () {
        enableDebug();
        location.reload();
      });
      return;
    }
    var r2 = el('div', 'mw-adm-row');
    m.appendChild(r2);
    button(r2, 'Turn debug OFF and restore everything', disableDebug, 'red');
    m.appendChild(
      el(
        'div',
        'mw-adm-note mw-adm-warn',
        'Debug is ON. Everything below is temporary and is undone when you turn debug off.'
      )
    );

    var h = window.mwHuntAPI,
      hs = sec(body, 'Scavenger hunt cheats'),
      r3 = el('div', 'mw-adm-row');
    hs.appendChild(r3);
    button(r3, 'Unlock Golden theme', function () {
      lset('mwHuntGolden', '1');
      toast('Golden theme unlocked (temporary)');
    });
    button(r3, 'Equip Golden', function () {
      lset('mwHuntGolden', '1');
      lset('mwStyle1', JSON.stringify({ christmas: 'golden' }));
      location.reload();
    });
    button(r3, 'Complete hunt (12/12)', function () {
      setHunt(12, true);
      location.reload();
    });
    var r4 = el('div', 'mw-adm-row');
    hs.appendChild(r4);
    var rng = el('input', 'mw-adm-in');
    rng.type = 'range';
    rng.min = 0;
    rng.max = 12;
    rng.value = Math.min(12, Object.keys(huntState().found || {}).length);
    var lab = el('span', 'mw-adm-note', rng.value + ' / 12');
    rng.oninput = function () {
      lab.textContent = rng.value + ' / 12';
    };
    r4.appendChild(rng);
    r4.appendChild(lab);
    button(r4, 'Set', function () {
      setHunt(parseInt(rng.value, 10), false);
      location.reload();
    });
    var r5 = el('div', 'mw-adm-row');
    hs.appendChild(r5);
    button(r5, 'Reveal presents on this page', function () {
      if (h) {
        h.revealHere(true);
        toast(h.hiddenHere() + ' present(s) on this page');
      } else toast('Hunt script not loaded');
    });
    button(r5, 'Collect all on this page', function () {
      if (h) h.findHere();
    });
    button(
      r5,
      'Reset hunt',
      function () {
        lset('mwHuntXmas26', null);
        location.reload();
      },
      'red'
    );
    if (h) {
      var w = el('div', 'mw-adm-list');
      h.items.forEach(function (it) {
        var f = (huntState().found || {})[it.id];
        w.innerHTML +=
          '<div class="mw-adm-li"><span class="mw-adm-tag ' +
          (f ? '' : 'off') +
          '">' +
          (f ? 'FOUND' : 'MISSING') +
          '</span><span>' +
          esc(it.name) +
          '</span><span class="m"><a href="' +
          url(it.page || h.huntPage) +
          '">' +
          esc(it.page || '') +
          '</a></span></div>';
      });
      hs.appendChild(el('div', 'mw-adm-note', 'Where every present hides:'));
      hs.appendChild(w);
    }

    var an = sec(body, 'Animation previews'),
      r6 = el('div', 'mw-adm-row');
    an.appendChild(r6);
    button(r6, 'Finale (Golden Ticket)', function () {
      if (h) h.previewFinale();
      else toast('Hunt script not loaded');
    });
    button(r6, 'Find animation', function () {
      if (h) h.previewFind('star');
    });
    button(r6, 'Achievement toast', function () {
      if (h) h.previewAch('Combo Elf');
    });
    button(r6, 'Radar ping', function () {
      if (h) h.previewRadar();
    });
    button(r6, 'Toast stack x4', function () {
      if (h)
        for (var i = 1; i <= 4; i++)
          (function (k) {
            setTimeout(function () {
              h.previewAch('Test ' + k);
            }, k * 300);
          })(i);
    });
    var th = sec(body, 'Preview a theme (not saved, refresh to undo)'),
      r7 = el('div', 'mw-adm-row');
    th.appendChild(r7);
    if (window.mwThemeAPI)
      window.mwThemeAPI.themes.forEach(function (t) {
        button(r7, t.name, function () {
          window.mwThemeAPI.apply(t.id);
        });
      });
    else r7.innerHTML = '<span class="mw-adm-note">Theme picker not loaded</span>';

    var ui = sec(body, 'Layout tools'),
      r8 = el('div', 'mw-adm-row');
    ui.appendChild(r8);
    button(r8, 'Toggle element outlines', function () {
      document.documentElement.classList.toggle('mw-adm-outline');
    });
    button(r8, 'Toggle reduce animations', function () {
      document.documentElement.classList.toggle('mw-no-anim');
    });
  }
  function toast(t) {
    if (window.mwHuntAPI) window.mwHuntAPI.toast('<span><b>' + esc(t) + '</b></span>', 'is-ach');
    else alert(t);
  }
  function showBanner() {
    banner = el('div', '', 'DEBUG MODE <button type="button">Exit and restore</button>');
    banner.id = 'mw-adm-banner';
    banner.querySelector('button').onclick = disableDebug;
    document.body.appendChild(banner);
  }

  /* ---------- Admins (owner only) ---------- */
  function tAdmins(body) {
    var s = sec(body, 'Admins'),
      list = el('div', 'mw-adm-list', '<div class="mw-adm-li">Loading...</div>');
    s.appendChild(list);
    var add = el('div', 'mw-adm-row'),
      inp = el('input', 'mw-adm-in');
    inp.placeholder = 'Username to add';
    add.appendChild(inp);
    var msg = el('div', 'mw-adm-note');
    body.appendChild(add);
    body.appendChild(msg);
    function draw() {
      list.innerHTML =
        '<div class="mw-adm-li"><b>' +
        esc(user) +
        '</b><span class="mw-adm-tag">OWNER</span></div>';
      admins.forEach(function (n) {
        var li = el(
          'div',
          'mw-adm-li',
          '<span>' + esc(n) + '</span><span class="mw-adm-tag">ADMIN</span>'
        );
        var rm = el('button', 'mw-adm-b red', 'Remove');
        rm.type = 'button';
        rm.style.marginLeft = 'auto';
        rm.onclick = function () {
          saveAdmins(
            admins.filter(function (x) {
              return x !== n;
            })
          ).then(draw, function () {
            msg.textContent = 'Could not save (do you have edit rights on ' + LIST_PAGE + '?)';
          });
        };
        li.appendChild(rm);
        list.appendChild(li);
      });
    }
    button(add, 'Add admin', function () {
      var n = inp.value.replace(/_/g, ' ').trim();
      if (!n) return;
      if (
        norm(n) === OWNER ||
        admins.some(function (x) {
          return norm(x) === norm(n);
        })
      ) {
        msg.textContent = 'Already an admin.';
        return;
      }
      msg.textContent = 'Checking user...';
      api()
        .get({ action: 'query', list: 'users', ususers: n, formatversion: 2 })
        .then(function (d) {
          var u = d.query.users[0];
          if (!u || u.missing || u.invalid) {
            msg.textContent = 'That user does not exist.';
            return;
          }
          return saveAdmins(admins.concat([u.name])).then(function () {
            msg.textContent = u.name + ' added. They see the panel on their next page load.';
            inp.value = '';
            draw();
          });
        })
        .then(null, function () {
          msg.textContent = 'Could not save. Check you can edit ' + LIST_PAGE + '.';
        });
    });
    body.appendChild(
      el(
        'div',
        'mw-adm-note',
        'The list is stored on the wiki page <b>' +
          esc(LIST_PAGE) +
          '</b>. Protect that page so only wiki admins can edit it. Admins can use Lua module view, debug ' +
          'and view-as, but only you can manage this list.'
      )
    );
    loadAdmins().then(draw);
  }

  /* ---------- View as a normal person ---------- */
  function tView(body) {
    var s = sec(body, 'View the wiki as a normal visitor');
    s.appendChild(
      el(
        'div',
        'mw-adm-note',
        'Hides every admin tool and ignores debug cheats, so you see exactly what a regular player ' +
          'sees. Only this browser tab is affected. A small bar lets you come back.'
      )
    );
    var r = el('div', 'mw-adm-row');
    s.appendChild(r);
    button(r, 'View as normal visitor', function () {
      sset(VIEW, '1');
      location.reload();
    });
    var s2 = sec(body, 'View as a brand-new visitor');
    s2.appendChild(
      el(
        'div',
        'mw-adm-note',
        'Same as above, and also hides YOUR hunt progress, Golden theme and saved theme so it looks ' +
          'like a first visit. Your real data is saved first and restored when you exit.'
      )
    );
    var r2 = el('div', 'mw-adm-row');
    s2.appendChild(r2);
    button(r2, 'View as new visitor', function () {
      snapshot(VSNAP);
      KEYS.forEach(function (k) {
        lset(k, null);
      });
      lset(VSNAP, ls(VSNAP));
      sset(VIEW, '2');
      location.reload();
    });
  }
  function showPill() {
    pill = el(
      'div',
      '',
      'Viewing as ' +
        (viewMode() === '2' ? 'a new visitor' : 'a normal visitor') +
        ' <button type="button">Exit</button>'
    );
    pill.id = 'mw-adm-pill';
    pill.querySelector('button').onclick = function () {
      if (viewMode() === '2') restore(VSNAP);
      sset(VIEW, null);
      location.reload();
    };
    document.body.appendChild(pill);
  }

  function go() {
    var run = function () {
      if (document.body) start();
      else document.addEventListener('DOMContentLoaded', start);
    };
    if (mw.loader && mw.loader.using) {
      mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(run, run);
    } else {
      run();
    }
  }
  go();
})();

/* ===================================================================
   GLOBAL BROADCAST (viewer side). Admins send it from the Admin Panel, Broadcast tab.
   The message lives on MediaWiki:Custom-Broadcast. Visitors see it within a few seconds.
   =================================================================== */
(function () {
  'use strict';
  var PAGE = 'MediaWiki:Custom-Broadcast';
  var FAST_MS = 4000; /* while the visitor is active */
  var SLOW_MS = 30000; /* after 2 minutes of no mouse or keys */
  var IDLE_MS = 120000;
  var shownId = null,
    bar = null,
    lastRev = 0,
    lastActive = Date.now(),
    currentMsg = null,
    listeners = [];

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function css() {
    if (document.getElementById('mw-bc-css')) return;
    var s = el('style');
    s.id = 'mw-bc-css';
    s.textContent = [
      '#mw-bc-bar{position:fixed;z-index:100010;top:0;left:50%;width:max-content;max-width:min(920px,96vw);transform:translate(-50%,-120%);transition:transform .45s cubic-bezier(.2,.9,.3,1);padding:0 0 0 0}',
      '#mw-bc-bar.is-on{transform:translate(-50%,10px)}',
      '.mw-bc-strip{display:flex;align-items:center;gap:10px;padding:8px 16px 8px 9px;border-radius:999px;background:rgba(14,14,18,.82);backdrop-filter:blur(6px);box-shadow:0 10px 30px rgba(0,0,0,.5);font-family:"Source Sans Pro","Segoe UI",system-ui,sans-serif;font-weight:800;font-size:20px;line-height:1.2;color:#fff}',
      '.mw-bc-pfp{flex:none;width:36px;height:36px;border-radius:50%;object-fit:cover;background:#2b2f3a;border:2px solid rgba(255,255,255,.85);display:grid;place-items:center;font-size:16px;color:#fff;overflow:hidden}',
      '.mw-bc-name{color:#ff4d4d;white-space:nowrap}',
      '.mw-bc-name,.mw-bc-text{text-shadow:-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000,1px 1px 0 #000,0 2px 5px rgba(0,0,0,.8)}',
      '.mw-bc-text{word-break:break-word}',
      '#mw-bc-x{flex:none;margin-left:4px;cursor:pointer;border:0;background:rgba(255,255,255,.14);color:#fff;width:22px;height:22px;border-radius:50%;font:700 11px system-ui;line-height:22px;padding:0}',
      '#mw-bc-x:hover{background:rgba(255,255,255,.3)}',
      '@media(max-width:600px){.mw-bc-strip{font-size:15px;border-radius:18px}}'
    ].join('\n');
    document.head.appendChild(s);
  }
  /* one message line: avatar, red name, message. Used by the banner and the Admin Panel preview. */
  function strip(m, dismissable) {
    css();
    var row = el('div', 'mw-bc-strip');
    var by = m.by || 'Admin';
    var pfp;
    if (m.avatar) {
      pfp = el('img', 'mw-bc-pfp');
      pfp.alt = '';
      pfp.src = m.avatar;
      pfp.onerror = function () {
        var f = el('div', 'mw-bc-pfp', by.charAt(0).toUpperCase());
        if (pfp.parentNode) pfp.parentNode.replaceChild(f, pfp);
      };
    } else {
      pfp = el('div', 'mw-bc-pfp', by.charAt(0).toUpperCase());
    }
    row.appendChild(pfp);
    row.appendChild(el('span', 'mw-bc-name', by + ':'));
    row.appendChild(el('span', 'mw-bc-text', m.text));
    if (dismissable) {
      var x = el('button', '', '✕');
      x.id = 'mw-bc-x';
      x.title = 'Dismiss';
      x.onclick = function () {
        store('mwBcSeen', String(m.id));
        hide();
      };
      row.appendChild(x);
    }
    return row;
  }
  function fire() {
    listeners.forEach(function (fn) {
      try {
        fn(currentMsg);
      } catch (e) {}
    });
  }
  function hide() {
    if (bar) bar.classList.remove('is-on');
  }
  function show(m) {
    css();
    if (!bar) {
      bar = el('div');
      bar.id = 'mw-bc-bar';
      document.body.appendChild(bar);
    }
    bar.className = '';
    bar.innerHTML = '';
    bar.appendChild(strip(m, true));
    void bar.offsetWidth;
    bar.className = 'is-on';
    shownId = m.id;
  }
  function apply(m) {
    var live = m && m.id && m.text && (!m.until || Date.parse(m.until) > Date.now());
    currentMsg = live ? m : null;
    fire();
    if (!live) {
      shownId = null;
      hide();
      return;
    }
    if (String(store('mwBcSeen')) === String(m.id)) return;
    if (shownId !== m.id) show(m);
  }
  function parse(text) {
    try {
      var d = JSON.parse(text);
      return d && typeof d === 'object' ? d : null;
    } catch (e) {
      return null;
    }
  }
  /* step 1 asks only for the revision number (a few bytes). step 2 reads the text only when it changed. */
  function poll() {
    return new mw.Api()
      .get({ action: 'query', prop: 'revisions', rvprop: 'ids', titles: PAGE, formatversion: 2, maxage: 0, smaxage: 0, _: Date.now() })
      .then(function (r) {
        var p = r.query.pages[0];
        var rev = p && p.revisions && p.revisions[0] ? p.revisions[0].revid : 0;
        if (rev === lastRev) {
          if (currentMsg && Date.parse(currentMsg.until) <= Date.now()) apply(null);
          return;
        }
        lastRev = rev;
        if (!rev) return apply(null);
        return new mw.Api()
          .get({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', revids: rev, formatversion: 2 })
          .then(function (d) {
            var q = d.query.pages[0];
            var txt = q && q.revisions && q.revisions[0].slots.main.content;
            apply(txt ? parse(txt) : null);
          });
      });
  }
  function loop() {
    if (!document.hidden) poll();
    setTimeout(loop, Date.now() - lastActive > IDLE_MS ? SLOW_MS : FAST_MS);
  }
  function write(obj, note) {
    return new mw.Api().postWithEditToken({
      action: 'edit',
      title: PAGE,
      text: JSON.stringify(obj),
      summary: note,
      watchlist: 'nochange',
      contentmodel: 'text'
    });
  }
  /* the sender's Fandom profile picture: from the page header first, then the Fandom avatar service */
  function myAvatar() {
    var fix = function (u) {
      return String(u || '').replace(/scale-to-width-down\/\d+/, 'scale-to-width-down/120');
    };
    var img = document.querySelector(
      '.wds-avatar img, img.wds-avatar__image, .global-navigation__avatar img, #global-navigation img[src*="avatar"], .fandom-sticky-header img[src*="avatar"]'
    );
    if (img && /^https?:/.test(img.src)) return Promise.resolve(fix(img.src));
    var id = mw.config.get('wgUserId');
    if (!id || !window.fetch) return Promise.resolve('');
    return fetch('https://services.fandom.com/user-attribute/user/' + id + '/attr/avatar', { credentials: 'omit' })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        return fix(j && j.value);
      })
      .catch(function () {
        return '';
      });
  }

  /* the part the Admin Panel uses */
  window.mwBroadcast = {
    strip: strip,
    current: function () {
      return currentMsg;
    },
    onChange: function (fn) {
      listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (f) {
          return f !== fn;
        });
      };
    },
    send: function (text, seconds) {
      var sec = Math.max(5, Math.min(86400, Math.round(seconds) || 60));
      return myAvatar().then(function (avatar) {
        var obj = {
          id: Date.now(),
          text: String(text).slice(0, 300),
          until: new Date(Date.now() + sec * 1000).toISOString(),
          by: mw.config.get('wgUserName'),
          avatar: avatar
        };
        return write(obj, 'Broadcast').then(function () {
          store('mwBcSeen', '');
          apply(obj);
          return obj;
        });
      });
    },
    clear: function () {
      return write({}, 'Clear broadcast').then(function () {
        apply(null);
      });
    }
  };

  mw.loader.using(['mediawiki.api']).then(function () {
    loop();
    ['mousemove', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
      window.addEventListener(
        ev,
        function () {
          lastActive = Date.now();
        },
        { passive: true }
      );
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        lastActive = Date.now();
        poll();
      }
    });
  });
})();