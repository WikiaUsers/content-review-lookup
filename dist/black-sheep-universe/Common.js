/* =========================================================================
   BLACK SHEEP UNIVERSE · MediaWiki:Common.js
   Optional interactive enhancements. The wiki is fully readable, navigable
   and editable without this script. ES5 only; jQuery and mw APIs.
   Namespace: bsu (window.BSU, body.bsu-*, data-bsu-*, localStorage bsu-*)
   -------------------------------------------------------------------------
   CONTENTS
   00  Guard, environment checks and shared helpers
   01  Configuration (feature switches, registries, mappings)
   02  Editorial toolbar
   03  Page creation dialog
   04  Back-to-top control
   05  Reading progress indicator
   06  Section permalinks (and contents highlighting)
   07  Spoiler disclosure
   08  Navigation box enhancement
   09  Tables: horizontal scroll wrapper and opt-in filtering
   10  Code copy
   11  Reader preference dock
   12  Scroll-triggered reveal
   13  Float guard
   14  Image arrival
   15  Pointer-responsive effects
   16  Animated counters and text effects
   17  Ambient visual layer
   18  Page classification, accent and active navigation
   19  Dynamic header subtitle
   20  Article closing line
   21  Theme transition
   22  Asset fallback detection
   23  Idle-state dimming
   24  Tabs and accordions
   25  Dropdown hover intent (keeps native menus from slipping shut)
   26  Boot
   ========================================================================= */
