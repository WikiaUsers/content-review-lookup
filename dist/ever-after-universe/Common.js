/* =====================================================================
   EVER AFTER UNIVERSE | MediaWiki:Common.js
   Revision: The Two Books

   The stylesheet binds this encyclopedia as a gilded storybook. This
   script gives it a quiet pulse: the tools a reader reaches for, and a
   few small signs that the book knows it is being read. Motion is
   restrained on purpose: things settle into place and then rest. Works with
   MediaWiki:Common.css (classes .ea-*, tokens --ea-*).

   What it does
   01  The binder's tools at the far right of the header: New Page
       (straight to the editor), Navigation (for admins) and Upload
   02  Back to top: a ribbon bookmark at the foot of the window
   03  Reading thread along the foot of the window, in the page's thread
   04  Section links (copy a link to any heading)
   05  Veils that lift on click, Enter or Space
   06  Accessible accordions, navboxes and veiled panels
   07  Opt in table search (data-ea-filterable)
   08  Copy buttons on code blocks
   09  Still: one control that stops every animation, remembered
   10  Scroll reveal for headings, panels and illustrations
   11  Float guard: article images never bleed into the next section
   12  Image arrival: loading images fade in instead of popping
   13  Lamplight on cards and panels; tilt only where a page opts in
   14  Counters that count up once when first seen
   15  Ink: lines that write themselves the first time they are seen
   16  The clock, on the reader's own time, and the twelve strokes
   17  Gentle parallax for elements marked data-ea-parallax
   18  The atmosphere: lamplight and gold dust; morning light by day
   19  Threads and wings: every page learns its color and its shelf
   20  The navigation wings take their color and motto
   21  The wing sign beside the wordmark
   22  The Lantern: a pocket book of five voices in the corner, which
       rises above Fandom's own floating buttons
   23  Illuminated lettering that catches the light, now and then
   24  Idle: left alone, the book goes quiet
   25  The turning page, when Once Upon becomes Ever After
   26  One word of warning for reckless scrolling
   27  Chapter headings are tagged as they arrive
   28  The End, and the question mark that follows it
   29  Say a name: typing certain words wakes the Lantern
   30  Phone threads whose messages arrive one by one
   31  Crossed out names, struck when they come into view
   32  The mirror: turn it to see the other face
   33  The missing poster: tear off a tab
   34  Wordmark and banner fallbacks: lettering or the house star
       stand in while an image has not been uploaded
   35  Character of the Week: the leaf turns on a button, a tap or a key

   Rules it keeps
   No third party code, outside network calls, auto editing or
   analytics. The only request it makes is to this wiki's own API,
   to check whether a new page's name is already taken.
   Memory stays in the reader's own browser (localStorage and
   sessionStorage) and holds only preferences (including the editor
   last chosen for a new page), the date of the last visit and which
   poster tabs were torn.
   No change to wiki content, canon, global navigation or ads.
   The Lantern's voices are atmosphere, never canon. They speak about
   stories and the keeping of them, and they name no person, place,
   institution or event of the fiction beyond the town's own name.
   The reader's clock is the reader's: nothing here dates the fiction.
   ES5 syntax only, so Fandom's script review accepts it unchanged.
   Every motion feature respects prefers-reduced-motion and Still.

   INSTALL: MediaWiki:Common.js on the Ever After Universe wiki.
   Fandom must enable site JavaScript and review each revision.
   ===================================================================== */
