/* =====================================================================
   JANSANG | 잔상 | MediaWiki:Common.js
   Revision: Afterimage

   The stylesheet gives this encyclopedia its two hours: MUTE, a city
   at three in the morning, and REVERB, a studio at first light. This
   script gives it a pulse. Everything here answers the reader and then
   leaves a trace: a title arrives with its ghosts still settling, a
   word catches like a neon tube warming, a note rings out where the
   reader clicks and takes a while to fade. Works with
   MediaWiki:Common.css (classes .jsg-*, tokens --jsg-*).

   What it does
   01  The booth: New Page (straight to the editor), Navigation (for
       those who may edit the interface) and Upload, at the far right
       of the community header
   02  Rewind: back to the top, from a tape transport button
   03  The reading tape along the foot of the window
   04  Section links: copy a link to any heading
   05  Censor bars that lift on a click, Enter or Space
   06  Accordions, navboxes and spoiler panels, keyboard accessible;
       the Shield makes a spoiler panel ask twice
   07  Opt in table search (data-jsg-filterable)
   08  Copy buttons on code blocks
   09  Freeze: one control that stops every animation, remembered
   10  Scroll reveal: blocks acquire, images develop, documents lie down
   11  Float guard: article images never bleed into the next section
   12  Image arrival: loading images develop out of the dark
   13  The spotlight on cards and panels; tilt only where a page opts in
   14  Counters that count up once when first seen
   15  Subtitles: lines that type themselves, once
   16  The on-air clock, on the reader's own time, and sign-off at midnight
   17  Gentle parallax for elements marked data-jsg-parallax
   18  The atmosphere: rain and cold light in MUTE, warm motes and
       decay rings in REVERB
   19  Threads, series and frequencies: every page learns its color
   20  The navigation tabs take their color and call sign
   21  The filed sign beside the wordmark
   22  The Receiver: five channels in a pocket device in the corner,
       which rises above Fandom's own floating buttons
   23  Neon that catches now and then
   24  Standby: left alone, the page goes quiet
   25  The channel change, when MUTE becomes REVERB
   26  One word of warning for reckless scrolling
   27  Chapter headings acquire as they arrive
   28  END, and the afterimage it leaves
   29  Tune by typing: certain words reach the Receiver
   30  Messenger threads whose messages arrive one by one, and are read
   31  Crossouts, struck when they come into view
   32  Two faces: turn the card to see the private one
   33  The appeal: tear off a contact tab
   34  Wordmark and banner fallbacks
   35  The page title's afterimage
   36  The memorial ribbon, added if a page forgot it

   Rules it keeps
   No third party code, outside network calls, auto editing or
   analytics. The only request it makes is to this wiki's own API, to
   check whether a new page's name is already taken.
   Memory stays in the reader's own browser (localStorage and
   sessionStorage) and holds only preferences, the editor last chosen
   for a new page, the date of the last visit and which appeal tabs
   were torn.
   No change to wiki content, canon, global navigation or ads.
   The Receiver's voices are atmosphere, never canon. They speak about
   silence, sound, records, the business of being watched and the city
   at night, and they name no person, place, organization or event of
   the fiction.
   The reader's clock is the reader's. Nothing here dates the fiction.
   ES5 syntax only, so Fandom's script review accepts it unchanged.
   Every motion feature respects prefers-reduced-motion and Freeze.

   INSTALL: MediaWiki:Common.js on the JANSANG wiki.
   Fandom must enable site JavaScript and review each revision.
   ===================================================================== */
