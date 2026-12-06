/* =====================================================================
   THE AGES | MediaWiki:Common.js
   Revision: The Joining

   The stylesheet gives this chronicle its two rooms: the Obsidian
   keep, iron and candle and fresh blood, and the Illuminated
   scriptorium, vellum and gold leaf and blood gone brown. This script
   lights the fire in both. Embers rise behind the page in the dark and
   gold dust turns in the light. A blow on the margin throws blood or
   gilt. A drop lets go of the header now and then. A fuse burns along
   the foot of the window while you read, and when you reach the end a
   copyist sets the colophon and presses the seal.
   Works with MediaWiki:Common.css (classes .ages-*, tokens --ages-*).

   What it does
   01  The scriptorium desk: New Page (straight to the editor),
       Navigation (for those who may edit the interface) and Upload
   02  Ascend: back to the top of the page
   03  The fuse: reading progress, burning along the foot of the window
   04  Section links: copy a link to any heading
   05  Blots that wipe away on a click, Enter or Space
   06  Accordions, navboxes and sealed scrolls, keyboard accessible;
       the Ward makes a sealed scroll ask twice
   07  Opt in table search (data-ages-filterable)
   08  Copy buttons on code blocks
   09  Still: one control that stops every animation, remembered
   10  Scroll reveal: blocks arrive, art develops, documents lie down
   11  Float guard: images never bleed into the next section
   12  Image arrival: loading images develop out of sepia
   13  Torchlight on cards and panels; tilt only where a page opts in
   14  Counters that count up once when first seen
   15  Scribing: lines that write themselves, once
   16  The atmosphere: embers, ash and gusts in Obsidian; a shaft of
       light, dust and turning gold leaf in Illuminated; a blow on the
       margin throws blood or gilt
   17  Banners, wings and keepers: every page learns its color, its
       shelf and whose hand keeps it
   18  The navigation banners take their wing and call sign
   19  The standard (the filed sign) and the herald
   21  The drip: a drop lets go of the header fringe now and then
   22  The fire burns low: left alone, the page dims
   23  The Veil tears when Obsidian becomes Illuminated
   25  The colophon at the end of a record
   27  Struck names, crossed out when they come into view
   28  Wordmark and banner fallbacks

   Rules it keeps
   No third party code, outside network calls, auto editing or
   analytics. The only request it makes is to this wiki's own API, to
   check whether a new page's name is already taken.
   Memory stays in the reader's own browser (localStorage) and holds
   only preferences and the editor last chosen for a new page.
   No change to wiki content, canon, global navigation or ads.
   ES5 syntax only, so Fandom's script review accepts it unchanged.
   Every motion feature respects prefers-reduced-motion and Still.

   INSTALL: MediaWiki:Common.js on The Ages wiki.
   Fandom must enable site JavaScript and review each revision.
   ===================================================================== */