/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.EverAfterArchiveLoaded) {
        return;
    }
    window.EverAfterArchiveLoaded = true;

    /* Switch any enhancement off here without removing its code. */
    var EA = {
        writeButton: true,
        backToTop: true,
        readingThread: true,
        sectionLinks: true,
        veils: true,
        collapsiblePanels: true,
        searchableTables: true,
        codeCopyButtons: true,
        stillToggle: true,
        scrollReveal: true,
        floatGuard: true,
        imageArrival: true,
        lamplight: true,
        tilt: true,
        counters: true,
        ink: true,
        townClock: true,
        midnight: true,
        parallax: true,
        atmosphere: true,
        lantern: true,
        wings: true,
        wingSign: true,
        glow: true,
        idle: true,
        pageTurn: true,
        headingTags: true,
        theEnd: true,
        sayAName: true,
        phoneThreads: true,
        crossouts: true,
        mirrors: true,
        missingPosters: true,
        characterOfTheWeek: true,
        wordmarkCheck: true,
        backToTopAfter: 520,
        atmosphereMinWidth: 900,
        idleAfter: 55000,
        murmurMin: 80000,
        murmurMax: 150000,
        murmurPerPage: 3,
        stillKey: 'ea-archive-still',
        lanternKey: 'ea-archive-lantern',
        hushKey: 'ea-archive-hush',
        visitKey: 'ea-archive-visit',
        midnightKey: 'ea-archive-midnight',
        tornKey: 'ea-archive-torn',
        editorKey: 'ea-archive-editor',
        wordmarkFile: 'Ever After Universe Wordmark.png',
        bannerFile: 'Ever After Universe Main Page Banner.jpg'
    };

    var html = document.documentElement;
    html.classList.add('ea-js');

    /* Storage that never throws, even in private browsing. */
    function readStore(key) {
        try { return window.localStorage.getItem(key); } catch (ignore) { return null; }
    }
    function writeStore(key, value) {
        try { window.localStorage.setItem(key, value); } catch (ignore) { /* private mode */ }
    }
    function readSession(key) {
        try { return window.sessionStorage.getItem(key); } catch (ignore) { return null; }
    }
    function writeSession(key, value) {
        try { window.sessionStorage.setItem(key, value); } catch (ignore) { /* private mode */ }
    }

    /* Still is applied before anything else so nothing flickers into motion. */
    if (readStore(EA.stillKey) === '1') { html.classList.add('ea-still'); }

    mw.loader.using(['mediawiki.util']).then(function () {
        $(function () {
            var isArticleView = mw.config.get('wgAction') === 'view' &&
                Number(mw.config.get('wgNamespaceNumber')) >= 0;
            var reducedMotionQuery = window.matchMedia ?
                window.matchMedia('(prefers-reduced-motion: reduce)') : null;
            var finePointer = window.matchMedia ?
                window.matchMedia('(hover: hover) and (pointer: fine)').matches : false;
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
            var wing = 'archive';
            var homeVoice = 'narrator';
            var lanternApi = null;
            var pointer = { x: -9999, y: -9999, active: false };
            var STAR = '✦';

            if (mw.config.get('wgIsMainPage')) { html.classList.add('ea-mainpage'); }
            html.setAttribute('data-ea-ns', String(mw.config.get('wgNamespaceNumber')));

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
                return !reduced && !html.classList.contains('ea-still');
            }

            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'Ever After', autoHide: true });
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

            function pressable(node, label) {
                if (!node.matches('button')) {
                    node.setAttribute('role', 'button');
                    if (!node.hasAttribute('tabindex')) { node.tabIndex = 0; }
                }
                if (label) { node.setAttribute('aria-label', label); }
            }

            function onActivate(node, fn) {
                node.addEventListener('click', function (event) {
                    if (event.target !== node && event.target.closest && event.target.closest('a')) { return; }
                    fn(event);
                });
                node.addEventListener('keydown', function (event) {
                    if (event.key !== 'Enter' && event.key !== ' ') { return; }
                    if (event.target !== node) { return; }
                    event.preventDefault();
                    fn(event);
                });
            }

            /* 01. The binder's tools: New Page, Navigation and Upload, set
               apart at the far right of the community header, with a
               compact copy in the sticky header. New Page opens a small
               dialog that asks for the page's name and goes straight to the
               editor; nothing passes through the Main Page. Navigation
               appears only for those who may edit the interface. */
            var NAV_EDITORS = ['sysop', 'bureaucrat', 'staff', 'helper', 'wiki-specialist', 'wiki-representative', 'soap'];
            function canEditInterface() {
                var groups = mw.config.get('wgUserGroups') || [];
                return NAV_EDITORS.some(function (group) { return groups.indexOf(group) !== -1; });
            }
            function binderTool(kind, label, title, href, glyph) {
                var node = element(href ? 'a' : 'button', 'ea-binder__tool ea-binder__tool--' + kind);
                if (href) {
                    node.href = href;
                } else {
                    node.type = 'button';
                }
                node.title = title;
                node.setAttribute('aria-label', title);
                var icon = element('span', 'ea-binder__glyph', glyph);
                icon.setAttribute('aria-hidden', 'true');
                node.appendChild(icon);
                node.appendChild(element('span', 'ea-binder__label', label));
                return node;
            }
            function buildBinder(compact) {
                var group = element('div', 'ea-binder' + (compact ? ' ea-binder--compact' : ''));
                group.setAttribute('role', 'group');
                group.setAttribute('aria-label', 'Editing tools');
                var create = binderTool('create', 'New Page', 'Begin a new page', null, STAR);
                create.setAttribute('aria-haspopup', 'dialog');
                create.addEventListener('click', function () { openCreateDialog(create); });
                group.appendChild(create);
                if (canEditInterface()) {
                    group.appendChild(binderTool('navigation', 'Navigation', 'Edit the top navigation',
                        mw.util.getUrl('MediaWiki:Wiki-navigation', { action: 'edit' }), '☰'));
                }
                group.appendChild(binderTool('upload', 'Upload', 'Upload an image or file',
                    mw.util.getUrl('Special:Upload'), '⇧'));
                return group;
            }
            function addWriteButton() {
                if (!EA.writeButton || !mw.config.get('wgUserName')) { return; }
                var top = document.querySelector('.fandom-community-header__top-container');
                if (top && !top.querySelector('.ea-binder')) {
                    top.appendChild(buildBinder(false));
                }
                var sticky = document.querySelector('.fandom-sticky-header .wiki-tools');
                if (sticky && !sticky.querySelector('.ea-binder')) {
                    sticky.appendChild(buildBinder(true));
                }
                if (!top && !sticky) {
                    var actions = document.querySelector('.page-header__actions');
                    if (actions && !actions.querySelector('.ea-binder')) {
                        actions.appendChild(buildBinder(true));
                    }
                }
            }

            /* The New Page dialog. The name is checked with mw.Title; then
               the wiki's own API says whether the page already exists. A new
               page opens in the chosen editor at once. An existing one is
               offered to open or edit instead, so nobody overwrites a page
               by accident. If the check cannot run, the editor opens anyway
               and MediaWiki's own warnings take over. */
            var createDialog = null;
            function openCreateDialog(trigger) {
                if (createDialog) { createDialog.open(trigger); return; }
                var layer = element('div', 'ea-create');
                layer.hidden = true;
                var panel = element('div', 'ea-create__panel');
                panel.setAttribute('role', 'dialog');
                panel.setAttribute('aria-modal', 'true');
                panel.setAttribute('aria-labelledby', 'ea-create-title');
                var form = element('form', 'ea-create__form');
                form.setAttribute('novalidate', 'novalidate');
                var kicker = element('div', 'ea-create__kicker', 'A blank page');
                var heading = element('h2', 'ea-create__title', 'Begin a New Page');
                heading.id = 'ea-create-title';
                var label = element('label', 'ea-create__label', 'Page name');
                label.setAttribute('for', 'ea-create-name');
                var input = element('input', 'ea-create__input');
                input.type = 'text';
                input.id = 'ea-create-name';
                input.setAttribute('autocomplete', 'off');
                input.setAttribute('spellcheck', 'false');
                input.setAttribute('aria-describedby', 'ea-create-help ea-create-message');
                var help = element('div', 'ea-create__help', 'Title it as the article will be titled: a person by their full name, a place by its proper name.');
                help.id = 'ea-create-help';
                var editorRow = element('div', 'ea-create__editors');
                editorRow.setAttribute('role', 'radiogroup');
                editorRow.setAttribute('aria-label', 'Editor');
                var stored = readStore(EA.editorKey) === 'visual' ? 'visual' : 'source';
                function editorChoice(value, text) {
                    var wrap = element('label', 'ea-create__editor');
                    var radio = element('input');
                    radio.type = 'radio';
                    radio.name = 'ea-create-editor';
                    radio.value = value;
                    radio.checked = stored === value;
                    wrap.appendChild(radio);
                    wrap.appendChild(element('span', '', text));
                    editorRow.appendChild(wrap);
                    return radio;
                }
                var sourceRadio = editorChoice('source', 'Source editor');
                editorChoice('visual', 'Visual editor');
                var message = element('div', 'ea-create__message');
                message.id = 'ea-create-message';
                message.setAttribute('aria-live', 'polite');
                var actions = element('div', 'ea-create__actions');
                var submit = element('button', 'ea-create__submit', 'Begin writing');
                submit.type = 'submit';
                var cancel = element('button', 'ea-create__cancel', 'Cancel');
                cancel.type = 'button';
                actions.appendChild(submit);
                actions.appendChild(cancel);
                form.appendChild(kicker);
                form.appendChild(heading);
                form.appendChild(label);
                form.appendChild(input);
                form.appendChild(help);
                form.appendChild(editorRow);
                form.appendChild(message);
                form.appendChild(actions);
                panel.appendChild(form);
                layer.appendChild(panel);
                document.body.appendChild(layer);

                var opener = null;
                var busy = false;
                function say(text, links) {
                    message.textContent = '';
                    if (text) { message.appendChild(document.createTextNode(text)); }
                    (links || []).forEach(function (item) {
                        message.appendChild(document.createTextNode(' '));
                        var a = element('a', '', item[0]);
                        a.href = item[1];
                        message.appendChild(a);
                    });
                    message.classList.toggle('is-shown', !!text);
                }
                function editor() {
                    return sourceRadio.checked ? 'source' : 'visual';
                }
                function editUrl(title) {
                    return editor() === 'visual' ?
                        mw.util.getUrl(title, { veaction: 'edit' }) :
                        mw.util.getUrl(title, { action: 'edit' });
                }
                function open(trigger) {
                    opener = trigger || null;
                    busy = false;
                    submit.disabled = false;
                    say('');
                    layer.hidden = false;
                    html.classList.add('ea-create-open');
                    window.setTimeout(function () { input.focus(); input.select(); }, 30);
                }
                function close() {
                    layer.hidden = true;
                    html.classList.remove('ea-create-open');
                    if (opener && opener.focus) { opener.focus(); }
                }
                function go(url) {
                    writeStore(EA.editorKey, editor());
                    window.location.href = url;
                }
                form.addEventListener('submit', function (event) {
                    event.preventDefault();
                    if (busy) { return; }
                    var raw = input.value.replace(/\s+/g, ' ').trim();
                    if (!raw) { say('Give the page a name first.'); input.focus(); return; }
                    busy = true;
                    submit.disabled = true;
                    say('Checking the shelves…');
                    mw.loader.using(['mediawiki.Title', 'mediawiki.api']).then(function () {
                        var title = mw.Title.newFromText(raw);
                        if (!title) {
                            busy = false;
                            submit.disabled = false;
                            say('That name cannot be used as a page title. Remove characters such as # < > [ ] | { } and try again.');
                            input.focus();
                            return;
                        }
                        var name = title.getPrefixedText();
                        new mw.Api().get({ action: 'query', titles: name, formatversion: 2 }).then(function (data) {
                            var page = data && data.query && data.query.pages && data.query.pages[0];
                            if (page && !page.missing && !page.invalid) {
                                busy = false;
                                submit.disabled = false;
                                say('A page called “' + name + '” already exists.', [
                                    ['Open it', mw.util.getUrl(name)],
                                    ['Edit it', editUrl(name)]
                                ]);
                                return;
                            }
                            go(editUrl(name));
                        }, function () {
                            go(editUrl(name));
                        });
                    }, function () {
                        go(editUrl(raw));
                    });
                });
                cancel.addEventListener('click', close);
                layer.addEventListener('click', function (event) {
                    if (event.target === layer) { close(); }
                });
                layer.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
                    if (event.key !== 'Tab') { return; }
                    var stops = Array.prototype.filter.call(
                        panel.querySelectorAll('input, button, a[href]'),
                        function (node) { return !node.disabled && node.offsetParent !== null; }
                    );
                    if (!stops.length) { return; }
                    var first = stops[0];
                    var last = stops[stops.length - 1];
                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && document.activeElement === last) {
                        event.preventDefault();
                        first.focus();
                    }
                });
                createDialog = { open: open, close: close };
                open(trigger);
            }

            /* 02. Back to top: a ribbon bookmark. */
            function addBackToTop() {
                if (!EA.backToTop || topButton) { return; }
                topButton = element('button', 'ea-back-to-top');
                topButton.type = 'button';
                topButton.id = 'ea-back-to-top';
                topButton.title = 'Back to the top of the page';
                topButton.setAttribute('aria-label', 'Back to the top of the page');
                var mark = element('span', 'ea-back-to-top__mark', STAR);
                mark.setAttribute('aria-hidden', 'true');
                topButton.appendChild(mark);
                topButton.appendChild(element('span', 'ea-back-to-top__label', 'Top'));
                topButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                });
                document.body.appendChild(topButton);
            }

            /* 03. The reading thread along the foot of the window. */
            function addReadingThread() {
                if (!EA.readingThread || !isArticleView || progressBar || !root) { return; }
                progressBar = element('div', 'ea-reading-progress');
                progressBar.setAttribute('aria-hidden', 'true');
                progressBar.appendChild(element('div', 'ea-reading-progress__fill'));
                document.body.appendChild(progressBar);
            }

            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom rebuilds its sticky header after scrolling. */
                if (EA.writeButton && y > 100 && Date.now() - lastHeaderCheck > 1200) {
                    lastHeaderCheck = Date.now();
                    addWriteButton();
                }
                if (topButton) {
                    topButton.classList.toggle('is-visible', y > EA.backToTopAfter);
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

            /* Clipboard: the modern API, with a legacy fallback. */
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
                    if (!ok) { notice('The copy did not take. Select the text and copy it by hand.'); return; }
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

            /* 04. Copy a link to any heading, without touching [edit]. */
            function addSectionLinks(scope) {
                if (!EA.sectionLinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.querySelector('.ea-section-link')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var button = element('button', 'ea-section-link', STAR);
                    button.type = 'button';
                    button.title = 'Copy a link to this section';
                    button.setAttribute('aria-label', 'Copy a link to the section ' +
                        (headline || heading).textContent.trim());
                    button.addEventListener('click', function () {
                        var url = window.location.href.split('#')[0] + '#' + encodeURIComponent(id);
                        copyText(url, button);
                    });
                    heading.appendChild(button);
                });
            }

            /* 05. Veils: click, Enter or Space lifts the veil; again lets it fall. */
            function addVeils(scope) {
                if (!EA.veils) { return; }
                each(scope.querySelectorAll('.ea-veil'), function (veil) {
                    if (veil.getAttribute('data-ea-veil-ready')) { return; }
                    if (veil.querySelector('button,a,input,select,textarea')) { return; }
                    veil.setAttribute('data-ea-veil-ready', '1');
                    pressable(veil, 'Reveal or hide the hidden text');
                    veil.setAttribute('aria-pressed', veil.classList.contains('ea-veil--lifted') ? 'true' : 'false');
                    onActivate(veil, function () {
                        var open = veil.classList.toggle('ea-veil--lifted');
                        veil.setAttribute('aria-pressed', open ? 'true' : 'false');
                    });
                });
            }

            /* 06. Accordions, navboxes and veiled panels. Respects MediaWiki's
               native mw-collapsible when it is present. */
            function addCollapsiblePanels(scope) {
                if (!EA.collapsiblePanels) { return; }
                var configs = [
                    ['.ea-accordion', '.ea-accordion__head', '.ea-accordion__content'],
                    ['.ea-veil-panel', '.ea-veil-panel__head', '.ea-veil-panel__content'],
                    ['.ea-navbox', '.ea-navbox__head', '.ea-navbox__content,.ea-navbox__row,.ea-navbox__above,.ea-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-ea-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var children = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!children.length) { return; }
                        panel.setAttribute('data-ea-toggle-ready', '1');
                        pressable(head);
                        head.setAttribute('aria-expanded', panel.classList.contains('mw-collapsed') ? 'false' : 'true');
                        var usesNative = panel.classList.contains('mw-collapsible');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('ea-js-collapsed');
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
                            panel.classList.toggle('ea-js-collapsed', collapsed);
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

            /* 07. Opt in table search: add data-ea-filterable to any table. */
            function addSearchableTables(scope) {
                if (!EA.searchableTables) { return; }
                each(scope.querySelectorAll('table[data-ea-filterable], table.ea-filterable'), function (table) {
                    if (table.getAttribute('data-ea-filter-ready')) { return; }
                    var rows = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (row) {
                        return !!row.querySelector('td');
                    });
                    if (!rows.length) { return; }
                    table.setAttribute('data-ea-filter-ready', '1');
                    var bar = element('div', 'ea-table-filter');
                    var id = 'ea-table-search-' + Math.random().toString(36).slice(2, 9);
                    var label = element('label', 'ea-table-filter__label', 'Search this table');
                    label.htmlFor = id;
                    var input = element('input', 'ea-table-filter__input');
                    input.id = id;
                    input.type = 'search';
                    input.placeholder = 'A name, a family, a place';
                    input.autocomplete = 'off';
                    var counter = element('span', 'ea-table-filter__count', rows.length + ' entries');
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
                        counter.textContent = shown + ' of ' + rows.length + ' entries';
                        scheduleFloatGuard();
                    });
                });
            }

            /* 08. Copy buttons on preformatted examples. */
            function addCodeCopyButtons(scope) {
                if (!EA.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-ea-code-ready') || pre.closest('.mw-highlight')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-ea-code-ready', '1');
                    var wrapper = element('div', 'ea-code-wrap');
                    pre.parentNode.insertBefore(wrapper, pre);
                    wrapper.appendChild(pre);
                    var copy = element('button', 'ea-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () { copyText(pre.textContent, copy); });
                    wrapper.appendChild(copy);
                });
            }

            /* 09. A standalone Still control, shown only when the Lantern is
               switched off, since the Lantern carries its own. */
            function addStillToggle() {
                if (!EA.stillToggle || EA.lantern || document.getElementById('ea-quiet-toggle')) { return; }
                if (mw.config.get('wgAction') !== 'view') { return; }
                var button = element('button', 'ea-quiet-toggle');
                button.type = 'button';
                button.id = 'ea-quiet-toggle';
                var mark = element('span', 'ea-quiet-toggle__mark', STAR);
                mark.setAttribute('aria-hidden', 'true');
                var label = element('span', 'ea-quiet-toggle__label');
                button.appendChild(mark);
                button.appendChild(label);
                function render() {
                    var still = html.classList.contains('ea-still');
                    label.textContent = still ? 'Wake the pages' : 'Still the pages';
                    button.title = still ? 'Turn the animations back on' : 'Turn the animations off';
                    button.setAttribute('aria-pressed', still ? 'true' : 'false');
                }
                button.addEventListener('click', function () {
                    setStillness(!html.classList.contains('ea-still'));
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
                            var list = entry.target.eaSeenCallbacks || [];
                            entry.target.eaSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.eaSeenCallbacks = node.eaSeenCallbacks || [];
                node.eaSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* 10. Scroll reveal. Nothing is hidden unless the observer exists
               and motion is allowed, so content can never be stranded unseen. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.ea-card', '.ea-roster__item', '.ea-feature', '.ea-timeline__entry',
                '.ea-figure', '.thumb', 'figure', '.ea-pullquote', '.ea-quote',
                'blockquote', '.ea-callout', '.ea-panel', '.ea-night', '.ea-fog',
                '.ea-directory-tile', '.ea-stats', '.ea-conversation', 'table.wikitable',
                '.ea-storybook', '.ea-record', '.ea-clipping', '.ea-missing', '.ea-letter',
                '.ea-mirror', '.ea-strip', '.ea-elegy', '.ea-emblem', '.ea-account',
                '.ea-tree', '.ea-bond', '.ea-chapter', '.ea-briar', '.ea-notice',
                '.ea-texts', '.ea-accordion', '[data-ea-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.ea-card-grid,.ea-roster,.ea-directory-grid,.ea-figure-row,.ea-chapters,.ea-timeline,[data-ea-stagger]';

            function addScrollReveal(scope) {
                if (!EA.scrollReveal || !isArticleView || !motionAllowed()) { return; }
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
                    if (node.classList.contains('ea-reveal') || node.hasAttribute('data-ea-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .ea-navbox, .ea-no-motion, .ea-main')) { return; }
                    if (node.parentElement && node.parentElement.closest('.ea-reveal')) { return; }
                    if (node.matches('.tright, .ea-figure--right, figure.mw-halign-right, .ea-emblem--right, .ea-texts--right')) {
                        node.classList.add('ea-reveal--right');
                    } else if (node.matches('.tleft, .ea-figure--left, figure.mw-halign-left, .ea-emblem--left')) {
                        node.classList.add('ea-reveal--left');
                    } else if (node.matches('.ea-figure, .thumb, figure, .ea-night, .ea-emblem, .ea-mirror, .ea-strip, .ea-elegy')) {
                        node.classList.add('ea-reveal--bloom');
                    } else if (node.matches('.ea-storybook, .ea-record, .ea-clipping, .ea-letter, .ea-missing')) {
                        node.classList.add('ea-reveal--turn');
                    }
                    var wanted = node.getAttribute('data-ea-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'bloom' || wanted === 'turn') {
                        node.classList.add('ea-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var index = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--ea-reveal-delay', ((index % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('ea-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('ea-reveal-ready');
            }

            /* 11. Float guard. An infobox may run the length of an article,
               but an illustration belongs to its own section. When an image
               from one section would hang down into the next, the next
               heading clears it. */
            var FLOAT_SELECTOR = '.tright,.tleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.ea-figure--right,.ea-figure--left,.ea-emblem--right,.ea-emblem--left,' +
                '.ea-texts--right,.ea-strip--right,.floatright,.floatleft';

            function floatSide(node) {
                if (node.matches('.tleft, figure.mw-halign-left, .ea-figure--left, .ea-emblem--left, .floatleft')) { return 'left'; }
                return 'right';
            }

            function runFloatGuard() {
                guardTimer = null;
                if (!EA.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var headings = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .ea-navbox, .ea-card, .ea-feature, .ea-main');
                });
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    box.classList.remove('ea-clear-right', 'ea-clear-left');
                });
                if (!floats.length) { return; }
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (fig) {
                        /* Only images that come before this heading in the page. */
                        if (!(fig.compareDocumentPosition(box) & 4)) { return; }
                        if (fig.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(fig) === 'left' ? 'ea-clear-left' : 'ea-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }

            function scheduleFloatGuard() {
                if (!EA.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* 12. Image arrival: images still loading fade in when ready. */
            function addImageArrival(scope) {
                if (!EA.imageArrival || !isArticleView) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-ea-img-ready')) { return; }
                    img.setAttribute('data-ea-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('ea-img-pending');
                    var done = false;
                    function arrive() {
                        if (done) { return; }
                        done = true;
                        img.classList.remove('ea-img-pending');
                        img.classList.add('ea-img-arrived');
                        img.removeEventListener('load', arrive);
                        img.removeEventListener('error', arrive);
                    }
                    img.addEventListener('load', arrive);
                    img.addEventListener('error', arrive);
                    /* Never leave an image invisible if the load event is missed. */
                    window.setTimeout(arrive, 4000);
                });
            }

            /* 13. Lamplight and tilt. */
            var LAMP_SELECTOR = '.ea-card,.ea-roster__item,.ea-directory-tile,.ea-feature,.ea-chapter,.ea-lamp,.ea-tilt-on';
            /* Tilt is opt in (class ea-tilt-on): a bound book does not wobble. */
            var TILT_SELECTOR = '.ea-tilt-on';

            function resetTilts() {
                each(document.querySelectorAll('.ea-tilt'), function (node) {
                    node.style.removeProperty('--ea-rx');
                    node.style.removeProperty('--ea-ry');
                    node.classList.remove('is-tilting');
                });
            }

            function addLamplight(scope) {
                if (!finePointer || (!EA.lamplight && !EA.tilt)) { return; }
                each(scope.querySelectorAll(LAMP_SELECTOR), function (node) {
                    if (node.getAttribute('data-ea-lamp-ready')) { return; }
                    node.setAttribute('data-ea-lamp-ready', '1');
                    var canTilt = EA.tilt && node.matches(TILT_SELECTOR) && !node.closest('.ea-no-motion');
                    if (canTilt) { node.classList.add('ea-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (EA.lamplight) {
                            node.style.setProperty('--ea-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--ea-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            var ry = ((x / rect.width) - 0.5) * 7;
                            var rx = (0.5 - (y / rect.height)) * 5;
                            node.style.setProperty('--ea-rx', rx.toFixed(2) + 'deg');
                            node.style.setProperty('--ea-ry', ry.toFixed(2) + 'deg');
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
                        node.style.removeProperty('--ea-rx');
                        node.style.removeProperty('--ea-ry');
                    });
                });
            }

            /* 14. Counters: <span data-ea-count="1000">1,000</span> */
            function addCounters(scope) {
                if (!EA.counters) { return; }
                each(scope.querySelectorAll('[data-ea-count]'), function (node) {
                    if (node.getAttribute('data-ea-count-ready')) { return; }
                    node.setAttribute('data-ea-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-ea-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-ea-decimals') || '0', 10) || 0;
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
                        var duration = 1600;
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

            /* 15. Ink: a line writes itself, once, the first time it is seen.
               A hidden copy carries the whole line for screen readers. */
            function addInk(scope) {
                if (!EA.ink) { return; }
                each(scope.querySelectorAll('.ea-ink'), function (node) {
                    if (node.getAttribute('data-ea-ink-ready')) { return; }
                    node.setAttribute('data-ea-ink-ready', '1');
                    if (node.children.length) { return; }
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', '');
                        visible.setAttribute('aria-hidden', 'true');
                        var nib = element('span', 'ea-ink__nib');
                        nib.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'ea-sr-only', original);
                        node.style.minWidth = node.offsetWidth + 'px';
                        node.textContent = '';
                        node.appendChild(visible);
                        node.appendChild(nib);
                        node.appendChild(spoken);
                        node.classList.add('is-writing');
                        var index = 0;
                        var step = Math.max(18, Math.min(55, 1400 / original.length));
                        var timer = window.setInterval(function () {
                            index++;
                            visible.textContent = original.slice(0, index);
                            if (index >= original.length) {
                                window.clearInterval(timer);
                                window.setTimeout(function () {
                                    node.textContent = original;
                                    node.style.minWidth = '';
                                    node.classList.remove('is-writing');
                                }, 500);
                            }
                        }, step);
                    });
                });
            }

            /* 16. The clock, on the reader's own time. It keeps the hour for
               the reader only; the fiction keeps its own calendar. */
            var HOURS = [
                { from: 0, to: 3, phase: 'witching', period: 'The small hours', note: 'when the old stories leave their doors unlatched' },
                { from: 3, to: 5, phase: 'night', period: 'Before dawn', note: 'the quietest page in any book' },
                { from: 5, to: 7, phase: 'dawn', period: 'First light', note: 'the hour the ink dries' },
                { from: 7, to: 9, phase: 'day', period: 'Morning', note: 'the part of every story that everyone agrees on' },
                { from: 9, to: 12, phase: 'day', period: 'Late morning', note: 'when a plot begins to thicken' },
                { from: 12, to: 14, phase: 'day', period: 'Midday', note: 'no shadows, and nothing hiding in them' },
                { from: 14, to: 17, phase: 'day', period: 'Afternoon', note: 'the long middle chapter' },
                { from: 17, to: 20, phase: 'dusk', period: 'Dusk', note: 'lamps lit, and the gilt beginning to show' },
                { from: 20, to: 24, phase: 'night', period: 'Evening', note: 'the hour for telling the other version' }
            ];
            function currentHour() {
                var hour = new Date().getHours();
                for (var i = 0; i < HOURS.length; i++) {
                    if (hour >= HOURS[i].from && hour < HOURS[i].to) { return HOURS[i]; }
                }
                return HOURS[0];
            }
            function updateTownClock(scope) {
                if (!EA.townClock) { return; }
                var now = currentHour();
                var date = new Date();
                var minutes = date.getMinutes();
                var hourDeg = ((date.getHours() % 12) + minutes / 60) * 30;
                var minuteDeg = minutes * 6;
                each((scope || document).querySelectorAll('.ea-clock'), function (node) {
                    node.setAttribute('data-ea-phase', now.phase);
                    node.style.setProperty('--ea-hour-deg', hourDeg.toFixed(1) + 'deg');
                    node.style.setProperty('--ea-minute-deg', minuteDeg.toFixed(1) + 'deg');
                    var label = node.querySelector('.ea-clock__label');
                    if (label && (!label.textContent.trim() || label.getAttribute('data-ea-auto') === '1')) {
                        label.setAttribute('data-ea-auto', '1');
                        label.textContent = '';
                        label.appendChild(element('b', '', now.period));
                        label.appendChild(document.createTextNode(', ' + now.note));
                    }
                    node.setAttribute('role', 'img');
                    node.setAttribute('aria-label', 'Your hour: ' + now.period + ', ' + now.note);
                });
                html.setAttribute('data-ea-phase', now.phase);
            }

            /* The twelve strokes: once a day, in the first minute after
               midnight on the reader's own clock. */
            var twelveLayer = null;
            function checkMidnight() {
                if (!EA.midnight) { return; }
                var date = new Date();
                if (date.getHours() !== 0 || date.getMinutes() > 0) { return; }
                var stamp = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
                if (readStore(EA.midnightKey) === stamp) { return; }
                writeStore(EA.midnightKey, stamp);
                if (lanternApi) { lanternApi.say(lanternApi.voice(), 'midnight'); }
                each(document.querySelectorAll('.ea-clock'), function (node) {
                    node.classList.remove('is-tolling');
                    void node.offsetWidth;
                    node.classList.add('is-tolling');
                    window.setTimeout(function () { node.classList.remove('is-tolling'); }, 6200);
                });
                if (!motionAllowed()) { return; }
                if (!twelveLayer) {
                    twelveLayer = element('div', 'ea-twelve');
                    twelveLayer.setAttribute('aria-hidden', 'true');
                    document.body.appendChild(twelveLayer);
                }
                html.classList.add('ea-midnight');
                window.setTimeout(function () { html.classList.remove('ea-midnight'); }, 6400);
            }

            /* 19. Threads and wings. A page wears the thread named by a marker
               on the page, by its infobox theme, or by a division category;
               otherwise it stays on gilt. Its wing comes from a marker, its
               namespace or its categories. */
            var THREADS = ['youth', 'relationships', 'supernatural', 'underworld', 'gilt', 'burgundy', 'plum', 'midnight'];
            var DIVISIONS = ['youth', 'relationships', 'supernatural', 'underworld'];
            var WING_LABEL = {
                stories: 'Stories', characters: 'Characters', walterville: 'Walterville',
                chronicle: 'Chronicle', archive: 'The Archive'
            };
            var WING_RULES = [
                [/(^|\|)characters?(\||$)|famil|character galler|portraits?/, 'characters'],
                [/publication|webtoon|series|season|story arc|chapter|crossover|antholog|short stor/, 'stories'],
                [/location|institution|organi[sz]ation|walterville|neighbo|landmark|building|school/, 'walterville'],
                [/history|event|chronolog|timeline|supernatural phenomen|artifact|development|concept|canon|glossary/, 'chronicle']
            ];
            function inferThread() {
                var marked = document.querySelector('.page-content [data-ea-thread]');
                if (marked) {
                    var named = (marked.getAttribute('data-ea-thread') || '').toLowerCase();
                    if (THREADS.indexOf(named) !== -1) { return named; }
                }
                var box = document.querySelector('.page-content .portable-infobox[class*="pi-theme-"]');
                if (box) {
                    var match = /pi-theme-(\w+)/.exec(box.className);
                    if (match && THREADS.indexOf(match[1]) !== -1) { return match[1]; }
                }
                /* A publication filed under exactly one division wears it.
                   Two or more divisions, or none, keep the house gilt. */
                var cats = (mw.config.get('wgCategories') || []).join('|').toLowerCase();
                var found = DIVISIONS.filter(function (name) {
                    return cats.indexOf(name + ' publications') !== -1;
                });
                return found.length === 1 ? found[0] : null;
            }
            function inferWing() {
                var marked = document.querySelector('.page-content [data-ea-wing]');
                if (marked) {
                    var named = (marked.getAttribute('data-ea-wing') || '').toLowerCase();
                    if (WING_LABEL[named]) { return named; }
                }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns !== 0 && ns !== 14) { return 'archive'; }
                var text = ((mw.config.get('wgCategories') || []).join('|') + '|' +
                    (ns === 14 ? mw.config.get('wgTitle') : '')).toLowerCase();
                for (var i = 0; i < WING_RULES.length; i++) {
                    if (WING_RULES[i][0].test(text)) { return WING_RULES[i][1]; }
                }
                return 'archive';
            }
            function setThreadAndWing() {
                var thread = inferThread();
                if (thread) {
                    html.setAttribute('data-ea-thread', thread);
                } else {
                    html.removeAttribute('data-ea-thread');
                }
                wing = inferWing();
                html.setAttribute('data-ea-wing', wing);
            }

            /* The Lantern's home voice for this page. */
            var VOICE_ORDER = ['narrator', 'biographer', 'cartographer', 'archivist', 'bookbinder'];
            function inferVoice() {
                var marked = document.querySelector('.page-content [data-ea-voice]');
                if (marked) {
                    var named = (marked.getAttribute('data-ea-voice') || '').toLowerCase();
                    if (VOICE_ORDER.indexOf(named) !== -1) { return named; }
                }
                if (mw.config.get('wgIsMainPage')) { return 'narrator'; }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns === -1 || ns === 4 || ns === 8 || ns === 10 || ns === 828) { return 'archivist'; }
                if (ns === 6 || ns === 2 || (ns > 0 && ns % 2 === 1)) { return 'bookbinder'; }
                if (wing === 'characters') { return 'biographer'; }
                if (wing === 'walterville') { return 'cartographer'; }
                if (wing === 'chronicle') { return 'archivist'; }
                return 'narrator';
            }

            /* 20. The wings. Each navigation tab learns its color and motto. */
            var NAV_RULES = [
                [/\bstor(y|ies)\b|\bpublications?\b|\bseries\b|\bwebtoons?\b/i, 'stories', 'Four shelves, one long story'],
                [/\bcharacters?\b|\bpeople\b|\bfamil(y|ies)\b/i, 'characters', 'Everyone was someone\u2019s story first'],
                [/\bwalterville\b|\btown\b|\bplaces?\b|\blocations?\b/i, 'walterville', 'Every street remembers'],
                [/\bchronicle\b|\bhistory\b|\blore\b|\btimeline\b/i, 'chronicle', 'Set down in ink, in order'],
                [/\bexplore\b|\bcommunity\b/i, 'explore', 'Turn to any page']
            ];
            function tagWings() {
                if (!EA.wings) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > .wds-tabs__tab, .community-navigation .wds-tabs > .wds-tabs__tab'), function (tab) {
                    if (tab.getAttribute('data-ea-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').trim();
                    for (var i = 0; i < NAV_RULES.length; i++) {
                        if (NAV_RULES[i][0].test(text)) {
                            tab.setAttribute('data-ea-wing', NAV_RULES[i][1]);
                            tab.setAttribute('data-ea-motto', NAV_RULES[i][2]);
                            return;
                        }
                    }
                });
            }

            /* 21. The wing sign beside the wordmark. */
            function addWingSign() {
                if (!EA.wingSign || document.querySelector('.ea-wingsign')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var sign = element('span', 'ea-wingsign');
                sign.setAttribute('data-ea-wing', wing);
                sign.setAttribute('role', 'img');
                sign.setAttribute('aria-label', 'This page is shelved in ' + WING_LABEL[wing]);
                sign.title = 'Shelved in ' + WING_LABEL[wing];
                var star = element('span', 'ea-wingsign__star', STAR);
                star.setAttribute('aria-hidden', 'true');
                sign.appendChild(star);
                sign.appendChild(element('span', 'ea-wingsign__name', WING_LABEL[wing]));
                host.appendChild(sign);
            }

            /* 34. Wordmark and banner fallbacks. If the wordmark file has not
               been uploaded, the community name shows as gilt lettering
               instead. On the Main Page, if the banner is missing, the
               frontispiece plate shows the house star instead. */
            function probeImage(file, missingClass) {
                var probe = new window.Image();
                probe.onerror = function () { html.classList.add(missingClass); };
                probe.src = mw.util.getUrl('Special:FilePath/' + file);
            }
            function checkWordmark() {
                if (!EA.wordmarkCheck) { return; }
                probeImage(EA.wordmarkFile, 'ea-no-wordmark');
                if (document.querySelector('.ea-mp-plate__frame')) {
                    probeImage(EA.bannerFile, 'ea-no-banner');
                }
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
                var last = parseInt(readStore(EA.visitKey) || '0', 10);
                var now = Date.now();
                if (last && !isNaN(last)) {
                    visitInfo.first = false;
                    visitInfo.days = Math.floor((now - last) / 86400000);
                }
                writeStore(EA.visitKey, String(now));
            }

            function fillLine(text) {
                var hour = new Date().getHours();
                var daypart = hour < 12 ? 'morning' : (hour < 18 ? 'afternoon' : 'evening');
                var counter = document.querySelector('.page-counter__value');
                var values = {
                    words: readingStats.words.toLocaleString(),
                    minutes: String(readingStats.minutes),
                    days: String(visitInfo.days || 0),
                    hour: currentHour().period.toLowerCase(),
                    daypart: daypart,
                    pages: counter ? counter.textContent.trim() : 'a great many'
                };
                return text.replace(/\{(\w+)\}/g, function (all, name) {
                    return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : all;
                });
            }

            /* 22. The Lantern. Five voices, each in its own manner.
               {tokens} are filled live. These lines are atmosphere. They
               speak about stories, lives, maps, records and books, and
               they assert nothing about the fiction beyond the town's
               own name. */
            var VOICES = {
                narrator: {
                    name: 'The Narrator', tab: 'Narrator', tag: 'Once upon a time, and after',
                    greet: [
                        'Once upon a time, someone opened this page. That is how all of them begin. It is never how they end.',
                        'Good {daypart}. Sit anywhere. The story started without you, which is the way of stories.',
                        'This one runs about {minutes} minutes. Long enough to lose something. Too short to notice what.'
                    ],
                    idle: ['You stopped reading. I will wait. Waiting is most of a narrator’s work, and the part we are best at.'],
                    back: ['{days} days, and you came back. Readers always promise to. You are one of the pleasant few who did.'],
                    end: ['And they lived. That is all the page will promise. The rest has not been written yet.'],
                    fast: ['Slower. In stories like these, the important thing is always in the paragraph you skipped.'],
                    night: ['The late hours suit a storybook. The pictures look more certain by lamplight.'],
                    light: ['Ivory pages again. Every story looks honest in the morning.'],
                    dark: ['There. The cover is closed around us, and the gold is easier to see.'],
                    summon: ['You called. Narrators always come when called. It is the leaving we are bad at.'],
                    midnight: ['Twelve. In the old stories this is when borrowed things are taken back. Check that everything you have is still yours.'],
                    ambient: [
                        'Every family keeps two versions of its story. One for company, one for the kitchen table.',
                        'A happy ending is only a story that stopped before the next morning.',
                        'The old tales were never meant to be finished. They were meant to be handed on, a little changed each time.',
                        'Ever after is a long time. Somebody has to live through all of it.'
                    ]
                },
                biographer: {
                    name: 'The Biographer', tab: 'Lives', tag: 'Lives, in pencil until signed',
                    greet: [
                        'Good {daypart}. Every life in these pages is written in pencil until its author signs it. Read accordingly.',
                        'About {words} words on one life. Not nearly enough, which is the usual complaint about lives.',
                        'Everyone here was a story before they were a person. The Biographer is working to reverse the order.'
                    ],
                    idle: ['Take your time. A life should not be read quickly, even a short one.'],
                    back: ['Back after {days} days. People change in that long. Pages rather less.'],
                    end: ['That is everything known for certain. The rest of the life is still being lived somewhere off the page.'],
                    fast: ['You passed an entire childhood in two seconds. Even the subject took longer than that.'],
                    night: ['Late. The hour when people are most like themselves and least like their portraits.'],
                    light: ['Daylight. Good for portraits. Less good for the truth.'],
                    dark: ['Lamplight. Faces soften and details sharpen. An odd trade, but a fair one.'],
                    summon: ['The Biographer. Whose life are we reading?'],
                    midnight: ['Midnight. The Biographer notes that nobody is quite the same person at twelve as they were at eleven.'],
                    ambient: [
                        'Nobody is only their inspiration. The old story is where a person starts, never where they finish.',
                        'A birthday left blank is not a mystery. It is a page the author has not reached yet.',
                        'Heroes have bad mornings. Villains have mothers. A fair biography writes down both.',
                        'The kindest thing a biography can do is leave room for its subject to surprise it.'
                    ]
                },
                cartographer: {
                    name: 'The Cartographer', tab: 'Maps', tag: 'Surveying, slowly',
                    greet: [
                        'Good {daypart}. The map of Walterville is mostly white space, and the white space is honest.',
                        'You are standing somewhere on the map. The Cartographer will say where the moment anyone tells the Cartographer.',
                        'About {words} words of ground on this page. Mind the edges. Edges are where maps begin to guess.'
                    ],
                    idle: ['Resting? Good. Surveyors rest often. It is how we notice which way the road bends.'],
                    back: ['{days} days away. Nothing has moved, probably. The Cartographer will check.'],
                    end: ['The road ends here, at the foot of the page. Roads rarely end anywhere else.'],
                    fast: ['You crossed the whole place at a gallop and missed the side streets, which is where everything happens.'],
                    night: ['Night survey. Fewer people about, and every street looks longer than it is.'],
                    light: ['Good surveying light. Every building looks exactly the size it claims to be.'],
                    dark: ['The lamps are lit. Maps look older by lamplight, and maps enjoy that.'],
                    summon: ['The Cartographer. Where are we going?'],
                    midnight: ['Midnight. The Cartographer keeps a rule about inking roads after twelve, and the rule is no.'],
                    ambient: [
                        'A town is not a backdrop. Somebody has to sweep every street you see.',
                        'Not every building is a castle. Most are a pharmacy, and the pharmacy matters too.',
                        'The Cartographer never inks a road until someone has walked it. Pencil is cheaper than apology.',
                        'Every street has two names: the one on the sign and the one the neighbors use.'
                    ]
                },
                archivist: {
                    name: 'The Archivist', tab: 'Archive', tag: 'Canon desk, open late',
                    greet: [
                        'Welcome to the archive. Confirmed canon on the left, provisional on the right, rumors in the bin by the door.',
                        'This page holds about {words} words. Some of them are canon. The rest are waiting for permission.',
                        'The archive holds {pages} pages. Every one of them is subject to revision. So, frankly, are you.'
                    ],
                    idle: ['Take your time. Nothing in here is going anywhere, except the provisional material, which moves constantly.'],
                    back: ['{days} days away. Some entries have been revised since. Read the status labels before you quote anything.'],
                    end: ['End of entry. If something here contradicts something else, tell the archive. Do not fix it quietly.'],
                    fast: ['Skimming is how undetermined becomes canon by accident. Please read the labels.'],
                    night: ['The archive keeps late hours. Someone has to watch the margins.'],
                    light: ['Morning light. The best time to notice what was written in pencil.'],
                    dark: ['Ever After. The archive prefers it. The gilt on the labels shows better.'],
                    summon: ['The Archivist. What needs looking up?'],
                    midnight: ['Midnight. The archive notes the time, and nothing else, and would prefer you did the same.'],
                    ambient: [
                        'A reminder that the absence of information is not permission to invent it.',
                        'Every story here has two versions: what happened, and what people say happened. The archive keeps both, and labels them.',
                        'Superseded entries are never thrown away. They are kept, the way a town keeps its old names.',
                        'Locked canon sits under glass. You may look as long as you like. Nobody touches it but the author.'
                    ]
                },
                bookbinder: {
                    name: 'The Bookbinder', tab: 'Binding', tag: 'Thread, glue and gold leaf',
                    greet: [
                        'Good {daypart}. The Bookbinder keeps this volume together. You keep it open. Between us it will last.',
                        'Mind the spine. {pages} pages is a heavy book, and it is still being sewn.',
                        'Every page here has an ivory side and a midnight side. Change the theme and see.'
                    ],
                    idle: ['Leave it open on the table, if you like. Books do not mind waiting. They were built for it.'],
                    back: ['{days} days on the shelf. A little dust on the gilt, nothing a soft cloth cannot fix.'],
                    end: ['Last leaf of the section. The next is sewn in when it is ready, and not a day before.'],
                    fast: ['Gently. Pages tear when they are turned like that.'],
                    night: ['Late work is careful work. Gold leaf behaves better when the room is still.'],
                    light: ['Ivory pages, gilt edges, morning. The Bookbinder approves.'],
                    dark: ['Midnight leather and pale gold. The Bookbinder approves of this one too, more quietly.'],
                    summon: ['The Bookbinder. Something come loose?'],
                    midnight: ['Twelve. The Bookbinder stops sewing at midnight. Old habit. Older superstition.'],
                    ambient: [
                        'A good binding is invisible. You only notice it when it fails.',
                        'Gold is for edges and initials. Put it everywhere and it stops meaning anything.',
                        'Four shelves, one library. The colors on the spines are for finding stories, not for keeping them apart.',
                        'The best books are mended more often than they are admired. This one will be both.'
                    ]
                }
            };

            function buildLantern() {
                if (!EA.lantern || lanternApi || mw.config.get('wgAction') !== 'view') { return; }
                var voice = homeVoice;
                var shell = element('div', 'ea-lantern is-closed');
                shell.setAttribute('data-voice', voice);
                var bookId = 'ea-lantern-book';
                var book = element('div', 'ea-lantern__book');
                book.id = bookId;
                book.setAttribute('role', 'region');
                book.setAttribute('aria-label', 'The Lantern, a book of voices');
                var head = element('div', 'ea-lantern__head');
                var ident = element('div', 'ea-lantern__ident');
                var voiceLabel = element('span', 'ea-lantern__voice');
                var tagLabel = element('span', 'ea-lantern__tagline');
                ident.appendChild(voiceLabel);
                ident.appendChild(tagLabel);
                head.appendChild(ident);
                head.appendChild(element('span', 'ea-lantern__live', 'Listening'));
                var tabs = element('div', 'ea-lantern__tabs');
                tabs.setAttribute('role', 'group');
                tabs.setAttribute('aria-label', 'Choose a voice');
                var tabButtons = {};
                VOICE_ORDER.forEach(function (key) {
                    var tab = element('button', 'ea-lantern__tab', VOICES[key].tab);
                    tab.type = 'button';
                    tab.setAttribute('data-voice', key);
                    tab.title = VOICES[key].name;
                    tab.addEventListener('click', function () { tune(key, 'summon'); });
                    tabs.appendChild(tab);
                    tabButtons[key] = tab;
                });
                var log = element('div', 'ea-lantern__log');
                log.setAttribute('aria-live', 'off');
                var controls = element('div', 'ea-lantern__controls');
                function control(text, title) {
                    var b = element('button', 'ea-lantern__button', text);
                    b.type = 'button';
                    b.title = title;
                    controls.appendChild(b);
                    return b;
                }
                var hushButton = control('Hush', 'Stop the voices from speaking on their own');
                var stillButton = control('Still', 'Turn the animations off');
                var closeButton = control('Close', 'Close the book');
                book.appendChild(head);
                book.appendChild(tabs);
                book.appendChild(log);
                book.appendChild(controls);
                var lamp = element('button', 'ea-lantern__lamp');
                lamp.type = 'button';
                lamp.setAttribute('aria-controls', bookId);
                lamp.setAttribute('aria-expanded', 'false');
                var cage = element('span', 'ea-lantern__cage');
                cage.setAttribute('aria-hidden', 'true');
                cage.appendChild(element('span', 'ea-lantern__flame'));
                lamp.appendChild(cage);
                lamp.appendChild(element('span', 'ea-lantern__badge'));
                shell.appendChild(book);
                shell.appendChild(lamp);
                document.body.appendChild(shell);

                var queue = [];
                var writing = false;
                var murmurCount = 0;
                var hushed = readStore(EA.hushKey) === '1';

                function renderVoice() {
                    var v = VOICES[voice];
                    shell.setAttribute('data-voice', voice);
                    html.setAttribute('data-ea-voice', voice);
                    voiceLabel.textContent = v.name;
                    tagLabel.textContent = v.tag;
                    VOICE_ORDER.forEach(function (key) {
                        tabButtons[key].setAttribute('aria-pressed', key === voice ? 'true' : 'false');
                    });
                    lamp.title = 'The Lantern: ' + v.name;
                    lamp.setAttribute('aria-label', (shell.classList.contains('is-closed') ? 'Open' : 'Close') +
                        ' the Lantern. Listening to ' + v.name + '.');
                }
                function renderControls() {
                    var still = html.classList.contains('ea-still');
                    stillButton.textContent = still ? 'Wake' : 'Still';
                    stillButton.title = still ? 'Turn the animations back on' : 'Turn the animations off';
                    stillButton.setAttribute('aria-pressed', still ? 'true' : 'false');
                    hushButton.textContent = hushed ? 'Unhush' : 'Hush';
                    hushButton.setAttribute('aria-pressed', hushed ? 'true' : 'false');
                }
                function setClosed(closed, remember) {
                    shell.classList.toggle('is-closed', closed);
                    if (!closed) { shell.classList.remove('is-dimmed'); shell.classList.remove('has-word'); }
                    lamp.setAttribute('aria-expanded', closed ? 'false' : 'true');
                    if (remember) { writeStore(EA.lanternKey, closed ? 'closed' : 'open'); }
                    renderVoice();
                }
                function trimLog() {
                    while (log.children.length > 14) { log.removeChild(log.firstChild); }
                }
                function writeNext() {
                    if (writing || !queue.length) { return; }
                    writing = true;
                    var item = queue.shift();
                    var line = element('p', 'ea-lantern__line ea-lantern__line--' + item.voice);
                    var who = element('span', 'ea-lantern__who', VOICES[item.voice].name);
                    var text = element('span', 'ea-lantern__text');
                    line.appendChild(who);
                    line.appendChild(text);
                    log.appendChild(line);
                    trimLog();
                    if (shell.classList.contains('is-closed')) { shell.classList.add('has-word'); }
                    function done() {
                        line.classList.remove('is-typing');
                        text.textContent = item.text;
                        log.scrollTop = log.scrollHeight;
                        writing = false;
                        window.setTimeout(writeNext, 600);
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
                function say(who, kind, opts) {
                    var speaker = VOICES[who] ? who : voice;
                    opts = opts || {};
                    if (opts.murmur && (hushed || murmurCount >= EA.murmurPerPage)) { return; }
                    if (opts.murmur) { murmurCount++; }
                    var raw = opts.text || pick(VOICES[speaker][kind]);
                    if (!raw) { return; }
                    queue.push({ voice: speaker, text: fillLine(raw) });
                    writeNext();
                }
                function tune(next, kind) {
                    voice = VOICES[next] ? next : VOICE_ORDER[(VOICE_ORDER.indexOf(voice) + 1) % VOICE_ORDER.length];
                    renderVoice();
                    say(voice, kind || 'summon');
                }

                lamp.addEventListener('click', function () {
                    setClosed(!shell.classList.contains('is-closed'), true);
                });
                closeButton.addEventListener('click', function () { setClosed(true, true); lamp.focus(); });
                hushButton.addEventListener('click', function () {
                    hushed = !hushed;
                    writeStore(EA.hushKey, hushed ? '1' : '0');
                    renderControls();
                    say(voice, 'summon', { text: hushed ? 'Understood. The voices will speak only when spoken to.' : 'The voices are back. You will hear from us now and then.' });
                });
                stillButton.addEventListener('click', function () {
                    setStillness(!html.classList.contains('ea-still'));
                });
                shell.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && !shell.classList.contains('is-closed')) {
                        setClosed(true, true);
                        lamp.focus();
                    }
                });

                /* The book opens only if the reader left it open last time,
                   so it never covers an infobox or an image uninvited. */
                var stored = readStore(EA.lanternKey);
                var wide = window.innerWidth > 720;
                renderVoice();
                renderControls();
                if (wide && stored === 'open') { setClosed(false, false); }

                /* The closed lamp dims and shrinks whenever it sits over an
                   infobox or an image, until it is touched. */
                function dodge() {
                    if (!shell.classList.contains('is-closed') || !document.elementsFromPoint) {
                        shell.classList.remove('is-dimmed');
                        return;
                    }
                    var rect = lamp.getBoundingClientRect();
                    var points = [[rect.left + 4, rect.top + rect.height / 2], [rect.left + rect.width / 2, rect.top + 6], [rect.left + rect.width / 2, rect.bottom - 4]];
                    var covered = points.some(function (pt) {
                        return document.elementsFromPoint(pt[0], pt[1]).some(function (node) {
                            if (shell.contains(node)) { return false; }
                            return node.tagName === 'IMG' || !!(node.closest && node.closest('.portable-infobox, .ea-figure, figure, .thumb, .ea-emblem, .ea-texts, .ea-strip, .ea-missing'));
                        });
                    });
                    shell.classList.toggle('is-dimmed', covered);
                }

                /* Fandom keeps its own floating buttons and toolbars in the
                   lower right corner, and adds them late. The lantern looks
                   at what is fixed in that corner and rises above it, so the
                   two never stack. It looks again whenever the window
                   changes size or Fandom adds something to the page. */
                function clearCorner() {
                    if (!document.elementsFromPoint) { return; }
                    var w = window.innerWidth;
                    var h = window.innerHeight;
                    var lift = 0;
                    var seen = [];
                    for (var col = 0; col < 4; col++) {
                        for (var row = 0; row < 6; row++) {
                            var x = w - 14 - col * 30;
                            var y = h - 6 - row * 26;
                            var stack = document.elementsFromPoint(x, y);
                            for (var k = 0; k < stack.length; k++) {
                                var node = stack[k];
                                if (seen.indexOf(node) !== -1) { continue; }
                                seen.push(node);
                                if (shell.contains(node) || node === document.body || node === html) { continue; }
                                var fixed = null;
                                for (var up = node, depth = 0; up && up !== document.body && depth < 8; up = up.parentElement, depth++) {
                                    var position = window.getComputedStyle(up).position;
                                    if (position === 'fixed' || position === 'sticky') { fixed = up; break; }
                                }
                                if (!fixed || fixed.classList.contains('ea-ambient') || fixed.classList.contains('ea-back-to-top')) { continue; }
                                var rect = fixed.getBoundingClientRect();
                                if (rect.height <= 0 || rect.height > h * 0.5 || rect.bottom < h - 160) { continue; }
                                lift = Math.max(lift, Math.ceil(h - rect.top) + 10);
                            }
                        }
                    }
                    shell.style.setProperty('--ea-lantern-lift', Math.min(lift, 220) + 'px');
                }
                var cornerTimer = null;
                function queueCorner() {
                    if (cornerTimer) { window.clearTimeout(cornerTimer); }
                    cornerTimer = window.setTimeout(clearCorner, 250);
                }
                [600, 2000, 5000, 10000].forEach(function (delay) { window.setTimeout(clearCorner, delay); });
                window.addEventListener('resize', queueCorner);
                if (window.MutationObserver) {
                    new window.MutationObserver(queueCorner).observe(document.body, { childList: true });
                }

                lanternApi = {
                    dodge: dodge,
                    say: say,
                    tune: tune,
                    voice: function () { return voice; },
                    open: function () { setClosed(false, false); },
                    renderControls: renderControls
                };
            }

            function greetReader() {
                if (!lanternApi) { return; }
                var now = currentHour();
                if (visitInfo.first) {
                    lanternApi.say('narrator', 'greet', { text: 'First time here? Then this is the part where I say once upon a time, and you believe me. Go on. Everyone does, the first time.' });
                    if (homeVoice !== 'narrator') {
                        window.setTimeout(function () { lanternApi.say(homeVoice, 'greet'); }, 2800);
                    }
                    return;
                }
                if (visitInfo.days >= 2) {
                    lanternApi.say(homeVoice, 'back');
                } else if ((now.phase === 'night' || now.phase === 'witching') && Math.random() < 0.5) {
                    lanternApi.say(homeVoice, 'night');
                } else {
                    lanternApi.say(homeVoice, 'greet');
                }
                if (isArticleView && readingStats.words > 700 && homeVoice !== 'archivist') {
                    window.setTimeout(function () {
                        lanternApi.say('archivist', 'greet', { murmur: true, text: 'For the record, this entry runs about {words} words, roughly {minutes} minutes of your {daypart}.' });
                    }, 9000);
                }
            }

            /* Unprompted murmurs, now and then, never while the reader is idle. */
            var murmurTimer = null;
            function scheduleMurmur() {
                if (!lanternApi) { return; }
                if (murmurTimer) { window.clearTimeout(murmurTimer); }
                var wait = EA.murmurMin + Math.random() * (EA.murmurMax - EA.murmurMin);
                murmurTimer = window.setTimeout(function () {
                    if (!document.hidden && !html.classList.contains('ea-idle')) {
                        var speaker = Math.random() < 0.55 ? lanternApi.voice() : pick(VOICE_ORDER);
                        lanternApi.say(speaker, 'ambient', { murmur: true });
                    }
                    scheduleMurmur();
                }, wait);
            }

            /* 23. Illuminated lettering catches the light now and then: one
               word at a time, once, slowly, the way gold leaf does when a
               page is tilted toward a lamp. */
            function scheduleGlow() {
                if (!EA.glow) { return; }
                window.setTimeout(function () {
                    if (motionAllowed() && !document.hidden) {
                        var lights = document.querySelectorAll('.ea-glow');
                        if (lights.length) {
                            var light = lights[Math.floor(Math.random() * lights.length)];
                            var rect = light.getBoundingClientRect();
                            if (rect.bottom > 0 && rect.top < window.innerHeight) {
                                light.classList.add('is-waver');
                                window.setTimeout(function () { light.classList.remove('is-waver'); }, 1100);
                            }
                        }
                    }
                    scheduleGlow();
                }, 9000 + Math.random() * 9000);
            }

            /* 24. Idle. Left alone, the book goes quiet and a voice checks on
               the reader once. */
            var idleTimer = null;
            var idleSpoken = false;
            function wakeFromIdle() {
                if (html.classList.contains('ea-idle')) { html.classList.remove('ea-idle'); }
                if (!EA.idle) { return; }
                if (idleTimer) { window.clearTimeout(idleTimer); }
                idleTimer = window.setTimeout(function () {
                    if (document.hidden) { wakeFromIdle(); return; }
                    html.classList.add('ea-idle');
                    if (lanternApi && !idleSpoken) {
                        idleSpoken = true;
                        lanternApi.say(lanternApi.voice(), 'idle', { murmur: true });
                    }
                }, EA.idleAfter);
            }

            /* 25. The turning page between Once Upon and Ever After. */
            var turnLayer = null;
            var lastNight = null;
            function onThemeMaybeChanged() {
                var night = isNight();
                if (lastNight === null) { lastNight = night; return; }
                if (night === lastNight) { return; }
                lastNight = night;
                if (atmosphere && atmosphere.running) { atmosphere.readTheme(); }
                if (EA.pageTurn && motionAllowed()) {
                    if (!turnLayer) {
                        turnLayer = element('div', 'ea-pageturn');
                        turnLayer.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(turnLayer);
                    }
                    html.classList.remove('ea-turning');
                    void turnLayer.offsetWidth;
                    html.classList.add('ea-turning');
                    window.setTimeout(function () { html.classList.remove('ea-turning'); }, 1300);
                }
                if (lanternApi) { lanternApi.say(lanternApi.voice(), night ? 'dark' : 'light'); }
            }

            /* 26. Reckless scrolling gets one word of warning, once a page. */
            var fastSpoken = false;
            var scrollSample = { y: 0, t: 0 };
            var pageStarted = Date.now();
            function watchScrollSpeed() {
                if (fastSpoken || !lanternApi) { return; }
                var now = Date.now();
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                if (!scrollSample.t) { scrollSample = { y: y, t: now }; return; }
                var dt = now - scrollSample.t;
                if (dt < 350) { return; }
                var speed = Math.abs(y - scrollSample.y) / dt;
                scrollSample = { y: y, t: now };
                if (speed > 9 && now - pageStarted > 4000 && readingStats.words > 500) {
                    fastSpoken = true;
                    lanternApi.say(lanternApi.voice(), 'fast', { murmur: true });
                }
            }

            /* 27. Chapter headings are tagged once as they arrive: the star
               turns and the briar rule beneath them grows. */
            function addHeadingTags(scope) {
                if (!EA.headingTags || !isArticleView) { return; }
                each(scope.querySelectorAll('h2:not(.pi-title):not(.pi-header)'), function (heading) {
                    if (heading.getAttribute('data-ea-tag-ready') || insideInfobox(heading)) { return; }
                    if (!heading.closest('.page-content')) { return; }
                    heading.setAttribute('data-ea-tag-ready', '1');
                    whenSeen(heading, function () {
                        if (!motionAllowed()) { return; }
                        window.setTimeout(function () {
                            heading.classList.add('is-tagged');
                            window.setTimeout(function () { heading.classList.remove('is-tagged'); }, 1400);
                        }, 450);
                    });
                });
            }

            /* 28. The End: written beneath the closing seal when the reader
               reaches it, and then, a moment later, questioned. */
            function addTheEnd(scope) {
                if (!EA.theEnd || !isArticleView) { return; }
                each(scope.querySelectorAll('.ea-article-end'), function (end) {
                    if (end.getAttribute('data-ea-end-ready')) { return; }
                    end.setAttribute('data-ea-end-ready', '1');
                    var fin = element('span', 'ea-fin', 'The End');
                    var mark = element('span', 'ea-fin__mark', '?');
                    mark.setAttribute('aria-hidden', 'true');
                    fin.appendChild(mark);
                    fin.appendChild(element('span', 'ea-fin__by', 'shelved in ' + WING_LABEL[wing]));
                    end.parentNode.insertBefore(fin, end.nextSibling);
                    whenSeen(fin, function () {
                        fin.classList.add('is-written');
                        window.setTimeout(function () { fin.classList.add('is-questioned'); }, motionAllowed() ? 2200 : 0);
                        if (lanternApi && readingStats.words > 300) { lanternApi.say(lanternApi.voice(), 'end'); }
                    });
                });
            }

            /* 29. Say a name. Type one of these words anywhere outside a text
               field and the Lantern answers. Spaces are ignored. */
            var typedBuffer = '';
            var TUNE_WORDS = {
                narrator: 'narrator', story: 'narrator', biographer: 'biographer', biography: 'biographer',
                cartographer: 'cartographer', map: 'cartographer', archivist: 'archivist', archive: 'archivist',
                bookbinder: 'bookbinder', binding: 'bookbinder'
            };
            var SECRET_WORDS = [
                ['onceuponatime', 'narrator', '\u2026there was a library that kept every version of every story, and labeled each one carefully. You are standing in it.'],
                ['happilyeverafter', 'archivist', 'That phrase is under review. It has been under review for some time.'],
                ['everafter', 'bookbinder', 'Three words on the spine. One book inside. Every shelf in it shares the same binding.'],
                ['walterville', 'cartographer', 'You said its name. The Cartographer has written it down, and so far nothing else.'],
                ['midnight', 'bookbinder', null],
                ['mirror', 'narrator', 'Careful what you ask a mirror. It only knows one way to answer.']
            ];
            function onKeyName(event) {
                if (!EA.sayAName || !lanternApi) { return; }
                var target = event.target;
                if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) { return; }
                if (event.ctrlKey || event.metaKey || event.altKey || !event.key || event.key.length !== 1) { return; }
                if (!/[a-z]/i.test(event.key)) { return; }
                typedBuffer = (typedBuffer + event.key.toLowerCase()).slice(-24);
                for (var i = 0; i < SECRET_WORDS.length; i++) {
                    var secret = SECRET_WORDS[i];
                    if (typedBuffer.slice(-secret[0].length) === secret[0]) {
                        typedBuffer = '';
                        lanternApi.open();
                        if (secret[2]) {
                            lanternApi.say(secret[1], 'summon', { text: secret[2] });
                        } else {
                            lanternApi.say(secret[1], 'midnight');
                        }
                        if (secret[0] === 'mirror') {
                            var glass = document.querySelector('.page-content .ea-mirror');
                            if (glass) { glass.classList.toggle('is-turned'); }
                        }
                        return;
                    }
                }
                for (var word in TUNE_WORDS) {
                    if (Object.prototype.hasOwnProperty.call(TUNE_WORDS, word) && typedBuffer.slice(-word.length) === word) {
                        typedBuffer = '';
                        lanternApi.open();
                        lanternApi.tune(TUNE_WORDS[word], 'summon');
                        return;
                    }
                }
            }

            /* 30. Phone threads: messages arrive one by one, with typing
               dots, the first time the thread is seen. Without motion, or
               without the scroll reveal, every message simply shows. */
            function addPhoneThreads(scope) {
                if (!EA.phoneThreads) { return; }
                each(scope.querySelectorAll('.ea-texts'), function (thread) {
                    if (thread.getAttribute('data-ea-texts-ready')) { return; }
                    thread.setAttribute('data-ea-texts-ready', '1');
                    var messages = Array.prototype.filter.call(thread.children, function (node) {
                        return node.classList.contains('ea-text');
                    });
                    if (!messages.length || !motionAllowed() || !html.classList.contains('ea-reveal-ready')) { return; }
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
                            var side = message.classList.contains('ea-text--out') ? 'ea-text--out' : 'ea-text--in';
                            var dots = element('div', 'ea-text is-typing is-sent ' + side);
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

            /* 31. Crossed out names are struck when they come into view. */
            function addCrossouts(scope) {
                if (!EA.crossouts) { return; }
                each(scope.querySelectorAll('.ea-crossout'), function (node) {
                    if (node.getAttribute('data-ea-cross-ready')) { return; }
                    node.setAttribute('data-ea-cross-ready', '1');
                    whenSeen(node, function () {
                        window.setTimeout(function () { node.classList.add('is-struck'); }, 300);
                    });
                });
            }

            /* 32. The mirror: a click, Enter or Space turns the glass. */
            function addMirrors(scope) {
                if (!EA.mirrors) { return; }
                each(scope.querySelectorAll('.ea-mirror'), function (glass) {
                    if (glass.getAttribute('data-ea-mirror-ready')) { return; }
                    if (!glass.querySelector('.ea-mirror__truth')) { return; }
                    glass.setAttribute('data-ea-mirror-ready', '1');
                    pressable(glass, 'Turn the mirror to see its other face');
                    glass.setAttribute('aria-pressed', 'false');
                    onActivate(glass, function () {
                        var turned = glass.classList.toggle('is-turned');
                        glass.setAttribute('aria-pressed', turned ? 'true' : 'false');
                    });
                });
            }

            /* 33. The missing poster: tear off a tab. The gap stays for the
               rest of the visit. */
            function readTorn() {
                var raw = readSession(EA.tornKey);
                var list = [];
                try { list = raw ? JSON.parse(raw) : []; } catch (ignore) { list = []; }
                return Array.isArray(list) ? list : [];
            }
            function addMissingPosters(scope) {
                if (!EA.missingPosters) { return; }
                var page = String(mw.config.get('wgArticleId') || mw.config.get('wgPageName'));
                var torn = readTorn();
                each(scope.querySelectorAll('.ea-missing'), function (poster, posterIndex) {
                    if (poster.getAttribute('data-ea-missing-ready')) { return; }
                    poster.setAttribute('data-ea-missing-ready', '1');
                    each(poster.querySelectorAll('.ea-missing__tab'), function (tab, tabIndex) {
                        var key = page + ':' + posterIndex + ':' + tabIndex;
                        if (torn.indexOf(key) !== -1) { tab.classList.add('is-torn'); return; }
                        pressable(tab, 'Tear off this tab');
                        onActivate(tab, function () {
                            tab.classList.add('is-torn');
                            tab.removeAttribute('tabindex');
                            var current = readTorn();
                            if (current.indexOf(key) === -1) { current.push(key); }
                            writeSession(EA.tornKey, JSON.stringify(current.slice(-60)));
                        });
                    });
                });
            }

            /* 35. Character of the Week. Where a pointer can hover, the leaf
               turns on hover by CSS alone. For everyone else, and for
               keyboards, a real button beneath the book turns it and turns
               it back, and a tap on the leaf does the same. Once the button
               has been used, the book stays where the reader left it
               (is-held), so the hover no longer fights the button. */
            function addCharacterOfTheWeek(scope) {
                if (!EA.characterOfTheWeek) { return; }
                each(scope.querySelectorAll('.ea-cotw'), function (book) {
                    if (book.getAttribute('data-ea-cotw-ready')) { return; }
                    var leaf = book.querySelector('.ea-cotw__leaf');
                    if (!leaf) { return; }
                    book.setAttribute('data-ea-cotw-ready', '1');
                    var controls = element('div', 'ea-cotw__controls');
                    var button = element('button', 'ea-cotw__turn');
                    button.type = 'button';
                    controls.appendChild(button);
                    book.appendChild(controls);
                    function render() {
                        var turned = book.classList.contains('is-turned');
                        button.textContent = turned ? 'Turn back' : 'Turn the page';
                        button.setAttribute('aria-pressed', turned ? 'true' : 'false');
                        button.title = turned ? 'Back to the Walterville page' : 'Read the story behind this character';
                    }
                    function turn() {
                        book.classList.add('is-held');
                        book.classList.toggle('is-turned');
                        render();
                    }
                    button.addEventListener('click', turn);
                    leaf.addEventListener('click', function (event) {
                        if (event.target.closest && event.target.closest('a')) { return; }
                        turn();
                    });
                    render();
                });
            }

            /* 17. Parallax: data-ea-parallax="0.15" drifts an element as you scroll. */
            function collectParallax(scope) {
                if (!EA.parallax) { return; }
                each(scope.querySelectorAll('[data-ea-parallax]'), function (node) {
                    if (node.getAttribute('data-ea-parallax-ready')) { return; }
                    node.setAttribute('data-ea-parallax-ready', '1');
                    var factor = parseFloat(node.getAttribute('data-ea-parallax'));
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

            /* 18. The atmosphere. One canvas, behind the page frame, kept
               faint and slow so it never competes with the reading.
               Ever After: a warm lamp off the upper left of the open
               volume, gold dust turning in its light (a little brighter
               where the reader's pointer passes), and very rarely a
               falling star in pale gold. Once Upon: a shaft of morning
               light across the margins, a few grains of dust adrift in it.
               Left idle, the lamp lowers. */
            function createAtmosphere() {
                var canvas = element('canvas', 'ea-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var state = {
                    canvas: canvas,
                    ctx: ctx,
                    motes: [],
                    star: null,
                    nextStar: 2400,
                    width: 0,
                    height: 0,
                    ratio: 1,
                    running: false,
                    frameId: 0,
                    last: 0,
                    night: true,
                    dim: 0
                };

                function rand(min, max) { return min + Math.random() * (max - min); }

                function makeMote(night) {
                    return {
                        x: rand(0, state.width),
                        y: rand(0, state.height),
                        r: night ? rand(0.7, 1.9) : rand(0.6, 1.5),
                        vx: rand(-0.05, 0.08),
                        vy: night ? rand(-0.11, -0.02) : rand(-0.06, 0.04),
                        phase: rand(0, Math.PI * 2),
                        speed: rand(0.008, 0.02)
                    };
                }
                function populate() {
                    var area = state.width * state.height;
                    var count = state.night ?
                        Math.max(18, Math.min(46, Math.round(area / 30000))) :
                        Math.max(12, Math.min(30, Math.round(area / 42000)));
                    state.motes = [];
                    state.star = null;
                    for (var i = 0; i < count; i++) { state.motes.push(makeMote(state.night)); }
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
                function drawMotes(delta, rgb, base, swing) {
                    var px = pointer.active ? pointer.x : -9999;
                    var py = pointer.active ? pointer.y : -9999;
                    for (var i = 0; i < state.motes.length; i++) {
                        var m = state.motes[i];
                        m.phase += m.speed * delta;
                        m.x += (m.vx + Math.sin(m.phase) * 0.05) * delta;
                        m.y += m.vy * delta;
                        if (m.x > state.width + 10) { m.x = -10; }
                        if (m.x < -10) { m.x = state.width + 10; }
                        if (m.y < -10) { m.y = state.height + 10; }
                        if (m.y > state.height + 10) { m.y = -10; }
                        var a = base + Math.sin(m.phase * 2) * swing;
                        var dx = px - m.x;
                        var dy = py - m.y;
                        var near = dx * dx + dy * dy;
                        if (near < 22500) { a += (1 - near / 22500) * 0.25; }
                        a *= 1 - state.dim * 0.5;
                        ctx.fillStyle = 'rgba(' + rgb + ',' + Math.max(0, a).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                function drawNight(delta) {
                    var g;
                    var target = html.classList.contains('ea-idle') ? 1 : 0;
                    state.dim += (target - state.dim) * 0.01 * delta;
                    /* The lamp, warm and low, off the upper left. */
                    g = ctx.createRadialGradient(state.width * 0.08, state.height * 0.04, 0, state.width * 0.08, state.height * 0.04, state.width * 0.5);
                    g.addColorStop(0, 'rgba(229,203,145,' + (0.085 * (1 - state.dim * 0.6)).toFixed(3) + ')');
                    g.addColorStop(1, 'rgba(229,203,145,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    /* The burgundy of the cloth, deep in the lower right. */
                    g = ctx.createRadialGradient(state.width * 0.96, state.height * 1.04, 0, state.width * 0.96, state.height * 1.04, state.width * 0.42);
                    g.addColorStop(0, 'rgba(112,46,64,0.12)');
                    g.addColorStop(1, 'rgba(112,46,64,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    drawMotes(delta, '229,203,145', 0.22, 0.12);
                    /* A falling star, rarely, high in the margins. */
                    state.nextStar -= delta;
                    if (!state.star && state.nextStar <= 0) {
                        var fromLeft = Math.random() < 0.5;
                        state.star = {
                            x: fromLeft ? rand(0, state.width * 0.22) : rand(state.width * 0.78, state.width),
                            y: rand(10, state.height * 0.22),
                            vx: fromLeft ? rand(4, 6) : -rand(4, 6),
                            vy: rand(1.4, 2.4),
                            life: 0
                        };
                    }
                    if (state.star) {
                        var s = state.star;
                        s.life += delta;
                        s.x += s.vx * delta;
                        s.y += s.vy * delta;
                        var fade = Math.max(0, 1 - s.life / 46);
                        ctx.strokeStyle = 'rgba(229,203,145,' + (0.6 * fade).toFixed(3) + ')';
                        ctx.lineWidth = 1.2;
                        ctx.beginPath();
                        ctx.moveTo(s.x, s.y);
                        ctx.lineTo(s.x - s.vx * 7, s.y - s.vy * 7);
                        ctx.stroke();
                        if (fade <= 0) {
                            state.star = null;
                            state.nextStar = rand(3000, 6000);
                        }
                    }
                }
                function drawDay(delta) {
                    var g = ctx.createLinearGradient(0, 0, state.width * 0.5, state.height * 0.8);
                    g.addColorStop(0, 'rgba(255,240,205,0.16)');
                    g.addColorStop(0.5, 'rgba(255,240,205,0.05)');
                    g.addColorStop(1, 'rgba(255,240,205,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    state.dim = 0;
                    drawMotes(delta, '110,84,34', 0.16, 0.08);
                }
                function step(now) {
                    if (!state.running) { return; }
                    state.frameId = window.requestAnimationFrame(step);
                    if (document.hidden) { return; }
                    if (now - state.last < 40) { return; } /* about twenty five frames a second */
                    var delta = state.last ? Math.min(3, (now - state.last) / 16.7) : 1;
                    state.last = now;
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
                return EA.atmosphere && motionAllowed() &&
                    mw.config.get('wgAction') === 'view' &&
                    window.innerWidth >= EA.atmosphereMinWidth;
            }
            function startAtmosphere() {
                if (!atmosphereWanted()) { return; }
                if (!atmosphere) { atmosphere = createAtmosphere(); }
                if (atmosphere) { atmosphere.start(); }
            }
            function stopAtmosphere() {
                if (atmosphere) { atmosphere.stop(); }
            }

            /* Still, from the Lantern or the standalone toggle. */
            function setStillness(still) {
                html.classList.toggle('ea-still', still);
                writeStore(EA.stillKey, still ? '1' : '0');
                if (still) {
                    stopAtmosphere();
                    resetTilts();
                    each(document.querySelectorAll('.ea-texts.is-pending .ea-text'), function (m) { m.classList.add('is-sent'); });
                } else {
                    startAtmosphere();
                }
                if (lanternApi) { lanternApi.renderControls(); }
            }

            function initializeContent(scope) {
                if (!isArticleView || !scope || !scope.querySelectorAll) { return; }
                addSectionLinks(scope);
                addVeils(scope);
                addCollapsiblePanels(scope);
                addSearchableTables(scope);
                addCodeCopyButtons(scope);
                addImageArrival(scope);
                addScrollReveal(scope);
                addLamplight(scope);
                addCounters(scope);
                addInk(scope);
                updateTownClock(scope);
                collectParallax(scope);
                addHeadingTags(scope);
                addTheEnd(scope);
                addPhoneThreads(scope);
                addCrossouts(scope);
                addMirrors(scope);
                addMissingPosters(scope);
                addCharacterOfTheWeek(scope);
                scheduleFloatGuard();
            }

            /* Start. The page learns its thread and its shelf before anything
               is drawn, then the book wakes. */
            readVisit();
            setThreadAndWing();
            homeVoice = inferVoice();
            measureReading();
            checkWordmark();
            addWriteButton();
            addBackToTop();
            addReadingThread();
            addStillToggle();
            tagWings();
            addWingSign();
            initializeContent(document);
            updateTownClock(document);
            buildLantern();
            updateScrollUI();
            startAtmosphere();
            scheduleGlow();
            lastNight = isNight();
            wakeFromIdle();
            if (lanternApi) {
                window.setTimeout(greetReader, 1400);
                scheduleMurmur();
            }
            checkMidnight();

            var dodgeQueued = false;
            function queueDodge() {
                if (dodgeQueued || !lanternApi) { return; }
                dodgeQueued = true;
                window.setTimeout(function () {
                    dodgeQueued = false;
                    lanternApi.dodge();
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

            /* The pointer: the gold dust brightens near it, the lamplight follows it. */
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

            /* Late images (Fandom's lazy loader included) recheck the float guard. */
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

            /* Keep the clock honest through a long read, and listen
               for the twelve strokes. */
            window.setInterval(function () {
                updateTownClock(document);
                checkMidnight();
            }, 20000);

            /* Content inserted later by MediaWiki (previews, live edits). */
            mw.hook('wikipage.content').add(function ($content) {
                root = getArticleRoot();
                if ($content && $content[0]) { initializeContent($content[0]); }
                addWriteButton();
                addReadingThread();
                onScroll();
            });

            /* Retry only during Fandom's initial header hydration. */
            [350, 1000, 2500, 5000, 9000].forEach(function (delay) {
                window.setTimeout(function () {
                    addWriteButton();
                    tagWings();
                    addWingSign();
                }, delay);
            });
        });
    }, function (error) {
        if (mw.log && mw.log.warn) { mw.log.warn('Ever After Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);