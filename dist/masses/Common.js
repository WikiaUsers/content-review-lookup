/* =====================================================================
   MASSES WIKI | MediaWiki:Common.js
   Revision: The Arkane Record

   This wiki is the Arkane Record, kept by six desks: the Arkane Herald,
   Arkane News Network, the American Hero Service registry, the Institute
   of Parahuman Biology, City Hall, and Silas Masses with his field notes.
   This script is their machinery: it gives the reader tools, and it gives
   the Record a pulse. Works with MediaWiki:Common.css (classes .ms-*,
   tokens --ms-*).

   What it does
   01  New page shortcut in the community and sticky headers
   02  Back to top button
   03  Reading progress line, in the color of the desk on duty
   04  Section permalinks (copy a link to any heading)
   05  Spoilers that reveal on click, Enter or Space
   06  Accessible custom accordions, navboxes and spoiler panels
   07  Opt in table search (data-ms-filterable)
   08  Copy buttons on code blocks
   09  Stillness: one control that quiets every animation, remembered
   10  Scroll reveal for headings, panels and illustrations
   11  Float guard: article images never bleed into the next section
   12  Image arrival: loading images fade in instead of popping
   13  Spotlight and tilt on cards, states and evidence panels
   14  Counters that count up once when first seen
   15  Cipher text that resolves from shifting glyphs
   16  The city clock: Arkane's day, by the reader's own clock
   17  Gentle parallax for elements marked data-ms-parallax
   18  The atmosphere layer: ash and embers by night, dust by day
   19  The desk on duty: every page learns which desk keeps it
   20  The four wings: navigation tabs take their keeper's color
   21  Duty lights beside the wordmark
   22  The Wire: the desk on duty, in the corner, filing as you read
   23  Lenses: every camera lens on the page follows the reader, or wanders
   24  Idle: left alone, the Record drops into low power
   25  Shift change: a scan wipe between the Day and Night Editions
   26  One gentle word for reckless scrolling
   27  Section headings are scanned as they arrive
   28  Filed for the Record: a stamp at the end of a long page
   29  Summon by name: type a desk's name to call it to the Wire
   30  Stillness shared by the Wire and the standalone toggle
   31  Event layers, laid over the page and removed
   32  The kinetic ripple: a press in the margins bends the light
   33  Names the Record knows: type paragon, arles, charles, naomi,
       dybbuk or erin (or cinder, kinetic, inertia) anywhere outside a
       text field, and the Record answers in kind
   34  Scroll inertia: the ash is carried by a fast scroll, then let go

   Rules it keeps
   No third party code or network calls, no auto editing, no analytics.
   (The asset check reads the wiki's own wordmark and seal files.)
   Memory stays in the reader's own browser (localStorage) and holds only
   preferences and the time of the last visit.
   No change to wiki content, canon, global navigation or ads.
   Nothing the desks say reveals a secret the city does not already know.
   ES5 syntax only, so Fandom's script review accepts it unchanged.
   Every motion feature respects prefers-reduced-motion and Stillness.

   INSTALL: MediaWiki:Common.js on the Masses wiki
   NOTE: Fandom must enable site JavaScript and approve each revision.
   ===================================================================== */
