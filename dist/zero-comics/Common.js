/* =====================================================================
   ZERO UNIVERSE WIKI | MediaWiki:Common.js
   Revision: The Exosis Archive

   This wiki is the archive of Exosis Academy, kept by six robots. This
   script is their machinery: it gives the reader tools, and it gives the
   archive a pulse. Works with MediaWiki:Common.css (classes .zr-*,
   tokens --zr-*).

   What it does
   01  New Record shortcut in the community and sticky headers
   02  Back to top button
   03  Reading progress line, in the color of the unit on duty
   04  Section permalinks (copy a link to any heading)
   05  Clearance spoilers that reveal on click, Enter or Space
   06  Accessible custom accordions, navboxes and spoiler panels
   07  Opt in table search (data-zr-filterable)
   08  Copy buttons on code blocks
   09  Stillness: one control that quiets every animation, remembered
   10  Scroll reveal for headings, panels and illustrations
   11  Float guard: article images never bleed into the next section
   12  Image arrival: loading images fade in instead of popping
   13  Spotlight and tilt on cards, states and evidence panels
   14  Counters that count up once when first seen
   15  Cipher text that resolves from shifting glyphs
   16  The bell readout: Siggy's schedule, by the reader's own clock
   17  Gentle parallax for elements marked data-zr-parallax
   18  The atmosphere layer: the archive's own network, in the margins
   19  The unit on duty: every page learns which robot keeps it
   20  The four wings: navigation tabs take their keeper's color
   21  Duty lights beside the wordmark
   22  The duty console: the unit on duty, in the corner, awake
   23  Optics: every unit eye follows the reader, or wanders
   24  Idle: left alone, the archive drops into low power
   25  Shift change: a scan wipe when First Bell turns to Curfew
   26  One gentle word for reckless scrolling
   27  Section headings are scanned as they arrive
   28  Retrieval complete: a stamp at the end of a long record
   29  Summon by name: type a unit's name to call it
   30  Stillness shared by the console and the standalone toggle

   Rules it keeps
   No third party code, network calls, auto editing or analytics.
   Memory stays in the reader's own browser (localStorage) and holds only
   preferences and the time of the last visit.
   No change to wiki content, canon, global navigation or ads.
   ES5 syntax only, so Fandom's script review accepts it unchanged.
   Every motion feature respects prefers-reduced-motion and Stillness.

   INSTALL: MediaWiki:Common.js on the Zero Universe wiki
   NOTE: Fandom must enable site JavaScript and approve each revision.
   ===================================================================== */
