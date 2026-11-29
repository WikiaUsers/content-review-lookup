/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.SaintsRowFilesLoaded) {
        return;
    }
    window.SaintsRowFilesLoaded = true;

    /* Switch any optional enhancement off here without removing its code. */
    var SR = {
        newFileButton: true,
        backToTop: true,
        readingProgress: true,
        sectionPermalinks: true,
        interactiveSpoilers: true,
        collapsiblePanels: true,
        searchableTables: true,
        codeCopyButtons: true,
        quietToggle: true,
        scrollReveal: true,
        floatGuard: true,
        imageArrival: true,
        spotlight: true,
        tilt: true,
        counters: true,
        staticText: true,
        cityClock: true,
        parallax: true,
        atmosphere: true,
        wire: true,
        voice: true,
        wings: true,
        turfSign: true,
        neon: true,
        idle: true,
        streetlights: true,
        headingTags: true,
        caseClosed: true,
        tuneByName: true,
        burnerTexts: true,
        crossouts: true,
        wordmarkCheck: true,
        backToTopAfter: 520,
        atmosphereMinWidth: 900,
        idleAfter: 50000,
        chatterMin: 75000,
        chatterMax: 140000,
        chatterPerPage: 3,
        stillKey: 'sr-files-quiet',
        wireKey: 'sr-files-wire',
        muteKey: 'sr-files-hush',
        voiceKey: 'sr-files-voice',
        visitKey: 'sr-files-visit',
        wordmarkFile: 'SR_Wordmark.png'
    };

    var html = document.documentElement;
    html.classList.add('sr-js');

    /* Quiet is applied before anything else so nothing flickers into motion. */
    function readStore(key) {
        try { return window.localStorage.getItem(key); } catch (ignore) { return null; }
    }
    function writeStore(key, value) {
        try { window.localStorage.setItem(key, value); } catch (ignore) { /* private mode */ }
    }
    if (readStore(SR.stillKey) === '1') { html.classList.add('sr-still'); }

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
            var turf = 'saints';
            var homeChannel = 'radio';
            var wireApi = null;
            var pointer = { x: -9999, y: -9999, active: false };
            var FLEUR = '⚜';

            if (mw.config.get('wgIsMainPage')) { html.classList.add('sr-mainpage'); }
            html.setAttribute('data-sr-ns', String(mw.config.get('wgNamespaceNumber')));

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
                return !reduced && !html.classList.contains('sr-still');
            }

            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'The Row Files', autoHide: true });
                }
            }

            function insideInfobox(node) {
                return !!(node.closest && node.closest('.portable-infobox'));
            }

            function pick(list) {
                if (!list || !list.length) { return ''; }
                return list[Math.floor(Math.random() * list.length)];
            }

            function isNight() {
                return !(document.body.classList.contains('theme-fandomdesktop-light') ||
                    document.body.getAttribute('data-theme') === 'light');
            }

            /* 01. "New File" joins Fandom's header shortcut tools, in both
               the community header and the sticky header. */
            function addNewFileButton() {
                if (!SR.newFileButton || !mw.config.get('wgUserName')) { return; }
                var hosts = document.querySelectorAll(
                    '.fandom-community-header .wiki-tools, ' +
                    '.fandom-sticky-header .wiki-tools'
                );
                if (!hosts.length) {
                    hosts = document.querySelectorAll('.page-header__actions');
                }
                each(hosts, function (host, index) {
                    if (host.querySelector('.sr-newfile')) { return; }
                    var link = element('a', 'sr-newfile');
                    link.id = 'sr-newfile-' +
                        (host.closest('.fandom-sticky-header') ? 'sticky' :
                            host.closest('.fandom-community-header') ? 'community' : 'page-' + index);
                    link.href = createPageUrl;
                    link.title = 'Open a new file in the Row Files';
                    link.setAttribute('aria-label', 'Create a new page');
                    var icon = element('span', 'sr-newfile__icon', '+');
                    icon.setAttribute('aria-hidden', 'true');
                    link.appendChild(icon);
                    link.appendChild(element('span', 'sr-newfile__label', 'New File'));
                    host.insertBefore(link, host.firstChild);
                });
            }

            /* 02. Back to top. */
            function addBackToTop() {
                if (!SR.backToTop || topButton) { return; }
                topButton = element('button', 'sr-back-to-top');
                topButton.type = 'button';
                topButton.id = 'sr-back-to-top';
                topButton.title = 'Back to top';
                topButton.setAttribute('aria-label', 'Back to top of the page');
                var mark = element('span', 'sr-back-to-top__mark', FLEUR);
                mark.setAttribute('aria-hidden', 'true');
                topButton.appendChild(mark);
                topButton.appendChild(element('span', 'sr-back-to-top__label', 'Top'));
                topButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                });
                document.body.appendChild(topButton);
            }

            /* 03. Reading progress line along the bottom of the viewport. */
            function addReadingProgress() {
                if (!SR.readingProgress || !isArticleView || progressBar || !root) { return; }
                progressBar = element('div', 'sr-reading-progress');
                progressBar.setAttribute('aria-hidden', 'true');
                progressBar.appendChild(element('div', 'sr-reading-progress__fill'));
                document.body.appendChild(progressBar);
            }

            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom recreates its sticky header after scrolling. */
                if (SR.newFileButton && y > 100 && Date.now() - lastHeaderCheck > 1200) {
                    lastHeaderCheck = Date.now();
                    addNewFileButton();
                }
                if (topButton) {
                    topButton.classList.toggle('is-visible', y > SR.backToTopAfter);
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

            /* 04. Copy deep links from headings, without replacing [edit]. */
            function addSectionPermalinks(scope) {
                if (!SR.sectionPermalinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.querySelector('.sr-section-permalink')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var button = element('button', 'sr-section-permalink', FLEUR);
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

            /* 05. Spoilers: click, Enter or Space to clear; again to cover. */
            function addInteractiveSpoilers(scope) {
                if (!SR.interactiveSpoilers) { return; }
                each(scope.querySelectorAll('.sr-spoiler'), function (spoiler) {
                    if (spoiler.getAttribute('data-sr-spoiler-ready')) { return; }
                    if (spoiler.querySelector('button,a,input,select,textarea')) { return; }
                    spoiler.setAttribute('data-sr-spoiler-ready', '1');
                    if (!spoiler.hasAttribute('tabindex')) { spoiler.tabIndex = 0; }
                    spoiler.setAttribute('role', 'button');
                    spoiler.setAttribute('aria-label', 'Reveal or hide spoiler');
                    spoiler.setAttribute('aria-pressed', spoiler.classList.contains('sr-spoiler-revealed') ? 'true' : 'false');
                    function toggleSpoiler() {
                        var open = spoiler.classList.toggle('sr-spoiler-revealed');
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

            /* 06. Accordions, navboxes and spoiler panels.
               Respects MediaWiki's native mw-collapsible when present. */
            function addCollapsiblePanels(scope) {
                if (!SR.collapsiblePanels) { return; }
                var configs = [
                    ['.sr-accordion', '.sr-accordion__head', '.sr-accordion__content'],
                    ['.sr-spoiler-panel', '.sr-spoiler-panel__head', '.sr-spoiler-panel__content'],
                    ['.sr-navbox', '.sr-navbox__head', '.sr-navbox__content,.sr-navbox__row,.sr-navbox__above,.sr-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-sr-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var children = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!children.length) { return; }
                        panel.setAttribute('data-sr-toggle-ready', '1');
                        if (!head.matches('button')) {
                            head.setAttribute('role', 'button');
                            head.setAttribute('tabindex', '0');
                        }
                        head.setAttribute('aria-expanded', panel.classList.contains('mw-collapsed') ? 'false' : 'true');
                        var usesNative = panel.classList.contains('mw-collapsible');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('sr-js-collapsed');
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
                            panel.classList.toggle('sr-js-collapsed', collapsed);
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

            /* 07. Opt in table search: add data-sr-filterable to any wiki table. */
            function addSearchableTables(scope) {
                if (!SR.searchableTables) { return; }
                each(scope.querySelectorAll('table[data-sr-filterable], table.sr-filterable'), function (table) {
                    if (table.getAttribute('data-sr-filter-ready')) { return; }
                    var rows = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (row) {
                        return !!row.querySelector('td');
                    });
                    if (!rows.length) { return; }
                    table.setAttribute('data-sr-filter-ready', '1');
                    var bar = element('div', 'sr-table-filter');
                    var id = 'sr-table-search-' + Math.random().toString(36).slice(2, 9);
                    var label = element('label', 'sr-table-filter__label', 'Search this table');
                    label.htmlFor = id;
                    var input = element('input', 'sr-table-filter__input');
                    input.id = id;
                    input.type = 'search';
                    input.placeholder = 'Name, set, block…';
                    input.autocomplete = 'off';
                    var counter = element('span', 'sr-table-filter__count', rows.length + ' entries');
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
                if (!SR.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-sr-code-ready') || pre.closest('.mw-highlight')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-sr-code-ready', '1');
                    var wrapper = element('div', 'sr-code-wrap');
                    pre.parentNode.insertBefore(wrapper, pre);
                    wrapper.appendChild(pre);
                    var copy = element('button', 'sr-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () { copyText(pre.textContent, copy); });
                    wrapper.appendChild(copy);
                });
            }

            /* 09. Quiet toggle, shown only when The Wire is switched off,
               since The Wire carries its own Quiet control. */
            function addQuietToggle() {
                if (!SR.quietToggle || SR.wire || document.getElementById('sr-quiet-toggle')) { return; }
                if (mw.config.get('wgAction') !== 'view') { return; }
                var button = element('button', 'sr-quiet-toggle');
                button.type = 'button';
                button.id = 'sr-quiet-toggle';
                var mark = element('span', 'sr-quiet-toggle__mark', FLEUR);
                mark.setAttribute('aria-hidden', 'true');
                var label = element('span', 'sr-quiet-toggle__label');
                button.appendChild(mark);
                button.appendChild(label);
                function render() {
                    var still = html.classList.contains('sr-still');
                    label.textContent = still ? 'Wake the block' : 'Quiet the block';
                    button.title = still ? 'Turn animations back on' : 'Turn animations off';
                    button.setAttribute('aria-pressed', still ? 'true' : 'false');
                }
                button.addEventListener('click', function () {
                    setStillness(!html.classList.contains('sr-still'));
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
                            var list = entry.target.srSeenCallbacks || [];
                            entry.target.srSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.srSeenCallbacks = node.srSeenCallbacks || [];
                node.srSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* 10. Scroll reveal. Nothing is hidden unless the observer exists
               and motion is allowed, so content can never be stranded unseen. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.sr-card', '.sr-roster__item', '.sr-feature', '.sr-timeline__entry',
                '.sr-figure', '.thumb', 'figure', '.sr-pullquote', '.sr-quote',
                'blockquote', '.sr-callout', '.sr-district', '.sr-night', '.sr-smoke',
                '.sr-wall', '.sr-directory-tile', '.sr-stats',
                '.sr-conversation', 'table.wikitable', '.sr-evidence', '.sr-booking',
                '.sr-case', '.sr-clipping', '.sr-scanner', '.sr-panels', '.sr-meter',
                '.sr-emblem', '.sr-actionlines', '.sr-toetag', '.sr-settile',
                '.sr-wingcard', '.sr-law', '.sr-cover', '.sr-crew__tile',
                '.sr-document', '.sr-organization', '.sr-location', '.sr-character-gallery__item',
                '.sr-image-strip', '.sr-classification', '.sr-verdict', '.sr-balance',
                '.sr-map-panel', '.sr-track > li', '.sr-hud', '.sr-states__item',
                '.sr-chronicle__item', '.sr-chart', '.sr-log', '.sr-wiretap',
                '.sr-dims__item', '.sr-rackets__item', '.sr-limits', '.sr-source-record',
                '.sr-dossier-lead', '.sr-msgbox', '.sr-threat-alert', '.sr-warrant', '[data-sr-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.sr-card-grid,.sr-roster,.sr-directory-grid,.sr-figure-row,.sr-sets,.sr-wings,.sr-laws,.sr-shelf,.sr-crew,' +
                '.sr-character-gallery,.sr-track,.sr-states,.sr-dims,.sr-rackets,.sr-chronicle,[data-sr-stagger]';

            function addScrollReveal(scope) {
                if (!SR.scrollReveal || !isArticleView || !motionAllowed()) { return; }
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
                    if (node.classList.contains('sr-reveal') || node.hasAttribute('data-sr-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .sr-navbox, .sr-no-motion, .sr-block')) { return; }
                    if (node.parentElement && node.parentElement.closest('.sr-reveal')) { return; }
                    if (node.matches('.tright, .sr-figure--right, figure.mw-halign-right, .sr-booking.sr-figure--right')) {
                        node.classList.add('sr-reveal--right');
                    } else if (node.matches('.tleft, .sr-figure--left, figure.mw-halign-left, .sr-booking.sr-figure--left')) {
                        node.classList.add('sr-reveal--left');
                    } else if (node.matches('.sr-figure, .thumb, figure, .sr-night, .sr-evidence, .sr-emblem, .sr-hud, .sr-map-panel')) {
                        node.classList.add('sr-reveal--bloom');
                    } else if (node.matches('.sr-clipping, .sr-toetag, .sr-case, .sr-actionlines')) {
                        node.classList.add('sr-reveal--slam');
                    }
                    var wanted = node.getAttribute('data-sr-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'bloom' || wanted === 'slam') {
                        node.classList.add('sr-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var index = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--sr-reveal-delay', ((index % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('sr-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('sr-reveal-ready');
            }

            /* 11. Float guard. Infoboxes may run the length of an article, but
               an illustration belongs to its own section. When an article image
               from one section would hang down into the next, the next heading
               clears it. */
            var FLOAT_SELECTOR = '.tright,.tleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.sr-figure--right,.sr-figure--left,.sr-emblem--right,.sr-emblem--left,' +
                '.sr-booking.sr-figure--right,.sr-booking.sr-figure--left,.sr-texts--right,.floatright,.floatleft';

            function floatSide(node) {
                if (node.matches('.tleft, figure.mw-halign-left, .sr-figure--left, .sr-emblem--left, .floatleft')) { return 'left'; }
                return 'right';
            }

            function runFloatGuard() {
                guardTimer = null;
                if (!SR.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var headings = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .sr-navbox, .sr-card, .sr-feature, .sr-main');
                });
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    box.classList.remove('sr-clear-right', 'sr-clear-left');
                });
                if (!floats.length) { return; }
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (fig) {
                        /* Only images that come before this heading in the page. */
                        if (!(fig.compareDocumentPosition(box) & 4)) { return; }
                        if (fig.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(fig) === 'left' ? 'sr-clear-left' : 'sr-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }

            function scheduleFloatGuard() {
                if (!SR.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* 12. Image arrival: images still loading fade in when ready. */
            function addImageArrival(scope) {
                if (!SR.imageArrival || !isArticleView) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-sr-img-ready')) { return; }
                    img.setAttribute('data-sr-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('sr-img-pending');
                    function arrive() {
                        img.classList.remove('sr-img-pending');
                        img.classList.add('sr-img-arrived');
                        img.removeEventListener('load', arrive);
                        img.removeEventListener('error', arrive);
                    }
                    img.addEventListener('load', arrive);
                    img.addEventListener('error', arrive);
                    /* Never leave an image invisible if the load event is missed. */
                    window.setTimeout(arrive, 4000);
                });
            }

            /* 13. Streetlight spotlight and tilt. */
            var SPOT_SELECTOR = '.sr-card,.sr-roster__item,.sr-directory-tile,.sr-feature,.sr-settile,.sr-wingcard,' +
                '.sr-character-gallery__item,.sr-states__item,.sr-spot,.sr-tilt-on';
            var TILT_SELECTOR = '.sr-card,.sr-roster__item,.sr-directory-tile,.sr-settile,.sr-wingcard,' +
                '.sr-character-gallery__item,.sr-states__item,.sr-tilt-on';

            function resetTilts() {
                each(document.querySelectorAll('.sr-tilt'), function (node) {
                    node.style.removeProperty('--sr-rx');
                    node.style.removeProperty('--sr-ry');
                    node.classList.remove('is-tilting');
                });
            }

            function addSpotlightAndTilt(scope) {
                if (!finePointer || (!SR.spotlight && !SR.tilt)) { return; }
                each(scope.querySelectorAll(SPOT_SELECTOR), function (node) {
                    if (node.getAttribute('data-sr-spot-ready')) { return; }
                    node.setAttribute('data-sr-spot-ready', '1');
                    var canTilt = SR.tilt && node.matches(TILT_SELECTOR) && !node.closest('.sr-no-motion');
                    if (canTilt) { node.classList.add('sr-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (SR.spotlight) {
                            node.style.setProperty('--sr-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--sr-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            var ry = ((x / rect.width) - 0.5) * 7;
                            var rx = (0.5 - (y / rect.height)) * 5;
                            node.style.setProperty('--sr-rx', rx.toFixed(2) + 'deg');
                            node.style.setProperty('--sr-ry', ry.toFixed(2) + 'deg');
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
                        node.style.removeProperty('--sr-rx');
                        node.style.removeProperty('--sr-ry');
                    });
                });
            }

            /* 14. Counters: <span data-sr-count="1000">1,000</span> */
            function addCounters(scope) {
                if (!SR.counters) { return; }
                each(scope.querySelectorAll('[data-sr-count]'), function (node) {
                    if (node.getAttribute('data-sr-count-ready')) { return; }
                    node.setAttribute('data-sr-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-sr-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-sr-decimals') || '0', 10) || 0;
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

            /* 15. Static text: resolves out of radio noise once, when seen.
               A hidden copy carries the true line for screen readers. */
            var STATIC_GLYPHS = '░▒▓#%&*+=/\\|<>';
            function addStaticText(scope) {
                if (!SR.staticText) { return; }
                each(scope.querySelectorAll('.sr-static'), function (node) {
                    if (node.getAttribute('data-sr-static-ready')) { return; }
                    node.setAttribute('data-sr-static-ready', '1');
                    if (node.children.length) { return; }
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', original);
                        visible.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'sr-sr-only', original);
                        node.textContent = '';
                        node.appendChild(visible);
                        node.appendChild(spoken);
                        node.classList.add('is-tuning');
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
                                    out += STATIC_GLYPHS.charAt(Math.floor(Math.random() * STATIC_GLYPHS.length));
                                }
                            }
                            visible.textContent = out;
                            if (progress < 1) {
                                window.requestAnimationFrame(frame);
                            } else {
                                node.textContent = original;
                                node.classList.remove('is-tuning');
                            }
                        }
                        window.requestAnimationFrame(frame);
                    });
                });
            }

            /* 16. The city clock, following the reader's own clock. */
            var HOURS = [
                { from: 0, to: 3, phase: 'night', period: 'After hours', note: 'the corners belong to whoever holds them' },
                { from: 3, to: 5, phase: 'night', period: 'Dead hours', note: 'even the dealers are asleep' },
                { from: 5, to: 7, phase: 'dawn', period: 'First light', note: 'delivery trucks and the night shift going home' },
                { from: 7, to: 9, phase: 'day', period: 'Rush hour', note: 'gridlock on the interstate' },
                { from: 9, to: 12, phase: 'day', period: 'Business hours', note: 'storefronts open, envelopes change hands' },
                { from: 12, to: 14, phase: 'day', period: 'Lunch rush', note: 'every taqueria on the block is packed' },
                { from: 14, to: 17, phase: 'day', period: 'Afternoon', note: 'school lets out, watch the crosswalks' },
                { from: 17, to: 19, phase: 'dusk', period: 'Quitting time', note: 'the bars start to fill' },
                { from: 19, to: 22, phase: 'dusk', period: 'Evening', note: 'neon on, music up' },
                { from: 22, to: 24, phase: 'night', period: 'Night', note: 'sirens carry farther after dark' }
            ];
            function currentHour() {
                var hour = new Date().getHours();
                for (var i = 0; i < HOURS.length; i++) {
                    if (hour >= HOURS[i].from && hour < HOURS[i].to) { return HOURS[i]; }
                }
                return HOURS[0];
            }
            function updateCityClock(scope) {
                if (!SR.cityClock) { return; }
                var now = currentHour();
                each((scope || document).querySelectorAll('.sr-clock'), function (node) {
                    node.setAttribute('data-sr-phase', now.phase);
                    var label = node.querySelector('.sr-clock__label');
                    if (label && (!label.textContent.trim() || label.getAttribute('data-sr-auto') === '1')) {
                        label.setAttribute('data-sr-auto', '1');
                        label.textContent = '';
                        label.appendChild(element('b', '', now.period));
                        label.appendChild(document.createTextNode(' · ' + now.note));
                    }
                    node.setAttribute('role', 'img');
                    node.setAttribute('aria-label', 'The city right now: ' + now.period + ', ' + now.note);
                });
                html.setAttribute('data-sr-phase', now.phase);
            }

            /* 19. Turf. Each page stands on someone's ground, read from an
               explicit marker, the page's infobox theme, its title or its
               categories. Saints ground is the default. */
            var TURF_LABEL = {
                saints: 'Third Street Saints', vicekings: 'Vice Kings', carnales: 'Los Carnales',
                rollerz: 'Westside Rollerz', brotherhood: 'The Brotherhood', ronin: 'The Ronin',
                samedi: 'Sons of Samedi', morningstar: 'Morningstar', deckers: 'The Deckers',
                luchadores: 'The Luchadores', ultor: 'Ultor Corporation', panteros: 'Los Panteros',
                idols: 'The Idols', mdi: 'Marshall Defense Industries',
                civilian: 'Civilians', police: 'Stilwater Police'
            };
            var TURF_RULES = [
                [/vice\s*kings/, 'vicekings'],
                [/carnales/, 'carnales'],
                [/rollerz/, 'rollerz'],
                [/brotherhood/, 'brotherhood'],
                [/\bronin\b/, 'ronin'],
                [/samedi/, 'samedi'],
                [/morningstar/, 'morningstar'],
                [/deckers/, 'deckers'],
                [/luchadores/, 'luchadores'],
                [/ultor/, 'ultor'],
                [/panteros/, 'panteros'],
                [/\bidols\b/, 'idols'],
                [/marshall defense|\bmdi\b/, 'mdi'],
                [/third street saints|\bsaints\b/, 'saints']
            ];
            function turfFromText(text) {
                text = String(text || '').toLowerCase();
                for (var i = 0; i < TURF_RULES.length; i++) {
                    if (TURF_RULES[i][0].test(text)) { return TURF_RULES[i][1]; }
                }
                return null;
            }
            function inferTurf() {
                var marked = document.querySelector('.page-content [data-sr-turf]');
                if (marked) {
                    var named = (marked.getAttribute('data-sr-turf') || '').toLowerCase();
                    if (TURF_LABEL[named]) { return named; }
                }
                var box = document.querySelector('.page-content .portable-infobox[class*="pi-theme-"]');
                if (box) {
                    var match = /pi-theme-(\w+)/.exec(box.className);
                    if (match && TURF_LABEL[match[1]]) { return match[1]; }
                }
                var fromTitle = turfFromText(mw.config.get('wgTitle'));
                if (fromTitle) { return fromTitle; }
                var fromCats = turfFromText((mw.config.get('wgCategories') || []).join('|'));
                if (fromCats) { return fromCats; }
                return 'saints';
            }
            function setTurf(name) {
                turf = TURF_LABEL[name] ? name : 'saints';
                html.setAttribute('data-sr-turf', turf);
            }

            /* The Wire's home channel for this page. */
            var CHANNEL_ORDER = ['scanner', 'radio', 'news', 'burner', 'ledger'];
            function inferChannel() {
                var marked = document.querySelector('.page-content [data-sr-channel]');
                if (marked) {
                    var named = (marked.getAttribute('data-sr-channel') || '').toLowerCase();
                    if (CHANNEL_ORDER.indexOf(named) !== -1) { return named; }
                }
                if (mw.config.get('wgIsMainPage')) { return 'radio'; }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns === -1 || ns === 8 || ns === 10 || ns === 828) { return 'ledger'; }
                if (ns === 14) { return 'scanner'; }
                if (ns === 6) { return 'news'; }
                if (ns === 2 || (ns > 0 && ns % 2 === 1)) { return 'radio'; }
                var cats = (mw.config.get('wgCategories') || []).join('|').toLowerCase();
                if (/character|people|member|boss|lieutenant|civilian|police officer/.test(cats)) { return 'burner'; }
                if (/gang|sets|crew|syndicate|cartel|organization/.test(cats)) { return 'scanner'; }
                if (/compan|corporation|business|front|money|finance/.test(cats)) { return 'ledger'; }
                if (/event|history|war|timeline|trial|law|canon/.test(cats)) { return 'news'; }
                if (/location|district|neighborhood|city|building|street|landmark/.test(cats)) { return 'radio'; }
                if (/issue|comic|book|series|arc/.test(cats)) { return 'radio'; }
                return 'radio';
            }

            /* 20. The wings. Each navigation tab learns its color and motto. */
            var WING_RULES = [
                [/\bstreets?\b|\bcharacters?\b|\bpeople\b/i, 'streets', 'Everybody has a file'],
                [/\bsets?\b|\bgangs?\b|\borganizations?\b|\bcrews?\b/i, 'sets', 'Know the colors'],
                [/\bcity\b|\blocations?\b|\bplaces?\b|\bdistricts?\b/i, 'city', 'Every block has an owner'],
                [/\brecord\b|\blore\b|\bhistory\b/i, 'record', 'What really happened'],
                [/\bbooks?\b|\bcomics?\b|\bissues?\b/i, 'books', 'Read it in ink'],
                [/\bexplore\b|\bcommunity\b/i, 'explore', 'Pull up a chair']
            ];
            function tagWings() {
                if (!SR.wings) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > .wds-tabs__tab, .community-navigation .wds-tabs > .wds-tabs__tab'), function (tab) {
                    if (tab.getAttribute('data-sr-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').trim();
                    for (var i = 0; i < WING_RULES.length; i++) {
                        if (WING_RULES[i][0].test(text)) {
                            tab.setAttribute('data-sr-wing', WING_RULES[i][1]);
                            tab.setAttribute('data-sr-motto', WING_RULES[i][2]);
                            return;
                        }
                    }
                });
            }

            /* 21. The turf sign beside the wordmark. */
            function addTurfSign() {
                if (!SR.turfSign || document.querySelector('.sr-turfsign')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var sign = element('span', 'sr-turfsign');
                sign.setAttribute('role', 'img');
                sign.setAttribute('aria-label', 'This page stands on the turf of ' + TURF_LABEL[turf]);
                sign.title = 'Turf: ' + TURF_LABEL[turf];
                var fleur = element('span', 'sr-turfsign__fleur', FLEUR);
                fleur.setAttribute('aria-hidden', 'true');
                sign.appendChild(fleur);
                sign.appendChild(element('span', 'sr-turfsign__label', 'Turf'));
                sign.appendChild(element('span', 'sr-turfsign__name', TURF_LABEL[turf]));
                host.appendChild(sign);
            }

            /* 32. Wordmark fallback. If the wordmark file has not been
               uploaded, the community name shows as lit text instead. */
            function checkWordmark() {
                if (!SR.wordmarkCheck) { return; }
                var probe = new window.Image();
                probe.onerror = function () { html.classList.add('sr-no-wordmark'); };
                probe.src = mw.util.getUrl('Special:FilePath/' + SR.wordmarkFile);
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
                var last = parseInt(readStore(SR.visitKey) || '0', 10);
                var now = Date.now();
                if (last && !isNaN(last)) {
                    visitInfo.first = false;
                    visitInfo.days = Math.floor((now - last) / 86400000);
                }
                writeStore(SR.visitKey, String(now));
            }

            function fillLine(text) {
                var hour = new Date().getHours();
                var daypart = hour < 12 ? 'morning' : (hour < 18 ? 'afternoon' : 'evening');
                var counter = document.querySelector('.page-counter__value');
                var values = {
                    words: readingStats.words.toLocaleString(),
                    minutes: String(readingStats.minutes),
                    days: String(visitInfo.days || 0),
                    period: currentHour().period.toLowerCase(),
                    daypart: daypart,
                    pages: counter ? counter.textContent.trim() : 'a lot of',
                    turf: TURF_LABEL[turf]
                };
                return text.replace(/\{(\w+)\}/g, function (all, name) {
                    return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : all;
                });
            }

            /* 22. The Wire. Five channels, each in its own voice.
               {tokens} are filled live. */
            var CHANNELS = {
                scanner: {
                    name: 'Scanner', freq: 'Precinct band · 460.250 MHz', needle: 12,
                    greet: [
                        'All units, be advised. One reader on scene in the Row Files. Subject appears curious. Proceed with caution.',
                        'Dispatch to any unit near the archive. We have a visitor. No weapon seen. Probably harmless. Probably.',
                        'Copy, central. Reader logged this {daypart}. Page on file runs approximately {words} words.'
                    ],
                    idle: ['Unit requesting status on the reader. No movement for some time. Possible nap in progress.'],
                    back: ['Central, be advised: repeat visitor. Last seen {days} days ago. Note it in the log.'],
                    end: ['Subject has read the whole file. Closing the call. Central out.'],
                    fast: ['Reader moving at a high rate of speed through the record. Advise slowing down. Details are getting missed.'],
                    night: ['Late shift. The bars are letting out. All units, eyes on the corners and hands on the wheel.'],
                    light: ['Daylight on the Row. Visibility improved. Crime rate unchanged.'],
                    dark: ['Lights down. Night shift is on. Somebody find the coffee.'],
                    summon: ['Precinct band. Go ahead.'],
                    ambient: [
                        'Ten minutes since the last call on Third Street. That is a record. Nobody tell Third Street.',
                        'Any unit in the area: a car with purple rims just ran the light on the boulevard. Again. Same car.',
                        'Reminder from the captain: the overtime sheet is not a work of fiction. Please stop writing it like one.',
                        'Dispatch is aware the scanner can be heard inside the bars. Dispatch would like the bars to stop applauding.'
                    ]
                },
                radio: {
                    name: 'Pirate Radio', freq: '89.3 FM · low watt, no license', needle: 34,
                    greet: [
                        'You are tuned to the low end of the dial, the station they keep trying to shut down. Welcome in.',
                        'Good {daypart}, Row. This one goes out to whoever just walked through the door.',
                        'Lean back. This page runs about {minutes} minutes. I will keep the music low.'
                    ],
                    idle: ['Still there? No rush. The night is long and the record keeps spinning.'],
                    back: ['Look who found the frequency again. {days} days. The city missed you. I did, anyway.'],
                    end: ['That is the end of the side. Flip the record, pick another page. I will be right here.'],
                    fast: ['Slow down. You do not skim a story like this. You let it sit on you a while.'],
                    night: ['It is the hour when only the honest and the guilty are awake. Either way, you are welcome here.'],
                    light: ['Sun is up and the station is still broadcasting. They have not found the antenna yet.'],
                    dark: ['There it is. The neon comes on, and for a few hours the city tells the truth.'],
                    summon: ['Pirate radio, live and very unlicensed. What do you need to hear?'],
                    ambient: [
                        'Somebody called in to dedicate a song to their ex. The ex called in and dedicated it right back. Love is alive on the Row.',
                        'The licensing board sent another letter. We framed it. It hangs next to the last four.',
                        'Shout out to the night shift at the diner on the corner. You keep this city fed and nobody ever thanks you.',
                        'If you can hear this, you are inside our signal. That makes you family. Act like it.'
                    ]
                },
                news: {
                    name: 'Channel Six', freq: 'News on the hour · and whenever it bleeds', needle: 56,
                    greet: [
                        'Good {daypart}. Tonight on Channel Six: a reader opens the Row Files, and our experts ask whether anyone is safe.',
                        'This just in: you. More on this developing story after the break.',
                        'We go live to the archive, where a page of roughly {words} words has been reported. Viewers are warned it contains the truth.'
                    ],
                    idle: ['We appear to have lost our reader. We will return to them as the situation develops.'],
                    back: ['Welcome back to our continuing coverage. It has been {days} days. Very little has improved.'],
                    end: ['And that concludes our report. Channel Six: first on the scene, rarely invited.'],
                    fast: ['Reports indicate the reader is moving too quickly to absorb the facts. Channel Six salutes this approach to the news.'],
                    night: ['For those still awake at this hour, Channel Six reminds you that nothing good happens after midnight, except our ratings.'],
                    light: ['Clear skies over the city today. Police say the weather is not a suspect.'],
                    dark: ['Night falls over the city. Our crime desk has asked for a raise.'],
                    summon: ['Channel Six. The news at the top of the hour, the bottom of the hour, and whenever it bleeds.'],
                    ambient: [
                        'A city councilman denied today that he had ever met anyone. He was photographed meeting several people.',
                        'In business news, a corporation downtown reported record profits and announced it would lay off the people who made them.',
                        'Coming up: is your neighborhood gang a bad influence on your neighborhood gang? Our panel weighs in.',
                        'Sports: the home team lost again. Fans responded with the calm and dignity this city is known for.'
                    ]
                },
                burner: {
                    name: 'Burner', freq: 'Number not saved', needle: 76,
                    greet: [
                        'who is this',
                        'you reading the files? careful. some people in there read you back',
                        'new number. dont save it. dont call it. just read'
                    ],
                    idle: ['u still there'],
                    back: ['been {days} days. thought you got picked up'],
                    end: ['now you know. dont say nobody told you'],
                    fast: ['slow down. you missed the part that matters'],
                    night: ['its late. lock your door. then lock it again'],
                    light: ['daytime. everybody acts right in daylight'],
                    dark: ['dark out. this is when it happens'],
                    summon: ['talk'],
                    ambient: [
                        'heard something about the docks tonight. not saying what',
                        'if anybody asks you were never here',
                        'somebody paid for that car in cash. who pays for a car in cash',
                        'tell your cousin he still owes me'
                    ]
                },
                ledger: {
                    name: 'The Ledger', freq: 'Back office · both sets of books', needle: 92,
                    greet: [
                        'Visitor entered in the ledger. Column one: present. Column two: undecided.',
                        'Welcome. Everything on this street is accounted for, eventually. Including you.',
                        'This archive holds {pages} pages. Every one of them cost somebody something.'
                    ],
                    idle: ['Time is money. I am not charging you for it. I am noting it.'],
                    back: ['Returning visitor. {days} days between entries. Consistent. I respect consistent.'],
                    end: ['Balanced. Close the book gently. Some of these names were expensive.'],
                    fast: ['You are skimming. In my experience, skimming is how people end up in the red.'],
                    night: ['The bars close soon and the real business opens. I keep both sets of books.'],
                    light: ['Business hours. The clean books are on the desk. The other books are not.'],
                    dark: ['After hours. Now we count the money that does not exist.'],
                    summon: ['The Ledger. State your business, briefly. I bill by the minute.'],
                    ambient: [
                        'Loyalty is the one asset that cannot be laundered. It also cannot be bought back.',
                        'Every crew believes it is a family until the first bad quarter.',
                        'Purple and gold. The purple is the paint. The gold is what it cost.',
                        'Note to self: the man who says it is only business has never been the business.'
                    ]
                }
            };

            /* 22b. The Wire's voice. Silent until the reader presses Voice.
               Each line is then read aloud by the browser's own speech
               engine, every channel with its own speed, pitch and voice,
               between bursts of static, a squelch click and a low hiss made
               on the spot with Web Audio. Nothing is downloaded. Voices that
               run on the reader's own machine are preferred, so no text
               leaves the browser where that can be avoided. */
            var VOICE_PROFILES = {
                scanner: { rate: 1.22, pitch: 0.8, volume: 0.9, squelch: 1450, hiss: 0.03, prefer: ['Fred', 'Alex', 'Microsoft Mark', 'Microsoft David', 'Rishi', 'Google US English'] },
                radio: { rate: 0.92, pitch: 0.85, volume: 1, squelch: 950, hiss: 0.012, prefer: ['Daniel', 'Aaron', 'Arthur', 'Microsoft George', 'Google UK English Male', 'Alex'] },
                news: { rate: 1, pitch: 1.05, volume: 1, squelch: 1150, hiss: 0.008, prefer: ['Samantha', 'Ava', 'Allison', 'Microsoft Zira', 'Microsoft Aria', 'Google US English'] },
                burner: { rate: 0.9, pitch: 1, volume: 0.75, squelch: 700, hiss: 0.022, prefer: ['Moira', 'Tessa', 'Fiona', 'Karen', 'Microsoft Hazel', 'Google UK English Female'] },
                ledger: { rate: 0.82, pitch: 0.7, volume: 0.95, squelch: 600, hiss: 0.01, prefer: ['Ralph', 'Microsoft David', 'Fred', 'Tom', 'Daniel', 'Google UK English Male'] }
            };
            function createRadioVoice() {
                var synth = window.speechSynthesis;
                var AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!SR.voice || !synth || !window.SpeechSynthesisUtterance) { return null; }
                var enabled = readStore(SR.voiceKey) === '1';
                var activated = false;
                var generation = 0;
                var ctx = null;
                var noiseBuffer = null;
                var hiss = null;
                var assigned = {};

                function englishVoices() {
                    var all = synth.getVoices() || [];
                    var english = all.filter(function (v) { return /^en/i.test(v.lang); });
                    var pool = english.length ? english : all;
                    var local = pool.filter(function (v) { return v.localService; });
                    return local.length ? local : pool;
                }
                /* Voices are handed out to all five channels at once, in
                   dial order, so each channel keeps the same voice. */
                function voiceFor(channel) {
                    if (!assigned[channel]) {
                        CHANNEL_ORDER.forEach(function (key) { if (!assigned[key]) { assignVoice(key); } });
                    }
                    return assigned[channel] || null;
                }
                function assignVoice(channel) {
                    var list = englishVoices();
                    if (!list.length) { return null; }
                    var taken = {};
                    Object.keys(assigned).forEach(function (key) { if (assigned[key]) { taken[assigned[key].name] = true; } });
                    var prefer = (VOICE_PROFILES[channel] || VOICE_PROFILES.radio).prefer;
                    var found = null;
                    var i, j;
                    for (i = 0; i < prefer.length && !found; i++) {
                        for (j = 0; j < list.length; j++) {
                            if (list[j].name.indexOf(prefer[i]) !== -1 && !taken[list[j].name]) { found = list[j]; break; }
                        }
                    }
                    if (!found) {
                        for (j = 0; j < list.length; j++) {
                            if (!taken[list[j].name]) { found = list[j]; break; }
                        }
                    }
                    assigned[channel] = found || list[0];
                }
                if (synth.addEventListener) {
                    synth.addEventListener('voiceschanged', function () { assigned = {}; });
                }

                function audio() {
                    if (!AudioCtx) { return null; }
                    if (!ctx) {
                        try { ctx = new AudioCtx(); } catch (ignore) { AudioCtx = null; return null; }
                        noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
                        var data = noiseBuffer.getChannelData(0);
                        for (var n = 0; n < data.length; n++) { data[n] = Math.random() * 2 - 1; }
                    }
                    if (ctx.state === 'suspended' && ctx.resume) { ctx.resume(); }
                    return ctx;
                }
                /* Filtered noise: static bursts, sweeps and the hiss bed. */
                function noise(length, freq, q, level, sweepTo) {
                    var c = audio();
                    if (!c) { return null; }
                    var now = c.currentTime;
                    var source = c.createBufferSource();
                    source.buffer = noiseBuffer;
                    source.loop = true;
                    var filter = c.createBiquadFilter();
                    filter.type = 'bandpass';
                    filter.frequency.setValueAtTime(freq, now);
                    filter.Q.value = q;
                    if (sweepTo && length) { filter.frequency.exponentialRampToValueAtTime(sweepTo, now + length); }
                    var gain = c.createGain();
                    gain.gain.setValueAtTime(0.0001, now);
                    gain.gain.exponentialRampToValueAtTime(level, now + 0.015);
                    if (length) { gain.gain.exponentialRampToValueAtTime(0.0001, now + length); }
                    source.connect(filter);
                    filter.connect(gain);
                    gain.connect(c.destination);
                    source.start(now, Math.random() * 1.5);
                    if (length) { source.stop(now + length + 0.05); }
                    return { source: source, gain: gain, ctx: c };
                }
                /* The squelch: a short tone then a crack of static, the
                   sound a handset makes when someone keys the mic. */
                function squelch(channel, closing) {
                    var c = audio();
                    if (!c) { return; }
                    var profile = VOICE_PROFILES[channel] || VOICE_PROFILES.radio;
                    var now = c.currentTime;
                    var osc = c.createOscillator();
                    var gain = c.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(closing ? profile.squelch * 0.8 : profile.squelch, now);
                    gain.gain.setValueAtTime(0.0001, now);
                    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.005);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
                    osc.connect(gain);
                    gain.connect(c.destination);
                    osc.start(now);
                    osc.stop(now + 0.06);
                    noise(closing ? 0.09 : 0.14, 2200, 0.7, 0.09);
                }
                function startHiss(level) {
                    stopHiss();
                    hiss = noise(0, 3200, 0.5, level);
                }
                function stopHiss() {
                    if (!hiss) { return; }
                    var now = hiss.ctx.currentTime;
                    hiss.gain.gain.cancelScheduledValues(now);
                    hiss.gain.gain.setValueAtTime(hiss.gain.gain.value || 0.001, now);
                    hiss.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
                    hiss.source.stop(now + 0.15);
                    hiss = null;
                }
                function cleanForSpeech(text) {
                    return String(text).replace(/[·•⚜]/g, ', ').replace(/\s+/g, ' ').trim();
                }
                function ready() {
                    return enabled && activated && !html.classList.contains('sr-still') && !document.hidden;
                }
                /* Reads one line. Calls done once, when the line has ended,
                   failed, been cut off, or run past its expected length. */
                function speak(channel, text, done) {
                    var profile = VOICE_PROFILES[channel] || VOICE_PROFILES.radio;
                    var mine = ++generation;
                    var finished = false;
                    function finish() {
                        if (finished) { return; }
                        finished = true;
                        if (mine === generation) {
                            stopHiss();
                            squelch(channel, true);
                        }
                        if (done) { done(); }
                    }
                    var utterance = new window.SpeechSynthesisUtterance(cleanForSpeech(text));
                    var voice = voiceFor(channel);
                    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
                    utterance.rate = profile.rate;
                    utterance.pitch = profile.pitch;
                    utterance.volume = profile.volume;
                    utterance.onend = finish;
                    utterance.onerror = finish;
                    squelch(channel, false);
                    startHiss(profile.hiss);
                    window.setTimeout(function () {
                        if (!finished && mine === generation) { synth.speak(utterance); }
                    }, 150);
                    var words = String(text).split(/\s+/).length;
                    window.setTimeout(finish, Math.max(4000, words / (2.6 * profile.rate) * 1000 + 3000));
                }
                function stop() {
                    generation++;
                    if (synth.speaking || synth.pending) { synth.cancel(); }
                    stopHiss();
                }
                return {
                    enabled: function () { return enabled; },
                    set: function (on) {
                        enabled = on;
                        writeStore(SR.voiceKey, on ? '1' : '0');
                        if (on) { activated = true; audio(); } else { stop(); }
                    },
                    activate: function () { activated = true; },
                    ready: ready,
                    speak: speak,
                    tuneStatic: function () { if (ready()) { noise(0.38, 600, 1.2, 0.12, 3400); } },
                    stop: stop
                };
            }

            function buildWire() {
                if (!SR.wire || wireApi || mw.config.get('wgAction') !== 'view') { return; }
                var channel = homeChannel;
                var shell = element('div', 'sr-wire is-folded');
                shell.setAttribute('data-channel', channel);
                var panelId = 'sr-wire-panel';
                var panel = element('div', 'sr-wire__panel');
                panel.id = panelId;
                panel.setAttribute('role', 'region');
                panel.setAttribute('aria-label', 'The Wire, a radio console');
                var head = element('div', 'sr-wire__head');
                var ident = element('div', 'sr-wire__ident');
                var stationLabel = element('span', 'sr-wire__station');
                var freqLabel = element('span', 'sr-wire__freq');
                ident.appendChild(stationLabel);
                ident.appendChild(freqLabel);
                head.appendChild(ident);
                head.appendChild(element('span', 'sr-wire__onair', 'On air'));
                var dial = element('div', 'sr-wire__dial');
                dial.setAttribute('aria-hidden', 'true');
                var needle = element('span', 'sr-wire__needle');
                dial.appendChild(needle);
                var log = element('div', 'sr-wire__log');
                log.setAttribute('aria-live', 'off');
                var controls = element('div', 'sr-wire__controls');
                function control(text, title) {
                    var b = element('button', 'sr-wire__button', text);
                    b.type = 'button';
                    b.title = title;
                    controls.appendChild(b);
                    return b;
                }
                var nextButton = control('Next station', 'Turn the dial to the next channel');
                var muteButton = control('Hush', 'Stop the channels from talking on their own');
                var radioVoice = createRadioVoice();
                var voiceButton = radioVoice ? control('Voice', 'Hear the channels speak, with radio static') : null;
                var stillButton = control('Quiet', 'Turn the animations off');
                var foldButton = control('Fold', 'Fold the radio away');
                panel.appendChild(head);
                panel.appendChild(dial);
                panel.appendChild(log);
                panel.appendChild(controls);
                var knob = element('button', 'sr-wire__knob');
                knob.type = 'button';
                knob.setAttribute('aria-controls', panelId);
                knob.setAttribute('aria-expanded', 'false');
                var knobFleur = element('span', 'sr-wire__fleur', FLEUR);
                knobFleur.setAttribute('aria-hidden', 'true');
                knob.appendChild(knobFleur);
                knob.appendChild(element('span', 'sr-wire__badge'));
                shell.appendChild(panel);
                shell.appendChild(knob);
                document.body.appendChild(shell);

                var queue = [];
                var typing = false;
                var chatterCount = 0;
                var muted = readStore(SR.muteKey) === '1';

                function renderChannel() {
                    var ch = CHANNELS[channel];
                    shell.setAttribute('data-channel', channel);
                    html.setAttribute('data-sr-channel', channel);
                    stationLabel.textContent = ch.name;
                    freqLabel.textContent = ch.freq;
                    needle.style.setProperty('--sr-needle', ch.needle + '%');
                    needle.style.left = ch.needle + '%';
                    knob.title = 'The Wire: ' + ch.name;
                    knob.setAttribute('aria-label', (shell.classList.contains('is-folded') ? 'Open' : 'Fold') + ' the radio. Tuned to ' + ch.name + '.');
                }
                function renderControls() {
                    var still = html.classList.contains('sr-still');
                    stillButton.textContent = still ? 'Wake' : 'Quiet';
                    stillButton.title = still ? 'Turn the animations back on' : 'Turn the animations off';
                    stillButton.setAttribute('aria-pressed', still ? 'true' : 'false');
                    muteButton.textContent = muted ? 'Unhush' : 'Hush';
                    muteButton.setAttribute('aria-pressed', muted ? 'true' : 'false');
                    if (voiceButton) {
                        var speaking = radioVoice.enabled();
                        voiceButton.textContent = speaking ? 'Voice on' : 'Voice';
                        voiceButton.title = speaking ? 'Back to text only' : 'Hear the channels speak, with radio static';
                        voiceButton.setAttribute('aria-pressed', speaking ? 'true' : 'false');
                    }
                }
                function setFolded(folded, remember) {
                    shell.classList.toggle('is-folded', folded);
                    if (!folded) { shell.classList.remove('is-dodging'); shell.classList.remove('has-news'); }
                    knob.setAttribute('aria-expanded', folded ? 'false' : 'true');
                    if (remember) { writeStore(SR.wireKey, folded ? 'folded' : 'open'); }
                    if (folded && radioVoice) { radioVoice.stop(); }
                    renderChannel();
                }
                function trimLog() {
                    while (log.children.length > 14) { log.removeChild(log.firstChild); }
                }
                function typeNext() {
                    if (typing || !queue.length) { return; }
                    typing = true;
                    var item = queue.shift();
                    var line = element('p', 'sr-wire__line sr-wire__line--' + item.channel);
                    var who = element('span', 'sr-wire__who sr-wire__who--' + item.channel, CHANNELS[item.channel].name);
                    var text = element('span', 'sr-wire__text');
                    line.appendChild(who);
                    line.appendChild(text);
                    log.appendChild(line);
                    trimLog();
                    if (shell.classList.contains('is-folded')) { shell.classList.add('has-news'); }
                    /* The next line waits for both the typing and, when the
                       voice is on, the spoken line to finish. */
                    var voiced = !!(radioVoice && radioVoice.ready() && !shell.classList.contains('is-folded'));
                    var waiting = voiced ? 2 : 1;
                    function release() {
                        waiting--;
                        if (waiting > 0) { return; }
                        shell.classList.remove('is-speaking');
                        typing = false;
                        window.setTimeout(typeNext, 600);
                    }
                    if (voiced) {
                        shell.classList.add('is-speaking');
                        radioVoice.speak(item.channel, item.text, release);
                    }
                    function done() {
                        line.classList.remove('is-typing');
                        text.textContent = item.text;
                        log.scrollTop = log.scrollHeight;
                        release();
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
                function say(ch, kind, opts) {
                    var speaker = CHANNELS[ch] ? ch : channel;
                    opts = opts || {};
                    if (opts.chatter && (muted || chatterCount >= SR.chatterPerPage)) { return; }
                    if (opts.chatter) { chatterCount++; }
                    var raw = opts.text || pick(CHANNELS[speaker][kind]);
                    if (!raw) { return; }
                    queue.push({ channel: speaker, text: fillLine(raw) });
                    typeNext();
                }
                function tune(next, kind) {
                    channel = CHANNELS[next] ? next : CHANNEL_ORDER[(CHANNEL_ORDER.indexOf(channel) + 1) % CHANNEL_ORDER.length];
                    renderChannel();
                    if (radioVoice && !shell.classList.contains('is-folded')) { radioVoice.tuneStatic(); }
                    say(channel, kind || 'summon');
                }

                knob.addEventListener('click', function () {
                    setFolded(!shell.classList.contains('is-folded'), true);
                });
                foldButton.addEventListener('click', function () { setFolded(true, true); knob.focus(); });
                nextButton.addEventListener('click', function () { tune(null); });
                muteButton.addEventListener('click', function () {
                    muted = !muted;
                    writeStore(SR.muteKey, muted ? '1' : '0');
                    renderControls();
                    say(channel, 'summon', { text: muted ? 'Understood. The channels will speak only when spoken to.' : 'Back on the air. You will hear from us now and then.' });
                });
                if (voiceButton) {
                    voiceButton.addEventListener('click', function () {
                        radioVoice.set(!radioVoice.enabled());
                        renderControls();
                        say(channel, 'summon', { text: radioVoice.enabled() ? 'Voice is live. Every channel speaks for itself now.' : 'Voice off. Text only from here.' });
                    });
                    /* Browsers allow sound only after the reader has touched
                       the page, so the voice waits for the first touch. */
                    var wake = function () {
                        radioVoice.activate();
                        document.removeEventListener('pointerdown', wake, true);
                        document.removeEventListener('keydown', wake, true);
                    };
                    document.addEventListener('pointerdown', wake, true);
                    document.addEventListener('keydown', wake, true);
                    document.addEventListener('visibilitychange', function () {
                        if (document.hidden) { radioVoice.stop(); }
                    });
                    window.addEventListener('pagehide', function () { radioVoice.stop(); });
                }
                stillButton.addEventListener('click', function () {
                    setStillness(!html.classList.contains('sr-still'));
                });
                shell.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && !shell.classList.contains('is-folded')) {
                        setFolded(true, true);
                        knob.focus();
                    }
                });

                /* Opening state: folded to a single knob unless the reader
                   left it open last time, so the radio never covers an
                   infobox or an image uninvited. New lines light the knob. */
                var stored = readStore(SR.wireKey);
                var wide = window.innerWidth > 720;
                renderChannel();
                renderControls();
                if (wide && stored === 'open') { setFolded(false, false); }

                /* The folded knob steps aside whenever it sits over an
                   infobox or an image: it shrinks and fades until touched. */
                function dodge() {
                    if (!shell.classList.contains('is-folded') || !document.elementsFromPoint) {
                        shell.classList.remove('is-dodging');
                        return;
                    }
                    var rect = knob.getBoundingClientRect();
                    var points = [[rect.left + 4, rect.top + rect.height / 2], [rect.left + rect.width / 2, rect.top + 4], [rect.left + rect.width / 2, rect.bottom - 4]];
                    var covered = points.some(function (pt) {
                        return document.elementsFromPoint(pt[0], pt[1]).some(function (node) {
                            if (shell.contains(node)) { return false; }
                            return node.tagName === 'IMG' || !!(node.closest && node.closest('.portable-infobox, .sr-figure, figure, .thumb, .sr-emblem, .sr-booking, .sr-texts'));
                        });
                    });
                    shell.classList.toggle('is-dodging', covered);
                }

                wireApi = {
                    dodge: dodge,
                    say: say,
                    tune: tune,
                    channel: function () { return channel; },
                    silence: function () { if (radioVoice) { radioVoice.stop(); } },
                    open: function () { setFolded(false, false); },
                    renderControls: renderControls
                };
            }

            function greetReader() {
                if (!wireApi) { return; }
                var now = currentHour();
                if (visitInfo.first) {
                    wireApi.say('radio', 'greet', { text: 'First time on this frequency? Welcome to the Row Files. Every name in here was a person first. Read them that way.' });
                    if (homeChannel !== 'radio') {
                        window.setTimeout(function () { wireApi.say(homeChannel, 'greet'); }, 2600);
                    }
                    return;
                }
                if (visitInfo.days >= 2) {
                    wireApi.say(homeChannel, 'back');
                } else if (now.phase === 'night' && Math.random() < 0.5) {
                    wireApi.say(homeChannel, 'night');
                } else {
                    wireApi.say(homeChannel, 'greet');
                }
                if (isArticleView && readingStats.words > 700 && homeChannel !== 'ledger') {
                    window.setTimeout(function () {
                        wireApi.say('ledger', 'greet', { chatter: true, text: 'For the record: this file runs about {words} words, roughly {minutes} minutes of your time. Spend it well.' });
                    }, 9000);
                }
            }

            /* Unprompted chatter, now and then, never while the reader is idle. */
            var chatterTimer = null;
            function scheduleChatter() {
                if (!wireApi) { return; }
                if (chatterTimer) { window.clearTimeout(chatterTimer); }
                var wait = SR.chatterMin + Math.random() * (SR.chatterMax - SR.chatterMin);
                chatterTimer = window.setTimeout(function () {
                    if (!document.hidden && !html.classList.contains('sr-idle')) {
                        var speaker = Math.random() < 0.55 ? wireApi.channel() : pick(CHANNEL_ORDER);
                        wireApi.say(speaker, 'ambient', { chatter: true });
                    }
                    scheduleChatter();
                }, wait);
            }

            /* 23. Neon signs stutter now and then, like real tubes. */
            function scheduleNeon() {
                if (!SR.neon) { return; }
                window.setTimeout(function () {
                    if (motionAllowed() && !document.hidden) {
                        var signs = document.querySelectorAll('.sr-neon');
                        if (signs.length) {
                            var sign = signs[Math.floor(Math.random() * signs.length)];
                            var rect = sign.getBoundingClientRect();
                            if (rect.bottom > 0 && rect.top < window.innerHeight) {
                                var twice = Math.random() < 0.4;
                                sign.classList.add('is-stutter');
                                window.setTimeout(function () {
                                    sign.classList.remove('is-stutter');
                                    if (twice) {
                                        window.setTimeout(function () {
                                            sign.classList.add('is-stutter');
                                            window.setTimeout(function () { sign.classList.remove('is-stutter'); }, 70);
                                        }, 90);
                                    }
                                }, 60 + Math.random() * 90);
                            }
                        }
                    }
                    scheduleNeon();
                }, 2600 + Math.random() * 5200);
            }

            /* 24. Idle. Left alone, the city goes quiet and a channel checks
               on the reader once. */
            var idleTimer = null;
            var idleSpoken = false;
            function wakeFromIdle() {
                if (html.classList.contains('sr-idle')) { html.classList.remove('sr-idle'); }
                if (!SR.idle) { return; }
                if (idleTimer) { window.clearTimeout(idleTimer); }
                idleTimer = window.setTimeout(function () {
                    if (document.hidden) { wakeFromIdle(); return; }
                    html.classList.add('sr-idle');
                    if (wireApi && !idleSpoken) {
                        idleSpoken = true;
                        wireApi.say(wireApi.channel(), 'idle', { chatter: true });
                    }
                }, SR.idleAfter);
            }

            /* 25. Streetlights: Daylight and After Hours. */
            var lightsLayer = null;
            var lastNight = null;
            function onThemeMaybeChanged() {
                var night = isNight();
                if (lastNight === null) { lastNight = night; return; }
                if (night === lastNight) { return; }
                lastNight = night;
                if (atmosphere && atmosphere.running) { atmosphere.readTheme(); }
                if (SR.streetlights && motionAllowed()) {
                    if (!lightsLayer) {
                        lightsLayer = element('div', 'sr-streetlights');
                        lightsLayer.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(lightsLayer);
                    }
                    html.classList.remove('sr-shifting');
                    void lightsLayer.offsetWidth;
                    html.classList.add('sr-shifting');
                    window.setTimeout(function () { html.classList.remove('sr-shifting'); }, 1400);
                }
                if (wireApi) { wireApi.say(wireApi.channel(), night ? 'dark' : 'light'); }
            }

            /* 26. Fast scrolling gets one word of warning, once per page. */
            var fastSpoken = false;
            var scrollSample = { y: 0, t: 0 };
            var pageStarted = Date.now();
            function watchScrollSpeed() {
                if (fastSpoken || !wireApi) { return; }
                var now = Date.now();
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                if (!scrollSample.t) { scrollSample = { y: y, t: now }; return; }
                var dt = now - scrollSample.t;
                if (dt < 350) { return; }
                var speed = Math.abs(y - scrollSample.y) / dt;
                scrollSample = { y: y, t: now };
                if (speed > 9 && now - pageStarted > 4000 && readingStats.words > 500) {
                    fastSpoken = true;
                    wireApi.say(Math.random() < 0.5 ? 'scanner' : wireApi.channel(), 'fast', { chatter: true });
                }
            }

            /* 27. Headings are tagged once as they first come into view. */
            function addHeadingTags(scope) {
                if (!SR.headingTags || !isArticleView) { return; }
                each(scope.querySelectorAll('h2:not(.pi-title):not(.pi-header)'), function (heading) {
                    if (heading.getAttribute('data-sr-tag-ready') || insideInfobox(heading)) { return; }
                    if (!heading.closest('.page-content')) { return; }
                    heading.setAttribute('data-sr-tag-ready', '1');
                    whenSeen(heading, function () {
                        if (!motionAllowed()) { return; }
                        window.setTimeout(function () {
                            heading.classList.add('is-tagged');
                            window.setTimeout(function () { heading.classList.remove('is-tagged'); }, 1300);
                        }, 450);
                    });
                });
            }

            /* 28. Case closed: a stamp at the end of a long record. */
            function addCaseClosed(scope) {
                if (!SR.caseClosed || !isArticleView) { return; }
                each(scope.querySelectorAll('.sr-article-end'), function (end) {
                    if (end.getAttribute('data-sr-end-ready')) { return; }
                    end.setAttribute('data-sr-end-ready', '1');
                    var stamp = element('span', 'sr-closed', 'Case closed');
                    stamp.appendChild(element('span', 'sr-closed__by', 'Filed under ' + TURF_LABEL[turf]));
                    end.parentNode.insertBefore(stamp, end.nextSibling);
                    whenSeen(stamp, function () {
                        stamp.classList.add('is-stamped');
                        if (wireApi && readingStats.words > 300) { wireApi.say(wireApi.channel(), 'end'); }
                    });
                });
            }

            /* 29. Tune by name. Type a channel's name anywhere outside a text
               field and the radio switches to it. */
            var typedBuffer = '';
            var TUNE_WORDS = {
                scanner: 'scanner', police: 'scanner', radio: 'radio', pirate: 'radio',
                news: 'news', channel: 'news', burner: 'burner', phone: 'burner', ledger: 'ledger', books: 'ledger'
            };
            function onKeyName(event) {
                if (!SR.tuneByName || !wireApi) { return; }
                var target = event.target;
                if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) { return; }
                if (event.ctrlKey || event.metaKey || event.altKey || !event.key || event.key.length !== 1) { return; }
                typedBuffer = (typedBuffer + event.key.toLowerCase()).slice(-12);
                if (/saints$/.test(typedBuffer)) {
                    typedBuffer = '';
                    wireApi.open();
                    wireApi.say('ledger', 'summon', { text: 'Third Street. Purple and gold. Say the name like you mean it, or do not say it at all.' });
                    return;
                }
                if (/boss$/.test(typedBuffer)) {
                    typedBuffer = '';
                    wireApi.open();
                    wireApi.say('radio', 'summon', { text: 'The Boss is not taking calls. The Boss is never taking calls. Leave a message with somebody you trust.' });
                    return;
                }
                for (var word in TUNE_WORDS) {
                    if (Object.prototype.hasOwnProperty.call(TUNE_WORDS, word) && typedBuffer.slice(-word.length) === word) {
                        typedBuffer = '';
                        wireApi.open();
                        wireApi.tune(TUNE_WORDS[word], 'summon');
                        return;
                    }
                }
            }

            /* 30. Burner phone threads: the messages arrive one by one, with
               typing dots, the first time the thread is seen. Without motion,
               or without the scroll reveal, every message simply shows. */
            function addBurnerTexts(scope) {
                if (!SR.burnerTexts) { return; }
                each(scope.querySelectorAll('.sr-texts'), function (thread) {
                    if (thread.getAttribute('data-sr-texts-ready')) { return; }
                    thread.setAttribute('data-sr-texts-ready', '1');
                    var messages = Array.prototype.filter.call(thread.children, function (node) {
                        return node.classList.contains('sr-text');
                    });
                    if (!messages.length || !motionAllowed() || !html.classList.contains('sr-reveal-ready')) { return; }
                    thread.classList.add('is-pending');
                    whenSeen(thread, function () {
                        var index = 0;
                        function next() {
                            if (index >= messages.length) {
                                thread.classList.remove('is-pending');
                                return;
                            }
                            var message = messages[index];
                            index++;
                            if (!motionAllowed()) {
                                each(messages, function (m) { m.classList.add('is-sent'); });
                                thread.classList.remove('is-pending');
                                return;
                            }
                            var side = message.classList.contains('sr-text--out') ? 'sr-text--out' : 'sr-text--in';
                            var dots = element('div', 'sr-text is-typing is-sent ' + side);
                            dots.setAttribute('aria-hidden', 'true');
                            thread.insertBefore(dots, message);
                            var wait = Math.min(1800, 500 + message.textContent.length * 22);
                            window.setTimeout(function () {
                                if (dots.parentNode) { dots.parentNode.removeChild(dots); }
                                message.classList.add('is-sent');
                                scheduleFloatGuard();
                                window.setTimeout(next, 380);
                            }, wait);
                        }
                        window.setTimeout(next, 300);
                    });
                });
            }

            /* 31. Crossed out names are painted over when they come into view. */
            function addCrossouts(scope) {
                if (!SR.crossouts) { return; }
                each(scope.querySelectorAll('.sr-crossout'), function (node) {
                    if (node.getAttribute('data-sr-cross-ready')) { return; }
                    node.setAttribute('data-sr-cross-ready', '1');
                    whenSeen(node, function () {
                        window.setTimeout(function () { node.classList.add('is-revealed'); }, 250);
                    });
                });
            }

            /* 17. Parallax: data-sr-parallax="0.15" drifts an element as you scroll. */
            function collectParallax(scope) {
                if (!SR.parallax) { return; }
                each(scope.querySelectorAll('[data-sr-parallax]'), function (node) {
                    if (node.getAttribute('data-sr-parallax-ready')) { return; }
                    node.setAttribute('data-sr-parallax-ready', '1');
                    var factor = parseFloat(node.getAttribute('data-sr-parallax'));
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

            /* 18. The atmosphere. One canvas, behind the page frame.
               After Hours: rain through the margins, distant lights drifting
               low in the dark, and now and then the slow wash of a patrol car's
               lights passing the window. The rain parts around the pointer.
               Daylight: dust turning in a shaft of sun from the upper left. */
            function createAtmosphere() {
                var canvas = element('canvas', 'sr-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var state = {
                    canvas: canvas,
                    ctx: ctx,
                    drops: [],
                    lights: [],
                    motes: [],
                    width: 0,
                    height: 0,
                    ratio: 1,
                    running: false,
                    frameId: 0,
                    last: 0,
                    time: 0,
                    night: true,
                    patrol: -1,
                    nextPatrol: 900
                };
                var LIGHT_RGB = ['150,113,196', '199,163,79', '232,161,58', '150,113,196', '226,38,46', '42,176,255', '242,204,46'];

                function rand(min, max) { return min + Math.random() * (max - min); }

                function makeDrop(anywhere) {
                    return {
                        x: rand(-50, state.width + 50),
                        y: anywhere ? rand(-state.height, state.height) : rand(-80, -10),
                        len: rand(10, 24),
                        speed: rand(9, 15),
                        alpha: rand(0.08, 0.22)
                    };
                }
                function makeLight() {
                    return {
                        x: rand(0, state.width),
                        y: rand(state.height * 0.55, state.height * 1.02),
                        r: rand(6, 26),
                        vx: rand(-0.12, 0.12),
                        rgb: LIGHT_RGB[Math.floor(Math.random() * LIGHT_RGB.length)],
                        phase: rand(0, Math.PI * 2),
                        speed: rand(0.006, 0.02)
                    };
                }
                function makeMote() {
                    return {
                        x: rand(0, state.width),
                        y: rand(0, state.height),
                        r: rand(0.6, 1.8),
                        vx: rand(-0.08, 0.14),
                        vy: rand(-0.12, 0.04),
                        phase: rand(0, Math.PI * 2)
                    };
                }
                function populate() {
                    var area = state.width * state.height;
                    var i;
                    state.drops = [];
                    state.lights = [];
                    state.motes = [];
                    if (state.night) {
                        var dropCount = Math.max(40, Math.min(160, Math.round(area / 11000)));
                        for (i = 0; i < dropCount; i++) { state.drops.push(makeDrop(true)); }
                        var lightCount = Math.max(8, Math.min(22, Math.round(state.width / 80)));
                        for (i = 0; i < lightCount; i++) { state.lights.push(makeLight()); }
                    } else {
                        var moteCount = Math.max(24, Math.min(70, Math.round(area / 24000)));
                        for (i = 0; i < moteCount; i++) { state.motes.push(makeMote()); }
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
                function drawNight(delta) {
                    var i;
                    var g;
                    /* A sodium glow low on one side, purple neon on the other. */
                    g = ctx.createRadialGradient(state.width * 0.06, state.height * 1.05, 0, state.width * 0.06, state.height * 1.05, state.width * 0.42);
                    g.addColorStop(0, 'rgba(232,161,58,0.10)');
                    g.addColorStop(1, 'rgba(232,161,58,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    g = ctx.createRadialGradient(state.width * 0.94, state.height * 0.12, 0, state.width * 0.94, state.height * 0.12, state.width * 0.36);
                    g.addColorStop(0, 'rgba(81,40,136,0.16)');
                    g.addColorStop(1, 'rgba(81,40,136,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    /* Distant lights: soft discs that breathe. */
                    for (i = 0; i < state.lights.length; i++) {
                        var l = state.lights[i];
                        l.x += l.vx * delta;
                        l.phase += l.speed * delta;
                        if (l.x < -40) { l.x = state.width + 40; }
                        if (l.x > state.width + 40) { l.x = -40; }
                        var a = 0.05 + (Math.sin(l.phase) + 1) * 0.035;
                        g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
                        g.addColorStop(0, 'rgba(' + l.rgb + ',' + a.toFixed(3) + ')');
                        g.addColorStop(1, 'rgba(' + l.rgb + ',0)');
                        ctx.fillStyle = g;
                        ctx.beginPath();
                        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    /* Rain, leaning with the wind, parting around the pointer. */
                    var px = pointer.active ? pointer.x : -9999;
                    var py = pointer.active ? pointer.y : -9999;
                    ctx.lineWidth = 1;
                    ctx.lineCap = 'round';
                    for (i = 0; i < state.drops.length; i++) {
                        var d = state.drops[i];
                        d.y += d.speed * delta;
                        d.x -= d.speed * 0.18 * delta;
                        var dx = d.x - px;
                        var dy = d.y - py;
                        if (dx * dx + dy * dy < 6400) { d.x += (dx >= 0 ? 1 : -1) * 2.4 * delta; }
                        if (d.y > state.height + 30 || d.x < -60) {
                            state.drops[i] = makeDrop(false);
                            continue;
                        }
                        ctx.strokeStyle = 'rgba(214,200,238,' + d.alpha.toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.moveTo(d.x, d.y);
                        ctx.lineTo(d.x + d.len * 0.18, d.y - d.len);
                        ctx.stroke();
                    }
                    /* The patrol car: a slow red and blue wash at the edges,
                       a few seconds long, never a strobe. */
                    state.nextPatrol -= delta;
                    if (state.nextPatrol <= 0 && state.patrol < 0) { state.patrol = 0; }
                    if (state.patrol >= 0) {
                        state.patrol += delta;
                        var t = state.patrol / 150;
                        var env = Math.sin(Math.min(1, t) * Math.PI);
                        var swap = (Math.sin(state.patrol * 0.07) + 1) / 2;
                        var red = (0.10 * env * swap).toFixed(3);
                        var blue = (0.10 * env * (1 - swap)).toFixed(3);
                        g = ctx.createRadialGradient(0, state.height * 0.6, 0, 0, state.height * 0.6, state.width * 0.35);
                        g.addColorStop(0, 'rgba(224,64,78,' + red + ')');
                        g.addColorStop(1, 'rgba(224,64,78,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        g = ctx.createRadialGradient(state.width, state.height * 0.6, 0, state.width, state.height * 0.6, state.width * 0.35);
                        g.addColorStop(0, 'rgba(63,127,230,' + blue + ')');
                        g.addColorStop(1, 'rgba(63,127,230,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        if (t >= 1) {
                            state.patrol = -1;
                            state.nextPatrol = rand(1400, 2800);
                        }
                    }
                }
                function drawDay(delta) {
                    var g = ctx.createLinearGradient(0, 0, state.width * 0.5, state.height * 0.8);
                    g.addColorStop(0, 'rgba(232,201,126,0.16)');
                    g.addColorStop(0.5, 'rgba(232,201,126,0.05)');
                    g.addColorStop(1, 'rgba(232,201,126,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    for (var i = 0; i < state.motes.length; i++) {
                        var m = state.motes[i];
                        m.x += m.vx * delta;
                        m.y += m.vy * delta;
                        m.phase += 0.02 * delta;
                        if (m.x > state.width + 10) { m.x = -10; }
                        if (m.x < -10) { m.x = state.width + 10; }
                        if (m.y < -10) { m.y = state.height + 10; }
                        if (m.y > state.height + 10) { m.y = -10; }
                        var a = 0.18 + Math.sin(m.phase) * 0.12;
                        ctx.fillStyle = 'rgba(138,106,34,' + a.toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                        ctx.fill();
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
                    ctx.clearRect(0, 0, state.width, state.height);
                    if (state.night) { drawNight(delta); } else { drawDay(delta); }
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
                return SR.atmosphere && motionAllowed() &&
                    mw.config.get('wgAction') === 'view' &&
                    window.innerWidth >= SR.atmosphereMinWidth;
            }
            function startAtmosphere() {
                if (!atmosphereWanted()) { return; }
                if (!atmosphere) { atmosphere = createAtmosphere(); }
                if (atmosphere) { atmosphere.start(); }
            }
            function stopAtmosphere() {
                if (atmosphere) { atmosphere.stop(); }
            }

            /* Quiet, from the radio or the standalone toggle. */
            function setStillness(still) {
                html.classList.toggle('sr-still', still);
                writeStore(SR.stillKey, still ? '1' : '0');
                if (still) {
                    if (wireApi) { wireApi.silence(); }
                    stopAtmosphere();
                    resetTilts();
                    each(document.querySelectorAll('.sr-texts.is-pending .sr-text'), function (m) { m.classList.add('is-sent'); });
                } else {
                    startAtmosphere();
                }
                if (wireApi) { wireApi.renderControls(); }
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
                addStaticText(scope);
                updateCityClock(scope);
                collectParallax(scope);
                addHeadingTags(scope);
                addCaseClosed(scope);
                addBurnerTexts(scope);
                addCrossouts(scope);
                scheduleFloatGuard();
            }

            /* Start. The page learns whose turf it stands on before anything
               is drawn, then the street wakes up. */
            readVisit();
            setTurf(inferTurf());
            homeChannel = inferChannel();
            measureReading();
            checkWordmark();
            addNewFileButton();
            addBackToTop();
            addReadingProgress();
            addQuietToggle();
            tagWings();
            addTurfSign();
            initializeContent(document);
            updateCityClock(document);
            buildWire();
            updateScrollUI();
            startAtmosphere();
            scheduleNeon();
            lastNight = isNight();
            wakeFromIdle();
            if (wireApi) {
                window.setTimeout(greetReader, 1400);
                scheduleChatter();
            }

            var dodgeQueued = false;
            function queueDodge() {
                if (dodgeQueued || !wireApi) { return; }
                dodgeQueued = true;
                window.setTimeout(function () {
                    dodgeQueued = false;
                    wireApi.dodge();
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

            /* The pointer: the rain parts around it, the streetlight follows it. */
            document.addEventListener('mousemove', function (event) {
                pointer.x = event.clientX;
                pointer.y = event.clientY;
                pointer.active = true;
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

            /* Keep the city clock honest through a long reading session. */
            window.setInterval(function () { updateCityClock(document); }, 300000);

            /* Content inserted later by MediaWiki (previews, live edits). */
            mw.hook('wikipage.content').add(function ($content) {
                root = getArticleRoot();
                if ($content && $content[0]) { initializeContent($content[0]); }
                addNewFileButton();
                addReadingProgress();
                onScroll();
            });

            /* Retry only during the initial Fandom header hydration window. */
            [350, 1000, 2500, 5000, 9000].forEach(function (delay) {
                window.setTimeout(function () {
                    addNewFileButton();
                    tagWings();
                    addTurfSign();
                }, delay);
            });
        });
    }, function (error) {
        if (mw.log && mw.log.warn) { mw.log.warn('Saints Row Files Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);