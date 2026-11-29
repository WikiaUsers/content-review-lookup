/* =====================================================================
   STRAYS OF GOLD WIKI | MediaWiki:Common.js | The Expedition Archive
   Reader interaction and editor conveniences.
   Revision: Stage 01 foundation rebuild.
   Works with MediaWiki:Common.css (classes .sog-*, tokens --sog-*,
   attributes data-sog-*). Every feature can be switched off in SOG below.

   WHAT IT DOES
   01  New Page shortcut where the header has none
   02  Back to top button
   03  Reading progress line, in the page's topic accent
   04  Section permalinks: copy a link to any heading
   05  Spoilers that reveal on click, Enter or Space
   06  Accessible accordions, navboxes and spoiler panels
   07  Table and registry filters: search box and facet chips
   08  Copy buttons on code blocks
   09  Reader dock: remembered reduced motion, reading length, copy link
   10  Scroll reveal for headings, panels and illustrations
   11  Float guard: illustrations never hang into the next section
   12  Image arrival: loading images fade in instead of popping
   13  Spotlight and tilt on cards (precise pointers only)
   14  Counters that count up once when first seen
   15  Cipher text that resolves from shifting glyphs once
   16  Day and night readout, by the reader's own clock
   17  Gentle parallax for elements marked data-sog-parallax
   18  Atmosphere: a navigational chart and drifting dust in the margins
   19  Topic accent: each page takes the color of its subject's founder
   20  Portal accents: navigation tabs take their portal's color
   21  Founder pips beside the wordmark
   22  Heading glint as each section arrives
   23  Theme wash when the reader switches theme
   24  End of record mark

   RULES IT KEEPS
   No third party code, network requests, tracking or automatic edits.
   localStorage holds one preference only: the reader's motion choice.
   No change to wiki content, canon, global navigation or advertisements.
   Nothing here speaks for the founders or presents itself as a mind: the
   archive's personality is a design effect, not a character.
   Content never depends on this script. ES5 syntax throughout.
   Every motion feature respects prefers-reduced-motion and the reader's
   remembered choice (html.sog-still).

   INSTALL: MediaWiki:Common.js on the Strays of Gold wiki.
   Fandom must review and approve each revision of site JavaScript before
   it runs for readers.
   ===================================================================== */