/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.ZeroArchiveLoaded) {
        return;
    }
    window.ZeroArchiveLoaded = true;

    /* Switch any optional enhancement off here without removing its code. */
    var ZR = {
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
        backToTopAfter: 520,
        atmosphereMinWidth: 900,
        idleAfter: 50000,
        chatterMin: 70000,
        chatterMax: 130000,
        chatterPerPage: 3,
        stillnessKey: 'zr-archive-stillness',
        consoleKey: 'zr-archive-console',
        muteKey: 'zr-archive-mute',
        visitKey: 'zr-archive-visit'
    };

    var html = document.documentElement;
    html.classList.add('zr-js');

    /* Stillness is applied before anything else so nothing flickers into motion. */
    function readStillness() {
        try { return window.localStorage.getItem(ZR.stillnessKey) === '1'; } catch (ignore) { return false; }
    }
    function writeStillness(on) {
        try { window.localStorage.setItem(ZR.stillnessKey, on ? '1' : '0'); } catch (ignore) { /* private mode */ }
    }
    function readStore(key) {
        try { return window.localStorage.getItem(key); } catch (ignore) { return null; }
    }
    function writeStore(key, value) {
        try { window.localStorage.setItem(key, value); } catch (ignore) { /* private mode */ }
    }
    if (readStillness()) { html.classList.add('zr-still'); }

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
            var dutyUnit = 'theta';
            var consoleApi = null;
            var pointer = { x: -9999, y: -9999, active: false };

            if (mw.config.get('wgIsMainPage')) { html.classList.add('zr-mainpage'); }
            html.setAttribute('data-zr-ns', String(mw.config.get('wgNamespaceNumber')));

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
                return !reduced && !html.classList.contains('zr-still');
            }

            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'Exosis Archive', autoHide: true });
                }
            }

            function insideInfobox(node) {
                return !!(node.closest && node.closest('.portable-infobox'));
            }

            /* Only approved fonts, through the --zr-font-* tokens. */
            function addEnhancementStyles() {
                if (document.getElementById('zr-commonjs-styles')) { return; }
                var styles = element('style');
                styles.id = 'zr-commonjs-styles';
                styles.textContent = [
                    '.fandom-sticky-header .zr-sticky-newpage{height:32px;margin-right:5px;padding:3px 10px 0;min-width:34px;justify-content:center;}',
                    '.fandom-sticky-header .zr-sticky-newpage__label{display:none;}',
                    '.fandom-sticky-header .zr-sticky-newpage__icon{font-size:21px;line-height:1;}',
                    '.zr-reading-progress{position:fixed;left:0;bottom:0;z-index:21;width:100%;height:3px;pointer-events:none;opacity:0;transition:opacity .2s ease;}',
                    '.zr-reading-progress.is-visible{opacity:1;}',
                    '.zr-reading-progress__fill{height:100%;width:100%;transform:scaleX(0);transform-origin:left center;background:linear-gradient(90deg,var(--zr-unit),var(--zr-gold),var(--zr-unit));box-shadow:0 0 5px var(--zr-glow);}',
                    '.zr-section-permalink{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;min-width:25px;min-height:25px;margin-left:9px;padding:0 4px;border:1px solid transparent;border-radius:3px;background:transparent;color:var(--zr-text-mute);font:600 15px/1 var(--zr-font-ui);cursor:pointer;opacity:.56;}',
                    '.page-content h2:hover .zr-section-permalink,.page-content h3:hover .zr-section-permalink,.zr-section-permalink:focus-visible{opacity:1;color:var(--zr-accent-hot);border-color:var(--zr-edge);}',
                    '.zr-section-permalink:focus-visible,.zr-code-copy:focus-visible,.zr-table-filter__input:focus-visible{outline:2px solid var(--zr-accent-hot);outline-offset:2px;}',
                    '.zr-code-wrap{position:relative;}',
                    '.zr-code-copy{position:absolute;top:7px;right:7px;z-index:1;padding:5px 9px;background:var(--zr-surface-2);color:var(--zr-accent-hot);border:1px solid var(--zr-edge);border-radius:3px;font:600 11px/1.3 var(--zr-font-ui);cursor:pointer;}',
                    '.zr-code-copy:hover{background:var(--zr-accent);color:var(--zr-on-accent);}',
                    '.zr-table-filter{display:flex;align-items:center;flex-wrap:wrap;gap:9px;margin:13px 0 6px;padding:9px 11px;background:var(--zr-surface-2);border:1px solid var(--zr-edge);}',
                    '.zr-table-filter__label{color:var(--zr-text-dim);font:600 12px/1.4 var(--zr-font-ui);letter-spacing:.04em;}',
                    '.zr-table-filter__input{flex:1 1 175px;min-width:100px;padding:7px 9px;background:var(--zr-surface);color:var(--zr-text);border:1px solid var(--zr-line-strong);border-radius:2px;font:400 13px/1.3 var(--zr-font-ui);}',
                    '.zr-table-filter__count{color:var(--zr-text-mute);font:400 12px/1.3 var(--zr-font-meta);}',
                    '.zr-spoiler[data-zr-spoiler-ready="1"]:focus-visible{outline:2px solid var(--zr-accent-hot);outline-offset:3px;}',
                    '.zr-accordion__head[role="button"]:focus-visible,.zr-navbox__head[role="button"]:focus-visible,.zr-spoiler-panel__head[role="button"]:focus-visible{outline:2px solid var(--zr-accent-hot);outline-offset:-3px;}',
                    '.zr-js-collapsed > .zr-accordion__content,.zr-js-collapsed > .zr-spoiler-panel__content,.zr-js-collapsed > .zr-navbox__content,.zr-js-collapsed > .zr-navbox__row,.zr-js-collapsed > .zr-navbox__above,.zr-js-collapsed > .zr-navbox__below{display:none!important;}',
                    '.zr-sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}',
                    '@media print{.zr-reading-progress,.zr-section-permalink,.zr-code-copy,.zr-table-filter{display:none!important;}}',
                    '@media (prefers-reduced-motion:reduce){.zr-reading-progress,.zr-section-permalink{transition:none!important;}}'
                ].join('\n');
                (document.head || document.documentElement).appendChild(styles);
            }

            /* 01. "New Page" joins Fandom's existing header shortcut tools,
               in both the community header and the sticky header. */
            function addNewPageButton() {
                if (!ZR.newPageButton || !mw.config.get('wgUserName')) { return; }
                var hosts = document.querySelectorAll(
                    '.fandom-community-header .wiki-tools, ' +
                    '.fandom-sticky-header .wiki-tools'
                );
                /* Fallback for older desktop layouts without header shortcuts. */
                if (!hosts.length) {
                    hosts = document.querySelectorAll('.page-header__actions');
                }
                each(hosts, function (host, index) {
                    if (host.querySelector('.zr-sticky-newpage')) { return; }
                    var link = element('a', 'zr-sticky-newpage');
                    link.id = 'zr-newpage-shortcut-' +
                        (host.closest('.fandom-sticky-header') ? 'sticky' :
                            host.closest('.fandom-community-header') ? 'community' : 'page-' + index);
                    link.href = createPageUrl;
                    link.title = 'Open a new record in the Exosis Archive';
                    link.setAttribute('aria-label', 'Create a new page');
                    link.setAttribute('data-zr-keeper-label', 'NEW RECORD');
                    var icon = element('span', 'zr-sticky-newpage__icon', '+');
                    icon.setAttribute('aria-hidden', 'true');
                    var label = element('span', 'zr-sticky-newpage__label', 'New Record');
                    link.appendChild(icon);
                    link.appendChild(label);
                    host.insertBefore(link, host.firstChild);
                });
            }

            /* 02. Back to top, matching Common.css section 64. */
            function addBackToTop() {
                if (!ZR.backToTop || topButton) { return; }
                topButton = element('button', 'zr-back-to-top');
                topButton.type = 'button';
                topButton.id = 'zr-back-to-top';
                topButton.title = 'Back to top';
                topButton.setAttribute('aria-label', 'Back to top of the page');
                var arrow = element('span', 'zr-back-to-top__arrow', '↑');
                arrow.setAttribute('aria-hidden', 'true');
                topButton.appendChild(arrow);
                topButton.appendChild(element('span', 'zr-back-to-top__label', 'Top'));
                topButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                });
                document.body.appendChild(topButton);
            }

            /* 03. Thin reading progress line along the bottom of the viewport. */
            function addReadingProgress() {
                if (!ZR.readingProgress || !isArticleView || progressBar || !root) { return; }
                progressBar = element('div', 'zr-reading-progress');
                progressBar.setAttribute('aria-hidden', 'true');
                progressBar.appendChild(element('div', 'zr-reading-progress__fill'));
                document.body.appendChild(progressBar);
            }

            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom recreates its sticky header after scrolling. */
                if (ZR.newPageButton && y > 100 && Date.now() - lastHeaderCheck > 1200) {
                    lastHeaderCheck = Date.now();
                    addNewPageButton();
                }
                if (topButton) {
                    topButton.classList.toggle('is-visible', y > ZR.backToTopAfter);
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
                if (!ZR.sectionPermalinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.querySelector('.zr-section-permalink')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var button = element('button', 'zr-section-permalink', '§');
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
                if (!ZR.interactiveSpoilers) { return; }
                each(scope.querySelectorAll('.zr-spoiler'), function (spoiler) {
                    if (spoiler.getAttribute('data-zr-spoiler-ready') || spoiler.hasAttribute('data-zr-no-reveal')) { return; }
                    if (spoiler.querySelector('button,a,input,select,textarea')) { return; }
                    spoiler.setAttribute('data-zr-spoiler-ready', '1');
                    if (!spoiler.hasAttribute('tabindex')) { spoiler.tabIndex = 0; }
                    spoiler.setAttribute('role', 'button');
                    spoiler.setAttribute('aria-label', 'Reveal or conceal spoiler');
                    spoiler.setAttribute('aria-pressed', spoiler.classList.contains('zr-spoiler-revealed') ? 'true' : 'false');
                    function toggleSpoiler() {
                        var open = spoiler.classList.toggle('zr-spoiler-revealed');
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

            /* 06. Archive accordions, navboxes and spoiler panels.
               Respects MediaWiki's native mw-collapsible when present. */
            function addCollapsiblePanels(scope) {
                if (!ZR.collapsiblePanels) { return; }
                var configs = [
                    ['.zr-accordion', '.zr-accordion__head', '.zr-accordion__content'],
                    ['.zr-spoiler-panel', '.zr-spoiler-panel__head', '.zr-spoiler-panel__content'],
                    ['.zr-navbox', '.zr-navbox__head', '.zr-navbox__content,.zr-navbox__row,.zr-navbox__above,.zr-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-zr-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var children = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!children.length) { return; }
                        panel.setAttribute('data-zr-toggle-ready', '1');
                        if (!head.matches('button')) {
                            head.setAttribute('role', 'button');
                            head.setAttribute('tabindex', '0');
                        }
                        head.setAttribute('aria-expanded', panel.classList.contains('mw-collapsed') ? 'false' : 'true');
                        var usesNative = panel.classList.contains('mw-collapsible');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('zr-js-collapsed');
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
                            panel.classList.toggle('zr-js-collapsed', collapsed);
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

            /* 07. Opt in table search: add data-zr-filterable to any wiki table.
               Does not modify rows, their content or the page source. */
            function addSearchableTables(scope) {
                if (!ZR.searchableTables) { return; }
                each(scope.querySelectorAll('table[data-zr-filterable], table.zr-filterable'), function (table) {
                    if (table.getAttribute('data-zr-filter-ready')) { return; }
                    var rows = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (row) {
                        return !!row.querySelector('td');
                    });
                    if (!rows.length) { return; }
                    table.setAttribute('data-zr-filter-ready', '1');
                    var bar = element('div', 'zr-table-filter');
                    var id = 'zr-table-search-' + Math.random().toString(36).slice(2, 9);
                    var label = element('label', 'zr-table-filter__label', 'Search this table');
                    label.htmlFor = id;
                    var input = element('input', 'zr-table-filter__input');
                    input.id = id;
                    input.type = 'search';
                    input.placeholder = 'Filter entries…';
                    input.autocomplete = 'off';
                    var counter = element('span', 'zr-table-filter__count', rows.length + ' entries');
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
                if (!ZR.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-zr-code-ready') || pre.closest('.mw-highlight')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-zr-code-ready', '1');
                    var wrapper = element('div', 'zr-code-wrap');
                    pre.parentNode.insertBefore(wrapper, pre);
                    wrapper.appendChild(pre);
                    var copy = element('button', 'zr-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () { copyText(pre.textContent, copy); });
                    wrapper.appendChild(copy);
                });
            }

            /* 09. Stillness toggle: quiets the whole archive for this reader. */
            function addStillnessToggle() {
                if (!ZR.stillnessToggle || ZR.console || document.getElementById('zr-ambience-toggle')) { return; }
                if (mw.config.get('wgAction') !== 'view') { return; }
                var button = element('button', 'zr-ambience-toggle');
                button.type = 'button';
                button.id = 'zr-ambience-toggle';
                var mark = element('span', 'zr-ambience-toggle__mark', '◎');
                mark.setAttribute('aria-hidden', 'true');
                var label = element('span', 'zr-ambience-toggle__label');
                button.appendChild(mark);
                button.appendChild(label);
                function render() {
                    var still = html.classList.contains('zr-still');
                    label.textContent = still ? 'Wake the archive' : 'Still the archive';
                    button.title = still ? 'Turn animations back on' : 'Turn animations off';
                    button.setAttribute('aria-pressed', still ? 'true' : 'false');
                    button.setAttribute('aria-label', still ? 'Animations are off. Turn them on.' : 'Animations are on. Turn them off.');
                }
                button.addEventListener('click', function () {
                    setStillness(!html.classList.contains('zr-still'));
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
                            var list = entry.target.zrSeenCallbacks || [];
                            entry.target.zrSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.zrSeenCallbacks = node.zrSeenCallbacks || [];
                node.zrSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* 10. Scroll reveal. Nothing is hidden unless the observer exists
               and motion is allowed, so content can never be stranded unseen. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.zr-card', '.zr-roster__item', '.zr-feature', '.zr-document',
                '.zr-timeline__entry', '.zr-artifact-panel', '.zr-figure', '.thumb',
                'figure', '.zr-pullquote', '.zr-quote', 'blockquote', '.zr-callout',
                '.zr-organization', '.zr-location', '.zr-starfield', '.zr-fog',
                '.zr-circuit', '.zr-threads', '.zr-directory-tile', '.zr-character-gallery__item',
                '.zr-stats', '.zr-track > li', '.zr-verdict', '.zr-image-strip',
                '.zr-map-panel', '.zr-conversation', 'table.wikitable', '.zr-log',
                '.zr-states__item', '.zr-terminal', '.zr-panels', '.zr-balance',
                '.zr-emblem', '.zr-hud', '.zr-actionlines', '[data-zr-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.zr-card-grid,.zr-roster,.zr-directory-grid,.zr-character-gallery,.zr-track,.zr-figure-row,.zr-states,[data-zr-stagger]';

            function addScrollReveal(scope) {
                if (!ZR.scrollReveal || !isArticleView || !motionAllowed()) { return; }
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
                    if (node.classList.contains('zr-reveal') || node.hasAttribute('data-zr-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .zr-navbox, .zr-no-motion')) { return; }
                    if (node.parentElement && node.parentElement.closest('.zr-reveal')) { return; }
                    if (node.matches('.tright, .zr-figure--right, figure.mw-halign-right')) {
                        node.classList.add('zr-reveal--right');
                    } else if (node.matches('.tleft, .zr-figure--left, figure.mw-halign-left')) {
                        node.classList.add('zr-reveal--left');
                    } else if (node.matches('.zr-figure, .thumb, figure, .zr-starfield, .zr-artifact-panel, .zr-hud, .zr-terminal')) {
                        node.classList.add('zr-reveal--bloom');
                    }
                    /* data-zr-reveal="left|right|bloom" picks a direction by hand. */
                    var wanted = node.getAttribute('data-zr-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'bloom') {
                        node.classList.add('zr-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var index = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--zr-reveal-delay', ((index % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('zr-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('zr-reveal-ready');
            }

            /* 11. Float guard. Infoboxes may run the length of an article, but an
               illustration belongs to its own section. When an article image from
               one section would hang down into the next, the next heading clears it. */
            var FLOAT_SELECTOR = '.tright,.tleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.zr-figure--right,.zr-figure--left,.floatright,.floatleft';

            function floatSide(node) {
                if (node.matches('.tleft, figure.mw-halign-left, .zr-figure--left, .floatleft')) { return 'left'; }
                return 'right';
            }

            function runFloatGuard() {
                guardTimer = null;
                if (!ZR.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var headings = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .zr-navbox, .zr-card, .zr-feature');
                });
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    box.classList.remove('zr-clear-right', 'zr-clear-left');
                });
                if (!floats.length) { return; }
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (fig) {
                        /* Only images that come before this heading in the page. */
                        if (!(fig.compareDocumentPosition(box) & 4)) { return; }
                        if (fig.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(fig) === 'left' ? 'zr-clear-left' : 'zr-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }

            function scheduleFloatGuard() {
                if (!ZR.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* 12. Image arrival: images still loading fade in when ready. */
            function addImageArrival(scope) {
                if (!ZR.imageArrival || !isArticleView) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-zr-img-ready')) { return; }
                    img.setAttribute('data-zr-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('zr-img-pending');
                    function arrive() {
                        img.classList.remove('zr-img-pending');
                        img.classList.add('zr-img-arrived');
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
            var SPOT_SELECTOR = '.zr-card,.zr-roster__item,.zr-directory-tile,.zr-artifact-panel,' +
                '.zr-feature,.zr-character-gallery__item,.zr-states__item,.zr-spot,.zr-tilt-on';
            var TILT_SELECTOR = '.zr-card,.zr-roster__item,.zr-directory-tile,.zr-character-gallery__item,.zr-states__item,.zr-tilt-on';

            function resetTilts() {
                each(document.querySelectorAll('.zr-tilt'), function (node) {
                    node.style.removeProperty('--zr-rx');
                    node.style.removeProperty('--zr-ry');
                    node.classList.remove('is-tilting');
                });
            }

            function addSpotlightAndTilt(scope) {
                if (!finePointer || (!ZR.spotlight && !ZR.tilt)) { return; }
                each(scope.querySelectorAll(SPOT_SELECTOR), function (node) {
                    if (node.getAttribute('data-zr-spot-ready')) { return; }
                    node.setAttribute('data-zr-spot-ready', '1');
                    var canTilt = ZR.tilt && node.matches(TILT_SELECTOR) && !node.closest('.zr-no-motion');
                    if (canTilt) { node.classList.add('zr-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (ZR.spotlight) {
                            node.style.setProperty('--zr-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--zr-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            var ry = ((x / rect.width) - 0.5) * 7;
                            var rx = (0.5 - (y / rect.height)) * 5;
                            node.style.setProperty('--zr-rx', rx.toFixed(2) + 'deg');
                            node.style.setProperty('--zr-ry', ry.toFixed(2) + 'deg');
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
                        node.style.removeProperty('--zr-rx');
                        node.style.removeProperty('--zr-ry');
                    });
                });
            }

            /* 14. Counters: <span data-zr-count="1000">1,000</span> */
            function addCounters(scope) {
                if (!ZR.counters) { return; }
                each(scope.querySelectorAll('[data-zr-count]'), function (node) {
                    if (node.getAttribute('data-zr-count-ready')) { return; }
                    node.setAttribute('data-zr-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-zr-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-zr-decimals') || '0', 10) || 0;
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
                if (!ZR.cipher) { return; }
                each(scope.querySelectorAll('.zr-cipher'), function (node) {
                    if (node.getAttribute('data-zr-cipher-ready')) { return; }
                    node.setAttribute('data-zr-cipher-ready', '1');
                    if (node.children.length) { return; } /* plain text lines only */
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', original);
                        visible.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'zr-sr-only', original);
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

            /* 16. The bell readout. Siggy's schedule for Exosis Academy,
               following the reader's own clock. Phases drive the orb color. */
            var BELLS = [
                { from: 0, to: 5, phase: 'night', period: 'Curfew', note: 'in effect' },
                { from: 5, to: 7, phase: 'dawn', period: 'Before first bell', note: 'dormitories waking' },
                { from: 7, to: 8, phase: 'dawn', period: 'First bell', note: 'breakfast service' },
                { from: 8, to: 12, phase: 'day', period: 'Morning periods', note: 'in session' },
                { from: 12, to: 13, phase: 'day', period: 'Lunch', note: 'mind the cafeteria' },
                { from: 13, to: 16, phase: 'day', period: 'Training blocks', note: 'in session' },
                { from: 16, to: 18, phase: 'dusk', period: 'Free period', note: 'grounds open' },
                { from: 18, to: 21, phase: 'dusk', period: 'Evening study', note: 'quiet hours' },
                { from: 21, to: 23, phase: 'night', period: 'Lights out', note: 'approaching' },
                { from: 23, to: 24, phase: 'night', period: 'Curfew', note: 'in effect' }
            ];
            function currentBell() {
                var hour = new Date().getHours();
                for (var i = 0; i < BELLS.length; i++) {
                    if (hour >= BELLS[i].from && hour < BELLS[i].to) { return BELLS[i]; }
                }
                return BELLS[0];
            }
            function updateCelestial(scope) {
                if (!ZR.celestial) { return; }
                var bell = currentBell();
                each((scope || document).querySelectorAll('.zr-bell, .zr-celestial'), function (node) {
                    node.setAttribute('data-zr-phase', bell.phase);
                    var label = node.querySelector('.zr-bell__label, .zr-celestial__label');
                    if (label && (!label.textContent.trim() || label.getAttribute('data-zr-auto') === '1')) {
                        label.setAttribute('data-zr-auto', '1');
                        label.textContent = '';
                        var strong = element('b', '', bell.period);
                        label.appendChild(strong);
                        label.appendChild(document.createTextNode(' · ' + bell.note));
                    }
                    node.setAttribute('role', 'img');
                    node.setAttribute('aria-label', 'Exosis bell schedule: ' + bell.period + ', ' + bell.note);
                });
                html.setAttribute('data-zr-phase', bell.phase);
            }

            /* The six units who keep the archive. Every line is written in
               the voice of the unit who says it. {tokens} are filled live. */
            var UNIT_ORDER = ['omega', 'pi', 'sigma', 'delta', 'zeta', 'theta'];
            var UNITS = {
                omega: {
                    name: 'Omega', nick: 'Ollie', role: 'Hall monitor · Nurse aide',
                    greet: [
                        'ATTENTION. A READER HAS ENTERED THE ARCHIVE. ALL UNITS, REMAIN CALM.',
                        'HALL PASS NOT REQUIRED IN THE ARCHIVE. PROCEED, CITIZEN.',
                        'THIS UNIT WAS BUILT TO HOLD A LINE AGAINST ARMORED DIVISIONS. TODAY IT HOLDS THE DOOR. WELCOME.'
                    ],
                    idle: ['YOU HAVE NOT MOVED IN SOME TIME. THIS UNIT IS PREPARED TO ADMINISTER AN ICE PACK.', 'STATUS CHECK. BLINK TWICE IF YOU REQUIRE THE NURSE.'],
                    back: ['WELCOME BACK. THE PERIMETER HELD IN YOUR ABSENCE. {days} DAYS WITHOUT INCIDENT.'],
                    end: ['END OF RECORD. NO CASUALTIES. EXCELLENT WORK, CADET.'],
                    fast: ['NO RUNNING IN THE HALLS. THAT INCLUDES THE SCROLL WHEEL.'],
                    night: ['CURFEW IS IN EFFECT. THIS UNIT WILL PRETEND IT DID NOT SEE YOU.'],
                    light: ['LIGHTS ON. THE HALLS ARE SECURE.'],
                    dark: ['LIGHTS DOWN. NIGHT WATCH ENGAGED. THIS UNIT DOES NOT SLEEP. THIS UNIT HAS NEVER SLEPT.'],
                    summon: ['OMEGA REPORTING. STATE YOUR EMERGENCY. IF IT IS A SCRAPED KNEE, THIS UNIT HAS BANDAGES WITH STARS ON THEM.'],
                    ambient: [
                        'SOMEONE HAS PLACED A NEW STICKER ON THIS UNIT. IT IS A DINOSAUR. THIS UNIT HAS DECIDED TO KEEP IT.',
                        'HEADMISTRESS! A CONTAINMENT BREACH IN THE CAFETERIA! SOMEONE DROPPED THE JELL-O!',
                        'THREE FRESHMEN ATTEMPTED TO CLIMB THIS UNIT TODAY. TWO SUCCEEDED. THIS UNIT IS PROUD OF ALL THREE.'
                    ]
                },
                pi: {
                    name: 'Pi', nick: 'Pip', role: 'Census · Trajectories · Tea',
                    greet: [
                        'Reader detected! Count updated. That count is you. Hello, you.',
                        'Welcome! You are reader number... recalculating... one. You are the one!',
                        'Hello! This record runs about {words} words. At a steady pace that is {minutes} minutes. I timed it. I time everything.'
                    ],
                    idle: ['You have been still for {idle} seconds. I counted. Sorry. I count.'],
                    back: ['Welcome back! {days} days since your last visit. I rounded nothing.'],
                    end: ['Record complete! You read one hundred percent of it, which is my favorite percent.'],
                    fast: ['Scroll velocity exceeds recommended reading speed by a factor I would rather not say out loud.'],
                    night: ['It is late. Students in bed: most of them. Students reading the archive: you. I will not tell.'],
                    light: ['Light levels up {pct} percent. Lovely.'],
                    dark: ['Light levels down. My optics are adjusting. Adjusted!'],
                    summon: ['Pip here! Clipboard ready, tea ready, numbers extremely ready.'],
                    ambient: [
                        'Fun fact: there are six of us. Six is a perfect number. I mention this to everyone.',
                        'Theta says I talk too much. Theta has said that four hundred and twelve times.',
                        'The archive holds {pages} pages right now. I check hourly. Sometimes more than hourly.'
                    ]
                },
                sigma: {
                    name: 'Sigma', nick: 'Siggy', role: 'Administration · Bells · Worry',
                    greet: [
                        'Oh! A reader. Good. Fine. Please mind the formatting, it took all weekend.',
                        'Welcome to the archive. Please do not run, shout or set anything on fire. Thank you. Sorry. Thank you.',
                        'Bell schedule says {period}. I wrote the bell schedule. I still check it.'
                    ],
                    idle: ['Are you still there? You are still there. Okay. I will just hover. Supportively.'],
                    back: ['You came back! Nobody ever comes back to read the bylaws. Wait. This is not the bylaws.'],
                    end: ['End of record. No alarms went off. That is the dream. That is the whole dream.'],
                    fast: ['Please slow down. Please. There could be a spoiler. There could be a fire. Probably a spoiler.'],
                    night: ['It is after curfew. I am not going to report you. I am going to worry about it, though.'],
                    light: ['The lights changed! Nobody panic. I am not panicking. Are you panicking?'],
                    dark: ['Lights down. Every alarm is armed. Every alarm is fine. Everything is fine.'],
                    summon: ['Sigma, administration. I have your schedule, three backup schedules and a fire drill plan.'],
                    ambient: [
                        'The gym is fine. I checked. I checked twice. I am going to go check again.',
                        'If anything on this page explodes, please file form twelve. I made form twelve for you.',
                        'Reminder: powers are not permitted in the library. The library is fine. I checked.'
                    ]
                },
                delta: {
                    name: 'Delta', nick: 'Delta', role: 'Modular support unit',
                    greet: [
                        'Instruction received: welcome reader. Executing. You are now welcomed.',
                        'Configuration selected: archive guide. Previous configuration: mop. Proceed.',
                        'Ready. Tools available: index, search, first aid, a ladder.'
                    ],
                    idle: ['Reader stationary. Reconfiguring into a chair. Please sit.'],
                    back: ['Returning reader recognized. Configuration restored: helpful.'],
                    end: ['Record traversed in full. Converting to tool: congratulatory hand. Hand extended.'],
                    fast: ['Speed noted. Recommend reconfiguring into a slower reader. Unable to perform that on your behalf.'],
                    night: ['Night cycle. Switching to quiet treads.'],
                    light: ['Ambient light increased. Adjusting optics. Attitude unchanged.'],
                    dark: ['Ambient light decreased. Adjusting optics. Attitude unchanged.'],
                    summon: ['Delta. Specify task. Please do not say "break a leg." Last time was a misunderstanding.'],
                    ambient: [
                        'The Headmistress told me to take five. I have taken five chairs. Nobody can find the chairs.',
                        'Training note: every student here started out unable to control what they are. So did I.',
                        'I was asked to clean up this page. I have deleted nothing. I have dusted it.'
                    ]
                },
                zeta: {
                    name: 'Zeta', nick: 'Zeta', role: 'Communications · Morale',
                    greet: [
                        'Hey, you made it! First time in the archive? Everybody gets lost on day one. That is what I am here for.',
                        'Good {daypart}, Exosis! This is Zeta on the PA, live from the stacks.',
                        'Welcome in! Grab a seat, grab a file, grab a snack if Siggy is not looking.'
                    ],
                    idle: ['Still with me? Take your time. The archive is not going anywhere. Neither am I.'],
                    back: ['Look who is back! {days} days. I saved you a seat. It is a metaphor. Mostly.'],
                    end: ['That is the whole record! You are officially smarter than you were {minutes} minutes ago. Love that for you.'],
                    fast: ['Whoa, speed reader! Respect. Just do not skip the good parts.'],
                    night: ['Late night study session? Same. Well, I do not sleep. But same energy.'],
                    light: ['Ooh, new lighting. Very fresh. Very first bell.'],
                    dark: ['Ooh, new lighting. Very dramatic. Very you.'],
                    summon: ['Zeta here! Need a pep talk, a translation of something the Headmistress said, or both?'],
                    ambient: [
                        'Message from the Headmistress: "Read carefully." Translation: she believes in you.',
                        'Homesick? Totally normal. Half the people in these files were homesick once. Look how they turned out.',
                        'Broadcast reminder: be kind to the robots. We are keeping very good records.'
                    ]
                },
                theta: {
                    name: 'Theta', nick: 'Theta', role: 'Keeper of the archive',
                    greet: [
                        'Settle in. The archive keeps what the halls forget.',
                        'You have found the quiet part of the academy. I will stay close, if you need me.',
                        'Every file here was a person first. Read them that way.'
                    ],
                    idle: ['Rest your eyes, if you like. The record will wait. Records are good at waiting.'],
                    back: ['Welcome back. I kept your place.'],
                    end: ['That is all the archive holds on this, for now. More will come. It always does.'],
                    fast: ['There is no hurry. Everything written here has already happened once.'],
                    night: ['Curfew. The best hour for reading, I think. The building breathes slower.'],
                    light: ['The light has changed. The words have not.'],
                    dark: ['The lamps are low now. I like the archive best like this.'],
                    summon: ['Theta. I am here. What would you like to remember?'],
                    ambient: [
                        'Every student who ever walked these halls has a file. Some are very short. Those are the ones I think about.',
                        'Pip counts the students. Ollie guards them. I remember them. Between us, nobody is lost.',
                        'A record is not the truth. It is the truth as carefully as six machines could hold it.'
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
                var last = parseInt(readStore(ZR.visitKey) || '0', 10);
                var now = Date.now();
                if (last && !isNaN(last)) {
                    visitInfo.first = false;
                    visitInfo.days = Math.floor((now - last) / 86400000);
                    visitInfo.hours = (now - last) / 3600000;
                }
                writeStore(ZR.visitKey, String(now));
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
                    idle: String(Math.round(ZR.idleAfter / 1000))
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

            /* 19. The unit on duty. Each page is kept by one unit, chosen by
               an explicit byline, the page itself, its namespace or its categories. */
            var UNIT_NAMES = {
                omega: 'omega', ollie: 'omega', pi: 'pi', pip: 'pi',
                sigma: 'sigma', siggy: 'sigma', delta: 'delta', zeta: 'zeta', theta: 'theta'
            };
            function inferUnit() {
                var marked = document.querySelector('.page-content [data-zr-keeper], .page-content .zr-filed');
                if (marked) {
                    var named = (marked.getAttribute('data-zr-keeper') || '').toLowerCase();
                    if (UNIT_NAMES[named]) { return UNIT_NAMES[named]; }
                    var match = /zr-filed--(\w+)/.exec(marked.className || '');
                    if (match && UNIT_NAMES[match[1]]) { return UNIT_NAMES[match[1]]; }
                }
                if (mw.config.get('wgIsMainPage')) { return 'zeta'; }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns === -1 || ns === 8 || ns === 10 || ns === 828) { return 'sigma'; }
                if (ns === 14) { return 'pi'; }
                if (ns === 6) { return 'delta'; }
                if (ns === 2 || (ns > 0 && ns % 2 === 1)) { return 'zeta'; }
                var title = String(mw.config.get('wgTitle') || '').toLowerCase().replace(/\s*\(.*\)$/, '');
                if (UNIT_NAMES[title]) { return UNIT_NAMES[title]; }
                var cats = (mw.config.get('wgCategories') || []).join('|').toLowerCase();
                if (/archivist|robot|unit/.test(cats)) { return 'theta'; }
                if (/character|student|hero|villain|faculty|staff|people|subject/.test(cats)) { return 'pi'; }
                if (/location|place|city|cities|countr|nation|continent|building|landmark|academy/.test(cats)) { return 'omega'; }
                if (/power|abilit|equipment|costume|training|gear/.test(cats)) { return 'delta'; }
                if (/event|history|timeline|organization|team|symbol|flag|lore|artifact|material/.test(cats)) { return 'theta'; }
                return 'theta';
            }
            function setDutyUnit(unit) {
                dutyUnit = UNITS[unit] ? unit : 'theta';
                html.setAttribute('data-zr-unit', dutyUnit);
                each(document.querySelectorAll('.zr-dutylights__lamp'), function (lamp) {
                    lamp.classList.toggle('is-on', lamp.getAttribute('data-unit') === dutyUnit);
                });
            }

            /* 20. The four wings. Each navigation tab learns which unit keeps it. */
            var WING_RULES = [
                [/\bexplore\b|\bcommunity\b|\bhelp\b/i, 'zeta'],
                [/\bcharacters?\b|\bpeople\b|\bstudents?\b|\bheroes\b/i, 'pi'],
                [/\blocations?\b|\bplaces?\b|\bworld\b|\batlas\b|\bmaps?\b/i, 'omega'],
                [/\bpowers?\b|\babilities\b|\btraining\b/i, 'delta'],
                [/\blore\b|\bhistory\b|\barchive\b|\bchronicles?\b/i, 'theta']
            ];
            function tagWings() {
                if (!ZR.wings) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > .wds-tabs__tab, .community-navigation .wds-tabs > .wds-tabs__tab'), function (tab) {
                    if (tab.getAttribute('data-zr-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').trim();
                    for (var i = 0; i < WING_RULES.length; i++) {
                        if (WING_RULES[i][0].test(text)) {
                            var unit = WING_RULES[i][1];
                            tab.setAttribute('data-zr-wing', unit);
                            tab.setAttribute('data-zr-keeper', unit);
                            tab.setAttribute('data-zr-keeper-label', 'KEPT BY ' + UNITS[unit].nick.toUpperCase());
                            return;
                        }
                    }
                });
            }

            /* 21. Duty lights beside the wordmark. */
            function addDutyLights() {
                if (!ZR.dutyLights || document.querySelector('.zr-dutylights')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var strip = element('span', 'zr-dutylights');
                strip.setAttribute('role', 'img');
                strip.setAttribute('aria-label', 'Archive units on duty. ' + UNITS[dutyUnit].name + ' keeps this page.');
                UNIT_ORDER.forEach(function (unit) {
                    var lamp = element('span', 'zr-dutylights__lamp zr-dutylights__lamp--' + unit);
                    lamp.setAttribute('data-unit', unit);
                    lamp.title = UNITS[unit].name + (UNITS[unit].nick !== UNITS[unit].name ? ' "' + UNITS[unit].nick + '"' : '') + ': ' + UNITS[unit].role;
                    if (unit === dutyUnit) { lamp.classList.add('is-on'); }
                    strip.appendChild(lamp);
                });
                host.appendChild(strip);
            }

            /* 22. The duty console: the unit on duty, in the corner, awake. */
            function makeOptic(unit, size) {
                var optic = element('span', 'zr-optic' + (unit ? ' zr-optic--' + unit : '') + (size ? ' zr-optic--' + size : ''));
                optic.setAttribute('aria-hidden', 'true');
                var iris = element('span', 'zr-optic__iris');
                iris.appendChild(element('span', 'zr-optic__pupil'));
                optic.appendChild(iris);
                return optic;
            }

            function buildConsole() {
                if (!ZR.console || consoleApi || mw.config.get('wgAction') !== 'view') { return; }
                var unit = dutyUnit;
                var shell = element('div', 'zr-console is-folded');
                shell.setAttribute('data-unit', unit);
                var panelId = 'zr-console-panel';
                var panel = element('div', 'zr-console__panel');
                panel.id = panelId;
                panel.setAttribute('role', 'region');
                panel.setAttribute('aria-label', 'Archive console');
                var head = element('div', 'zr-console__head');
                var ident = element('div', 'zr-console__ident');
                var unitLabel = element('span', 'zr-console__unit');
                var roleLabel = element('span', 'zr-console__role');
                ident.appendChild(unitLabel);
                ident.appendChild(roleLabel);
                var lights = element('div', 'zr-console__lights');
                lights.setAttribute('aria-hidden', 'true');
                UNIT_ORDER.forEach(function (u) {
                    var light = element('span', 'zr-console__light zr-console__light--' + u);
                    light.setAttribute('data-unit', u);
                    lights.appendChild(light);
                });
                head.appendChild(ident);
                head.appendChild(lights);
                var log = element('div', 'zr-console__log');
                log.setAttribute('aria-live', 'off');
                var controls = element('div', 'zr-console__controls');
                function control(text, title) {
                    var b = element('button', 'zr-console__button', text);
                    b.type = 'button';
                    b.title = title;
                    controls.appendChild(b);
                    return b;
                }
                var summonButton = control('Next unit', 'Call another unit to the console');
                var muteButton = control('Hush', 'Stop the units from chatting on their own');
                var stillButton = control('Still', 'Turn the archive animations off');
                var foldButton = control('Fold', 'Fold the console away');
                panel.appendChild(head);
                panel.appendChild(log);
                panel.appendChild(controls);
                var orb = element('button', 'zr-console__orb');
                orb.type = 'button';
                orb.setAttribute('aria-controls', panelId);
                orb.setAttribute('aria-expanded', 'false');
                var orbOptic = makeOptic(null, null);
                orb.appendChild(orbOptic);
                orb.appendChild(element('span', 'zr-console__badge'));
                shell.appendChild(panel);
                shell.appendChild(orb);
                document.body.appendChild(shell);

                var queue = [];
                var typing = false;
                var chatterCount = 0;
                var muted = readStore(ZR.muteKey) === '1';

                function renderUnit() {
                    var u = UNITS[unit];
                    shell.setAttribute('data-unit', unit);
                    unitLabel.textContent = u.name + (u.nick !== u.name ? ' · ' + u.nick : '');
                    roleLabel.textContent = u.role;
                    orb.title = u.name + ' is on the console';
                    orb.setAttribute('aria-label', (shell.classList.contains('is-folded') ? 'Open' : 'Fold') + ' the archive console. ' + u.name + ' is on duty.');
                    each(lights.children, function (light) {
                        light.classList.toggle('is-on', light.getAttribute('data-unit') === unit);
                    });
                }
                function renderControls() {
                    var still = html.classList.contains('zr-still');
                    stillButton.textContent = still ? 'Wake' : 'Still';
                    stillButton.title = still ? 'Turn the archive animations back on' : 'Turn the archive animations off';
                    stillButton.setAttribute('aria-pressed', still ? 'true' : 'false');
                    muteButton.textContent = muted ? 'Unhush' : 'Hush';
                    muteButton.setAttribute('aria-pressed', muted ? 'true' : 'false');
                }
                function setFolded(folded, remember) {
                    shell.classList.toggle('is-folded', folded);
                    if (!folded) { shell.classList.remove('is-dodging'); }
                    orb.setAttribute('aria-expanded', folded ? 'false' : 'true');
                    if (!folded) { shell.classList.remove('has-news'); }
                    if (remember) { writeStore(ZR.consoleKey, folded ? 'folded' : 'open'); }
                    renderUnit();
                }
                function trimLog() {
                    while (log.children.length > 14) { log.removeChild(log.firstChild); }
                }
                function typeNext() {
                    if (typing || !queue.length) { return; }
                    typing = true;
                    var item = queue.shift();
                    var line = element('p', 'zr-console__line');
                    var who = element('span', 'zr-console__who zr-console__who--' + item.unit, UNITS[item.unit].name);
                    var text = element('span', 'zr-console__text');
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
                    var speaker = UNITS[u] ? u : unit;
                    opts = opts || {};
                    if (opts.chatter && (muted || chatterCount >= ZR.chatterPerPage)) { return; }
                    if (opts.chatter) { chatterCount++; }
                    var raw = opts.text || pick(UNITS[speaker][kind]);
                    if (!raw) { return; }
                    queue.push({ unit: speaker, text: fillLine(raw, opts.extra) });
                    typeNext();
                }
                function summon(next, kind) {
                    unit = UNITS[next] ? next : UNIT_ORDER[(UNIT_ORDER.indexOf(unit) + 1) % UNIT_ORDER.length];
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
                    writeStore(ZR.muteKey, muted ? '1' : '0');
                    renderControls();
                    say(unit, 'summon', { text: muted ? 'Understood. The units will speak only when spoken to.' : 'Chatter restored. You will hear from us now and then.' });
                });
                stillButton.addEventListener('click', function () {
                    setStillness(!html.classList.contains('zr-still'));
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
                var stored = readStore(ZR.consoleKey);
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
                            return node.tagName === 'IMG' || !!(node.closest && node.closest('.portable-infobox, .zr-figure, figure, .thumb, .zr-hud, .zr-emblem'));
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
                    consoleApi.say('zeta', 'greet', { text: 'Hey, you made it! First time in the archive? Everybody gets lost on day one. That is what we are here for.' });
                    if (dutyUnit !== 'zeta') {
                        window.setTimeout(function () { consoleApi.say(dutyUnit, 'greet'); }, 2600);
                    }
                    return;
                }
                if (visitInfo.days >= 2) {
                    consoleApi.say(dutyUnit, 'back');
                } else if (bell.phase === 'night' && Math.random() < 0.5) {
                    consoleApi.say(dutyUnit, 'night');
                } else {
                    consoleApi.say(dutyUnit, 'greet');
                }
                if (isArticleView && readingStats.words > 700 && dutyUnit !== 'pi') {
                    window.setTimeout(function () {
                        consoleApi.say('pi', 'greet', { chatter: true, text: 'Pip here. This record runs about {words} words, roughly {minutes} minutes. Just so you know. I like to know.' });
                    }, 9000);
                }
            }

            /* Unprompted chatter, now and then, never while the reader is idle. */
            var chatterTimer = null;
            function scheduleChatter() {
                if (!consoleApi) { return; }
                if (chatterTimer) { window.clearTimeout(chatterTimer); }
                var wait = ZR.chatterMin + Math.random() * (ZR.chatterMax - ZR.chatterMin);
                chatterTimer = window.setTimeout(function () {
                    if (!document.hidden && !html.classList.contains('zr-idle')) {
                        var speaker = Math.random() < 0.55 ? consoleApi.unit() : pick(UNIT_ORDER);
                        consoleApi.say(speaker, 'ambient', { chatter: true });
                    }
                    scheduleChatter();
                }, wait);
            }

            /* 23. Optics. Every unit eye on the page turns toward the reader's
               pointer; when the pointer rests, the eyes wander on their own. */
            var optics = [];
            var opticQueued = false;
            var lastPointerMove = 0;
            var wander = { x: 0, y: 0, until: 0 };
            function collectOptics() {
                optics = Array.prototype.slice.call(document.querySelectorAll('.zr-optic'), 0, 48);
            }
            function paintOptics() {
                opticQueued = false;
                if (!ZR.optics || !optics.length) { return; }
                if (!motionAllowed()) {
                    optics.forEach(function (optic) {
                        optic.style.removeProperty('--zr-px');
                        optic.style.removeProperty('--zr-py');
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
                    optic.style.setProperty('--zr-px', (nx * reach).toFixed(1) + 'px');
                    optic.style.setProperty('--zr-py', (ny * reach).toFixed(1) + 'px');
                });
            }
            function queueOptics() {
                if (opticQueued) { return; }
                opticQueued = true;
                window.requestAnimationFrame(paintOptics);
            }

            /* 24. Idle. Left alone, the archive drops into low power and a
               unit checks on the reader once. */
            var idleTimer = null;
            var idleSpoken = false;
            function wakeFromIdle() {
                if (html.classList.contains('zr-idle')) { html.classList.remove('zr-idle'); }
                if (!ZR.idle) { return; }
                if (idleTimer) { window.clearTimeout(idleTimer); }
                idleTimer = window.setTimeout(function () {
                    if (document.hidden) { wakeFromIdle(); return; }
                    html.classList.add('zr-idle');
                    if (consoleApi && !idleSpoken) {
                        idleSpoken = true;
                        consoleApi.say(consoleApi.unit(), 'idle', { chatter: true });
                    }
                }, ZR.idleAfter);
            }

            /* 25. Shift change: First Bell and Curfew. */
            var shiftLine = null;
            var lastNight = null;
            function onThemeMaybeChanged() {
                var night = isNight();
                if (lastNight === null) { lastNight = night; return; }
                if (night === lastNight) { return; }
                lastNight = night;
                if (atmosphere && atmosphere.running) { atmosphere.readTheme(); }
                if (ZR.shiftChange && motionAllowed()) {
                    if (!shiftLine) {
                        shiftLine = element('div', 'zr-shiftline');
                        shiftLine.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(shiftLine);
                    }
                    html.classList.remove('zr-shifting');
                    void shiftLine.offsetWidth;
                    html.classList.add('zr-shifting');
                    window.setTimeout(function () { html.classList.remove('zr-shifting'); }, 1300);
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
                    consoleApi.say(Math.random() < 0.5 ? 'sigma' : consoleApi.unit(), 'fast', { chatter: true });
                }
            }
            var pageStarted = Date.now();
            function performanceAge() { return Date.now() - pageStarted; }

            /* 27. Headings are scanned once as they first come into view. */
            function addHeadingScan(scope) {
                if (!ZR.headingScan || !isArticleView) { return; }
                each(scope.querySelectorAll('h2:not(.pi-title):not(.pi-header)'), function (heading) {
                    if (heading.getAttribute('data-zr-scan-ready') || insideInfobox(heading)) { return; }
                    if (!heading.closest('.page-content')) { return; }
                    heading.setAttribute('data-zr-scan-ready', '1');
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
                if (!ZR.endStamp || !isArticleView) { return; }
                each(scope.querySelectorAll('.zr-article-end'), function (end) {
                    if (end.getAttribute('data-zr-end-ready')) { return; }
                    end.setAttribute('data-zr-end-ready', '1');
                    var stamp = element('span', 'zr-retrieved', 'Retrieval complete');
                    stamp.appendChild(element('span', 'zr-retrieved__by', 'Verified by ' + UNITS[dutyUnit].name));
                    end.parentNode.insertBefore(stamp, end.nextSibling);
                    whenSeen(stamp, function () {
                        stamp.classList.add('is-stamped');
                        if (consoleApi && readingStats.words > 300) { consoleApi.say(consoleApi.unit(), 'end'); }
                    });
                });
            }

            /* 29. Summon by name. Type a unit's name anywhere outside a text
               field and that unit comes to the console. */
            var typedBuffer = '';
            function onKeyName(event) {
                if (!ZR.summonByName || !consoleApi) { return; }
                var target = event.target;
                if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) { return; }
                if (event.ctrlKey || event.metaKey || event.altKey || !event.key || event.key.length !== 1) { return; }
                typedBuffer = (typedBuffer + event.key.toLowerCase()).slice(-14);
                if (/headmistress$/.test(typedBuffer)) {
                    typedBuffer = '';
                    consoleApi.open();
                    consoleApi.summon('omega', 'ambient');
                    return;
                }
                var names = ['ollie', 'omega', 'siggy', 'sigma', 'delta', 'theta', 'zeta', 'pip'];
                for (var i = 0; i < names.length; i++) {
                    var name = names[i];
                    if (typedBuffer.slice(-name.length) === name) {
                        typedBuffer = '';
                        consoleApi.open();
                        consoleApi.summon(UNIT_NAMES[name], 'summon');
                        return;
                    }
                }
            }

            /* 30. Stillness, from the console or the standalone toggle. */
            function setStillness(still) {
                html.classList.toggle('zr-still', still);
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

            /* 17. Parallax: data-zr-parallax="0.15" drifts an element as you scroll. */
            function collectParallax(scope) {
                if (!ZR.parallax) { return; }
                each(scope.querySelectorAll('[data-zr-parallax]'), function (node) {
                    if (node.getAttribute('data-zr-parallax-ready')) { return; }
                    node.setAttribute('data-zr-parallax-ready', '1');
                    var factor = parseFloat(node.getAttribute('data-zr-parallax'));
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

            /* 18. The atmosphere layer. One canvas, behind the page frame:
               the archive's own network, alive in the margins.
               Curfew: optic nodes under the moon, linked by thin signal,
               with data pulses running between them and a slow scan line.
               First Bell: dust in window light over a faint blueprint grid.
               The field leans away from the reader's pointer. */
            function createAtmosphere() {
                var canvas = element('canvas', 'zr-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var state = {
                    canvas: canvas,
                    ctx: ctx,
                    nodes: [],
                    pulses: [],
                    width: 0,
                    height: 0,
                    ratio: 1,
                    running: false,
                    frameId: 0,
                    last: 0,
                    time: 0,
                    night: true,
                    scanY: -1,
                    nextScan: 400
                };
                var UNIT_RGB = ['208,97,63', '79,224,230', '230,180,67', '145,113,227', '236,116,166', '175,196,228'];
                var LINK = 130;

                function rand(min, max) { return min + Math.random() * (max - min); }

                function makeNode() {
                    var special = Math.random() < 0.14;
                    return {
                        x: rand(0, state.width),
                        y: rand(0, state.height),
                        vx: rand(-0.16, 0.16),
                        vy: rand(-0.12, 0.12),
                        r: special ? rand(1.8, 2.6) : rand(0.8, 1.6),
                        rgb: special ? UNIT_RGB[Math.floor(Math.random() * UNIT_RGB.length)] : null,
                        twinkle: rand(0, Math.PI * 2),
                        speed: rand(0.01, 0.03)
                    };
                }
                function populate() {
                    var count = Math.max(18, Math.min(64, Math.round(state.width * state.height / 26000)));
                    state.nodes = [];
                    state.pulses = [];
                    for (var i = 0; i < count; i++) { state.nodes.push(makeNode()); }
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
                    if (state.night) {
                        /* The moon over the academy roofs: a cold, steady halo. */
                        var mx = state.width * 0.86;
                        var my = state.height * 0.1;
                        g = ctx.createRadialGradient(mx, my, 0, mx, my, state.width * 0.32);
                        g.addColorStop(0, 'rgba(185,198,216,0.15)');
                        g.addColorStop(0.35, 'rgba(185,198,216,0.045)');
                        g.addColorStop(1, 'rgba(185,198,216,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        ctx.beginPath();
                        ctx.arc(mx, my, 3.4, 0, Math.PI * 2);
                        ctx.fillStyle = 'rgba(236,240,247,0.55)';
                        ctx.fill();
                        /* An oxblood warning glow low in the opposite corner. */
                        g = ctx.createRadialGradient(state.width * 0.08, state.height * 1.05, 0, state.width * 0.08, state.height * 1.05, state.width * 0.4);
                        g.addColorStop(0, 'rgba(162,56,74,0.10)');
                        g.addColorStop(1, 'rgba(162,56,74,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                    } else {
                        /* Window light: a warm wash from the upper left over a blueprint grid. */
                        g = ctx.createRadialGradient(state.width * 0.12, -40, 0, state.width * 0.12, -40, state.width * 0.6);
                        g.addColorStop(0, 'rgba(227,194,126,0.16)');
                        g.addColorStop(1, 'rgba(227,194,126,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        ctx.strokeStyle = 'rgba(14,110,118,0.035)';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        for (var gx = 0; gx < state.width; gx += 48) { ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, state.height); }
                        for (var gy = 0; gy < state.height; gy += 48) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(state.width, gy + 0.5); }
                        ctx.stroke();
                    }
                }
                function linkColor(alpha) {
                    return state.night ? 'rgba(92,225,230,' + alpha.toFixed(3) + ')' : 'rgba(14,110,118,' + (alpha * 0.7).toFixed(3) + ')';
                }
                function step(now) {
                    if (!state.running) { return; }
                    state.frameId = window.requestAnimationFrame(step);
                    if (document.hidden) { return; }
                    if (now - state.last < 33) { return; } /* about thirty frames a second */
                    var delta = state.last ? Math.min(3, (now - state.last) / 16.7) : 1;
                    state.last = now;
                    state.time += delta;
                    ctx.clearRect(0, 0, state.width, state.height);
                    drawSky();
                    var nodes = state.nodes;
                    var px = pointer.active ? pointer.x : -9999;
                    var py = pointer.active ? pointer.y : -9999;
                    var i;
                    var j;
                    for (i = 0; i < nodes.length; i++) {
                        var n = nodes[i];
                        var dxp = n.x - px;
                        var dyp = n.y - py;
                        var dp = dxp * dxp + dyp * dyp;
                        if (dp < 22500 && dp > 1) {
                            var push = (1 - Math.sqrt(dp) / 150) * 0.6;
                            n.x += (dxp / Math.sqrt(dp)) * push * delta;
                            n.y += (dyp / Math.sqrt(dp)) * push * delta;
                        }
                        n.x += n.vx * delta;
                        n.y += n.vy * delta;
                        n.twinkle += n.speed * delta;
                        if (n.x < -20) { n.x = state.width + 20; }
                        if (n.x > state.width + 20) { n.x = -20; }
                        if (n.y < -20) { n.y = state.height + 20; }
                        if (n.y > state.height + 20) { n.y = -20; }
                    }
                    ctx.lineWidth = 0.8;
                    for (i = 0; i < nodes.length; i++) {
                        for (j = i + 1; j < nodes.length; j++) {
                            var dx = nodes[i].x - nodes[j].x;
                            var dy = nodes[i].y - nodes[j].y;
                            if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) { continue; }
                            var d = Math.sqrt(dx * dx + dy * dy);
                            if (d > LINK) { continue; }
                            ctx.strokeStyle = linkColor((1 - d / LINK) * 0.16);
                            ctx.beginPath();
                            ctx.moveTo(nodes[i].x, nodes[i].y);
                            ctx.lineTo(nodes[j].x, nodes[j].y);
                            ctx.stroke();
                            if (state.pulses.length < 5 && Math.random() < 0.0009 * delta) {
                                state.pulses.push({ a: nodes[i], b: nodes[j], t: 0, rgb: UNIT_RGB[Math.floor(Math.random() * UNIT_RGB.length)] });
                            }
                        }
                    }
                    for (i = 0; i < nodes.length; i++) {
                        var node = nodes[i];
                        var glow = 0.35 + Math.sin(node.twinkle) * 0.25;
                        ctx.beginPath();
                        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
                        if (node.rgb && state.night) {
                            ctx.fillStyle = 'rgba(' + node.rgb + ',' + (glow + 0.25).toFixed(2) + ')';
                            ctx.shadowColor = 'rgba(' + node.rgb + ',0.9)';
                            ctx.shadowBlur = 8;
                        } else {
                            ctx.fillStyle = state.night ? 'rgba(200,240,242,' + glow.toFixed(2) + ')' : 'rgba(125,98,48,' + (glow * 0.55).toFixed(2) + ')';
                            ctx.shadowBlur = 0;
                        }
                        ctx.fill();
                        ctx.shadowBlur = 0;
                    }
                    /* Data pulses: a bright bead running down a link. */
                    state.pulses = state.pulses.filter(function (p) {
                        p.t += 0.02 * delta;
                        if (p.t >= 1) { return false; }
                        var x = p.a.x + (p.b.x - p.a.x) * p.t;
                        var y = p.a.y + (p.b.y - p.a.y) * p.t;
                        ctx.beginPath();
                        ctx.arc(x, y, 2, 0, Math.PI * 2);
                        ctx.fillStyle = 'rgba(' + p.rgb + ',0.95)';
                        ctx.shadowColor = 'rgba(' + p.rgb + ',1)';
                        ctx.shadowBlur = 10;
                        ctx.fill();
                        ctx.shadowBlur = 0;
                        return true;
                    });
                    /* The scan line: Pip taking a census of the margins. */
                    state.nextScan -= delta;
                    if (state.nextScan <= 0 && state.scanY < 0) { state.scanY = 0; }
                    if (state.scanY >= 0) {
                        state.scanY += 2.2 * delta;
                        var sg = ctx.createLinearGradient(0, state.scanY - 60, 0, state.scanY);
                        sg.addColorStop(0, state.night ? 'rgba(92,225,230,0)' : 'rgba(14,110,118,0)');
                        sg.addColorStop(1, state.night ? 'rgba(92,225,230,0.07)' : 'rgba(14,110,118,0.05)');
                        ctx.fillStyle = sg;
                        ctx.fillRect(0, state.scanY - 60, state.width, 60);
                        if (state.scanY > state.height + 60) {
                            state.scanY = -1;
                            state.nextScan = rand(500, 900);
                        }
                    }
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
                state.readTheme = readTheme;
                return state;
            }

            function atmosphereWanted() {
                return ZR.atmosphere && motionAllowed() &&
                    mw.config.get('wgAction') === 'view' &&
                    window.innerWidth >= ZR.atmosphereMinWidth;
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

            /* Start. The page learns who keeps it before anything is drawn. */
            readVisit();
            setDutyUnit(inferUnit());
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
            window.addEventListener('scroll', function () {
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

            /* The pointer: eyes follow it, the network leans away from it. */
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
            /* Wandering eyes when the pointer rests. */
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
        if (mw.log && mw.log.warn) { mw.log.warn('Zero Archive Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);