/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.JansangAfterimageLoaded) {
        return;
    }
    window.JansangAfterimageLoaded = true;

    /* Switch any enhancement off here without removing its code. */
    var JSG = {
        booth: true,
        rewind: true,
        readingTape: true,
        sectionLinks: true,
        censors: true,
        collapsiblePanels: true,
        searchableTables: true,
        codeCopyButtons: true,
        freezeToggle: true,
        scrollReveal: true,
        floatGuard: true,
        imageArrival: true,
        spotlight: true,
        tilt: true,
        counters: true,
        subtitles: true,
        onAirClock: true,
        signoff: true,
        parallax: true,
        atmosphere: true,
        receiver: true,
        wings: true,
        filedSign: true,
        neon: true,
        standby: true,
        channelChange: true,
        headingTags: true,
        theEnd: true,
        tuneByTyping: true,
        phoneThreads: true,
        crossouts: true,
        twoFaces: true,
        appeals: true,
        titleGhosts: true,
        wordmarkCheck: true,
        rewindAfter: 560,
        atmosphereMinWidth: 900,
        idleAfter: 55000,
        murmurMin: 80000,
        murmurMax: 150000,
        murmurPerPage: 3,
        stillKey: 'jsg-still',
        receiverKey: 'jsg-receiver',
        quietKey: 'jsg-quiet',
        shieldKey: 'jsg-shield',
        visitKey: 'jsg-visit',
        signoffKey: 'jsg-signoff',
        tornKey: 'jsg-torn',
        editorKey: 'jsg-editor',
        wordmarkFile: 'JANSANG Wordmark.png',
        bannerFile: 'JANSANG Main Page Banner.jpg'
    };

    var html = document.documentElement;
    html.classList.add('jsg-js');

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

    /* Freeze and the Shield are applied before anything else, so nothing
       flickers into motion and no spoiler opens on a first stray click. */
    if (readStore(JSG.stillKey) === '1') { html.classList.add('jsg-still'); }
    if (readStore(JSG.shieldKey) === '1') { html.classList.add('jsg-shield'); }

    mw.loader.using(['mediawiki.util']).then(function () {
        $(function () {
            var isArticleView = mw.config.get('wgAction') === 'view' &&
                Number(mw.config.get('wgNamespaceNumber')) >= 0;
            var reducedMotionQuery = window.matchMedia ?
                window.matchMedia('(prefers-reduced-motion: reduce)') : null;
            var finePointer = window.matchMedia ?
                window.matchMedia('(hover: hover) and (pointer: fine)').matches : false;
            var root = getArticleRoot();
            var tapeBar = null;
            var rewindButton = null;
            var scrollQueued = false;
            var lastHeaderCheck = 0;
            var revealObserver = null;
            var seenObserver = null;
            var guardTimer = null;
            var parallaxNodes = [];
            var atmosphere = null;
            var wing = 'archive';
            var homeChannel = 'static';
            var receiverApi = null;
            var pointer = { x: -9999, y: -9999, active: false };
            var MARK = '◆';

            if (mw.config.get('wgIsMainPage')) { html.classList.add('jsg-mainpage'); }
            html.setAttribute('data-jsg-ns', String(mw.config.get('wgNamespaceNumber')));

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
                return !reduced && !html.classList.contains('jsg-still');
            }

            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'JANSANG', autoHide: true });
                }
            }

            function insideInfobox(node) {
                return !!(node.closest && node.closest('.portable-infobox'));
            }

            function pick(list) {
                if (!list || !list.length) { return ''; }
                return list[Math.floor(Math.random() * list.length)];
            }

            /* MUTE is the dark theme and the safe default. */
            function isMute() {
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

            /* 01. The booth: New Page, Navigation and Upload, set apart at the
               far right of the community header, with a compact copy in the
               pinned header. New Page opens a small dialog that asks for the
               page's name and goes straight to the editor. Navigation appears
               only for those who may edit the interface. */
            var NAV_EDITORS = ['sysop', 'bureaucrat', 'staff', 'helper', 'wiki-specialist', 'wiki-representative', 'soap'];
            function canEditInterface() {
                var groups = mw.config.get('wgUserGroups') || [];
                return NAV_EDITORS.some(function (group) { return groups.indexOf(group) !== -1; });
            }
            function boothTool(kind, label, title, href, glyph) {
                var node = element(href ? 'a' : 'button', 'jsg-booth__tool jsg-booth__tool--' + kind);
                if (href) {
                    node.href = href;
                } else {
                    node.type = 'button';
                }
                node.title = title;
                node.setAttribute('aria-label', title);
                var icon = element('span', 'jsg-booth__glyph', glyph);
                icon.setAttribute('aria-hidden', 'true');
                node.appendChild(icon);
                node.appendChild(element('span', 'jsg-booth__label', label));
                return node;
            }
            function buildBooth(compact) {
                var group = element('div', 'jsg-booth' + (compact ? ' jsg-booth--compact' : ''));
                group.setAttribute('role', 'group');
                group.setAttribute('aria-label', 'Editing tools');
                var create = boothTool('create', 'New Page', 'Start a new page', null, '●');
                create.setAttribute('aria-haspopup', 'dialog');
                create.addEventListener('click', function () { openCreateDialog(create); });
                group.appendChild(create);
                if (canEditInterface()) {
                    group.appendChild(boothTool('navigation', 'Navigation', 'Edit the top navigation',
                        mw.util.getUrl('MediaWiki:Wiki-navigation', { action: 'edit' }), '≡'));
                }
                group.appendChild(boothTool('upload', 'Upload', 'Upload an image or file',
                    mw.util.getUrl('Special:Upload'), '⇧'));
                return group;
            }
            function addBooth() {
                if (!JSG.booth || !mw.config.get('wgUserName')) { return; }
                var top = document.querySelector('.fandom-community-header__top-container');
                if (top && !top.querySelector('.jsg-booth')) {
                    top.appendChild(buildBooth(false));
                }
                var sticky = document.querySelector('.fandom-sticky-header .wiki-tools');
                if (sticky && !sticky.querySelector('.jsg-booth')) {
                    sticky.appendChild(buildBooth(true));
                }
                if (!top && !sticky) {
                    var actions = document.querySelector('.page-header__actions');
                    if (actions && !actions.querySelector('.jsg-booth')) {
                        actions.appendChild(buildBooth(true));
                    }
                }
            }

            /* The New Page dialog. The name is checked with mw.Title; then the
               wiki's own API says whether the page already exists. A new page
               opens in the chosen editor at once. An existing one is offered
               to open or edit instead, so nobody overwrites a page by
               accident. If the check cannot run, the editor opens anyway and
               MediaWiki's own warnings take over. */
            var createDialog = null;
            function openCreateDialog(trigger) {
                if (createDialog) { createDialog.open(trigger); return; }
                var layer = element('div', 'jsg-create');
                layer.hidden = true;
                var panel = element('div', 'jsg-create__panel');
                panel.setAttribute('role', 'dialog');
                panel.setAttribute('aria-modal', 'true');
                panel.setAttribute('aria-labelledby', 'jsg-create-title');
                var form = element('form', 'jsg-create__form');
                form.setAttribute('novalidate', 'novalidate');
                var kicker = element('div', 'jsg-create__kicker', 'Scene one, take one');
                var heading = element('h2', 'jsg-create__title', 'Start a New Page');
                heading.id = 'jsg-create-title';
                var label = element('label', 'jsg-create__label', 'Page name');
                label.setAttribute('for', 'jsg-create-name');
                var input = element('input', 'jsg-create__input');
                input.type = 'text';
                input.id = 'jsg-create-name';
                input.setAttribute('autocomplete', 'off');
                input.setAttribute('spellcheck', 'false');
                input.setAttribute('aria-describedby', 'jsg-create-help jsg-create-message');
                var help = element('div', 'jsg-create__help', 'Name it as the article will be titled: a person by their full name without a middle name, an organization spelled out in full rather than by its initials.');
                help.id = 'jsg-create-help';
                var editorRow = element('div', 'jsg-create__editors');
                editorRow.setAttribute('role', 'radiogroup');
                editorRow.setAttribute('aria-label', 'Editor');
                var stored = readStore(JSG.editorKey) === 'visual' ? 'visual' : 'source';
                function editorChoice(value, text) {
                    var wrap = element('label', 'jsg-create__editor');
                    var radio = element('input');
                    radio.type = 'radio';
                    radio.name = 'jsg-create-editor';
                    radio.value = value;
                    radio.checked = stored === value;
                    wrap.appendChild(radio);
                    wrap.appendChild(element('span', '', text));
                    editorRow.appendChild(wrap);
                    return radio;
                }
                var sourceRadio = editorChoice('source', 'Source editor');
                editorChoice('visual', 'Visual editor');
                var message = element('div', 'jsg-create__message');
                message.id = 'jsg-create-message';
                message.setAttribute('aria-live', 'polite');
                var actions = element('div', 'jsg-create__actions');
                var submit = element('button', 'jsg-create__submit', 'Roll camera');
                submit.type = 'submit';
                var cancel = element('button', 'jsg-create__cancel', 'Cancel');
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
                    html.classList.add('jsg-create-open');
                    window.setTimeout(function () { input.focus(); input.select(); }, 30);
                }
                function close() {
                    layer.hidden = true;
                    html.classList.remove('jsg-create-open');
                    if (opener && opener.focus) { opener.focus(); }
                }
                function go(url) {
                    writeStore(JSG.editorKey, editor());
                    window.location.href = url;
                }
                form.addEventListener('submit', function (event) {
                    event.preventDefault();
                    if (busy) { return; }
                    var raw = input.value.replace(/\s+/g, ' ').trim();
                    if (!raw) { say('Give the page a name first.'); input.focus(); return; }
                    busy = true;
                    submit.disabled = true;
                    say('Checking the archive…');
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

            /* 02. Rewind. */
            function addRewind() {
                if (!JSG.rewind || rewindButton) { return; }
                rewindButton = element('button', 'jsg-rewind');
                rewindButton.type = 'button';
                rewindButton.title = 'Back to the top of the page';
                rewindButton.setAttribute('aria-label', 'Back to the top of the page');
                var mark = element('span', 'jsg-rewind__mark', '◀◀');
                mark.setAttribute('aria-hidden', 'true');
                rewindButton.appendChild(mark);
                rewindButton.appendChild(element('span', 'jsg-rewind__label', 'Rewind'));
                rewindButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                });
                document.body.appendChild(rewindButton);
            }

            /* 03. The reading tape along the foot of the window. */
            function addReadingTape() {
                if (!JSG.readingTape || !isArticleView || tapeBar || !root) { return; }
                tapeBar = element('div', 'jsg-tape');
                tapeBar.setAttribute('aria-hidden', 'true');
                tapeBar.appendChild(element('div', 'jsg-tape__fill'));
                document.body.appendChild(tapeBar);
            }

            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom rebuilds its pinned header after scrolling. */
                if (JSG.booth && y > 100 && Date.now() - lastHeaderCheck > 1200) {
                    lastHeaderCheck = Date.now();
                    addBooth();
                }
                if (rewindButton) {
                    rewindButton.classList.toggle('is-visible', y > JSG.rewindAfter);
                }
                if (tapeBar && root && document.documentElement.contains(root)) {
                    var rect = root.getBoundingClientRect();
                    var articleTop = rect.top + y;
                    var articleEnd = rect.bottom + y - viewH * 0.6;
                    var travel = Math.max(1, articleEnd - articleTop);
                    var fraction = Math.max(0, Math.min(1, (y - articleTop) / travel));
                    tapeBar.firstChild.style.transform = 'scaleX(' + fraction.toFixed(4) + ')';
                    tapeBar.classList.toggle('is-visible', y > articleTop + 90);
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
                if (!JSG.sectionLinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.querySelector('.jsg-section-link')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var button = element('button', 'jsg-section-link', '#');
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

            /* 05. Censor bars: a click, Enter or Space lifts the bar; again
               lowers it. */
            function addCensors(scope) {
                if (!JSG.censors) { return; }
                each(scope.querySelectorAll('.jsg-censor'), function (bar) {
                    if (bar.getAttribute('data-jsg-censor-ready')) { return; }
                    if (bar.querySelector('button,a,input,select,textarea')) { return; }
                    bar.setAttribute('data-jsg-censor-ready', '1');
                    pressable(bar, 'Lift or lower the censor bar');
                    bar.setAttribute('aria-pressed', bar.classList.contains('jsg-censor--lifted') ? 'true' : 'false');
                    onActivate(bar, function () {
                        var lifted = bar.classList.toggle('jsg-censor--lifted');
                        bar.setAttribute('aria-pressed', lifted ? 'true' : 'false');
                    });
                });
            }

            /* 06. Accordions, navboxes and spoiler panels. Respects MediaWiki's
               native mw-collapsible when it is present, including a head that
               is itself the native toggle (the spoiler panel convention). With
               the Shield on, a closed spoiler panel asks twice. */
            function addCollapsiblePanels(scope) {
                if (!JSG.collapsiblePanels) { return; }
                var configs = [
                    ['.jsg-accordion', '.jsg-accordion__head', '.jsg-accordion__content'],
                    ['.jsg-spoiler-panel', '.jsg-spoiler-panel__head', '.jsg-spoiler-panel__content'],
                    ['.jsg-navbox', '.jsg-navbox__head', '.jsg-navbox__content,.jsg-navbox__row,.jsg-navbox__above,.jsg-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-jsg-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var children = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!children.length) { return; }
                        panel.setAttribute('data-jsg-toggle-ready', '1');
                        pressable(head);
                        var usesNative = panel.classList.contains('mw-collapsible');
                        var headIsNative = usesNative && head.classList.contains('mw-collapsible-toggle');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('jsg-js-collapsed');
                        }
                        function collapsed() {
                            return panel.classList.contains('mw-collapsed');
                        }
                        function sync() {
                            head.setAttribute('aria-expanded', collapsed() ? 'false' : 'true');
                            scheduleFloatGuard();
                        }
                        sync();
                        function toggle() {
                            if (usesNative) {
                                if (headIsNative) {
                                    head.click();
                                    return;
                                }
                                var nativeLink = panel.querySelector('.mw-collapsible-toggle a, .mw-collapsible-toggle button, .mw-collapsible-toggle');
                                if (nativeLink) {
                                    nativeLink.click();
                                    window.setTimeout(sync, 0);
                                    return;
                                }
                            }
                            var nowCollapsed = panel.classList.toggle('mw-collapsed');
                            panel.classList.toggle('jsg-js-collapsed', nowCollapsed);
                            sync();
                        }
                        /* The Shield: catch the first click before anything else
                           can open the panel. */
                        if (config[0] === '.jsg-spoiler-panel') {
                            var disarmTimer = null;
                            panel.addEventListener('click', function (event) {
                                if (!html.classList.contains('jsg-shield') || !collapsed()) { return; }
                                if (!event.target.closest || event.target.closest(config[1]) !== head) { return; }
                                if (panel.classList.contains('is-armed')) {
                                    panel.classList.remove('is-armed');
                                    if (disarmTimer) { window.clearTimeout(disarmTimer); }
                                    return;
                                }
                                event.preventDefault();
                                event.stopPropagation();
                                if (event.stopImmediatePropagation) { event.stopImmediatePropagation(); }
                                panel.classList.add('is-armed');
                                if (disarmTimer) { window.clearTimeout(disarmTimer); }
                                disarmTimer = window.setTimeout(function () { panel.classList.remove('is-armed'); }, 4000);
                            }, true);
                        }
                        if (headIsNative) {
                            head.addEventListener('click', function () { window.setTimeout(sync, 0); });
                        } else {
                            head.addEventListener('click', function (event) {
                                if (event.target !== head && event.target.closest('a,button,input,select,textarea')) { return; }
                                toggle();
                            });
                        }
                        /* A native toggle head already answers Enter and Space
                           through MediaWiki; only a scripted head needs it here. */
                        if (!headIsNative) {
                            head.addEventListener('keydown', function (event) {
                                if (event.key !== 'Enter' && event.key !== ' ') { return; }
                                if (event.target !== head || head.matches('button')) { return; }
                                event.preventDefault();
                                toggle();
                            });
                        }
                    });
                });
            }

            /* 07. Opt in table search: add data-jsg-filterable to any table. */
            function addSearchableTables(scope) {
                if (!JSG.searchableTables) { return; }
                each(scope.querySelectorAll('table[data-jsg-filterable], table.jsg-filterable'), function (table) {
                    if (table.getAttribute('data-jsg-filter-ready')) { return; }
                    var rows = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (row) {
                        return !!row.querySelector('td');
                    });
                    if (!rows.length) { return; }
                    table.setAttribute('data-jsg-filter-ready', '1');
                    var bar = element('div', 'jsg-table-filter');
                    var id = 'jsg-table-search-' + Math.random().toString(36).slice(2, 9);
                    var label = element('label', 'jsg-table-filter__label', 'Search this table');
                    label.htmlFor = id;
                    var input = element('input', 'jsg-table-filter__input');
                    input.id = id;
                    input.type = 'search';
                    input.placeholder = 'A name, a group, a place';
                    input.autocomplete = 'off';
                    var counter = element('span', 'jsg-table-filter__count', rows.length + ' entries');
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
                if (!JSG.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-jsg-code-ready') || pre.closest('.mw-highlight')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-jsg-code-ready', '1');
                    var wrapper = element('div', 'jsg-code-wrap');
                    pre.parentNode.insertBefore(wrapper, pre);
                    wrapper.appendChild(pre);
                    var copy = element('button', 'jsg-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () { copyText(pre.textContent, copy); });
                    wrapper.appendChild(copy);
                });
            }

            /* 09. A standalone Freeze control, shown only when the Receiver is
               switched off, since the Receiver carries its own. */
            function addFreezeToggle() {
                if (!JSG.freezeToggle || JSG.receiver || document.querySelector('.jsg-freeze')) { return; }
                if (mw.config.get('wgAction') !== 'view') { return; }
                var button = element('button', 'jsg-freeze');
                button.type = 'button';
                var mark = element('span', 'jsg-freeze__mark', '❚❚');
                mark.setAttribute('aria-hidden', 'true');
                var label = element('span', 'jsg-freeze__label');
                button.appendChild(mark);
                button.appendChild(label);
                function render() {
                    var still = html.classList.contains('jsg-still');
                    label.textContent = still ? 'Play' : 'Freeze frame';
                    button.title = still ? 'Turn the animations back on' : 'Turn the animations off';
                    button.setAttribute('aria-pressed', still ? 'true' : 'false');
                }
                button.addEventListener('click', function () {
                    setStillness(!html.classList.contains('jsg-still'));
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
                            var list = entry.target.jsgSeenCallbacks || [];
                            entry.target.jsgSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.jsgSeenCallbacks = node.jsgSeenCallbacks || [];
                node.jsgSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* 10. Scroll reveal. Nothing is hidden unless the observer exists
               and motion is allowed, so content can never be stranded unseen.
               Blocks acquire like a signal locking on; images develop out of
               the dark; documents lie down on the table. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.jsg-card', '.jsg-roster__item', '.jsg-feature', '.jsg-timeline__entry',
                '.jsg-figure', '.thumb', 'figure', '.jsg-pullquote', '.jsg-quote',
                'blockquote', '.jsg-callout', '.jsg-panel', '.jsg-night', '.jsg-flashback',
                '.jsg-directory-tile', '.jsg-stats', '.jsg-conversation', 'table.wikitable',
                '.jsg-record', '.jsg-press', '.jsg-appeal', '.jsg-note', '.jsg-letter',
                '.jsg-twoface', '.jsg-strip', '.jsg-memorial', '.jsg-emblem', '.jsg-account',
                '.jsg-tree', '.jsg-bond', '.jsg-episode', '.jsg-album', '.jsg-throatline',
                '.jsg-notice', '.jsg-texts', '.jsg-accordion', '.jsg-split', '.jsg-twolives',
                '.jsg-dialogue', '[data-jsg-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.jsg-card-grid,.jsg-roster,.jsg-directory-grid,.jsg-figure-row,.jsg-episodes,.jsg-albums,.jsg-timeline,.jsg-row3,[data-jsg-stagger]';

            function addScrollReveal(scope) {
                if (!JSG.scrollReveal || !isArticleView || !motionAllowed()) { return; }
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
                    if (node.classList.contains('jsg-reveal') || node.hasAttribute('data-jsg-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .jsg-navbox, .jsg-no-motion')) { return; }
                    if (node.parentElement && node.parentElement.closest('.jsg-reveal')) { return; }
                    if (node.matches('.tright, .jsg-figure--right, figure.mw-halign-right, .jsg-emblem--right, .jsg-texts--right, .jsg-note--right')) {
                        node.classList.add('jsg-reveal--right');
                    } else if (node.matches('.tleft, .jsg-figure--left, figure.mw-halign-left, .jsg-emblem--left')) {
                        node.classList.add('jsg-reveal--left');
                    } else if (node.matches('.jsg-figure, .thumb, figure, .jsg-emblem, .jsg-strip, .jsg-memorial, .jsg-night, .jsg-flashback')) {
                        node.classList.add('jsg-reveal--develop');
                    } else if (node.matches('.jsg-record, .jsg-press, .jsg-appeal, .jsg-note, .jsg-letter')) {
                        node.classList.add('jsg-reveal--laydown');
                    } else if (node.matches('.jsg-card, .jsg-roster__item, .jsg-episode, .jsg-album, .jsg-directory-tile, .jsg-timeline__entry')) {
                        node.classList.add('jsg-reveal--rise');
                    }
                    var wanted = node.getAttribute('data-jsg-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'rise' || wanted === 'develop' || wanted === 'laydown') {
                        node.classList.add('jsg-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var index = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--jsg-reveal-delay', ((index % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('jsg-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('jsg-reveal-ready');
            }

            /* 11. Float guard. An infobox may run the length of an article, but
               an illustration belongs to its own section. When an image from
               one section would hang down into the next, the next heading
               clears it. */
            var FLOAT_SELECTOR = '.tright,.tleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.jsg-figure--right,.jsg-figure--left,.jsg-emblem--right,.jsg-emblem--left,' +
                '.jsg-texts--right,.jsg-strip--right,.jsg-note--right,.floatright,.floatleft';

            function floatSide(node) {
                if (node.matches('.tleft, figure.mw-halign-left, .jsg-figure--left, .jsg-emblem--left, .floatleft')) { return 'left'; }
                return 'right';
            }

            function runFloatGuard() {
                guardTimer = null;
                if (!JSG.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var headings = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .jsg-navbox, .jsg-card, .jsg-feature, .jsg-mp');
                });
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    box.classList.remove('jsg-clear-right', 'jsg-clear-left');
                });
                if (!floats.length) { return; }
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (fig) {
                        /* Only images that come before this heading in the page. */
                        if (!(fig.compareDocumentPosition(box) & 4)) { return; }
                        if (fig.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(fig) === 'left' ? 'jsg-clear-left' : 'jsg-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }

            function scheduleFloatGuard() {
                if (!JSG.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* 12. Image arrival: images still loading develop when ready. */
            function addImageArrival(scope) {
                if (!JSG.imageArrival || !isArticleView) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-jsg-img-ready')) { return; }
                    img.setAttribute('data-jsg-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('jsg-img-pending');
                    var done = false;
                    function arrive() {
                        if (done) { return; }
                        done = true;
                        img.classList.remove('jsg-img-pending');
                        img.classList.add('jsg-img-arrived');
                        img.removeEventListener('load', arrive);
                        img.removeEventListener('error', arrive);
                    }
                    img.addEventListener('load', arrive);
                    img.addEventListener('error', arrive);
                    /* Never leave an image invisible if the load event is missed. */
                    window.setTimeout(arrive, 4000);
                });
            }

            /* 13. The spotlight and tilt. */
            var SPOT_SELECTOR = '.jsg-card,.jsg-roster__item,.jsg-directory-tile,.jsg-feature,.jsg-episode,.jsg-spot,.jsg-tilt-on';
            /* Tilt is opt in (class jsg-tilt-on): a page should not wobble. */
            var TILT_SELECTOR = '.jsg-tilt-on';

            function resetTilts() {
                each(document.querySelectorAll('.jsg-tilt'), function (node) {
                    node.style.removeProperty('--jsg-rx');
                    node.style.removeProperty('--jsg-ry');
                    node.classList.remove('is-tilting');
                });
            }

            function addSpotlight(scope) {
                if (!finePointer || (!JSG.spotlight && !JSG.tilt)) { return; }
                each(scope.querySelectorAll(SPOT_SELECTOR), function (node) {
                    if (node.getAttribute('data-jsg-spot-ready')) { return; }
                    node.setAttribute('data-jsg-spot-ready', '1');
                    var canTilt = JSG.tilt && node.matches(TILT_SELECTOR) && !node.closest('.jsg-no-motion');
                    if (canTilt) { node.classList.add('jsg-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (JSG.spotlight) {
                            node.style.setProperty('--jsg-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--jsg-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            var ry = ((x / rect.width) - 0.5) * 7;
                            var rx = (0.5 - (y / rect.height)) * 5;
                            node.style.setProperty('--jsg-rx', rx.toFixed(2) + 'deg');
                            node.style.setProperty('--jsg-ry', ry.toFixed(2) + 'deg');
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
                        node.style.removeProperty('--jsg-rx');
                        node.style.removeProperty('--jsg-ry');
                    });
                });
            }

            /* 14. Counters: <span data-jsg-count="1000">1,000</span> */
            function addCounters(scope) {
                if (!JSG.counters) { return; }
                each(scope.querySelectorAll('[data-jsg-count]'), function (node) {
                    if (node.getAttribute('data-jsg-count-ready')) { return; }
                    node.setAttribute('data-jsg-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-jsg-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-jsg-decimals') || '0', 10) || 0;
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

            /* 15. Subtitles: a line types itself, once, the first time it is
               seen, the way a subtitle track does. A hidden copy carries the
               whole line for screen readers. */
            function addSubtitles(scope) {
                if (!JSG.subtitles) { return; }
                each(scope.querySelectorAll('.jsg-subtitle'), function (node) {
                    if (node.getAttribute('data-jsg-subtitle-ready')) { return; }
                    node.setAttribute('data-jsg-subtitle-ready', '1');
                    if (node.children.length) { return; }
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', '');
                        visible.setAttribute('aria-hidden', 'true');
                        var caret = element('span', 'jsg-subtitle__caret');
                        caret.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'jsg-sr-only', original);
                        node.style.minWidth = node.offsetWidth + 'px';
                        node.textContent = '';
                        node.appendChild(visible);
                        node.appendChild(caret);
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
                                }, 600);
                            }
                        }, step);
                    });
                });
            }

            /* 16. The on-air clock, on the reader's own time. It keeps the
               hour for the reader only and says what that hour is for in a
               broadcast schedule; the fiction keeps its own calendar. */
            var HOURS = [
                { from: 0, to: 2, phase: 'deadair', slot: 'After midnight', note: 'every frequency open and nobody on them' },
                { from: 2, to: 5, phase: 'deadair', slot: 'Dead air', note: 'the quietest stretch of tape on any reel' },
                { from: 5, to: 7, phase: 'dawn', slot: 'Sign-on', note: 'the test card fades and the first voice clears its throat' },
                { from: 7, to: 9, phase: 'day', slot: 'Morning show', note: 'call times, iced coffee, a van already idling' },
                { from: 9, to: 12, phase: 'day', slot: 'Late morning', note: 'rehearsal rooms filling, mirrors fogging' },
                { from: 12, to: 14, phase: 'day', slot: 'Midday', note: 'lunch eaten standing up between takes' },
                { from: 14, to: 18, phase: 'day', slot: 'Afternoon block', note: 'the long middle of a long schedule' },
                { from: 18, to: 21, phase: 'prime', slot: 'Prime time', note: 'every screen in the country facing the same way' },
                { from: 21, to: 24, phase: 'night', slot: 'Late show', note: 'when the other version of the story gets told' }
            ];
            function currentHour() {
                var hour = new Date().getHours();
                for (var i = 0; i < HOURS.length; i++) {
                    if (hour >= HOURS[i].from && hour < HOURS[i].to) { return HOURS[i]; }
                }
                return HOURS[0];
            }
            function updateOnAirClock(scope) {
                if (!JSG.onAirClock) { return; }
                var now = currentHour();
                var date = new Date();
                var minutes = date.getMinutes();
                var hourDeg = ((date.getHours() % 12) + minutes / 60) * 30;
                var minuteDeg = minutes * 6;
                each((scope || document).querySelectorAll('.jsg-clock'), function (node) {
                    node.setAttribute('data-jsg-phase', now.phase);
                    node.style.setProperty('--jsg-hour-deg', hourDeg.toFixed(1) + 'deg');
                    node.style.setProperty('--jsg-minute-deg', minuteDeg.toFixed(1) + 'deg');
                    var label = node.querySelector('.jsg-clock__label');
                    if (label && (!label.textContent.trim() || label.getAttribute('data-jsg-auto') === '1')) {
                        label.setAttribute('data-jsg-auto', '1');
                        label.textContent = '';
                        label.appendChild(element('b', '', now.slot));
                        label.appendChild(document.createTextNode(', ' + now.note));
                    }
                    node.setAttribute('role', 'img');
                    node.setAttribute('aria-label', 'Your hour: ' + now.slot + ', ' + now.note);
                });
                html.setAttribute('data-jsg-phase', now.phase);
            }

            /* Sign-off: once a day, in the first minute after midnight on the
               reader's own clock. */
            var signoffLine = null;
            function checkSignoff() {
                if (!JSG.signoff) { return; }
                var date = new Date();
                if (date.getHours() !== 0 || date.getMinutes() > 0) { return; }
                var stamp = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
                if (readStore(JSG.signoffKey) === stamp) { return; }
                writeStore(JSG.signoffKey, stamp);
                if (receiverApi) { receiverApi.say(receiverApi.channel(), 'signoff'); }
                each(document.querySelectorAll('.jsg-clock'), function (node) {
                    node.classList.remove('is-signing-off');
                    void node.offsetWidth;
                    node.classList.add('is-signing-off');
                    window.setTimeout(function () { node.classList.remove('is-signing-off'); }, 6200);
                });
                if (!motionAllowed()) { return; }
                if (!signoffLine) {
                    signoffLine = element('div', 'jsg-signoff');
                    signoffLine.setAttribute('aria-hidden', 'true');
                    document.body.appendChild(signoffLine);
                }
                html.classList.add('jsg-signoff');
                window.setTimeout(function () { html.classList.remove('jsg-signoff'); }, 6400);
            }

            /* 17. Parallax: data-jsg-parallax="0.15" drifts an element as you scroll. */
            function collectParallax(scope) {
                if (!JSG.parallax) { return; }
                each(scope.querySelectorAll('[data-jsg-parallax]'), function (node) {
                    if (node.getAttribute('data-jsg-parallax-ready')) { return; }
                    node.setAttribute('data-jsg-parallax-ready', '1');
                    var factor = parseFloat(node.getAttribute('data-jsg-parallax'));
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

            /* 18. The atmosphere. One canvas, behind the page frame, kept faint
               and slow so it never competes with the reading.
               MUTE: fine rain falling through a cold light, a little cyan dust
               that brightens where the pointer passes, and now and then a pair
               of headlights sweeping the far wall.
               REVERB: warm motes rising in studio light, and the decay rings of
               a note opening wherever the reader clicks, and sometimes on their
               own. Left in standby, the light lowers. */
            function createAtmosphere() {
                var canvas = element('canvas', 'jsg-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var state = {
                    canvas: canvas,
                    ctx: ctx,
                    motes: [],
                    drops: [],
                    rings: [],
                    sweep: null,
                    nextSweep: 600,
                    nextRing: 500,
                    width: 0,
                    height: 0,
                    ratio: 1,
                    running: false,
                    frameId: 0,
                    last: 0,
                    mute: true,
                    dim: 0
                };

                function rand(min, max) { return min + Math.random() * (max - min); }

                function makeMote(mute) {
                    return {
                        x: rand(0, state.width),
                        y: rand(0, state.height),
                        r: mute ? rand(0.6, 1.6) : rand(0.7, 1.9),
                        vx: rand(-0.05, 0.06),
                        vy: mute ? rand(-0.04, 0.04) : rand(-0.12, -0.03),
                        phase: rand(0, Math.PI * 2),
                        speed: rand(0.008, 0.02)
                    };
                }
                function makeDrop(anywhere) {
                    return {
                        x: rand(-40, state.width + 40),
                        y: anywhere ? rand(0, state.height) : rand(-60, -10),
                        len: rand(10, 26),
                        vy: rand(5, 9),
                        a: rand(0.04, 0.12)
                    };
                }
                function populate() {
                    var area = state.width * state.height;
                    var motes = state.mute ?
                        Math.max(14, Math.min(34, Math.round(area / 42000))) :
                        Math.max(18, Math.min(44, Math.round(area / 32000)));
                    var drops = state.mute ? Math.max(40, Math.min(110, Math.round(area / 16000))) : 0;
                    state.motes = [];
                    state.drops = [];
                    state.rings = [];
                    state.sweep = null;
                    for (var i = 0; i < motes; i++) { state.motes.push(makeMote(state.mute)); }
                    for (var j = 0; j < drops; j++) { state.drops.push(makeDrop(true)); }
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
                    var mute = isMute();
                    if (mute !== state.mute) {
                        state.mute = mute;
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
                        if (near < 22500) { a += (1 - near / 22500) * 0.3; }
                        a *= 1 - state.dim * 0.5;
                        ctx.fillStyle = 'rgba(' + rgb + ',' + Math.max(0, a).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                function drawMute(delta) {
                    var g;
                    var target = html.classList.contains('jsg-idle') ? 1 : 0;
                    state.dim += (target - state.dim) * 0.01 * delta;
                    /* A cold light, high and to the left, like a street lamp. */
                    g = ctx.createRadialGradient(state.width * 0.1, state.height * 0.02, 0, state.width * 0.1, state.height * 0.02, state.width * 0.5);
                    g.addColorStop(0, 'rgba(79,201,196,' + (0.07 * (1 - state.dim * 0.6)).toFixed(3) + ')');
                    g.addColorStop(1, 'rgba(79,201,196,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    /* A rose bleed low on the right, from a sign out of frame. */
                    g = ctx.createRadialGradient(state.width * 0.95, state.height * 1.05, 0, state.width * 0.95, state.height * 1.05, state.width * 0.4);
                    g.addColorStop(0, 'rgba(240,34,113,0.08)');
                    g.addColorStop(1, 'rgba(240,34,113,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    /* Rain, slanting slightly with the wind. */
                    ctx.lineWidth = 1;
                    for (var i = 0; i < state.drops.length; i++) {
                        var d = state.drops[i];
                        d.y += d.vy * delta;
                        d.x += 0.9 * delta;
                        if (d.y > state.height + 30) {
                            state.drops[i] = makeDrop(false);
                            continue;
                        }
                        ctx.strokeStyle = 'rgba(190,226,230,' + (d.a * (1 - state.dim * 0.5)).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.moveTo(d.x, d.y);
                        ctx.lineTo(d.x - d.len * 0.14, d.y - d.len);
                        ctx.stroke();
                    }
                    drawMotes(delta, '127,224,219', 0.16, 0.1);
                    /* Headlights across the far wall, rarely. */
                    state.nextSweep -= delta;
                    if (!state.sweep && state.nextSweep <= 0) {
                        var leftToRight = Math.random() < 0.5;
                        state.sweep = {
                            x: leftToRight ? -state.width * 0.3 : state.width * 1.3,
                            y: rand(state.height * 0.55, state.height * 0.9),
                            vx: (leftToRight ? 1 : -1) * rand(9, 13),
                            life: 0
                        };
                    }
                    if (state.sweep) {
                        var s = state.sweep;
                        s.life += delta;
                        s.x += s.vx * delta;
                        var reach = state.width * 0.28;
                        g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, reach);
                        g.addColorStop(0, 'rgba(255,244,222,' + (0.07 * (1 - state.dim)).toFixed(3) + ')');
                        g.addColorStop(1, 'rgba(255,244,222,0)');
                        ctx.fillStyle = g;
                        ctx.fillRect(0, 0, state.width, state.height);
                        if (s.x < -state.width * 0.4 || s.x > state.width * 1.4) {
                            state.sweep = null;
                            state.nextSweep = rand(500, 1100);
                        }
                    }
                }
                function addRing(x, y, strength) {
                    if (state.rings.length > 8) { state.rings.shift(); }
                    state.rings.push({ x: x, y: y, r: 0, life: 0, max: rand(90, 160) * (strength || 1) });
                }
                function drawReverb(delta) {
                    var g = ctx.createLinearGradient(0, 0, state.width * 0.55, state.height * 0.85);
                    g.addColorStop(0, 'rgba(255,238,200,0.18)');
                    g.addColorStop(0.5, 'rgba(255,238,200,0.05)');
                    g.addColorStop(1, 'rgba(255,238,200,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width, state.height);
                    state.dim = 0;
                    drawMotes(delta, '130,101,29', 0.18, 0.09);
                    state.nextRing -= delta;
                    if (state.nextRing <= 0) {
                        addRing(rand(state.width * 0.05, state.width * 0.95), rand(state.height * 0.1, state.height * 0.9), 0.8);
                        state.nextRing = rand(600, 1200);
                    }
                    for (var i = state.rings.length - 1; i >= 0; i--) {
                        var ring = state.rings[i];
                        ring.life += delta;
                        var t = Math.min(1, ring.life / 110);
                        var eased = 1 - Math.pow(1 - t, 3);
                        for (var k = 0; k < 3; k++) {
                            var echo = Math.max(0, eased - k * 0.16);
                            if (echo <= 0) { continue; }
                            var alpha = (1 - t) * (0.34 - k * 0.09);
                            ctx.strokeStyle = 'rgba(' + (k === 0 ? '99,36,56' : '130,101,29') + ',' + Math.max(0, alpha).toFixed(3) + ')';
                            ctx.lineWidth = k === 0 ? 1.4 : 1;
                            ctx.beginPath();
                            ctx.arc(ring.x, ring.y, ring.max * echo, 0, Math.PI * 2);
                            ctx.stroke();
                        }
                        if (t >= 1) { state.rings.splice(i, 1); }
                    }
                }
                function step(now) {
                    if (!state.running) { return; }
                    state.frameId = window.requestAnimationFrame(step);
                    if (document.hidden) { return; }
                    if (now - state.last < 40) { return; } /* about twenty five frames a second */
                    var delta = state.last ? Math.min(3, (now - state.last) / 16.7) : 1;
                    state.last = now;
                    ctx.clearRect(0, 0, state.width, state.height);
                    if (state.mute) { drawMute(delta); } else { drawReverb(delta); }
                }
                state.start = function () {
                    if (state.running) { return; }
                    if (!canvas.parentNode) { document.body.insertBefore(canvas, document.body.firstChild); }
                    resize();
                    state.mute = isMute();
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
                state.ring = function (x, y) {
                    if (!state.running || state.mute) { return; }
                    addRing(x, y, 1);
                };
                state.readTheme = readTheme;
                return state;
            }

            function atmosphereWanted() {
                return JSG.atmosphere && motionAllowed() &&
                    mw.config.get('wgAction') === 'view' &&
                    window.innerWidth >= JSG.atmosphereMinWidth;
            }
            function startAtmosphere() {
                if (!atmosphereWanted()) { return; }
                if (!atmosphere) { atmosphere = createAtmosphere(); }
                if (atmosphere) { atmosphere.start(); }
            }
            function stopAtmosphere() {
                if (atmosphere) { atmosphere.stop(); }
            }

            /* 19. Threads, series and frequencies. A page wears the thread
               named by a marker on the page, by its infobox theme, or by its
               categories; otherwise it stays on its theme's own series. It
               learns its series (MUTE, REVERB or both) and its frequency
               (the navigation wing it belongs to) the same way. */
            var THREADS = ['mute', 'reverb', 'crossover', 'rivelle', 'noxix', 'underworld', 'law', 'killer', 'archive',
                'gwisin', 'kiil', 'rae', 'seoyun', 'sable', 'taehyeon', 'dojun', 'vesper', 'kix', 'raze', 'revv', 'hush'];
            var WING_LABEL = {
                characters: 'Characters', locations: 'Locations', factions: 'Factions',
                lore: 'Lore', archive: 'The Archive'
            };
            var WING_RULES = [
                [/(^|\|)characters?(\||$)|characters\b|famil(y|ies)\b|household|members\b/, 'characters'],
                [/locations?\b|places?\b|districts?\b|neighbou?rhoods?\b|cities\b|\bcity\b|buildings?\b|venues?\b|seoul|bucheon/, 'locations'],
                [/organi[sz]ations?\b|gangs?\b|syndicates?\b|underworld|mumyeonghoe|agenc(y|ies)\b|companies\b|groups?\b|rivelle|noxix|police|law enforcement|fandoms?\b/, 'factions'],
                [/lore\b|series\b|chapters?\b|episodes?\b|events?\b|timeline|chronolog|glossary|concepts?\b|mysteries\b|\bmute\b|\breverb\b|crossovers?\b/, 'lore']
            ];
            function categoryText() {
                return (mw.config.get('wgCategories') || []).join('|').toLowerCase();
            }
            function inferSeries() {
                var cats = categoryText();
                var mute = /(^|\|)mute(\||$| )/.test(cats);
                var reverb = /(^|\|)reverb(\||$| )/.test(cats);
                if (/crossover/.test(cats) || (mute && reverb)) { return 'crossover'; }
                if (mute) { return 'mute'; }
                if (reverb) { return 'reverb'; }
                return null;
            }
            function inferThread() {
                var marked = document.querySelector('.page-content [data-jsg-thread]');
                if (marked) {
                    var named = (marked.getAttribute('data-jsg-thread') || '').toLowerCase();
                    if (THREADS.indexOf(named) !== -1) { return named; }
                }
                var box = document.querySelector('.page-content .portable-infobox[class*="pi-theme-"]');
                if (box) {
                    var match = /pi-theme-(\w+)/.exec(box.className);
                    if (match && THREADS.indexOf(match[1]) !== -1) { return match[1]; }
                    if (match && match[1] === 'viva') { return 'rae'; }
                }
                var cats = categoryText();
                if (/idol killer/.test(cats)) { return 'killer'; }
                if (/mumyeonghoe|underworld/.test(cats)) { return 'underworld'; }
                if (/police|law enforcement/.test(cats)) { return 'law'; }
                if (/rivelle/.test(cats)) { return 'rivelle'; }
                if (/noxix/.test(cats)) { return 'noxix'; }
                return inferSeries();
            }
            function inferWing() {
                var marked = document.querySelector('.page-content [data-jsg-wing]');
                if (marked) {
                    var named = (marked.getAttribute('data-jsg-wing') || '').toLowerCase();
                    if (WING_LABEL[named]) { return named; }
                }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns !== 0 && ns !== 14) { return 'archive'; }
                var text = categoryText() + '|' + (ns === 14 ? String(mw.config.get('wgTitle')).toLowerCase() : '');
                for (var i = 0; i < WING_RULES.length; i++) {
                    if (WING_RULES[i][0].test(text)) { return WING_RULES[i][1]; }
                }
                return 'archive';
            }
            function setThreadAndWing() {
                var thread = inferThread();
                if (thread) {
                    html.setAttribute('data-jsg-thread', thread);
                } else {
                    html.removeAttribute('data-jsg-thread');
                }
                var series = inferSeries();
                if (series) {
                    html.setAttribute('data-jsg-series', series);
                } else {
                    html.removeAttribute('data-jsg-series');
                }
                wing = inferWing();
                html.setAttribute('data-jsg-wing', wing);
            }

            /* The Receiver's home channel for this page. */
            var CHANNEL_ORDER = ['static', 'echo', 'desk', 'backstage', 'alley'];
            function inferChannel() {
                var marked = document.querySelector('.page-content [data-jsg-channel]');
                if (marked) {
                    var named = (marked.getAttribute('data-jsg-channel') || '').toLowerCase();
                    if (CHANNEL_ORDER.indexOf(named) !== -1) { return named; }
                }
                var ns = Number(mw.config.get('wgNamespaceNumber'));
                if (ns === -1 || ns === 4 || ns === 8 || ns === 10 || ns === 828) { return 'desk'; }
                var series = html.getAttribute('data-jsg-series');
                var thread = html.getAttribute('data-jsg-thread');
                if (thread === 'underworld' || thread === 'killer' || thread === 'law') { return 'alley'; }
                if (thread === 'rivelle' || thread === 'noxix') { return 'backstage'; }
                if (wing === 'locations') { return 'alley'; }
                if (wing === 'lore') { return 'desk'; }
                if (series === 'mute') { return 'static'; }
                if (series === 'reverb') { return 'echo'; }
                return isMute() ? 'static' : 'echo';
            }

            /* 20. The navigation tabs. Each learns its color and call sign. */
            var NAV_RULES = [
                [/\bcharacters?\b|\bpeople\b|\bcast\b/i, 'characters', 'Faces, and the names behind them'],
                [/\blocations?\b|\bplaces?\b|\bseoul\b|\bcity\b|\bworld\b/i, 'locations', 'Seoul, after the lights go off'],
                [/\bfactions?\b|\bgangs?\b|\borgani[sz]ations?\b|\bunderworld\b|\bgroups?\b/i, 'factions', 'Who answers to whom'],
                [/\blore\b|\bseries\b|\bstor(y|ies)\b|\bhistory\b|\btimeline\b/i, 'lore', 'What stays after the light'],
                [/\bexplore\b|\bcommunity\b/i, 'explore', 'Turn the dial']
            ];
            function tagWings() {
                if (!JSG.wings) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > .wds-tabs__tab, .community-navigation .wds-tabs > .wds-tabs__tab'), function (tab) {
                    if (tab.getAttribute('data-jsg-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').trim();
                    for (var i = 0; i < NAV_RULES.length; i++) {
                        if (NAV_RULES[i][0].test(text)) {
                            tab.setAttribute('data-jsg-wing', NAV_RULES[i][1]);
                            tab.setAttribute('data-jsg-motto', NAV_RULES[i][2]);
                            return;
                        }
                    }
                });
            }

            /* 21. The filed sign beside the wordmark. */
            function addFiledSign() {
                if (!JSG.filedSign || document.querySelector('.jsg-filed')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var sign = element('span', 'jsg-filed');
                sign.setAttribute('data-jsg-wing', wing);
                sign.setAttribute('role', 'img');
                sign.setAttribute('aria-label', 'This page is filed under ' + WING_LABEL[wing]);
                sign.title = 'Filed under ' + WING_LABEL[wing];
                var lamp = element('span', 'jsg-filed__lamp');
                lamp.setAttribute('aria-hidden', 'true');
                sign.appendChild(lamp);
                sign.appendChild(element('span', 'jsg-filed__name', WING_LABEL[wing]));
                host.appendChild(sign);
            }

            /* 34. Wordmark and banner fallbacks. If the wordmark file has not
               been uploaded, the community name shows as lettering instead.
               On the Main Page, if the banner is missing, html.jsg-no-banner
               lets Mainpage.css draw its own stand-in. */
            function probeImage(file, missingClass) {
                var probe = new window.Image();
                probe.onerror = function () { html.classList.add(missingClass); };
                probe.src = mw.util.getUrl('Special:FilePath/' + file);
            }
            function checkWordmark() {
                if (!JSG.wordmarkCheck) { return; }
                probeImage(JSG.wordmarkFile, 'jsg-no-wordmark');
                if (document.querySelector('.jsg-mp-banner')) {
                    probeImage(JSG.bannerFile, 'jsg-no-banner');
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
                var last = parseInt(readStore(JSG.visitKey) || '0', 10);
                var now = Date.now();
                if (last && !isNaN(last)) {
                    visitInfo.first = false;
                    visitInfo.days = Math.floor((now - last) / 86400000);
                }
                writeStore(JSG.visitKey, String(now));
            }

            function fillLine(text) {
                var hour = new Date().getHours();
                var daypart = hour < 12 ? 'morning' : (hour < 18 ? 'afternoon' : 'evening');
                var counter = document.querySelector('.page-counter__value');
                var values = {
                    words: readingStats.words.toLocaleString(),
                    minutes: String(readingStats.minutes),
                    days: String(visitInfo.days || 0),
                    slot: currentHour().slot.toLowerCase(),
                    daypart: daypart,
                    pages: counter ? counter.textContent.trim() : 'a great many'
                };
                return text.replace(/\{(\w+)\}/g, function (all, name) {
                    return Object.prototype.hasOwnProperty.call(values, name) ? values[name] : all;
                });
            }

            /* 22. The Receiver. Five channels, each in its own manner. {tokens}
               are filled live. These lines are atmosphere. They speak about
               silence, sound, records, the business of being watched and the
               city at night, and they assert nothing about the fiction. */
            var CHANNELS = {
                'static': {
                    name: 'Static', tab: 'Static', freq: '88.1', tag: 'Where the words should be',
                    greet: [
                        'Nothing on this channel. Listen anyway. Silence has a grain to it, if you hold still long enough.',
                        'Good {daypart}. About {minutes} minutes of reading here, and somewhere in them, a sentence nobody said out loud.',
                        'Static is not empty. It is every station at once, too quiet to tell apart.'
                    ],
                    idle: ['You went quiet. That is allowed here. This channel was built for it.'],
                    back: ['{days} days off the air, and you found the frequency again. Most people never do.'],
                    end: ['That was the last line. What it left out will stay with you longer than what it said.'],
                    fast: ['Slow down. On this channel the important part is usually the gap between two lines.'],
                    night: ['Past midnight the dial goes soft. Things carry further when no one is talking.'],
                    light: ['Morning bleeds into the signal. Even silence sounds different in daylight.'],
                    dark: ['There. The lights are down, and you can hear what the room was doing all along.'],
                    summon: ['Static. You can talk. This side mostly listens.'],
                    signoff: ['Twelve. The broadcast ends, the carrier wave keeps going, and the line across the screen goes thin and bright and stays.'],
                    ambient: [
                        'Some people speak with their voices. Some with their hands. Some with a pen they keep in an inside pocket. Some by not leaving.',
                        'The loudest thing in a room is often the person who has not said anything yet.',
                        'A promise kept in silence weighs exactly what a spoken one does. It is only harder to prove.',
                        'Every recording begins with a few seconds of nothing. Engineers call it room tone. Nobody listens to it twice, and it is the most honest part of the tape.',
                        'Not every quiet person is keeping a secret. Some of them are keeping someone else’s.'
                    ]
                },
                echo: {
                    name: 'Echo', tab: 'Echo', freq: '97.7', tag: 'What stays after the note',
                    greet: [
                        'Good {daypart}. Something on this page is still ringing. Give it a moment.',
                        'A note does not stop when the singer does. It goes on into the walls, and the walls keep a little of it.',
                        'About {words} words here. Read them once and they will come back to you later, slightly changed. That is the whole idea.'
                    ],
                    idle: ['Rest. The room is still humming from the last thing you read.'],
                    back: ['{days} days, and the echo was still here when you came back. They usually are.'],
                    end: ['The page is finished. Listen for a second. That is what it sounds like when something lingers.'],
                    fast: ['Too fast. An echo needs room to land, and you keep leaving before it does.'],
                    night: ['Late sessions sound different. Tired voices are more honest, and the tape knows it.'],
                    light: ['Daylight through the booth glass. Good light for a first take.'],
                    dark: ['Lights off in the studio. Now the meters are the only thing glowing, and meters do not flatter anyone.'],
                    summon: ['Echo. Say something and I will hand it back to you, softer.'],
                    signoff: ['Midnight. The last session ends. The microphone stays live for a second after, out of habit.'],
                    ambient: [
                        'Reverb is not the sound. It is the room answering.',
                        'A voice can be technically perfect and tell you nothing. The good ones crack exactly where they mean to.',
                        'Every song has a breath in it somewhere that the engineer chose to leave in.',
                        'You can tell how big a room is by how long a note takes to die in it. People are the same.',
                        'Harmony is two people agreeing to be slightly wrong in the same direction.'
                    ]
                },
                desk: {
                    name: 'Night Desk', tab: 'Desk', freq: '101.3', tag: 'Records, labels, the late shift',
                    greet: [
                        'Night desk. Canon on the left, open questions on the right, and the protected files in the drawer nobody opens.',
                        'This page holds about {words} words. Some of them are settled. Read the labels before you quote any of them.',
                        'The archive runs to {pages} pages tonight. Every one is subject to revision, which is what makes them worth keeping.'
                    ],
                    idle: ['Take your time. Records do not go anywhere. That is their entire job.'],
                    back: ['{days} days since your last visit. Entries change. Check the labels again before you trust your memory.'],
                    end: ['End of entry. If something here contradicts something elsewhere, report it. Do not fix it quietly.'],
                    fast: ['Skimming is how a guess becomes a fact by accident. The labels are there for a reason.'],
                    night: ['The late shift. Fewer people, more questions, and the copier still warm.'],
                    light: ['Morning, and the filing starts again. Daylight is good for noticing what was written in pencil.'],
                    dark: ['Night. The desk lamp is the only light on the floor, and it is pointed at the file.'],
                    summon: ['Night desk. Which file?'],
                    signoff: ['Midnight. The desk logs the time, initials it, and goes on working.'],
                    ambient: [
                        'An absence of information is not permission to invent it.',
                        'Every event has at least three dates: when it happened, when anyone found out, and when it was finally told.',
                        'A protected file is not a missing file. It is a door someone chose to leave closed.',
                        'Superseded entries are never thrown away. They are kept, so anyone can see what changed and when.',
                        'What a character knows and what a reader knows are kept in separate ledgers. Do not let the ink run between them.'
                    ]
                },
                backstage: {
                    name: 'Backstage', tab: 'Stage', freq: '104.9', tag: 'Call times and camera lights',
                    greet: [
                        'Good {daypart}. Call time was an hour ago. Somewhere a van is idling with the heater on.',
                        'Every face in this archive has been photographed more times than it has been understood.',
                        '{minutes} minutes of reading. In this business that is a whole interview, and about as revealing.'
                    ],
                    idle: ['Take five. Everyone backstage is on their phone anyway.'],
                    back: ['{days} days away. In this industry that is a comeback cycle. Welcome back.'],
                    end: ['That is a wrap on this page. The cameras stop. The people do not.'],
                    fast: ['Easy. You are scrolling like a schedule that has run forty minutes over.'],
                    night: ['After midnight the dressing rooms empty and the real conversations start in the parking garage.'],
                    light: ['Morning light. Good for photographs, hard on anyone who slept three hours.'],
                    dark: ['Stage lights down. Now you can see the faces in the wings.'],
                    summon: ['Backstage. Keep your voice down, the microphones are still hot.'],
                    signoff: ['Twelve. The broadcast signs off, and the people who were on it finally get to stop smiling.'],
                    ambient: [
                        'A stage name is a door that only opens outward.',
                        'Being recognized by a million strangers and known by three friends is not a contradiction. It is a schedule.',
                        'Fans keep the lights on. A few of them also keep notes on where you sleep. The business teaches you to love the first and watch for the second.',
                        'Every comeback has a version that was cut in the edit. Ask anyone who was in the room.',
                        'The camera finds the center of a group in half a second. It takes years to learn what the center is carrying.'
                    ]
                },
                alley: {
                    name: 'Alley', tab: 'Alley', freq: '106.5', tag: 'The city, off the record',
                    greet: [
                        'Good {daypart}. Wet asphalt, a vending machine humming, and somebody’s motorcycle ticking as it cools at the corner.',
                        'The city looks different from the ground. Slower. Less interested in you.',
                        'About {minutes} minutes in this part of town. Keep to the light and know where the exits are.'
                    ],
                    idle: ['Standing still in an alley is how you notice the alley noticing you.'],
                    back: ['{days} days gone. The streets did not miss you. They do not miss anyone.'],
                    end: ['End of the street. There is always another one around the corner, worse lit.'],
                    fast: ['Running? Out here that makes people look.'],
                    night: ['Late. The convenience store is the only lit window on the block, and the clerk has seen everything.'],
                    light: ['Daylight. The same alleys, every one of them pretending it was never anything else.'],
                    dark: ['Night again. The city puts its real face back on.'],
                    summon: ['Alley. Talk quietly. Sound carries off these walls.'],
                    signoff: ['Midnight. Taxis light their roof signs. The city’s night shift clocks in.'],
                    ambient: [
                        'A reputation is a story people tell so they never have to meet you.',
                        'In some rooms the most dangerous person is the calmest one.',
                        'Rain is good for secrets. It washes the street and keeps the witnesses indoors.',
                        'Every neighborhood has one shop that stays open too late for any honest reason.',
                        'Loyalty out here is not a feeling. It is a debt with a long memory.'
                    ]
                }
            };

            function buildReceiver() {
                if (!JSG.receiver || receiverApi || mw.config.get('wgAction') !== 'view') { return; }
                var channel = homeChannel;
                var shell = element('div', 'jsg-receiver is-closed');
                shell.setAttribute('data-channel', channel);
                var panelId = 'jsg-receiver-panel';
                var panel = element('div', 'jsg-receiver__panel');
                panel.id = panelId;
                panel.setAttribute('role', 'region');
                panel.setAttribute('aria-label', 'The Receiver, five channels');
                var head = element('div', 'jsg-receiver__head');
                var ident = element('div', 'jsg-receiver__ident');
                var channelLabel = element('span', 'jsg-receiver__channel');
                var tagLabel = element('span', 'jsg-receiver__tagline');
                ident.appendChild(channelLabel);
                ident.appendChild(tagLabel);
                head.appendChild(ident);
                var freq = element('span', 'jsg-receiver__freq');
                freq.setAttribute('aria-hidden', 'true');
                head.appendChild(freq);
                var dial = element('div', 'jsg-receiver__dial');
                dial.setAttribute('role', 'group');
                dial.setAttribute('aria-label', 'Choose a channel');
                var tabButtons = {};
                CHANNEL_ORDER.forEach(function (key) {
                    var tab = element('button', 'jsg-receiver__tab', CHANNELS[key].tab);
                    tab.type = 'button';
                    tab.setAttribute('data-channel', key);
                    tab.title = CHANNELS[key].name + ', ' + CHANNELS[key].freq;
                    tab.addEventListener('click', function () { tune(key, 'summon'); });
                    dial.appendChild(tab);
                    tabButtons[key] = tab;
                });
                var log = element('div', 'jsg-receiver__log');
                log.setAttribute('aria-live', 'off');
                var controls = element('div', 'jsg-receiver__controls');
                function control(text, title) {
                    var b = element('button', 'jsg-receiver__button', text);
                    b.type = 'button';
                    b.title = title;
                    controls.appendChild(b);
                    return b;
                }
                var quietButton = control('Quiet', 'Stop the channels from speaking on their own');
                var freezeButton = control('Freeze', 'Turn the animations off');
                var shieldButton = control('Shield', 'Make every spoiler panel ask twice before it opens');
                var closeButton = control('Close', 'Close the Receiver');
                panel.appendChild(head);
                panel.appendChild(dial);
                panel.appendChild(log);
                panel.appendChild(controls);
                var unit = element('button', 'jsg-receiver__unit');
                unit.type = 'button';
                unit.setAttribute('aria-controls', panelId);
                unit.setAttribute('aria-expanded', 'false');
                var screen = element('span', 'jsg-receiver__screen');
                screen.setAttribute('aria-hidden', 'true');
                unit.appendChild(screen);
                unit.appendChild(element('span', 'jsg-receiver__badge'));
                shell.appendChild(panel);
                shell.appendChild(unit);
                document.body.appendChild(shell);

                var queue = [];
                var writing = false;
                var murmurCount = 0;
                var quiet = readStore(JSG.quietKey) === '1';

                function renderChannel() {
                    var c = CHANNELS[channel];
                    shell.setAttribute('data-channel', channel);
                    html.setAttribute('data-jsg-channel', channel);
                    channelLabel.textContent = c.name;
                    tagLabel.textContent = c.tag;
                    freq.textContent = c.freq;
                    CHANNEL_ORDER.forEach(function (key) {
                        tabButtons[key].setAttribute('aria-pressed', key === channel ? 'true' : 'false');
                    });
                    unit.title = 'The Receiver: ' + c.name + ', ' + c.freq;
                    unit.setAttribute('aria-label', (shell.classList.contains('is-closed') ? 'Open' : 'Close') +
                        ' the Receiver. Tuned to ' + c.name + '.');
                }
                function renderControls() {
                    var still = html.classList.contains('jsg-still');
                    var shielded = html.classList.contains('jsg-shield');
                    freezeButton.textContent = still ? 'Play' : 'Freeze';
                    freezeButton.title = still ? 'Turn the animations back on' : 'Turn the animations off';
                    freezeButton.setAttribute('aria-pressed', still ? 'true' : 'false');
                    quietButton.textContent = quiet ? 'Unmute' : 'Quiet';
                    quietButton.setAttribute('aria-pressed', quiet ? 'true' : 'false');
                    shieldButton.textContent = shielded ? 'Shield on' : 'Shield';
                    shieldButton.setAttribute('aria-pressed', shielded ? 'true' : 'false');
                }
                function setClosed(closed, remember) {
                    shell.classList.toggle('is-closed', closed);
                    if (!closed) { shell.classList.remove('is-dimmed'); shell.classList.remove('has-word'); }
                    unit.setAttribute('aria-expanded', closed ? 'false' : 'true');
                    if (remember) { writeStore(JSG.receiverKey, closed ? 'closed' : 'open'); }
                    renderChannel();
                }
                function trimLog() {
                    while (log.children.length > 14) { log.removeChild(log.firstChild); }
                }
                function writeNext() {
                    if (writing || !queue.length) { return; }
                    writing = true;
                    var item = queue.shift();
                    var line = element('p', 'jsg-receiver__line jsg-receiver__line--' + item.channel);
                    var who = element('span', 'jsg-receiver__who', CHANNELS[item.channel].name + ' · ' + CHANNELS[item.channel].freq);
                    var text = element('span', 'jsg-receiver__text');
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
                    var speaker = CHANNELS[who] ? who : channel;
                    opts = opts || {};
                    if (opts.murmur && (quiet || murmurCount >= JSG.murmurPerPage)) { return; }
                    if (opts.murmur) { murmurCount++; }
                    var raw = opts.text || pick(CHANNELS[speaker][kind]);
                    if (!raw) { return; }
                    queue.push({ channel: speaker, text: fillLine(raw) });
                    writeNext();
                }
                function tune(next, kind) {
                    channel = CHANNELS[next] ? next : CHANNEL_ORDER[(CHANNEL_ORDER.indexOf(channel) + 1) % CHANNEL_ORDER.length];
                    renderChannel();
                    say(channel, kind || 'summon');
                }

                unit.addEventListener('click', function () {
                    setClosed(!shell.classList.contains('is-closed'), true);
                });
                closeButton.addEventListener('click', function () { setClosed(true, true); unit.focus(); });
                quietButton.addEventListener('click', function () {
                    quiet = !quiet;
                    writeStore(JSG.quietKey, quiet ? '1' : '0');
                    renderControls();
                    say(channel, 'summon', { text: quiet ? 'Understood. The channels will speak only when spoken to.' : 'Back on the air. You will hear from us now and then.' });
                });
                freezeButton.addEventListener('click', function () {
                    setStillness(!html.classList.contains('jsg-still'));
                });
                shieldButton.addEventListener('click', function () {
                    var on = !html.classList.contains('jsg-shield');
                    html.classList.toggle('jsg-shield', on);
                    writeStore(JSG.shieldKey, on ? '1' : '0');
                    renderControls();
                    say('desk', 'summon', { text: on ?
                        'Shield on. Every spoiler panel will ask twice before it opens, and censor bars stay down until you lift them.' :
                        'Shield off. The bars lift on a touch again. Read ahead at your own risk.' });
                });
                shell.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && !shell.classList.contains('is-closed')) {
                        setClosed(true, true);
                        unit.focus();
                    }
                });

                /* The Receiver opens only if the reader left it open last time,
                   so it never covers an infobox or an image uninvited. */
                var stored = readStore(JSG.receiverKey);
                var wide = window.innerWidth > 720;
                renderChannel();
                renderControls();
                if (wide && stored === 'open') { setClosed(false, false); }

                /* The closed unit dims and shrinks whenever it sits over an
                   infobox or an image, until it is touched. */
                function dodge() {
                    if (!shell.classList.contains('is-closed') || !document.elementsFromPoint) {
                        shell.classList.remove('is-dimmed');
                        return;
                    }
                    var rect = unit.getBoundingClientRect();
                    var points = [[rect.left + 4, rect.top + rect.height / 2], [rect.left + rect.width / 2, rect.top + 6], [rect.left + rect.width / 2, rect.bottom - 4]];
                    var covered = points.some(function (pt) {
                        return document.elementsFromPoint(pt[0], pt[1]).some(function (node) {
                            if (shell.contains(node)) { return false; }
                            return node.tagName === 'IMG' || !!(node.closest && node.closest('.portable-infobox, .jsg-figure, figure, .thumb, .jsg-emblem, .jsg-texts, .jsg-strip, .jsg-appeal, .jsg-note'));
                        });
                    });
                    shell.classList.toggle('is-dimmed', covered);
                }

                /* Fandom keeps its own floating buttons and toolbars in the lower
                   right corner, and adds them late. The Receiver looks at what is
                   fixed in that corner and rises above it, so the two never
                   stack. It looks again when the window changes size or Fandom
                   adds something to the page. */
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
                                if (!fixed || fixed.classList.contains('jsg-ambient') || fixed.classList.contains('jsg-rewind') || fixed.classList.contains('jsg-tape')) { continue; }
                                var rect = fixed.getBoundingClientRect();
                                if (rect.height <= 0 || rect.height > h * 0.5 || rect.bottom < h - 160) { continue; }
                                lift = Math.max(lift, Math.ceil(h - rect.top) + 10);
                            }
                        }
                    }
                    shell.style.setProperty('--jsg-receiver-lift', Math.min(lift, 220) + 'px');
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

                receiverApi = {
                    dodge: dodge,
                    say: say,
                    tune: tune,
                    channel: function () { return channel; },
                    open: function () { setClosed(false, false); },
                    renderControls: renderControls
                };
            }

            function greetReader() {
                if (!receiverApi) { return; }
                var now = currentHour();
                var first = isMute() ? 'static' : 'echo';
                if (visitInfo.first) {
                    receiverApi.say(first, 'greet', { text: 'First time on this frequency? Turn the dial slowly. Everything here was said twice: once out loud, and once in the dark.' });
                    if (homeChannel !== first) {
                        window.setTimeout(function () { receiverApi.say(homeChannel, 'greet'); }, 2800);
                    }
                    return;
                }
                if (visitInfo.days >= 2) {
                    receiverApi.say(homeChannel, 'back');
                } else if (now.phase === 'deadair' && Math.random() < 0.5) {
                    receiverApi.say(homeChannel, 'night');
                } else {
                    receiverApi.say(homeChannel, 'greet');
                }
                if (isArticleView && readingStats.words > 700 && homeChannel !== 'desk') {
                    window.setTimeout(function () {
                        receiverApi.say('desk', 'greet', { murmur: true, text: 'For the record, this entry runs about {words} words, roughly {minutes} minutes of your {daypart}.' });
                    }, 9000);
                }
            }

            /* Unprompted murmurs, now and then, never in standby. */
            var murmurTimer = null;
            function scheduleMurmur() {
                if (!receiverApi) { return; }
                if (murmurTimer) { window.clearTimeout(murmurTimer); }
                var wait = JSG.murmurMin + Math.random() * (JSG.murmurMax - JSG.murmurMin);
                murmurTimer = window.setTimeout(function () {
                    if (!document.hidden && !html.classList.contains('jsg-idle')) {
                        var speaker = Math.random() < 0.55 ? receiverApi.channel() : pick(CHANNEL_ORDER);
                        receiverApi.say(speaker, 'ambient', { murmur: true });
                    }
                    scheduleMurmur();
                }, wait);
            }

            /* 23. Neon catches now and then: one word at a time, once, the way
               a tube stutters while it warms. */
            function scheduleNeon() {
                if (!JSG.neon) { return; }
                window.setTimeout(function () {
                    if (motionAllowed() && !document.hidden) {
                        var signs = document.querySelectorAll('.jsg-neon');
                        if (signs.length) {
                            var sign = signs[Math.floor(Math.random() * signs.length)];
                            var rect = sign.getBoundingClientRect();
                            if (rect.bottom > 0 && rect.top < window.innerHeight) {
                                sign.classList.add('is-catching');
                                window.setTimeout(function () { sign.classList.remove('is-catching'); }, 1200);
                            }
                        }
                    }
                    scheduleNeon();
                }, 9000 + Math.random() * 9000);
            }

            /* 24. Standby. Left alone, the page goes quiet and one channel
               checks on the reader, once. */
            var idleTimer = null;
            var idleSpoken = false;
            function wakeFromIdle() {
                if (html.classList.contains('jsg-idle')) { html.classList.remove('jsg-idle'); }
                if (!JSG.standby) { return; }
                if (idleTimer) { window.clearTimeout(idleTimer); }
                idleTimer = window.setTimeout(function () {
                    if (document.hidden) { wakeFromIdle(); return; }
                    html.classList.add('jsg-idle');
                    if (receiverApi && !idleSpoken) {
                        idleSpoken = true;
                        receiverApi.say(receiverApi.channel(), 'idle', { murmur: true });
                    }
                }, JSG.idleAfter);
            }

            /* 25. The channel change between MUTE and REVERB. */
            var switchLayer = null;
            var lastMute = null;
            function onThemeMaybeChanged() {
                var mute = isMute();
                if (lastMute === null) { lastMute = mute; return; }
                if (mute === lastMute) { return; }
                lastMute = mute;
                if (atmosphere && atmosphere.running) { atmosphere.readTheme(); }
                if (JSG.channelChange && motionAllowed()) {
                    if (!switchLayer) {
                        switchLayer = element('div', 'jsg-switch');
                        switchLayer.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(switchLayer);
                    }
                    html.classList.remove('jsg-switching');
                    void switchLayer.offsetWidth;
                    html.classList.add('jsg-switching');
                    window.setTimeout(function () { html.classList.remove('jsg-switching'); }, 1300);
                }
                if (receiverApi) { receiverApi.say(receiverApi.channel(), mute ? 'dark' : 'light'); }
            }

            /* 26. Reckless scrolling gets one word of warning, once a page. */
            var fastSpoken = false;
            var scrollSample = { y: 0, t: 0 };
            var pageStarted = Date.now();
            function watchScrollSpeed() {
                if (fastSpoken || !receiverApi) { return; }
                var now = Date.now();
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                if (!scrollSample.t) { scrollSample = { y: y, t: now }; return; }
                var dt = now - scrollSample.t;
                if (dt < 350) { return; }
                var speed = Math.abs(y - scrollSample.y) / dt;
                scrollSample = { y: y, t: now };
                if (speed > 9 && now - pageStarted > 4000 && readingStats.words > 500) {
                    fastSpoken = true;
                    receiverApi.say(receiverApi.channel(), 'fast', { murmur: true });
                }
            }

            /* 27. Chapter headings are tagged once as they arrive: the scene
               number throws its afterimage, then settles. */
            function addHeadingTags(scope) {
                if (!JSG.headingTags || !isArticleView) { return; }
                each(scope.querySelectorAll('h2:not(.pi-title):not(.pi-header)'), function (heading) {
                    if (heading.getAttribute('data-jsg-tag-ready') || insideInfobox(heading)) { return; }
                    if (!heading.closest('.page-content')) { return; }
                    heading.setAttribute('data-jsg-tag-ready', '1');
                    whenSeen(heading, function () {
                        if (!motionAllowed()) { return; }
                        window.setTimeout(function () {
                            heading.classList.add('is-tagged');
                            window.setTimeout(function () { heading.classList.remove('is-tagged'); }, 1400);
                        }, 450);
                    });
                });
            }

            /* 28. END: written beneath the closing censor bar when the reader
               reaches it. A few seconds later the word itself goes, and its
               afterimage stays where it was. */
            function addTheEnd(scope) {
                if (!JSG.theEnd || !isArticleView) { return; }
                each(scope.querySelectorAll('.jsg-article-end'), function (end) {
                    if (end.getAttribute('data-jsg-end-ready')) { return; }
                    end.setAttribute('data-jsg-end-ready', '1');
                    var fin = element('span', 'jsg-fin', 'End');
                    var ko = element('span', 'jsg-fin__ko', '잔상');
                    ko.setAttribute('lang', 'ko');
                    fin.appendChild(ko);
                    fin.appendChild(element('span', 'jsg-fin__by', 'Filed under ' + WING_LABEL[wing]));
                    end.parentNode.insertBefore(fin, end.nextSibling);
                    whenSeen(fin, function () {
                        fin.classList.add('is-written');
                        if (motionAllowed()) {
                            window.setTimeout(function () { fin.classList.add('is-after'); }, 3200);
                        }
                        if (receiverApi && readingStats.words > 300) { receiverApi.say(receiverApi.channel(), 'end'); }
                    });
                });
            }

            /* 29. Tune by typing. Type one of these words anywhere outside a
               text field and the Receiver answers. Spaces are ignored. */
            var typedBuffer = '';
            var TUNE_WORDS = {
                'static': 'static', mute: 'static', echo: 'echo', reverb: 'echo',
                desk: 'desk', record: 'desk', backstage: 'backstage', stage: 'backstage',
                alley: 'alley', city: 'alley'
            };
            var SECRET_WORDS = [
                ['afterimage', 'echo', 'Close your eyes. Whatever you see now is the last thing you were looking at, still burning. That is the name of this place.'],
                ['jansang', 'desk', 'Afterimage: what the eye keeps after the light has gone. You are reading inside one.'],
                ['silence', 'static', 'Silence is not the absence of a voice. Sometimes it is a voice, choosing.'],
                ['encore', 'echo', 'Once more, then. The second time is always the one people remember.'],
                ['censor', 'desk', 'Lifting the bar is your choice. Lowering it again is too.'],
                ['midnight', 'alley', null]
            ];
            function onKeyName(event) {
                if (!JSG.tuneByTyping || !receiverApi) { return; }
                var target = event.target;
                if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) { return; }
                if (event.ctrlKey || event.metaKey || event.altKey || !event.key || event.key.length !== 1) { return; }
                if (!/[a-z]/i.test(event.key)) { return; }
                typedBuffer = (typedBuffer + event.key.toLowerCase()).slice(-24);
                for (var i = 0; i < SECRET_WORDS.length; i++) {
                    var secret = SECRET_WORDS[i];
                    if (typedBuffer.slice(-secret[0].length) === secret[0]) {
                        typedBuffer = '';
                        receiverApi.open();
                        if (secret[2]) {
                            receiverApi.say(secret[1], 'summon', { text: secret[2] });
                        } else {
                            receiverApi.say(secret[1], 'signoff');
                        }
                        return;
                    }
                }
                for (var word in TUNE_WORDS) {
                    if (Object.prototype.hasOwnProperty.call(TUNE_WORDS, word) && typedBuffer.slice(-word.length) === word) {
                        typedBuffer = '';
                        receiverApi.open();
                        receiverApi.tune(TUNE_WORDS[word], 'summon');
                        return;
                    }
                }
            }

            /* 30. Messenger threads: messages arrive one by one, with typing
               dots, the first time the thread is seen. Each sent message
               carries an unread 1 until the thread has finished arriving; then
               the other side reads them, and the 1s go. Without motion every
               message simply shows, and the 1s go a moment after the thread is
               seen. */
            function markRead(messages) {
                each(messages, function (m) {
                    if (m.hasAttribute('data-jsg-unread')) { m.classList.add('is-read'); }
                });
            }
            function addPhoneThreads(scope) {
                if (!JSG.phoneThreads) { return; }
                each(scope.querySelectorAll('.jsg-texts'), function (thread) {
                    if (thread.getAttribute('data-jsg-texts-ready')) { return; }
                    thread.setAttribute('data-jsg-texts-ready', '1');
                    var messages = Array.prototype.filter.call(thread.children, function (node) {
                        return node.classList.contains('jsg-text');
                    });
                    if (!messages.length) { return; }
                    each(messages, function (m) {
                        if (m.classList.contains('jsg-text--out') && !m.hasAttribute('data-jsg-unread')) {
                            m.setAttribute('data-jsg-unread', '1');
                        }
                    });
                    if (!motionAllowed() || !html.classList.contains('jsg-reveal-ready')) {
                        whenSeen(thread, function () {
                            window.setTimeout(function () { markRead(messages); }, 1500);
                        });
                        return;
                    }
                    thread.classList.add('is-pending');
                    whenSeen(thread, function () {
                        var index = 0;
                        function next() {
                            if (index >= messages.length) {
                                thread.classList.remove('is-pending');
                                window.setTimeout(function () { markRead(messages); }, 1400);
                                return;
                            }
                            var message = messages[index];
                            index++;
                            if (!motionAllowed()) {
                                each(messages, function (m) { m.classList.add('is-sent'); });
                                thread.classList.remove('is-pending');
                                markRead(messages);
                                return;
                            }
                            var side = message.classList.contains('jsg-text--out') ? 'jsg-text--out' : 'jsg-text--in';
                            var dots = element('div', 'jsg-text is-typing is-sent ' + side);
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

            /* 31. Crossouts are struck when they come into view. */
            function addCrossouts(scope) {
                if (!JSG.crossouts) { return; }
                each(scope.querySelectorAll('.jsg-crossout'), function (node) {
                    if (node.getAttribute('data-jsg-cross-ready')) { return; }
                    node.setAttribute('data-jsg-cross-ready', '1');
                    whenSeen(node, function () {
                        window.setTimeout(function () { node.classList.add('is-struck'); }, 300);
                    });
                });
            }

            /* 32. Two faces: a click, Enter or Space turns the card. */
            function addTwoFaces(scope) {
                if (!JSG.twoFaces) { return; }
                each(scope.querySelectorAll('.jsg-twoface'), function (card) {
                    if (card.getAttribute('data-jsg-twoface-ready')) { return; }
                    if (!card.querySelector('.jsg-twoface__private')) { return; }
                    card.setAttribute('data-jsg-twoface-ready', '1');
                    pressable(card, 'Turn the card to see the private face');
                    card.setAttribute('aria-pressed', 'false');
                    onActivate(card, function () {
                        var turned = card.classList.toggle('is-turned');
                        card.setAttribute('aria-pressed', turned ? 'true' : 'false');
                    });
                });
            }

            /* 33. The appeal: tear off a contact tab. The gap stays for the
               rest of the visit. */
            function readTorn() {
                var raw = readSession(JSG.tornKey);
                var list = [];
                try { list = raw ? JSON.parse(raw) : []; } catch (ignore) { list = []; }
                return Array.isArray(list) ? list : [];
            }
            function addAppeals(scope) {
                if (!JSG.appeals) { return; }
                var page = String(mw.config.get('wgArticleId') || mw.config.get('wgPageName'));
                var torn = readTorn();
                each(scope.querySelectorAll('.jsg-appeal'), function (poster, posterIndex) {
                    if (poster.getAttribute('data-jsg-appeal-ready')) { return; }
                    poster.setAttribute('data-jsg-appeal-ready', '1');
                    each(poster.querySelectorAll('.jsg-appeal__tab'), function (tab, tabIndex) {
                        var key = page + ':' + posterIndex + ':' + tabIndex;
                        if (torn.indexOf(key) !== -1) { tab.classList.add('is-torn'); return; }
                        pressable(tab, 'Tear off this tab');
                        onActivate(tab, function () {
                            tab.classList.add('is-torn');
                            tab.removeAttribute('tabindex');
                            var current = readTorn();
                            if (current.indexOf(key) === -1) { current.push(key); }
                            writeSession(JSG.tornKey, JSON.stringify(current.slice(-60)));
                        });
                    });
                });
            }

            /* 35. The page title's afterimage: two ghosts of the title, one
               rose and one cyan, settle into it as the page opens. */
            function addTitleGhosts() {
                if (!JSG.titleGhosts) { return; }
                var title = document.querySelector('.page-header__title');
                if (!title || title.getAttribute('data-jsg-ghost')) { return; }
                var text = (title.textContent || '').replace(/\s+/g, ' ').trim();
                if (text) { title.setAttribute('data-jsg-ghost', text); }
            }

            /* 36. The memorial ribbon, added if the page forgot it. */
            function addMemorialRibbons(scope) {
                each(scope.querySelectorAll('.jsg-memorial'), function (panel) {
                    if (panel.querySelector('.jsg-memorial__ribbon')) { return; }
                    var ribbon = element('span', 'jsg-memorial__ribbon');
                    ribbon.setAttribute('aria-hidden', 'true');
                    panel.insertBefore(ribbon, panel.firstChild);
                });
            }

            /* Freeze, from the Receiver or the standalone control. */
            function setStillness(still) {
                html.classList.toggle('jsg-still', still);
                writeStore(JSG.stillKey, still ? '1' : '0');
                if (still) {
                    stopAtmosphere();
                    resetTilts();
                    each(document.querySelectorAll('.jsg-texts.is-pending .jsg-text'), function (m) { m.classList.add('is-sent'); });
                } else {
                    startAtmosphere();
                }
                if (receiverApi) { receiverApi.renderControls(); }
            }

            function initializeContent(scope) {
                if (!isArticleView || !scope || !scope.querySelectorAll) { return; }
                addSectionLinks(scope);
                addCensors(scope);
                addCollapsiblePanels(scope);
                addSearchableTables(scope);
                addCodeCopyButtons(scope);
                addImageArrival(scope);
                addScrollReveal(scope);
                addSpotlight(scope);
                addCounters(scope);
                addSubtitles(scope);
                updateOnAirClock(scope);
                collectParallax(scope);
                addHeadingTags(scope);
                addTheEnd(scope);
                addPhoneThreads(scope);
                addCrossouts(scope);
                addTwoFaces(scope);
                addAppeals(scope);
                addMemorialRibbons(scope);
                scheduleFloatGuard();
            }

            /* Start. The page learns its thread, series and frequency before
               anything is drawn, then the signal comes up. */
            readVisit();
            setThreadAndWing();
            homeChannel = inferChannel();
            measureReading();
            checkWordmark();
            addTitleGhosts();
            addBooth();
            addRewind();
            addReadingTape();
            addFreezeToggle();
            tagWings();
            addFiledSign();
            initializeContent(document);
            updateOnAirClock(document);
            buildReceiver();
            updateScrollUI();
            startAtmosphere();
            scheduleNeon();
            lastMute = isMute();
            wakeFromIdle();
            if (receiverApi) {
                window.setTimeout(greetReader, 1400);
                scheduleMurmur();
            }
            checkSignoff();

            var dodgeQueued = false;
            function queueDodge() {
                if (dodgeQueued || !receiverApi) { return; }
                dodgeQueued = true;
                window.setTimeout(function () {
                    dodgeQueued = false;
                    receiverApi.dodge();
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

            /* The pointer: the dust brightens near it, the spotlight follows it,
               and in REVERB a click rings out across the margins. */
            document.addEventListener('mousemove', function (event) {
                pointer.x = event.clientX;
                pointer.y = event.clientY;
                pointer.active = true;
                wakeFromIdle();
            }, { passive: true });
            document.addEventListener('mouseleave', function () {
                pointer.active = false;
            });
            document.addEventListener('pointerdown', function (event) {
                if (atmosphere && motionAllowed()) { atmosphere.ring(event.clientX, event.clientY); }
            }, { passive: true });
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

            /* Keep the clock honest through a long read, and listen for
               sign-off. */
            window.setInterval(function () {
                updateOnAirClock(document);
                checkSignoff();
            }, 20000);

            /* Content inserted later by MediaWiki (previews, live edits). */
            mw.hook('wikipage.content').add(function ($content) {
                root = getArticleRoot();
                if ($content && $content[0]) { initializeContent($content[0]); }
                addBooth();
                addReadingTape();
                onScroll();
            });

            /* Retry only during Fandom's initial header hydration. */
            [350, 1000, 2500, 5000, 9000].forEach(function (delay) {
                window.setTimeout(function () {
                    addBooth();
                    tagWings();
                    addFiledSign();
                    addTitleGhosts();
                }, delay);
            });
        });
    }, function (error) {
        if (mw.log && mw.log.warn) { mw.log.warn('JANSANG Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);