/* global mw, jQuery */
(function ($, mw, window, document) {
    'use strict';

    if (!$ || !mw || !mw.loader || !mw.config || window.StraysOfGoldCommonJSLoaded) {
        return;
    }
    window.StraysOfGoldCommonJSLoaded = true;

    /* Switch any enhancement off here without removing its code. */
    var SOG = {
        newPageButton: true,
        backToTop: true,
        readingProgress: true,
        sectionPermalinks: true,
        interactiveSpoilers: true,
        collapsiblePanels: true,
        filters: true,
        codeCopyButtons: true,
        readerDock: true,
        scrollReveal: true,
        floatGuard: true,
        imageArrival: true,
        spotlight: true,
        tilt: true,
        counters: true,
        cipher: true,
        dayNight: true,
        parallax: true,
        atmosphere: true,
        topicAccent: true,
        portalAccents: true,
        founderPips: true,
        headingGlint: true,
        themeWash: true,
        endMark: true,
        /* Set to true only after the header art and wordmark image exist
           and their tokens are set in Common.css section 64. */
        brandArt: false,
        backToTopAfter: 520,
        atmosphereMinWidth: 1100,
        wordsPerMinute: 230,
        stillnessKey: 'sog-archive-stillness'
    };

    var html = document.documentElement;
    html.classList.add('sog-js');

    /* The reader's motion choice is applied before anything is drawn. */
    function readStillness() {
        try { return window.localStorage.getItem(SOG.stillnessKey) === '1'; } catch (ignore) { return false; }
    }
    function writeStillness(on) {
        try { window.localStorage.setItem(SOG.stillnessKey, on ? '1' : '0'); } catch (ignore) { /* private mode */ }
    }
    if (readStillness()) { html.classList.add('sog-still'); }
    if (SOG.brandArt) { html.classList.add('sog-brand-art'); }

    /* The eight founders, in the order they joined the Strays. Names and
       disciplines are canon; the accent mapping is presentation only. */
    var FOUNDER_ORDER = ['lemond', 'arles', 'cassidee', 'naomi', 'kenson', 'mia', 'yosef', 'kelly'];
    var FOUNDERS = {
        lemond: { name: 'Lemond Cotton', field: 'leadership and expedition administration' },
        arles: { name: 'Arles Masses', field: 'history, archaeology and historical geography' },
        cassidee: { name: 'Cassidee Hawes', field: 'engineering and maritime research' },
        naomi: { name: 'Naomi Moon', field: 'information research and archives' },
        kenson: { name: 'Kenson Saint Cyr', field: 'documentary, anthropology and oral history' },
        mia: { name: 'Mía Dávalos', field: 'provenance, collections and historical property' },
        yosef: { name: 'Yosef Rabinowicz', field: 'languages, philology and manuscripts' },
        kelly: { name: 'Kalliyan Chhim', field: 'biology, zoology and conservation' }
    };
    /* Page titles that belong to one founder. Lowercase, accents kept. */
    var FOUNDER_TITLES = {
        'lemond cotton': 'lemond', 'arles masses': 'arles', 'cassidee hawes': 'cassidee',
        'naomi moon': 'naomi', 'kenson saint cyr': 'kenson', 'mía dávalos': 'mia',
        'yosef rabinowicz': 'yosef', 'kalliyan chhim': 'kelly'
    };
    /* Subject words in categories and titles, most specific first. */
    var TOPIC_RULES = [
        [/species|biolog|wildlife|conservation|specimen|ecolog|organism|zoolog|habitat|flora|fauna/, 'kelly'],
        [/manuscript|document|language|linguist|grimoire|practice|metaphysic|pantheon|primordial host|heaven|hell|boundary|domain|scripture|inscription|translation/, 'yosef'],
        [/treasure|artifact|artefact|relic|provenance|collection|collector|historical property|heirloom/, 'mia'],
        [/vessel|aircraft|maritime|shipwreck|engineering|equipment|material|technology|instrument|dock/, 'cassidee'],
        [/organization|organisation|institution|government|agency|expedition|business|society|program/, 'lemond'],
        [/character|famil|biograph|documentary|photograph|oral history|culture|communit|allies|explorer|antagonist|rival|people/, 'kenson'],
        [/archive|repository|information|database|registry|template|help|policy/, 'naomi'],
        [/history|civilization|civilisation|archaeolog|site|geograph|country|countries|cit(y|ies)|region|landmark|era|timeline|deluge|first human|atlas/, 'arles']
    ];
    /* Portal labels in MediaWiki:Wiki-navigation, matched by text so the
       accents survive any reordering. */
    var PORTAL_RULES = [
        [/^explore$/i, 'naomi'],
        [/^characters$/i, 'kenson'],
        [/^world\b/i, 'arles'],
        [/^treasures$/i, 'mia'],
        [/extraordinary/i, 'kelly'],
        [/story|lore/i, 'yosef']
    ];

    mw.loader.using(['mediawiki.util']).then(function () {
        $(function () {
            var action = mw.config.get('wgAction');
            var namespace = Number(mw.config.get('wgNamespaceNumber'));
            var isView = action === 'view';
            var isArticleView = isView && namespace >= 0;
            var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
            var finePointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : false;
            var createPageUrl = mw.util.getUrl('Special:CreatePage');
            var root = getArticleRoot();
            var progressBar = null;
            var topButton = null;
            var dockApi = null;
            var scrollQueued = false;
            var lastHeaderCheck = 0;
            var revealObserver = null;
            var seenObserver = null;
            var guardTimer = null;
            var parallaxNodes = [];
            var atmosphere = null;
            var topic = 'arles';
            var pointer = { x: -9999, y: -9999, active: false };
            var reading = { words: 0, minutes: 0 };

            if (mw.config.get('wgIsMainPage')) { html.classList.add('sog-mainpage'); }
            html.setAttribute('data-sog-ns', String(namespace));

            /* ---------- helpers ---------- */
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
                return !reduced && !html.classList.contains('sog-still');
            }
            function notice(message) {
                if (typeof mw.notify === 'function') {
                    mw.notify(message, { title: 'Strays of Gold', autoHide: true, tag: 'sog' });
                }
            }
            function insideInfobox(node) {
                return !!(node.closest && node.closest('.portable-infobox'));
            }
            function isNight() {
                return !(document.body.classList.contains('theme-fandomdesktop-light') ||
                    document.body.getAttribute('data-theme') === 'light');
            }
            /* Lowercase and strip accents, so "mia" finds "Mía". */
            function fold(text) {
                var value = String(text || '').toLowerCase();
                if (value.normalize) {
                    value = value.normalize('NFD').replace(/[̀-ͯ]/g, '');
                }
                return value;
            }
            var idCounter = 0;
            function uid(prefix) {
                idCounter += 1;
                return prefix + '-' + idCounter + '-' + Math.random().toString(36).slice(2, 7);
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
            function copyText(value, done) {
                function finish(ok) {
                    if (!ok) { notice('Copy failed. Select the text and copy it by hand.'); }
                    if (done) { done(ok); }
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

            /* One shared observer for "do this once, the first time it is seen". */
            function whenSeen(node, callback) {
                if (!('IntersectionObserver' in window)) { callback(node); return; }
                if (!seenObserver) {
                    seenObserver = new window.IntersectionObserver(function (entries) {
                        entries.forEach(function (entry) {
                            if (!entry.isIntersecting) { return; }
                            seenObserver.unobserve(entry.target);
                            var list = entry.target.sogSeenCallbacks || [];
                            entry.target.sogSeenCallbacks = [];
                            list.forEach(function (fn) { fn(entry.target); });
                        });
                    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
                }
                node.sogSeenCallbacks = node.sogSeenCallbacks || [];
                node.sogSeenCallbacks.push(callback);
                seenObserver.observe(node);
            }

            /* ---------- 19. Topic accent ---------- */
            function inferTopic() {
                var marked = document.querySelector('.page-content [data-sog-topic]');
                if (marked) {
                    var named = String(marked.getAttribute('data-sog-topic') || '').toLowerCase();
                    if (FOUNDERS[named]) { return named; }
                }
                var record = document.querySelector('.page-content .sog-record, .page-content .sog-filed');
                if (record) {
                    var match = /sog-(?:record|filed)--(\w+)/.exec(record.className || '');
                    if (match && FOUNDERS[match[1]]) { return match[1]; }
                }
                if (mw.config.get('wgIsMainPage')) { return 'kenson'; }
                if (namespace === -1 || namespace === 8 || namespace === 10 || namespace === 828) { return 'naomi'; }
                if (namespace === 6) { return 'kenson'; }
                var title = String(mw.config.get('wgTitle') || '').toLowerCase().replace(/\s*\(.*\)$/, '');
                if (FOUNDER_TITLES[title]) { return FOUNDER_TITLES[title]; }
                var haystack = ((mw.config.get('wgCategories') || []).join('|') + '|' + title).toLowerCase();
                for (var i = 0; i < TOPIC_RULES.length; i++) {
                    if (TOPIC_RULES[i][0].test(haystack)) { return TOPIC_RULES[i][1]; }
                }
                return 'arles';
            }
            function setTopic(value) {
                topic = FOUNDERS[value] ? value : 'arles';
                if (SOG.topicAccent) { html.setAttribute('data-sog-topic', topic); }
                each(document.querySelectorAll('.sog-pips__pip'), function (pip) {
                    pip.classList.toggle('is-on', pip.getAttribute('data-founder') === topic);
                });
            }

            /* ---------- 20. Portal accents ---------- */
            function tagPortals() {
                if (!SOG.portalAccents) { return; }
                each(document.querySelectorAll(
                    '.fandom-community-header__local-navigation .wds-tabs > .wds-tabs__tab, ' +
                    '.community-navigation .wds-tabs > .wds-tabs__tab'
                ), function (tab) {
                    if (tab.getAttribute('data-sog-wing')) { return; }
                    var label = tab.querySelector('.wds-tabs__tab-label');
                    var text = (label ? label.textContent : tab.textContent || '').replace(/\s+/g, ' ').trim();
                    for (var i = 0; i < PORTAL_RULES.length; i++) {
                        if (PORTAL_RULES[i][0].test(text)) {
                            tab.setAttribute('data-sog-wing', PORTAL_RULES[i][1]);
                            return;
                        }
                    }
                });
            }

            /* ---------- 21. Founder pips ---------- */
            function addFounderPips() {
                if (!SOG.founderPips || document.querySelector('.sog-pips')) { return; }
                var host = document.querySelector('.fandom-community-header__community-name-wrapper');
                if (!host) { return; }
                var strip = element('span', 'sog-pips');
                strip.setAttribute('aria-hidden', 'true');
                FOUNDER_ORDER.forEach(function (key) {
                    var pip = element('span', 'sog-pips__pip sog-pips__pip--' + key);
                    pip.setAttribute('data-founder', key);
                    pip.title = FOUNDERS[key].name + ': ' + FOUNDERS[key].field;
                    if (key === topic) { pip.classList.add('is-on'); }
                    strip.appendChild(pip);
                });
                host.appendChild(strip);
            }

            /* ---------- 01. New Page shortcut ---------- */
            /* Added only where Fandom's own "add new page" control is absent,
               so the header never shows two. */
            function addNewPageButton() {
                if (!SOG.newPageButton || !mw.config.get('wgUserName')) { return; }
                var hosts = document.querySelectorAll('.fandom-community-header .wiki-tools, .fandom-sticky-header .wiki-tools');
                if (!hosts.length) { hosts = document.querySelectorAll('.page-header__actions'); }
                each(hosts, function (host, index) {
                    if (host.querySelector('.sog-sticky-newpage, .wiki-tools__add-new-page')) { return; }
                    var where = host.closest('.fandom-sticky-header') ? 'sticky' :
                        host.closest('.fandom-community-header') ? 'community' : 'page-' + index;
                    var link = element('a', 'sog-sticky-newpage');
                    link.id = 'sog-newpage-' + where;
                    link.href = createPageUrl;
                    link.title = 'Create a new page';
                    var icon = element('span', 'sog-sticky-newpage__icon', '+');
                    icon.setAttribute('aria-hidden', 'true');
                    link.appendChild(icon);
                    link.appendChild(element('span', 'sog-sticky-newpage__label', 'New page'));
                    host.insertBefore(link, host.firstChild);
                });
            }

            /* ---------- 02. Back to top ---------- */
            function addBackToTop() {
                if (!SOG.backToTop || topButton || !isView) { return; }
                topButton = element('button', 'sog-back-to-top');
                topButton.type = 'button';
                topButton.id = 'sog-back-to-top';
                topButton.setAttribute('aria-label', 'Back to the top of the page');
                topButton.appendChild(element('span', 'sog-back-to-top__label', 'Top'));
                topButton.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: motionAllowed() ? 'smooth' : 'auto' });
                    var target = document.querySelector('.page-header__title, #firstHeading');
                    if (target) {
                        if (!target.hasAttribute('tabindex')) { target.setAttribute('tabindex', '-1'); }
                        target.focus({ preventScroll: true });
                    }
                });
                document.body.appendChild(topButton);
            }

            /* ---------- 03. Reading progress ---------- */
            function addReadingProgress() {
                if (!SOG.readingProgress || !isArticleView || progressBar || !root) { return; }
                if (mw.config.get('wgIsMainPage')) { return; }
                progressBar = element('div', 'sog-reading-progress');
                progressBar.setAttribute('aria-hidden', 'true');
                progressBar.appendChild(element('div', 'sog-reading-progress__fill'));
                document.body.appendChild(progressBar);
            }
            function updateScrollUI() {
                scrollQueued = false;
                var y = window.pageYOffset || document.documentElement.scrollTop || 0;
                var viewH = window.innerHeight || document.documentElement.clientHeight;
                /* Reattach if Fandom recreates its sticky header after scrolling. */
                if (SOG.newPageButton && y > 100 && Date.now() - lastHeaderCheck > 1500) {
                    lastHeaderCheck = Date.now();
                    addNewPageButton();
                    tagPortals();
                }
                if (topButton) { topButton.classList.toggle('is-visible', y > SOG.backToTopAfter); }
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

            /* ---------- 04. Section permalinks ---------- */
            function addSectionPermalinks(scope) {
                if (!SOG.sectionPermalinks) { return; }
                each(scope.querySelectorAll('h2, h3'), function (heading) {
                    if (!heading.closest('.page-content') || insideInfobox(heading)) { return; }
                    if (heading.classList.contains('pi-title') || heading.classList.contains('pi-header')) { return; }
                    if (heading.querySelector('.sog-section-permalink')) { return; }
                    var headline = heading.querySelector('.mw-headline[id]');
                    var id = headline ? headline.id : heading.id;
                    if (!id) { return; }
                    var label = (headline || heading).textContent.replace(/\s+/g, ' ').trim();
                    var button = element('button', 'sog-section-permalink', '§');
                    button.type = 'button';
                    button.title = 'Copy a link to this section';
                    button.setAttribute('aria-label', 'Copy a link to the section ' + label);
                    button.addEventListener('click', function (event) {
                        event.preventDefault();
                        var url = window.location.href.split('#')[0] + '#' + encodeURIComponent(id);
                        copyText(url, function (ok) {
                            if (!ok) { return; }
                            button.classList.add('is-copied');
                            button.title = 'Link copied';
                            notice('Link to "' + label + '" copied.');
                            window.setTimeout(function () {
                                button.classList.remove('is-copied');
                                button.title = 'Copy a link to this section';
                            }, 1600);
                        });
                    });
                    heading.appendChild(button);
                });
            }

            /* ---------- 05. Spoilers ---------- */
            function addInteractiveSpoilers(scope) {
                if (!SOG.interactiveSpoilers) { return; }
                each(scope.querySelectorAll('.sog-spoiler'), function (spoiler) {
                    if (spoiler.getAttribute('data-sog-spoiler-ready') || spoiler.hasAttribute('data-sog-no-reveal')) { return; }
                    if (spoiler.querySelector('button,a,input,select,textarea')) { return; }
                    spoiler.setAttribute('data-sog-spoiler-ready', '1');
                    if (!spoiler.hasAttribute('tabindex')) { spoiler.tabIndex = 0; }
                    spoiler.setAttribute('role', 'button');
                    spoiler.setAttribute('aria-label', 'Spoiler. Activate to reveal or hide.');
                    spoiler.setAttribute('aria-pressed', spoiler.classList.contains('sog-spoiler-revealed') ? 'true' : 'false');
                    function toggle() {
                        var open = spoiler.classList.toggle('sog-spoiler-revealed');
                        spoiler.setAttribute('aria-pressed', open ? 'true' : 'false');
                    }
                    spoiler.addEventListener('click', toggle);
                    spoiler.addEventListener('keydown', function (event) {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            toggle();
                        }
                    });
                });
            }

            /* ---------- 06. Accordions, navboxes and spoiler panels ---------- */
            /* Respects MediaWiki's native mw-collapsible when present. */
            function addCollapsiblePanels(scope) {
                if (!SOG.collapsiblePanels) { return; }
                var configs = [
                    ['.sog-accordion', '.sog-accordion__head', '.sog-accordion__content'],
                    ['.sog-spoiler-panel', '.sog-spoiler-panel__head', '.sog-spoiler-panel__content'],
                    ['.sog-navbox', '.sog-navbox__head', '.sog-navbox__content,.sog-navbox__row,.sog-navbox__above,.sog-navbox__below']
                ];
                configs.forEach(function (config) {
                    each(scope.querySelectorAll(config[0]), function (panel) {
                        if (panel.getAttribute('data-sog-toggle-ready')) { return; }
                        var head = panel.querySelector(config[1]);
                        if (!head || head.closest(config[0]) !== panel) { return; }
                        var parts = Array.prototype.filter.call(panel.children, function (node) {
                            return node.matches(config[2]);
                        });
                        if (!parts.length) { return; }
                        panel.setAttribute('data-sog-toggle-ready', '1');
                        var regionId = parts[0].id || uid('sog-panel');
                        parts[0].id = regionId;
                        if (!head.matches('button')) {
                            head.setAttribute('role', 'button');
                            head.setAttribute('tabindex', '0');
                        }
                        head.setAttribute('aria-controls', regionId);
                        var usesNative = panel.classList.contains('mw-collapsible');
                        if (!usesNative && panel.classList.contains('mw-collapsed')) {
                            panel.classList.add('sog-js-collapsed');
                        }
                        function sync() {
                            head.setAttribute('aria-expanded', panel.classList.contains('mw-collapsed') ? 'false' : 'true');
                            scheduleFloatGuard();
                        }
                        function toggle() {
                            if (usesNative) {
                                var nativeLink = panel.querySelector('.mw-collapsible-toggle a, .mw-collapsible-toggle button, .mw-collapsible-toggle');
                                if (nativeLink && nativeLink !== head) {
                                    nativeLink.click();
                                    window.setTimeout(sync, 0);
                                    return;
                                }
                            }
                            var collapsed = panel.classList.toggle('mw-collapsed');
                            panel.classList.toggle('sog-js-collapsed', collapsed);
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
                        sync();
                    });
                });
            }

            /* ---------- 07. Table and registry filters ---------- */
            /* Opt in with data-sog-filterable on a table, or data-sog-registry
               on a registry, timeline or card grid. Entries may carry
               data-sog-facets="recovered maritime"; facet chips appear for
               them. data-sog-facet-mode="all" requires every chosen facet;
               the default shows entries that match any chosen facet.
               Optional labels: data-sog-facet-labels="era-i:Era I|era-ii:Era II".
               Nothing in the page source changes; entries are only hidden. */
            var ITEM_SELECTOR = '[data-sog-item],.sog-registry__item,.sog-treasure-card,.sog-card,.sog-roster__item,' +
                '.sog-timeline__entry,.sog-timeline__item,.sog-directory-tile,.sog-index__item';
            var GROUP_SELECTOR = '[data-sog-group],.sog-timeline__era';
            function facetLabel(key, labels) {
                if (labels[key]) { return labels[key]; }
                var text = key.replace(/[-_]+/g, ' ');
                return text.charAt(0).toUpperCase() + text.slice(1);
            }
            function readLabels(container) {
                var labels = {};
                String(container.getAttribute('data-sog-facet-labels') || '').split('|').forEach(function (pair) {
                    var at = pair.indexOf(':');
                    if (at > 0) { labels[pair.slice(0, at).trim()] = pair.slice(at + 1).trim(); }
                });
                return labels;
            }
            function addFilters(scope) {
                if (!SOG.filters) { return; }
                each(scope.querySelectorAll('table[data-sog-filterable], table.sog-filterable, [data-sog-registry]'), function (container) {
                    if (container.getAttribute('data-sog-filter-ready')) { return; }
                    var isTable = container.tagName === 'TABLE';
                    var nodes;
                    if (isTable) {
                        nodes = Array.prototype.filter.call(container.querySelectorAll('tbody > tr'), function (row) {
                            return !!row.querySelector('td');
                        });
                    } else {
                        nodes = Array.prototype.filter.call(container.children, function (node) {
                            return node.matches(ITEM_SELECTOR) || node.matches(GROUP_SELECTOR);
                        });
                        if (!nodes.length) {
                            nodes = Array.prototype.slice.call(container.querySelectorAll(ITEM_SELECTOR + ',' + GROUP_SELECTOR));
                        }
                    }
                    var items = nodes.filter(function (node) { return isTable || !node.matches(GROUP_SELECTOR); });
                    if (items.length < 2) { return; }
                    container.setAttribute('data-sog-filter-ready', '1');
                    var noun = container.getAttribute('data-sog-noun') || (isTable ? 'rows' : 'records');
                    var mode = container.getAttribute('data-sog-facet-mode') === 'all' ? 'all' : 'any';
                    var labels = readLabels(container);
                    var index = items.map(function (node) {
                        var facets = String(node.getAttribute('data-sog-facets') || '').toLowerCase().split(/\s+/).filter(Boolean);
                        return { node: node, text: fold(node.textContent), facets: facets };
                    });
                    var facetKeys = [];
                    index.forEach(function (entry) {
                        entry.facets.forEach(function (key) {
                            if (facetKeys.indexOf(key) === -1) { facetKeys.push(key); }
                        });
                    });
                    var orderAttr = container.getAttribute('data-sog-facet-order');
                    if (orderAttr) {
                        var order = orderAttr.toLowerCase().split(/\s+/);
                        facetKeys.sort(function (a, b) {
                            var ia = order.indexOf(a);
                            var ib = order.indexOf(b);
                            return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
                        });
                    }
                    var chosen = [];

                    var bar = element('div', 'sog-filter');
                    bar.setAttribute('role', 'search');
                    var inputId = uid('sog-filter');
                    var label = element('label', 'sog-filter__label', container.getAttribute('data-sog-filter-label') || 'Search');
                    label.htmlFor = inputId;
                    var input = element('input', 'sog-filter__input');
                    input.id = inputId;
                    input.type = 'search';
                    input.placeholder = container.getAttribute('data-sog-placeholder') || 'Filter ' + noun + '…';
                    input.autocomplete = 'off';
                    input.spellcheck = false;
                    var count = element('span', 'sog-filter__count', items.length + ' ' + noun);
                    count.setAttribute('aria-live', 'polite');
                    count.setAttribute('aria-atomic', 'true');
                    var reset = element('button', 'sog-filter__reset', 'Clear');
                    reset.type = 'button';
                    reset.hidden = true;
                    bar.appendChild(label);
                    bar.appendChild(input);
                    bar.appendChild(count);
                    bar.appendChild(reset);
                    var chips = [];
                    if (facetKeys.length > 1) {
                        var facetBox = element('div', 'sog-filter__facets');
                        facetBox.setAttribute('role', 'group');
                        facetBox.setAttribute('aria-label', 'Filter by category');
                        facetKeys.forEach(function (key) {
                            var chip = element('button', 'sog-filter__facet', facetLabel(key, labels));
                            chip.type = 'button';
                            chip.setAttribute('aria-pressed', 'false');
                            chip.setAttribute('data-facet', key);
                            chip.addEventListener('click', function () {
                                var at = chosen.indexOf(key);
                                if (at === -1) { chosen.push(key); } else { chosen.splice(at, 1); }
                                chip.setAttribute('aria-pressed', at === -1 ? 'true' : 'false');
                                apply();
                            });
                            chips.push(chip);
                            facetBox.appendChild(chip);
                        });
                        bar.appendChild(facetBox);
                    }
                    var empty = null;
                    if (!isTable) {
                        empty = element('div', 'sog-registry__empty', 'No records match this search.');
                        empty.hidden = true;
                        container.appendChild(empty);
                    }
                    container.parentNode.insertBefore(bar, container);

                    function apply() {
                        var term = fold(input.value.trim());
                        var words = term ? term.split(/\s+/) : [];
                        var shown = 0;
                        index.forEach(function (entry) {
                            var textOk = words.every(function (word) { return entry.text.indexOf(word) !== -1; });
                            var facetOk = !chosen.length || (mode === 'all' ?
                                chosen.every(function (key) { return entry.facets.indexOf(key) !== -1; }) :
                                chosen.some(function (key) { return entry.facets.indexOf(key) !== -1; }));
                            var visible = textOk && facetOk;
                            if (visible) {
                                entry.node.removeAttribute('data-sog-filtered-out');
                                shown += 1;
                            } else {
                                entry.node.setAttribute('data-sog-filtered-out', '');
                            }
                        });
                        /* A group heading hides when none of its entries remain. */
                        if (!isTable) {
                            var group = null;
                            var groupHasItems = false;
                            nodes.forEach(function (node) {
                                if (node.matches(GROUP_SELECTOR)) {
                                    if (group) { group.toggleAttribute('data-sog-filtered-out', !groupHasItems); }
                                    group = node;
                                    groupHasItems = false;
                                } else if (!node.hasAttribute('data-sog-filtered-out')) {
                                    groupHasItems = true;
                                }
                            });
                            if (group) { group.toggleAttribute('data-sog-filtered-out', !groupHasItems); }
                        }
                        var active = !!(term || chosen.length);
                        count.textContent = active ? shown + ' of ' + items.length + ' ' + noun : items.length + ' ' + noun;
                        reset.hidden = !active;
                        if (empty) { empty.hidden = shown !== 0; }
                        scheduleFloatGuard();
                    }
                    var inputTimer = null;
                    input.addEventListener('input', function () {
                        if (inputTimer) { window.clearTimeout(inputTimer); }
                        inputTimer = window.setTimeout(apply, 90);
                    });
                    input.addEventListener('keydown', function (event) {
                        if (event.key === 'Escape' && input.value) {
                            event.preventDefault();
                            input.value = '';
                            apply();
                        }
                    });
                    reset.addEventListener('click', function () {
                        input.value = '';
                        chosen = [];
                        chips.forEach(function (chip) { chip.setAttribute('aria-pressed', 'false'); });
                        apply();
                        input.focus();
                    });
                });
            }

            /* ---------- 08. Code copy ---------- */
            function addCodeCopyButtons(scope) {
                if (!SOG.codeCopyButtons) { return; }
                each(scope.querySelectorAll('pre'), function (pre) {
                    if (!pre.closest('.page-content')) { return; }
                    if (pre.getAttribute('data-sog-code-ready') || pre.closest('.sog-code-wrap')) { return; }
                    if (!pre.textContent.trim() || pre.closest('form, .mw-editform')) { return; }
                    pre.setAttribute('data-sog-code-ready', '1');
                    var host = pre.closest('.mw-highlight') || pre;
                    var wrapper = element('div', 'sog-code-wrap');
                    host.parentNode.insertBefore(wrapper, host);
                    wrapper.appendChild(host);
                    var copy = element('button', 'sog-code-copy', 'Copy');
                    copy.type = 'button';
                    copy.setAttribute('aria-label', 'Copy this code block');
                    copy.addEventListener('click', function () {
                        copyText(pre.textContent, function (ok) {
                            if (!ok) { return; }
                            copy.textContent = 'Copied';
                            window.setTimeout(function () { copy.textContent = 'Copy'; }, 1500);
                        });
                    });
                    wrapper.appendChild(copy);
                });
            }

            /* ---------- 09. Reader dock ---------- */
            function measureReading() {
                if (!root || !isArticleView) { return; }
                var clone = root.cloneNode(true);
                each(clone.querySelectorAll('.portable-infobox, table.navbox, .sog-navbox, script, style, .mw-editsection, .sog-filter'), function (node) {
                    if (node.parentNode) { node.parentNode.removeChild(node); }
                });
                var text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
                reading.words = text ? text.split(' ').length : 0;
                reading.minutes = Math.max(1, Math.round(reading.words / SOG.wordsPerMinute));
            }
            function setStillness(still) {
                html.classList.toggle('sog-still', still);
                writeStillness(still);
                if (still || !motionAllowed()) {
                    stopAtmosphere();
                    resetTilts();
                } else {
                    startAtmosphere();
                }
                updateParallax(window.innerHeight);
                if (dockApi) { dockApi.render(); }
            }
            function buildDock() {
                if (!SOG.readerDock || dockApi || !isView) { return; }
                var shell = element('div', 'sog-dock');
                var panelId = 'sog-dock-panel';
                var button = element('button', 'sog-dock__button');
                button.type = 'button';
                button.setAttribute('aria-expanded', 'false');
                button.setAttribute('aria-controls', panelId);
                button.title = 'Reading options';
                button.setAttribute('aria-label', 'Reading options');
                var mark = element('span', 'sog-dock__mark');
                mark.setAttribute('aria-hidden', 'true');
                button.appendChild(mark);
                button.appendChild(element('span', 'sog-dock__label', 'Reader'));

                var panel = element('div', 'sog-dock__panel');
                panel.id = panelId;
                panel.setAttribute('role', 'region');
                panel.setAttribute('aria-label', 'Reading options');
                panel.hidden = true;
                panel.appendChild(element('span', 'sog-dock__title', 'Reading options'));

                function row(key) {
                    var line = element('div', 'sog-dock__row');
                    line.appendChild(element('span', 'sog-dock__key', key));
                    panel.appendChild(line);
                    return line;
                }
                var motionRow = row('Reduce motion');
                var toggle = element('button', 'sog-dock__toggle');
                toggle.type = 'button';
                motionRow.appendChild(toggle);
                if (isArticleView && reading.words > 120 && !mw.config.get('wgIsMainPage')) {
                    var lengthRow = row('Reading length');
                    lengthRow.appendChild(element('span', 'sog-dock__value',
                        'about ' + reading.minutes + ' min · ' + reading.words.toLocaleString() + ' words'));
                }
                var linkRow = row('Link to this page');
                var copyLink = element('button', 'sog-dock__action', 'Copy');
                copyLink.type = 'button';
                linkRow.appendChild(copyLink);
                var hint = element('span', 'sog-dock__hint');
                panel.appendChild(hint);

                shell.appendChild(panel);
                shell.appendChild(button);
                document.body.appendChild(shell);

                function render() {
                    var still = html.classList.contains('sog-still');
                    var systemReduced = reducedMotionQuery ? reducedMotionQuery.matches : false;
                    toggle.textContent = still ? 'On' : 'Off';
                    toggle.setAttribute('aria-pressed', still ? 'true' : 'false');
                    toggle.setAttribute('aria-label', 'Reduce motion: ' + (still ? 'on' : 'off'));
                    hint.textContent = systemReduced ?
                        'Your device asks for reduced motion, so animation stays off here.' :
                        'Your choice is remembered in this browser only.';
                }
                function setOpen(open, focusBack) {
                    panel.hidden = !open;
                    button.setAttribute('aria-expanded', open ? 'true' : 'false');
                    if (!open && focusBack) { button.focus(); }
                }
                button.addEventListener('click', function () { setOpen(panel.hidden, false); });
                toggle.addEventListener('click', function () {
                    setStillness(!html.classList.contains('sog-still'));
                });
                copyLink.addEventListener('click', function () {
                    var url = window.location.href.split('#')[0];
                    copyText(url, function (ok) {
                        if (!ok) { return; }
                        copyLink.textContent = 'Copied';
                        window.setTimeout(function () { copyLink.textContent = 'Copy'; }, 1500);
                    });
                });
                shell.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && !panel.hidden) {
                        event.preventDefault();
                        setOpen(false, true);
                    }
                });
                document.addEventListener('click', function (event) {
                    if (!panel.hidden && !shell.contains(event.target)) { setOpen(false, false); }
                });
                render();
                dockApi = { render: render };
            }

            /* ---------- 10. Scroll reveal ---------- */
            /* Nothing is hidden unless the observer exists and motion is
               allowed, so content can never be stranded unseen. */
            var REVEAL_SELECTOR = [
                'h2:not(.pi-title):not(.pi-header)',
                '.sog-card', '.sog-roster__item', '.sog-feature', '.sog-document', '.sog-timeline__entry',
                '.sog-timeline__item', '.sog-artifact-panel', '.sog-figure', '.thumb', 'figure',
                '.sog-pullquote', '.sog-quote', 'blockquote', '.sog-callout', '.sog-organization',
                '.sog-location', '.sog-starfield', '.sog-fog', '.sog-chart', '.sog-depth', '.sog-lamplight',
                '.sog-directory-tile', '.sog-character-gallery__item', '.sog-stats', '.sog-track > li',
                '.sog-image-strip', '.sog-map-panel', '.sog-conversation', 'table.wikitable', '.sog-note',
                '.sog-states__item', '.sog-terminal', '.sog-panels', '.sog-emblem', '.sog-viewfinder',
                '.sog-treasure-card', '.sog-provenance__link', '.sog-condition', '.sog-specs',
                '.sog-transcription', '.sog-then-now', '[data-sog-reveal]'
            ].join(',');
            var STAGGER_PARENTS = '.sog-card-grid,.sog-roster,.sog-directory-grid,.sog-character-gallery,' +
                '.sog-track,.sog-figure-row,.sog-states,.sog-registry,.sog-provenance,[data-sog-stagger]';
            function addScrollReveal(scope) {
                if (!SOG.scrollReveal || !isArticleView || !motionAllowed()) { return; }
                if (!('IntersectionObserver' in window)) { return; }
                var area = scope === document ? root : scope;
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
                var viewH = window.innerHeight || 800;
                each(area.querySelectorAll(REVEAL_SELECTOR), function (node) {
                    if (node.classList.contains('sog-reveal') || node.hasAttribute('data-sog-no-reveal')) { return; }
                    if (insideInfobox(node) || node.closest('.navbox, .sog-navbox, .sog-no-motion, .sog-filter')) { return; }
                    if (node.parentElement && node.parentElement.closest('.sog-reveal')) { return; }
                    /* Already on screen when the page opens: show it as is. */
                    var rect = node.getBoundingClientRect();
                    if (rect.top < viewH * 0.92 && rect.bottom > 0) { return; }
                    if (node.matches('.tright, .sog-figure--right, figure.mw-halign-right')) {
                        node.classList.add('sog-reveal--right');
                    } else if (node.matches('.tleft, .sog-figure--left, figure.mw-halign-left')) {
                        node.classList.add('sog-reveal--left');
                    } else if (node.matches('.sog-figure, .thumb, figure, .sog-starfield, .sog-depth, .sog-artifact-panel, .sog-viewfinder, .sog-terminal')) {
                        node.classList.add('sog-reveal--bloom');
                    }
                    var wanted = node.getAttribute('data-sog-reveal');
                    if (wanted === 'left' || wanted === 'right' || wanted === 'bloom') {
                        node.classList.add('sog-reveal--' + wanted);
                    }
                    var parent = node.parentElement;
                    if (parent && parent.matches(STAGGER_PARENTS)) {
                        var position = Array.prototype.indexOf.call(parent.children, node);
                        node.style.setProperty('--sog-reveal-delay', ((position % 8) * 0.07).toFixed(2) + 's');
                    }
                    node.classList.add('sog-reveal');
                    revealObserver.observe(node);
                });
                html.classList.add('sog-reveal-ready');
            }

            /* ---------- 11. Float guard ---------- */
            /* Infoboxes may run the length of an article, but an illustration
               belongs to its own section. When one from a section would hang
               into the next, the next heading clears it. Nothing else moves. */
            var FLOAT_SELECTOR = '.tright,.tleft,.floatright,.floatleft,figure.mw-halign-right,figure.mw-halign-left,' +
                '.sog-figure--right,.sog-figure--left,.sog-emblem--right,.sog-emblem--left';
            function floatSide(node) {
                return node.matches('.tleft, .floatleft, figure.mw-halign-left, .sog-figure--left, .sog-emblem--left') ? 'left' : 'right';
            }
            function runFloatGuard() {
                guardTimer = null;
                if (!SOG.floatGuard || !isArticleView) { return; }
                root = getArticleRoot();
                if (!root) { return; }
                var floats = Array.prototype.filter.call(root.querySelectorAll(FLOAT_SELECTOR), function (node) {
                    if (insideInfobox(node)) { return false; }
                    var outer = node.parentElement && node.parentElement.closest(FLOAT_SELECTOR);
                    return !outer && window.getComputedStyle(node).cssFloat !== 'none';
                });
                var boxes = Array.prototype.filter.call(root.querySelectorAll('h2'), function (heading) {
                    return !insideInfobox(heading) && !heading.closest('.navbox, .sog-navbox, .sog-card, .sog-feature');
                }).map(function (heading) { return heading.closest('.mw-heading') || heading; });
                boxes.forEach(function (box) { box.classList.remove('sog-clear-right', 'sog-clear-left'); });
                if (!floats.length) { return; }
                boxes.forEach(function (box) {
                    var top = box.getBoundingClientRect().top;
                    floats.forEach(function (figure) {
                        /* Only illustrations that come before this heading. */
                        if (!(figure.compareDocumentPosition(box) & 4)) { return; }
                        if (figure.getBoundingClientRect().bottom > top + 1) {
                            box.classList.add(floatSide(figure) === 'left' ? 'sog-clear-left' : 'sog-clear-right');
                            top = box.getBoundingClientRect().top;
                        }
                    });
                });
            }
            function scheduleFloatGuard() {
                if (!SOG.floatGuard) { return; }
                if (guardTimer) { window.clearTimeout(guardTimer); }
                guardTimer = window.setTimeout(runFloatGuard, 120);
            }

            /* ---------- 12. Image arrival ---------- */
            function addImageArrival(scope) {
                if (!SOG.imageArrival || !isArticleView) { return; }
                var area = scope === document ? root : scope;
                if (!area || !area.querySelectorAll) { return; }
                each(area.querySelectorAll('img'), function (img) {
                    if (img.getAttribute('data-sog-img-ready')) { return; }
                    img.setAttribute('data-sog-img-ready', '1');
                    if (img.complete || !motionAllowed()) { return; }
                    img.classList.add('sog-img-pending');
                    var settled = false;
                    function arrive() {
                        if (settled) { return; }
                        settled = true;
                        img.classList.remove('sog-img-pending');
                        img.classList.add('sog-img-arrived');
                        img.removeEventListener('load', arrive);
                        img.removeEventListener('error', arrive);
                        scheduleFloatGuard();
                    }
                    img.addEventListener('load', arrive);
                    img.addEventListener('error', arrive);
                    /* Never leave an image invisible if the load event is missed. */
                    window.setTimeout(arrive, 4000);
                });
            }

            /* ---------- 13. Spotlight and tilt ---------- */
            var SPOT_SELECTOR = '.sog-card,.sog-roster__item,.sog-directory-tile,.sog-artifact-panel,.sog-feature,' +
                '.sog-character-gallery__item,.sog-states__item,.sog-treasure-card,.sog-spot,.sog-tilt-on';
            var TILT_SELECTOR = '.sog-card,.sog-roster__item,.sog-directory-tile,.sog-character-gallery__item,' +
                '.sog-states__item,.sog-treasure-card,.sog-tilt-on';
            function resetTilts() {
                each(document.querySelectorAll('.sog-tilt'), function (node) {
                    node.style.removeProperty('--sog-rx');
                    node.style.removeProperty('--sog-ry');
                    node.classList.remove('is-tilting');
                });
            }
            function addSpotlightAndTilt(scope) {
                if (!finePointer || (!SOG.spotlight && !SOG.tilt)) { return; }
                each(scope.querySelectorAll(SPOT_SELECTOR), function (node) {
                    if (node.getAttribute('data-sog-spot-ready')) { return; }
                    node.setAttribute('data-sog-spot-ready', '1');
                    var canTilt = SOG.tilt && node.matches(TILT_SELECTOR) && !node.closest('.sog-no-motion');
                    if (canTilt) { node.classList.add('sog-tilt'); }
                    var queued = false;
                    var lastX = 0;
                    var lastY = 0;
                    function paint() {
                        queued = false;
                        var rect = node.getBoundingClientRect();
                        if (!rect.width || !rect.height) { return; }
                        var x = lastX - rect.left;
                        var y = lastY - rect.top;
                        if (SOG.spotlight) {
                            node.style.setProperty('--sog-mx', x.toFixed(0) + 'px');
                            node.style.setProperty('--sog-my', y.toFixed(0) + 'px');
                        }
                        if (canTilt && motionAllowed()) {
                            node.style.setProperty('--sog-rx', ((0.5 - (y / rect.height)) * 5).toFixed(2) + 'deg');
                            node.style.setProperty('--sog-ry', (((x / rect.width) - 0.5) * 7).toFixed(2) + 'deg');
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
                        node.style.removeProperty('--sog-rx');
                        node.style.removeProperty('--sog-ry');
                    });
                });
            }

            /* ---------- 14. Counters ---------- */
            /* <span data-sog-count="316">316</span> counts up once when seen.
               The final text in the page is always restored exactly. */
            function addCounters(scope) {
                if (!SOG.counters) { return; }
                each(scope.querySelectorAll('[data-sog-count]'), function (node) {
                    if (node.getAttribute('data-sog-count-ready')) { return; }
                    node.setAttribute('data-sog-count-ready', '1');
                    var target = parseFloat(node.getAttribute('data-sog-count'));
                    if (isNaN(target)) { return; }
                    var decimals = parseInt(node.getAttribute('data-sog-decimals') || '0', 10) || 0;
                    var finalText = node.textContent;
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var start = null;
                        var duration = 1400;
                        node.setAttribute('aria-label', finalText);
                        function frame(now) {
                            if (start === null) { start = now; }
                            var t = Math.min(1, (now - start) / duration);
                            var eased = 1 - Math.pow(1 - t, 3);
                            node.textContent = (target * eased).toLocaleString(undefined, {
                                minimumFractionDigits: decimals,
                                maximumFractionDigits: decimals
                            });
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

            /* ---------- 15. Cipher text ---------- */
            var CIPHER_GLYPHS = '◇△▽○□✦✧⌖⊕+×';
            function addCipher(scope) {
                if (!SOG.cipher) { return; }
                each(scope.querySelectorAll('.sog-cipher'), function (node) {
                    if (node.getAttribute('data-sog-cipher-ready')) { return; }
                    node.setAttribute('data-sog-cipher-ready', '1');
                    if (node.children.length) { return; }
                    var original = node.textContent;
                    if (!original.trim()) { return; }
                    whenSeen(node, function () {
                        if (!motionAllowed()) { return; }
                        var visible = element('span', '', original);
                        visible.setAttribute('aria-hidden', 'true');
                        var spoken = element('span', 'sog-sr-only', original);
                        node.textContent = '';
                        node.appendChild(visible);
                        node.appendChild(spoken);
                        node.classList.add('is-ciphering');
                        var length = original.length;
                        var start = null;
                        var duration = Math.min(1600, 450 + length * 32);
                        function frame(now) {
                            if (start === null) { start = now; }
                            var progress = Math.min(1, (now - start) / duration);
                            var settled = Math.floor(progress * length);
                            var out = '';
                            for (var i = 0; i < length; i++) {
                                var ch = original.charAt(i);
                                out += (i < settled || /\s/.test(ch)) ? ch :
                                    CIPHER_GLYPHS.charAt(Math.floor(Math.random() * CIPHER_GLYPHS.length));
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

            /* ---------- 16. Day and night readout ---------- */
            var PHASES = [
                { from: 0, to: 5, phase: 'night', label: 'Night' },
                { from: 5, to: 8, phase: 'dawn', label: 'Dawn' },
                { from: 8, to: 17, phase: 'day', label: 'Daylight' },
                { from: 17, to: 21, phase: 'dusk', label: 'Evening' },
                { from: 21, to: 24, phase: 'night', label: 'Night' }
            ];
            function currentPhase() {
                var hour = new Date().getHours();
                for (var i = 0; i < PHASES.length; i++) {
                    if (hour >= PHASES[i].from && hour < PHASES[i].to) { return PHASES[i]; }
                }
                return PHASES[0];
            }
            function updateDayNight(scope) {
                if (!SOG.dayNight) { return; }
                var now = currentPhase();
                each((scope || document).querySelectorAll('.sog-bell, .sog-celestial'), function (node) {
                    node.setAttribute('data-sog-phase', now.phase);
                    var label = node.querySelector('.sog-bell__label, .sog-celestial__label');
                    if (label && (!label.textContent.trim() || label.getAttribute('data-sog-auto') === '1')) {
                        label.setAttribute('data-sog-auto', '1');
                        label.textContent = '';
                        label.appendChild(element('b', '', now.label));
                        label.appendChild(document.createTextNode(' · your local time'));
                    }
                    node.setAttribute('role', 'img');
                    node.setAttribute('aria-label', 'Your local time of day: ' + now.label);
                });
                html.setAttribute('data-sog-phase', now.phase);
            }

            /* ---------- 17. Parallax ---------- */
            function collectParallax(scope) {
                if (!SOG.parallax) { return; }
                each(scope.querySelectorAll('[data-sog-parallax]'), function (node) {
                    if (node.getAttribute('data-sog-parallax-ready')) { return; }
                    node.setAttribute('data-sog-parallax-ready', '1');
                    var factor = parseFloat(node.getAttribute('data-sog-parallax'));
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

            /* ---------- 18. Atmosphere ---------- */
            /* One canvas behind the page frame. The chart (graticule, two
               compass roses and their rhumb lines) is drawn once into a cache
               and redrawn only on resize or theme change; each frame paints
               the cache and a few dozen motes of dust. About thirty frames a
               second, paused while the tab is hidden, off for still readers
               and on narrow screens where there are no margins. */
            function createAtmosphere() {
                var canvas = element('canvas', 'sog-ambient');
                canvas.setAttribute('aria-hidden', 'true');
                var ctx = canvas.getContext && canvas.getContext('2d');
                if (!ctx) { return null; }
                var chart = document.createElement('canvas');
                var chartCtx = chart.getContext('2d');
                var state = { running: false, frameId: 0, last: 0, width: 0, height: 0, ratio: 1, night: true, motes: [] };

                function rand(min, max) { return min + Math.random() * (max - min); }
                function palette() {
                    return state.night ?
                        { wash: 'rgba(31,78,95,0.20)', grid: 'rgba(213,179,110,0.045)', rhumbA: 'rgba(213,179,110,0.07)',
                            rhumbB: 'rgba(93,187,169,0.06)', rhumbC: 'rgba(184,119,74,0.05)', rose: 'rgba(213,179,110,0.22)',
                            mote: '242,217,159' } :
                        { wash: 'rgba(227,194,126,0.20)', grid: 'rgba(121,82,31,0.05)', rhumbA: 'rgba(121,82,31,0.07)',
                            rhumbB: 'rgba(31,94,99,0.06)', rhumbC: 'rgba(142,45,63,0.045)', rose: 'rgba(121,82,31,0.22)',
                            mote: '154,122,69' };
                }
                function drawRose(c, cx, cy, size, colors) {
                    var reach = Math.sqrt(state.width * state.width + state.height * state.height);
                    c.lineWidth = 1;
                    for (var i = 0; i < 32; i++) {
                        var angle = (i / 32) * Math.PI * 2;
                        c.strokeStyle = i % 4 === 0 ? colors.rhumbA : (i % 2 === 0 ? colors.rhumbB : colors.rhumbC);
                        c.beginPath();
                        c.moveTo(cx, cy);
                        c.lineTo(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach);
                        c.stroke();
                    }
                    c.fillStyle = colors.rose;
                    for (var p = 0; p < 8; p++) {
                        var a = (p / 8) * Math.PI * 2;
                        var long = p % 2 === 0 ? size : size * 0.55;
                        c.beginPath();
                        c.moveTo(cx + Math.cos(a) * long, cy + Math.sin(a) * long);
                        c.lineTo(cx + Math.cos(a + 0.35) * size * 0.16, cy + Math.sin(a + 0.35) * size * 0.16);
                        c.lineTo(cx + Math.cos(a - 0.35) * size * 0.16, cy + Math.sin(a - 0.35) * size * 0.16);
                        c.closePath();
                        c.fill();
                    }
                    c.strokeStyle = colors.rose;
                    c.beginPath();
                    c.arc(cx, cy, size * 0.72, 0, Math.PI * 2);
                    c.stroke();
                }
                function drawChart() {
                    var colors = palette();
                    chart.width = canvas.width;
                    chart.height = canvas.height;
                    chartCtx.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
                    chartCtx.clearRect(0, 0, state.width, state.height);
                    var wash = chartCtx.createRadialGradient(state.width * 0.85, 0, 0, state.width * 0.85, 0, state.width * 0.7);
                    wash.addColorStop(0, colors.wash);
                    wash.addColorStop(1, 'rgba(0,0,0,0)');
                    chartCtx.fillStyle = wash;
                    chartCtx.fillRect(0, 0, state.width, state.height);
                    chartCtx.strokeStyle = colors.grid;
                    chartCtx.lineWidth = 1;
                    chartCtx.beginPath();
                    for (var gx = 0; gx < state.width; gx += 72) { chartCtx.moveTo(gx + 0.5, 0); chartCtx.lineTo(gx + 0.5, state.height); }
                    for (var gy = 0; gy < state.height; gy += 72) { chartCtx.moveTo(0, gy + 0.5); chartCtx.lineTo(state.width, gy + 0.5); }
                    chartCtx.stroke();
                    drawRose(chartCtx, state.width * 0.06, state.height * 0.78, 46, colors);
                    drawRose(chartCtx, state.width * 0.95, state.height * 0.16, 34, colors);
                }
                function populate() {
                    var count = Math.max(18, Math.min(64, Math.round(state.width * state.height / 24000)));
                    state.motes = [];
                    for (var i = 0; i < count; i++) {
                        state.motes.push({
                            x: rand(0, state.width), y: rand(0, state.height),
                            vx: rand(-0.12, 0.12), vy: rand(-0.16, -0.02),
                            r: rand(0.6, 1.7), phase: rand(0, Math.PI * 2), speed: rand(0.008, 0.024)
                        });
                    }
                }
                function resize() {
                    state.ratio = Math.min(2, window.devicePixelRatio || 1);
                    state.width = window.innerWidth;
                    state.height = window.innerHeight;
                    canvas.width = Math.round(state.width * state.ratio);
                    canvas.height = Math.round(state.height * state.ratio);
                    ctx.setTransform(1, 0, 0, 1, 0, 0);
                    drawChart();
                }
                function step(now) {
                    if (!state.running) { return; }
                    state.frameId = window.requestAnimationFrame(step);
                    if (document.hidden || now - state.last < 33) { return; }
                    var delta = state.last ? Math.min(3, (now - state.last) / 16.7) : 1;
                    state.last = now;
                    ctx.setTransform(1, 0, 0, 1, 0, 0);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(chart, 0, 0);
                    ctx.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
                    var tone = palette().mote;
                    var px = pointer.active ? pointer.x : -9999;
                    var py = pointer.active ? pointer.y : -9999;
                    state.motes.forEach(function (m) {
                        var dx = m.x - px;
                        var dy = m.y - py;
                        var d2 = dx * dx + dy * dy;
                        if (d2 < 14400 && d2 > 1) {
                            var d = Math.sqrt(d2);
                            var push = (1 - d / 120) * 0.5;
                            m.x += (dx / d) * push * delta;
                            m.y += (dy / d) * push * delta;
                        }
                        m.x += m.vx * delta;
                        m.y += m.vy * delta;
                        m.phase += m.speed * delta;
                        if (m.y < -10) { m.y = state.height + 10; m.x = rand(0, state.width); }
                        if (m.x < -10) { m.x = state.width + 10; }
                        if (m.x > state.width + 10) { m.x = -10; }
                        var alpha = 0.18 + (Math.sin(m.phase) + 1) * 0.16;
                        ctx.fillStyle = 'rgba(' + tone + ',' + alpha.toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                        ctx.fill();
                    });
                }
                state.start = function () {
                    if (state.running) { return; }
                    if (!canvas.parentNode) { document.body.insertBefore(canvas, document.body.firstChild); }
                    state.night = isNight();
                    resize();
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
                    ctx.setTransform(1, 0, 0, 1, 0, 0);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                };
                state.resize = function () {
                    if (!state.running) { return; }
                    resize();
                    populate();
                };
                state.readTheme = function () {
                    var night = isNight();
                    if (night === state.night) { return; }
                    state.night = night;
                    if (state.running) { drawChart(); }
                };
                return state;
            }
            function atmosphereWanted() {
                return SOG.atmosphere && motionAllowed() && isView &&
                    window.innerWidth >= SOG.atmosphereMinWidth;
            }
            function startAtmosphere() {
                if (!atmosphereWanted()) { return; }
                if (!atmosphere) { atmosphere = createAtmosphere(); }
                if (atmosphere) { atmosphere.start(); }
            }
            function stopAtmosphere() {
                if (atmosphere) { atmosphere.stop(); }
            }

            /* ---------- 22. Heading glint ---------- */
            function addHeadingGlint(scope) {
                if (!SOG.headingGlint || !isArticleView) { return; }
                each(scope.querySelectorAll('h2:not(.pi-title):not(.pi-header)'), function (heading) {
                    if (heading.getAttribute('data-sog-glint-ready') || insideInfobox(heading)) { return; }
                    if (!heading.closest('.page-content')) { return; }
                    heading.setAttribute('data-sog-glint-ready', '1');
                    whenSeen(heading, function () {
                        if (!motionAllowed()) { return; }
                        window.setTimeout(function () {
                            heading.classList.add('is-scanning');
                            window.setTimeout(function () { heading.classList.remove('is-scanning'); }, 1300);
                        }, 450);
                    });
                });
            }

            /* ---------- 23. Theme wash ---------- */
            var themeWash = null;
            var lastNight = null;
            function onThemeMaybeChanged() {
                var night = isNight();
                if (lastNight === null) { lastNight = night; return; }
                if (night === lastNight) { return; }
                lastNight = night;
                if (atmosphere) { atmosphere.readTheme(); }
                if (!SOG.themeWash || !motionAllowed()) { return; }
                if (!themeWash) {
                    themeWash = element('div', 'sog-themewash');
                    themeWash.setAttribute('aria-hidden', 'true');
                    document.body.appendChild(themeWash);
                }
                html.classList.remove('sog-shifting');
                void themeWash.offsetWidth;
                html.classList.add('sog-shifting');
                window.setTimeout(function () { html.classList.remove('sog-shifting'); }, 1300);
            }

            /* ---------- 24. End of record mark ---------- */
            function addEndMark(scope) {
                if (!SOG.endMark || !isArticleView) { return; }
                each(scope.querySelectorAll('.sog-article-end'), function (end) {
                    if (end.getAttribute('data-sog-end-ready')) { return; }
                    end.setAttribute('data-sog-end-ready', '1');
                    end.setAttribute('role', 'separator');
                    whenSeen(end, function () {
                        if (motionAllowed()) { end.classList.add('is-seen'); }
                    });
                });
            }

            /* ---------- content initialisation ---------- */
            function initializeContent(scope) {
                if (!isArticleView || !scope || !scope.querySelectorAll) { return; }
                addSectionPermalinks(scope);
                addInteractiveSpoilers(scope);
                addCollapsiblePanels(scope);
                addFilters(scope);
                addCodeCopyButtons(scope);
                addImageArrival(scope);
                addScrollReveal(scope);
                addSpotlightAndTilt(scope);
                addCounters(scope);
                addCipher(scope);
                updateDayNight(scope);
                collectParallax(scope);
                addHeadingGlint(scope);
                addEndMark(scope);
                scheduleFloatGuard();
            }

            /* ---------- start ---------- */
            setTopic(inferTopic());
            measureReading();
            addNewPageButton();
            addBackToTop();
            addReadingProgress();
            tagPortals();
            addFounderPips();
            initializeContent(document);
            buildDock();
            updateScrollUI();
            startAtmosphere();
            lastNight = isNight();

            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', function () {
                onScroll();
                scheduleFloatGuard();
                if (atmosphere) {
                    if (atmosphereWanted()) {
                        if (atmosphere.running) { atmosphere.resize(); } else { atmosphere.start(); }
                    } else {
                        atmosphere.stop();
                    }
                } else {
                    startAtmosphere();
                }
            }, { passive: true });
            window.addEventListener('load', scheduleFloatGuard);
            document.addEventListener('mousemove', function (event) {
                pointer.x = event.clientX;
                pointer.y = event.clientY;
                pointer.active = true;
            }, { passive: true });
            document.addEventListener('mouseleave', function () { pointer.active = false; });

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
                    updateParallax(window.innerHeight);
                    if (dockApi) { dockApi.render(); }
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

            /* Keep the day and night readout honest through a long session. */
            window.setInterval(function () { updateDayNight(document); }, 300000);

            /* Content inserted later by MediaWiki (previews, live edits). */
            mw.hook('wikipage.content').add(function ($content) {
                root = getArticleRoot();
                if ($content && $content[0]) { initializeContent($content[0]); }
                addReadingProgress();
                onScroll();
            });

            /* Retry only during Fandom's header hydration window. */
            [400, 1200, 3000, 6000].forEach(function (delay) {
                window.setTimeout(function () {
                    addNewPageButton();
                    tagPortals();
                    addFounderPips();
                }, delay);
            });
        });
    }, function (error) {
        if (mw.log && mw.log.warn) { mw.log.warn('Strays of Gold Common.js: mediawiki.util unavailable', error); }
    });
})(window.jQuery, window.mw, window, document);