/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.MassesRecordLoaded) {
        return;
    }
    window.MassesRecordLoaded = true;

    /* Switch any optional enhancement off here without removing its code. */
    var MS = {
        newPageButton: true,
        backToTop: true,
        readingProgress: true,
        sectionPermalinks: true,
        interactiveSpoilers: true,
        collapsiblePanels: true,
        searchableTables: true,
        codeCopyButtons: true,
        stillnessToggle: true,
        scrollReveal: true,
        floatGuard: true,
        imageArrival: true,
        spotlight: true,
        tilt: true,
        counters: true,
        cipher: true,
        celestial: true,
        parallax: true,
        atmosphere: true,
        console: true,
        optics: true,
        wings: true,
        dutyLights: true,
        idle: true,
        shiftChange: true,
        headingScan: true,
        endStamp: true,
        summonByName: true,
        ripple: true,
        events: true,
        scrollInertia: true,
        backToTopAfter: 520,
        atmosphereMinWidth: 900,
        idleAfter: 50000,
        chatterMin: 70000,
        chatterMax: 130000,
        chatterPerPage: 3,
        stillnessKey: 'ms-record-stillness',
        consoleKey: 'ms-record-wire',
        muteKey: 'ms-record-mute',
        visitKey: 'ms-record-visit'
    };

    var html = document.documentElement;
    html.classList.add('ms-js');

    /* Stillness is applied before anything else so nothing flickers into motion. */
    function readStillness() {
        try { return window.localStorage.getItem(MS.stillnessKey) === '1'; } catch (ignore) { return false; }
    }
    function writeStillness(on) {
        try { window.localStorage.setItem(MS.stillnessKey, on ? '1' : '0'); } catch (ignore) { /* private mode */ }
    }
    function readStore(key) {
        try { return window.localStorage.getItem(key); } catch (ignore) { return null; }
    }
    function writeStore(key, value) {
        try { window.localStorage.setItem(key, value); } catch (ignore) { /* private mode */ }
    }
    if (readStillness()) { html.classList.add('ms-still'); }

    mw.loader.using(['mediawiki.util']).then(function () {
        $(function () {
            var isArticleView = mw.config.get('wgAction') === 'view' &&
                Number(mw.config.get('wgNamespaceNumber')) >= 0;
            var reducedMotionQuery = window.matchMedia ?
                window.matchMedia('(prefers-reduced-motion: reduce)') : null;
            var finePointer = window.matchMedia ?
                window.matchMedia('(hover: hover) and (pointer: fine)').matches : false;
            var createPageUrl = mw.util.getUrl('Special:CreatePage');
            var root = getArticleRoot();
            var progressBar = null;
            var topButton = null;
            var scrollQueued = false;
            var lastHeaderCheck = 0;
            var revealObserver = null;
            var seenObserver = null;
            var guardTimer = null;
            var parallaxNodes = [];
            var atmosphere = null;
            var dutyDesk = 'herald';
            var consoleApi = null;
            var pointer = { x: -9999, y: -9999, active: false };

            if (mw.config.get('wgIsMainPage')) { html.classList.add('ms-mainpage'); }
            html.setAttribute('data-ms-ns', String(mw.config.get('wgNamespaceNumber')));

            function element(tag, className, text) {
                var node = document.createElement(tag);
                if (className) { node.className = className; }
                if (typeof text === 'string') { node.textContent = text; }
                return node;
            }

            function each(list, fn) {
                Array.prototype.forEach.call(list || [], fn);
            }

            function getArticleRoot() {
                return document.querySelector('.page-content .mw-parser-output') ||
                    document.querySelector('.page-content');
            }

            function motionAllowed() {
                var reduced = reducedMotionQuery ? reducedMotionQuery.matches : false;
                return !reduced && !html.classList.contains('ms-still');
            }

            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'The Arkane Record', autoHide: true });
                }
            }

            function insideInfobox(node) {
                return !!(node.closest && node.closest('.portable-infobox'));
            }

            /* Only approved fonts, through the --ms-font-* tokens. */
            function addEnhancementStyles() {
                if (document.getElementById('ms-commonjs-styles')) { return; }
                var styles = element('style');
                styles.id = 'ms-commonjs-styles';
                styles.textContent = [
                    '.fandom-sticky-header .ms-sticky-newpage{height:32px;margin-right:5px;padding:3px 10px 0;min-width:34px;justify-content:center;}',
                    '.fandom-sticky-header .ms-sticky-newpage__label{display:none;}',
                    '.fandom-sticky-header .ms-sticky-newpage__icon{font-size:21px;line-height:1;}',
                    '.ms-reading-progress{position:fixed;left:0;bottom:0;z-index:21;width:100%;height:3px;pointer-events:none;opacity:0;transition:opacity .2s ease;}',
                    '.ms-reading-progress.is-visible{opacity:1;}',
                    '.ms-reading-progress__fill{height:100%;width:100%;transform:scaleX(0);transform-origin:left center;background:linear-gradient(90deg,var(--ms-desk),var(--ms-gold),var(--ms-desk));box-shadow:0 0 5px var(--ms-glow);}',
                    '.ms-section-permalink{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;min-width:25px;min-height:25px;margin-left:9px;padding:0 4px;border:1px solid transparent;border-radius:3px;background:transparent;color:var(--ms-text-mute);font:600 15px/1 var(--ms-font-ui);cursor:pointer;opacity:.56;}',
                    '.page-content h2:hover .ms-section-permalink,.page-content h3:hover .ms-section-permalink,.ms-section-permalink:focus-visible{opacity:1;color:var(--ms-accent-hot);border-color:var(--ms-edge);}',
                    '.ms-section-permalink:focus-visible,.ms-code-copy:focus-visible,.ms-table-filter__input:focus-visible{outline:2px solid var(--ms-accent-hot);outline-offset:2px;}',
                    '.ms-code-wrap{position:relative;}',
                    '.ms-code-copy{position:absolute;top:7px;right:7px;z-index:1;padding:5px 9px;background:var(--ms-surface-2);color:var(--ms-accent-hot);border:1px solid var(--ms-edge);border-radius:3px;font:600 11px/1.3 var(--ms-font-ui);cursor:pointer;}',
                    '.ms-code-copy:hover{background:var(--ms-accent);color:var(--ms-on-accent);}',
                    '.ms-table-filter{display:flex;align-items:center;flex-wrap:wrap;gap:9px;margin:13px 0 6px;padding:9px 11px;background:var(--ms-surface-2);border:1px solid var(--ms-edge);}',
                    '.ms-table-filter__label{color:var(--ms-text-dim);font:600 12px/1.4 var(--ms-font-ui);letter-spacing:.04em;}',
                    '.ms-table-filter__input{flex:1 1 175px;min-width:100px;padding:7px 9px;background:var(--ms-surface);color:var(--ms-text);border:1px solid var(--ms-line-strong);border-radius:2px;font:400 13px/1.3 var(--ms-font-ui);}',
                    '.ms-table-filter__count{color:var(--ms-text-mute);font:400 12px/1.3 var(--ms-font-meta);}',
                    '.ms-spoiler[data-ms-spoiler-ready="1"]:focus-visible{outline:2px solid var(--ms-accent-hot);outline-offset:3px;}',
                    '.ms-accordion__head[role="button"]:focus-visible,.ms-navbox__head[role="button"]:focus-visible,.ms-spoiler-panel__head[role="button"]:focus-visible{outline:2px solid var(--ms-accent-hot);outline-offset:-3px;}',
                    '.ms-js-collapsed > .ms-accordion__content,.ms-js-collapsed > .ms-spoiler-panel__content,.ms-js-collapsed > .ms-navbox__content,.ms-js-collapsed > .ms-navbox__row,.ms-js-collapsed > .ms-navbox__above,.ms-js-collapsed > .ms-navbox__below{display:none!important;}',
                    '.ms-sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}',
                    '@media print{.ms-reading-progress,.ms-section-permalink,.ms-code-copy,.ms-table-filter{display:none!important;}}',
                    '@media (prefers-reduced-motion:reduce){.ms-reading-progress,.ms-section-permalink{transition:none!important;}}'
                ].join('\n');
                (document.head || document.documentElement).appendChild(styles);
            }

            /* 01. "New Page" joins Fandom's existing header shortcut tools,
               in both the community header and the sticky header. */
            function addNewPageButton() {
                if (!MS.newPageButton || !mw.config.get('wgUserName')) { return; }
                var hosts = document.querySelectorAll(
                    '.fandom-community-header .wiki-tools, ' +
                    '.fandom-sticky-header .wiki-tools'
                );
                /* Fallback for older desktop layouts without header shortcuts. */
                if (!hosts.length) {
                    hosts = document.querySelectorAll('.page-header__actions');
                }
                each(hosts, function (host, index) {
                    if (host.querySelector('.ms-sticky-newpage')) { return; }
                    var link = element('a', 'ms-sticky-newpage');
                    link.id = 'ms-newpage-shortcut-' +
                        (host.closest('.fandom-sticky-header') ? 'sticky' :
                            host.closest('.fandom-community-header') ? 'community' : 'page-' + index);
                    link.href = createPageUrl;
                    link.title = 'Open a new page in the Arkane Record';
                    link.setAttribute('aria-label', 'Create a new page');
                    link.setAttribute('data-ms-keeper-label', 'NEW RECORD');
                    var icon = element('span', 'ms-sticky-newpage__icon', '+');
                    icon.setAttribute('aria-hidden', 'true');
                    var label = element('span', 'ms-sticky-newpage__label', 'New Record');
                    link.appendChild(icon);
                    link.appendChild(label);
                    host.insertBefore(link, host.firstChild);
                });
            }

            /* 02. Back to top, matching Common.css section 64. */
            function addBackToTop() {
                if (!MS.backToTop || topButton) { return; }
                topButton = element('button', 'ms-back-to-top');
                topButton.type = 'button';
                topButton.id = 'ms-back-to-top';
                topButton.title = 'Back to top';
                topButton.setAttribute('aria-label', 'Back to top of the page');
                var arrow = element('span', 'ms-back-to-top__arrow', '↑');
                arrow.setAttribute('aria-hidden', 'true');
                topButton.appendChild(arrow);
                topButton.appendChild(element('span', 'ms-back-to-top__label', 'Top'));
                topButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                });
                document.body.appendChild(topButton);
            }

            /* 03. Thin reading progress line along the bottom of the viewport. */
            function addReadingProgress() {
                if (!MS.readingProgress || !isArticleView || progressBar || !root) { return; }
                progressBar = element('div', 'ms-reading-progress');
                progressBar.setAttribute('aria-hidden', 'true');
                progressBar.appendChild(element('div', 'ms-reading-progress__fill'));
                document.body.appendChild(progressBar);
            }

            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom recreates its sticky header after scrolling. */
                if (MS.newPageButton && y > 100 && Date.now() - lastHeaderCheck > 1200) {
                    lastHeaderCheck = Date.now();
                    addNewPageButton();
                }
                if (topButton) {
                    topButton.classList.toggle('is-visible', y > MS.backToTopAfter);
                }
                if (progressBar && root && document.documentElement.contains(root)) {
                    var rect = root.getBoundingClientRect();
                    var articleTop = rect.top + y;
                    var articleEnd = rect.bottom + y - viewH * 0.6;
                    var travel = Math.max(1, articleEnd - articleTop);
                    var fraction = Math.max(0, Math.min(1, (y - articleTop) / travel));
                    progressBar.firstChild.style.transform = 'scaleX(' + fraction.toFixed(4) + ')';
                    progressBar.classList.toggle('is-visible', y > articleTop + 90);
                }
                updateParallax(viewH);
            }

            function onScroll() {
                if (scrollQueued) { return; }
                scrollQueued = true;
                window.requestAnimationFrame(updateScrollUI);
            }

            /* Clipboard: modern API, with a legacy fallback. */
            function copyText(value, button) {
                function finish(ok) {
                    if (!ok) { notice('Copy failed. Select the text and copy it by hand.'); return; }
                    var original = button.textContent;
                    button.textContent = 'Copied';
                    window.setTimeout(function () { button.textContent = original; }, 1500);
                }
                if (window.navigator.clipboard && window.navigator.clipboard.writeText) {
                    window.navigator.clipboard.writeText(value).then(function () {
                        finish(true);
                    }, function () {
                        finish(fallbackCopy(value));
                    });
                } else {
                    finish(fallbackCopy(value));
                }
            }

            function fallbackCopy(value) {
                var field = element('textarea');
                field.value = value;
                field.setAttribute('readonly', '');
                field.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
                document.body.appendChild(field);
                field.select();
                var ok = false;
                try { ok = document.execCommand('copy'); } catch (ignore) { ok = false; }
                if (field.parentNode) { field.parentNode.removeChild(field); }
                return ok;
            }

            /* 04. Copy accurate deep links from headings, without replacing [edit]. */
            function addSectionPermalinks(scope) {
                if (!MS.sectionPermalinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.querySelector('.ms-section-permalink')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var button = element('button', 'ms-section-permalink', '§');
                    button.type = 'button';
                    button.title = 'Copy link to this section';
                    button.setAttribute('aria-label', 'Copy link to section: ' +
                        (headline || heading).textContent.trim());
                    button.addEventListener('click', function () {
                        var url = window.location.href.split('#')[0] + '#' + encodeURIComponent(id);
                        copyText(url, button);
                    });
                    heading.appendChild(button);
                });
            }

            /* 05. Spoilers: click, Enter or Space to reveal; again to conceal. */
            function addInteractiveSpoilers(scope) {
                if (!MS.interactiveSpoilers) { return; }
                each(scope.querySelectorAll('.ms-spoiler'), function (spoiler) {
                    if (spoiler.getAttribute('data-ms-spoiler-ready') || spoiler.hasAttribute('data-ms-no-reveal')) { return; }
                    if (spoiler.querySelector('button,a,input,select,textarea')) { return; }
                    spoiler.setAttribute('data-ms-spoiler-ready', '1');
                    if (!spoiler.hasAttribute('tabindex')) { spoiler.tabIndex = 0; }
                    spoiler.setAttribute('role', 'button');
                    spoiler.setAttribute('aria-label', 'Reveal or conceal spoiler');
                    spoiler.setAttribute('aria-pressed', spoiler.classList.contains('ms-spoiler-revealed') ? 'true' : 'false');
                    function toggleSpoiler() {
                        var open = spoiler.classList.toggle('ms-spoiler-revealed');
                        spoiler.setAttribute('aria-pressed', open ? 'true' : 'false');
                    }
                    spoiler.addEventListener('click', toggleSpoiler);
                    spoiler.addEventListener('keydown', function (event) {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            toggleSpoiler();
                        }
                    });
                });
            }

            /* 06. Record accordions, navboxes and spoiler panels.
               Respects MediaWiki's native mw-collapsible when present. */
            function addCollapsiblePanels(scope) {
                if (!MS.collapsiblePanels) { return; }
                var configs = [
                    ['.ms-accordion', '.ms-accordion__head', '.ms-accordion__content'],
                    ['.ms-spoiler-panel', '.ms-spoiler-panel__head', '.ms-spoiler-panel__content'],
                    ['.ms-navbox', '.ms-navbox__head', '.ms-navbox__content,.ms-navbox__row,.ms-navbox__above,.ms-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-ms-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var children = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!children.length) { return; }
                        panel.setAttribute('data-ms-toggle-ready', '1');
                        if (!head.matches('button')) {
                            head.setAttribute('role', 'button');
                            head.setAttribute('tabindex', '0');
                        }
                        head.setAttribute('aria-expanded', panel.classList.contains('mw-collapsed') ? 'false' : 'true');
                        var usesNative = panel.classList.contains('mw-collapsible');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('ms-js-collapsed');
                        }
                        function sync() {
                            head.setAttribute('aria-expanded', panel.classList.contains('mw-collapsed') ? 'false' : 'true');
                            scheduleFloatGuard();
                        }
                        function toggle() {
                            if (usesNative) {
                                var nativeLink = panel.querySelector('.mw-collapsible-toggle a, .mw-collapsible-toggle button');
                                if (nativeLink) {
                                    nativeLink.click();
                                    window.setTimeout(sync, 0);
                                    return;
                                }
                            }
                            var collapsed = panel.classList.toggle('mw-collapsed');
                            panel.classList.toggle('ms-js-collapsed', collapsed);
                            sync();
                        }
                        head.addEventListener('click', function (event) {
                            if (event.target !== head && event.target.closest('a,button,input,select,textarea')) { return; }
                            toggle();
                        });
                        head.addEventListener('keydown', function (event) {
                            if (event.key !== 'Enter' && event.key !== ' ') { return; }
                            if (event.target !== head || head.matches('button')) { return; }
                            event.preventDefault();
                            toggle();
                        });
                    });
                });
            }

            /* 07. Opt in table search: add data-ms-filterable to any wiki table.
               Does not modify rows, their content or the page source. */
            function addSearchableTables(scope) {
                if (!MS.searchableTables) { return; }
                each(scope.querySelectorAll('table[data-ms-filterable], table.ms-filterable'), function (table) {
                    if (table.getAttribute('data-ms-filter-ready')) { return; }
                    var rows = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (row) {
                        return !!row.querySelector('td');
                    });
                    if (!rows.length) { return; }
                    table.setAttribute('data-ms-filter-ready', '1');
                    var bar = element('div', 'ms-table-filter');
                    var id = 'ms-table-search-' + Math.random().toString(36).slice(2, 9);
                    var label = element('label', 'ms-table-filter__label', 'Search this table');
                    label.htmlFor = id;
                    var input = element('input', 'ms-table-filter__input');
                    input.id = id;
                    input.type = 'search';
                    input.placeholder = 'Filter entries…';
                    input.autocomplete = 'off';
                    var counter = element('span', 'ms-table-filter__count', rows.length + ' entries');
                    counter.setAttribute('aria-live', 'polite');
                    bar.appendChild(label);
                    bar.appendChild(input);
                    bar.appendChild(counter);
                    table.parentNode.insertBefore(bar, table);
                    input.addEventListener('input', function () {
                        var term = input.value.trim().toLocaleLowerCase();
                        var shown = 0;
                        rows.forEach(function (row) {
                            var match = !term || row.textContent.toLocaleLowerCase().indexOf(term) !== -1;
                            row.hidden = !match;
                            row.style.display = match ? '' : 'none';
                            if (match) { shown++; }
                        });
                        counter.textContent = shown + ' / ' + rows.length + ' entries';
                        scheduleFloatGuard();
                    });
                });
            }

            /* 08. Copy buttons on preformatted examples. */
            function addCodeCopyButtons(scope) {
                if (!MS.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-ms-code-ready') || pre.closest('.mw-highlight')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-ms-code-ready', '1');
                    var wrapper = element('div', 'ms-code-wrap');
                    pre.parentNode.insertBefore(wrapper, pre);
                    wrapper.appendChild(pre);
                    var copy = element('button', 'ms-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () { copyText(pre.textContent, copy); });
                    wrapper.appendChild(copy);
                });
            }

            /* 09. Stillness toggle: quiets the whole Record for this reader. */
            function addStillnessToggle() {
                if (!MS.stillnessToggle || MS.console || document.getElementById('ms-ambience-toggle')) { return; }
                if (mw.config.get('wgAction') !== 'view') { return; }
                var button = element('button', 'ms-ambience-toggle');
                button.type = 'button';
                button.id = 'ms-ambience-toggle';
                var mark = element('span', 'ms-ambience-toggle__mark', '◎');
                mark.setAttribute('aria-hidden', 'true');
                var label = element('span', 'ms-ambience-toggle__label');
                button.appendChild(mark);
                button.appendChild(label);
                function render() {
                    var still = html.classList.contains('ms-still');
                    label.textContent = still ? 'Wake the Record' : 'Still the Record';
                    button.title = still ? 'Turn animations back on' : 'Turn animations off';
                    button.setAttribute('aria-pressed', still ? 'true' : 'false');
                    button.setAttribute('aria-label', still ? 'Animations are off. Turn them on.' : 'Animations are on. Turn them off.');
                }
                button.addEventListener('click', function () {
                    setStillness(!html.classList.contains('ms-still'));
                    render();
                });
                render();
                document.body.appendChild(button);
            }

            /* One shared observer for "do this once, the first time it is seen". */
            function whenSeen(node, callback) {
                if (!('IntersectionObserver' in window)) { callback(node); return; }
                if (!seenObserver) {
                    seenObserver = new window.IntersectionObserver(function (entries) {
                        entries.forEach(function (entry) {
                            if (!entry.isIntersecting) { return; }
                            seenObserver.unobserve(entry.target);
                            var list = entry.target.msSeenCallbacks || [];
                            entry.target.msSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.msSeenCallbacks = node.msSeenCallbacks || [];
                node.msSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* 10. Scroll reveal. Nothing is hidden unless the observer exists
               and motion is allowed, so content can never be stranded unseen. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.ms-card', '.ms-roster__item', '.ms-feature', '.ms-document',
                '.ms-timeline__entry', '.ms-artifact-panel', '.ms-figure', '.thumb',
                'figure', '.ms-pullquote', '.ms-quote', 'blockquote', '.ms-callout',
                '.ms-organization', '.ms-location', '.ms-starfield', '.ms-fog',
                '.ms-circuit', '.ms-threads', '.ms-directory-tile', '.ms-character-gallery__item',
                '.ms-stats', '.ms-track > li', '.ms-verdict', '.ms-image-strip',
                '.ms-map-panel', '.ms-conversation', 'table.wikitable', '.ms-log',
                '.ms-states__item', '.ms-terminal', '.ms-panels', '.ms-balance',
                '.ms-emblem', '.ms-hud', '.ms-actionlines', '[data-ms-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.ms-card-grid,.ms-roster,.ms-directory-grid,.ms-character-gallery,.ms-track,.ms-figure-row,.ms-states,[data-ms-stagger]';

            function addScrollReveal(scope) {
                if (!MS.scrollReveal || !isArticleView || !motionAllowed()) { return; }
                if (!('IntersectionObserver' in window)) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                if (!revealObserver) {
                    revealObserver = new window.IntersectionObserver(function (entries) {
                        entries.forEach(function (entry) {
                            if (!entry.isIntersecting) { return; }
                            entry.target.classList.add('is-revealed');
                            revealObserver.unobserve(entry.target);
                        });
                    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
                }
                each(area.querySelectorAll(REVEAL_SELECTOR), function (node) {
                    if (node.classList.contains('ms-reveal') || node.hasAttribute('data-ms-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .ms-navbox, .ms-no-motion')) { return; }
                    if (node.parentElement && node.parentElement.closest('.ms-reveal')) { return; }
                    if (node.matches('.tright, .ms-figure--right, figure.mw-halign-right')) {
                        node.classList.add('ms-reveal--right');
                    } else if (node.matches('.tleft, .ms-figure--left, figure.mw-halign-left')) {
                        node.classList.add('ms-reveal--left');
                    } else if (node.matches('.ms-figure, .thumb, figure, .ms-starfield, .ms-artifact-panel, .ms-hud, .ms-terminal')) {
                        node.classList.add('ms-reveal--bloom');
                    }
                    /* data-ms-reveal="left|right|bloom" picks a direction by hand. */
                    var wanted = node.getAttribute('data-ms-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'bloom') {
                        node.classList.add('ms-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var index = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--ms-reveal-delay', ((index % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('ms-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('ms-reveal-ready');
            }

            /* 11. Float guard. Infoboxes may run the length of an article, but an
               illustration belongs to its own section. When an article image from
               one section would hang down into the next, the next heading clears it. */
            var FLOAT_SELECTOR = '.tright,.tleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.ms-figure--right,.ms-figure--left,.floatright,.floatleft';

            function floatSide(node) {
                if (node.matches('.tleft, figure.mw-halign-left, .ms-figure--left, .floatleft')) { return 'left'; }
                return 'right';
            }

            function runFloatGuard() {
                guardTimer = null;
                if (!MS.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var headings = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .ms-navbox, .ms-card, .ms-feature');
                });
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    box.classList.remove('ms-clear-right', 'ms-clear-left');
                });
                if (!floats.length) { return; }
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (fig) {
                        /* Only images that come before this heading in the page. */
                        if (!(fig.compareDocumentPosition(box) & 4)) { return; }
                        if (fig.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(fig) === 'left' ? 'ms-clear-left' : 'ms-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }

            function scheduleFloatGuard() {
                if (!MS.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* 12. Image arrival: images still loading fade in when ready. */
            function addImageArrival(scope) {
                if (!MS.imageArrival || !isArticleView) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-ms-img-ready')) { return; }
                    img.setAttribute('data-ms-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('ms-img-pending');
                    function arrive() {
                        img.classList.remove('ms-img-pending');
                        img.classList.add('ms-img-arrived');
                        img.removeEventListener('load', arrive);
                        img.removeEventListener('error', arrive);
                    }
                    img.addEventListener('load', arrive);
                    img.addEventListener('error', arrive);
                    /* Never leave an image invisible if the load event is missed. */
                    window.setTimeout(arrive, 4000);
                });
            }

            /* 13. Spotlight and tilt. */
            var SPOT_SELECTOR = '.ms-card,.ms-roster__item,.ms-directory-tile,.ms-artifact-panel,' +
                '.ms-feature,.ms-character-gallery__item,.ms-states__item,.ms-spot,.ms-tilt-on';
            var TILT_SELECTOR = '.ms-card,.ms-roster__item,.ms-directory-tile,.ms-character-gallery__item,.ms-states__item,.ms-tilt-on';

            function resetTilts() {
                each(document.querySelectorAll('.ms-tilt'), function (node) {
                    node.style.removeProperty('--ms-rx');
                    node.style.removeProperty('--ms-ry');
                    node.classList.remove('is-tilting');
                });
            }

            function addSpotlightAndTilt(scope) {
                if (!finePointer || (!MS.spotlight && !MS.tilt)) { return; }
                each(scope.querySelectorAll(SPOT_SELECTOR), function (node) {
                    if (node.getAttribute('data-ms-spot-ready')) { return; }
                    node.setAttribute('data-ms-spot-ready', '1');
                    var canTilt = MS.tilt && node.matches(TILT_SELECTOR) && !node.closest('.ms-no-motion');
                    if (canTilt) { node.classList.add('ms-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (MS.spotlight) {
                            node.style.setProperty('--ms-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--ms-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            var ry = ((x / rect.width) - 0.5) * 7;
                            var rx = (0.5 - (y / rect.height)) * 5;
                            node.style.setProperty('--ms-rx', rx.toFixed(2) + 'deg');
                            node.style.setProperty('--ms-ry', ry.toFixed(2) + 'deg');
                            node.classList.add('is-tilting');
                        }
                    }
                    node.addEventListener('mousemove', function (event) {
                        lastX = event.clientX;
                        lastY = event.clientY;
                        if (!queued) {
                            queued = true;
                            window.requestAnimationFrame(paint);
                        }
                    });
                    node.addEventListener('mouseleave', function () {
                        if (!canTilt) { return; }
                        node.classList.remove('is-tilting');
                        node.style.removeProperty('--ms-rx');
                        node.style.removeProperty('--ms-ry');
                    });
                });
            }

            /* 14. Counters: <span data-ms-count="1000">1,000</span> */
            function addCounters(scope) {
                if (!MS.counters) { return; }
                each(scope.querySelectorAll('[data-ms-count]'), function (node) {
                    if (node.getAttribute('data-ms-count-ready')) { return; }
                    node.setAttribute('data-ms-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-ms-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-ms-decimals') || '0', 10) || 0;
                    var finalText = node.textContent;
                    function format(value) {
                        return value.toLocaleString(undefined, {
                            minimumFractionDigits: decimals,
                            maximumFractionDigits: decimals
                        });
                    }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var start = null;
                        var duration = 1500;
                        node.setAttribute('aria-label', finalText);
                        function frame(now) {
                            if (start === null) { start = now; }
                            var t = Math.min(1, (now - start) / duration);
                            var eased = 1 - Math.pow(1 - t, 3);
                            node.textContent = format(target * eased);
                            if (t < 1) {
                                window.requestAnimationFrame(frame);
                            } else {
                                node.textContent = finalText;
                                node.removeAttribute('aria-label');
                            }
                        }
                        window.requestAnimationFrame(frame);
                    });
                });
            }

            /* 15. Cipher text: resolves from shifting glyphs once, when seen.
               A hidden copy carries the true line for screen readers throughout. */
            var CIPHER_GLYPHS = '01ØΔΣΠΘΖΩ◇◎⌬';
            function addCipher(scope) {
                if (!MS.cipher) { return; }
                each(scope.querySelectorAll('.ms-cipher'), function (node) {
                    if (node.getAttribute('data-ms-cipher-ready')) { return; }
                    node.setAttribute('data-ms-cipher-ready', '1');
                    if (node.children.length) { return; } /* plain text lines only */
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', original);
                        visible.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'ms-sr-only', original);
                        node.textContent = '';
                        node.appendChild(visible);
                        node.appendChild(spoken);
                        node.classList.add('is-ciphering');
                        var length = original.length;
                        var start = null;
                        var duration = Math.min(1800, 500 + length * 35);
                        function frame(now) {
                            if (start === null) { start = now; }
                            var progress = Math.min(1, (now - start) / duration);
                            var settled = Math.floor(progress * length);
                            var out = '';
                            for (var i = 0; i < length; i++) {
                                var ch = original.charAt(i);
                                if (i < settled || ch === ' ') {
                                    out += ch;
                                } else {
                                    out += CIPHER_GLYPHS.charAt(Math.floor(Math.random() * CIPHER_GLYPHS.length));
                                }
                            }
                            visible.textContent = out;
                            if (progress < 1) {
                                window.requestAnimationFrame(frame);
                            } else {
                                node.textContent = original;
                                node.classList.remove('is-ciphering');
                            }
                        }
                        window.requestAnimationFrame(frame);
                    });
                });
            }

            /* 16. The city clock. Arkane's day by the reader's own clock: the
               harbor at dawn, the rush through Central, the night desk at ANN.
               Phases drive the orb color and the Record's own sense of hour. */
            var BELLS = [
                { from: 0, to: 5, phase: 'night', period: 'Night desk', note: 'ANN overnight, the APD on patrol' },
                { from: 5, to: 7, phase: 'dawn', period: 'Harbor dawn', note: 'the cranes waking in East Harbor' },
                { from: 7, to: 9, phase: 'day', period: 'Morning rush', note: 'Central Station at capacity' },
                { from: 9, to: 12, phase: 'day', period: 'Business hours', note: 'City Hall open in Old Arkane' },
                { from: 12, to: 13, phase: 'day', period: 'Midday', note: 'lunch crowds on Founders’ Square' },
                { from: 13, to: 17, phase: 'day', period: 'Afternoon', note: 'the Herald going to press' },
                { from: 17, to: 19, phase: 'dusk', period: 'Evening rush', note: 'the Union Bridge crawling' },
                { from: 19, to: 21, phase: 'dusk', period: 'Lamplight', note: 'porch lights coming on in Briarwood' },
                { from: 21, to: 24, phase: 'night', period: 'Night edition', note: 'the ANN late desk on air' }
            ];
            function currentBell() {
                var hour = new Date().getHours();
                for (var i = 0; i < BELLS.length; i++) {
                    if (hour >= BELLS[i].from && hour < BELLS[i].to) { return BELLS[i]; }
                }
                return BELLS[0];
            }
            function updateCelestial(scope) {
                if (!MS.celestial) { return; }
                var bell = currentBell();
                each((scope || document).querySelectorAll('.ms-clock, .ms-celestial'), function (node) {
                    node.setAttribute('data-ms-phase', bell.phase);
                    var label = node.querySelector('.ms-clock__label, .ms-celestial__label');
                    if (label && (!label.textContent.trim() || label.getAttribute('data-ms-auto') === '1')) {
                        label.setAttribute('data-ms-auto', '1');
                        label.textContent = '';
                        var strong = element('b', '', bell.period);
                        label.appendChild(strong);
                        label.appendChild(document.createTextNode(' · ' + bell.note));
                    }
                    node.setAttribute('role', 'img');
                    node.setAttribute('aria-label', 'Arkane at this hour: ' + bell.period + ', ' + bell.note);
                });
                html.setAttribute('data-ms-phase', bell.phase);
            }

            /* The six desks that keep the Record. Every line is written in the
               voice of the desk that files it. {tokens} are filled live. */
            var DESK_ORDER = ['herald', 'ann', 'ahs', 'ipb', 'city', 'silas'];
            var DESKS = {
                herald: {
                    name: 'The Herald', nick: 'The Herald', keeper: 'THE HERALD', role: 'The Arkane Herald · The morgue',
                    greet: [
                        'You are in the morgue now. Every story the Herald ever printed is kept down here, including the ones it got wrong.',
                        'The Herald has covered this city since before it had heroes. Read slowly. The dead are patient.',
                        'Morning edition or night, the presses ran. This is what they kept.'
                    ],
                    idle: ['Take your time. Newsprint is not going anywhere. It has outlived better readers than either of us.'],
                    back: ['Welcome back. Nothing in the morgue has moved in {days} days. That is rather the point of a morgue.'],
                    end: ['That is everything the Herald has filed on this. The next edition will have more. It always does.'],
                    fast: ['A careful reader can tell a headline from a story. Slow down. The story is underneath.'],
                    night: ['The night edition goes to press about now. Somewhere upstairs a sub editor is cutting a life down to forty words.'],
                    light: ['The day edition is out. Arkane is reading over its coffee.'],
                    dark: ['The night edition. The city reads differently after dark. So do we.'],
                    summon: ['The Herald. Which year do you need?'],
                    ambient: [
                        'The Herald keeps a rule about obituaries: never more than the life deserves, never less.',
                        'Settled in 1684, incorporated in 1817, still arguing with itself. That is Arkane in one line.',
                        'Every name in the morgue was a person before it was a headline. The good editors never forget it. The great ones never let you forget it.'
                    ]
                },
                ann: {
                    name: 'ANN', nick: 'ANN', keeper: 'ANN', role: 'Arkane News Network · Live',
                    greet: [
                        'This is ANN, live from Arkane. Welcome to the Record. Stay with us.',
                        'Good {daypart}, Arkane. You are reading the Record, and ANN is on the wire.',
                        'ANN here. In Arkane right now: {period}, {note}.'
                    ],
                    idle: ['ANN is still on air. Take a breath. We will be here when you are ready.'],
                    back: ['Welcome back to ANN. You have been off the air {days} days. Here is what you missed: keep reading.'],
                    end: ['That is the full report. ANN will update this record as the story moves.'],
                    fast: ['Breaking news is not a race. Even we let the footage play.'],
                    night: ['ANN overnight. The skyline cameras are rolling, the newsroom is quiet, and the city is not sleeping either.'],
                    light: ['ANN in daylight. The camera on the Tower can see all the way out to Breakwater.'],
                    dark: ['ANN after dark. Keep the volume low. Arkane is listening.'],
                    summon: ['ANN. We are live. What is the story?'],
                    ambient: [
                        'ANN traffic: the Union Bridge is moving, the Breakwater ferry is running, and nobody has thrown a car through anything since Tuesday.',
                        'ANN weather: Atlantic fog over the harbor tonight. Visibility poor along East Harbor and the Outer Islands.',
                        'ANN overnight: the cameras on the Arkane Tower roll all night. Most nights they see nothing at all. The city is grateful for those nights.'
                    ]
                },
                ahs: {
                    name: 'The AHS', nick: 'The Registry', keeper: 'THE AHS', role: 'American Hero Service · Registry',
                    greet: [
                        'American Hero Service, public registry. Records shown are those released to the public. Confidential identities remain confidential.',
                        'Registry open. Every licensed hero in America has a file here. Not every file has a face.',
                        'You are viewing public records. The rest are kept where they belong.'
                    ],
                    idle: ['Session idle for {idle} seconds. The registry will remain open.'],
                    back: ['Returning reader. Last access {days} days ago. No change to your clearance.'],
                    end: ['End of public file. Further detail requires a clearance this page cannot grant.'],
                    fast: ['Registry advisory: a file read at speed is a file read wrong.'],
                    night: ['After hours. The registry never closes. Neither does the work it records.'],
                    light: ['Lighting updated. Registry unaffected.'],
                    dark: ['Lighting updated. Registry unaffected.'],
                    summon: ['American Hero Service. State the name on the file.'],
                    ambient: [
                        'Registry reminder: a threat classification measures consequence, not character. Two people may carry the same level and never once agree.',
                        'One in ten thousand. That figure is printed on every pamphlet in every AHS office in America.',
                        'The International Hero Federation counts 143 participating countries. The other 52 have opinions of their own.'
                    ]
                },
                ipb: {
                    name: 'The Institute', nick: 'The Institute', keeper: 'THE INSTITUTE', role: 'Institute of Parahuman Biology',
                    greet: [
                        'Institute of Parahuman Biology. Every signature has an architecture. We are here to read it.',
                        'Welcome. Please note that how a power looks and how a power works are separate questions. We answer the second.',
                        'This record runs about {words} words, roughly {minutes} minutes. We measured. We measure everything.'
                    ],
                    idle: ['No activity for {idle} seconds. Resting values are recorded too. They are often the most honest.'],
                    back: ['Returning reader. {days} days since your last reading. Baselines updated.'],
                    end: ['Record complete. Conclusions remain provisional. Conclusions should always remain provisional.'],
                    fast: ['Your reading velocity exceeds comprehension thresholds. We would advise against testing that in the field.'],
                    night: ['The laboratories in the University District are still lit. Somebody is always awake with a sample.'],
                    light: ['Ambient light increased. Optical conditions noted.'],
                    dark: ['Ambient light decreased. The ash in the air is easier to see like this.'],
                    summon: ['The Institute. Name the signature, or describe what it does. Never only how it looks.'],
                    ambient: [
                        'There are thirteen classes of signature. The thirteenth exists for everything the first twelve cannot yet explain.',
                        'One confirmed natural dual signature in the entire scientific record. The Institute would very much like a second look at him.',
                        'A signature has three parts: a biological foundation, an activation mechanism and a functional expression. Most people only ever see the third.'
                    ]
                },
                city: {
                    name: 'City Hall', nick: 'City Hall', keeper: 'CITY HALL', role: 'City of Arkane · Records and dispatch',
                    greet: [
                        'City of Arkane, municipal records. Twelve districts, 3.4 million residents, one of whom is you. Welcome.',
                        'City Hall. Please keep to the sidewalks, the bike lanes and the facts.',
                        'You have entered the municipal record. Form A is for complaints. Form B is for complaints about superheroes. Form B is longer.'
                    ],
                    idle: ['You have been parked here a while. The city will not ticket you. This time.'],
                    back: ['Welcome back to Arkane. {days} days away. The potholes on Founders’ Square missed you.'],
                    end: ['End of municipal record. Corrections may be filed in person at City Hall, Old Arkane. Bring two forms of identification and your patience.'],
                    fast: ['Slow down. This is a school zone. All of Arkane is a school zone, if you think about it.'],
                    night: ['Night shift at dispatch. The APD has four calls on the board, and three of them are the same raccoon in Briarwood.'],
                    light: ['Streetlights off. Daylight is now the city’s problem.'],
                    dark: ['Streetlights on across all twelve districts. Well. Eleven. Southbank has filed a ticket.'],
                    summon: ['City Hall, records and dispatch. Which district?'],
                    ambient: [
                        'Dispatch note: an unlicensed Parahuman lifted a delivery truck off a cyclist on the Union Bridge this morning. Nobody filed a complaint. Somebody filed a thank you.',
                        'The Arkane Tower stands 486 meters tall. City Hall would like to remind everyone that it is not a superhero headquarters, whatever the tour guides say.',
                        'Municipal reminder: the Breakwater ferry runs on the weather, not the timetable. The timetable is a suggestion.'
                    ]
                },
                silas: {
                    name: 'Silas', nick: 'Silas', keeper: 'SILAS', role: 'Silas Masses · Field notes',
                    greet: [
                        'Hey. These are the notes I keep when nobody is paying me to keep them. Read whatever you like.',
                        'You found the margins. Most people skip them. The margins are where everybody tells the truth.',
                        'Ask the obvious question first. It is usually the one nobody wants to answer.'
                    ],
                    idle: ['Still there? Good. The best interviews have long pauses in them.'],
                    back: ['Look who came back. {days} days. I had a theory you would. I have a lot of theories.'],
                    end: ['That is the record. It is not the whole story. It never is. Go and ask somebody who was there.'],
                    fast: ['Slow down. Nobody ever got the real story by reading only the headlines.'],
                    night: ['Late? Same. Half my best footage happened after midnight, and none of it was worth the sleep I lost.'],
                    light: ['Daylight. Better for cameras, worse for secrets.'],
                    dark: ['Lights down. Now people start telling you things.'],
                    summon: ['Silas. What do you need, and who told you not to ask?'],
                    ambient: [
                        'Note to self: a person can be right about the thing and wrong about everything around it. Check both.',
                        'Everyone in this city has a version of 2034. I am collecting them. None of them match. That is how you know they are real.',
                        'When a powerful man explains his reasons, write them down. Then go and ask the people who paid for them.'
                    ]
                }
            };

            function pick(list) {
                if (!list || !list.length) { return ''; }
                return list[Math.floor(Math.random() * list.length)];
            }

            function isNight() {
                return !(document.body.classList.contains('theme-fandomdesktop-light') ||
                    document.body.getAttribute('data-theme') === 'light');
            }

            /* Reading figures for {words} and {minutes}. */
            var readingStats = { words: 0, minutes: 1 };
            function measureReading() {
                if (!root) { return; }
                var text = (root.innerText || root.textContent || '').replace(/\s+/g, ' ').trim();
                readingStats.words = text ? text.split(' ').length : 0;
                readingStats.minutes = Math.max(1, Math.round(readingStats.words / 230));
            }

            var visitInfo = { first: true, days: 0 };
            function readVisit() {
                var last = parseInt(readStore(MS.visitKey) || '0', 10);
                var now = Date.now();
                if (last && !isNaN(last)) {
                    visitInfo.first = false;
                    visitInfo.days = Math.floor((now - last) / 86400000);
                    visitInfo.hours = (now - last) / 3600000;
                }
                writeStore(MS.visitKey, String(now));
            }

            function fillLine(text, extra) {
                var bell = currentBell();
                var hour = new Date().getHours();
                var daypart = hour < 12 ? 'morning' : (hour < 18 ? 'afternoon' : 'evening');
                var counter = document.querySelector('.page-counter__value');
                var values = {
                    words: readingStats.words.toLocaleString(),
                    minutes: String(readingStats.minutes),
                    days: String(visitInfo.days || 0),
                    period: bell.period.toLowerCase(),
                    daypart: daypart,
                    pages: counter ? counter.textContent.trim() : 'many',
                    pct: String(40 + Math.floor(Math.random() * 50)),
                    idle: String(Math.round(MS.idleAfter / 1000))
                };
                if (extra) {
                    for (var key in extra) {
                        if (Object.prototype.hasOwnProperty.call(extra, key)) { values[key] = extra[key]; }
                    }
                }
                return text.replace(/\{(\w+)\}/g, function (all, name) {
                    return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : all;
                });
            }

            /* 19. The desk on duty. Each page is kept by one desk, chosen by an
               explicit byline, the page itself, its namespace or its categories. */
            var DESK_NAMES = {
                herald: 'herald', morgue: 'herald',
                ann: 'ann',
                ahs: 'ahs', registry: 'ahs',
                ipb: 'ipb', institute: 'ipb',
                city: 'city', cityhall: 'city',
                silas: 'silas'
            };
            function inferDesk() {
                var marked = document.querySelector('.page-content [data-ms-keeper], .page-content .ms-filed');
                if (marked) {
                    var named = (marked.getAttribute('data-ms-keeper') || '').toLowerCase().replace(/\s+/g, '');
                    if (DESK_NAMES[named]) { return DESK_NAMES[named]; }
                    var match = /ms-filed--(\w+)/.exec(marked.className || '');
                    if (match && DESK_NAMES[match[1]]) { return DESK_NAMES[match[1]]; }
                }
                if (mw.config.get('wgIsMainPage')) { return 'ann'; }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns === -1 || ns === 8 || ns === 10 || ns === 828) { return 'city'; }
                if (ns === 14) { return 'ahs'; }
                if (ns === 6) { return 'ann'; }
                if (ns === 2 || (ns > 0 && ns % 2 === 1)) { return 'silas'; }
                var title = String(mw.config.get('wgTitle') || '').toLowerCase().replace(/\s*\(.*\)$/, '').replace(/\s+/g, '');
                if (DESK_NAMES[title]) { return DESK_NAMES[title]; }
                var cats = (mw.config.get('wgCategories') || []).join('|').toLowerCase();
                if (/signature|power|abilit|phenomen|classification|phantom|technolog|medicine/.test(cats)) { return 'ipb'; }
                if (/character|people|hero|villain|parahumans|family|civilian|biograph/.test(cats)) { return 'ahs'; }
                if (/location|place|district|city|cities|countr|nation|continent|sphere|landmark|building|neighborhood|region/.test(cats)) { return 'city'; }
                if (/journalis|media|interview|testimon|documentar/.test(cats)) { return 'silas'; }
                return 'herald';
            }
            function setDutyDesk(desk) {
                dutyDesk = DESKS[desk] ? desk : 'herald';
                html.setAttribute('data-ms-desk', dutyDesk);
                each(document.querySelectorAll('.ms-dutylights__lamp'), function (lamp) {
                    lamp.classList.toggle('is-on', lamp.getAttribute('data-unit') === dutyDesk);
                });
            }

            /* 20. The four wings. Each navigation tab learns which desk keeps it. */
            var WING_RULES = [
                [/\bexplore\b|\bcommunity\b|\bhelp\b/i, 'ann'],
                [/\bcharacters?\b|\bpeople\b|\bheroes\b|\bvillains\b/i, 'ahs'],
                [/\blocations?\b|\bplaces?\b|\batlas\b|\barkane\b|\bmaps?\b/i, 'city'],
                [/\bsignatures?\b|\bpowers?\b|\babilities\b|\bparahumans?\b/i, 'ipb'],
                [/\blore\b|\bhistory\b|\brecord\b|\bchronicles?\b|\bworld\b/i, 'herald']
            ];
            function tagWings() {
                if (!MS.wings) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > .wds-tabs__tab, .community-navigation .wds-tabs > .wds-tabs__tab'), function (tab) {
                    if (tab.getAttribute('data-ms-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').trim();
                    for (var i = 0; i < WING_RULES.length; i++) {
                        if (WING_RULES[i][0].test(text)) {
                            var desk = WING_RULES[i][1];
                            tab.setAttribute('data-ms-wing', desk);
                            tab.setAttribute('data-ms-keeper', desk);
                            tab.setAttribute('data-ms-keeper-label', 'KEPT BY ' + DESKS[desk].keeper);
                            return;
                        }
                    }
                });
            }

            /* 21. Duty lights beside the wordmark. */
            function addDutyLights() {
                if (!MS.dutyLights || document.querySelector('.ms-dutylights')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var strip = element('span', 'ms-dutylights');
                strip.setAttribute('role', 'img');
                strip.setAttribute('aria-label', 'The desks of the Arkane Record. ' + DESKS[dutyDesk].name + ' keeps this page.');
                DESK_ORDER.forEach(function (desk) {
                    var lamp = element('span', 'ms-dutylights__lamp ms-dutylights__lamp--' + desk);
                    lamp.setAttribute('data-unit', desk);
                    lamp.title = DESKS[desk].name + ': ' + DESKS[desk].role;
                    if (desk === dutyDesk) { lamp.classList.add('is-on'); }
                    strip.appendChild(lamp);
                });
                host.appendChild(strip);
            }

            /* 22. The duty console: the unit on duty, in the corner, awake. */
            function makeOptic(unit, size) {
                var optic = element('span', 'ms-lens' + (unit ? ' ms-lens--' + unit : '') + (size ? ' ms-lens--' + size : ''));
                optic.setAttribute('aria-hidden', 'true');
                var iris = element('span', 'ms-lens__iris');
                iris.appendChild(element('span', 'ms-lens__pupil'));
                optic.appendChild(iris);
                return optic;
            }

            function buildConsole() {
                if (!MS.console || consoleApi || mw.config.get('wgAction') !== 'view') { return; }
                var unit = dutyDesk;
                var shell = element('div', 'ms-console is-folded');
                shell.setAttribute('data-unit', unit);
                var panelId = 'ms-console-panel';
                var panel = element('div', 'ms-console__panel');
                panel.id = panelId;
                panel.setAttribute('role', 'region');
                panel.setAttribute('aria-label', 'The Wire');
                var head = element('div', 'ms-console__head');
                var ident = element('div', 'ms-console__ident');
                var unitLabel = element('span', 'ms-console__desk');
                var roleLabel = element('span', 'ms-console__role');
                ident.appendChild(unitLabel);
                ident.appendChild(roleLabel);
                var lights = element('div', 'ms-console__lights');
                lights.setAttribute('aria-hidden', 'true');
                DESK_ORDER.forEach(function (u) {
                    var light = element('span', 'ms-console__light ms-console__light--' + u);
                    light.setAttribute('data-unit', u);
                    lights.appendChild(light);
                });
                head.appendChild(ident);
                head.appendChild(lights);
                var log = element('div', 'ms-console__log');
                log.setAttribute('aria-live', 'off');
                var controls = element('div', 'ms-console__controls');
                function control(text, title) {
                    var b = element('button', 'ms-console__button', text);
                    b.type = 'button';
                    b.title = title;
                    controls.appendChild(b);
                    return b;
                }
                var summonButton = control('Next desk', 'Call another desk to the Wire');
                var muteButton = control('Hush', 'Stop the desks from filing on their own');
                var stillButton = control('Still', 'Turn the Record\u2019s animations off');
                var foldButton = control('Fold', 'Fold the Wire away');
                panel.appendChild(head);
                panel.appendChild(log);
                panel.appendChild(controls);
                var orb = element('button', 'ms-console__orb');
                orb.type = 'button';
                orb.setAttribute('aria-controls', panelId);
                orb.setAttribute('aria-expanded', 'false');
                var orbOptic = makeOptic(null, null);
                orb.appendChild(orbOptic);
                orb.appendChild(element('span', 'ms-console__badge'));
                shell.appendChild(panel);
                shell.appendChild(orb);
                document.body.appendChild(shell);

                var queue = [];
                var typing = false;
                var chatterCount = 0;
                var muted = readStore(MS.muteKey) === '1';

                function renderUnit() {
                    var u = DESKS[unit];
                    shell.setAttribute('data-unit', unit);
                    unitLabel.textContent = u.name + (u.nick !== u.name ? ' · ' + u.nick : '');
                    roleLabel.textContent = u.role;
                    orb.title = u.name + ' is on the Wire';
                    orb.setAttribute('aria-label', (shell.classList.contains('is-folded') ? 'Open' : 'Fold') + ' the Wire. ' + u.name + ' is on duty.');
                    each(lights.children, function (light) {
                        light.classList.toggle('is-on', light.getAttribute('data-unit') === unit);
                    });
                }
                function renderControls() {
                    var still = html.classList.contains('ms-still');
                    stillButton.textContent = still ? 'Wake' : 'Still';
                    stillButton.title = still ? 'Turn the Record\u2019s animations back on' : 'Turn the Record\u2019s animations off';
                    stillButton.setAttribute('aria-pressed', still ? 'true' : 'false');
                    muteButton.textContent = muted ? 'Unhush' : 'Hush';
                    muteButton.setAttribute('aria-pressed', muted ? 'true' : 'false');
                }
                function setFolded(folded, remember) {
                    shell.classList.toggle('is-folded', folded);
                    if (!folded) { shell.classList.remove('is-dodging'); }
                    orb.setAttribute('aria-expanded', folded ? 'false' : 'true');
                    if (!folded) { shell.classList.remove('has-news'); }
                    if (remember) { writeStore(MS.consoleKey, folded ? 'folded' : 'open'); }
                    renderUnit();
                }
                function trimLog() {
                    while (log.children.length > 14) { log.removeChild(log.firstChild); }
                }
                function typeNext() {
                    if (typing || !queue.length) { return; }
                    typing = true;
                    var item = queue.shift();
                    var line = element('p', 'ms-console__line');
                    var who = element('span', 'ms-console__who ms-console__who--' + item.unit, DESKS[item.unit].name);
                    var text = element('span', 'ms-console__text');
                    line.appendChild(who);
                    line.appendChild(text);
                    log.appendChild(line);
                    trimLog();
                    if (shell.classList.contains('is-folded')) { shell.classList.add('has-news'); }
                    function done() {
                        line.classList.remove('is-typing');
                        text.textContent = item.text;
                        log.scrollTop = log.scrollHeight;
                        typing = false;
                        window.setTimeout(typeNext, 600);
                    }
                    if (!motionAllowed() || document.hidden) { done(); return; }
                    line.classList.add('is-typing');
                    var index = 0;
                    var timer = window.setInterval(function () {
                        index += 2;
                        text.textContent = item.text.slice(0, index);
                        log.scrollTop = log.scrollHeight;
                        if (index >= item.text.length) {
                            window.clearInterval(timer);
                            done();
                        }
                    }, 28);
                }
                function say(u, kind, opts) {
                    var speaker = DESKS[u] ? u : unit;
                    opts = opts || {};
                    if (opts.chatter && (muted || chatterCount >= MS.chatterPerPage)) { return; }
                    if (opts.chatter) { chatterCount++; }
                    var raw = opts.text || pick(DESKS[speaker][kind]);
                    if (!raw) { return; }
                    queue.push({ unit: speaker, text: fillLine(raw, opts.extra) });
                    typeNext();
                }
                function summon(next, kind) {
                    unit = DESKS[next] ? next : DESK_ORDER[(DESK_ORDER.indexOf(unit) + 1) % DESK_ORDER.length];
                    renderUnit();
                    say(unit, kind || 'summon');
                }

                orb.addEventListener('click', function () {
                    setFolded(!shell.classList.contains('is-folded'), true);
                });
                foldButton.addEventListener('click', function () { setFolded(true, true); orb.focus(); });
                summonButton.addEventListener('click', function () { summon(null); });
                muteButton.addEventListener('click', function () {
                    muted = !muted;
                    writeStore(MS.muteKey, muted ? '1' : '0');
                    renderControls();
                    say(unit, 'summon', { text: muted ? 'Understood. The desks will file only when asked.' : 'The wire is open again. You will hear from us now and then.' });
                });
                stillButton.addEventListener('click', function () {
                    setStillness(!html.classList.contains('ms-still'));
                });
                shell.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && !shell.classList.contains('is-folded')) {
                        setFolded(true, true);
                        orb.focus();
                    }
                });

                /* Opening state: folded to a single eye unless the reader left
                   it open last time, so the console never covers an infobox or
                   an image uninvited. New lines light the eye instead. */
                var stored = readStore(MS.consoleKey);
                var wide = window.innerWidth > 720;
                renderUnit();
                renderControls();
                if (wide && stored === 'open') { setFolded(false, false); }

                /* The folded eye steps aside: whenever it sits over an
                   infobox or an image, it shrinks and fades until touched. */
                function dodge() {
                    if (!shell.classList.contains('is-folded') || !document.elementsFromPoint) {
                        shell.classList.remove('is-dodging');
                        return;
                    }
                    var rect = orb.getBoundingClientRect();
                    var points = [[rect.left + 4, rect.top + rect.height / 2], [rect.left + rect.width / 2, rect.top + 4], [rect.left + rect.width / 2, rect.bottom - 4]];
                    var covered = points.some(function (pt) {
                        return document.elementsFromPoint(pt[0], pt[1]).some(function (node) {
                            if (shell.contains(node)) { return false; }
                            return node.tagName === 'IMG' || !!(node.closest && node.closest('.portable-infobox, .ms-figure, figure, .thumb, .ms-hud, .ms-emblem'));
                        });
                    });
                    shell.classList.toggle('is-dodging', covered);
                }

                consoleApi = {
                    dodge: dodge,
                    say: say,
                    summon: summon,
                    unit: function () { return unit; },
                    open: function () { setFolded(false, false); },
                    renderControls: renderControls,
                    optic: orbOptic,
                    isMuted: function () { return muted; }
                };
                collectOptics();
            }

            function greetReader() {
                if (!consoleApi) { return; }
                var bell = currentBell();
                if (visitInfo.first) {
                    consoleApi.say('ann', 'greet', { text: 'This is ANN. First time on the Record? Everybody gets lost on their first night in Arkane. We will keep the lights on.' });
                    if (dutyDesk !== 'ann') {
                        window.setTimeout(function () { consoleApi.say(dutyDesk, 'greet'); }, 2600);
                    }
                    return;
                }
                if (visitInfo.days >= 2) {
                    consoleApi.say(dutyDesk, 'back');
                } else if (bell.phase === 'night' && Math.random() < 0.5) {
                    consoleApi.say(dutyDesk, 'night');
                } else {
                    consoleApi.say(dutyDesk, 'greet');
                }
                if (isArticleView && readingStats.words > 700 && dutyDesk !== 'ipb') {
                    window.setTimeout(function () {
                        consoleApi.say('ipb', 'greet', { chatter: true, text: 'The Institute, for the record: this page runs about {words} words, roughly {minutes} minutes. We measured. We measure everything.' });
                    }, 9000);
                }
            }

            /* Unprompted chatter, now and then, never while the reader is idle. */
            var chatterTimer = null;
            function scheduleChatter() {
                if (!consoleApi) { return; }
                if (chatterTimer) { window.clearTimeout(chatterTimer); }
                var wait = MS.chatterMin + Math.random() * (MS.chatterMax - MS.chatterMin);
                chatterTimer = window.setTimeout(function () {
                    if (!document.hidden && !html.classList.contains('ms-idle')) {
                        var speaker = Math.random() < 0.55 ? consoleApi.unit() : pick(DESK_ORDER);
                        consoleApi.say(speaker, 'ambient', { chatter: true });
                    }
                    scheduleChatter();
                }, wait);
            }

            /* 23. Lenses. Every camera lens on the page turns toward the reader's
               pointer; when the pointer rests, the lenses wander on their own. */
            var optics = [];
            var opticQueued = false;
            var lastPointerMove = 0;
            var wander = { x: 0, y: 0, until: 0 };
            function collectOptics() {
                optics = Array.prototype.slice.call(document.querySelectorAll('.ms-lens'), 0, 48);
            }
            function paintOptics() {
                opticQueued = false;
                if (!MS.optics || !optics.length) { return; }
                if (!motionAllowed()) {
                    optics.forEach(function (optic) {
                        optic.style.removeProperty('--ms-px');
                        optic.style.removeProperty('--ms-py');
                    });
                    return;
                }
                var now = Date.now();
                var resting = !pointer.active || (now - lastPointerMove > 4000);
                if (resting && now > wander.until) {
                    wander.x = (Math.random() * 2 - 1);
                    wander.y = (Math.random() * 2 - 1) * 0.6;
                    wander.until = now + 1800 + Math.random() * 3200;
                }
                var viewH = window.innerHeight;
                optics.forEach(function (optic) {
                    var rect = optic.getBoundingClientRect();
                    if (rect.bottom < 0 || rect.top > viewH || !rect.width) { return; }
                    var reach = rect.width * 0.16;
                    var nx;
                    var ny;
                    if (resting) {
                        nx = wander.x;
                        ny = wander.y;
                    } else {
                        var dx = pointer.x - (rect.left + rect.width / 2);
                        var dy = pointer.y - (rect.top + rect.height / 2);
                        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
                        var pull = Math.min(1, dist / 260);
                        nx = (dx / dist) * pull;
                        ny = (dy / dist) * pull;
                    }
                    optic.style.setProperty('--ms-px', (nx * reach).toFixed(1) + 'px');
                    optic.style.setProperty('--ms-py', (ny * reach).toFixed(1) + 'px');
                });
            }
            function queueOptics() {
                if (opticQueued) { return; }
                opticQueued = true;
                window.requestAnimationFrame(paintOptics);
            }

            /* 24. Idle. Left alone, the Record drops into low power and a
               desk checks on the reader once. */
            var idleTimer = null;
            var idleSpoken = false;
            function wakeFromIdle() {
                if (html.classList.contains('ms-idle')) { html.classList.remove('ms-idle'); }
                if (!MS.idle) { return; }
                if (idleTimer) { window.clearTimeout(idleTimer); }
                idleTimer = window.setTimeout(function () {
                    if (document.hidden) { wakeFromIdle(); return; }
                    html.classList.add('ms-idle');
                    if (consoleApi && !idleSpoken) {
                        idleSpoken = true;
                        consoleApi.say(consoleApi.unit(), 'idle', { chatter: true });
                    }
                }, MS.idleAfter);
            }

            /* 25. Shift change: the Day and Night Editions. */
            var shiftLine = null;
            var lastNight = null;
            function onThemeMaybeChanged() {
                var night = isNight();
                if (lastNight === null) { lastNight = night; return; }
                if (night === lastNight) { return; }
                lastNight = night;
                if (atmosphere && atmosphere.running) { atmosphere.readTheme(); }
                if (MS.shiftChange && motionAllowed()) {
                    if (!shiftLine) {
                        shiftLine = element('div', 'ms-shiftline');
                        shiftLine.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(shiftLine);
                    }
                    html.classList.remove('ms-shifting');
                    void shiftLine.offsetWidth;
                    html.classList.add('ms-shifting');
                    window.setTimeout(function () { html.classList.remove('ms-shifting'); }, 1300);
                }
                if (consoleApi) { consoleApi.say(consoleApi.unit(), night ? 'dark' : 'light'); }
            }

            /* 26. Fast scrolling gets one gentle word, once per page. */
            var fastSpoken = false;
            var scrollSample = { y: 0, t: 0 };
            function watchScrollSpeed() {
                if (fastSpoken || !consoleApi) { return; }
                var now = Date.now();
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                if (!scrollSample.t) { scrollSample = { y: y, t: now }; return; }
                var dt = now - scrollSample.t;
                if (dt < 350) { return; }
                var speed = Math.abs(y - scrollSample.y) / dt;
                scrollSample = { y: y, t: now };
                if (speed > 9 && performanceAge() > 4000 && readingStats.words > 500) {
                    fastSpoken = true;
                    consoleApi.say(Math.random() < 0.5 ? 'silas' : consoleApi.unit(), 'fast', { chatter: true });
                }
            }
            var pageStarted = Date.now();
            function performanceAge() { return Date.now() - pageStarted; }

            /* 27. Headings are scanned once as they first come into view. */
            function addHeadingScan(scope) {
                if (!MS.headingScan || !isArticleView) { return; }
                each(scope.querySelectorAll('h2:not(.pi-title):not(.pi-header)'), function (heading) {
                    if (heading.getAttribute('data-ms-scan-ready') || insideInfobox(heading)) { return; }
                    if (!heading.closest('.page-content')) { return; }
                    heading.setAttribute('data-ms-scan-ready', '1');
                    whenSeen(heading, function () {
                        if (!motionAllowed()) { return; }
                        window.setTimeout(function () {
                            heading.classList.add('is-scanning');
                            window.setTimeout(function () { heading.classList.remove('is-scanning'); }, 1300);
                        }, 450);
                    });
                });
            }

            /* 28. Retrieval complete: a stamp at the end of a long record. */
            function addEndStamp(scope) {
                if (!MS.endStamp || !isArticleView) { return; }
                each(scope.querySelectorAll('.ms-article-end'), function (end) {
                    if (end.getAttribute('data-ms-end-ready')) { return; }
                    end.setAttribute('data-ms-end-ready', '1');
                    var stamp = element('span', 'ms-retrieved', 'Filed for the Record');
                    stamp.appendChild(element('span', 'ms-retrieved__by', 'Kept by ' + DESKS[dutyDesk].name));
                    end.parentNode.insertBefore(stamp, end.nextSibling);
                    whenSeen(stamp, function () {
                        stamp.classList.add('is-stamped');
                        if (consoleApi && readingStats.words > 300) { consoleApi.say(consoleApi.unit(), 'end'); }
                    });
                });
            }

            /* 29. Summon by name. Type a desk's name anywhere outside a text
               field and that desk comes to the Wire. Some other names are
               known to the Record too, and the Record answers them in kind. */
            var typedBuffer = '';
            var SUMMON_NAMES = ['cityhall', 'institute', 'registry', 'herald', 'morgue', 'silas', 'city', 'ann', 'ahs', 'ipb'];
            var EVENT_NAMES = ['paragon', 'dybbuk', 'charles', 'arles', 'naomi', 'cinder', 'kinetic', 'inertia', 'yosef', 'erin'];
            function onKeyName(event) {
                if (!MS.summonByName) { return; }
                var target = event.target;
                if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) { return; }
                if (event.ctrlKey || event.metaKey || event.altKey || !event.key || event.key.length !== 1) { return; }
                if (!/[a-z]/i.test(event.key)) { return; }
                typedBuffer = (typedBuffer + event.key.toLowerCase()).slice(-12);
                var i;
                for (i = 0; i < EVENT_NAMES.length; i++) {
                    if (typedBuffer.slice(-EVENT_NAMES[i].length) === EVENT_NAMES[i]) {
                        typedBuffer = '';
                        recordEvent(EVENT_NAMES[i]);
                        return;
                    }
                }
                if (!consoleApi) { return; }
                for (i = 0; i < SUMMON_NAMES.length; i++) {
                    var name = SUMMON_NAMES[i];
                    if (typedBuffer.slice(-name.length) === name) {
                        typedBuffer = '';
                        consoleApi.open();
                        consoleApi.summon(DESK_NAMES[name], 'summon');
                        if (name === 'silas') { recordEvent('inertia', true); }
                        return;
                    }
                }
            }

            /* 31. Event layers. A short lived layer laid over the page, then
               removed. Nothing here intercepts the pointer or is announced. */
            function overlay(className, life) {
                if (!motionAllowed()) { return null; }
                var layer = element('div', className);
                layer.setAttribute('aria-hidden', 'true');
                document.body.appendChild(layer);
                window.setTimeout(function () {
                    if (layer.parentNode) { layer.parentNode.removeChild(layer); }
                }, life);
                return layer;
            }

            /* 32. The kinetic ripple: a ring of bent light where the reader
               clicks in the margins, outside the article and the controls. */
            function ripple(x, y) {
                if (!MS.ripple || !motionAllowed()) { return; }
                var ring = element('span', 'ms-ripple');
                ring.setAttribute('aria-hidden', 'true');
                ring.style.left = x + 'px';
                ring.style.top = y + 'px';
                document.body.appendChild(ring);
                window.setTimeout(function () {
                    if (ring.parentNode) { ring.parentNode.removeChild(ring); }
                }, 1100);
                if (atmosphere && atmosphere.running) { atmosphere.push(x, y); }
            }
            function onMarginPress(event) {
                if (event.button !== 0) { return; }
                var target = event.target;
                if (!target || !target.closest) { return; }
                if (target.closest('a, button, input, textarea, select, label, [role="button"], [contenteditable="true"], .ms-console, .ms-ambience-toggle, .ms-back-to-top')) { return; }
                var inGate = target.closest('.ms-gate');
                if (!inGate && target.closest('.page, .fandom-community-header, .global-navigation, .fandom-sticky-header, .community-navigation, .notifications-placeholder, .wds-dropdown__content, .page-side-tools, .page__right-rail')) { return; }
                ripple(event.clientX, event.clientY);
            }

            /* 33. Names the Record knows. Each answers in the language of the
               person it belongs to, and none of them gives away a secret the
               city does not already know. */
            var eventLock = 0;
            function recordEvent(name, quiet) {
                if (!MS.events) { return; }
                var now = Date.now();
                if (now < eventLock) { return; }
                eventLock = now + 2200;
                var w = window.innerWidth;
                var h = window.innerHeight;
                if (name === 'paragon' || name === 'kinetic') {
                    [0, 180, 360].forEach(function (delay, index) {
                        window.setTimeout(function () {
                            ripple(w / 2 + (index - 1) * 60, h / 2 - index * 20);
                        }, delay);
                    });
                    if (name === 'paragon' && consoleApi && !quiet) {
                        consoleApi.open();
                        consoleApi.say('ann', 'summon', { text: 'ANN: Paragon has been sighted over Central. ANN cannot confirm the identity of the man behind the mask, and neither should you.' });
                    }
                } else if (name === 'arles' || name === 'cinder') {
                    if (atmosphere && atmosphere.running) { atmosphere.burst(); }
                    if (name === 'arles' && consoleApi && !quiet) {
                        consoleApi.open();
                        consoleApi.say('silas', 'summon', { text: 'Arles. Do not believe everything they print about my brother. Believe some of it.' });
                    }
                } else if (name === 'charles') {
                    if (consoleApi && !quiet) {
                        consoleApi.open();
                        consoleApi.say('silas', 'summon', { text: 'Charles will tell you he is fine. Ask him twice.' });
                    }
                } else if (name === 'inertia') {
                    overlay('ms-holdwave', 3800);
                    if (motionAllowed()) {
                        html.classList.add('ms-event-inertia');
                        window.setTimeout(function () { html.classList.remove('ms-event-inertia'); }, 3200);
                    }
                    if (atmosphere && atmosphere.running) { atmosphere.hold(3200); }
                } else if (name === 'naomi') {
                    overlay('ms-vigil', 7200);
                    if (atmosphere && atmosphere.running) { atmosphere.hold(6000); }
                    if (consoleApi && !quiet) {
                        consoleApi.open();
                        consoleApi.say('herald', 'summon', { text: 'Naomi Hana Murphy, 2005 to 2034. Architect. She designed places for people to stand in.' });
                    }
                } else if (name === 'dybbuk' || name === 'yosef') {
                    overlay('ms-veins', 5200);
                    if (consoleApi && !quiet) {
                        consoleApi.open();
                        consoleApi.say('ann', 'summon', { text: 'ANN: Yosef Rabinowicz, known as Dybbuk, remains at large. Do not approach. Call the APD.' });
                    }
                } else if (name === 'erin') {
                    var bird = overlay('ms-magpie', 4400);
                    if (bird) { bird.style.top = (18 + Math.random() * 40).toFixed(0) + '%'; }
                }
            }

            /* 30. Stillness, from the console or the standalone toggle. */
            function setStillness(still) {
                html.classList.toggle('ms-still', still);
                writeStillness(still);
                if (still) {
                    stopAtmosphere();
                    resetTilts();
                } else {
                    startAtmosphere();
                }
                paintOptics();
                if (consoleApi) { consoleApi.renderControls(); }
            }

            /* 17. Parallax: data-ms-parallax="0.15" drifts an element as you scroll. */
            function collectParallax(scope) {
                if (!MS.parallax) { return; }
                each(scope.querySelectorAll('[data-ms-parallax]'), function (node) {
                    if (node.getAttribute('data-ms-parallax-ready')) { return; }
                    node.setAttribute('data-ms-parallax-ready', '1');
                    var factor = parseFloat(node.getAttribute('data-ms-parallax'));
                    if (isNaN(factor)) { return; }
                    parallaxNodes.push({ node: node, factor: Math.max(-0.6, Math.min(0.6, factor)) });
                });
            }
            function updateParallax(viewH) {
                if (!parallaxNodes.length) { return; }
                var allowed = motionAllowed();
                parallaxNodes.forEach(function (item) {
                    if (!allowed) { item.node.style.transform = ''; return; }
                    var rect = item.node.getBoundingClientRect();
                    if (rect.bottom < -200 || rect.top > viewH + 200) { return; }
                    var offset = (rect.top + rect.height / 2 - viewH / 2) * item.factor;
                    item.node.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
                });
            }

            /* 18. The atmosphere layer. One canvas, behind the page frame: the
               air over Arkane.
               Night Edition: ash rising through the dark, the odd ember still
               alive in it, the amber of residential windows far below, the moon
               over Breakwater and an oxblood glow low in the corner. Now and
               then a pale ring passes through the ash, the way the air bends
               around a kinetic field.
               Day Edition: fine particulates turning in sunlight over a faint
               drafting grid and the arcs of an architect's compass.
               The motes lean away from the reader's pointer, lag behind a fast
               scroll as if something had given them inertia, and can be made
               to burst (Cinder) or hold perfectly still (Inertia). */
            function createAtmosphere() {
                var canvas = element('canvas', 'ms-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var state = {
                    canvas: canvas,
                    ctx: ctx,
                    motes: [],
                    windows: [],
                    rings: [],
                    width: 0,
                    height: 0,
                    ratio: 1,
                    running: false,
                    frameId: 0,
                    last: 0,
                    time: 0,
                    night: true,
                    drift: 0,
                    hasTemp: false,
                    holdUntil: 0,
                    nextRing: 900
                };
                var ASH = '213,210,202';
                var ASH_DIM = '156,160,160';
                var EMBER = '217,116,58';
                var EMBER_HOT = '242,180,130';
                var DUST = '125,98,48';

                function rand(min, max) { return min + Math.random() * (max - min); }

                function makeMote(anywhere) {
                    var ember = state.night && Math.random() < 0.11;
                    return {
                        x: rand(0, state.width),
                        y: anywhere ? rand(0, state.height) : state.height + rand(4, 40),
                        vx: rand(-0.08, 0.08),
                        vy: state.night ? -rand(0.12, 0.42) : rand(-0.06, 0.06),
                        r: ember ? rand(1.1, 2.1) : rand(0.6, 1.9),
                        ember: ember,
                        sway: rand(0, Math.PI * 2),
                        swaySpeed: rand(0.006, 0.02),
                        twinkle: rand(0, Math.PI * 2),
                        speed: rand(0.01, 0.035),
                        life: ember ? rand(240, 700) : -1
                    };
                }
                function populate() {
                    var count = Math.max(22, Math.min(90, Math.round(state.width * state.height / 19000)));
                    var i;
                    state.motes = [];
                    state.rings = [];
                    for (i = 0; i < count; i++) { state.motes.push(makeMote(true)); }
                    /* The city below: a scatter of lit windows along the foot. */
                    state.windows = [];
                    var lit = Math.round(state.width / 26);
                    for (i = 0; i < lit; i++) {
                        state.windows.push({
                            x: rand(0, state.width),
                            y: state.height - rand(4, state.height * 0.16),
                            r: rand(0.8, 2.2),
                            a: rand(0.12, 0.42),
                            flicker: Math.random() < 0.08
                        });
                    }
                }
                function resize() {
                    state.ratio = Math.min(2, window.devicePixelRatio || 1);
                    state.width = window.innerWidth;
                    state.height = window.innerHeight;
                    canvas.width = Math.round(state.width * state.ratio);
                    canvas.height = Math.round(state.height * state.ratio);
                    ctx.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
                }
                function readTheme() {
                    var night = isNight();
                    if (night !== state.night) {
                        state.night = night;
                        populate();
                    }
                }
                function drawSky() {
                    var g;
                    var i;
                    if (state.night) {
                        /* The moon over Breakwater: a cold, steady halo. */
                        var mx = state.width * 0.86;
                        var my = state.height * 0.1;
                        g = ctx.createRadialGradient(mx, my, 0, mx, my, state.width * 0.32);
                        g.addColorStop(0, 'rgba(169,184,204,0.14)');
                        g.addColorStop(0.35, 'rgba(169,184,204,0.04)');
                        g.addColorStop(1, 'rgba(169,184,204,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        ctx.beginPath();
                        ctx.arc(mx, my, 3.4, 0, Math.PI * 2);
                        ctx.fillStyle = 'rgba(236,240,247,0.55)';
                        ctx.fill();
                        /* The city's glow along the foot: amber windows under smoke. */
                        g = ctx.createLinearGradient(0, state.height * 0.72, 0, state.height);
                        g.addColorStop(0, 'rgba(224,182,119,0)');
                        g.addColorStop(1, 'rgba(224,182,119,0.08)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, state.height * 0.72, state.width, state.height * 0.28);
                        for (i = 0; i < state.windows.length; i++) {
                            var win = state.windows[i];
                            var a = win.flicker ? win.a * (0.6 + 0.4 * Math.sin(state.time * 0.3 + i)) : win.a;
                            ctx.fillStyle = 'rgba(224,182,119,' + a.toFixed(3) + ')';
                            ctx.fillRect(win.x, win.y, win.r * 1.6, win.r * 2.2);
                        }
                        /* An oxblood glow low in the opposite corner. */
                        g = ctx.createRadialGradient(state.width * 0.06, state.height * 1.05, 0, state.width * 0.06, state.height * 1.05, state.width * 0.4);
                        g.addColorStop(0, 'rgba(142,47,60,0.10)');
                        g.addColorStop(1, 'rgba(142,47,60,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                    } else {
                        /* Daylight through a high window over a drafting grid. */
                        g = ctx.createRadialGradient(state.width * 0.12, -40, 0, state.width * 0.12, -40, state.width * 0.6);
                        g.addColorStop(0, 'rgba(232,212,160,0.18)');
                        g.addColorStop(1, 'rgba(232,212,160,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        ctx.strokeStyle = 'rgba(39,90,115,0.035)';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        for (var gx = 0; gx < state.width; gx += 48) { ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, state.height); }
                        for (var gy = 0; gy < state.height; gy += 48) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(state.width, gy + 0.5); }
                        ctx.stroke();
                        /* Two compass arcs and a section line, as if half a plan
                           had been left on the table. */
                        ctx.strokeStyle = 'rgba(39,90,115,0.06)';
                        ctx.beginPath();
                        ctx.arc(state.width * 0.08, state.height * 0.86, state.height * 0.34, -1.3, 0.2);
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.arc(state.width * 0.94, state.height * 0.2, state.height * 0.22, 1.7, 3.6);
                        ctx.stroke();
                        ctx.strokeStyle = 'rgba(138,47,59,0.05)';
                        ctx.beginPath();
                        ctx.moveTo(state.width * 0.02, state.height * 0.42);
                        ctx.lineTo(state.width * 0.16, state.height * 0.42);
                        ctx.stroke();
                    }
                }
                function step(now) {
                    if (!state.running) { return; }
                    state.frameId = window.requestAnimationFrame(step);
                    if (document.hidden) { return; }
                    if (now - state.last < 33) { return; } /* about thirty frames a second */
                    var delta = state.last ? Math.min(3, (now - state.last) / 16.7) : 1;
                    state.last = now;
                    state.time += delta;
                    var held = now < state.holdUntil;
                    var pace = held ? 0.08 : 1;
                    ctx.clearRect(0, 0, state.width, state.height);
                    drawSky();
                    var motes = state.motes;
                    var px = pointer.active ? pointer.x : -9999;
                    var py = pointer.active ? pointer.y : -9999;
                    var i;
                    /* Inertia from scrolling: the motes are carried a little way
                       and then let go. */
                    state.drift *= 0.9;
                    for (i = 0; i < motes.length; i++) {
                        var m = motes[i];
                        var dxp = m.x - px;
                        var dyp = m.y - py;
                        var dp = dxp * dxp + dyp * dyp;
                        if (dp < 25600 && dp > 1) {
                            var dist = Math.sqrt(dp);
                            var push = (1 - dist / 160) * 0.7;
                            m.x += (dxp / dist) * push * delta;
                            m.y += (dyp / dist) * push * delta;
                        }
                        m.sway += m.swaySpeed * delta * pace;
                        m.x += (m.vx + Math.sin(m.sway) * 0.12) * delta * pace;
                        m.y += (m.vy * delta * pace) + state.drift;
                        m.twinkle += m.speed * delta;
                        if (m.life > 0) {
                            m.life -= delta * pace;
                            if (m.life <= 0) {
                                if (m.temp) { m.dead = true; continue; }
                                motes[i] = makeMote(false);
                                continue;
                            }
                        }
                        if (m.x < -20) { m.x = state.width + 20; }
                        if (m.x > state.width + 20) { m.x = -20; }
                        if (m.y < -30) {
                            if (m.temp) { m.dead = true; continue; }
                            motes[i] = makeMote(false);
                            continue;
                        }
                        if (m.y > state.height + 40) { m.y = -20; }
                        var glow = 0.3 + Math.sin(m.twinkle) * 0.22;
                        ctx.beginPath();
                        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                        if (m.ember) {
                            var heat = Math.max(0.25, Math.min(1, m.life / 300));
                            ctx.fillStyle = 'rgba(' + (heat > 0.6 ? EMBER_HOT : EMBER) + ',' + (0.45 + heat * 0.5).toFixed(2) + ')';
                            ctx.shadowColor = 'rgba(' + EMBER + ',0.9)';
                            ctx.shadowBlur = 8 * heat;
                        } else if (state.night) {
                            ctx.fillStyle = 'rgba(' + (m.r > 1.3 ? ASH : ASH_DIM) + ',' + glow.toFixed(2) + ')';
                            ctx.shadowBlur = 0;
                        } else {
                            ctx.fillStyle = 'rgba(' + DUST + ',' + (glow * 0.5).toFixed(2) + ')';
                            ctx.shadowBlur = 0;
                        }
                        ctx.fill();
                        ctx.shadowBlur = 0;
                    }
                    if (state.hasTemp) {
                        state.motes = motes.filter(function (mote) { return !mote.dead; });
                        state.hasTemp = state.motes.some(function (mote) { return mote.temp; });
                    }
                    /* The kinetic rings: pale distortion passing through the ash. */
                    if (state.night && !held) {
                        state.nextRing -= delta;
                        if (state.nextRing <= 0) {
                            state.rings.push({ x: rand(state.width * 0.05, state.width * 0.95), y: rand(state.height * 0.15, state.height * 0.85), r: 4, a: 0.22 });
                            state.nextRing = rand(700, 1400);
                        }
                    }
                    state.rings = state.rings.filter(function (ring) {
                        ring.r += 1.6 * delta;
                        ring.a -= 0.0024 * delta;
                        if (ring.a <= 0) { return false; }
                        ctx.beginPath();
                        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
                        ctx.strokeStyle = state.night ? 'rgba(154,200,225,' + ring.a.toFixed(3) + ')' : 'rgba(39,90,115,' + (ring.a * 0.6).toFixed(3) + ')';
                        ctx.lineWidth = 1.2;
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.arc(ring.x, ring.y, ring.r * 0.82, 0, Math.PI * 2);
                        ctx.strokeStyle = 'rgba(234,246,252,' + (ring.a * 0.4).toFixed(3) + ')';
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                        return true;
                    });
                }
                state.start = function () {
                    if (state.running) { return; }
                    if (!canvas.parentNode) { document.body.insertBefore(canvas, document.body.firstChild); }
                    resize();
                    state.night = isNight();
                    populate();
                    state.running = true;
                    state.last = 0;
                    state.frameId = window.requestAnimationFrame(step);
                    window.setTimeout(function () { canvas.classList.add('is-awake'); }, 60);
                };
                state.stop = function () {
                    state.running = false;
                    if (state.frameId) { window.cancelAnimationFrame(state.frameId); }
                    canvas.classList.remove('is-awake');
                    ctx.clearRect(0, 0, state.width, state.height);
                };
                state.resize = function () {
                    if (!state.running) { return; }
                    resize();
                    populate();
                };
                /* Scrolling hands the motes a little momentum. */
                state.scrolled = function (dy) {
                    if (!state.running) { return; }
                    state.drift = Math.max(-6, Math.min(6, state.drift - dy * 0.04));
                };
                /* A click in the margins: the field shoves the nearest motes. */
                state.push = function (x, y) {
                    if (!state.running) { return; }
                    state.rings.push({ x: x, y: y, r: 6, a: 0.3 });
                    state.motes.forEach(function (m) {
                        var dx = m.x - x;
                        var dy = m.y - y;
                        var d = Math.sqrt(dx * dx + dy * dy) || 1;
                        if (d < 220) {
                            m.x += (dx / d) * (220 - d) * 0.18;
                            m.y += (dy / d) * (220 - d) * 0.18;
                        }
                    });
                };
                /* Cinder: a gust of ash and embers from the foot of the screen. */
                state.burst = function () {
                    if (!state.running) { return; }
                    state.hasTemp = true;
                    var add = Math.min(70, 180 - state.motes.length);
                    for (var i = 0; i < add; i++) {
                        var m = makeMote(false);
                        m.vy = -rand(0.8, 2.2);
                        m.vx = rand(-0.5, 0.5);
                        m.ember = Math.random() < (state.night ? 0.3 : 0);
                        m.life = rand(160, 420);
                        m.temp = true;
                        state.motes.push(m);
                    }
                };
                /* Inertia: everything nearly stops, then lets go. */
                state.hold = function (ms) {
                    state.holdUntil = window.performance && window.performance.now ? window.performance.now() + ms : 0;
                };
                state.readTheme = readTheme;
                return state;
            }

            function atmosphereWanted() {
                return MS.atmosphere && motionAllowed() &&
                    mw.config.get('wgAction') === 'view' &&
                    window.innerWidth >= MS.atmosphereMinWidth;
            }
            function startAtmosphere() {
                if (!atmosphereWanted()) { return; }
                if (!atmosphere) { atmosphere = createAtmosphere(); }
                if (atmosphere) { atmosphere.start(); }
            }
            function stopAtmosphere() {
                if (atmosphere) { atmosphere.stop(); }
            }

            function initializeContent(scope) {
                if (!isArticleView || !scope || !scope.querySelectorAll) { return; }
                addSectionPermalinks(scope);
                addInteractiveSpoilers(scope);
                addCollapsiblePanels(scope);
                addSearchableTables(scope);
                addCodeCopyButtons(scope);
                addImageArrival(scope);
                addScrollReveal(scope);
                addSpotlightAndTilt(scope);
                addCounters(scope);
                addCipher(scope);
                updateCelestial(scope);
                collectParallax(scope);
                addHeadingScan(scope);
                addEndStamp(scope);
                collectOptics();
                scheduleFloatGuard();
            }

            /* Asset check. The wordmark and the seal are painted by CSS from
               wiki files; if a file has not been uploaded yet, the typed
               fallback in Common.css section 127e2 takes over. */
            function checkAsset(token, missingClass) {
                var raw = window.getComputedStyle(html).getPropertyValue(token) || '';
                var match = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(raw);
                if (!match) { html.classList.add(missingClass); return; }
                var probe = new window.Image();
                probe.onerror = function () { html.classList.add(missingClass); };
                probe.onload = function () { html.classList.remove(missingClass); };
                probe.src = match[1];
            }

            /* Start. The page learns who keeps it before anything is drawn. */
            readVisit();
            checkAsset('--ms-img-wordmark', 'ms-no-wordmark');
            checkAsset('--ms-img-seal', 'ms-no-seal');
            setDutyDesk(inferDesk());
            measureReading();
            addEnhancementStyles();
            addNewPageButton();
            addBackToTop();
            addReadingProgress();
            addStillnessToggle();
            tagWings();
            addDutyLights();
            initializeContent(document);
            updateCelestial(document);
            buildConsole();
            updateScrollUI();
            startAtmosphere();
            lastNight = isNight();
            wakeFromIdle();
            if (consoleApi) {
                window.setTimeout(greetReader, 1400);
                scheduleChatter();
            }

            var dodgeQueued = false;
            function queueDodge() {
                if (dodgeQueued || !consoleApi) { return; }
                dodgeQueued = true;
                window.setTimeout(function () {
                    dodgeQueued = false;
                    consoleApi.dodge();
                }, 160);
            }
            var lastScrollY = window.pageYOffset || 0;
            window.addEventListener('scroll', function () {
                var nowY = window.pageYOffset || document.documentElement.scrollTop || 0;
                if (MS.scrollInertia && atmosphere && atmosphere.running) { atmosphere.scrolled(nowY - lastScrollY); }
                lastScrollY = nowY;
                onScroll();
                watchScrollSpeed();
                wakeFromIdle();
                queueDodge();
            }, { passive: true });
            window.addEventListener('load', queueDodge);
            window.setTimeout(queueDodge, 1500);
            window.addEventListener('resize', function () {
                onScroll();
                scheduleFloatGuard();
                queueDodge();
                if (atmosphere) {
                    if (atmosphereWanted()) {
                        if (atmosphere.running) { atmosphere.resize(); } else { atmosphere.start(); }
                    } else {
                        atmosphere.stop();
                    }
                }
            }, { passive: true });
            window.addEventListener('load', scheduleFloatGuard);

            /* The pointer: lenses follow it, the ash leans away from it. */
            document.addEventListener('mousemove', function (event) {
                pointer.x = event.clientX;
                pointer.y = event.clientY;
                pointer.active = true;
                lastPointerMove = Date.now();
                queueOptics();
                wakeFromIdle();
            }, { passive: true });
            document.addEventListener('mouseleave', function () {
                pointer.active = false;
            });
            document.addEventListener('keydown', function (event) {
                wakeFromIdle();
                onKeyName(event);
            });
            document.addEventListener('touchstart', wakeFromIdle, { passive: true });
            /* A press in the margins bends the light. */
            document.addEventListener('mousedown', onMarginPress, { passive: true });
            /* Wandering lenses when the pointer rests. */
            window.setInterval(function () {
                if (!document.hidden) { queueOptics(); }
            }, 900);

            /* Late images (including Fandom's lazy loader) recheck the float guard. */
            if (root) {
                root.addEventListener('load', function (event) {
                    if (event.target && event.target.tagName === 'IMG') { scheduleFloatGuard(); }
                }, true);
            }
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(scheduleFloatGuard);
            }

            /* Follow the system motion setting live. */
            if (reducedMotionQuery) {
                var onMotionChange = function () {
                    if (motionAllowed()) { startAtmosphere(); } else { stopAtmosphere(); resetTilts(); }
                    paintOptics();
                };
                if (reducedMotionQuery.addEventListener) {
                    reducedMotionQuery.addEventListener('change', onMotionChange);
                } else if (reducedMotionQuery.addListener) {
                    reducedMotionQuery.addListener(onMotionChange);
                }
            }

            /* Follow a theme switch without a reload. */
            if ('MutationObserver' in window) {
                new window.MutationObserver(onThemeMaybeChanged)
                    .observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
            }

            /* Keep the bell schedule honest through a long reading session. */
            window.setInterval(function () { updateCelestial(document); }, 300000);

            /* Content inserted later by MediaWiki (previews, live edits). */
            mw.hook('wikipage.content').add(function ($content) {
                root = getArticleRoot();
                if ($content && $content[0]) { initializeContent($content[0]); }
                addNewPageButton();
                addReadingProgress();
                onScroll();
            });

            /* Retry only during the initial Fandom header hydration window. */
            [350, 1000, 2500, 5000, 9000].forEach(function (delay) {
                window.setTimeout(function () {
                    addNewPageButton();
                    tagWings();
                    addDutyLights();
                }, delay);
            });
        });
    }, function (error) {
        if (mw.log && mw.log.warn) { mw.log.warn('Arkane Record Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);