/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.AgesJoiningLoaded) {
        return;
    }
    window.AgesJoiningLoaded = true;

    /* Switch any enhancement off here without removing its code. */
    var AGES = {
        desk: true,
        ascend: true,
        fuse: true,
        sectionLinks: true,
        blots: true,
        collapsiblePanels: true,
        searchableTables: true,
        codeCopyButtons: true,
        stillControl: true,
        scrollReveal: true,
        floatGuard: true,
        imageArrival: true,
        torchlight: true,
        tilt: true,
        counters: true,
        scribing: true,
        atmosphere: true,
        blows: true,
        navBanners: true,
        filedSign: true,
        herald: true,
        heraldWords: 'Heroes of Ferelden \u00B7 The Fifth Blight \u00B7 9:30 Dragon',
        drips: true,
        burnLow: true,
        veilTear: true,
        colophon: true,
        strikes: true,
        wordmarkCheck: true,
        ascendAfter: 560,
        atmosphereMinWidth: 900,
        idleAfter: 55000,
        stillKey: 'ages-still',
        wardKey: 'ages-ward',
        editorKey: 'ages-editor',
        wordmarkFile: 'The Ages Wordmark.png',
        bannerFile: 'The Ages Main Page Banner.jpg'
    };

    var html = document.documentElement;
    html.classList.add('ages-js');

    /* Storage that never throws, even in private browsing. */
    function readStore(key) {
        try { return window.localStorage.getItem(key); } catch (ignore) { return null; }
    }
    function writeStore(key, value) {
        try { window.localStorage.setItem(key, value); } catch (ignore) { /* private mode */ }
    }

    /* Still and the Ward are applied before anything else, so nothing
       flickers into motion and no sealed scroll opens on a stray click. */
    if (readStore(AGES.stillKey) === '1') { html.classList.add('ages-still'); }
    if (readStore(AGES.wardKey) === '1') { html.classList.add('ages-ward'); }

    mw.loader.using(['mediawiki.util']).then(function () {
        $(function () {
            var isArticleView = mw.config.get('wgAction') === 'view' &&
                Number(mw.config.get('wgNamespaceNumber')) >= 0;
            var reducedMotionQuery = window.matchMedia ?
                window.matchMedia('(prefers-reduced-motion: reduce)') : null;
            var finePointer = window.matchMedia ?
                window.matchMedia('(hover: hover) and (pointer: fine)').matches : false;
            var root = getArticleRoot();
            var fuse = null;
            var ascendButton = null;
            var scrollQueued = false;
            var lastHeaderCheck = 0;
            var revealObserver = null;
            var seenObserver = null;
            var guardTimer = null;
            var atmosphere = null;
            var wing = 'archive';
            var keeper = 'storyteller';
            var pointer = { x: -9999, y: -9999, active: false };

            if (mw.config.get('wgIsMainPage')) { html.classList.add('ages-mainpage'); }
            html.setAttribute('data-ages-ns', String(mw.config.get('wgNamespaceNumber')));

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
                return !reduced && !html.classList.contains('ages-still');
            }

            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'The Ages', autoHide: true });
                }
            }

            function insideInfobox(node) {
                return !!(node.closest && node.closest('.portable-infobox'));
            }

            function pick(list) {
                if (!list || !list.length) { return ''; }
                return list[Math.floor(Math.random() * list.length)];
            }

            function rand(min, max) {
                return min + Math.random() * (max - min);
            }

            /* Obsidian is the dark theme and the safe default. */
            function isObsidian() {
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

            /* 01. The scriptorium desk: New Page, Navigation and Upload, set
               apart at the far right of the community header, with a compact
               copy in the pinned header. New Page opens a small dialog that
               asks for the record's name and goes straight to the editor.
               Navigation appears only for those who may edit the interface. */
            var NAV_EDITORS = ['sysop', 'bureaucrat', 'staff', 'helper', 'wiki-specialist', 'wiki-representative', 'soap'];
            function canEditInterface() {
                var groups = mw.config.get('wgUserGroups') || [];
                return NAV_EDITORS.some(function (group) { return groups.indexOf(group) !== -1; });
            }
            function deskTool(kind, label, title, href, glyph) {
                var node = element(href ? 'a' : 'button', 'ages-desk__tool ages-desk__tool--' + kind);
                if (href) {
                    node.href = href;
                } else {
                    node.type = 'button';
                }
                node.title = title;
                node.setAttribute('aria-label', title);
                var icon = element('span', 'ages-desk__glyph', glyph);
                icon.setAttribute('aria-hidden', 'true');
                node.appendChild(icon);
                node.appendChild(element('span', 'ages-desk__label', label));
                return node;
            }
            function buildDesk(compact) {
                var group = element('div', 'ages-desk' + (compact ? ' ages-desk--compact' : ''));
                group.setAttribute('role', 'group');
                group.setAttribute('aria-label', 'Editing tools');
                var create = deskTool('create', 'New Page', 'Begin a new record', null, '❦');
                create.setAttribute('aria-haspopup', 'dialog');
                create.addEventListener('click', function () { openCreateDialog(create); });
                group.appendChild(create);
                if (canEditInterface()) {
                    group.appendChild(deskTool('navigation', 'Navigation', 'Edit the top navigation',
                        mw.util.getUrl('MediaWiki:Wiki-navigation', { action: 'edit' }), '≡'));
                }
                group.appendChild(deskTool('upload', 'Upload', 'Upload an image or file',
                    mw.util.getUrl('Special:Upload'), '⇧'));
                return group;
            }
            function addDesk() {
                if (!AGES.desk || !mw.config.get('wgUserName')) { return; }
                var top = document.querySelector('.fandom-community-header__top-container');
                if (top && !top.querySelector('.ages-desk')) {
                    top.appendChild(buildDesk(false));
                }
                var sticky = document.querySelector('.fandom-sticky-header .wiki-tools');
                if (sticky && !sticky.querySelector('.ages-desk')) {
                    sticky.appendChild(buildDesk(true));
                }
                if (!top && !sticky) {
                    var actions = document.querySelector('.page-header__actions');
                    if (actions && !actions.querySelector('.ages-desk')) {
                        actions.appendChild(buildDesk(true));
                    }
                }
            }

            /* The New Page dialog. The name is checked with mw.Title; then the
               wiki's own API says whether the record already exists. A new one
               opens in the chosen editor at once. An existing one is offered to
               read or amend instead, so nobody overwrites a page by accident.
               If the check cannot run, the editor opens anyway and MediaWiki's
               own warnings take over. */
            var createDialog = null;
            function openCreateDialog(trigger) {
                if (createDialog) { createDialog.open(trigger); return; }
                var layer = element('div', 'ages-create');
                layer.hidden = true;
                var panel = element('div', 'ages-create__panel');
                panel.setAttribute('role', 'dialog');
                panel.setAttribute('aria-modal', 'true');
                panel.setAttribute('aria-labelledby', 'ages-create-title');
                var form = element('form', 'ages-create__form');
                form.setAttribute('novalidate', 'novalidate');
                var kicker = element('div', 'ages-create__kicker', 'A fresh leaf');
                var heading = element('h2', 'ages-create__title', 'Begin a New Record');
                heading.id = 'ages-create-title';
                var label = element('label', 'ages-create__label', 'Name of the record');
                label.setAttribute('for', 'ages-create-name');
                var input = element('input', 'ages-create__input');
                input.type = 'text';
                input.id = 'ages-create-name';
                input.setAttribute('autocomplete', 'off');
                input.setAttribute('spellcheck', 'false');
                input.setAttribute('aria-describedby', 'ages-create-help ages-create-message');
                var help = element('div', 'ages-create__help', 'Name it as the article will be titled: a person by first and last name, without a middle name; an order, guild or institution spelled out in full.');
                help.id = 'ages-create-help';
                var editorRow = element('div', 'ages-create__editors');
                editorRow.setAttribute('role', 'radiogroup');
                editorRow.setAttribute('aria-label', 'Editor');
                var stored = readStore(AGES.editorKey) === 'visual' ? 'visual' : 'source';
                function editorChoice(value, text) {
                    var wrap = element('label', 'ages-create__editor');
                    var radio = element('input');
                    radio.type = 'radio';
                    radio.name = 'ages-create-editor';
                    radio.value = value;
                    radio.checked = stored === value;
                    wrap.appendChild(radio);
                    wrap.appendChild(element('span', '', text));
                    editorRow.appendChild(wrap);
                    return radio;
                }
                var sourceRadio = editorChoice('source', 'Source editor');
                editorChoice('visual', 'Visual editor');
                var message = element('div', 'ages-create__message');
                message.id = 'ages-create-message';
                message.setAttribute('aria-live', 'polite');
                var actions = element('div', 'ages-create__actions');
                var submit = element('button', 'ages-create__submit', 'Set it down');
                submit.type = 'submit';
                var cancel = element('button', 'ages-create__cancel', 'Not yet');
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
                function open(source) {
                    opener = source || null;
                    busy = false;
                    submit.disabled = false;
                    say('');
                    layer.hidden = false;
                    html.classList.add('ages-desk-open');
                    window.setTimeout(function () { input.focus(); input.select(); }, 30);
                }
                function close() {
                    layer.hidden = true;
                    html.classList.remove('ages-desk-open');
                    if (opener && opener.focus) { opener.focus(); }
                }
                function go(url) {
                    writeStore(AGES.editorKey, editor());
                    window.location.href = url;
                }
                form.addEventListener('submit', function (event) {
                    event.preventDefault();
                    if (busy) { return; }
                    var raw = input.value.replace(/\s+/g, ' ').trim();
                    if (!raw) { say('Give the record a name first.'); input.focus(); return; }
                    busy = true;
                    submit.disabled = true;
                    say('Searching the archive…');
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
                                say('A record called “' + name + '” is already kept.', [
                                    ['Read it', mw.util.getUrl(name)],
                                    ['Amend it', editUrl(name)]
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

            /* 02. Ascend. */
            function addAscend() {
                if (!AGES.ascend || ascendButton) { return; }
                ascendButton = element('button', 'ages-ascend');
                ascendButton.type = 'button';
                ascendButton.title = 'Back to the top of the page';
                ascendButton.setAttribute('aria-label', 'Back to the top of the page');
                var mark = element('span', 'ages-ascend__mark');
                mark.setAttribute('aria-hidden', 'true');
                ascendButton.appendChild(mark);
                ascendButton.appendChild(element('span', 'ages-ascend__label', 'To the top'));
                ascendButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                });
                document.body.appendChild(ascendButton);
            }

            /* 03. The fuse: a slow match that burns along the foot of the
               window toward the end of the record. */
            function addFuse() {
                if (!AGES.fuse || !isArticleView || fuse || !root) { return; }
                var bar = element('div', 'ages-fuse');
                bar.setAttribute('aria-hidden', 'true');
                var fill = element('div', 'ages-fuse__fill');
                var ember = element('div', 'ages-fuse__ember');
                bar.appendChild(fill);
                bar.appendChild(ember);
                document.body.appendChild(bar);
                fuse = { bar: bar, fill: fill, ember: ember };
            }

            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom rebuilds its pinned header after scrolling. */
                if (AGES.desk && y > 100 && Date.now() - lastHeaderCheck > 1200) {
                    lastHeaderCheck = Date.now();
                    addDesk();
                }
                if (ascendButton) {
                    ascendButton.classList.toggle('is-visible', y > AGES.ascendAfter);
                }
                if (fuse && root && document.documentElement.contains(root)) {
                    var rect = root.getBoundingClientRect();
                    var articleTop = rect.top + y;
                    var articleEnd = rect.bottom + y - viewH * 0.6;
                    var travel = Math.max(1, articleEnd - articleTop);
                    var fraction = Math.max(0, Math.min(1, (y - articleTop) / travel));
                    fuse.fill.style.transform = 'scaleX(' + fraction.toFixed(4) + ')';
                    fuse.ember.style.left = (fraction * 100).toFixed(2) + '%';
                    fuse.ember.style.opacity = fraction > 0.002 && fraction < 0.998 ? '1' : '0';
                    fuse.bar.classList.toggle('is-visible', y > articleTop + 90);
                }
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
                if (!AGES.sectionLinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.querySelector('.ages-section-link')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var button = element('button', 'ages-section-link', '#');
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

            /* 05. Blots: a click, Enter or Space wipes the ink away; again
               lays it back down. */
            function addBlots(scope) {
                if (!AGES.blots) { return; }
                each(scope.querySelectorAll('.ages-blot'), function (blot) {
                    if (blot.getAttribute('data-ages-blot-ready')) { return; }
                    if (blot.querySelector('button,a,input,select,textarea')) { return; }
                    blot.setAttribute('data-ages-blot-ready', '1');
                    pressable(blot, 'Wipe away or restore the blot');
                    blot.setAttribute('aria-pressed', blot.classList.contains('ages-blot--lifted') ? 'true' : 'false');
                    onActivate(blot, function () {
                        var lifted = blot.classList.toggle('ages-blot--lifted');
                        blot.setAttribute('aria-pressed', lifted ? 'true' : 'false');
                    });
                });
            }

            /* 06. Accordions, navboxes and sealed scrolls. Respects MediaWiki's
               native mw-collapsible when it is present, including a head that is
               itself the native toggle (the sealed scroll convention). With the
               Ward on, a closed scroll asks twice. */
            function addCollapsiblePanels(scope) {
                if (!AGES.collapsiblePanels) { return; }
                var configs = [
                    ['.ages-accordion', '.ages-accordion__head', '.ages-accordion__content'],
                    ['.ages-sealed', '.ages-sealed__head', '.ages-sealed__content'],
                    ['.ages-navbox', '.ages-navbox__head', '.ages-navbox__content,.ages-navbox__row,.ages-navbox__above,.ages-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-ages-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var children = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!children.length) { return; }
                        panel.setAttribute('data-ages-toggle-ready', '1');
                        pressable(head);
                        var usesNative = panel.classList.contains('mw-collapsible');
                        var headIsNative = usesNative && head.classList.contains('mw-collapsible-toggle');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('ages-js-collapsed');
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
                            panel.classList.toggle('ages-js-collapsed', nowCollapsed);
                            sync();
                        }
                        /* The Ward: catch the first click before anything else can
                           break the seal. */
                        if (config[0] === '.ages-sealed') {
                            var disarmTimer = null;
                            panel.addEventListener('click', function (event) {
                                if (!html.classList.contains('ages-ward') || !collapsed()) { return; }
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

            /* 07. Opt in table search: add data-ages-filterable to any table. */
            function addSearchableTables(scope) {
                if (!AGES.searchableTables) { return; }
                each(scope.querySelectorAll('table[data-ages-filterable], table.ages-filterable'), function (table) {
                    if (table.getAttribute('data-ages-filter-ready')) { return; }
                    var rows = Array.prototype.filter.call(table.querySelectorAll('tbody tr'), function (row) {
                        return !!row.querySelector('td');
                    });
                    if (!rows.length) { return; }
                    table.setAttribute('data-ages-filter-ready', '1');
                    var bar = element('div', 'ages-table-filter');
                    var id = 'ages-table-search-' + Math.random().toString(36).slice(2, 9);
                    var label = element('label', 'ages-table-filter__label', 'Search this ledger');
                    label.htmlFor = id;
                    var input = element('input', 'ages-table-filter__input');
                    input.id = id;
                    input.type = 'search';
                    input.placeholder = 'A name, a house, a place';
                    input.autocomplete = 'off';
                    var counter = element('span', 'ages-table-filter__count', rows.length + ' entries');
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
                if (!AGES.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-ages-code-ready') || pre.closest('.mw-highlight')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-ages-code-ready', '1');
                    var wrapper = element('div', 'ages-code-wrap');
                    pre.parentNode.insertBefore(wrapper, pre);
                    wrapper.appendChild(pre);
                    var copy = element('button', 'ages-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () { copyText(pre.textContent, copy); });
                    wrapper.appendChild(copy);
                });
            }

            /* 09. The Still control: one quiet button that stops every moving
               thing on the wiki, remembered between visits. The button is
               .ages-stillness; html.ages-still is the state it switches. The
               two names must never be the same, or the page itself would take
               the button's styling. */
            function addStillControl() {
                if (!AGES.stillControl || document.querySelector('.ages-stillness')) { return; }
                if (mw.config.get('wgAction') !== 'view') { return; }
                var button = element('button', 'ages-stillness');
                button.type = 'button';
                var mark = element('span', 'ages-stillness__mark', '❚❚');
                mark.setAttribute('aria-hidden', 'true');
                var label = element('span', 'ages-stillness__label');
                button.appendChild(mark);
                button.appendChild(label);
                function render() {
                    var still = html.classList.contains('ages-still');
                    label.textContent = still ? 'Stir' : 'Still';
                    button.title = still ? 'Turn the animations back on' : 'Turn the animations off';
                    button.setAttribute('aria-pressed', still ? 'true' : 'false');
                }
                button.addEventListener('click', function () {
                    setStillness(!html.classList.contains('ages-still'));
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
                            var list = entry.target.agesSeenCallbacks || [];
                            entry.target.agesSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.agesSeenCallbacks = node.agesSeenCallbacks || [];
                node.agesSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* 10. Scroll reveal. Nothing is hidden unless the observer exists and
               motion is allowed, so content can never be stranded unseen.
               Blocks arrive like a blow landing; art develops out of sepia;
               documents lie down on the table; seals are pressed. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.ages-card', '.ages-roster__item', '.ages-feature', '.ages-timeline__entry',
                '.ages-figure', '.thumb', 'figure', '.ages-pullquote', '.ages-quote',
                'blockquote', '.ages-callout', '.ages-panel', '.ages-blight', '.ages-veil',
                '.ages-recollection', '.ages-directory-tile', '.ages-stats', '.ages-conversation',
                'table.wikitable', '.ages-codex', '.ages-chant', '.ages-memory', '.ages-telling',
                '.ages-letter', '.ages-scrap', '.ages-board', '.ages-report', '.ages-split',
                '.ages-strip', '.ages-pyre', '.ages-heraldry', '.ages-tree', '.ages-bond',
                '.ages-chapter', '.ages-item', '.ages-cut-rule', '.ages-notice', '.ages-accordion',
                '.ages-dialogue', '[data-ages-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.ages-card-grid,.ages-roster,.ages-directory-grid,.ages-figure-row,.ages-chapters,.ages-timeline,.ages-row3,.ages-board__grid,[data-ages-stagger]';

            function addScrollReveal(scope) {
                if (!AGES.scrollReveal || !isArticleView || !motionAllowed()) { return; }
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
                    if (node.classList.contains('ages-reveal') || node.hasAttribute('data-ages-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .ages-navbox, .ages-no-motion')) { return; }
                    if (node.parentElement && node.parentElement.closest('.ages-reveal')) { return; }
                    if (node.matches('.tright, .ages-figure--right, figure.mw-halign-right, .ages-heraldry--right, .ages-scrap--right')) {
                        node.classList.add('ages-reveal--right');
                    } else if (node.matches('.tleft, .ages-figure--left, figure.mw-halign-left, .ages-heraldry--left')) {
                        node.classList.add('ages-reveal--left');
                    } else if (node.matches('.ages-figure, .thumb, figure, .ages-strip, .ages-pyre, .ages-blight, .ages-veil, .ages-recollection, .ages-memory')) {
                        node.classList.add('ages-reveal--develop');
                    } else if (node.matches('.ages-codex, .ages-letter, .ages-scrap, .ages-report, .ages-board, .ages-chant')) {
                        node.classList.add('ages-reveal--laydown');
                    } else if (node.matches('.ages-card, .ages-roster__item, .ages-chapter, .ages-directory-tile, .ages-timeline__entry, .ages-item')) {
                        node.classList.add('ages-reveal--rise');
                    } else if (node.matches('.ages-heraldry')) {
                        node.classList.add('ages-reveal--seal');
                    }
                    var wanted = node.getAttribute('data-ages-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'rise' || wanted === 'develop' || wanted === 'laydown' || wanted === 'seal') {
                        node.classList.add('ages-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var index = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--ages-reveal-delay', ((index % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('ages-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('ages-reveal-ready');
            }

            /* 11. Float guard. An infobox may run the length of an article, but
               an illustration belongs to its own section. When an image from one
               section would hang down into the next, the next heading clears it. */
            var FLOAT_SELECTOR = '.tright,.tleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.ages-figure--right,.ages-figure--left,.ages-heraldry--right,.ages-heraldry--left,' +
                '.ages-scrap--right,.ages-strip--right,.floatright,.floatleft';

            function floatSide(node) {
                if (node.matches('.tleft, figure.mw-halign-left, .ages-figure--left, .ages-heraldry--left, .floatleft')) { return 'left'; }
                return 'right';
            }

            function runFloatGuard() {
                guardTimer = null;
                if (!AGES.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var headings = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .ages-navbox, .ages-card, .ages-feature, .ages-mp');
                });
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    box.classList.remove('ages-clear-right', 'ages-clear-left');
                });
                if (!floats.length) { return; }
                headings.forEach(function (heading) {
                    var box = heading.closest('.mw-heading') || heading;
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (fig) {
                        /* Only images that come before this heading in the page. */
                        if (!(fig.compareDocumentPosition(box) & 4)) { return; }
                        if (fig.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(fig) === 'left' ? 'ages-clear-left' : 'ages-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }

            function scheduleFloatGuard() {
                if (!AGES.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* 12. Image arrival: images still loading develop when ready. */
            function addImageArrival(scope) {
                if (!AGES.imageArrival || !isArticleView) { return; }
                var area = (scope === document) ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-ages-img-ready')) { return; }
                    img.setAttribute('data-ages-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('ages-img-pending');
                    var done = false;
                    function arrive() {
                        if (done) { return; }
                        done = true;
                        img.classList.remove('ages-img-pending');
                        img.classList.add('ages-img-arrived');
                        img.removeEventListener('load', arrive);
                        img.removeEventListener('error', arrive);
                    }
                    img.addEventListener('load', arrive);
                    img.addEventListener('error', arrive);
                    /* Never leave an image invisible if the load event is missed. */
                    window.setTimeout(arrive, 4000);
                });
            }

            /* 13. Torchlight and tilt. */
            var TORCH_SELECTOR = '.ages-card,.ages-roster__item,.ages-directory-tile,.ages-feature,.ages-chapter,.ages-torch,.ages-tilt-on';
            /* Tilt is opt in (class ages-tilt-on): a page should not wobble. */
            var TILT_SELECTOR = '.ages-tilt-on';

            function resetTilts() {
                each(document.querySelectorAll('.ages-tilt'), function (node) {
                    node.style.removeProperty('--ages-rx');
                    node.style.removeProperty('--ages-ry');
                    node.classList.remove('is-tilting');
                });
            }

            function addTorchlight(scope) {
                if (!finePointer || (!AGES.torchlight && !AGES.tilt)) { return; }
                each(scope.querySelectorAll(TORCH_SELECTOR), function (node) {
                    if (node.getAttribute('data-ages-torch-ready')) { return; }
                    node.setAttribute('data-ages-torch-ready', '1');
                    var canTilt = AGES.tilt && node.matches(TILT_SELECTOR) && !node.closest('.ages-no-motion');
                    if (canTilt) { node.classList.add('ages-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (AGES.torchlight) {
                            node.style.setProperty('--ages-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--ages-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            var ry = ((x / rect.width) - 0.5) * 7;
                            var rx = (0.5 - (y / rect.height)) * 5;
                            node.style.setProperty('--ages-rx', rx.toFixed(2) + 'deg');
                            node.style.setProperty('--ages-ry', ry.toFixed(2) + 'deg');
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
                        node.style.removeProperty('--ages-rx');
                        node.style.removeProperty('--ages-ry');
                    });
                });
            }

            /* 14. Counters: <span data-ages-count="1000">1,000</span> */
            function addCounters(scope) {
                if (!AGES.counters) { return; }
                each(scope.querySelectorAll('[data-ages-count]'), function (node) {
                    if (node.getAttribute('data-ages-count-ready')) { return; }
                    node.setAttribute('data-ages-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-ages-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-ages-decimals') || '0', 10) || 0;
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

            /* 15. Scribing: a line writes itself, once, the first time it is
               seen, the way a copyist's pen moves. A hidden copy carries the
               whole line for screen readers. */
            function addScribing(scope) {
                if (!AGES.scribing) { return; }
                each(scope.querySelectorAll('.ages-scribe'), function (node) {
                    if (node.getAttribute('data-ages-scribe-ready')) { return; }
                    node.setAttribute('data-ages-scribe-ready', '1');
                    if (node.children.length) { return; }
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', '');
                        visible.setAttribute('aria-hidden', 'true');
                        var nib = element('span', 'ages-scribe__nib');
                        nib.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'ages-sr-only', original);
                        node.textContent = '';
                        node.appendChild(visible);
                        node.appendChild(nib);
                        node.appendChild(spoken);
                        node.classList.add('is-writing');
                        var index = 0;
                        var step = Math.max(18, Math.min(55, 1500 / original.length));
                        var timer = window.setInterval(function () {
                            index++;
                            visible.textContent = original.slice(0, index);
                            if (index >= original.length) {
                                window.clearInterval(timer);
                                window.setTimeout(function () {
                                    node.textContent = original;
                                    node.classList.remove('is-writing');
                                }, 600);
                            }
                        }, step);
                    });
                });
            }

            /* 16. The atmosphere. One canvas, behind the page frame, kept faint
               and slow so it never competes with the reading.
               OBSIDIAN: embers rising from a fire somewhere below the window,
               grey ash drifting up slower and larger, now and then a gust that
               bends them all sideways, and a low glow along the floor. A blow
               on the margin throws blood: drops fly, fall and leave a stain
               that dries away.
               ILLUMINATED: a shaft of library light falling from the upper
               left, dust turning inside it, and flecks of gold leaf twisting
               as they fall. A blow on the margin throws a puff of gilt.
               Left alone, the fire burns low. */
            function createAtmosphere() {
                var canvas = element('canvas', 'ages-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var state = {
                    canvas: canvas,
                    ctx: ctx,
                    embers: [],
                    ash: [],
                    motes: [],
                    leaf: [],
                    drops: [],
                    stains: [],
                    gust: 0,
                    gustTarget: 0,
                    nextGust: 400,
                    width: 0,
                    height: 0,
                    ratio: 1,
                    running: false,
                    frameId: 0,
                    last: 0,
                    dark: true,
                    low: 0
                };

                function makeEmber(anywhere) {
                    return {
                        x: rand(0, state.width),
                        y: anywhere ? rand(state.height * 0.3, state.height) : state.height + rand(4, 40),
                        r: rand(0.7, 2.1),
                        vy: rand(-0.9, -0.35),
                        vx: rand(-0.15, 0.15),
                        phase: rand(0, Math.PI * 2),
                        life: 0,
                        max: rand(260, 520),
                        hue: rand(14, 34)
                    };
                }
                function makeAsh(anywhere) {
                    return {
                        x: rand(0, state.width),
                        y: anywhere ? rand(0, state.height) : state.height + rand(10, 60),
                        r: rand(1.2, 2.8),
                        vy: rand(-0.32, -0.12),
                        vx: rand(-0.1, 0.1),
                        phase: rand(0, Math.PI * 2),
                        spin: rand(0.01, 0.03)
                    };
                }
                function makeMote() {
                    return {
                        x: rand(0, state.width),
                        y: rand(0, state.height),
                        r: rand(0.6, 1.7),
                        vx: rand(-0.06, 0.08),
                        vy: rand(-0.05, 0.05),
                        phase: rand(0, Math.PI * 2),
                        speed: rand(0.006, 0.016)
                    };
                }
                function makeLeaf(anywhere) {
                    return {
                        x: rand(0, state.width),
                        y: anywhere ? rand(0, state.height) : rand(-40, -8),
                        size: rand(2.2, 4.6),
                        vy: rand(0.12, 0.32),
                        vx: rand(-0.12, 0.12),
                        turn: rand(0, Math.PI * 2),
                        spin: rand(0.02, 0.05)
                    };
                }
                function populate() {
                    var area = state.width * state.height;
                    state.embers = [];
                    state.ash = [];
                    state.motes = [];
                    state.leaf = [];
                    state.drops = [];
                    state.stains = [];
                    var i;
                    if (state.dark) {
                        var embers = Math.max(26, Math.min(70, Math.round(area / 26000)));
                        var ash = Math.max(10, Math.min(26, Math.round(area / 70000)));
                        for (i = 0; i < embers; i++) { state.embers.push(makeEmber(true)); }
                        for (i = 0; i < ash; i++) { state.ash.push(makeAsh(true)); }
                    } else {
                        var motes = Math.max(22, Math.min(54, Math.round(area / 30000)));
                        var leaf = Math.max(6, Math.min(16, Math.round(area / 120000)));
                        for (i = 0; i < motes; i++) { state.motes.push(makeMote()); }
                        for (i = 0; i < leaf; i++) { state.leaf.push(makeLeaf(true)); }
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
                    var dark = isObsidian();
                    if (dark !== state.dark) {
                        state.dark = dark;
                        populate();
                    }
                }
                function nearPointer(x, y, reach) {
                    if (!pointer.active) { return 0; }
                    var dx = pointer.x - x;
                    var dy = pointer.y - y;
                    var d = dx * dx + dy * dy;
                    return d < reach * reach ? 1 - d / (reach * reach) : 0;
                }
                function drawDrops(delta, rgb) {
                    var i;
                    for (i = state.stains.length - 1; i >= 0; i--) {
                        var s = state.stains[i];
                        s.life += delta;
                        var fade = 1 - s.life / s.max;
                        if (fade <= 0) { state.stains.splice(i, 1); continue; }
                        ctx.fillStyle = 'rgba(' + rgb + ',' + (s.a * fade).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.ellipse(s.x, s.y, s.rx, s.ry, s.rot, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    for (i = state.drops.length - 1; i >= 0; i--) {
                        var d = state.drops[i];
                        d.vy += 0.16 * delta;
                        d.vx *= 0.985;
                        d.x += d.vx * delta;
                        d.y += d.vy * delta;
                        d.life += delta;
                        if (d.life > d.max || d.y > state.height + 10) {
                            if (state.stains.length < 40) {
                                state.stains.push({ x: d.x, y: d.y, rx: d.r * rand(1.4, 2.4), ry: d.r * rand(0.9, 1.4), rot: rand(0, Math.PI), a: d.a * 0.6, life: 0, max: rand(160, 260) });
                            }
                            state.drops.splice(i, 1);
                            continue;
                        }
                        ctx.fillStyle = 'rgba(' + rgb + ',' + d.a.toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.ellipse(d.x, d.y, d.r, d.r * (1 + Math.min(1.4, Math.abs(d.vy) * 0.12)), Math.atan2(d.vy, d.vx) + Math.PI / 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                function drawObsidian(delta) {
                    var g;
                    var target = html.classList.contains('ages-embers-low') ? 1 : 0;
                    state.low += (target - state.low) * 0.01 * delta;
                    var strength = 1 - state.low * 0.6;
                    /* The glow of a fire below the window. */
                    g = ctx.createLinearGradient(0, state.height, 0, state.height * 0.62);
                    g.addColorStop(0, 'rgba(224,116,46,' + (0.10 * strength).toFixed(3) + ')');
                    g.addColorStop(0.5, 'rgba(143,38,53,' + (0.05 * strength).toFixed(3) + ')');
                    g.addColorStop(1, 'rgba(143,38,53,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, state.height * 0.6, state.width, state.height * 0.4);
                    /* Now and then a gust bends everything sideways. */
                    state.nextGust -= delta;
                    if (state.nextGust <= 0) {
                        state.gustTarget = (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 1.4);
                        state.nextGust = rand(500, 1100);
                        window.setTimeout(function () { state.gustTarget = 0; }, rand(1800, 3200));
                    }
                    state.gust += (state.gustTarget - state.gust) * 0.02 * delta;
                    var i;
                    for (i = 0; i < state.ash.length; i++) {
                        var a = state.ash[i];
                        a.phase += a.spin * delta;
                        a.x += (a.vx + state.gust * 0.6 + Math.sin(a.phase) * 0.12) * delta;
                        a.y += a.vy * delta;
                        if (a.y < -20 || a.x < -30 || a.x > state.width + 30) { state.ash[i] = makeAsh(false); continue; }
                        ctx.fillStyle = 'rgba(166,160,154,' + ((0.10 + Math.sin(a.phase * 2) * 0.04) * strength).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.ellipse(a.x, a.y, a.r, a.r * Math.abs(Math.cos(a.phase)) + 0.3, a.phase, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    var spawnChance = 1 - state.low * 0.7;
                    for (i = 0; i < state.embers.length; i++) {
                        var e = state.embers[i];
                        e.life += delta;
                        e.phase += 0.05 * delta;
                        var near = nearPointer(e.x, e.y, 120);
                        e.x += (e.vx + state.gust + Math.sin(e.phase) * 0.22 + (near ? (e.x - pointer.x) * 0.004 : 0)) * delta;
                        e.y += e.vy * delta;
                        if (e.life > e.max || e.y < -10 || e.x < -40 || e.x > state.width + 40) {
                            if (Math.random() < spawnChance) { state.embers[i] = makeEmber(false); } else { e.y = -999; e.life = 0; }
                            continue;
                        }
                        var t = e.life / e.max;
                        var flicker = 0.75 + Math.sin(e.phase * 3.1) * 0.25;
                        var alpha = Math.max(0, (t < 0.1 ? t * 10 : 1 - (t - 0.1) / 0.9)) * flicker * strength * (0.55 + near * 0.6);
                        ctx.fillStyle = 'hsla(' + e.hue.toFixed(0) + ',95%,' + (58 + near * 20).toFixed(0) + '%,' + alpha.toFixed(3) + ')';
                        ctx.shadowColor = 'rgba(224,116,46,' + (alpha * 0.9).toFixed(3) + ')';
                        ctx.shadowBlur = 6;
                        ctx.beginPath();
                        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.shadowBlur = 0;
                    drawDrops(delta, '163,18,31');
                }
                function drawIlluminated(delta) {
                    state.low = 0;
                    /* The shaft of light from a high window. */
                    ctx.save();
                    ctx.translate(state.width * 0.12, -state.height * 0.05);
                    ctx.rotate(-0.42);
                    var g = ctx.createLinearGradient(0, 0, state.width * 0.32, 0);
                    g.addColorStop(0, 'rgba(255,240,205,0)');
                    g.addColorStop(0.5, 'rgba(255,240,205,0.20)');
                    g.addColorStop(1, 'rgba(255,240,205,0)');
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, state.width * 0.32, state.height * 1.7);
                    ctx.restore();
                    var i;
                    for (i = 0; i < state.motes.length; i++) {
                        var m = state.motes[i];
                        m.phase += m.speed * delta;
                        m.x += (m.vx + Math.sin(m.phase) * 0.05) * delta;
                        m.y += (m.vy + Math.cos(m.phase * 0.7) * 0.04) * delta;
                        if (m.x > state.width + 10) { m.x = -10; }
                        if (m.x < -10) { m.x = state.width + 10; }
                        if (m.y < -10) { m.y = state.height + 10; }
                        if (m.y > state.height + 10) { m.y = -10; }
                        var a = 0.16 + Math.sin(m.phase * 2) * 0.08 + nearPointer(m.x, m.y, 150) * 0.25;
                        ctx.fillStyle = 'rgba(137,101,47,' + Math.max(0, a).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    for (i = 0; i < state.leaf.length; i++) {
                        var l = state.leaf[i];
                        l.turn += l.spin * delta;
                        l.x += (l.vx + Math.sin(l.turn * 0.5) * 0.3) * delta;
                        l.y += l.vy * delta;
                        if (l.y > state.height + 20) { state.leaf[i] = makeLeaf(false); continue; }
                        var face = Math.cos(l.turn);
                        ctx.save();
                        ctx.translate(l.x, l.y);
                        ctx.rotate(l.turn * 0.3);
                        ctx.scale(Math.max(0.12, Math.abs(face)), 1);
                        ctx.fillStyle = face > 0 ? 'rgba(196,162,99,0.55)' : 'rgba(232,212,166,0.65)';
                        ctx.fillRect(-l.size / 2, -l.size / 2, l.size, l.size);
                        ctx.restore();
                    }
                    drawDrops(delta, '196,162,99');
                }
                function step(now) {
                    if (!state.running) { return; }
                    state.frameId = window.requestAnimationFrame(step);
                    if (document.hidden) { return; }
                    if (now - state.last < 33) { return; } /* about thirty frames a second */
                    var delta = state.last ? Math.min(3, (now - state.last) / 16.7) : 1;
                    state.last = now;
                    ctx.clearRect(0, 0, state.width, state.height);
                    if (state.dark) { drawObsidian(delta); } else { drawIlluminated(delta); }
                }
                state.start = function () {
                    if (state.running) { return; }
                    if (!canvas.parentNode) { document.body.insertBefore(canvas, document.body.firstChild); }
                    resize();
                    state.dark = isObsidian();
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
                /* The blow: blood in Obsidian, gilt in Illuminated. */
                state.blow = function (x, y) {
                    if (!state.running) { return; }
                    var count = state.dark ? Math.round(rand(7, 13)) : Math.round(rand(10, 16));
                    var spread = state.dark ? 1 : 0.6;
                    for (var i = 0; i < count && state.drops.length < 60; i++) {
                        var angle = rand(-Math.PI * 0.95, -Math.PI * 0.05);
                        var speed = rand(1.5, 4.6) * spread;
                        state.drops.push({
                            x: x,
                            y: y,
                            vx: Math.cos(angle) * speed,
                            vy: Math.sin(angle) * speed,
                            r: state.dark ? rand(1, 2.6) : rand(0.8, 1.8),
                            a: state.dark ? rand(0.45, 0.75) : rand(0.4, 0.7),
                            life: 0,
                            max: rand(40, 90)
                        });
                    }
                };
                state.readTheme = readTheme;
                return state;
            }

            function atmosphereWanted() {
                return AGES.atmosphere && motionAllowed() &&
                    mw.config.get('wgAction') === 'view' &&
                    window.innerWidth >= AGES.atmosphereMinWidth;
            }
            function startAtmosphere() {
                if (!atmosphereWanted()) { return; }
                if (!atmosphere) { atmosphere = createAtmosphere(); }
                if (atmosphere) { atmosphere.start(); }
            }
            function stopAtmosphere() {
                if (atmosphere) { atmosphere.stop(); }
            }
            /* A blow lands only in the margins, never on the page itself, and
               never on a control. */
            function isMarginTarget(target) {
                if (!target || !target.closest) { return false; }
                if (target.closest('a, button, input, textarea, select, label, [role="button"]')) { return false; }
                if (target.closest('.page, .fandom-community-header, .community-navigation, .global-navigation, .fandom-sticky-header, .ages-create, .notifications-placeholder')) { return false; }
                return true;
            }

            /* 17. Banners, wings and keepers. A page carries the banner named by
               a marker on the page, by its infobox theme, by its own title, or
               by its categories; otherwise it stays on the house's blood. It
               learns its wing (the shelf in the navigation) and the keeper
               whose hand holds the record the same way. */
            var BANNERS = ['blood', 'gilt', 'archive', 'wardens', 'ferelden', 'chantry', 'templars', 'circle',
                'veil', 'dalish', 'alienage', 'orzammar', 'carta', 'avvar', 'wilds', 'darkspawn', 'orlais',
                'crows', 'qunari', 'tevinter', 'highever', 'aeducan', 'aedan', 'daylen', 'brenna', 'colban',
                'theron', 'kallian', 'neria', 'duran', 'natia', 'alistair', 'morrigan', 'leliana', 'zevran',
                'sten', 'wynne', 'oghren', 'shale', 'jowan', 'rabbit', 'barkspawn'];
            var TITLE_BANNERS = {
                'aedan cousland': 'aedan', 'daylen amell': 'daylen', 'brenna': 'brenna',
                'colban havardsen': 'colban', 'theron mahariel': 'theron', 'kallian tabris': 'kallian',
                'neria surana': 'neria', 'duran aeducan': 'duran', 'natia brosca': 'natia',
                'alistair': 'alistair', 'morrigan': 'morrigan', 'leliana': 'leliana',
                'zevran arainai': 'zevran', 'sten': 'sten', 'wynne': 'wynne', 'oghren': 'oghren',
                'shale': 'shale', 'jowan': 'jowan', 'rabbit': 'rabbit', 'barkspawn': 'barkspawn'
            };
            var CATEGORY_BANNERS = [
                [/darkspawn|the blight|\bblight\b|archdemon|broodmother/, 'darkspawn'],
                [/grey wardens?/, 'wardens'],
                [/templar/, 'templars'],
                [/circle of magi|\bmages?\b|\bmagi\b/, 'circle'],
                [/\bfade\b|spirits?\b|demons?\b|the veil/, 'veil'],
                [/chantry|andrastian/, 'chantry'],
                [/dalish/, 'dalish'],
                [/alienage|city elves/, 'alienage'],
                [/carta|dust town|casteless/, 'carta'],
                [/aeducan/, 'aeducan'],
                [/orzammar|dwar(f|ves|ven)|deep roads|shaper/, 'orzammar'],
                [/avvar|frostback/, 'avvar'],
                [/chasind|korcari|witches of the wilds/, 'wilds'],
                [/antivan crows|\bcrows\b|antiva/, 'crows'],
                [/orlais|orlesian/, 'orlais'],
                [/qunari|\bqun\b/, 'qunari'],
                [/tevinter|magisters?/, 'tevinter'],
                [/highever|cousland/, 'highever'],
                [/codex|history|records?\b/, 'archive'],
                [/ferelden/, 'ferelden']
            ];
            var WING_LABEL = {
                characters: 'Characters', world: 'The World', lore: 'Lore',
                chronicle: 'The Chronicle', archive: 'The Archive'
            };
            var WING_RULES = [
                [/(^|\|)characters?(\||$)|characters\b|companions\b|heroes of ferelden\b|mabari|famil(y|ies)\b|houses?\b|(^|\|)(humans|elves|dwarves|qunari)(\||$)/, 'characters'],
                [/locations?\b|places?\b|cities\b|\bcity\b|villages?\b|fortress(es)?\b|ruins\b|thaigs?\b|regions?\b|(^|\|)ferelden(\||$)|(^|\|)thedas(\||$)/, 'world'],
                [/chapters?\b|episodes?\b|volumes?\b|the chronicle|timeline|(^|\|)the ages(\||$)|series\b/, 'chronicle'],
                [/lore\b|factions?\b|orders?\b|codex|bestiary|armory|magic|history|religion|languages?\b|the blight|darkspawn/, 'lore']
            ];
            var KEEPERS = ['shaper', 'chantry', 'dalish', 'storyteller'];

            function categoryText() {
                return (mw.config.get('wgCategories') || []).join('|').toLowerCase();
            }
            function inferBanner() {
                var marked = document.querySelector('.page-content [data-ages-banner]');
                if (marked) {
                    var named = (marked.getAttribute('data-ages-banner') || '').toLowerCase();
                    if (BANNERS.indexOf(named) !== -1) { return named; }
                }
                var box = document.querySelector('.page-content .portable-infobox[class*="pi-theme-"]');
                if (box) {
                    var match = /pi-theme-([\w-]+)/.exec(box.className);
                    if (match && BANNERS.indexOf(match[1]) !== -1) { return match[1]; }
                }
                var title = String(mw.config.get('wgTitle') || '').toLowerCase();
                if (Object.prototype.hasOwnProperty.call(TITLE_BANNERS, title)) { return TITLE_BANNERS[title]; }
                var cats = categoryText();
                for (var i = 0; i < CATEGORY_BANNERS.length; i++) {
                    if (CATEGORY_BANNERS[i][0].test(cats)) { return CATEGORY_BANNERS[i][1]; }
                }
                return null;
            }
            function inferWing() {
                var marked = document.querySelector('.page-content [data-ages-wing]');
                if (marked) {
                    var named = (marked.getAttribute('data-ages-wing') || '').toLowerCase();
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
            function inferKeeper(banner) {
                var ledger = document.querySelector('.page-content .ages-ledger');
                if (ledger) {
                    for (var i = 0; i < KEEPERS.length; i++) {
                        if (ledger.classList.contains('ages-ledger--' + KEEPERS[i])) { return KEEPERS[i]; }
                    }
                }
                if (banner === 'orzammar' || banner === 'aeducan' || banner === 'carta' || banner === 'duran' || banner === 'natia' || banner === 'oghren' || banner === 'shale') { return 'shaper'; }
                if (banner === 'dalish' || banner === 'theron' || banner === 'alienage' || banner === 'kallian') { return 'dalish'; }
                if (banner === 'chantry' || banner === 'circle' || banner === 'templars' || banner === 'archive' || banner === 'leliana' || banner === 'wynne') { return 'chantry'; }
                if (wing === 'lore' || wing === 'world') { return 'chantry'; }
                return 'storyteller';
            }
            function setBannerWingKeeper() {
                var banner = inferBanner();
                if (banner) {
                    html.setAttribute('data-ages-banner', banner);
                } else {
                    html.removeAttribute('data-ages-banner');
                }
                wing = inferWing();
                html.setAttribute('data-ages-wing', wing);
                keeper = inferKeeper(banner);
                html.setAttribute('data-ages-keeper', keeper);
                return banner;
            }

            /* 18. The navigation banners. Each learns its wing and call sign. */
            var NAV_RULES = [
                [/\bchronicle\b|\bseries\b|\bchapters?\b|\bstory\b/i, 'chronicle', 'The telling, chapter by chapter'],
                [/\bcharacters?\b|\bpeople\b|\bcast\b|\bheroes\b/i, 'characters', 'Every name a wound'],
                [/\bworld\b|\blocations?\b|\bplaces?\b|\bferelden\b|\bthedas\b/i, 'world', 'From the Frostbacks to the Waking Sea'],
                [/\blore\b|\bcodex\b|\bhistory\b|\bfactions?\b/i, 'lore', 'What the Chantry would rather you forgot'],
                [/\bexplore\b|\bcommunity\b/i, 'explore', 'Walk the halls']
            ];
            function tagNavBanners() {
                if (!AGES.navBanners) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > li, .community-navigation .wds-tabs > li'), function (tab) {
                    if (tab.getAttribute('data-ages-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').trim();
                    for (var i = 0; i < NAV_RULES.length; i++) {
                        if (NAV_RULES[i][0].test(text)) {
                            tab.setAttribute('data-ages-wing', NAV_RULES[i][1]);
                            tab.setAttribute('data-ages-motto', NAV_RULES[i][2]);
                            return;
                        }
                    }
                });
            }

            /* 19. The standard: the filed sign, hung as a cloth banner from the
               top edge of the community header. */
            function addFiledSign() {
                if (!AGES.filedSign || document.querySelector('.ages-filed')) { return; }
                var host = document.querySelector('.fandom-community-header');
                if (!host) { return; }
                var sign = element('span', 'ages-filed');
                sign.setAttribute('data-ages-wing', wing);
                sign.setAttribute('role', 'img');
                sign.setAttribute('aria-label', 'This page is filed under ' + WING_LABEL[wing]);
                sign.title = 'Filed under ' + WING_LABEL[wing];
                var pennant = element('span', 'ages-filed__pennant');
                pennant.setAttribute('aria-hidden', 'true');
                sign.appendChild(pennant);
                sign.appendChild(element('span', 'ages-filed__name', WING_LABEL[wing]));
                host.appendChild(sign);
                html.classList.add('ages-standard');
            }

            /* 19b. The herald: a line under the wordmark that calls out each
               wing's words while the reader's hand is over its tab. */
            var heraldWords = null;
            var heraldTimer = null;
            function heraldSay(text, wingKey) {
                var herald = document.querySelector('.ages-herald');
                if (!herald || !heraldWords) { return; }
                if (heraldTimer) { window.clearTimeout(heraldTimer); }
                herald.classList.add('ages-herald--turn');
                heraldTimer = window.setTimeout(function () {
                    heraldWords.textContent = text;
                    if (wingKey) {
                        herald.setAttribute('data-ages-wing', wingKey);
                        herald.classList.add('ages-herald--calling');
                    } else {
                        herald.removeAttribute('data-ages-wing');
                        herald.classList.remove('ages-herald--calling');
                    }
                    herald.classList.remove('ages-herald--turn');
                }, 140);
            }
            function addHerald() {
                if (!AGES.herald || document.querySelector('.ages-herald')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var herald = element('span', 'ages-herald');
                herald.setAttribute('aria-hidden', 'true');
                var mark = element('span', 'ages-herald__mark');
                herald.appendChild(mark);
                heraldWords = element('span', 'ages-herald__words', AGES.heraldWords);
                herald.appendChild(heraldWords);
                host.appendChild(herald);
            }
            function bindHerald() {
                if (!AGES.herald) { return; }
                each(document.querySelectorAll('.fandom-community-header__local-navigation .wds-tabs > li'), function (tab) {
                    if (tab.getAttribute('data-ages-herald')) { return; }
                    tab.setAttribute('data-ages-herald', '1');
                    var call = function () {
                        var words = tab.getAttribute('data-ages-motto');
                        if (words) { heraldSay(words, tab.getAttribute('data-ages-wing')); }
                    };
                    var rest = function () { heraldSay(AGES.heraldWords, null); };
                    tab.addEventListener('mouseenter', call);
                    tab.addEventListener('focusin', call);
                    tab.addEventListener('mouseleave', rest);
                    tab.addEventListener('focusout', rest);
                });
            }

            /* 28. Wordmark and banner fallbacks. If the wordmark file has not
               been uploaded, the community name is lettered instead. On the
               Main Page, if the banner is missing, html.ages-no-banner lets
               Mainpage.css draw its own stand-in. */
            function probeImage(file, missingClass) {
                var probe = new window.Image();
                probe.onerror = function () { html.classList.add(missingClass); };
                probe.src = mw.util.getUrl('Special:FilePath/' + file);
            }
            function checkWordmark() {
                if (!AGES.wordmarkCheck) { return; }
                probeImage(AGES.wordmarkFile, 'ages-no-wordmark');
                if (document.querySelector('.ages-mp-banner')) {
                    probeImage(AGES.bannerFile, 'ages-no-banner');
                }
            }

            /* 21. The drip. One drop in the fringe along the ribbon's lower edge
               swells and lets go, now and then, while the header is in view. */
            var DRIP_POINTS = [6, 11.5, 23, 37, 48, 58.5, 71, 83, 94];
            function scheduleDrip() {
                if (!AGES.drips) { return; }
                window.setTimeout(function () {
                    var ribbon = document.querySelector('.fandom-community-header__local-navigation');
                    var menuOpen = ribbon && (ribbon.querySelector('.wds-dropdown:hover') || ribbon.querySelector('.wds-is-active'));
                    if (ribbon && !menuOpen && motionAllowed() && !document.hidden && !html.classList.contains('ages-embers-low')) {
                        var rect = ribbon.getBoundingClientRect();
                        if (rect.bottom > 0 && rect.bottom < window.innerHeight) {
                            var drop = element('span', 'ages-drip');
                            drop.setAttribute('aria-hidden', 'true');
                            drop.style.left = 'calc(18px + (100% - 36px) * ' + (pick(DRIP_POINTS) / 100) + ')';
                            ribbon.appendChild(drop);
                            window.setTimeout(function () {
                                if (drop.parentNode) { drop.parentNode.removeChild(drop); }
                            }, 3000);
                        }
                    }
                    scheduleDrip();
                }, rand(11000, 24000));
            }

            /* 22. The fire burns low. Left alone, the page dims a little, and
               wakes again at the reader's first movement. */
            var idleTimer = null;
            function wakeFromIdle() {
                if (html.classList.contains('ages-embers-low')) { html.classList.remove('ages-embers-low'); }
                if (!AGES.burnLow) { return; }
                if (idleTimer) { window.clearTimeout(idleTimer); }
                idleTimer = window.setTimeout(function () {
                    if (document.hidden) { wakeFromIdle(); return; }
                    html.classList.add('ages-embers-low');
                }, AGES.idleAfter);
            }

            /* 23. The Veil tears when Obsidian becomes Illuminated, or back. */
            var tearLayer = null;
            var lastDark = null;
            function onThemeMaybeChanged() {
                var dark = isObsidian();
                if (lastDark === null) { lastDark = dark; return; }
                if (dark === lastDark) { return; }
                lastDark = dark;
                if (atmosphere && atmosphere.running) { atmosphere.readTheme(); }
                if (AGES.veilTear && motionAllowed()) {
                    if (!tearLayer) {
                        tearLayer = element('div', 'ages-tear');
                        tearLayer.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(tearLayer);
                    }
                    html.classList.remove('ages-veil-tear');
                    void tearLayer.offsetWidth;
                    html.classList.add('ages-veil-tear');
                    window.setTimeout(function () { html.classList.remove('ages-veil-tear'); }, 1400);
                }
            }

            /* 25. The colophon: set beneath the closing cut when the reader
               reaches it, in the hand of the keeper who holds the record. */
            var KEEPER_LINES = {
                shaper: ['Here ends the Memory', 'cut by the Shaperate of Orzammar'],
                chantry: ['Here ends the record', 'copied by the scholars of the Chantry'],
                dalish: ['Here ends the telling', 'carried by the Keepers of the clans'],
                storyteller: ['And there it ends', 'as the storytellers tell it']
            };
            function addColophon(scope) {
                if (!AGES.colophon || !isArticleView) { return; }
                each(scope.querySelectorAll('.ages-article-end'), function (end) {
                    if (end.getAttribute('data-ages-end-ready')) { return; }
                    end.setAttribute('data-ages-end-ready', '1');
                    var words = KEEPER_LINES[keeper] || KEEPER_LINES.storyteller;
                    var colophon = element('span', 'ages-colophon', words[0]);
                    colophon.appendChild(element('span', 'ages-colophon__by', words[1]));
                    colophon.appendChild(element('span', 'ages-colophon__filed', 'Filed under ' + WING_LABEL[wing]));
                    end.parentNode.insertBefore(colophon, end.nextSibling);
                    whenSeen(colophon, function () {
                        colophon.classList.add('is-written');
                    });
                });
            }

            /* 27. Struck names are crossed out when they come into view. */
            function addStrikes(scope) {
                if (!AGES.strikes) { return; }
                each(scope.querySelectorAll('.ages-strike'), function (node) {
                    if (node.getAttribute('data-ages-strike-ready')) { return; }
                    node.setAttribute('data-ages-strike-ready', '1');
                    whenSeen(node, function () {
                        window.setTimeout(function () { node.classList.add('is-struck'); }, 300);
                    });
                });
            }

            /* Still, from the standalone control. */
            function setStillness(still) {
                html.classList.toggle('ages-still', still);
                writeStore(AGES.stillKey, still ? '1' : '0');
                if (still) {
                    stopAtmosphere();
                    resetTilts();
                } else {
                    startAtmosphere();
                }
            }

            function initializeContent(scope) {
                if (!isArticleView || !scope || !scope.querySelectorAll) { return; }
                addSectionLinks(scope);
                addBlots(scope);
                addCollapsiblePanels(scope);
                addSearchableTables(scope);
                addCodeCopyButtons(scope);
                addImageArrival(scope);
                addScrollReveal(scope);
                addTorchlight(scope);
                addCounters(scope);
                addScribing(scope);
                addColophon(scope);
                addStrikes(scope);
                scheduleFloatGuard();
            }

            /* Start. The page learns its banner, wing and keeper before
               anything is drawn. */
            setBannerWingKeeper();
            checkWordmark();
            addDesk();
            addAscend();
            addFuse();
            addStillControl();
            tagNavBanners();
            addFiledSign();
            addHerald();
            bindHerald();
            initializeContent(document);
            updateScrollUI();
            startAtmosphere();
            scheduleDrip();
            lastDark = isObsidian();
            wakeFromIdle();

            window.addEventListener('scroll', function () {
                onScroll();
                wakeFromIdle();
            }, { passive: true });
            window.addEventListener('resize', function () {
                onScroll();
                scheduleFloatGuard();
                if (atmosphere) {
                    if (atmosphereWanted()) {
                        if (atmosphere.running) { atmosphere.resize(); } else { atmosphere.start(); }
                    } else {
                        atmosphere.stop();
                    }
                }
            }, { passive: true });
            window.addEventListener('load', scheduleFloatGuard);

            /* The pointer: embers lean away from it and dust brightens near it,
               the torch follows it, and a blow on the margin throws blood or
               gilt. */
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
                if (!AGES.blows || !atmosphere || !motionAllowed()) { return; }
                if (!isMarginTarget(event.target)) { return; }
                atmosphere.blow(event.clientX, event.clientY);
            }, { passive: true });
            document.addEventListener('keydown', wakeFromIdle);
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

            /* Content inserted later by MediaWiki (previews, live edits). */
            mw.hook('wikipage.content').add(function ($content) {
                root = getArticleRoot();
                if ($content && $content[0]) { initializeContent($content[0]); }
                addDesk();
                addFuse();
                onScroll();
            });

            /* Retry only during Fandom's initial header hydration. */
            [350, 1000, 2500, 5000, 9000].forEach(function (delay) {
                window.setTimeout(function () {
                    addDesk();
                    tagNavBanners();
                    addFiledSign();
                    addHerald();
                    bindHerald();
                }, delay);
            });
        });
    }, function (error) {
        if (mw.log && mw.log.warn) { mw.log.warn('The Ages Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);