/* jshint esversion: 5, browser: true, jquery: true */
/* global mediaWiki */
;(function (window, document, $, mw) {
  'use strict';

  /* =======================================================================
     00  GUARD, ENVIRONMENT CHECKS AND SHARED HELPERS
     ======================================================================= */
  if (window.BSU && window.BSU.loaded) { return; }
  if (!$ || !mw || !mw.config) { return; }

  var BSU = window.BSU = window.BSU || {};
  BSU.loaded = true;
  BSU.version = '1.0.0';

  var body = document.body;
  var html = document.documentElement;
  var conf = mw.config.get([
    'wgPageName', 'wgTitle', 'wgNamespaceNumber', 'wgCategories', 'wgUserName',
    'wgUserGroups', 'wgArticlePath', 'wgScript', 'wgIsMainPage', 'wgAction',
    'wgServer', 'skin'
  ]);
  var supports = {
    io: typeof window.IntersectionObserver === 'function',
    mo: typeof window.MutationObserver === 'function',
    raf: typeof window.requestAnimationFrame === 'function',
    clipboard: !!(navigator.clipboard && navigator.clipboard.writeText),
    finePointer: !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches),
    canvas: !!document.createElement('canvas').getContext
  };
  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function each(list, fn) {
    for (var i = 0; i < list.length; i++) { fn(list[i], i); }
  }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          if (k === 'className') { node.className = attrs[k]; }
          else { node.setAttribute(k, attrs[k]); }
        }
      }
    }
    if (text !== undefined && text !== null) { node.appendChild(document.createTextNode(text)); }
    return node;
  }
  function debounce(fn, wait) {
    var t;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }
  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) { return; }
      queued = true;
      var run = function () { queued = false; fn(); };
      if (supports.raf) { window.requestAnimationFrame(run); } else { setTimeout(run, 16); }
    };
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function wikiEncode(title) {
    return encodeURIComponent(String(title).replace(/ /g, '_'))
      .replace(/%3A/gi, ':').replace(/%2F/gi, '/').replace(/%2C/gi, ',')
      .replace(/%3B/gi, ';').replace(/%40/gi, '@').replace(/%24/gi, '$')
      .replace(/%21/gi, '!').replace(/%2A/gi, '*').replace(/%28/gi, '(').replace(/%29/gi, ')');
  }
  function articleUrl(title) {
    var path = conf.wgArticlePath || '/wiki/$1';
    var enc = (mw.util && mw.util.wikiUrlencode) ? mw.util.wikiUrlencode(title) : wikiEncode(title);
    return path.replace('$1', enc);
  }
  function normalizeKey(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  /* Storage: namespaced, failure-tolerant, preferences only */
  var store = {
    get: function (key) {
      try { return window.localStorage.getItem('bsu-' + key); } catch (e) { return null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem('bsu-' + key, value); return true; } catch (e) { return false; }
    },
    remove: function (key) {
      try { window.localStorage.removeItem('bsu-' + key); } catch (e) { /* storage unavailable */ }
    }
  };

  /* Clipboard with a textarea fallback; resolves true/false, never assumes */
  function copyText(text, done) {
    if (supports.clipboard) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }
  function legacyCopy(text) {
    var ta = el('textarea', { readonly: 'readonly', 'aria-hidden': 'true' });
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    body.removeChild(ta);
    return ok;
  }

  /* Toast messages (one shared live region) */
  var toastNode = null, toastTimer = null;
  function toast(message, tone) {
    if (!toastNode) {
      toastNode = el('div', { className: 'bsu-toast', role: 'status', 'aria-live': 'polite' });
      body.appendChild(toastNode);
    }
    toastNode.textContent = message;
    toastNode.setAttribute('data-tone', tone || 'info');
    toastNode.classList.add('bsu-is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastNode.classList.remove('bsu-is-visible'); }, 2400);
  }

  function motionReduced() {
    return (mqReduce && mqReduce.matches) || body.classList.contains('bsu-pref-reduced-motion');
  }
  function contentRoot($content) {
    var node = $content && $content[0] ? $content[0] : document.querySelector('.mw-parser-output');
    return node || document.body;
  }

  /* =======================================================================
     01  CONFIGURATION
     Every optional enhancement can be switched off here without deleting
     its code. Registries are the only place project facts live.
     ======================================================================= */
  var CONFIG = BSU.config = {
    features: {
      toolbar: true,
      createDialog: true,
      backToTop: true,
      progress: true,
      permalinks: true,
      spoilers: true,
      navboxes: true,
      tables: true,
      codeCopy: true,
      dock: true,
      reveal: true,
      floatGuard: true,
      imageArrival: true,
      pointerFx: true,
      counters: true,
      ambient: true,
      classification: true,
      subtitle: true,
      closingLine: true,
      themeTransition: true,
      assetFallback: true,
      idle: true,
      tabs: true,
      hoverIntent: true
    },
    thresholds: {
      backToTopAfter: 520,       /* px scrolled before the control appears */
      floatMinTextWidth: 340,    /* px of text column beside a float */
      idleAfter: 60000,          /* ms without input before dimming */
      imageTimeout: 3500,        /* ms before a pending image is revealed anyway */
      hoverHold: 220,            /* ms a menu stays open after the pointer leaves */
      ambientMinWidth: 760,      /* px viewport width for the ambient layer */
      ambientParticles: 42
    },
    /* Assets probed for fallback (body.bsu-missing-<key>) */
    assets: {
      logo: 'Universe-Logo-on-Dark.png',
      wordmark: 'Studios-Wordmark-on-Dark.png',
      banner: 'Main-Page-Brush.jpg',
      emblem: 'Emblem.png',
      ram: 'Ram.png'
    },
    /* Tier registry (approved designations) */
    tiers: {
      1: { roman: 'I', name: 'Foundational Cornerstones' },
      2: { roman: 'II', name: 'Major Universe Pillars' },
      3: { roman: 'III', name: 'Expansion Engines' },
      4: { roman: 'IV', name: 'Specialist Properties' },
      5: { roman: 'V', name: 'Cult and Incubator Properties' }
    },
    /* Franchise registry: key → name, roster number, tier (approved roster) */
    franchises: {
      'street-sharks': { name: 'Street Sharks', roster: 1, tier: 1 },
      'tmnt': { name: 'Teenage Mutant Ninja Turtles', roster: 2, tier: 1 },
      'biker-mice': { name: 'Biker Mice from Mars', roster: 3, tier: 1 },
      'gargoyles': { name: 'Gargoyles', roster: 8, tier: 1 },
      'kim-possible': { name: 'Kim Possible', roster: 32, tier: 1 },
      'danny-phantom': { name: 'Danny Phantom', roster: 33, tier: 1 },
      'secret-saturdays': { name: 'The Secret Saturdays', roster: 36, tier: 1 },
      'scooby-doo': { name: 'Scooby-Doo!', roster: 37, tier: 1 },
      'space-ghost': { name: 'Space Ghost and Dino Boy', roster: 40, tier: 1 },
      'jonny-quest': { name: 'Jonny Quest', roster: 42, tier: 1 },
      'swat-kats': { name: 'SWAT Kats', roster: 9, tier: 2 },
      'savage-dragon': { name: 'The Savage Dragon', roster: 11, tier: 2 },
      'wildcats': { name: 'Wild C.A.T.s', roster: 13, tier: 2 },
      'hyperforce': { name: 'Super Robot Monkey Team Hyperforce Go!', roster: 22, tier: 2 },
      'captain-planet': { name: 'Captain Planet', roster: 28, tier: 2 },
      'american-dragon': { name: 'Jake Long: American Dragon', roster: 34, tier: 2 },
      'xiaolin-showdown': { name: 'Xiaolin Showdown', roster: 35, tier: 2 },
      'herculoids': { name: 'The Herculoids', roster: 39, tier: 2 },
      'powerpuff-girls': { name: 'The Powerpuff Girls', roster: 41, tier: 2 },
      'kids-next-door': { name: 'Codename: Kids Next Door', roster: 45, tier: 2 },
      'extreme-dinosaurs': { name: 'Extreme Dinosaurs', roster: 4, tier: 3 },
      'the-maxx': { name: 'The Maxx', roster: 7, tier: 3 },
      'mighty-ducks': { name: 'Mighty Ducks', roster: 19, tier: 3 },
      'bucky-ohare': { name: 'Bucky O\'Hare and the Toad Wars', roster: 20, tier: 3 },
      'mummies-alive': { name: 'Mummies Alive!', roster: 21, tier: 3 },
      'dinosaucers': { name: 'Dinosaucers', roster: 26, tier: 3 },
      'road-rovers': { name: 'Road Rovers', roster: 27, tier: 3 },
      'loonatics': { name: 'Loonatics Unleashed', roster: 29, tier: 3 },
      'storm-hawks': { name: 'Storm Hawks', roster: 30, tier: 3 },
      'freakazoid': { name: 'Freakazoid!', roster: 31, tier: 3 },
      'dynomutt': { name: 'Dynomutt, Dog Wonder', roster: 38, tier: 3 },
      'toxic-crusaders': { name: 'Toxic Crusaders', roster: 5, tier: 4 },
      'inhumanoids': { name: 'The Inhumanoids', roster: 6, tier: 4 },
      'captain-simian': { name: 'Captain Simian & the Space Monkeys', roster: 10, tier: 4 },
      'battletoads': { name: 'Battletoads', roster: 12, tier: 4 },
      'samurai-pizza-cats': { name: 'Samurai Pizza Cats', roster: 14, tier: 4 },
      'moo-mesa': { name: 'Wild West C.O.W.-Boys of Moo Mesa', roster: 15, tier: 4 },
      'avenger-penguins': { name: 'Avenger Penguins', roster: 16, tier: 4 },
      'stone-protectors': { name: 'Stone Protectors', roster: 17, tier: 4 },
      'frankenstein-jr': { name: 'Frankenstein, Jr. and the Impossibles', roster: 43, tier: 4 },
      'birdman': { name: 'Birdman', roster: 44, tier: 4 },
      'punk-frogs': { name: 'Punk Frogs', roster: 18, tier: 5 },
      'cyboars': { name: 'Cyboars', roster: 23, tier: 5 },
      'kung-fu-dino-posse': { name: 'Kung-Fu Dino Posse', roster: 24, tier: 5 },
      'snailiens': { name: 'Snailiens', roster: 25, tier: 5 }
    },
    /* Page groupings used for navigation highlighting. Stable ids map to the
       top-level labels in MediaWiki:Wiki-navigation and to the category
       names that place a page in the group. Edit labels here and there
       together; ids never change.                                       */
    groups: {
      universe:  { label: 'Universe',  categories: ['Universe', 'Chronology', 'History', 'Geography', 'Continuity'] },
      franchises:{ label: 'Franchises',categories: ['Franchises', 'Tier I', 'Tier II', 'Tier III', 'Tier IV', 'Tier V'] },
      characters:{ label: 'Characters',categories: ['Characters'] },
      world:     { label: 'World',     categories: ['Locations', 'Organizations', 'Species', 'Abilities', 'Technology', 'Events', 'Artifacts'] },
      community: { label: 'Community', categories: [] }
    },
    /* Classification precedence (first match wins):
       1 explicit marker  .bsu-page-marker[data-bsu-franchise|data-bsu-group]
       2 infobox theme    .portable-infobox.pi-theme-<franchise-key>
       3 categories       a category equal to a franchise name, or a group's category
       4 title            page title equal to a franchise name
       5 neutral          no accent (gold)                                */
    subtitle: {
      fallback: 'Black Sheep Studios',
      mainPage: 'One world · Many histories'
    },
    /* Closing lines inserted into Template:End. Empty string = none.
       Only creator-approved wording belongs here.                       */
    closing: {
      fallback: ''
    },
    /* Navbox title fallback mapping (used only when a navbox has no
       explicit data-bsu-franchise): normalized title → franchise key.
       Built automatically from the franchise registry.                 */
    navboxTitleMap: null
  };

  /* Build lookup tables from the registry */
  var byName = {};
  (function () {
    var map = {};
    for (var key in CONFIG.franchises) {
      if (Object.prototype.hasOwnProperty.call(CONFIG.franchises, key)) {
        byName[normalizeKey(CONFIG.franchises[key].name)] = key;
        map[normalizeKey(CONFIG.franchises[key].name)] = key;
      }
    }
    CONFIG.navboxTitleMap = map;
  }());

  /* =======================================================================
     02  EDITORIAL TOOLBAR
     Convenience links for logged-in editors. Native permissions apply to
     every target page; the toolbar grants nothing.
     ======================================================================= */
  function initToolbar() {
    if (!CONFIG.features.toolbar || !conf.wgUserName) { return; }
    if (document.querySelector('.bsu-toolbar')) { return; }
    var host = document.querySelector('.page-content') || document.querySelector('#content');
    if (!host) { return; }
    var groups = conf.wgUserGroups || [];
    var canEditNav = groups.indexOf('sysop') !== -1 || groups.indexOf('content-moderator') !== -1 || groups.indexOf('staff') !== -1;
    var bar = el('nav', { className: 'bsu-toolbar', 'aria-label': 'Editor shortcuts' });
    bar.appendChild(el('span', { className: 'bsu-toolbar__label' }, 'Editor'));
    var create = el('button', { className: 'bsu-toolbar__button', type: 'button' }, 'Create page');
    create.addEventListener('click', function () { openCreateDialog(create); });
    bar.appendChild(create);
    bar.appendChild(el('a', { className: 'bsu-toolbar__button', href: articleUrl('Special:Upload') }, 'Upload file'));
    if (canEditNav) {
      bar.appendChild(el('a', { className: 'bsu-toolbar__button', href: articleUrl('MediaWiki:Wiki-navigation') + '?action=edit' }, 'Edit navigation'));
    }
    bar.appendChild(el('a', { className: 'bsu-toolbar__button', href: articleUrl('Special:RecentChanges') }, 'Recent changes'));
    host.insertBefore(bar, host.firstChild);
  }

  /* =======================================================================
     03  PAGE CREATION DIALOG
     Checks whether a title exists through the wiki's own API, offers the
     editor choice, traps focus, restores focus and scrolling on close.
     ======================================================================= */
  var dialogState = null;
  function openCreateDialog(returnFocusTo) {
    if (!CONFIG.features.createDialog) {
      window.location.href = articleUrl('Special:CreatePage');
      return;
    }
    if (dialogState) { return; }
    var backdrop = el('div', { className: 'bsu-dialog-backdrop' });
    var dialog = el('div', { className: 'bsu-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'bsu-create-title' });
    var close = el('button', { className: 'bsu-dialog__close', type: 'button', 'aria-label': 'Close' }, '×');
    dialog.appendChild(close);
    dialog.appendChild(el('span', { className: 'bsu-dialog__eyebrow' }, 'Black Sheep Universe'));
    dialog.appendChild(el('h2', { className: 'bsu-dialog__title', id: 'bsu-create-title' }, 'Create a page'));
    var label = el('label', { className: 'bsu-dialog__field', 'for': 'bsu-create-input' }, 'Page title');
    var input = el('input', { className: 'bsu-dialog__input', id: 'bsu-create-input', type: 'text', autocomplete: 'off', spellcheck: 'false', maxlength: '255' });
    var status = el('div', { className: 'bsu-dialog__status', 'aria-live': 'polite' });
    dialog.appendChild(label);
    dialog.appendChild(input);
    dialog.appendChild(status);
    var choices = el('div', { className: 'bsu-dialog__choices', role: 'radiogroup', 'aria-label': 'Editor' });
    var visualId = 'bsu-create-visual', sourceId = 'bsu-create-source';
    var visual = el('input', { type: 'radio', name: 'bsu-editor', id: visualId, value: 'visual' });
    var source = el('input', { type: 'radio', name: 'bsu-editor', id: sourceId, value: 'source' });
    var pref = store.get('pref-editor') === 'visual' ? visual : source;
    pref.checked = true;
    var l1 = el('label', { 'for': sourceId }); l1.appendChild(source); l1.appendChild(document.createTextNode(' Source editor'));
    var l2 = el('label', { 'for': visualId }); l2.appendChild(visual); l2.appendChild(document.createTextNode(' Visual editor'));
    choices.appendChild(l1); choices.appendChild(l2);
    dialog.appendChild(choices);
    var actions = el('div', { className: 'bsu-dialog__actions' });
    var cancel = el('button', { className: 'bsu-button bsu-button--ghost bsu-button--small', type: 'button' }, 'Cancel');
    var go = el('button', { className: 'bsu-button bsu-button--small', type: 'button' }, 'Create');
    actions.appendChild(cancel); actions.appendChild(go);
    dialog.appendChild(actions);
    backdrop.appendChild(dialog);
    body.appendChild(backdrop);
    body.classList.add('bsu-scroll-lock');

    var checkSeq = 0;
    var exists = null;
    var check = debounce(function () {
      var title = input.value.replace(/^\s+|\s+$/g, '');
      exists = null;
      if (!title) { setStatus('', ''); return; }
      var t = mw.Title ? mw.Title.newFromText(title) : null;
      if (mw.Title && !t) { setStatus('That title contains characters the wiki does not allow.', 'error'); return; }
      if (!mw.Api) { setStatus('', ''); return; }
      var seq = ++checkSeq;
      setStatus('Checking…', 'checking');
      new mw.Api().get({ action: 'query', titles: title, formatversion: 2 }).then(function (data) {
        if (seq !== checkSeq) { return; }
        var page = data && data.query && data.query.pages && data.query.pages[0];
        if (!page) { setStatus('', ''); return; }
        if (page.invalid) { setStatus('That title is not valid on this wiki.', 'error'); return; }
        exists = !page.missing;
        setStatus(exists ? 'A page with this title already exists — Create will open it for editing.' : 'This title is available.', exists ? 'exists' : 'free');
      }, function () {
        if (seq !== checkSeq) { return; }
        setStatus('Could not check right now. You can still continue.', 'error');
      });
    }, 350);
    function setStatus(text, state) {
      status.textContent = text;
      if (state) { status.setAttribute('data-state', state); } else { status.removeAttribute('data-state'); }
    }
    function submit() {
      var title = input.value.replace(/^\s+|\s+$/g, '');
      if (!title) { setStatus('Enter a title first.', 'error'); input.focus(); return; }
      var useVisual = visual.checked;
      store.set('pref-editor', useVisual ? 'visual' : 'source');
      var url = articleUrl(title) + (useVisual ? '?veaction=edit' : '?action=edit');
      teardown(false);
      window.location.href = url;
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.keyCode === 27) { e.preventDefault(); teardown(true); return; }
      if ((e.key === 'Enter' || e.keyCode === 13) && e.target === input) { e.preventDefault(); submit(); return; }
      if (e.key === 'Tab' || e.keyCode === 9) {
        var f = qsa('button, input, a[href], [tabindex]:not([tabindex="-1"])', dialog);
        if (!f.length) { return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    function teardown(restore) {
      if (!dialogState) { return; }
      document.removeEventListener('keydown', onKey, true);
      if (backdrop.parentNode) { backdrop.parentNode.removeChild(backdrop); }
      body.classList.remove('bsu-scroll-lock');
      dialogState = null;
      if (restore && returnFocusTo && returnFocusTo.focus) { returnFocusTo.focus(); }
    }
    input.addEventListener('input', check);
    go.addEventListener('click', submit);
    cancel.addEventListener('click', function () { teardown(true); });
    close.addEventListener('click', function () { teardown(true); });
    backdrop.addEventListener('mousedown', function (e) { if (e.target === backdrop) { teardown(true); } });
    document.addEventListener('keydown', onKey, true);
    dialogState = { teardown: teardown };
    setTimeout(function () { input.focus(); }, 30);
  }
  BSU.openCreateDialog = openCreateDialog;
  /* Safety: never leave the page scroll-locked after an error elsewhere */
  window.addEventListener('pagehide', function () { body.classList.remove('bsu-scroll-lock'); });

  /* =======================================================================
     04  BACK-TO-TOP CONTROL  and  05  READING PROGRESS INDICATOR
     Both read one scroll measurement per frame.
     ======================================================================= */
  var topBtn = null, progressBar = null, topPercent = null;
  function initScrollUi() {
    if (CONFIG.features.backToTop && !document.querySelector('.bsu-top')) {
      topBtn = el('button', { className: 'bsu-top', type: 'button', 'aria-label': 'Back to top' });
      var face = el('span', { className: 'bsu-top__face', 'aria-hidden': 'true' });
      face.appendChild(el('span', { className: 'bsu-top__arrow' }));
      topBtn.appendChild(face);
      topPercent = el('span', { className: 'bsu-top__percent', 'aria-hidden': 'true' }, '0%');
      topBtn.appendChild(topPercent);
      topBtn.addEventListener('click', function () {
        topBtn.classList.add('bsu-is-launching');
        setTimeout(function () { topBtn.classList.remove('bsu-is-launching'); }, 900);
        if (motionReduced()) { window.scrollTo(0, 0); }
        else { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
        var target = document.querySelector('#firstHeading, .page-header__title');
        if (target) {
          target.setAttribute('tabindex', '-1');
          setTimeout(function () { try { target.focus({ preventScroll: true }); } catch (e2) { target.focus(); } }, motionReduced() ? 0 : 500);
        }
      });
      body.appendChild(topBtn);
    }
    if (CONFIG.features.progress && !document.querySelector('.bsu-progress')) {
      var wrap = el('div', { className: 'bsu-progress', 'aria-hidden': 'true' });
      progressBar = el('div', { className: 'bsu-progress__bar' });
      wrap.appendChild(progressBar);
      wrap.appendChild(el('div', { className: 'bsu-progress__spark' }));
      body.appendChild(wrap);
      progressBar = wrap;
    }
    var update = rafThrottle(function () {
      var scrolled = window.pageYOffset || html.scrollTop || 0;
      var content = document.querySelector('.page__main') || document.querySelector('#content') || body;
      var rect = content.getBoundingClientRect();
      var start = rect.top + scrolled;
      var range = Math.max(1, rect.height - window.innerHeight);
      var ratio = range <= 1 ? 1 : clamp((scrolled - start + 80) / range, 0, 1);
      if (rect.height <= window.innerHeight) { ratio = scrolled > 0 ? 1 : 0; }
      if (progressBar) { progressBar.style.setProperty('--bsu-progress-ratio', ratio.toFixed(4)); }
      if (topBtn) {
        topBtn.style.setProperty('--bsu-progress', Math.round(ratio * 100));
        if (topPercent) { topPercent.textContent = Math.round(ratio * 100) + '%'; }
        topBtn.classList.toggle('bsu-is-visible', scrolled > CONFIG.thresholds.backToTopAfter);
      }
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', debounce(update, 120));
    update();
    BSU.updateScrollUi = update;
  }

  /* =======================================================================
     06  SECTION PERMALINKS (AND CONTENTS HIGHLIGHTING)
     ======================================================================= */
  function initPermalinks(root) {
    if (!CONFIG.features.permalinks) { return; }
    each(qsa('h2, h3, h4', root), function (h) {
      if (h.querySelector('.bsu-permalink')) { return; }
      if (h.closest && h.closest('.bsu-mp, .portable-infobox, .toc, #toc, .bsu-navbox')) { return; }
      var anchorNode = h.querySelector('.mw-headline[id]') || (h.id ? h : null);
      if (!anchorNode) { return; }
      var id = anchorNode.id;
      var label = (anchorNode.textContent || '').replace(/^\s+|\s+$/g, '');
      var btn = el('button', { className: 'bsu-permalink', type: 'button', 'aria-label': 'Copy link to section: ' + label, title: 'Copy link to this section' }, '🔗');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var url = window.location.href.split('#')[0] + '#' + id;
        copyText(url, function (ok) {
          btn.setAttribute('data-state', ok ? 'done' : 'failed');
          toast(ok ? 'Section link copied' : 'Copy failed — the link is in the address bar', ok ? 'info' : 'error');
          if (!ok && window.history && window.history.replaceState) { window.history.replaceState(null, '', '#' + id); }
          setTimeout(function () { btn.removeAttribute('data-state'); }, 1600);
        });
      });
      (anchorNode === h ? h : anchorNode.parentNode).insertBefore(btn, (anchorNode === h ? null : anchorNode.nextSibling));
    });
    initTocSpy(root);
  }
  function initTocSpy(root) {
    if (!supports.io) { return; }
    var toc = root.querySelector('.toc, #toc');
    if (!toc) { return; }
    var links = {};
    each(qsa('a[href^="#"]', toc), function (a) { links[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var current = null;
    var io = new window.IntersectionObserver(function (entries) {
      each(entries, function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          if (current) { current.classList.remove('bsu-is-current'); }
          current = links[en.target.id];
          current.classList.add('bsu-is-current');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    each(qsa('.mw-headline[id]', root), function (h) { io.observe(h); });
  }

  /* =======================================================================
     07  SPOILER DISCLOSURE
     Inline .bsu-spoiler and block .bsu-spoiler-block. Permanent
     redactions (.bsu-redacted) are never touched: their text is not there.
     ======================================================================= */
  function initSpoilers(root) {
    if (!CONFIG.features.spoilers) { return; }
    each(qsa('.bsu-spoiler:not([data-bsu-ready])', root), function (s) {
      s.setAttribute('data-bsu-ready', '1');
      s.setAttribute('role', 'button');
      s.setAttribute('tabindex', '0');
      s.setAttribute('aria-expanded', 'false');
      s.setAttribute('aria-label', 'Hidden spoiler. Activate to reveal.');
      var reveal = function () {
        if (s.classList.contains('bsu-is-revealed')) { return; }
        s.classList.add('bsu-is-revealed');
        s.setAttribute('aria-expanded', 'true');
        s.removeAttribute('aria-label');
        s.removeAttribute('role');
        s.setAttribute('tabindex', '-1');
      };
      s.addEventListener('click', reveal);
      s.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 13 || e.keyCode === 32) { e.preventDefault(); reveal(); }
      });
    });
    each(qsa('.bsu-spoiler-block:not([data-bsu-ready])', root), function (b) {
      b.setAttribute('data-bsu-ready', '1');
      var content = b.querySelector('.bsu-spoiler-block__content');
      var label = b.getAttribute('data-label') || 'Spoiler — reveal';
      var btn = b.querySelector('.bsu-spoiler-block__toggle');
      if (!btn) {
        btn = el('button', { className: 'bsu-spoiler-block__toggle', type: 'button' }, label);
        b.insertBefore(btn, b.firstChild);
      }
      if (content) {
        if (!content.id) { content.id = 'bsu-spoiler-' + Math.random().toString(36).slice(2, 9); }
        btn.setAttribute('aria-controls', content.id);
      }
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function () {
        var open = b.classList.toggle('bsu-is-revealed');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? (b.getAttribute('data-label-open') || 'Hide spoiler') : label;
      });
    });
  }

  /* =======================================================================
     08  NAVIGATION BOX ENHANCEMENT
     ======================================================================= */
  function initNavboxes(root) {
    if (!CONFIG.features.navboxes) { return; }
    each(qsa('.bsu-navbox:not([data-bsu-ready])', root), function (nb, i) {
      nb.setAttribute('data-bsu-ready', '1');
      /* Variant: explicit attribute wins; title mapping is a fallback */
      if (!nb.getAttribute('data-bsu-franchise') && !nb.getAttribute('data-bsu-accent') && !nb.getAttribute('data-bsu-tier')) {
        var t = nb.querySelector('.bsu-navbox__title');
        var key = t ? CONFIG.navboxTitleMap[normalizeKey(t.textContent)] : null;
        if (key) { nb.setAttribute('data-bsu-franchise', key); }
      }
      /* Group accents: give each group its own index for staggered reveal */
      each(qsa('.bsu-navbox__group', nb), function (g, gi) { g.style.setProperty('--bsu-reveal-i', gi); });
      var head = nb.querySelector('.bsu-navbox__head');
      var bodyEl = nb.querySelector('.bsu-navbox__body');
      if (!head || !bodyEl) { return; }
      if (!bodyEl.id) { bodyEl.id = 'bsu-navbox-body-' + i + '-' + Math.random().toString(36).slice(2, 6); }
      var btn = head.querySelector('.bsu-navbox__toggle');
      if (!btn || btn.tagName !== 'BUTTON') {
        if (btn && btn.parentNode) { btn.parentNode.removeChild(btn); }
        btn = el('button', { className: 'bsu-navbox__toggle', type: 'button' });
        head.appendChild(btn);
      }
      btn.setAttribute('aria-controls', bodyEl.id);
      var startCollapsed = nb.classList.contains('bsu-is-collapsed') || nb.getAttribute('data-bsu-state') === 'collapsed';
      var set = function (collapsed) {
        nb.classList.toggle('bsu-is-collapsed', collapsed);
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        btn.textContent = collapsed ? 'Show' : 'Hide';
      };
      set(startCollapsed);
      btn.addEventListener('click', function () { set(!nb.classList.contains('bsu-is-collapsed')); });
    });
  }

  /* =======================================================================
     09  TABLES: HORIZONTAL SCROLL WRAPPER AND OPT-IN FILTERING
     ======================================================================= */
  function initTables(root) {
    if (!CONFIG.features.tables) { return; }
    each(qsa('table.wikitable, table.article-table, table.bsu-table', root), function (tbl) {
      if (tbl.closest && tbl.closest('.bsu-table-scroll, .portable-infobox')) { return; }
      var wrap = el('div', { className: 'bsu-table-scroll', tabindex: '0', role: 'region', 'aria-label': (tbl.caption && tbl.caption.textContent) || 'Table' });
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
    each(qsa('table.bsu-filterable:not([data-bsu-ready])', root), function (tbl, n) {
      tbl.setAttribute('data-bsu-ready', '1');
      var tbody = tbl.tBodies[0];
      if (!tbody) { return; }
      var rows = qsa('tr', tbody).filter(function (r) { return !r.querySelector('th') || r.querySelector('td'); });
      var bar = el('div', { className: 'bsu-filter' });
      var id = 'bsu-filter-' + n + '-' + Math.random().toString(36).slice(2, 6);
      var lab = el('label', { className: 'bsu-sr-only', 'for': id }, 'Filter table rows');
      var input = el('input', { className: 'bsu-filter__input', id: id, type: 'search', placeholder: 'Filter this table…', autocomplete: 'off' });
      var count = el('span', { className: 'bsu-filter__count', 'aria-live': 'polite' }, rows.length + ' rows');
      bar.appendChild(lab); bar.appendChild(input); bar.appendChild(count);
      var anchor = tbl.closest ? (tbl.closest('.bsu-table-scroll') || tbl) : tbl;
      anchor.parentNode.insertBefore(bar, anchor);
      var cols = 1;
      each(qsa('tr', tbl), function (r) { cols = Math.max(cols, r.cells.length); });
      var emptyRow = el('tr', { className: 'bsu-filter__emptyrow' });
      var emptyCell = el('td', { className: 'bsu-filter__empty', colspan: String(cols) }, 'No rows match this filter.');
      emptyRow.appendChild(emptyCell);
      var apply = debounce(function () {
        var q = input.value.toLowerCase().replace(/^\s+|\s+$/g, '');
        var shown = 0;
        each(rows, function (r) {
          var hit = !q || (r.textContent || '').toLowerCase().indexOf(q) !== -1;
          r.classList.toggle('bsu-is-filtered', !hit);
          if (hit) { shown++; }
        });
        if (shown === 0 && q) { if (!emptyRow.parentNode) { tbody.appendChild(emptyRow); } }
        else if (emptyRow.parentNode) { emptyRow.parentNode.removeChild(emptyRow); }
        count.textContent = q ? (shown + ' of ' + rows.length + ' rows') : (rows.length + ' rows');
      }, 120);
      input.addEventListener('input', apply);
    });
  }

  /* =======================================================================
     10  CODE COPY
     ======================================================================= */
  function initCodeCopy(root) {
    if (!CONFIG.features.codeCopy) { return; }
    each(qsa('pre:not([data-bsu-ready])', root), function (pre) {
      pre.setAttribute('data-bsu-ready', '1');
      if (pre.closest && pre.closest('.bsu-code-wrap')) { return; }
      var wrap = el('div', { className: 'bsu-code-wrap' });
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = el('button', { className: 'bsu-code-copy', type: 'button', 'aria-label': 'Copy code' }, 'Copy');
      btn.addEventListener('click', function () {
        copyText(pre.textContent || '', function (ok) {
          btn.setAttribute('data-state', ok ? 'done' : 'failed');
          btn.textContent = ok ? 'Copied' : 'Failed';
          setTimeout(function () { btn.removeAttribute('data-state'); btn.textContent = 'Copy'; }, 1600);
        });
      });
      wrap.appendChild(btn);
    });
  }

  /* =======================================================================
     11  READER PREFERENCE DOCK
     Three persistent, reversible switches. Only these keys are stored:
     bsu-pref-reduced-motion, bsu-pref-simplified, bsu-pref-reduced-intensity
     (plus bsu-pref-editor from the creation dialog).
     ======================================================================= */
  var PREFS = [
    { key: 'reduced-motion', label: 'Reduce motion', note: 'Stops non-essential animation.' },
    { key: 'simplified', label: 'Simplified view', note: 'Removes decorative effects; keeps all information.' },
    { key: 'reduced-intensity', label: 'Softer visuals', note: 'Calms glows and colour without lowering contrast.' }
  ];
  function applyStoredPrefs() {
    each(PREFS, function (p) {
      if (store.get('pref-' + p.key) === '1') { body.classList.add('bsu-pref-' + p.key); }
    });
  }
  function initDock() {
    if (!CONFIG.features.dock || document.querySelector('.bsu-dock')) { return; }
    var dock = el('div', { className: 'bsu-dock' });
    var toggle = el('button', { className: 'bsu-dock__toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'bsu-dock-panel', 'aria-label': 'Reading preferences' }, '✦');
    var panel = el('div', { className: 'bsu-dock__panel', id: 'bsu-dock-panel', role: 'group', 'aria-label': 'Reading preferences' });
    panel.hidden = true;
    panel.appendChild(el('span', { className: 'bsu-dock__title' }, 'Reading preferences'));
    each(PREFS, function (p) {
      var on = body.classList.contains('bsu-pref-' + p.key);
      var sw = el('button', { className: 'bsu-switch', type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false' });
      var txt = el('span', null, p.label);
      txt.appendChild(el('span', { className: 'bsu-dock__note' }, p.note));
      sw.appendChild(txt);
      sw.appendChild(el('span', { className: 'bsu-switch__track', 'aria-hidden': 'true' }));
      sw.addEventListener('click', function () {
        var now = !body.classList.contains('bsu-pref-' + p.key);
        body.classList.toggle('bsu-pref-' + p.key, now);
        sw.setAttribute('aria-checked', now ? 'true' : 'false');
        if (now) { store.set('pref-' + p.key, '1'); } else { store.remove('pref-' + p.key); }
        if (p.key !== 'reduced-intensity') { refreshAmbient(); }
      });
      panel.appendChild(sw);
    });
    if (mqReduce && mqReduce.matches) {
      panel.appendChild(el('span', { className: 'bsu-dock__note' }, 'Your device asks for reduced motion, so animation is already limited.'));
    }
    var setOpen = function (open) {
      panel.hidden = !open;
      dock.classList.toggle('bsu-is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () { setOpen(panel.hidden); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.keyCode === 27) && !panel.hidden) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !dock.contains(e.target)) { setOpen(false); }
    });
    dock.appendChild(panel);
    dock.appendChild(toggle);
    body.appendChild(dock);
  }

  /* =======================================================================
     12  SCROLL-TRIGGERED REVEAL
     Content stays visible unless observation is supported; the hidden
     start state is armed only by body.bsu-reveal-ready.
     ======================================================================= */
  var revealIO = null;
  function initReveal(root) {
    if (!CONFIG.features.reveal || !supports.io) { return; }
    if (!revealIO) {
      body.classList.add('bsu-reveal-ready');
      revealIO = new window.IntersectionObserver(function (entries) {
        each(entries, function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('bsu-is-in');
            revealIO.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    each(qsa('[data-bsu-reveal]:not(.bsu-is-in), [data-bsu-animate]:not(.bsu-is-in)', root), function (n) { revealIO.observe(n); });
    /* Absolute safety: anything still hidden after 4 s is shown */
    setTimeout(function () { each(qsa('[data-bsu-reveal]:not(.bsu-is-in)', root), function (n) { n.classList.add('bsu-is-in'); }); }, 4000);
  }

  /* =======================================================================
     13  FLOAT GUARD
     Clears a heading when the text column beside a float would be too
     narrow to read.
     ======================================================================= */
  function initFloatGuard(root) {
    if (!CONFIG.features.floatGuard) { return; }
    if (root.getAttribute('data-bsu-floatguard')) { return; }
    root.setAttribute('data-bsu-floatguard', '1');
    var run = function () {
      var floats = qsa('.portable-infobox, .bsu-figure--left, .bsu-figure--right, figure.mw-halign-right, figure.mw-halign-left, .tright, .tleft', root).filter(function (f) {
        var cs = window.getComputedStyle(f);
        return cs.float === 'left' || cs.float === 'right';
      });
      var heads = qsa('h2, h3', root);
      each(heads, function (h) { h.classList.remove('bsu-clear-before'); });
      if (!floats.length) { return; }
      var colWidth = root.getBoundingClientRect().width;
      each(heads, function (h) {
        var hr = h.getBoundingClientRect();
        each(floats, function (f) {
          var fr = f.getBoundingClientRect();
          var overlaps = hr.top < fr.bottom && hr.bottom > fr.top;
          if (overlaps && (colWidth - fr.width - 24) < CONFIG.thresholds.floatMinTextWidth) {
            h.classList.add('bsu-clear-before');
          }
        });
      });
    };
    run();
    window.addEventListener('resize', debounce(run, 200));
    window.addEventListener('load', run);
  }

  /* =======================================================================
     14  IMAGE ARRIVAL
     ======================================================================= */
  function initImages(root) {
    if (!CONFIG.features.imageArrival || motionReduced()) { return; }
    each(qsa('img:not([data-bsu-img])', root), function (img) {
      img.setAttribute('data-bsu-img', '1');
      if (img.complete && img.naturalWidth > 0) { return; }
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) { img.classList.add('bsu-img-failed'); return; }
      img.classList.add('bsu-img-pending');
      var done = function (ok) {
        img.classList.remove('bsu-img-pending');
        img.classList.add(ok ? 'bsu-img-arrived' : 'bsu-img-failed');
        img.removeEventListener('load', onLoad);
        img.removeEventListener('error', onError);
      };
      var onLoad = function () { done(true); };
      var onError = function () { done(false); };
      img.addEventListener('load', onLoad);
      img.addEventListener('error', onError);
      setTimeout(function () { img.classList.remove('bsu-img-pending'); }, CONFIG.thresholds.imageTimeout);
    });
  }

  /* =======================================================================
     15  POINTER-RESPONSIVE EFFECTS
     ======================================================================= */
  function initPointerFx(root) {
    if (!CONFIG.features.pointerFx || !supports.finePointer) { return; }
    each(qsa('[data-bsu-glow]:not([data-bsu-fx]), [data-bsu-tilt]:not([data-bsu-fx])', root), function (n) {
      n.setAttribute('data-bsu-fx', '1');
      var tilt = n.hasAttribute('data-bsu-tilt');
      var max = parseFloat(n.getAttribute('data-bsu-tilt')) || 6;
      var last = null;
      var paint = rafThrottle(function () {
        if (!last) { return; }
        if (motionReduced() || body.classList.contains('bsu-pref-simplified')) { return; }
        var r = n.getBoundingClientRect();
        var x = clamp((last.clientX - r.left) / r.width, 0, 1);
        var y = clamp((last.clientY - r.top) / r.height, 0, 1);
        n.style.setProperty('--bsu-mx', (x * 100).toFixed(1) + '%');
        n.style.setProperty('--bsu-my', (y * 100).toFixed(1) + '%');
        if (tilt) {
          n.style.setProperty('--bsu-rx', ((0.5 - y) * max).toFixed(2) + 'deg');
          n.style.setProperty('--bsu-ry', ((x - 0.5) * max).toFixed(2) + 'deg');
        }
      });
      n.addEventListener('pointermove', function (e) { last = e; paint(); });
      n.addEventListener('pointerleave', function () {
        last = null;
        n.style.removeProperty('--bsu-rx');
        n.style.removeProperty('--bsu-ry');
      });
    });
  }

  /* =======================================================================
     16  ANIMATED COUNTERS AND TEXT EFFECTS
     The final text is always restored exactly as the page delivered it.
     ======================================================================= */
  function initCounters(root) {
    if (!CONFIG.features.counters) { return; }
    var targets = qsa('[data-bsu-count]:not([data-bsu-counted]), .bsu-stat__value:not([data-bsu-counted])', root);
    if (!targets.length) { return; }
    var run = function (node) {
      node.setAttribute('data-bsu-counted', '1');
      var finalText = node.textContent;
      var digits = finalText.replace(/[^0-9]/g, '');
      if (!digits || digits.length > 9 || motionReduced()) { return; }
      var end = parseInt(digits, 10);
      var sep = /\d,\d/.test(finalText) ? ',' : (/\d\.\d{3}/.test(finalText) ? '.' : '');
      var prefix = finalText.match(/^[^0-9]*/)[0];
      var suffix = finalText.match(/[^0-9]*$/)[0];
      var fmt = function (v) {
        var s = String(v);
        if (sep) { s = s.replace(/\B(?=(\d{3})+(?!\d))/g, sep); }
        return prefix + s + suffix;
      };
      node.setAttribute('aria-label', finalText.replace(/^\s+|\s+$/g, ''));
      var t0 = null, dur = 1400;
      var step = function (ts) {
        if (!t0) { t0 = ts; }
        var p = clamp((ts - t0) / dur, 0, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        node.textContent = fmt(Math.round(end * eased));
        if (p < 1) { window.requestAnimationFrame(step); }
        else { node.textContent = finalText; node.removeAttribute('aria-label'); }
      };
      if (supports.raf) { window.requestAnimationFrame(step); }
    };
    if (supports.io) {
      var io = new window.IntersectionObserver(function (entries) {
        each(entries, function (en) { if (en.isIntersecting) { io.unobserve(en.target); run(en.target); } });
      }, { threshold: 0.4 });
      each(targets, function (t) { io.observe(t); });
    }
    /* Split-letter entrance and typewriter sizing */
    if (!motionReduced()) {
      each(qsa('[data-bsu-split]:not([data-bsu-split-done])', root), function (n) {
        n.setAttribute('data-bsu-split-done', '1');
        var text = n.textContent;
        n.setAttribute('aria-label', text);
        n.textContent = '';
        for (var i = 0; i < text.length; i++) {
          var span = el('span', { className: 'bsu-split-letter', 'aria-hidden': 'true' }, text.charAt(i) === ' ' ? ' ' : text.charAt(i));
          span.style.setProperty('--bsu-i', i);
          n.appendChild(span);
        }
      });
    }
    each(qsa('.bsu-typewriter[data-bsu-animate]', root), function (n) {
      n.style.setProperty('--bsu-chars', (n.textContent || '').length);
    });
  }

  /* =======================================================================
     17  AMBIENT VISUAL LAYER
     Drifting four-point sparks. Paused when hidden; off for reduced motion,
     simplified view, narrow viewports and coarse pointers.
     ======================================================================= */
  var ambient = { canvas: null, ctx: null, parts: [], raf: 0, running: false };
  function ambientAllowed() {
    return CONFIG.features.ambient && supports.canvas && supports.raf &&
      !motionReduced() && !body.classList.contains('bsu-pref-simplified') &&
      window.innerWidth >= CONFIG.thresholds.ambientMinWidth && conf.skin !== 'fandommobile';
  }
  function refreshAmbient() {
    if (ambientAllowed() && !document.hidden) { startAmbient(); } else { stopAmbient(); }
  }
  function startAmbient() {
    if (ambient.running) { return; }
    if (!ambient.canvas) {
      ambient.canvas = el('canvas', { className: 'bsu-ambient', 'aria-hidden': 'true' });
      body.insertBefore(ambient.canvas, body.firstChild);
      try { ambient.ctx = ambient.canvas.getContext('2d'); } catch (e) { ambient.ctx = null; }
      if (!ambient.ctx) {
        ambient.canvas.parentNode.removeChild(ambient.canvas);
        ambient.canvas = null;
        CONFIG.features.ambient = false;
        return;
      }
      window.addEventListener('resize', debounce(sizeAmbient, 150));
    }
    ambient.canvas.style.display = '';
    sizeAmbient();
    if (!ambient.parts.length) {
      for (var i = 0; i < CONFIG.thresholds.ambientParticles; i++) { ambient.parts.push(newPart(true)); }
    }
    ambient.running = true;
    var last = 0;
    var frame = function (ts) {
      if (!ambient.running) { return; }
      if (ts - last > 33) { drawAmbient(); last = ts; }
      ambient.raf = window.requestAnimationFrame(frame);
    };
    ambient.raf = window.requestAnimationFrame(frame);
  }
  function stopAmbient() {
    ambient.running = false;
    if (ambient.raf) { window.cancelAnimationFrame(ambient.raf); ambient.raf = 0; }
    if (ambient.canvas) { ambient.canvas.style.display = 'none'; }
  }
  function sizeAmbient() {
    if (!ambient.canvas) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ambient.canvas.width = Math.round(window.innerWidth * dpr);
    ambient.canvas.height = Math.round(window.innerHeight * dpr);
    ambient.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var AMBIENT_COLORS = ['213,172,97', '235,213,187', '34,225,240', '224,26,140', '106,59,232'];
  function newPart(anywhere) {
    var gold = Math.random() < 0.72;
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * window.innerHeight : window.innerHeight + 10,
      r: 0.8 + Math.random() * 2.4,
      vy: 0.12 + Math.random() * 0.38,
      vx: (Math.random() - 0.5) * 0.18,
      tw: Math.random() * Math.PI * 2,
      c: gold ? AMBIENT_COLORS[Math.random() < 0.6 ? 0 : 1] : AMBIENT_COLORS[2 + Math.floor(Math.random() * 3)]
    };
  }
  function drawAmbient() {
    var ctx = ambient.ctx, w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < ambient.parts.length; i++) {
      var p = ambient.parts[i];
      p.y -= p.vy; p.x += p.vx; p.tw += 0.04;
      if (p.y < -12 || p.x < -12 || p.x > w + 12) { ambient.parts[i] = newPart(false); continue; }
      var a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(p.tw));
      var s = p.r * (2.2 + Math.sin(p.tw));
      ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s);
      ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
      ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
      ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s);
      ctx.fill();
    }
  }
  function initAmbient() {
    if (!CONFIG.features.ambient) { return; }
    refreshAmbient();
    document.addEventListener('visibilitychange', refreshAmbient);
    window.addEventListener('resize', debounce(refreshAmbient, 250));
    if (mqReduce && mqReduce.addEventListener) { mqReduce.addEventListener('change', refreshAmbient); }
  }

  /* =======================================================================
     18  PAGE CLASSIFICATION, ACCENT AND ACTIVE NAVIGATION
     Presentation only. Never changes article data.
     ======================================================================= */
  var pageClass = { franchise: null, tier: null, group: null };
  function classify() {
    var cats = conf.wgCategories || [];
    var marker = document.querySelector('.bsu-page-marker');
    var key = null, group = null;
    /* 1 explicit marker */
    if (marker) {
      key = marker.getAttribute('data-bsu-franchise') || null;
      group = marker.getAttribute('data-bsu-group') || null;
    }
    /* 2 infobox theme */
    if (!key) {
      var ib = document.querySelector('.mw-parser-output .portable-infobox');
      if (ib) {
        var m = (ib.className || '').match(/pi-theme-([a-z0-9-]+)/);
        if (m && CONFIG.franchises[m[1]]) { key = m[1]; }
      }
    }
    /* 3 categories */
    if (!key) {
      for (var i = 0; i < cats.length; i++) {
        var hit = byName[normalizeKey(cats[i])];
        if (hit) { key = hit; break; }
      }
    }
    /* 4 title */
    if (!key && conf.wgNamespaceNumber === 0) {
      key = byName[normalizeKey(conf.wgTitle)] || null;
    }
    if (!group) {
      for (var g in CONFIG.groups) {
        if (!Object.prototype.hasOwnProperty.call(CONFIG.groups, g)) { continue; }
        var gc = CONFIG.groups[g].categories;
        for (var j = 0; j < cats.length && !group; j++) {
          if (gc.indexOf(cats[j]) !== -1) { group = g; }
        }
        if (group) { break; }
      }
      if (!group && key) { group = 'franchises'; }
      if (!group && (conf.wgNamespaceNumber === 4 || conf.wgNamespaceNumber === 500 || conf.wgNamespaceNumber === 2 || conf.wgNamespaceNumber === 3)) { group = 'community'; }
    }
    pageClass.franchise = key;
    pageClass.tier = key ? CONFIG.franchises[key].tier : null;
    pageClass.group = group;
    return pageClass;
  }
  function initClassification() {
    if (!CONFIG.features.classification) { return; }
    var c = classify();
    if (c.franchise) { body.setAttribute('data-bsu-franchise', c.franchise); }
    if (c.tier) { body.setAttribute('data-bsu-tier', String(c.tier)); }
    if (c.group) { body.setAttribute('data-bsu-group', c.group); }
    /* Active navigation tab */
    if (c.group && CONFIG.groups[c.group]) {
      var label = CONFIG.groups[c.group].label.toLowerCase();
      each(qsa('.fandom-community-header__local-navigation .wds-tabs__tab, .fandom-sticky-header .wds-tabs__tab'), function (tab) {
        var lab = tab.querySelector('.wds-tabs__tab-label');
        if (lab && (lab.textContent || '').replace(/^\s+|\s+$/g, '').toLowerCase() === label) { tab.classList.add('bsu-is-active-group'); }
      });
    }
    /* Title eyebrow and side indicator for franchise pages */
    if (c.franchise && !conf.wgIsMainPage) {
      var f = CONFIG.franchises[c.franchise];
      var titleWrap = document.querySelector('.page-header__title-wrapper');
      if (titleWrap && !titleWrap.querySelector('.bsu-title-eyebrow')) {
        var eb = el('div', { className: 'bsu-title-eyebrow' }, f.name + ' · Tier ' + CONFIG.tiers[f.tier].roman);
        titleWrap.insertBefore(eb, titleWrap.firstChild);
      }
      if (!document.querySelector('.bsu-group-indicator')) {
        body.appendChild(el('div', { className: 'bsu-group-indicator', 'aria-hidden': 'true' }));
      }
    }
  }

  /* =======================================================================
     19  DYNAMIC HEADER SUBTITLE
     ======================================================================= */
  function initSubtitle() {
    if (!CONFIG.features.subtitle) { return; }
    var wrap = document.querySelector('.fandom-community-header__community-name-wrapper');
    if (!wrap || wrap.querySelector('.bsu-header-subtitle')) { return; }
    var text = CONFIG.subtitle.fallback;
    if (conf.wgIsMainPage) { text = CONFIG.subtitle.mainPage; }
    else if (pageClass.franchise) {
      var f = CONFIG.franchises[pageClass.franchise];
      text = f.name + ' · ' + CONFIG.tiers[f.tier].name;
    } else if (pageClass.group && CONFIG.groups[pageClass.group]) {
      text = CONFIG.groups[pageClass.group].label;
    }
    var sub = el('span', { className: 'bsu-header-subtitle' });
    var inner = el('span', { className: 'bsu-header-subtitle__group' }, text);
    if (pageClass.franchise) { inner.setAttribute('data-bsu-franchise', pageClass.franchise); }
    sub.appendChild(inner);
    wrap.appendChild(sub);
  }

  /* =======================================================================
     20  ARTICLE CLOSING LINE
     Fills .bsu-end__line once with approved text from CONFIG.closing and
     adds the Studios wordmark sign-off. Nothing is inserted twice.
     ======================================================================= */
  function initClosing(root) {
    if (!CONFIG.features.closingLine) { return; }
    each(qsa('.bsu-end:not([data-bsu-ready])', root), function (end) {
      end.setAttribute('data-bsu-ready', '1');
      var line = end.querySelector('.bsu-end__line');
      if (line && !line.textContent.replace(/\s+/g, '')) {
        var text = (pageClass.franchise && CONFIG.closing[pageClass.franchise]) || CONFIG.closing.fallback || '';
        if (text) { line.textContent = text; }
      }
      if (!end.querySelector('.bsu-footer-signoff')) {
        var sign = el('div', { className: 'bsu-footer-signoff' });
        sign.appendChild(el('span', { className: 'bsu-asset-wordmark', role: 'img', 'aria-label': 'Black Sheep Studios' }));
        end.appendChild(sign);
      }
    });
  }

  /* =======================================================================
     21  THEME TRANSITION
     ======================================================================= */
  function initThemeTransition() {
    if (!CONFIG.features.themeTransition || !supports.mo) { return; }
    var current = body.classList.contains('theme-fandomdesktop-light') ? 'light' : 'dark';
    var lastClick = { x: 50, y: 0 };
    document.addEventListener('click', function (e) {
      lastClick.x = (e.clientX / window.innerWidth) * 100;
      lastClick.y = (e.clientY / window.innerHeight) * 100;
    }, true);
    new window.MutationObserver(function () {
      var now = body.classList.contains('theme-fandomdesktop-light') ? 'light' : 'dark';
      if (now === current) { return; }
      current = now;
      if (motionReduced()) { return; }
      var veil = el('div', { className: 'bsu-theme-veil', 'aria-hidden': 'true' });
      veil.style.setProperty('--bsu-veil-x', lastClick.x.toFixed(1) + '%');
      veil.style.setProperty('--bsu-veil-y', lastClick.y.toFixed(1) + '%');
      body.appendChild(veil);
      setTimeout(function () { if (veil.parentNode) { veil.parentNode.removeChild(veil); } }, 800);
    }).observe(body, { attributes: true, attributeFilter: ['class'] });
  }

  /* =======================================================================
     22  ASSET FALLBACK DETECTION
     ======================================================================= */
  function initAssetFallback() {
    if (!CONFIG.features.assetFallback) { return; }
    var probe = function (key, file) {
      var img = new window.Image();
      img.onerror = function () { body.classList.add('bsu-missing-' + key); };
      img.src = articleUrl('Special:FilePath/' + file);
    };
    for (var k in CONFIG.assets) {
      if (Object.prototype.hasOwnProperty.call(CONFIG.assets, k)) { probe(k, CONFIG.assets[k]); }
    }
  }

  /* =======================================================================
     23  IDLE-STATE DIMMING
     ======================================================================= */
  function initIdle() {
    if (!CONFIG.features.idle || !CONFIG.thresholds.idleAfter) { return; }
    var timer = null;
    var wake = function () {
      if (body.classList.contains('bsu-is-idle')) { body.classList.remove('bsu-is-idle'); }
      clearTimeout(timer);
      timer = setTimeout(function () { body.classList.add('bsu-is-idle'); }, CONFIG.thresholds.idleAfter);
    };
    each(['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'focusin'], function (ev) {
      window.addEventListener(ev, rafThrottle(wake), { passive: true });
    });
    wake();
  }

  /* =======================================================================
     24  TABS AND ACCORDIONS
     Tablist: any [data-bsu-tablist] whose children carry data-bsu-target
     (the id of a panel). Without the script every panel stays visible.
     ======================================================================= */
  function initTabs(root) {
    if (!CONFIG.features.tabs) { return; }
    each(qsa('[data-bsu-tablist]:not([data-bsu-ready])', root), function (list) {
      list.setAttribute('data-bsu-ready', '1');
      list.setAttribute('role', 'tablist');
      var tabs = qsa('[data-bsu-target]', list);
      var panels = [];
      each(tabs, function (tab, i) {
        var panel = document.getElementById(tab.getAttribute('data-bsu-target'));
        panels.push(panel);
        if (!tab.id) { tab.id = 'bsu-tab-' + Math.random().toString(36).slice(2, 9); }
        tab.setAttribute('role', 'tab');
        tab.setAttribute('tabindex', i === 0 ? '0' : '-1');
        if (panel) {
          tab.setAttribute('aria-controls', panel.id);
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', tab.id);
          panel.setAttribute('tabindex', '0');
        }
      });
      var select = function (idx, focus) {
        each(tabs, function (t, i) {
          var on = i === idx;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.setAttribute('tabindex', on ? '0' : '-1');
          if (panels[i]) {
            panels[i].hidden = !on;
            if (on) { initReveal(panels[i]); initCounters(panels[i]); }
          }
        });
        if (focus) { tabs[idx].focus(); }
      };
      each(tabs, function (tab, i) {
        tab.addEventListener('click', function (e) { e.preventDefault(); select(i, false); });
        tab.addEventListener('keydown', function (e) {
          var k = e.key || e.keyCode, n = tabs.length, next = null;
          if (k === 'ArrowRight' || k === 39) { next = (i + 1) % n; }
          else if (k === 'ArrowLeft' || k === 37) { next = (i - 1 + n) % n; }
          else if (k === 'Home' || k === 36) { next = 0; }
          else if (k === 'End' || k === 35) { next = n - 1; }
          else if (k === 'Enter' || k === ' ' || k === 13 || k === 32) { e.preventDefault(); select(i, false); return; }
          if (next !== null) { e.preventDefault(); select(next, true); }
        });
      });
      var initial = 0;
      each(tabs, function (t, i) { if (t.getAttribute('data-bsu-selected') === 'true') { initial = i; } });
      select(initial, false);
    });
    each(qsa('.bsu-accordion__item:not([data-bsu-ready])', root), function (item) {
      item.setAttribute('data-bsu-ready', '1');
      var head = item.querySelector('.bsu-accordion__head');
      var panel = item.querySelector('.bsu-accordion__body');
      if (!head || !panel) { return; }
      if (!panel.id) { panel.id = 'bsu-acc-' + Math.random().toString(36).slice(2, 9); }
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-controls', panel.id);
      var sync = function () { head.setAttribute('aria-expanded', item.classList.contains('bsu-is-open') ? 'true' : 'false'); };
      var toggle = function () { item.classList.toggle('bsu-is-open'); sync(); };
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 13 || e.keyCode === 32) { e.preventDefault(); toggle(); }
      });
      sync();
    });
  }

  /* =======================================================================
     25  DROPDOWN HOVER INTENT
     Native menus open on :hover. A short hold after the pointer leaves
     stops them snapping shut when the pointer crosses a gap.
     ======================================================================= */
  function initHoverIntent() {
    if (!CONFIG.features.hoverIntent) { return; }
    var scope = '.fandom-community-header, .fandom-sticky-header';
    $(document).on('mouseleave', '.wds-dropdown, .wds-dropdown-level-nested', function () {
      var node = this;
      if (!$(node).closest(scope).length) { return; }
      node.classList.add('bsu-hover-hold');
      clearTimeout(node.bsuHoldTimer);
      node.bsuHoldTimer = setTimeout(function () { node.classList.remove('bsu-hover-hold'); }, CONFIG.thresholds.hoverHold);
    });
    $(document).on('mouseenter', '.wds-dropdown, .wds-dropdown-level-nested', function () {
      var node = this;
      clearTimeout(node.bsuHoldTimer);
      /* close any sibling menus still being held so two never overlap */
      $(node).siblings('.bsu-hover-hold').removeClass('bsu-hover-hold');
      $(node).parent().siblings().find('.bsu-hover-hold').removeClass('bsu-hover-hold');
    });
  }

  /* =======================================================================
     26  BOOT
     Global features run once; content features run on every
     wikipage.content hook (previews, dynamically rendered content).
     ======================================================================= */
  function safe(fn, arg) {
    try { fn(arg); } catch (e) {
      if (window.console && window.console.warn) { window.console.warn('[BSU] ' + (fn.name || 'feature') + ' skipped:', e); }
    }
  }
  function contentFeatures($content) {
    var root = contentRoot($content);
    safe(initSpoilers, root);
    safe(initNavboxes, root);
    safe(initTables, root);
    safe(initCodeCopy, root);
    safe(initTabs, root);
    safe(initPermalinks, root);
    safe(initReveal, root);
    safe(initImages, root);
    safe(initPointerFx, root);
    safe(initCounters, root);
    safe(initClosing, root);
    safe(initFloatGuard, root);
  }
  body.classList.add('bsu-js');
  applyStoredPrefs();
  function start() {
    safe(initClassification);
    safe(initSubtitle);
    safe(initToolbar);
    safe(initScrollUi);
    safe(initDock);
    safe(initAmbient);
    safe(initThemeTransition);
    safe(initAssetFallback);
    safe(initIdle);
    safe(initHoverIntent);
    if (mw.hook) { mw.hook('wikipage.content').add(contentFeatures); }
    else { contentFeatures(); }
  }
  $(function () {
    var started = false;
    var once = function () { if (!started) { started = true; start(); } };
    if (mw.loader && mw.loader.using) {
      mw.loader.using(['mediawiki.util', 'mediawiki.api', 'mediawiki.Title']).then(once, once);
      setTimeout(once, 4000);
    } else {
      once();
    }
  });
}(window, document, window.jQuery, window.mediaWiki));