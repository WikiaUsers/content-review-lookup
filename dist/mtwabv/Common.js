/* ============================================================================
 * MY THREE WIVES ARE BEAUTIFUL VAMPIRES WIKI — COMMON.JS
 * CONSOLIDATED VERSION — MTW031 / 2026-12-10 (Featured poll first; oldest-to-newest rotation without fallback flashes)
 *
 * Includes (search for the module title below):
 *   01. Reading progress / Back-to-top / section-link controls
 *   02. Article hover previews (skips homepage Character Directory)
 *   03. Elderblood affiliation badge
 *   04. Harem / Daughters family-status header seals
 *   05. Lineage viewer with Fit / manual zoom
 *   06. Homepage character portrait floating pop-out
 *   07. Victor Elderblood Gallery V3
 *   08. Fandom utility imports: ReferencePopups / CategorySorter / optional SearchSuggest
 *   09. Keyboard search shortcuts (/ and Ctrl/Cmd+K)
 *   10. Red-link target tooltips
 *   11. Section-aware article URLs
 *   12. Searchable article section list
 *   13. Section bookmarks saved on this browser
 *   14. Filters for suitable large sortable tables
 *   15. Copy buttons for code / preformatted text
 *   16. AdaptiveCategoryFilter — category letters based on actual members
 *   17. CatFilter — filter category members by namespace
 *   18. Estimated reading time for visible article prose
 *   19. Reader text-size / relaxed-spacing controls (browser preferences)
 *   20. CollapsibleHeaders — optional Dev Wiki import (off by default)
 *   21. Search references (keeps citation numbering and backlinks intact)
 *   22. Gallery original-file lookup (same-wiki imageinfo API; on demand)
 *   23. Deep links into tabs, collapsible sections, references and filtered rows
 *   24. Chapter-to-sub-arc finder for the MTW chronology
 *   25. LinkPreview integration for Victor’s navigation and MTW preview controls
 *   26. Relationship Atlas — search, collapse all and native deep-link integration
 *   27. Community Polls — native voting, automatic rotation and delayed article rails (bootstraps first)
 *   28. Discord presence directory — public widget and invite counts
 *
 * Reader navigation works with closed chronology sections and supported tab panels.
 * Existing category imports, gallery layouts, bookmarks and configuration are retained.
 * Existing site-specific styling still uses your current Common.css.
 * New tools include scoped CSS. Poll voting stays with the installed DiscussionsPollEmbed widget.
 * Dev Wiki imports remain external dependencies, not bundled source.
 * Set window.MTWPageToolsConfig = { referenceSearch: false,
 *   originalImages: false, anchorRecovery: false, chapterFinder: false,
 *   relationshipSearch: false, pollArchive: false, discordPresence: false } before
 * this file to opt out of those features.
 * External imports can be disabled individually via MTWExtraReaderConfig:
 * referencePopups and categorySorter default on. SearchSuggest is loaded by
 * MediaWiki:ImportJS. Set searchSuggest: true for a standalone Common.js import.
 * Set MTWExtraReaderConfig.sectionAwareUrls = true to enable URL auto-updates;
 * they now default off so copied reference/deep links remain stable.
 *
 * Reader tools include their own styles. Relationship Atlas uses MTW-114 v2 in Common.css.
 * Reader options and opt-out classes: see [MTW-JS-012] near the end.
 *
 * Replace the ENTIRE contents of MediaWiki:Common.js with this file.
 * ============================================================================ */


/* [MTW-JS-READER-CONFIG] Optional switches; set false to disable a feature.
 * CollapsibleHeaders wraps article sections, so enable it only after checking
 * your custom article layouts. Excluded: homepage, lineage and gallery pages.
 * Native Fandom mobile may not load Common.js; this is not a mobile JS bypass.
 */
window.MTWExtraReaderConfig = window.MTWExtraReaderConfig || {
    adaptiveCategoryFilter: true,
    categoryNamespaceFilter: true,
    readingTime: true,
    displayControls: true,
    sectionAwareUrls: false,
    collapsibleHeaders: false
};



/* ============================================================================
 * [MTW-JS-027] COMMUNITY POLLS / NATIVE VOTING CAROUSEL — revision 3.1
 * Homepage and late article rails; compatible with the supplied Template:Poll.
 * MTW031 / 2026-12-10: keep the featured fallback hidden during poll transitions
 * and vote-result reloads after the archive has successfully displayed a poll.
 * Start with the configured featured poll; order other polls oldest to newest.
 * Public GETs discover polls; the existing Dev Wiki embed owns voting/sign-in.
 * Native integration verified against MediaWiki:DiscussionsPollEmbed.js v0.1:
 * https://dev.fandom.com/wiki/MediaWiki:DiscussionsPollEmbed.js
 * Initialize a new widget through wikipage.content with its attached parent.
 * Preserve native handlers, answer names/values and the original featured node.
 * No custom vote endpoint, authentication handling or second script import.
 * Optional window.MTWPageToolsConfig.pollArchive = false disables the carousel.
 * ============================================================================ */
(function (window, document, mw) {
    'use strict';
    if (!mw || !mw.config || window.__mtwPollArchiveV3) { return; }
    window.__mtwPollArchiveV3 = true;
    window.__mtwPollArchiveV2 = true; // Suppress an older copy loaded later by an import.
    document.documentElement.setAttribute('data-mtw-poll-module', 'MTW031');
    var SELECTOR = '.mtw-poll-archive', PAGE_SIZE = 100, PAGE_DELAY = 850;
    var CACHE_AGE = 15 * 60 * 1000, MAX_SCAN_PAGES = 100, REQUEST_TIMEOUT = 18000;
    var cacheKey = 'mtw.poll.archive.v3:' + String(mw.config.get('wgDBname') || location.host);
    var roots = new Map(), contentObserver = null, refreshTimer = 0, widgetSerial = 0;
    var STRUCTURE_SELECTOR = SELECTOR + ', .mtw-poll-archive__mount, .mtw-poll-archive__fallback';
    function eligible() {
        var q = new URLSearchParams(location.search);
        return (window.MTWPageToolsConfig || {}).pollArchive !== false &&
            mw.config.get('wgAction') === 'view' &&
            document.body && !document.body.closest('.ve-activated,.ve-active') &&
            !q.has('diff') && !q.has('oldid') && !q.has('veaction');
    }
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text !== undefined) { n.textContent = text; }
        return n;
    }
    function button(cls, label, glyph) {
        var b = el('button', 'mtw-pa-button ' + cls, glyph || label);
        b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
        return b;
    }
    function addStyles() {
        if (document.getElementById('mtw-poll-native-v3-styles')) { return; }
        var style = el('style'); style.id = 'mtw-poll-native-v3-styles';
        style.textContent = [
            '.mtw-poll-archive [hidden]{display:none!important}',
            '.mtw-poll-archive .mtw-pa-native-slot{min-width:0;max-width:100%}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll{margin:0;width:100%;min-width:0}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__title{color:var(--pa-text);font:700 17px/1.36 Georgia,serif;margin:7px 0 10px;overflow-wrap:anywhere}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__answers{display:grid;gap:7px;margin:0 0 10px}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__answer{display:flex;align-items:center;gap:8px;margin:0;min-width:0}',
            '.mtw-poll-archive .mtw-pa-native-slot input[type=radio]{display:block;position:static;opacity:1;flex:0 0 auto;width:17px;height:17px;margin:0;appearance:auto;accent-color:var(--pa-link,#b96c92);cursor:pointer}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__answer label{display:flex;align-items:center;gap:7px;flex:1;min-width:0;min-height:42px;padding:8px;overflow-wrap:anywhere;cursor:pointer;font:12px/1.4 Arial,sans-serif}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__answer input:checked+label{outline:2px solid var(--pa-violet,#c7a1ec);outline-offset:1px}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__total-votes{font:11px/1.5 Arial,sans-serif;margin:8px 0;color:var(--pa-muted)}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__vote{width:100%;min-height:40px;margin:4px 0 10px;cursor:pointer}',
            '.mtw-poll-archive .mtw-pa-native-slot .discussions-poll__vote:disabled{cursor:default}',
            '.mtw-poll-archive .mtw-pa-native-slot .mtw-pa-choice-image{flex:0 0 40px;width:40px;height:40px;object-fit:cover}',
            '.mtw-poll-archive .mtw-pa-native-message{margin:9px 0;font-size:12px;line-height:1.5}',
            '.mtw-poll-archive input:focus-visible{outline:2px solid var(--pa-violet,#c7a1ec);outline-offset:3px}'
        ].join('\n');
        (document.head || document.documentElement).appendChild(style);
    }
    function idString(id) {
        // Discussions IDs are larger than Number.MAX_SAFE_INTEGER. Never round them.
        if (typeof id === 'number' && !Number.isSafeInteger(id)) { return ''; }
        var s = String(id == null ? '' : id);
        return /^\d{1,30}$/.test(s) ? s : '';
    }
    function text(value, limit) {
        if (typeof value !== 'string') { return ''; }
        return value.replace(/\s+/g, ' ').trim().slice(0, limit || 800);
    }
    function firstText(values, limit) {
        for (var i = 0; i < values.length; i++) {
            var s = text(values[i], limit); if (s) { return s; }
        }
        return '';
    }
    function objects(value) {
        if (Array.isArray(value)) { return value.filter(function (v) { return v && typeof v === 'object'; }); }
        if (!value || typeof value !== 'object') { return []; }
        if ('question' in value || 'answers' in value || 'options' in value || 'pollId' in value || 'id' in value) { return [value]; }
        return Object.keys(value).map(function (k) { return value[k]; }).filter(function (v) { return v && typeof v === 'object'; });
    }
    function safeImage(value) {
        if (value && typeof value === 'object') { value = value.url || value.src || value.thumbnailUrl; }
        if (typeof value !== 'string' || !value) { return ''; }
        try {
            var u = new URL(value, location.origin);
            if (u.protocol === 'https:' && !u.username && !u.password &&
                (u.hostname === 'static.wikia.nocookie.net' || u.hostname === 'vignette.wikia.nocookie.net' || u.hostname === 'images.wikia.com')) {
                return u.href;
            }
        } catch (ignore) {}
        return '';
    }
    function answerList(poll) {
        var raw = poll.answers || poll.options || poll.pollAnswers || (poll._embedded || {})['doc:answers'];
        if (raw && !Array.isArray(raw) && typeof raw === 'object') { raw = Object.keys(raw).map(function (k) { return raw[k]; }); }
        if (!Array.isArray(raw)) { return []; }
        return raw.slice(0, 24).map(function (a, i) {
            if (typeof a === 'string') { return {label:text(a, 350), image:''}; }
            if (!a || typeof a !== 'object') { return null; }
            var image = safeImage(a.imageUrl || a.image || a.contentImage || a.thumbnailUrl);
            var label = firstText([a.text, a.title, a.label, a.answer, a.answerText, a.content, a.name, a.value], 350);
            return label || image ? {label:label || 'Image option ' + (i + 1), image:image} : null;
        }).filter(function (a) { return a && a.label; });
    }
    function hidden(item) {
        return !!(item && (item.isDeleted === true || item.deleted === true || item.isHidden === true ||
            item.hidden === true || item.isRemoved === true || item.isReported === true || item.isViewable === false ||
            item.viewable === false || /^(?:DELETED|HIDDEN|REMOVED|PRIVATE|SUPPRESSED)$/i.test(String(item.status || item.visibility || ''))));
    }
    function modelHasPoll(post) {
        var model = post && post.jsonModel;
        if (typeof model === 'string') {
            try { model = JSON.parse(model); } catch (ignore) { return false; }
        }
        function visit(n, depth) {
            if (!n || depth > 12 || typeof n !== 'object') { return false; }
            if (Array.isArray(n)) { return n.some(function (child) { return visit(child, depth + 1); }); }
            return /^(?:poll|discussionPoll)$/i.test(String(n.type || '')) || visit(n.content, depth + 1) || visit(n.children, depth + 1);
        }
        return visit(model, 0);
    }
    function creationTime(thread, post) {
        var v = thread.creationDate || post.creationDate || thread.createdAt || post.createdAt;
        if (v && typeof v === 'object') { v = v.epochSecond; }
        var t = typeof v === 'string' && !/^\d+$/.test(v) ? Date.parse(v) : Number(v);
        if (!isFinite(t) || t <= 0) { return 0; }
        return t < 100000000000 ? t * 1000 : t;
    }
    function parseThread(thread) {
        if (!thread || typeof thread !== 'object' || hidden(thread)) { return null; }
        var emb = thread._embedded || {};
        var post = thread.firstPost || emb.firstPost || emb['doc:firstPost'] || thread.post || {};
        if (Array.isArray(post)) { post = post[0] || {}; }
        if (hidden(post) || (thread.containerType && thread.containerType !== 'FORUM')) { return null; }
        var id = idString(thread.threadId || thread.id || post.threadId);
        if (!id) { return null; }
        var attachments = post.attachments || {}, pa = (post._embedded || {}).attachments || {};
        var polls = [].concat(objects(attachments.polls), objects(pa.polls), objects(thread.poll),
            objects((thread.attachments || {}).polls), objects((post._embedded || {}).polls), objects(post.poll));
        var declared = thread.hasPoll === true || post.hasPoll === true ||
            [thread.funnel, thread.type, thread.threadType, post.funnel, post.type, post.postType].some(function (v) {
                return /^poll$/i.test(String(v || ''));
            }) || modelHasPoll(post);
        if (!polls.length && !declared) { return null; }
        var poll = polls.filter(function (p) { return !hidden(p); })[0] || {};
        if (polls.length && !polls.some(function (p) { return !hidden(p); })) { return null; }
        var title = firstText([poll.question, (poll.question || {}).text, (poll.question || {}).title, poll.title, thread.title, post.title], 800) || 'Community poll';
        return {id:id, title:title, answers:answerList(poll), locked:thread.isLocked === true || poll.isClosed === true ||
            poll.isLocked === true || thread.locked === true, time:creationTime(thread, post)};
    }
    function unpack(data) {
        if (!data || typeof data !== 'object') { throw new Error('Invalid Discussions response'); }
        var d = data.data && typeof data.data === 'object' ? data.data : data;
        var e = d._embedded || {};
        var threads = e['doc:threads'] || e.threads || d.threads || d.items;
        if (!Array.isArray(threads) && d._embedded && (d.threadCount === 0 || d.totalThreads === 0)) { threads = []; }
        if (!Array.isArray(threads)) { throw new Error('Unrecognized Discussions response'); }
        return {data:d, threads:threads};
    }
    function firstCursor() { return {page:0, pivot:''}; }
    function nextCursor(data, cur, count) {
        if (!count) { return null; }
        var links = data._links || data.links, next = links && links.next;
        if (Array.isArray(next)) { next = next[0]; }
        var href = typeof next === 'string' ? next : next && next.href;
        if (typeof href === 'string' && href) {
            try {
                var u = new URL(href, location.origin);
                var page = Number(u.searchParams.get('page'));
                if (u.searchParams.has('page') && Number.isSafeInteger(page) && page > cur.page) {
                    return {page:page, pivot:u.searchParams.get('pivot') || cur.pivot};
                }
            } catch (ignore) {}
            // Some next links carry a service path rather than a public request URL.
            // Do not fetch that URL; keep all calls on this wiki's wikia.php.
            return {page:cur.page + 1, pivot:cur.pivot};
        }
        if (data.hasMore === false || data.hasNext === false || data.isLastPage === true) { return null; }
        if (links && typeof links === 'object' && ('self' in links || 'prev' in links || 'previous' in links || 'next' in links)) { return null; }
        // Older versions omit pagination links; request the next page until empty.
        return {page:cur.page + 1, pivot:String(data.pivot || cur.pivot || '')};
    }
    function requestUrl(cur) {
        var u = new URL('/wikia.php', location.origin);
        [['controller','DiscussionThread'],['method','getThreads'],['limit',String(PAGE_SIZE)],
            ['responseGroup','full'],['sortKey','creation_date'],['sortDirection','descending'],
            ['viewableOnly','true'],['page',String(cur.page)]].forEach(function (p) { u.searchParams.set(p[0], p[1]); });
        if (cur.pivot) { u.searchParams.set('pivot', cur.pivot); }
        return u.href;
    }
    function cacheRead() {
        try {
            var data = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
            if (!data || !Array.isArray(data.polls) || !Number.isFinite(data.time) || Date.now() - data.time > CACHE_AGE) { return null; }
            var polls = data.polls.filter(function (p) { return p && idString(p.id) && typeof p.title === 'string' && Array.isArray(p.answers); }).map(function (p) {
                return {id:idString(p.id),title:text(p.title,800) || 'Community poll',locked:p.locked === true,time:Number(p.time) || 0,answers:p.answers.slice(0,24).filter(function (a) { return a && typeof a.label === 'string'; }).map(function (a) { return {label:text(a.label,350),image:safeImage(a.image)}; })};
            });
            return {polls:polls, complete:data.complete === true, next:data.next && Number.isSafeInteger(data.next.page) && data.next.page >= 0 ?
                {page:data.next.page,pivot:String(data.next.pivot || '')} : null};
        } catch (ignore) { return null; }
    }
    function cacheWrite(polls, complete, next) {
        try {
            // Keep only sanitized public preview data in this browser session, not user identities or votes.
            var payload = JSON.stringify({time:Date.now(),polls:polls,complete:complete,next:next});
            if (payload.length <= 1500000) { sessionStorage.setItem(cacheKey,payload); }
        } catch (ignore) {}
    }
    function mount(root) {
        var host = root.querySelector('.mtw-poll-archive__mount');
        var fallback = host && host.querySelector('.mtw-poll-archive__fallback');
        if (!host || !fallback) { return null; }
        // A running old closure has no public teardown. Do not run two carousels.
        if (host.querySelector('.mtw-pa-carousel')) {
            root.setAttribute('data-mtw-poll-state', 'reload-required');
            return null;
        }
        var originalNative = fallback.querySelector('.discussions-poll');
        var originalParent = originalNative && originalNative.parentNode;
        var originalNext = originalNative && originalNative.nextSibling;
        var featuredId = idString(root.getAttribute('data-mtw-poll-fallback')) ||
            idString(originalNative && originalNative.getAttribute('data-thread-id'));
        var featuredLink = null;
        if (featuredId) {
            featuredLink = el('a','mtw-pa-open mtw-pa-featured-link','Open featured poll in Discussions ↗');
            featuredLink.href = location.origin + '/f/p/' + featuredId;
            featuredLink.target = '_blank'; featuredLink.rel = 'noopener noreferrer';
            // Keep this outside the node that the upstream embed replaces on error.
            fallback.appendChild(featuredLink);
        }
        var nativeEntries = new Map(), currentNative = null, preferredNative = null, nativeWatch = null;
        var archiveReadyOnce = false, lastSlideHeight = 0;
        var nativeCache = el('div','mtw-pa-native-cache'); nativeCache.hidden = true; host.appendChild(nativeCache);
        var nativeMessage = null, nativeRetry = null, nativeQuestion = null;
        var seconds = Number(root.getAttribute('data-mtw-poll-interval'));
        if (!isFinite(seconds) || seconds < 5 || seconds > 60) { seconds = 8; }
        var interval = seconds * 1000, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        var disposed = false, started = false, visible = !window.IntersectionObserver, hovered = false, focused = false;
        var manualPause = !!(reduced && reduced.matches), busy = false, complete = false, failed = false;
        var list = [], byId = new Map(), fingerprints = new Set(), cursor = firstCursor(), pos = 0;
        var timer = 0, scanTimer = 0, controller = null, observer = null, generation = 0, scanned = 0, sessionPages = 0;
        var frame = el('div','mtw-pa-carousel'); frame.hidden = true;
        frame.setAttribute('data-mtw-poll-version','3');
        frame.setAttribute('role','region'); frame.setAttribute('aria-label','Rotating community poll archive');
        frame.setAttribute('aria-roledescription','carousel');
        var top = el('div','mtw-pa-top');
        var label = el('span','mtw-pa-eyebrow','◆  DISCUSSIONS ARCHIVE');
        var count = el('span','mtw-pa-counter',''); top.append(label,count);
        var slide = el('div','mtw-pa-slide'); slide.setAttribute('role','group'); slide.setAttribute('aria-roledescription','slide');
        var controls = el('div','mtw-pa-controls');
        var prev = button('mtw-pa-prev','Previous poll','‹');
        var toggle = button('mtw-pa-toggle','Pause automatic rotation','Ⅱ');
        var next = button('mtw-pa-next','Next poll','›');
        var picker = el('select','mtw-pa-picker'); picker.setAttribute('aria-label','Choose a poll');
        controls.append(prev,toggle,next,picker);
        var status = el('div','mtw-pa-status'); status.setAttribute('role','status');
        var tools = el('div','mtw-pa-tools');
        var retry = button('mtw-pa-retry','Refresh poll archive','↻ Refresh');
        tools.append(status,retry);
        var progress = el('div','mtw-pa-progress'); var fill = el('span','mtw-pa-progress-fill');
        progress.setAttribute('aria-hidden','true'); progress.appendChild(fill);
        frame.append(top,slide,controls,progress,tools); host.appendChild(frame);
        var scanStatus = el('div','mtw-pa-fallback-status'); scanStatus.setAttribute('role','status');
        var fallbackRetry = button('mtw-pa-retry','Retry poll discovery','↻ Retry'); fallbackRetry.hidden = true;
        host.append(scanStatus,fallbackRetry);
        root.setAttribute('data-mtw-poll-state','mounted');
        function alive() { return !disposed && root.isConnected && eligible(); }
        function submitting() {
            return !!((currentNative && currentNative.submitting) || (preferredNative && preferredNative.submitting));
        }
        function pauseForAnswer() { manualPause = true; updateControls(); stopTimer(); }
        function reserveSlideSpace() {
            if (!archiveReadyOnce) { return; }
            var height = slide.getBoundingClientRect().height;
            if (currentNative && currentNative.ready && height > 0) { lastSlideHeight = height; }
            if (lastSlideHeight > 0) { slide.style.minHeight = Math.ceil(lastSlideHeight) + 'px'; }
        }
        function nativeControls(entry) {
            return entry.node.querySelector('.discussions-poll__poll .discussions-poll__answers input[type="radio"]');
        }
        function patchNative(entry) {
            var poll = byId.get(entry.id), node = entry.node;
            var question = node.querySelector('.discussions-poll__title');
            if (poll && poll.title === 'Featured poll' && question) {
                poll.title = text(question.textContent,800) || poll.title;
                var option = picker.querySelector('option[value="' + entry.id + '"]');
                if (option) { option.textContent = poll.title.slice(0,110); }
            }
            var answers = node.querySelectorAll('.discussions-poll__answer');
            answers.forEach(function (answer, i) {
                var input = answer.querySelector('input[type="radio"]'), label = answer.querySelector('label');
                if (!input) { return; }
                input.id = entry.uid + '-answer-' + i;
                input.setAttribute('form',entry.form.id);
                // Keep name/value: the upstream vote handler relies on both.
                if (label) { label.htmlFor = input.id; }
                if (poll && poll.locked && !input.disabled) { input.disabled = true; }
                var picture = poll && poll.answers[i] && safeImage(poll.answers[i].image);
                if (picture && label && !entry.badImages[picture] && !label.querySelector('.mtw-pa-choice-image')) {
                    var img = el('img','mtw-pa-choice-image'); img.src = picture; img.alt = '';
                    img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
                    img.addEventListener('error',function () { entry.badImages[picture] = true; img.remove(); });
                    label.insertBefore(img,label.firstChild);
                }
            });
            var vote = node.querySelector('.discussions-poll__vote');
            if (vote) {
                vote.type = 'button';
                if (poll && poll.locked) { vote.hidden = true; }
            }
            if (entry.submitting && (!vote || !vote.disabled || node.classList.contains('voted'))) {
                entry.submitting = false;
                if (entry === currentNative) { updateControls(); }
            }
        }
        function updateNativeView(entry) {
            if (disposed) { return; }
            if (entry.submitting && entry.node.classList.contains('voted')) {
                // POST has succeeded even if the upstream results GET is still pending.
                entry.submitting = false; updateControls();
            }
            var nowReady = !!nativeControls(entry), wasReady = entry.ready;
            entry.ready = nowReady;
            if (nowReady) {
                entry.started = true; entry.failed = false;
                if (!entry.node.classList.contains('loaded')) { entry.node.classList.add('loaded'); }
                patchNative(entry);
                clearTimeout(entry.wake); entry.wake = 0;
            } else if (entry.node.querySelector('.loading-spinner')) {
                // Upstream adds .loaded only AFTER GET. Reserve a confirmed request
                // so an unrelated content hook cannot start a duplicate GET.
                entry.started = true;
                if (!entry.node.classList.contains('loaded')) { entry.node.classList.add('loaded'); }
            } else if (entry.started && /\[DiscussionsPollEmbed\]/.test(entry.node.textContent)) {
                entry.failed = true;
            }
            if (entry === currentNative) {
                if (!entry.ready) { reserveSlideSpace(); }
                entry.wrapper.hidden = !entry.ready;
                if (nativeQuestion) { nativeQuestion.hidden = entry.ready; }
                if (nativeMessage) {
                    nativeMessage.hidden = entry.ready;
                    nativeMessage.textContent = entry.failed ?
                        'This poll could not load here. Retry, or open it in Discussions.' :
                        entry.node.classList.contains('voted') ? 'Updating vote results…' : 'Loading voting options…';
                }
                if (nativeRetry) {
                    nativeRetry.hidden = !entry.failed;
                    nativeRetry.disabled = !!entry.node.querySelector('.loading-spinner');
                }
                if (entry.ready) { archiveReadyOnce = true; }
                // The featured card is an initial fallback, never an inter-slide
                // loading screen. In particular, a native vote refresh removes its
                // controls briefly; that must not reveal the 681-vote featured poll.
                fallback.hidden = archiveReadyOnce || entry.original;
                if (entry.ready || entry.failed) {
                    slide.style.minHeight = '';
                    if (entry.ready) { lastSlideHeight = slide.getBoundingClientRect().height; }
                }
                root.setAttribute('data-mtw-poll-state',entry.ready ? 'ready' : entry.failed ? 'unavailable' : 'loading');
                if (wasReady !== entry.ready) { updateControls(); scheduleRotation(); }
            }
        }
        function startNative(entry) {
            clearTimeout(entry.wake); entry.wake = 0;
            if (!alive() || entry.ready) { return; }
            updateNativeView(entry);
            if (entry.ready) { return; }
            if (Date.now() - entry.since > 25000) {
                entry.failed = true; updateNativeView(entry); return;
            }
            if (!entry.started && window.jQuery && mw.hook && window.discussionsPollEmbedLoaded) {
                // The verified embed listens to wikipage.content and uses .find().
                // Supply this attached parent only, never the whole document.
                try { mw.hook('wikipage.content').fire(window.jQuery(entry.wrapper)); }
                catch (error) { console.warn('[MTW native poll initialization]',error); }
                updateNativeView(entry);
            }
            if (!entry.ready && !entry.failed) {
                entry.wake = window.setTimeout(function () { startNative(entry); },500);
            }
        }
        function createNative(id) {
            var isOriginal = id === featuredId && originalNative;
            var node = isOriginal ? originalNative : el('div','discussions-poll');
            if (!isOriginal) { node.setAttribute('data-thread-id',id); }
            var wrapper = el('div','mtw-pa-native-slot'), uid = 'mtw-native-poll-' + (++widgetSerial);
            var owner = el('form'); owner.id = uid + '-owner'; owner.hidden = true;
            owner.addEventListener('submit',function (event) { event.preventDefault(); });
            wrapper.appendChild(owner);
            if (isOriginal) { originalParent.insertBefore(wrapper,node); }
            else { nativeCache.appendChild(wrapper); }
            wrapper.appendChild(node);
            var entry = {id:id,uid:uid,node:node,wrapper:wrapper,form:owner,original:!!isOriginal,
                ready:false,started:false,failed:false,submitting:false,badImages:Object.create(null),since:Date.now(),wake:0};
            nativeEntries.set(id,entry);
            entry.input = function (event) {
                var input = event.target;
                if (!input.matches('input[type="radio"]') || input.disabled) { return; }
                // Replace ONLY upstream's global first-poll button lookup.
                // Selection has already happened; never prevent its default action.
                event.stopPropagation();
                var vote = node.querySelector('.discussions-poll__vote');
                if (vote && !entry.submitting && !node.classList.contains('voted')) { vote.disabled = false; }
                preferredNative = entry;
                pauseForAnswer();
                // A reader may answer the featured poll while another is loading.
                // Keep that exact selected widget on screen when the other GET ends.
                if (entry !== currentNative && list.length) {
                    var index = list.findIndex(function (p) { return p.id === entry.id; });
                    if (index < 0) {
                        var title = node.querySelector('.discussions-poll__title');
                        addPolls([{id:entry.id,title:text(title && title.textContent,800) || 'Featured poll',answers:[],locked:false,time:0}]);
                        index = list.findIndex(function (p) { return p.id === entry.id; });
                    }
                    if (index >= 0) { pos = index; render(false); }
                }
            };
            entry.click = function (event) {
                var vote = event.target.closest('.discussions-poll__vote');
                if (vote && !vote.disabled) {
                    // Anonymous users follow the upstream sign-in redirect; no POST
                    // is pending, so returning from that page must not lock controls.
                    if (entry === currentNative) { reserveSlideSpace(); }
                    entry.submitting = !!mw.config.get('wgUserName'); pauseForAnswer();
                }
            };
            node.addEventListener('input',entry.input,true);
            node.addEventListener('click',entry.click,true);
            if (nativeWatch) { nativeWatch.observe(node,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled']}); }
            updateNativeView(entry);
            return entry;
        }
        function parkNative(entry) {
            if (!entry) { return; }
            if (entry.original) { originalParent.appendChild(entry.wrapper); }
            else { nativeCache.appendChild(entry.wrapper); }
            entry.wrapper.hidden = false;
        }
        function ensureNative(poll) {
            var entry = nativeEntries.get(poll.id) || createNative(poll.id);
            currentNative = entry;
            slide.insertBefore(entry.wrapper,nativeMessage);
            entry.wrapper.hidden = !entry.ready;
            updateNativeView(entry); startNative(entry);
        }
        if (window.MutationObserver) {
            nativeWatch = new window.MutationObserver(function () {
                nativeEntries.forEach(function (entry) { updateNativeView(entry); });
            });
            // Observe native widgets, not our status messages/slide replacements.
        }
        if (featuredId && originalNative) { startNative(createNative(featuredId)); }
        function canRotate() {
            return alive() && list.length > 1 && visible && !document.hidden && !hovered && !focused &&
                !busy && !manualPause && currentNative && currentNative.ready && !currentNative.submitting;
        }
        function stopTimer() { clearTimeout(timer); timer = 0; fill.style.transition = 'none'; fill.style.width = '0%'; }
        function scheduleRotation() {
            stopTimer();
            if (!canRotate()) { return; }
            // A full reading interval on each slide. No carousel movement while interacting.
            if (!(reduced && reduced.matches)) {
                fill.getBoundingClientRect(); fill.style.transition = 'width ' + interval + 'ms linear'; fill.style.width = '100%';
            }
            timer = setTimeout(function () { if (canRotate()) { move(1,false); } }, interval);
        }
        function updateControls() {
            count.textContent = list.length ? (pos + 1) + ' / ' + list.length + (complete ? '' : '+') : '';
            prev.disabled = next.disabled = toggle.disabled = list.length < 2;
            toggle.textContent = manualPause ? '▶' : 'Ⅱ';
            toggle.title = manualPause ? 'Resume automatic rotation' : 'Pause automatic rotation';
            toggle.setAttribute('aria-label',toggle.title);
            picker.disabled = list.length < 2;
            if (submitting()) { prev.disabled = next.disabled = picker.disabled = true; }
            retry.disabled = busy || submitting();
            fallbackRetry.disabled = busy || submitting();
            if (list[pos]) { picker.value = list[pos].id; }
            frame.setAttribute('aria-live','off');
        }
        function updateStatus() {
            var message = busy ? (list.length ? 'Finding older polls…' : 'Finding community polls…') :
                failed ? (list.length ? 'Partial archive · continue to retry.' : archiveReadyOnce ?
                    'Archive refresh unavailable. Retry or open this poll in Discussions.' : 'Live archive unavailable; featured poll remains available.') :
                complete ? (list.length ? list.length + ' polls discovered' : 'No public polls found. Try Discussions.') :
                cursor ? 'More polls may be available.' : 'Poll archive unavailable.';
            status.textContent = message; scanStatus.textContent = list.length ? '' : message;
            scanStatus.hidden = !frame.hidden || !!list.length || !message;
            fallbackRetry.hidden = !frame.hidden || !!list.length || busy;
            retry.disabled = busy;
            retry.textContent = !complete && cursor && !busy ? '↻ Continue' : '↻ Refresh';
            retry.title = !complete && cursor && !busy ? 'Continue poll discovery' : 'Refresh poll archive';
            retry.setAttribute('aria-label',retry.title);
            updateControls();
        }
        function render(user) {
            var poll = list[pos]; if (!poll) { return; }
            reserveSlideSpace();
            parkNative(currentNative); currentNative = null;
            frame.hidden = false; fallback.hidden = archiveReadyOnce;
            slide.replaceChildren(); slide.setAttribute('aria-label','Poll ' + (pos + 1) + ' of ' + list.length);
            if (user) { slide.setAttribute('aria-live','polite'); } else { slide.setAttribute('aria-live','off'); }
            var meta = el('div','mtw-pa-meta');
            var state = el('span','mtw-pa-state',poll.locked ? 'Closed poll' : 'Community poll');
            meta.appendChild(state);
            if (poll.time && Number.isFinite(poll.time)) {
                var date = new Date(poll.time);
                if (!isNaN(date.getTime())) { meta.appendChild(el('span','mtw-pa-date',date.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}))); }
            }
            nativeQuestion = el('div','mtw-pa-question',poll.title);
            nativeMessage = el('div','mtw-pa-native-message','Loading voting options…');
            nativeMessage.setAttribute('role','status');
            nativeRetry = button('mtw-pa-native-retry','Retry loading this poll','↻ Retry this poll');
            nativeRetry.hidden = true;
            nativeRetry.addEventListener('click',function () {
                var entry = currentNative;
                if (!entry || entry.ready || entry.node.querySelector('.loading-spinner')) { return; }
                // A completed upstream failure has no pending callback left.
                entry.started = entry.failed = false; entry.since = Date.now();
                entry.node.classList.remove('loaded'); entry.node.textContent = '';
                startNative(entry);
            });
            slide.append(meta,nativeQuestion,nativeMessage,nativeRetry);
            var action = el('a','mtw-pa-open',poll.locked ? 'Open poll & results ↗' : 'Open this poll in Discussions ↗');
            action.href = location.origin + '/f/p/' + poll.id;
            action.target = '_blank'; action.rel = 'noopener noreferrer';
            slide.appendChild(action);
            slide.appendChild(el('div','mtw-pa-note',poll.locked ? 'This poll is closed.' :
                'Select an answer, then choose Vote. Sign in if Fandom asks. Selecting an answer pauses rotation.'));
            ensureNative(poll);
            updateControls(); scheduleRotation();
        }
        function featuredModel() {
            var known = byId.get(featuredId), question = originalNative && originalNative.querySelector('.discussions-poll__title');
            return known || {id:featuredId,title:text(question && question.textContent,800) || 'Featured poll',answers:[],locked:false,time:0};
        }
        function orderPolls(activeId) {
            list.sort(function (a,b) {
                if (a.id === featuredId) { return b.id === featuredId ? 0 : -1; }
                if (b.id === featuredId) { return 1; }
                var at = a.time > 0 ? a.time : Infinity, bt = b.time > 0 ? b.time : Infinity;
                if (at !== bt) { return at < bt ? -1 : 1; }
                // Compare long numeric IDs as strings; never round Discussion IDs.
                if (a.id.length !== b.id.length) { return a.id.length - b.id.length; }
                return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
            });
            picker.replaceChildren();
            list.forEach(function (poll) {
                var option = el('option','',poll.title.slice(0,110)); option.value = poll.id; picker.appendChild(option);
            });
            pos = activeId ? list.findIndex(function (poll) { return poll.id === activeId; }) : 0;
            if (pos < 0) { pos = 0; }
        }
        function addPolls(items) {
            var oldId = currentNative && currentNative.id || list[pos] && list[pos].id;
            if (!oldId && preferredNative && !items.some(function (p) { return p.id === preferredNative.id; })) {
                var title = preferredNative.node.querySelector('.discussions-poll__title');
                items = items.concat([{id:preferredNative.id,title:text(title && title.textContent,800) || 'Featured poll',answers:[],locked:false,time:0}]);
            }
            items.forEach(function (poll) {
                var existing = byId.get(poll.id);
                if (!existing) {
                    byId.set(poll.id,poll); list.push(poll);
                } else {
                    existing.title = poll.title || existing.title;
                    if (poll.answers.length) { existing.answers = poll.answers; }
                    if (poll.time > 0) { existing.time = poll.time; }
                    existing.locked = poll.locked === true;
                }
            });
            orderPolls(oldId);
            if (list.length && !currentNative) {
                render(false);
            }
            else { updateControls(); if (list.length > 1 && !timer) { scheduleRotation(); } }
            nativeEntries.forEach(function (entry) { updateNativeView(entry); });
        }
        function move(delta,user) {
            if (list.length < 2 || submitting()) { return; }
            if (user) { manualPause = true; }
            pos = (pos + delta + list.length) % list.length; render(user);
        }
        function stopScan() { generation++; clearTimeout(scanTimer); scanTimer = 0; if (controller) { controller.abort(); controller = null; } busy = false; }
        function reset() {
            // Keep the current card usable while refreshing the archive index.
            // The first new result replaces it through render(); a failed refresh
            // does not empty the panel or reveal the large featured fallback.
            var first = featuredId ? featuredModel() : null;
            var current = currentNative && byId.get(currentNative.id);
            if (!archiveReadyOnce) { parkNative(currentNative); currentNative = null; }
            stopScan(); stopTimer(); list = []; byId.clear(); fingerprints.clear(); cursor = firstCursor();
            pos = scanned = sessionPages = 0; failed = complete = false; picker.replaceChildren();
            if (first) { byId.set(first.id,first); list.push(first); }
            if (archiveReadyOnce && current && !byId.has(current.id)) { byId.set(current.id,current); list.push(current); }
            orderPolls(currentNative && currentNative.id);
            frame.hidden = !archiveReadyOnce; fallback.hidden = archiveReadyOnce;
        }
        function finish(done,error) {
            busy = false; complete = done; failed = !!error;
            if (done) { cursor = null; }
            // Never mark an incomplete or rate-limited scan as complete.
            if (list.length || done) { cacheWrite(list,complete,cursor); }
            updateStatus(); scheduleRotation();
        }
        function scheduleScan() {
            clearTimeout(scanTimer); scanTimer = 0;
            if (!alive() || !busy || document.hidden || !visible) { return; }
            scanTimer = setTimeout(scanPage, PAGE_DELAY);
        }
        function scanPage() {
            if (!alive() || !busy || !cursor || document.hidden || !visible || controller) { return; }
            if (sessionPages >= MAX_SCAN_PAGES) { finish(false,false); return; }
            var run = generation, current = cursor, abort = new AbortController(); controller = abort;
            var timeout = setTimeout(function () { abort.abort(); }, REQUEST_TIMEOUT);
            // Anonymous public reads prevent caching moderator-only data in the carousel.
            fetch(requestUrl(current),{method:'GET',credentials:'omit',headers:{Accept:'application/hal+json, application/json', 'X-Requested-With':'XMLHttpRequest'},signal:abort.signal}).then(function (res) {
                if (!res.ok) { throw new Error('Discussions HTTP ' + res.status); } return res.json();
            }).then(function (raw) {
                if (!alive() || run !== generation) { return; }
                var result = unpack(raw), threads = result.threads;
                if (threads.length) {
                    var fingerprint = threads.map(function (t) { return idString(t && (t.threadId || t.id || (t.firstPost || {}).threadId)); }).join(',');
                    if (!fingerprint.replace(/,/g,'') || fingerprints.has(fingerprint)) { throw new Error('Repeated or unidentifiable Discussions page'); }
                    fingerprints.add(fingerprint);
                }
                scanned += threads.length; sessionPages++;
                addPolls(threads.map(parseThread).filter(Boolean));
                cursor = nextCursor(result.data,current,threads.length);
                if (!cursor) { finish(true,false); } else { updateStatus(); }
            }).catch(function (error) {
                if (run === generation && alive()) {
                    finish(false,true); console.warn('[MTW Poll Archive]',error && error.message || error);
                }
            }).then(function () {
                clearTimeout(timeout); if (controller === abort) { controller = null; }
                if (run === generation && busy) { scheduleScan(); }
            });
        }
        function begin(force) {
            if (!alive() || busy || submitting()) { return; }
            if (force) { reset(); try { sessionStorage.removeItem(cacheKey); } catch (ignore) {} }
            if (!started) { started = true; }
            if (complete || !cursor) { updateStatus(); return; }
            sessionPages = 0; failed = false; busy = true; stopTimer(); updateStatus(); scanPage();
        }
        function onVisible(isVisible) {
            visible = isVisible;
            if (!visible) { stopTimer(); clearTimeout(scanTimer); scanTimer = 0; return; }
            if (!started) { begin(false); }
            else if (busy) { scheduleScan(); }
            scheduleRotation();
        }
        function visibilityChange() {
            if (document.hidden) { stopTimer(); clearTimeout(scanTimer); scanTimer = 0; }
            else if (visible) { if (!started) { begin(false); } else if (busy) { scheduleScan(); } scheduleRotation(); }
        }
        function motionChange() { if (reduced && reduced.matches) { manualPause = true; updateControls(); } scheduleRotation(); }
        prev.addEventListener('click',function () { move(-1,true); }); next.addEventListener('click',function () { move(1,true); });
        toggle.addEventListener('click',function () {
            manualPause = !manualPause; updateControls(); scheduleRotation();
        });
        picker.addEventListener('change',function () {
            if (submitting()) { return; }
            var index = list.findIndex(function (p) { return p.id === picker.value; });
            if (index >= 0) { pos = index; manualPause = true; render(true); }
        });
        retry.addEventListener('click',function () { begin(complete || !cursor); });
        fallbackRetry.addEventListener('click',function () { begin(complete || !cursor); });
        function mouseEnter() { hovered = true; stopTimer(); }
        function mouseLeave() { hovered = false; scheduleRotation(); }
        function focusIn() { focused = true; stopTimer(); }
        function focusOut(e) { if (!root.contains(e.relatedTarget)) { focused = false; scheduleRotation(); } }
        root.addEventListener('mouseenter',mouseEnter);
        root.addEventListener('mouseleave',mouseLeave);
        root.addEventListener('focusin',focusIn);
        root.addEventListener('focusout',focusOut);
        frame.addEventListener('keydown',function (e) {
            // Arrow keys belong to native radios and the select, not the carousel.
            if (e.target.closest('input,select,textarea,[contenteditable="true"],.discussions-poll') ||
                e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) { return; }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1,true); }
        });
        document.addEventListener('visibilitychange',visibilityChange);
        if (reduced && reduced.addEventListener) { reduced.addEventListener('change',motionChange); }
        if (featuredId && originalNative) { addPolls([featuredModel()]); }
        var saved = cacheRead();
        if (saved) {
            complete = saved.complete; cursor = complete ? null : saved.next || firstCursor();
            addPolls(saved.polls); started = complete; updateStatus();
        } else {
            scanStatus.textContent = 'The poll archive loads when this panel comes into view.';
            scanStatus.hidden = !frame.hidden;
        }
        if (window.IntersectionObserver) {
            observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) { if (entry.target === root) { onVisible(entry.isIntersecting); } });
            },{threshold:0}); observer.observe(root);
        } else { onVisible(true); }
        return {host:host,dispose:function () {
            disposed = true; stopScan(); stopTimer(); if (observer) { observer.disconnect(); }
            if (nativeWatch) { nativeWatch.disconnect(); }
            nativeEntries.forEach(function (entry) {
                clearTimeout(entry.wake);
                entry.node.removeEventListener('input',entry.input,true);
                entry.node.removeEventListener('click',entry.click,true);
                if (entry.original) {
                    entry.node.querySelectorAll('input[form]').forEach(function (input) { input.removeAttribute('form'); });
                    originalParent.insertBefore(entry.node,originalNext && originalNext.parentNode === originalParent ? originalNext : null);
                }
                entry.wrapper.remove();
            });
            nativeEntries.clear(); nativeCache.remove();
            if (featuredLink) { featuredLink.remove(); }
            root.removeAttribute('data-mtw-poll-state');
            document.removeEventListener('visibilitychange',visibilityChange);
            root.removeEventListener('mouseenter',mouseEnter); root.removeEventListener('mouseleave',mouseLeave);
            root.removeEventListener('focusin',focusIn); root.removeEventListener('focusout',focusOut);
            if (reduced && reduced.removeEventListener) { reduced.removeEventListener('change',motionChange); }
            frame.remove(); scanStatus.remove(); fallbackRetry.remove(); fallback.hidden = false;
        }};
    }
    function scheduleRefresh() {
        if (refreshTimer) { return; }
        refreshTimer = window.setTimeout(function () {
            refreshTimer = 0;
            refresh();
        }, 0);
    }
    function containsPollMarkup(node) {
        return node && node.nodeType === 1 &&
            (node.matches(STRUCTURE_SELECTOR) || !!node.querySelector(STRUCTURE_SELECTOR));
    }
    function observeContent() {
        if (contentObserver || !window.MutationObserver || !document.body) { return; }
        // Rail modules can be attached after their content hook has already fired.
        // Watch structural additions/removals, not the carousel's own slide updates.
        contentObserver = new window.MutationObserver(function (records) {
            var changed = records.some(function (record) {
                return Array.prototype.some.call(record.addedNodes, containsPollMarkup) ||
                    Array.prototype.some.call(record.removedNodes, containsPollMarkup);
            });
            if (changed) { scheduleRefresh(); }
        });
        contentObserver.observe(document.body, {childList:true, subtree:true});
    }
    function refresh() {
        roots.forEach(function (entry, root) {
            if (!eligible() || !root.isConnected || root.querySelector('.mtw-poll-archive__mount') !== entry.host) { entry.dispose(); roots.delete(root); }
        });
        if (!eligible() || !window.fetch || !window.AbortController) { return; }
        addStyles();
        observeContent();
        document.querySelectorAll(SELECTOR).forEach(function (root) {
            if (roots.has(root)) { return; }
            try { var instance = mount(root); if (instance) { roots.set(root,instance); } }
            catch (error) {
                root.setAttribute('data-mtw-poll-state','error');
                var fallback = root.querySelector('.mtw-poll-archive__fallback');
                if (fallback) { fallback.hidden = false; }
                console.warn('[MTW Poll Archive]',error);
            }
        });
    }
    // Register first; defer work so an unrelated article helper cannot abort setup.
    if (mw.hook) {
        mw.hook('wikipage.content').add(scheduleRefresh);
        mw.hook('AddRailModule.module').add(scheduleRefresh);
    }
    document.addEventListener('DOMContentLoaded',scheduleRefresh,{once:true});
    window.addEventListener('load',scheduleRefresh,{once:true});
    scheduleRefresh();
}(window, document, window.mw));


(function () {
    'use strict';
    if (!window.mw || window.__mtwCommonLoaded) { return; }
    window.__mtwCommonLoaded = true;

    var CFG = {
        progressMinHeight: 1200,
        topOffset: 700,
        previewShowDelay: 260,
        previewHideDelay: 220,
        previewChars: 380,
        apiChars: 600,
        thumbSize: 600,
        gap: 14
    };

    var article, bar, fill, topButton, statusNode, frame, articleObserver;
    var importedTopButton = null;
    var card, media, image, titleNode, extractNode, eyebrow, openLink;
    var current = null, pending = null, hoverTimer = null, hideTimer = null, serial = 0;
    var keyboardInput = false, restoringFocus = false, apiReady = null;
    var cache = new Map();
    var hoverQuery = window.matchMedia ? window.matchMedia('(any-hover: hover)') : null;
    var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var cardSelector = '.gallerybox,.wikia-gallery-item,.mtw-relic-card,.mtw-lore-card,.mtw-home-character-card,.category-page__member,.category-page__trending-page';

    var pageQuery, pageParameters;

    function normalPage() {
        if (pageQuery !== location.search) {
            pageQuery = location.search;
            pageParameters = new URLSearchParams(pageQuery);
        }
        return mw.config.get('wgAction') === 'view' &&
            mw.config.get('wgNamespaceNumber') >= 0 &&
            document.body && !document.body.classList.contains('ve-activated') &&
            !document.documentElement.classList.contains('ve-activated') &&
            !pageParameters.has('diff') && !pageParameters.has('veaction');
    }

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text !== undefined) { n.textContent = text; }
        return n;
    }

    function contains(parent, child) {
        return !!(parent && child && child.nodeType && parent.contains(child));
    }

    function announce(text) {
        if (statusNode) { statusNode.textContent = text; }
    }

    function safeFocus(node) {
        if (!node || !node.isConnected || typeof node.focus !== 'function') { return false; }
        try { node.focus({ preventScroll: true }); }
        catch (e) { try { node.focus(); } catch (ignore) { return false; } }
        return document.activeElement === node;
    }

    function scheduleUpdate() {
        if (frame) { return; }
        frame = requestAnimationFrame(function () {
            frame = null;
            if (!bar || !fill || !topButton) { return; }
            if (current && keyboardInput && (contains(card, document.activeElement) ||
                contains(current.node, document.activeElement))) {
                positionCard();
            }

            var active = Boolean(normalPage() && article && article.isConnected);
            var showTop = active && window.scrollY > CFG.topOffset;
            // Keep one top control on articles. The imported widget still serves other pages.
            if (importedTopButton && importedTopButton.hidden !== active) {
                importedTopButton.hidden = active;
            }

            topButton.hidden = !showTop;
            topButton.classList.toggle('mtw-back-to-top--visible', showTop);

            if (!active) {
                bar.hidden = true;
                fill.style.width = '0%';
                return;
            }

            var rect = article.getBoundingClientRect();

            bar.hidden = rect.height < CFG.progressMinHeight || rect.height <= window.innerHeight;

            if (bar.hidden) {
                fill.style.width = '0%';
                return;
            }

            var available = rect.height - innerHeight;

            var pct = available > 0 ?
                Math.max(0, Math.min(100, (-rect.top / available) * 100)) :
                0;

            fill.style.width = pct + '%';
        });
    }

    function initControls() {
        bar = el('div');
        bar.id = 'mtw-reading-progress';
        bar.setAttribute('aria-hidden', 'true');

        fill = el('div');
        fill.id = 'mtw-reading-progress__fill';

        bar.appendChild(fill);

        topButton = el('button');
        topButton.id = 'mtw-back-to-top';
        topButton.type = 'button';
        topButton.title = 'Back to top';
        topButton.setAttribute('aria-label', 'Back to top');
        topButton.hidden = true;

        var arrow = el('span', '', '↑');

        arrow.setAttribute('aria-hidden', 'true');

        topButton.appendChild(arrow);

        statusNode = el('div');
        statusNode.id = 'mtw-common-status';
        statusNode.setAttribute('role', 'status');
        statusNode.setAttribute('aria-live', 'polite');

        statusNode.style.cssText =
            'position:absolute;width:1px;height:1px;overflow:hidden;' +
            'clip-path:inset(50%);white-space:nowrap;';

        document.body.appendChild(bar);
        document.body.appendChild(topButton);
        document.body.appendChild(statusNode);
        if (mw.hook) {
            mw.hook('dev.BackToTopButton').add(function ($wrapper) {
                importedTopButton = $wrapper && $wrapper[0];
                scheduleUpdate();
            });
        }

        topButton.addEventListener('click', function () {
            var h1 = document.querySelector('.page-header__title, #firstHeading, main h1, h1');

            if (h1) {
                var old = h1.getAttribute('tabindex');

                h1.tabIndex = -1;

                safeFocus(h1);

                h1.addEventListener('blur', function restore() {
                    if (old === null) {
                        h1.removeAttribute('tabindex');
                    } else {
                        h1.setAttribute('tabindex', old);
                    }

                    h1.removeEventListener('blur', restore);
                });
            }

            window.scrollTo({
                top: 0,
                behavior:
                    reduceQuery && reduceQuery.matches ?
                        'auto' :
                        'smooth'
            });
        });

        addEventListener('scroll', function () {
            scheduleUpdate();
            var keepFocused = current && keyboardInput && (contains(card, document.activeElement) ||
                contains(current.node, document.activeElement));
            if (!keepFocused && (current || pending)) { hidePreview(); }
        }, {
            passive: true
        });

        addEventListener('resize', function () {
            scheduleUpdate();

            if (current) {
                positionCard();
            }
        }, {
            passive: true
        });
    }

    function initSectionLinks(root) {
        if (!root || !root.querySelectorAll) {
            return;
        }

        var headings = root.matches && root.matches('h2,h3') ? [root] : root.querySelectorAll('h2,h3');
        headings.forEach(function (heading) {
            var headline =
                heading.querySelector('.mw-headline[id]') ||
                heading;

            if (
                !headline.id ||
                heading.querySelector('.mtw-section-link')
            ) {
                return;
            }

            var button =
                el('button', 'mtw-section-link', '#');

            var label =
                'Copy link to ' +
                headline.textContent.trim();

            button.type = 'button';
            button.title = label;
            button.setAttribute('aria-label', label);

            var copying = false;
            var copiedTimer;
            button.addEventListener('click', function () {
                if (copying) { return; }
                var url = new URL(location.href);
                url.hash = headline.id;
                copying = true;

                // The Clipboard API may be absent or reject a write. Preserve keyboard focus.
                Promise.resolve().then(function () {
                    var clipboard = navigator.clipboard;
                    if (!clipboard || typeof clipboard.writeText !== 'function') {
                        throw new Error('Clipboard unavailable');
                    }
                    return clipboard.writeText(url.href);
                }).then(function () {
                    button.textContent = '✓';
                    button.classList.add('mtw-section-link--copied');
                    announce('Section link copied.');
                    clearTimeout(copiedTimer);
                    copiedTimer = setTimeout(function () {
                        button.textContent = '#';
                        button.classList.remove('mtw-section-link--copied');
                    }, 1300);
                }, function () {
                    window.prompt('Copy this section link:', url.href);
                }).then(function () {
                    copying = false;
                }, function () {
                    copying = false;
                });
            });

            heading.appendChild(
                button
            );
        });
    }

    function articleTitle(anchor) {
        if (
            !anchor ||
            !anchor.href ||
            anchor.closest('.mtw-no-preview') ||
            anchor.classList.contains('new')
        ) {
            return null;
        }

        try {
            var u =
                new URL(
                    anchor.href,
                    location.href
                );

            var articlePath = mw.config.get('wgArticlePath') || '/wiki/$1';
            // Fandom language editions can use a language prefix before /wiki/.
            var pathPrefix = articlePath.charAt(0) === '/' && articlePath.slice(-3) === '/$1' ?
                articlePath.slice(0, -2) : '/wiki/';

            var action =
                u.searchParams.get(
                    'action'
                );

            if (
                u.origin !== location.origin ||
                u.pathname.indexOf(pathPrefix) !== 0 ||
                (action && action !== 'view') ||
                u.searchParams.has('diff') ||
                u.searchParams.has('oldid') ||
                u.searchParams.has('veaction') ||
                u.searchParams.has('redlink')
            ) {
                return null;
            }

            var name =
                decodeURIComponent(
                    u.pathname.slice(pathPrefix.length)
                )
                    .replace(/_/g, ' ')
                    .trim();

            if (!name) {
                return null;
            }

            var prefix =
                name
                    .split(':')[0]
                    .toLowerCase()
                    .replace(/ /g, '_');

            var ns =
                mw.config.get(
                    'wgNamespaceIds'
                ) || {};

            if (
                name.indexOf(':') !== -1 &&
                (
                    Object.prototype.hasOwnProperty.call(
                        ns,
                        prefix
                    ) ||
                    /^(file|image|media|special|category|template|mediawiki|user|user_talk|talk|help|forum|project|module)$/.test(
                        prefix
                    )
                )
            ) {
                return null;
            }

            return name;
        } catch (e) {
            return null;
        }
    }

    function imageLink(img) {
        var direct =
            img &&
            img.closest('a[href]');

        if (articleTitle(direct)) {
            return direct;
        }

        var box =
            img &&
            (
                img.closest(cardSelector) ||
                img.closest('figure,.thumb')
            );

        if (!box) {
            return null;
        }

        var links =
            Array.from(
                box.querySelectorAll(
                    'a[href]'
                )
            ).filter(function (a) {
                return !!articleTitle(a);
            });

        var names =
            new Set(
                links.map(articleTitle)
            );

        return names.size === 1 ?
            links[0] :
            null;
    }

    function triggerFor(target) {
        if (
            !target ||
            !target.closest ||
            target.closest('.mtw-no-preview, body.rootpage-Victor_Elderblood .mtw-character-nav') ||
            target.closest('.mtw-home-characters')
        ) {
            return null;
        }

        var img =
            target.closest('img');

        var anchor =
            target.closest('a[href]');

        if (!img && anchor) {
            img =
                anchor.querySelector('img');
        }

        if (img) {
            var linked =
                imageLink(img);

            if (linked) {
                return {
                    anchor: linked,

                    node:
                        img.closest('a[href]') ||
                        img,

                    image: img
                };
            }
        }

        if (
            anchor &&
            articleTitle(anchor) &&
            (
                anchor.closest(
                    '.mtw-character-directory-nav'
                ) ||
                anchor.classList.contains(
                    'mtw-preview-link'
                )
            )
        ) {
            return {
                anchor: anchor,
                node: anchor,
                image: null
            };
        }

        return null;
    }

    function shorten(text) {
        text =
            (text || '')
                .replace(/\s+/g, ' ')
                .trim();

        if (!text) {
            return (
                'Open the article to read more.'
            );
        }

        if (
            text.length <=
            CFG.previewChars
        ) {
            return text;
        }

        return (
            text
                .slice(
                    0,
                    CFG.previewChars
                )
                .replace(
                    /\s+\S*$/,
                    ''
                ) ||
            text.slice(
                0,
                CFG.previewChars
            )
        ) + '…';
    }

    function getApi() {
        if (!apiReady) {
            apiReady =
                Promise.resolve(
                    mw.loader.using(
                        'mediawiki.api'
                    )
                ).then(function () {
                    return new mw.Api();
                }).catch(function (e) {
                    apiReady = null;
                    throw e;
                });
        }

        return apiReady;
    }

    function previewIntro(markup) {
        // Template contents stay inert. Only plain text is copied to the hover card.
        var template = document.createElement('template');
        template.innerHTML = markup || '';
        var content = template.content;
        content.querySelectorAll(
            'script,style,table,aside,figure,blockquote,nav,header,footer,form,.infobox,.portable-infobox,' +
            '.ambox,.hatnote,.toc,.thumb,.navbox,.reference,.mw-editsection,.mw-collapsible-toggle,' +
            '.mtw-spoiler-notice,.mtw-character-nav,.mtw-page-quote,.mtw-abilities-nav,[role="navigation"]'
        ).forEach(function (element) { element.remove(); });

        // Some custom article headers use a div for their introductory sentence.
        var passages = content.querySelectorAll('p,[class$="-lead"],[class$="__lead"]');
        for (var i = 0; i < passages.length; i++) {
            var passage = passages[i].querySelector('p') || passages[i];
            var text = passage.textContent.replace(/\s+/g, ' ').trim();
            if (text.length >= 30) { return text.slice(0, CFG.apiChars); }
        }
        return '';
    }

    function previewData(name) {
        if (cache.has(name)) {
            return cache.get(name);
        }

        var p = getApi().then(function (api) {
            return Promise.resolve(api.get({
                action: 'query', formatversion: 2, titles: name, redirects: 1,
                prop: 'pageimages|pageprops', ppprop: 'fandomdescription',
                piprop: 'thumbnail', pithumbsize: CFG.thumbSize
            })).then(function (data) {
                var page = data && data.query && data.query.pages && data.query.pages[0];
                if (!page || page.missing || page.invalid) {
                    throw new Error('Article unavailable');
                }
                var preview = {
                    title: page.title || name,
                    extract: page.pageprops && page.pageprops.fandomdescription || '',
                    thumbnail: page.thumbnail && page.thumbnail.source || ''
                };
                if (preview.extract.trim()) { return preview; }

                // Fandom has no TextExtracts module. Request only the article's lead section.
                return Promise.resolve(api.get({
                    action: 'parse', formatversion: 2, page: preview.title,
                    section: 0, prop: 'text', redirects: 1, disableeditsection: 1, disabletoc: 1
                })).then(function (data) {
                    preview.extract = previewIntro(data && data.parse && data.parse.text);
                    return preview;
                }).catch(function () {
                    if (cache.get(name) === p) { cache.delete(name); }
                    return preview;
                });
            });
        }).catch(function (error) {
            if (cache.get(name) === p) { cache.delete(name); }
            throw error;
        });

        cache.set(name, p);
        if (cache.size > 100) { cache.delete(cache.keys().next().value); }
        return p;
    }

    function createCard() {
        if (card) {
            return;
        }

        card =
            el('div');

        card.id =
            'mtw-hover-preview';

        card.hidden =
            true;

        card.setAttribute(
            'role',
            'region'
        );

        card.setAttribute(
            'aria-labelledby',
            'mtw-hover-preview-title'
        );

        card.style.position =
            'fixed';

        card.style.maxWidth =
            'calc(100vw - 28px)';

        card.style.maxHeight =
            'calc(100vh - 28px)';

        card.style.overflowY =
            'auto';

        media =
            el(
                'div',
                'mtw-hover-preview__media'
            );

        image =
            el(
                'img',
                'mtw-hover-preview__image'
            );

        image.alt =
            '';

        var placeholder =
            el(
                'div',
                'mtw-hover-preview__placeholder',
                'MTW'
            );

        placeholder.setAttribute(
            'aria-hidden',
            'true'
        );

        image.addEventListener(
            'load',
            function () {
                media.classList.add(
                    'mtw-hover-preview__media--has-image'
                );

                if (current) {
                    positionCard();
                }
            }
        );

        image.addEventListener(
            'error',
            function () {
                media.classList.remove(
                    'mtw-hover-preview__media--has-image'
                );
            }
        );

        media.appendChild(
            image
        );

        media.appendChild(
            placeholder
        );

        var body =
            el(
                'div',
                'mtw-hover-preview__body'
            );

        eyebrow =
            el(
                'div',
                'mtw-hover-preview__eyebrow'
            );

        titleNode =
            el(
                'div',
                'mtw-hover-preview__title'
            );

        titleNode.id =
            'mtw-hover-preview-title';

        extractNode =
            el(
                'div',
                'mtw-hover-preview__extract'
            );

        openLink =
            el(
                'a',
                'mtw-hover-preview__open',
                'View article'
            );

        body.appendChild(
            eyebrow
        );

        body.appendChild(
            titleNode
        );

        body.appendChild(
            extractNode
        );

        body.appendChild(
            openLink
        );

        card.appendChild(
            media
        );

        card.appendChild(
            body
        );

        document.body.appendChild(
            card
        );

        card.addEventListener(
            'mouseenter',
            cancelHide
        );

        card.addEventListener(
            'mouseleave',
            scheduleHide
        );

        card.addEventListener(
            'focusin',
            cancelHide
        );

        card.addEventListener(
            'focusout',
            function (e) {
                if (
                    !contains(
                        card,
                        e.relatedTarget
                    )
                ) {
                    scheduleHide();
                }
            }
        );
    }

    function setImage(src) {
        media.classList.remove(
            'mtw-hover-preview__media--has-image'
        );

        image.removeAttribute(
            'src'
        );

        if (!src) {
            return;
        }

        try {
            var u =
                new URL(
                    src,
                    location.href
                );

            if (
                /^https?:$/.test(
                    u.protocol
                )
            ) {
                image.src =
                    u.href;
            }
        } catch (e) {
            /* Keep placeholder. */
        }
    }

    function positionCard() {
        if (
            !current ||
            !card ||
            card.hidden ||
            !current.node.isConnected
        ) {
            return;
        }

        var r =
            current.node
                .getBoundingClientRect();

        var w =
            card.offsetWidth;

        var h =
            card.offsetHeight;

        var g =
            CFG.gap;

        var left;
        var top;
        var side;

        if (
            innerWidth -
            r.right >=
            w + g
        ) {
            left =
                r.right + g;

            top =
                r.top +
                (
                    r.height -
                    h
                ) / 2;

            side =
                'right';
        } else if (
            r.left >=
            w + g
        ) {
            left =
                r.left -
                w -
                g;

            top =
                r.top +
                (
                    r.height -
                    h
                ) / 2;

            side =
                'left';
        } else {
            left =
                r.left +
                (
                    r.width -
                    w
                ) / 2;

            top =
                r.bottom +
                g;

            side =
                'below';

            if (
                top + h >
                innerHeight -
                g
            ) {
                top =
                    r.top -
                    h -
                    g;

                side =
                    'above';
            }
        }

        [
            'right',
            'left',
            'below',
            'above'
        ].forEach(function (s) {
            card.classList.toggle(
                'mtw-hover-preview--' +
                    s,

                s === side
            );
        });

        card.style.left =
            Math.round(
                Math.max(
                    g,
                    Math.min(
                        left,
                        innerWidth -
                        w -
                        g
                    )
                )
            ) + 'px';

        card.style.top =
            Math.round(
                Math.max(
                    g,
                    Math.min(
                        top,
                        innerHeight -
                        h -
                        g
                    )
                )
            ) + 'px';
    }

    function cancelHide() {
        clearTimeout(
            hideTimer
        );

        hideTimer =
            null;
    }

    function updateDetails(node, add) {
        // Other extensions may describe this trigger as well.
        var ids = (node.getAttribute('aria-details') || '').split(/\s+/).filter(function (id) {
            return id && id !== 'mtw-hover-preview';
        });
        if (add) { ids.push('mtw-hover-preview'); }
        if (ids.length) { node.setAttribute('aria-details', ids.join(' ')); }
        else { node.removeAttribute('aria-details'); }
    }

    function focusTrigger(trigger) {
        if (!trigger) { return; }
        restoringFocus = true;
        // An image can open a file link while its caption points to the article.
        if (!safeFocus(trigger.node)) { safeFocus(trigger.anchor); }
        restoringFocus = false;
    }

    function hidePreview() {
        clearTimeout(hoverTimer);
        cancelHide();
        pending = null;
        serial++;
        if (current) { updateDetails(current.node, false); }
        current = null;
        if (card) {
            card.classList.remove('mtw-hover-preview--visible', 'mtw-hover-preview--loading');
            card.hidden = true;
            card.setAttribute('aria-hidden', 'true');
        }
    }

    function scheduleHide() {
        cancelHide();

        hideTimer =
            setTimeout(
                function () {
                    if (
                        card &&
                        (
                            contains(
                                card,
                                document.activeElement
                            ) ||
                            card.matches(':hover') ||
                            (keyboardInput && current && contains(current.node, document.activeElement))
                        )
                    ) {
                        return;
                    }

                    hidePreview();
                },
                CFG.previewHideDelay
            );
    }

    function showPreview(trigger) {
        if (
            !normalPage() ||
            !trigger ||
            !trigger.node ||
            !trigger.node.isConnected
        ) {
            return;
        }

        cancelHide();

        clearTimeout(
            hoverTimer
        );

        pending =
            null;

        if (
            current &&
            current.node ===
                trigger.node &&
            current.anchor ===
                trigger.anchor
        ) {
            return;
        }

        var name =
            articleTitle(
                trigger.anchor
            );

        if (!name) {
            return;
        }

        createCard();

        if (current) {
            updateDetails(current.node, false);
        }

        current =
            trigger;

        var token =
            ++serial;

        updateDetails(trigger.node, true);

        titleNode.textContent =
            name;

        extractNode.textContent =
            'Loading article preview…';

        eyebrow.textContent =
            trigger.image ?
                'MTW Encyclopedia' :
                'Character Preview';

        openLink.href =
            trigger.anchor.href;

        setImage(
            trigger.image &&
            (
                trigger.image.currentSrc ||
                trigger.image.src
            )
        );

        card.hidden =
            false;

        card.setAttribute(
            'aria-hidden',
            'false'
        );

        card.classList.add(
            'mtw-hover-preview--visible',
            'mtw-hover-preview--loading'
        );

        positionCard();

        previewData(
            name
        ).then(function (data) {
            if (
                token !== serial ||
                !current
            ) {
                return;
            }

            titleNode.textContent =
                data.title;

            extractNode.textContent =
                shorten(
                    data.extract
                );

            if (
                !trigger.image &&
                data.thumbnail
            ) {
                setImage(
                    data.thumbnail
                );
            }

            card.classList.remove(
                'mtw-hover-preview--loading'
            );

            positionCard();
        }).catch(function () {
            if (
                token !== serial ||
                !current
            ) {
                return;
            }

            extractNode.textContent =
                'Open this article to view its full information.';

            card.classList.remove(
                'mtw-hover-preview--loading'
            );

            positionCard();
        });
    }

    function bindPreviews(root) {
        if (
            !root ||
            !root.dataset ||
            root.dataset
                .mtwHoverPreviewReady ===
                '4'
        ) {
            return;
        }

        root.dataset
            .mtwHoverPreviewReady =
            '4';

        root.addEventListener(
            'mouseover',
            function (e) {
                if (
                    (hoverQuery && !hoverQuery.matches) ||
                    contains(card, document.activeElement)
                ) {
                    return;
                }

                var t =
                    triggerFor(
                        e.target
                    );

                if (
                    !t ||
                    contains(
                        t.node,
                        e.relatedTarget
                    )
                ) {
                    return;
                }

                // LinkPreview binds mouseenter directly on anchors. Claim only this local card.
                var link = e.target.closest('a[href]');
                if (link && window.pPreview && window.jQuery && normalPage()) {
                    window.jQuery(link).off('mouseenter.pp mouseleave.pp');
                }
                cancelHide();

                clearTimeout(
                    hoverTimer
                );

                pending =
                    t;

                hoverTimer =
                    setTimeout(
                        function () {
                            if (
                                pending ===
                                t
                            ) {
                                showPreview(
                                    t
                                );
                            }
                        },
                        CFG.previewShowDelay
                    );
            },
            true
        );

        root.addEventListener(
            'mouseout',
            function (e) {
                var t =
                    triggerFor(
                        e.target
                    );

                if (
                    !t ||
                    contains(
                        t.node,
                        e.relatedTarget
                    )
                ) {
                    return;
                }

                clearTimeout(
                    hoverTimer
                );

                pending =
                    null;

                if (
                    !contains(
                        card,
                        e.relatedTarget
                    )
                ) {
                    scheduleHide();
                }
            }
        );

        root.addEventListener(
            'focusin',
            function (e) {
                var t =
                    triggerFor(
                        e.target
                    );

                if (
                    t &&
                    keyboardInput &&
                    !restoringFocus
                ) {
                    showPreview(
                        t
                    );
                }
            }
        );

        root.addEventListener(
            'focusout',
            function (e) {
                if (
                    !contains(
                        card,
                        e.relatedTarget
                    )
                ) {
                    scheduleHide();
                }
            }
        );
    }

    function refresh(content) {
        if (!normalPage()) { hidePreview(); scheduleUpdate(); return; }
        if (!bar) { initControls(); initKeyboard(); }
        var next =
            document.querySelector(
                '.page-content .mw-parser-output'
            ) ||
            document.querySelector(
                '.mw-parser-output'
            );

        if (
            article !==
            next
        ) {
            hidePreview();

            if (articleObserver) {
                articleObserver.disconnect();
            }

            article =
                next;

            if (
                article &&
                window.ResizeObserver
            ) {
                articleObserver =
                    new ResizeObserver(
                        scheduleUpdate
                    );

                articleObserver.observe(
                    article
                );
            }
        }

        var root = content && (content.jquery ? content[0] : content);
        if (article) {
            // Hooks may announce a small inserted fragment or an unrelated popup.
            if (!root || contains(root, article)) { initSectionLinks(article); }
            else if (contains(article, root)) { initSectionLinks(root); }
            if (!article.closest('.category-page')) { bindPreviews(article); }
        }

        document.querySelectorAll('.category-page').forEach(function (category) {
            if (category === article || !contains(article, category)) { bindPreviews(category); }
        });

        scheduleUpdate();
    }

    function initKeyboard() {
        document.addEventListener(
            'keydown',
            function (e) {
                keyboardInput =
                    true;

                if (e.key === 'Escape' && pending && !current) {
                    hidePreview();
                    return;
                }
                if (!current || e.defaultPrevented) { return; }

                var trigger = current;
                var inPreview = contains(card, document.activeElement);
                var onTrigger = contains(trigger.node, document.activeElement);
                if (e.key === 'Escape') {
                    // A pointer preview must not steal focus from search or other controls.
                    if (inPreview || onTrigger) { e.preventDefault(); }
                    if (inPreview) { focusTrigger(trigger); }
                    hidePreview();
                } else if (e.key === 'Tab' && !e.shiftKey && onTrigger) {
                    if (safeFocus(openLink)) { e.preventDefault(); }
                } else if (e.key === 'Tab' && document.activeElement === openLink) {
                    focusTrigger(trigger);
                    if (e.shiftKey) { e.preventDefault(); }
                    else { hidePreview(); } // The native Tab action continues from the trigger.
                }
            }
        );

        document.addEventListener(
            'pointerdown',
            function (e) {
                keyboardInput =
                    false;

                if (
                    current &&
                    !contains(
                        card,
                        e.target
                    ) &&
                    !contains(
                        current.node,
                        e.target
                    )
                ) {
                    hidePreview();
                }
            }
        );

        document.addEventListener(
            'visibilitychange',
            function () {
                if (
                    document.hidden
                ) {
                    hidePreview();
                }
            }
        );
    }

    function start() {
        try {
            refresh();
        } catch (e) {
            console.error(
                '[MTW Common.js]',
                e
            );
        }

        if (mw.hook) {
            mw.hook(
                'wikipage.content'
            ).add(
                function (content) {
                    try {
                        refresh(
                            content
                        );
                    } catch (e) {
                        console.error(
                            '[MTW Common.js refresh]',
                            e
                        );
                    }
                }
            );
        }
    }

    if (
        document.readyState ===
        'loading'
    ) {
        document.addEventListener(
            'DOMContentLoaded',
            start,
            {
                once: true
            }
        );
    } else {
        start();
    }
}());

/* Elderblood affiliation badge — append to MediaWiki:Common.js */
(function (mw) {
    'use strict';
    if (!mw || window.mtwElderbloodBadgeLoaded) return;
    window.mtwElderbloodBadgeLoaded = true;

    var eligible = [
        'harem', 'daughters', 'harem and daughters',
        'dragon nest', 'dragons nest', "dragon's nest",
        'clan alucard', 'alucard clan',
        'clan elderblood', 'elderblood clan'
    ];
    function normalise(value) {
        return String(value).replace(/^Category:/i, '')
            .replace(/_/g, ' ').replace(/[’‘]/g, "'")
            .replace(/\s+/g, ' ').trim().toLowerCase();
    }
    var mounted = null;
    function removeBadge() {
        if (mounted) {
            mounted.dispose();
            mounted = null;
        }
    }
    function install() {
        if (Number(mw.config.get('wgNamespaceNumber')) !== 0 ||
            mw.config.get('wgAction') !== 'view') {
            removeBadge();
            return;
        }
        var configured = mw.config.get('wgCategories');
        var categories = Array.isArray(configured) ? configured.map(normalise) : [];
        if (!categories.some(function (name) {
            return eligible.indexOf(name) !== -1;
        })) { removeBadge(); return; }

        /* Prevent faction/location articles from receiving a character badge. */
        var isCharacter = categories.some(function (name) {
            return ['characters', 'character', 'male characters',
                'female characters', 'main character'].indexOf(name) !== -1;
        }) || document.querySelector(
            '.portable-infobox.pi-theme-mtw-character, ' +
            '.portable-infobox.pi-type-character, ' +
            '.portable-infobox.pi-type-Character'
        );
        if (!isCharacter) { removeBadge(); return; }

        var heading = document.querySelector('.page-header__title') ||
            document.getElementById('firstHeading');
        var header = heading && (heading.closest('.page-header') || heading.parentNode);
        if (mounted && header === mounted.header && header.contains(mounted.button)) return;
        removeBadge();
        if (!header) return;
        var staleBadge = header.querySelector('#mtw-elderblood-badge');
        if (staleBadge) {
            var staleRow = staleBadge.closest('.mtw-elderblood-indicator-row');
            (staleRow || staleBadge).remove();
        }

        var button = document.createElement('button');
        button.id = 'mtw-elderblood-badge';
        button.className = 'mtw-elderblood-badge';
        button.type = 'button';
        button.setAttribute('aria-label', 'Elderblood affiliation');
        button.setAttribute('aria-describedby', 'mtw-elderblood-tooltip');
        button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" ' +
            'viewBox="0 0 96 96" aria-hidden="true" focusable="false">' +
            '<defs>' +
            '<linearGradient id="mtw-seal-metal" x2="0" y2="1">' +
            '<stop stop-color="#ffe0a3"/><stop offset=".5" stop-color="#b38349"/>' +
            '<stop offset="1" stop-color="#edc88d"/></linearGradient>' +
            '<linearGradient id="mtw-seal-membrane" x2="0" y2="1">' +
            '<stop stop-color="#9b304b"/><stop offset="1" stop-color="#250e21"/>' +
            '</linearGradient>' +
            '<radialGradient id="mtw-seal-ruby" cx=".35" cy=".3">' +
            '<stop stop-color="#fff0e3"/><stop offset=".22" stop-color="#ff8ca7"/>' +
            '<stop offset=".6" stop-color="#dc254c"/><stop offset="1" stop-color="#710f31"/>' +
            '</radialGradient></defs>' +
            '<g class="mtw-seal-halo">' +
            '<path d="M20 27A35 35 0 0 1 39 14M57 14A35 35 0 0 1 76 27M82 42A35 35 0 0 1 62 79M34 79A35 35 0 0 1 14 42"/>' +
            '<path d="M48 4 51 9 48 14 45 9ZM48 82 51 87 48 92 45 87Z"/>' +
            '</g>' +
            '<g class="mtw-seal-wings">' +
            '<path d="M39 40C27 24 12 29 3 15L8 38 18 35 12 54 26 45 23 64 39 53Z"/>' +
            '<path d="M57 40C69 24 84 29 93 15L88 38 78 35 84 54 70 45 73 64 57 53Z"/>' +
            '</g>' +
            '<g class="mtw-seal-veins">' +
            '<path d="M9 24 39 45 18 38M39 45 26 52M87 24 57 45 78 38M57 45 70 52"/>' +
            '</g>' +
            '<path class="mtw-seal-horns" d="M37 33C27 27 26 15 29 7L39 23 44 27H52L57 23 67 7C70 15 69 27 59 33L56 39H40Z"/>' +
            '<path class="mtw-seal-head" d="M48 22 62 34 59 50 53 57 48 63 43 57 37 50 34 34Z"/>' +
            '<path class="mtw-seal-brow" d="M36 35 46 39 48 29 50 39 60 35M40 49 48 53 56 49"/>' +
            '<path class="mtw-seal-eyes" d="M39 40 46 43 43 46 39 44ZM57 40 50 43 53 46 57 44Z"/>' +
            '<path class="mtw-seal-cradle" d="M34 58 38 72 48 83 58 72 62 58 55 64 48 74 41 64Z"/>' +
            '<path class="mtw-seal-heart" d="M48 55C45 61 41 64 41 68a7 7 0 0 0 14 0c0-4-4-7-7-13Z"/>' +
            '</svg>';

        var tip = document.createElement('span');
        tip.id = 'mtw-elderblood-tooltip';
        tip.className = 'mtw-elderblood-tooltip';
        tip.setAttribute('role', 'tooltip');
        tip.hidden = true;
        var label = document.createElement('strong');
        label.textContent = 'ELDERBLOOD SEAL';
        var detail = document.createElement('span');
        detail.textContent = 'This character is affiliated with the Elderblood family or Dragons Nest.';
        tip.appendChild(label);
        tip.appendChild(detail);
        document.body.appendChild(tip);
        var row = document.createElement('div');
        row.className = 'mtw-elderblood-indicator-row';
        row.appendChild(button);
        header.insertBefore(row, header.firstChild);

        var timer;
        function show() {
            clearTimeout(timer);
            tip.hidden = false;
            var rect = button.getBoundingClientRect();
            var width = tip.offsetWidth;
            var height = tip.offsetHeight;
            tip.style.left = Math.max(12, Math.min(
                rect.left + rect.width / 2 - width / 2,
                window.innerWidth - width - 12
            )) + 'px';
            tip.style.top = Math.max(12,
                rect.bottom + height + 12 < window.innerHeight ?
                    rect.bottom + 8 : rect.top - height - 8
            ) + 'px';
        }
        function hide() { clearTimeout(timer); tip.hidden = true; }
        function later() { clearTimeout(timer); timer = setTimeout(hide, 150); }
        button.addEventListener('mouseenter', show);
        button.addEventListener('mouseleave', later);
        button.addEventListener('focus', show);
        button.addEventListener('blur', later);
        button.addEventListener('click', show);
        tip.addEventListener('mouseenter', function () { clearTimeout(timer); });
        tip.addEventListener('mouseleave', later);
        function onKey(event) {
            if (!tip.hidden && event.key === 'Escape') hide();
        }
        function onClick(event) {
            if (!tip.hidden && !button.contains(event.target) && !tip.contains(event.target)) hide();
        }
        document.addEventListener('keydown', onKey);
        document.addEventListener('click', onClick);
        window.addEventListener('resize', hide);
        window.addEventListener('scroll', hide, true);
        mounted = {
            header: header,
            button: button,
            dispose: function () {
                hide();
                document.removeEventListener('keydown', onKey);
                document.removeEventListener('click', onClick);
                window.removeEventListener('resize', hide);
                window.removeEventListener('scroll', hide, true);
                row.remove();
                tip.remove();
            }
        };
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', install, { once: true });
    } else {
        install();
    }
    if (mw.hook) mw.hook('wikipage.content').add(install);
}(window.mediaWiki || window.mw));

/* ============================================================================
 * MTW — FAMILY STATUS HEADER SEALS
 * HAREM + DAUGHTERS — STRICT CATEGORY MEMBERSHIP
 * ----------------------------------------------------------------------------
 * Placement rules:
 *   • Applies to Category:Harem      → Harem seal occupies the first left slot.
 *   • Applies to Category:Daughters  → Daughter seal occupies the first left slot.
 *   • Both categories              → Harem first, Daughter immediately beside it.
 *
 * Important:
 *   • Membership is read ONLY from the current page's wgCategories.
 *   • Category pages themselves never receive these seals.
 *   • The Elderblood seal remains a completely independent module.
 *   • Both seals mirror the Elderblood crest's rendered size and vertical row
 *     whenever that crest exists; otherwise safe fallback dimensions are used.
 *   • Self-contained: injects its own CSS and needs no Common.css additions.
 * ============================================================================ */

(function (mw) {
    'use strict';

    if (!mw || window.__mtwFamilyStatusSealsLoaded) {
        return;
    }

    window.__mtwFamilyStatusSealsLoaded = true;

    var HAREM_KEY = 'harem';
    var DAUGHTERS_KEY = 'daughters';

    var HAREM_ID = 'mtw-harem-header-seal';
    var DAUGHTER_ID = 'mtw-daughter-header-seal';
    var STYLE_ID = 'mtw-family-header-seal-styles';

    var FALLBACK_SIZE = 72;
    var FALLBACK_TOP = 24;
    var FALLBACK_INSET = 28;
    var DESKTOP_GAP = 10;
    var MOBILE_GAP = 7;

    var alignmentFrame = null;
    var alignmentObserver = null;
    var alignmentResizeObserver = null;
    var observedHeader = null;
    var observedReference = null;
    var boundSeals = new WeakSet();

    function normalize(value) {
        return String(value || '')
            .replace(/^Category:/i, '')
            .replace(/_/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    function isViewAction() {
        return (mw.config.get('wgAction') || 'view') === 'view';
    }

    function isArticlePage() {
        return Number(mw.config.get('wgNamespaceNumber')) === 0;
    }

    function currentCategories() {
        var categories = mw.config.get('wgCategories') || [];

        if (!Array.isArray(categories)) {
            return [];
        }

        return categories.map(normalize);
    }

    function getMembership() {
        var categories = currentCategories();

        return {
            harem: categories.indexOf(HAREM_KEY) !== -1,
            daughters: categories.indexOf(DAUGHTERS_KEY) !== -1
        };
    }

    function findHeader() {
        return (
            document.querySelector('.page-header') ||
            document.querySelector('.page-header__main') ||
            document.querySelector('#content') ||
            document.querySelector('.page__main')
        );
    }

    function findElderbloodSeal() {
        return document.getElementById('mtw-elderblood-badge');
    }

    function getReferenceRect() {
        var elderblood = findElderbloodSeal();
        var svg;
        var rect;

        if (!elderblood || !elderblood.isConnected) {
            return null;
        }

        svg = elderblood.querySelector('svg');
        rect = (svg || elderblood).getBoundingClientRect();

        if (!rect || rect.width < 10 || rect.height < 10) {
            return null;
        }

        return rect;
    }

    function installStyles() {
        if (document.getElementById(STYLE_ID)) {
            return;
        }

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.textContent = [
            '.mtw-family-seal-host{position:relative!important;}',

            '.mtw-family-header-seal{',
            'position:absolute;',
            'left:28px;',
            'top:24px;',
            'z-index:25;',
            'width:72px;',
            'height:72px;',
            'box-sizing:border-box;',
            'display:block;',
            'margin:0!important;',
            'padding:0!important;',
            'border:0!important;',
            'background:none!important;',
            'text-decoration:none!important;',
            'color:inherit!important;',
            'line-height:0;',
            'outline-offset:3px;',
            'transform-origin:50% 50%;',
            'filter:drop-shadow(0 5px 12px rgba(0,0,0,.5));',
            'transition:transform .18s ease,filter .18s ease;',
            '}',

            '.mtw-family-header-seal:hover,.mtw-family-header-seal:focus-visible{',
            'transform:scale(1.055);',
            'filter:drop-shadow(0 7px 16px rgba(0,0,0,.56)) drop-shadow(0 0 9px rgba(235,111,153,.24));',
            '}',

            '.mtw-family-header-seal:focus-visible{outline:2px solid currentColor;}',

            '.mtw-family-header-seal .mtw-family-seal__svg{',
            'position:absolute;',
            'inset:0;',
            'display:block;',
            'width:100%;',
            'height:100%;',
            'overflow:visible;',
            '}',

            '.mtw-family-header-seal .mtw-family-seal__tooltip{',
            'position:absolute;',
            'left:0;',
            'top:calc(100% + 9px);',
            'width:max-content;',
            'max-width:240px;',
            'padding:8px 11px 9px;',
            'box-sizing:border-box;',
            'pointer-events:none;',
            'opacity:0;',
            'visibility:hidden;',
            'transform:translateY(-4px);',
            'border:1px solid rgba(224,119,153,.56);',
            'border-radius:7px;',
            'background:rgba(18,12,16,.97);',
            'box-shadow:0 8px 24px rgba(0,0,0,.48);',
            'white-space:normal;',
            'line-height:1.35;',
            'transition:opacity .15s ease,transform .15s ease,visibility .15s ease;',
            '}',

            '.mtw-family-header-seal:not(.mtw-family-seal--dismissed):hover .mtw-family-seal__tooltip,',
            '.mtw-family-header-seal:not(.mtw-family-seal--dismissed):focus-visible .mtw-family-seal__tooltip{',
            'pointer-events:auto;',
            'opacity:1;',
            'visibility:visible;',
            'transform:translateY(0);',
            '}',

            '.mtw-family-seal__tooltip::before{content:"";position:absolute;left:0;right:0;top:-10px;height:10px;}',

            '.mtw-family-header-seal .mtw-family-seal__tooltip strong{',
            'display:block;',
            'margin:0 0 3px;',
            'font-size:10px;',
            'line-height:1.2;',
            'letter-spacing:.16em;',
            '}',

            '.mtw-family-header-seal .mtw-family-seal__tooltip span{',
            'display:block;',
            'font-size:11px;',
            'line-height:1.35;',
            'color:#d9c8cf;',
            '}',

            '#mtw-harem-header-seal .mtw-family-seal__tooltip strong{color:#f2b2c7;}',
            '#mtw-daughter-header-seal .mtw-family-seal__tooltip{border-color:rgba(188,147,242,.58);}',
            '#mtw-daughter-header-seal .mtw-family-seal__tooltip strong{color:#d9bfff;}',

            '@media(max-width:768px){',
            '.mtw-family-header-seal{width:48px;height:48px;}',
            '.mtw-family-header-seal .mtw-family-seal__tooltip{display:none;}',
            '}',

            '@media(prefers-reduced-motion:reduce){',
            '.mtw-family-header-seal,.mtw-family-header-seal *{transition:none!important;}',
            '}'
        ].join('');

        (document.head || document.documentElement).appendChild(style);
    }

    function categoryUrl(name) {
        if (mw.util && typeof mw.util.getUrl === 'function') {
            return mw.util.getUrl('Category:' + name);
        }

        return '/wiki/Category:' + encodeURIComponent(name).replace(/%20/g, '_');
    }

    function haremMarkup() {
        return '' +
            '<svg class="mtw-family-seal__svg" viewBox="0 0 96 96" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
                '<defs>' +
                    '<linearGradient id="mtw-family-harem-gold" x2="0" y2="1">' +
                        '<stop stop-color="#ffe0a3"/><stop offset=".5" stop-color="#b38349"/><stop offset="1" stop-color="#edc88d"/>' +
                    '</linearGradient>' +
                    '<linearGradient id="mtw-family-harem-membrane" x2="0" y2="1">' +
                        '<stop stop-color="#a6385d"/><stop offset="1" stop-color="#2a0d20"/>' +
                    '</linearGradient>' +
                    '<radialGradient id="mtw-family-harem-heart" cx=".35" cy=".3">' +
                        '<stop stop-color="#fff0f5"/><stop offset=".22" stop-color="#ff9dbb"/>' +
                        '<stop offset=".6" stop-color="#df3e70"/><stop offset="1" stop-color="#761432"/>' +
                    '</radialGradient>' +
                '</defs>' +
                '<g fill="none" stroke="url(#mtw-family-harem-gold)" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" opacity=".97">' +
                    '<path d="M20 27A35 35 0 0 1 39 14M57 14A35 35 0 0 1 76 27M82 42A35 35 0 0 1 62 79M34 79A35 35 0 0 1 14 42"/>' +
                    '<path d="M48 4 51 9 48 14 45 9ZM48 82 51 87 48 92 45 87Z"/>' +
                '</g>' +
                '<g fill="url(#mtw-family-harem-membrane)" stroke="url(#mtw-family-harem-gold)" stroke-width="2.15" stroke-linejoin="round">' +
                    '<path d="M39 40C27 24 12 29 3 15L8 38 18 35 12 54 26 45 23 64 39 53Z"/>' +
                    '<path d="M57 40C69 24 84 29 93 15L88 38 78 35 84 54 70 45 73 64 57 53Z"/>' +
                '</g>' +
                '<path d="M37 33C27 27 26 15 29 7L39 23 44 27H52L57 23 67 7C70 15 69 27 59 33L56 39H40Z" fill="#2a0d20" stroke="url(#mtw-family-harem-gold)" stroke-width="2.1"/>' +
                '<path d="M48 22 62 34 59 51 53 59 48 66 43 59 37 51 34 34Z" fill="url(#mtw-family-harem-membrane)" stroke="url(#mtw-family-harem-gold)" stroke-width="2.35"/>' +
                '<path d="M48 57C45 51 37 48 37 41c0-5 4-9 9-9 1 0 2 .2 2 .6.7-.4 1.4-.6 2-.6 5 0 9 4 9 9 0 7-8 10-11 16Z" fill="url(#mtw-family-harem-heart)" stroke="#f7cada" stroke-width="1.25"/>' +
                '<path d="M34 58 38 72 48 83 58 72 62 58 55 64 48 74 41 64Z" fill="none" stroke="url(#mtw-family-harem-gold)" stroke-width="2.15" stroke-linejoin="round"/>' +
            '</svg>' +
            '<span class="mtw-family-seal__tooltip" role="tooltip">' +
                '<strong>IMPERIAL HAREM</strong>' +
                '<span>This character belongs to the Harem category. Click to view the full category.</span>' +
            '</span>';
    }

    function daughterMarkup() {
        return '' +
            '<svg class="mtw-family-seal__svg" viewBox="0 0 96 96" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
                '<defs>' +
                    '<linearGradient id="mtw-family-daughter-gold" x2="0" y2="1">' +
                        '<stop stop-color="#ffe5ad"/><stop offset=".48" stop-color="#b98a52"/><stop offset="1" stop-color="#f0cf94"/>' +
                    '</linearGradient>' +
                    '<linearGradient id="mtw-family-daughter-violet" x2="0" y2="1">' +
                        '<stop stop-color="#8f5cc3"/><stop offset=".55" stop-color="#4a235f"/><stop offset="1" stop-color="#1b0d2a"/>' +
                    '</linearGradient>' +
                    '<radialGradient id="mtw-family-daughter-gem" cx=".35" cy=".28">' +
                        '<stop stop-color="#fff4ff"/><stop offset=".22" stop-color="#d8b5ff"/>' +
                        '<stop offset=".62" stop-color="#9460d0"/><stop offset="1" stop-color="#49206d"/>' +
                    '</radialGradient>' +
                '</defs>' +
                '<g fill="none" stroke="url(#mtw-family-daughter-gold)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity=".98">' +
                    '<path d="M18 31 28 18 39 25 48 8 57 25 68 18 78 31"/>' +
                    '<path d="M15 39C12 54 18 72 34 82M81 39C84 54 78 72 62 82"/>' +
                    '<path d="M48 3 51 8 48 13 45 8ZM48 83 51 88 48 93 45 88Z"/>' +
                '</g>' +
                '<path d="M22 31 33 27 40 34 48 20 56 34 63 27 74 31 68 48 48 62 28 48Z" fill="url(#mtw-family-daughter-violet)" stroke="url(#mtw-family-daughter-gold)" stroke-width="2.25" stroke-linejoin="round"/>' +
                '<path d="M48 29 54 40 66 42 57 51 59 63 48 57 37 63 39 51 30 42 42 40Z" fill="url(#mtw-family-daughter-gem)" stroke="#ead7ff" stroke-width="1.35" stroke-linejoin="round"/>' +
                '<path d="M31 58 37 74 48 85 59 74 65 58 57 65 48 75 39 65Z" fill="url(#mtw-family-daughter-violet)" stroke="url(#mtw-family-daughter-gold)" stroke-width="2.15" stroke-linejoin="round"/>' +
                '<circle cx="48" cy="45" r="4.4" fill="#fff7ff" opacity=".88"/>' +
            '</svg>' +
            '<span class="mtw-family-seal__tooltip" role="tooltip">' +
                '<strong>IMPERIAL DAUGHTER</strong>' +
                '<span>This character belongs to the Daughters category. Click to view the full category.</span>' +
            '</span>';
    }

    function makeSeal(id, categoryName, title, label, markup) {
        var seal = document.getElementById(id);

        if (seal && boundSeals.has(seal)) return seal;
        if (!seal) seal = document.createElement('a');
        boundSeals.add(seal);
        seal.id = id;
        seal.className = 'mtw-family-header-seal';
        seal.href = categoryUrl(categoryName);
        seal.title = title;
        seal.setAttribute('aria-label', label);
        seal.innerHTML = markup;
        var tip = seal.querySelector('.mtw-family-seal__tooltip');
        tip.id = id + '-tooltip';
        seal.setAttribute('aria-describedby', tip.id);
        function allowTooltip() { seal.classList.remove('mtw-family-seal--dismissed'); }
        seal.addEventListener('mouseenter', allowTooltip);
        seal.addEventListener('focus', allowTooltip);

        return seal;
    }

    function removeSeal(id) {
        var seal = document.getElementById(id);

        if (seal && seal.parentNode) {
            seal.parentNode.removeChild(seal);
        }
    }

    function ensureCorrectSeals(membership) {
        var header = findHeader();
        var harem;
        var daughter;

        if (!header) {
            return false;
        }

        installStyles();
        if (membership.harem) {
            harem = makeSeal(
                HAREM_ID,
                'Harem',
                'Imperial Harem — View Category:Harem',
                'Imperial Harem. View Category:Harem.',
                haremMarkup()
            );

            if (harem.parentNode !== header) {
                header.appendChild(harem);
            }
        } else {
            removeSeal(HAREM_ID);
        }

        if (membership.daughters) {
            daughter = makeSeal(
                DAUGHTER_ID,
                'Daughters',
                'Imperial Daughter — View Category:Daughters',
                'Imperial Daughter. View Category:Daughters.',
                daughterMarkup()
            );

            if (daughter.parentNode !== header) {
                header.appendChild(daughter);
            }
        } else {
            removeSeal(DAUGHTER_ID);
        }

        return true;
    }

    function alignmentMetrics() {
        var header = findHeader();
        var referenceRect = getReferenceRect();
        var headerRect;
        var compact = window.matchMedia && window.matchMedia('(max-width:768px)').matches;
        var size = compact ? 48 : FALLBACK_SIZE;
        var top = compact ? 18 : FALLBACK_TOP;
        var inset = compact ? 16 : FALLBACK_INSET;

        if (!header) {
            return null;
        }

        headerRect = header.getBoundingClientRect();

        if (referenceRect && headerRect.width && headerRect.height) {
            size = Math.round(Math.max(referenceRect.width, referenceRect.height));
            top = Math.round(referenceRect.top - headerRect.top);
            inset = Math.round(headerRect.right - referenceRect.right);
        }

        return {
            size: Math.max(36, size),
            top: Math.max(0, top),
            inset: Math.max(compact ? 16 : 18, inset),
            gap: compact ? MOBILE_GAP : DESKTOP_GAP
        };
    }

    function alignSeals() {
        var membership = getMembership();
        var metrics = alignmentMetrics();
        var harem = document.getElementById(HAREM_ID);
        var daughter = document.getElementById(DAUGHTER_ID);
        var first;
        var second;

        if (!metrics) {
            return false;
        }

        /*
         * Priority/order rule requested for MTW:
         *   Daughters only → Daughter owns the first position.
         *   Harem only     → Harem owns the first position.
         *   Both           → Harem first, Daughter second.
         */
        if (membership.harem && membership.daughters) {
            first = harem;
            second = daughter;
        } else if (membership.daughters) {
            first = daughter;
            second = null;
        } else if (membership.harem) {
            first = harem;
            second = null;
        } else {
            return false;
        }

        [harem, daughter].forEach(function (seal) {
            if (!seal) {
                return;
            }

            if (seal.style.width !== metrics.size + 'px') { seal.style.width = metrics.size + 'px'; }
            if (seal.style.height !== metrics.size + 'px') { seal.style.height = metrics.size + 'px'; }
            if (seal.style.top !== metrics.top + 'px') { seal.style.top = metrics.top + 'px'; }
        });

        if (first) {
            first.style.left = metrics.inset + 'px';
        }

        if (second) {
            second.style.left = (
                metrics.inset + metrics.size + metrics.gap
            ) + 'px';
        }

        return true;
    }

    function scheduleAlignment() {
        if (!observedHeader || alignmentFrame !== null) { return; }
        alignmentFrame = window.requestAnimationFrame(function () {
            alignmentFrame = null;
            alignSeals();
        });
    }

    function stopObserving() {
        if (alignmentObserver) alignmentObserver.disconnect();
        if (alignmentResizeObserver) alignmentResizeObserver.disconnect();
        alignmentObserver = null;
        alignmentResizeObserver = null;
        if (alignmentFrame !== null) window.cancelAnimationFrame(alignmentFrame);
        if (observedHeader) observedHeader.classList.remove('mtw-family-seal-host');
        alignmentFrame = null;
        observedReference = null;
        observedHeader = null;
    }

    function observeAlignment() {
        var header = findHeader();
        var elderblood = findElderbloodSeal();
        if (!header) return;
        if (observedHeader !== header) {
            stopObserving();
            observedHeader = header;
            header.classList.add('mtw-family-seal-host');
            if (window.ResizeObserver) {
                alignmentResizeObserver = new window.ResizeObserver(scheduleAlignment);
                alignmentResizeObserver.observe(header);
            }
            if (window.MutationObserver && header.matches('.page-header, .page-header__main')) {
                alignmentObserver = new window.MutationObserver(function (records) {
                    if (records.some(function (record) {
                        return !record.target.closest('.mtw-family-header-seal');
                    })) {
                        observeAlignment();
                        scheduleAlignment();
                    }
                });
                alignmentObserver.observe(header, {
                    childList: true, subtree: true, attributes: true,
                    attributeFilter: ['class', 'style']
                });
            }
        }
        if (alignmentResizeObserver && observedReference !== elderblood) {
            if (observedReference) alignmentResizeObserver.unobserve(observedReference);
            if (elderblood) alignmentResizeObserver.observe(elderblood);
            observedReference = elderblood;
        }
    }

    function installIfEligible() {
        var membership = getMembership();
        if (!isViewAction() || !isArticlePage() || (!membership.harem && !membership.daughters)) {
            stopObserving();
            removeSeal(HAREM_ID);
            removeSeal(DAUGHTER_ID);
            return;
        }
        if (ensureCorrectSeals(membership)) {
            observeAlignment();
            scheduleAlignment();
        } else {
            stopObserving();
        }
    }

    function start() {
        installIfEligible();
        if (document.readyState !== 'complete') {
            window.addEventListener('load', installIfEligible, { once: true });
        }
        window.addEventListener('resize', scheduleAlignment, { passive: true });
        document.addEventListener('keydown', function (event) {
            if (observedHeader && event.key === 'Escape') {
                observedHeader.querySelectorAll('.mtw-family-header-seal').forEach(function (seal) {
                    seal.classList.add('mtw-family-seal--dismissed');
                });
            }
        });
        if (mw.hook) mw.hook('wikipage.content').add(installIfEligible);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }

}(window.mediaWiki || window.mw));

/* =========================================================
 * MTW LINEAGE VIEWER
 * Auto-fit + manual zoom
 * ========================================================= */

(function () {
    'use strict';

    if (window.__mtwLineageViewerLoaded) {
        return;
    }
    window.__mtwLineageViewerLoaded = true;

    var MIN_SCALE = 0.05;
    var MAX_SCALE = 1.50;
    var ZOOM_STEP = 0.05;
    var FIT_MARGIN = 12;

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    // Keep state on the live elements. An HTML clone can inherit a ready attribute
    // without inheriting any of the original page's event handlers.
    var viewers = new Map();

    function makeButton(text, label) {
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.title = label;
        button.setAttribute('aria-label', label);
        return button;
    }

    function initLineage(root) {
        var fitEnabled = root.classList.contains('mtw-lineage--fit') &&
            root.getAttribute('data-lineage-fit') !== 'no';
        var viewport = root.querySelector('.mtw-lineage__viewport');
        var stage = root.querySelector('.mtw-lineage__stage');
        var canvas = root.querySelector('.mtw-lineage__canvas');
        var table = root.querySelector('.mtw-lineage__table');
        var previous = viewers.get(root);
        if (previous) {
            if (fitEnabled && previous.viewport === viewport && previous.stage === stage &&
                previous.canvas === canvas && previous.table === table && root.contains(previous.controls)) return;
            previous.dispose();
        }
        if (!viewport || !stage || !canvas || !table) return;
        var oldControls = viewport.previousElementSibling;
        if (oldControls && oldControls.getAttribute('data-mtw-lineage-controls') === '1') oldControls.remove();
        root.dataset.mtwLineageReady = '1';
        root.classList.add('mtw-lineage--ready');
        if (!fitEnabled) {
            root.classList.remove('mtw-lineage--fit-active');
            stage.style.width = '';
            stage.style.height = '';
            canvas.style.transform = '';
            return;
        }

        var scale = 1;
        var manual = false;
        var naturalWidth = 0;
        var naturalHeight = 0;
        var layoutFrame = null;
        var scrollFrame = null;
        var observer;
        // Contain the unscaled layout box so that only the displayed tree can scroll.
        if (!document.getElementById('mtw-lineage-fit-geometry')) {
            var style = document.createElement('style');
            style.id = 'mtw-lineage-fit-geometry';
            style.textContent = '.mtw-lineage--fit-active .mtw-lineage__stage{overflow:hidden}' +
                '.mtw-lineage--fit-active .mtw-lineage__canvas{transform-origin:0 0}';
            (document.head || document.documentElement).appendChild(style);
        }
        root.classList.add('mtw-lineage--fit-active');

        var controls = document.createElement('div');
        controls.className = 'mtw-lineage-controls';
        controls.setAttribute('data-mtw-lineage-controls', '1');
        controls.setAttribute('role', 'group');
        controls.setAttribute('aria-label', 'Family tree zoom');
        var label = document.createElement('span');
        label.className = 'mtw-lineage-controls__label';
        label.textContent = 'Family tree';
        var zoomOut = makeButton('−', 'Zoom family tree out');
        var fitButton = makeButton('Fit', 'Fit the entire family tree to the available width');
        var actualButton = makeButton('100%', 'Show the family tree at its original size');
        var zoomIn = makeButton('+', 'Zoom family tree in');
        var zoomValue = document.createElement('span');
        zoomValue.className = 'mtw-lineage-zoom-value';
        zoomValue.setAttribute('aria-live', 'polite');
        zoomValue.setAttribute('aria-atomic', 'true');
        zoomValue.textContent = '100%';
        var hint = document.createElement('div');
        hint.className = 'mtw-lineage-controls__hint';
        hint.textContent = 'Fit shows the complete tree. Zoom in to inspect portraits and branches.';
        [label, zoomOut, fitButton, actualButton, zoomIn, zoomValue, hint].forEach(function (item) {
            controls.appendChild(item);
        });
        viewport.parentNode.insertBefore(controls, viewport);
        var addedViewportTab = !viewport.hasAttribute('tabindex');
        var addedViewportRole = !viewport.hasAttribute('role');
        var addedViewportName = !viewport.hasAttribute('aria-label') && !viewport.hasAttribute('aria-labelledby');
        if (addedViewportTab) viewport.tabIndex = 0;
        if (addedViewportRole) viewport.setAttribute('role', 'region');
        if (addedViewportName) viewport.setAttribute('aria-label', 'Family tree');

        function measure() {
            naturalWidth = Math.max(table.scrollWidth, table.offsetWidth, canvas.scrollWidth, canvas.offsetWidth);
            naturalHeight = Math.max(table.scrollHeight, table.offsetHeight, canvas.scrollHeight, canvas.offsetHeight);
            return naturalWidth > 0 && naturalHeight > 0 && viewport.clientWidth > 0;
        }

        function positionAfterZoom(fraction) {
            if (scrollFrame !== null) window.cancelAnimationFrame(scrollFrame);
            scrollFrame = window.requestAnimationFrame(function () {
                scrollFrame = null;
                viewport.scrollLeft = Math.max(0, stage.offsetWidth * fraction - viewport.clientWidth / 2);
            });
        }

        function apply(newScale) {
            scale = newScale;
            stage.style.width = naturalWidth * scale + 'px';
            stage.style.height = naturalHeight * scale + 'px';
            canvas.style.transform = 'scale(' + scale + ')';
            var percent = Math.round(scale * 100);
            var display = percent === 0 ? '<1%' : percent + '%';
            if (zoomValue.textContent !== display) zoomValue.textContent = display;
            zoomOut.disabled = scale <= MIN_SCALE + 0.001;
            zoomIn.disabled = scale >= MAX_SCALE - 0.001;
        }

        function layout() {
            if (!measure()) return;
            if (manual) {
                apply(scale);
            } else {
                // Fit may legitimately need less than the minimum manual zoom.
                apply(Math.min(1, Math.max(1, viewport.clientWidth - FIT_MARGIN) / naturalWidth));
                positionAfterZoom(0.5);
            }
        }

        function scheduleLayout() {
            if (layoutFrame !== null) return;
            layoutFrame = window.requestAnimationFrame(function () {
                layoutFrame = null;
                layout();
            });
        }

        function zoomBy(delta) {
            if (!measure()) return;
            var width = stage.offsetWidth || naturalWidth * scale;
            var viewCentre = (viewport.scrollLeft + viewport.clientWidth / 2) / width;
            manual = true;
            apply(clamp(scale + delta, MIN_SCALE, MAX_SCALE));
            positionAfterZoom(Math.min(1, viewCentre));
        }

        zoomOut.addEventListener('click', function () { zoomBy(-ZOOM_STEP); });
        zoomIn.addEventListener('click', function () { zoomBy(ZOOM_STEP); });
        fitButton.addEventListener('click', function () { manual = false; layout(); });
        actualButton.addEventListener('click', function () {
            if (!measure()) return;
            manual = true;
            apply(1);
            positionAfterZoom(0.5);
        });

        // Capture load events even on portraits added after the initial article hook.
        canvas.addEventListener('load', scheduleLayout, true);
        if (window.ResizeObserver) {
            observer = new window.ResizeObserver(scheduleLayout);
            observer.observe(viewport);
            observer.observe(table);
        } else {
            window.addEventListener('resize', scheduleLayout);
        }
        viewers.set(root, {
            viewport: viewport, stage: stage, canvas: canvas, table: table, controls: controls,
            dispose: function () {
                if (observer) observer.disconnect();
                else window.removeEventListener('resize', scheduleLayout);
                canvas.removeEventListener('load', scheduleLayout, true);
                if (layoutFrame !== null) window.cancelAnimationFrame(layoutFrame);
                if (scrollFrame !== null) window.cancelAnimationFrame(scrollFrame);
                controls.remove();
                if (addedViewportTab) viewport.removeAttribute('tabindex');
                if (addedViewportRole) viewport.removeAttribute('role');
                if (addedViewportName) viewport.removeAttribute('aria-label');
                stage.style.width = '';
                stage.style.height = '';
                canvas.style.transform = '';
                delete root.dataset.mtwLineageReady;
                root.classList.remove('mtw-lineage--ready', 'mtw-lineage--fit-active');
                viewers.delete(root);
            }
        });
        scheduleLayout();
    }

    function initAll(content) {
        var scope = content && content.nodeType ? content : content && content[0] || document;
        var mw = window.mediaWiki || window.mw;
        var canRead = (!mw || mw.config.get('wgAction') === 'view') &&
            !(document.body && document.body.classList.contains('ve-activated'));
        viewers.forEach(function (viewer, root) {
            if (!root.isConnected || !canRead) viewer.dispose();
        });
        if (!canRead || !scope.querySelectorAll) return;
        var enclosing = scope.closest && scope.closest('.mtw-lineage');
        if (enclosing) initLineage(enclosing);
        Array.prototype.forEach.call(scope.querySelectorAll('.mtw-lineage'), initLineage);
    }

    var mw = window.mediaWiki || window.mw;
    if (mw && mw.hook) mw.hook('wikipage.content').add(initAll);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { initAll(document); }, { once: true });
    } else {
        initAll(document);
    }
})();

/* ============================================================================
 * MTW — HOMEPAGE CHARACTER PORTRAIT POP-OUT
 *
 * Works with the matching CSS:
 *     MTW_True_Character_Popout_FIXED.css
 *
 * The ORIGINAL gallery image never leaves its card.
 * This script creates a temporary floating clone directly under <body>,
 * allowing it to rise smoothly above Fandom galleries and tabbers.
 * ============================================================================ */

(function () {
    'use strict';

    if (window.__mtwCharacterFloatLoaded) {
        return;
    }

    window.__mtwCharacterFloatLoaded = true;

    var FLOAT_SCALE = 1.34;
    var VIEWPORT_MARGIN = 18;
    var EXTRA_RISE = 16;
    var HIDE_DELAY = 45;
    var SOURCE_RELEASE_DELAY = 190;

    var floating = null;
    var floatingImage = null;
    var floatingName = null;
    var activeCard = null;
    var leaveTimer = null;
    var showFrame = null;
    var globalListenersInstalled = false;
    var keyboardNavigation = false;

    function reducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function canPreviewDirectory() {
        var mw = window.mw, query = new URLSearchParams(location.search);
        return (!mw || !mw.config || mw.config.get('wgAction') === 'view') &&
            !query.has('diff') && !query.has('veaction') &&
            !document.body.classList.contains('ve-activated');
    }

    function hoverCapable() {
        if (!window.matchMedia) {
            return true;
        }

        return window.matchMedia('(any-hover: hover)').matches;
    }

    function createFloatingLayer() {
        if (floating && floating.isConnected) {
            return;
        }

        floating = document.createElement('div');
        floating.id = 'mtw-character-float';
        floating.setAttribute('aria-hidden', 'true');
        floating.style.pointerEvents = 'none';

        floatingImage = document.createElement('img');
        floatingImage.alt = '';

        floatingName = document.createElement('div');
        floatingName.id = 'mtw-character-float-name';

        floating.appendChild(floatingImage);
        floating.appendChild(floatingName);
        document.body.appendChild(floating);
    }

    function getCard(directory, target) {
        if (!directory || !target || !target.closest) {
            return null;
        }

        var card = target.closest(
            '.gallerybox, .wikia-gallery-item'
        );

        return card && directory.contains(card) ? card : null;
    }

    function getImage(card) {
        if (!card) {
            return null;
        }

        return card.querySelector(
            '.thumb img, a.image img, img'
        );
    }

    function getCharacterName(card, img) {
        if (!card) {
            return '';
        }

        var node = card.querySelector(
            '.gallerytext a, .gallerytext, ' +
            '.title a, .title, ' +
            '.caption a, .caption'
        );

        var text = node ?
            node.textContent.replace(/\s+/g, ' ').trim() :
            '';

        if (!text && img) {
            text = (img.alt || '').replace(/\s+/g, ' ').trim();
        }

        return text;
    }

    function getImageSource(img) {
        if (!img) {
            return '';
        }

        var lazy = img.getAttribute('data-src');
        var current = img.currentSrc || img.getAttribute('src') || '';
        return lazy && (!img.complete || !img.naturalWidth || img.naturalWidth <= 1 ||
            /^data:/i.test(current)) ? lazy : current || lazy || '';
    }

    function calculateTarget(rect) {
        var availableWidth =
            window.innerWidth - (VIEWPORT_MARGIN * 2);

        var availableHeight =
            window.innerHeight - (VIEWPORT_MARGIN * 2);

        var scale = Math.min(
            FLOAT_SCALE,
            availableWidth / rect.width,
            availableHeight / rect.height
        );

        scale = Math.max(0.01, scale);

        var width = rect.width * scale;
        var height = rect.height * scale;

        var left =
            rect.left -
            ((width - rect.width) / 2);

        var top =
            rect.top -
            ((height - rect.height) * 0.74) -
            EXTRA_RISE;

        left = Math.max(
            VIEWPORT_MARGIN,
            Math.min(
                left,
                window.innerWidth - width - VIEWPORT_MARGIN
            )
        );

        top = Math.max(
            VIEWPORT_MARGIN,
            Math.min(
                top,
                window.innerHeight - height - VIEWPORT_MARGIN
            )
        );

        return {
            left: left,
            top: top,
            width: width,
            height: height
        };
    }

    function setRect(rect) {
        if (!floating) {
            return;
        }

        floating.style.left = rect.left + 'px';
        floating.style.top = rect.top + 'px';
        floating.style.width = rect.width + 'px';
        floating.style.height = rect.height + 'px';
    }

    function clearShowFrame() {
        if (!showFrame) {
            return;
        }

        window.cancelAnimationFrame(showFrame);
        showFrame = null;
    }

    function releaseCard(card) {
        if (card) {
            card.classList.remove(
                'mtw-character-source-active'
            );
        }
    }

    function hideFloat(immediate) {
        window.clearTimeout(leaveTimer);
        leaveTimer = null;

        clearShowFrame();

        if (!floating) {
            releaseCard(activeCard);
            activeCard = null;
            return;
        }

        var oldCard = activeCard;
        activeCard = null;

        floating.classList.remove(
            'mtw-character-float--visible'
        );

        if (immediate || reducedMotion()) {
            floating.style.opacity = '0';
            releaseCard(oldCard);
            return;
        }

        if (oldCard) {
            var img = getImage(oldCard);

            if (img && img.isConnected) {
                setRect(
                    img.getBoundingClientRect()
                );
            }

            window.setTimeout(
                function () {
                    if (activeCard !== oldCard) { releaseCard(oldCard); }
                },
                SOURCE_RELEASE_DELAY
            );
        }
    }

    function showFloat(card) {
        window.clearTimeout(leaveTimer);
        leaveTimer = null;
        if (!card || card === activeCard) {
            return;
        }
        if (!canPreviewDirectory()) {
            hideFloat(true);
            return;
        }

        var img = getImage(card);

        if (!img) {
            return;
        }

        var rect = img.getBoundingClientRect();

        if (
            rect.width < 20 ||
            rect.height < 20 ||
            rect.bottom <= 0 ||
            rect.top >= window.innerHeight
        ) {
            return;
        }

        var src = getImageSource(img);

        if (!src) {
            return;
        }

        createFloatingLayer();

        window.clearTimeout(leaveTimer);
        leaveTimer = null;

        clearShowFrame();

        if (activeCard && activeCard !== card) {
            releaseCard(activeCard);
        }

        activeCard = card;
        card.classList.add(
            'mtw-character-source-active'
        );

        floatingImage.src = src;
        floatingName.textContent =
            getCharacterName(card, img);

        floating.style.opacity = '';
        floating.classList.remove(
            'mtw-character-float--visible'
        );

        if (reducedMotion()) {
            floating.style.transition = 'none';
            setRect(calculateTarget(rect));
            floating.classList.add('mtw-character-float--visible');
            return;
        }
        floating.style.transition = '';
        setRect(rect);

        /*
         * Force the browser to commit the source geometry.
         * This makes the clone visibly grow from the portrait's
         * exact original position instead of appearing at full size.
         */
        floating.getBoundingClientRect();

        var target =
            calculateTarget(rect);

        showFrame =
            window.requestAnimationFrame(
                function () {
                    showFrame =
                        window.requestAnimationFrame(
                            function () {
                                setRect(target);

                                floating.classList.add(
                                    'mtw-character-float--visible'
                                );

                                showFrame = null;
                            }
                        );
                }
            );
    }

    function scheduleHide() {
        window.clearTimeout(leaveTimer);

        leaveTimer =
            window.setTimeout(
                function () {
                    hideFloat(false);
                },
                HIDE_DELAY
            );
    }

    function initDirectory(directory) {
        if (
            !directory ||
            !directory.dataset ||
            directory.dataset.mtwCharacterFloatReady === '1'
        ) {
            return;
        }

        directory.dataset.mtwCharacterFloatReady = '1';

        if (hoverCapable()) {
            document.documentElement.classList.add('mtw-character-float-ready');
        }

        directory.addEventListener(
            'mouseover',
            function (event) {
                var card =
                    getCard(
                        directory,
                        event.target
                    );

                if (!card || !hoverCapable()) {
                    return;
                }
                document.documentElement.classList.add('mtw-character-float-ready');

                if (!event.relatedTarget || !card.contains(event.relatedTarget)) {
                    showFloat(card);
                }
                // A gallery may have separate thumbnail and caption links in one card.
                var link = event.target.closest('a[href]');
                if (link && activeCard === card && window.pPreview && window.jQuery && canPreviewDirectory()) {
                    window.jQuery(link).off('mouseenter.pp mouseleave.pp');
                }
            },
            true
        );

        directory.addEventListener(
            'mouseout',
            function (event) {
                var card =
                    getCard(
                        directory,
                        event.target
                    );

                if (!card || card !== activeCard) {
                    return;
                }

                if (
                    event.relatedTarget &&
                    card.contains(
                        event.relatedTarget
                    )
                ) {
                    return;
                }

                scheduleHide();
            }
        );

        directory.addEventListener('focusin', function (event) {
            var card = getCard(directory, event.target);
            if (card && keyboardNavigation) {
                document.documentElement.classList.add('mtw-character-float-ready');
                showFloat(card);
            }
        });
        directory.addEventListener('focusout', function (event) {
            if (activeCard && activeCard.contains(event.target) &&
                !activeCard.contains(event.relatedTarget)) {
                scheduleHide();
            }
        });

        directory.addEventListener(
            'click',
            function (event) {
                if (
                    event.target.closest &&
                    event.target.closest(
                        '.wds-tabs__tab'
                    )
                ) {
                    hideFloat(true);
                }
            }
        );
    }

    function initDirectories(container) {
        if (!canPreviewDirectory()) {
            hideFloat(true);
            return;
        }

        var scope = container || document;
        var directories = [];

        if (
            scope.matches &&
            scope.matches('.mtw-home-characters')
        ) {
            directories.push(scope);
        }

        if (scope.querySelectorAll) {
            Array.prototype.push.apply(
                directories,
                scope.querySelectorAll(
                    '.mtw-home-characters'
                )
            );
        }

        directories.forEach(
            initDirectory
        );

        if (
            directories.length &&
            !globalListenersInstalled
        ) {
            globalListenersInstalled = true;

            document.addEventListener('pointerdown', function () {
                keyboardNavigation = false;
            }, true);

            window.addEventListener(
                'scroll',
                function () {
                    hideFloat(true);
                },
                { capture: true, passive: true }
            );

            window.addEventListener(
                'resize',
                function () {
                    hideFloat(true);
                },
                { passive: true }
            );

            document.addEventListener(
                'visibilitychange',
                function () {
                    if (document.hidden) {
                        hideFloat(true);
                    }
                }
            );

            document.addEventListener(
                'keydown',
                function (event) {
                    if (event.key === 'Tab') { keyboardNavigation = true; }
                    if (
                        event.key === 'Escape' &&
                        activeCard
                    ) {
                        hideFloat(true);
                    }
                }
            );
        }
    }

    function start() {
        initDirectories(document);

        if (
            window.mw &&
            mw.hook
        ) {
            mw.hook(
                'wikipage.content'
            ).add(
                function ($content) {
                    var container =
                        $content &&
                        ($content[0] || $content.nodeType) ?
                            ($content[0] || $content) : document;

                    initDirectories(
                        container
                    );
                }
            );
        }
    }

    if (
        document.readyState === 'loading'
    ) {
        document.addEventListener(
            'DOMContentLoaded',
            start,
            { once: true }
        );
    } else {
        start();
    }
})();

/* ============================================================================
 * MTW — VICTOR ELDERBLOOD GALLERY V3
 * Robust standalone enhancer for:
 *     Victor Elderblood/Gallery
 *
 * Improvements over V2:
 * - Finds H2 headings even when Fandom nests them inside <center>/wrapper tags.
 * - Safely inserts the archive header before the first gallery section.
 * - Numbers all gallery H2 sections.
 * - Detects portrait / square / landscape slideshow artwork.
 * - Keeps sizing classification updated after slideshow navigation.
 * - Works with late-rendered Fandom slideshow markup.
 * - Old-style syntax for better Fandom/JSHint compatibility.
 * ============================================================================ */

(function () {
    'use strict';

    if (window.__mtwVictorGalleryV3Loaded) { return; }
    window.__mtwVictorGalleryV3Loaded = true;

    var PAGE = 'Victor_Elderblood/Gallery';
    var SLIDESHOW = '.wikia-slideshow';
    var LIST = '.wikia-slideshow-images';
    var RATIO_CLASSES = [
        'mtw-vg2-ratio--portrait', 'mtw-vg2-ratio--square', 'mtw-vg2-ratio--landscape'
    ];
    var output = null, outputObserver = null, resizeObserver = null, outputFrame = null;
    var slideshows = new Map();
    var indexKey = '';

    function isVictorGallery() {
        var mw = window.mw, params = new URLSearchParams(location.search);
        if (params.has('diff') || params.has('veaction') ||
            document.body.classList.contains('ve-activated')) { return false; }
        if (mw && mw.config) {
            if (mw.config.get('wgAction') !== 'view') { return false; }
            var page = mw.config.get('wgPageName');
            if (page) { return page === PAGE; }
        }
        var path = location.pathname;
        try { path = decodeURIComponent(path); } catch (ignore) {}
        return /\/wiki\/Victor_Elderblood\/Gallery\/?$/i.test(path);
    }

    function getOutput() {
        return document.querySelector('.page-content .mw-parser-output') ||
            document.querySelector('.mw-parser-output');
    }

    function setClass(el, name, value) {
        if (el.classList.contains(name) !== value) { el.classList.toggle(name, value); }
    }

    function headerText(header, suffix, text) {
        var child = document.createElement('div');
        child.className = 'mtw-vg2-header__' + suffix;
        child.textContent = text;
        header.appendChild(child);
    }

    function refreshIndex() {
        var headings = [];
        output.querySelectorAll('h2').forEach(function (heading) {
            if (heading.closest('.toc,.article-table-of-contents,.navbox,.portable-infobox,.mtw-vg2-header')) {
                return;
            }
            var headline = heading.querySelector('.mw-headline[id]') || heading;
            var copy = headline.cloneNode(true);
            copy.querySelectorAll('button,.mw-editsection,.mtw-section-link').forEach(function (n) { n.remove(); });
            var text = copy.textContent.replace(/\s+/g, ' ').trim();
            if (!text || text.toLowerCase() === 'references') {
                heading.removeAttribute('data-mtw-vg-number');
                return;
            }
            var number = String(headings.length + 1);
            heading.setAttribute('data-mtw-vg-number', number.length < 2 ? '0' + number : number);
            headings.push({ el: heading, id: headline.id || heading.id, text: text });
        });

        var header = output.querySelector('.mtw-vg2-header');
        if (!headings.length) {
            if (header) { header.remove(); }
            indexKey = '';
            return;
        }
        var anchor = headings[0].el;
        while (anchor.parentElement !== output) { anchor = anchor.parentElement; }
        var key = JSON.stringify(headings.map(function (h) { return [h.id, h.text]; }));
        if (header && key === indexKey && header.nextElementSibling === anchor) { return; }
        if (!header) {
            header = document.createElement('div');
            header.className = 'mtw-vg2-header';
            headerText(header, 'eyebrow', 'Victor Elderblood · Visual Archive');
            headerText(header, 'title', 'Gallery');
            headerText(header, 'text', 'Browse Victor’s character sheets, forms, transformations, equipment and miscellaneous artwork.');
        }
        indexKey = key;
        var nav = header.querySelector('.mtw-vg2-index');
        if (nav) { nav.remove(); }
        nav = document.createElement('nav');
        nav.className = 'mtw-vg2-index';
        nav.setAttribute('aria-label', 'Victor gallery sections');
        headings.forEach(function (h) {
            if (!h.id) { return; }
            var link = document.createElement('a');
            link.href = '#' + encodeURIComponent(h.id);
            link.textContent = h.text;
            nav.appendChild(link);
        });
        if (nav.childNodes.length) { header.appendChild(nav); }
        if (header.nextElementSibling !== anchor) { output.insertBefore(header, anchor); }
    }

    function visibleImage(list, slides) {
        var first = null, best = null, bestFraction = 0;
        var viewport = list.closest('.wikia-slideshow-images-wrapper') || list;
        var bounds = viewport.getBoundingClientRect();
        for (var i = 0; i < slides.length; i++) {
            var slide = slides[i], img = slide.querySelector('img');
            if (!img || slide.closest('[hidden],[aria-hidden="true"]')) { continue; }
            var style = window.getComputedStyle(slide);
            if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) <= 0.01) {
                continue;
            }
            var rect = slide.getBoundingClientRect();
            if (rect.width < 1 || rect.height < 1) { continue; }
            if (slide.matches('.current,.active,.selected,[aria-current="true"],[aria-selected="true"]')) {
                return img;
            }
            if (!first) { first = img; }
            var width = Math.max(0, Math.min(bounds.right, rect.right) - Math.max(bounds.left, rect.left));
            var height = Math.max(0, Math.min(bounds.bottom, rect.bottom) - Math.max(bounds.top, rect.top));
            var fraction = (width * height) / (rect.width * rect.height);
            if (fraction > bestFraction) { best = img; bestFraction = fraction; }
        }
        return best || first || (!slides.length && list.querySelector('img')) || null;
    }

    function renderSlide(host) {
        var list = host.querySelector(LIST);
        var slides = list ? list.querySelectorAll(':scope > li') : [];
        var count = slides.length || (list ? list.querySelectorAll('img').length : 0);
        setClass(host, 'mtw-vg2-single', count <= 1);
        var img = list && visibleImage(list, slides);
        var ratio = img && img.naturalHeight && img.naturalWidth / img.naturalHeight;
        var role = !ratio ? -1 : ratio >= 1.28 ? 2 : ratio >= 0.86 ? 1 : 0;
        RATIO_CLASSES.forEach(function (name, i) { setClass(host, name, role === i); });
    }

    function scheduleSlide(host) {
        var entry = slideshows.get(host);
        if (!entry || entry.frame !== null) { return; }
        entry.frame = window.requestAnimationFrame(function () {
            entry.frame = null;
            if (output && output.contains(host)) { renderSlide(host); }
        });
    }

    function installSlide(host) {
        if (slideshows.has(host)) { return; }
        var entry = { observer: null, frame: null };
        slideshows.set(host, entry);
        host.setAttribute('data-mtw-gallery-v3-ready', '1');
        if (window.MutationObserver) {
            entry.observer = new MutationObserver(function (records) {
                if (records.some(function (record) {
                    return record.type === 'childList' || record.target.closest(LIST);
                })) { scheduleSlide(host); }
            });
            // Observe the permanent outer shell; Fandom can replace its entire image list.
            entry.observer.observe(host, {
                subtree: true, attributes: true, childList: true,
                attributeFilter: ['class','style','hidden','aria-current','aria-selected','aria-hidden','src','srcset']
            });
        }
        if (resizeObserver) { resizeObserver.observe(host); }
        scheduleSlide(host);
    }

    function removeSlide(entry, host) {
        if (entry.observer) { entry.observer.disconnect(); }
        if (resizeObserver) { resizeObserver.unobserve(host); }
        if (entry.frame !== null) { window.cancelAnimationFrame(entry.frame); }
        slideshows.delete(host);
    }

    function updateOutput() {
        outputFrame = null;
        if (!output || !output.isConnected) { return; }
        refreshIndex();
        slideshows.forEach(function (entry, host) {
            if (!output.contains(host)) { removeSlide(entry, host); }
        });
        output.querySelectorAll(SLIDESHOW).forEach(installSlide);
    }

    function scheduleOutput() {
        if (outputFrame === null) { outputFrame = window.requestAnimationFrame(updateOutput); }
    }

    function slideEvent(event) {
        var target = event.target;
        if (!target || !target.closest) { return; }
        var host = target.closest(SLIDESHOW);
        if (host) { scheduleSlide(host); }
    }

    function layoutChanged(records) {
        var selector = 'h2,' + SLIDESHOW;
        var relevant = records.some(function (record) {
            var el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
            if (el && el.closest('.mtw-vg2-header')) { return false; }
            if (el && el.closest('h2')) { return true; }
            if (record.type !== 'childList') { return false; }
            function containsLayout(node) {
                return node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector));
            }
            return Array.prototype.some.call(record.addedNodes, containsLayout) ||
                Array.prototype.some.call(record.removedNodes, containsLayout);
        });
        if (relevant) { scheduleOutput(); }
    }

    function handleWikiContent() {
        var galleryPage = isVictorGallery();
        var next = galleryPage ? getOutput() : null;
        setClass(document.documentElement, 'mtw-victor-gallery-js-ready', !!next);
        setClass(document.body, 'mtw-victor-gallery-v2', !!next);
        if (output === next) {
            if (next) { scheduleOutput(); }
            return;
        }
        if (output) {
            if (outputObserver) { outputObserver.disconnect(); }
            if (outputFrame !== null) { window.cancelAnimationFrame(outputFrame); outputFrame = null; }
            slideshows.forEach(removeSlide);
            output.removeEventListener('load', slideEvent, true);
            output.removeEventListener('transitionend', slideEvent);
            output.removeEventListener('click', slideEvent);
        }
        output = next;
        indexKey = '';
        if (!output) { return; }
        // One capturing listener also handles images inserted or lazy-loaded later.
        output.addEventListener('load', slideEvent, true);
        output.addEventListener('transitionend', slideEvent);
        output.addEventListener('click', slideEvent);
        if (window.MutationObserver) {
            outputObserver = new MutationObserver(layoutChanged);
            outputObserver.observe(output, {
                childList: true, subtree: true, characterData: true,
                attributes: true, attributeFilter: ['id']
            });
        }
        updateOutput();
    }

    function start() {
        if (window.ResizeObserver) {
            resizeObserver = new ResizeObserver(function (entries) {
                entries.forEach(function (entry) { scheduleSlide(entry.target); });
            });
        }
        handleWikiContent();
        if (window.mw && mw.hook) { mw.hook('wikipage.content').add(handleWikiContent); }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
}());

/* ============================================================================
 * MTW — GENERAL-PURPOSE FANDOM ENHANCEMENTS
 *
 * Adds:
 *   08. Stable Fandom Developers Wiki utilities
 *       - ReferencePopups on normal article views
 *       - CategorySorter on normal article views
 *       - Optional SearchSuggest on Special:Search when not supplied by ImportJS
 *   09. Keyboard search shortcut (/ or Ctrl/Cmd+K)
 *   10. Helpful red-link target tooltips
 *   11. Section-aware article URLs while reading
 *
 * Notes:
 * - External utilities are loaded from the Fandom Developers Wiki through
 *   Fandom's native importArticles() helper, so their code remains maintained
 *   upstream instead of being copied into this Common.js.
 * - All local features use guards and wikipage.content where appropriate.
 * ============================================================================ */

(function () {
    'use strict';

    if (!window.mw || window.__mtwGeneralPurposeEnhancementsLoaded) {
        return;
    }

    window.__mtwGeneralPurposeEnhancementsLoaded = true;

    var SECTION_TOP_OFFSET = 145;
    var HASH_SUPPRESS_MS = 2600;
    var hashSuppressUntil = window.location.hash ? Date.now() + 4200 : 0;
    var sectionFrame = null;
    var sectionHeadings = [];
    var automaticHash = null;
    var importAttempts = 0;

    function isViewAction() {
        var params = new URLSearchParams(location.search);
        return mw.config.get('wgAction') === 'view' &&
            !document.body.classList.contains('ve-activated') &&
            !params.has('diff') && !params.has('veaction');
    }

    function isNormalNamespace() {
        var namespace = Number(mw.config.get('wgNamespaceNumber'));
        return isFinite(namespace) && namespace >= 0;
    }

    function importCommunityScripts() {
        var importer = typeof window.importArticles === 'function' ?
            window.importArticles : null;

        if (!importer) {
            importAttempts += 1;

            if (importAttempts <= 12) {
                window.setTimeout(importCommunityScripts, 250);
            }

            return;
        }

        var articles = [];
        var special = mw.config.get('wgCanonicalSpecialPageName') || '';

        if (isViewAction() && isNormalNamespace()) {
            if ((window.MTWExtraReaderConfig || {}).referencePopups !== false) {
                articles.push('u:dev:MediaWiki:ReferencePopups/code.js');
            }
            if ((window.MTWExtraReaderConfig || {}).categorySorter !== false) {
                articles.push('u:dev:MediaWiki:CategorySorter.js');
            }
        }

        if (special === 'Search' && (window.MTWExtraReaderConfig || {}).searchSuggest === true) {
            articles.push('u:dev:MediaWiki:SearchSuggest/code.js');
        }

        var extra = window.MTWExtraReaderConfig || {};
        // [MTW-JS-016] ADAPTIVE CATEGORY FILTER — stable, site-wide Dev script.
        // Docs: https://dev.fandom.com/wiki/AdaptiveCategoryFilter
        // [MTW-JS-017] CATEGORY NAMESPACE FILTER — stable, site-wide Dev script.
        // Docs: https://dev.fandom.com/wiki/CatFilter
        if (isViewAction() && mw.config.get('wgNamespaceNumber') === 14) {
            if (extra.adaptiveCategoryFilter !== false) {
                articles.push('u:dev:MediaWiki:AdaptiveCategoryFilter.js');
            }
            if (extra.categoryNamespaceFilter !== false) {
                articles.push('u:dev:MediaWiki:CatFilter/code.js');
            }
        }
        // [MTW-JS-020] COLLAPSIBLE HEADERS — optional, stable site-wide script.
        // Docs: https://dev.fandom.com/wiki/CollapsibleHeaders
        if (extra.collapsibleHeaders === true && isViewAction() &&
            mw.config.get('wgNamespaceNumber') === 0 && !mw.config.get('wgIsMainPage') &&
            !document.querySelector('.mtw-lineage,.mtw-vg2,.mtw-vg2-archive,.gallery,.wikia-gallery-slideshow,#relationship-atlas.mtw-rx') &&
            mw.config.get('wgPageName') !== 'Victor_Elderblood/Relationships' &&
            !/\/Gallery$/i.test(mw.config.get('wgPageName') || '') &&
            !document.body.classList.contains('ve-activated') &&
            !new URLSearchParams(location.search).has('diff') &&
            !new URLSearchParams(location.search).has('oldid')) {
            articles.push('u:dev:MediaWiki:CollapsibleHeaders.js');
        }


        if (!articles.length) {
            return;
        }

        try {
            importer({
                type: 'script',
                articles: articles
            });
        } catch (ignore) {}
    }

    function isEditableTarget(node) {
        if (!node || !node.closest) {
            return false;
        }

        return !!node.closest(
            'input,textarea,select,[role="textbox"],[role="combobox"],[contenteditable]:not([contenteditable="false"]),' +
            '.ve-ce-documentNode,.CodeMirror,.cm-editor,.ace_editor'
        );
    }

    function visible(node) {
        if (!node || !node.isConnected) {
            return false;
        }

        var rect = node.getBoundingClientRect();
        var style = window.getComputedStyle ? window.getComputedStyle(node) : null;

        return rect.width > 0 &&
            rect.height > 0 &&
            (!style || (style.visibility !== 'hidden' && style.display !== 'none'));
    }

    function firstVisible(scope, selectors) {
        for (var i = 0; i < selectors.length; i++) {
            var candidates = scope.querySelectorAll(selectors[i]);
            for (var j = 0; j < candidates.length; j++) {
                if (!candidates[j].disabled && visible(candidates[j])) { return candidates[j]; }
            }
        }
        return null;
    }

    function findSearchInput() {
        // Reader tools contain their own search fields. Only consider site search here.
        return firstVisible(document, [
            '.search-modal__input', '.unified-search__input', '.global-navigation__search-input',
            'input[name="search"]', 'input[name="query"]', '#searchInput',
            'form[role="search"] input[type="search"]', '[role="search"] input[name="q"]'
        ]);
    }

    function focusSearch() {
        var input = findSearchInput();
        if (input) {
            input.focus();
            if (typeof input.select === 'function') {
                try { input.select(); } catch (ignoreSelect) {}
            }
            return true;
        }
        var trigger = firstVisible(document, [
            '.global-navigation__search__button', '.global-navigation__search',
            '[data-tracking-label="search"]', 'button[aria-label="Search"]', 'a[aria-label="Search"]',
            '.fandom-sticky-header [aria-label*="Search"]', '.global-navigation [aria-label*="Search"]'
        ]);
        if (!trigger) { return false; }

        var previous = document.activeElement;
        try { trigger.click(); } catch (ignoreClick) { return false; }
        // The skin may mount its search dialog asynchronously. Respect focus moved by
        // the skin or reader, and stop if the reader dismisses the dialog first.
        var attempts = 0, timer;
        function cancel(event) {
            if (event && event.type === 'keydown' && event.key !== 'Escape') { return; }
            clearTimeout(timer);
            document.removeEventListener('keydown', cancel, true);
            document.removeEventListener('pointerdown', cancel, true);
        }
        function focusWhenReady() {
            var field = findSearchInput();
            var active = document.activeElement;
            var dialog = field && field.closest('[role="dialog"],dialog,.search-modal');
            if (active === field) { cancel(); return; }
            if (active && active !== previous && active !== trigger && active !== document.body &&
                active !== dialog) { cancel(); return; }
            if (field) { cancel(); field.focus(); }
            else if (++attempts < 10) { timer = setTimeout(focusWhenReady, 80); }
            else { cancel(); }
        }
        document.addEventListener('keydown', cancel, true);
        document.addEventListener('pointerdown', cancel, true);
        focusWhenReady();
        return true;
    }

    function initSearchShortcut() {
        document.addEventListener('keydown', function (event) {
            var slash = event.key === '/' &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey;

            var commandK = (event.ctrlKey !== event.metaKey) &&
                !event.shiftKey && !event.altKey &&
                String(event.key).toLowerCase() === 'k';

            if (event.defaultPrevented || event.isComposing || event.repeat ||
                (!slash && !commandK) || isEditableTarget(event.target) ||
                (event.target.closest && event.target.closest('[role="dialog"],dialog[open]')) ||
                document.body.classList.contains('ve-activated')) {
                return;
            }

            if (focusSearch()) {
                event.preventDefault();
                event.stopPropagation();
            }
        }, false);
    }

    function redLinkTarget(anchor) {
        var href;
        var url;
        var title;

        if (!anchor || !anchor.classList || !anchor.classList.contains('new')) {
            return '';
        }

        href = anchor.getAttribute('href') || '';

        if (!href) {
            return '';
        }

        try {
            url = new URL(href, window.location.href);
            if (url.origin !== location.origin) { return ''; }
            title = url.searchParams.get('title');
            var articlePath = String(mw.config.get('wgArticlePath') || '/wiki/$1').split('$1');
            if (!title && articlePath.length === 2 && articlePath[0] &&
                url.pathname.indexOf(articlePath[0]) === 0 &&
                (!articlePath[1] || url.pathname.endsWith(articlePath[1]))) {
                title = decodeURIComponent(url.pathname.slice(articlePath[0].length,
                    articlePath[1] ? -articlePath[1].length : undefined));
            }

            return (title || '')
                .replace(/_/g, ' ')
                .trim();
        } catch (ignore) {
            return '';
        }
    }

    function enhanceRedLinks(root) {
        var base = root && root.querySelectorAll ? root : document;

        base.querySelectorAll('a.new').forEach(function (anchor) {
            var target;

            if (anchor.dataset.mtwRedlinkReady === '1') {
                return;
            }

            anchor.dataset.mtwRedlinkReady = '1';

            if (anchor.hasAttribute('title')) {
                return;
            }

            target = redLinkTarget(anchor);

            if (target) {
                anchor.title = 'Missing page: ' + target;
            }
        });
    }

    function headingId(heading) {
        var headline;

        if (!heading) {
            return '';
        }

        headline = heading.querySelector('.mw-headline[id]');

        if (headline && headline.id) {
            return headline.id;
        }

        return heading.id || '';
    }

    function rebuildSectionHeadings(root) {
        var scope;

        if ((window.MTWExtraReaderConfig || {}).sectionAwareUrls !== true ||
            !isViewAction() || mw.config.get('wgNamespaceNumber') !== 0) {
            sectionHeadings = [];
            return;
        }

        scope = document.querySelector('#mw-content-text .mw-parser-output, .page-content .mw-parser-output') ||
            document.querySelector('#mw-content-text') ||
            (root && root.querySelectorAll ? root : document);

        sectionHeadings = Array.from(scope.querySelectorAll('h2,h3')).filter(function (heading) {
            return !!headingId(heading);
        });
    }

    function replaceSectionHash(id) {
        var nextHash;
        var nextUrl;

        if (!window.history || typeof history.replaceState !== 'function') {
            return;
        }

        nextHash = id ? '#' + encodeURIComponent(id).replace(/%3A/gi, ':') : '';

        if (window.location.hash === nextHash) {
            return;
        }

        nextUrl = window.location.pathname + window.location.search + nextHash;

        try {
            history.replaceState(history.state, document.title, nextUrl);
            automaticHash = nextHash || null;
        } catch (ignore) {}
    }

    function updateSectionHash() {
        var active = null;
        var i;
        var rect;

        sectionFrame = null;

        var hashId = '';
        try { hashId = decodeURIComponent(location.hash.slice(1)); } catch (ignore) { return; }
        if (hashId && !sectionHeadings.some(function (h) { return headingId(h) === hashId; })) { return; }
        if (!sectionHeadings.length || Date.now() < hashSuppressUntil) {
            return;
        }

        for (i = 0; i < sectionHeadings.length; i += 1) {
            if (!sectionHeadings[i].getClientRects().length ||
                getComputedStyle(sectionHeadings[i]).visibility === 'hidden') { continue; }
            rect = sectionHeadings[i].getBoundingClientRect();

            if (rect.top <= SECTION_TOP_OFFSET) {
                active = sectionHeadings[i];
            } else {
                break;
            }
        }

        if (active) {
            replaceSectionHash(headingId(active));
        } else if (automaticHash && location.hash === automaticHash) {
            // Returning to the lead should clear only the fragment this tool wrote.
            replaceSectionHash('');
        }
    }

    function scheduleSectionHash() {
        if ((window.MTWExtraReaderConfig || {}).sectionAwareUrls !== true ||
            !isViewAction() || document.body.classList.contains('ve-activated')) { return; }
        if (sectionFrame || !sectionHeadings.length) {
            return;
        }

        sectionFrame = window.requestAnimationFrame(updateSectionHash);
    }

    function samePageHashLink(anchor) {
        var url;

        if (!anchor || !anchor.href) {
            return false;
        }

        try {
            url = new URL(anchor.href, window.location.href);

            return url.origin === window.location.origin &&
                url.pathname === window.location.pathname &&
                url.search === window.location.search &&
                !!url.hash;
        } catch (ignore) {
            return false;
        }
    }

    function initSectionAwareUrls() {
        if ((window.MTWExtraReaderConfig || {}).sectionAwareUrls !== true) { return; }
        rebuildSectionHeadings(document);

        window.addEventListener('scroll', scheduleSectionHash, { passive: true });
        window.addEventListener('resize', scheduleSectionHash, { passive: true });

        window.addEventListener('hashchange', function () {
            automaticHash = null;
            hashSuppressUntil = Date.now() + HASH_SUPPRESS_MS;
        });

        document.addEventListener('click', function (event) {
            var anchor = event.target && event.target.closest ?
                event.target.closest('a[href]') : null;

            if (samePageHashLink(anchor)) {
                automaticHash = null;
                hashSuppressUntil = Date.now() + HASH_SUPPRESS_MS;
            }
        }, false);

        scheduleSectionHash();
    }

    function handleWikiContent(content) {
        var root = content && content[0] ? content[0] : content;

        if (!isViewAction()) { return; }
        enhanceRedLinks(root || document);
        if ((window.MTWExtraReaderConfig || {}).sectionAwareUrls === true) {
            rebuildSectionHeadings(root || document);
            scheduleSectionHash();
        }
    }

    function start() {
        importCommunityScripts();
        initSearchShortcut();
        if (isViewAction()) { enhanceRedLinks(document); }
        initSectionAwareUrls();

        if (mw.hook) {
            mw.hook('wikipage.content').add(handleWikiContent);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
}());

/* ============================================================================
 * [MTW-JS-012] READER TOOLS 1.1.0 — self-contained styles and JavaScript
 *
 * 12. Searchable article sections          13. Saved section bookmarks
 * 14. Large-table filters                 15. Copy code / preformatted text
 *
 * Options: window.MTWReaderToolsConfig = { sectionFinder: true,
 *   bookmarks: true, tableFilters: true, copyCode: true, minTableRows: 12 };
 * Set options above this module. Features default to enabled.
 * Tables: automatic on plain sortable tables, opt in with class="mtw-filterable".
 * Skips merged/grouped/nested data tables. Opt out with class="mtw-no-filter".
 * Page opt-out: <div class="mtw-no-reader-tools"></div>
 * Code opt-out: put class="mtw-no-copy" on the block or its parent.
 * Bookmarks: explicitly saved on this browser only; maximum 60 pages per wiki.
 * No added network calls, external scripts, automatic scrolling, or wiki writes.
 * Uses MediaWiki's wikipage.content hook for newly rendered article content.
 * ============================================================================ */
(function (window, document, mw) {
    'use strict';
    if (!mw || !mw.config || window.__mtwReaderToolsV1) { return; }
    window.__mtwReaderToolsV1 = true;

    var opts = window.MTWReaderToolsConfig || {};
    var uid = 0, root = null, panel = null, entries = [], status = null;
    var search = null, list = null, resultCount = null, savedArea = null;
    var tableStates = new WeakMap();
    var key = 'mtw.reader.sections.v1:' + String(mw.config.get('wgDBname') || location.host);
    function activePage() { return String(mw.config.get('wgArticleId') || mw.config.get('wgPageName') || location.pathname); }
    var maxRows = 2000;
    var minRows = Number(opts.minTableRows);
    if (!isFinite(minRows) || minRows < 3 || minRows > maxRows) { minRows = 12; }

    function enabled(name) { return opts[name] !== false; }
    function node(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text !== undefined) { n.textContent = text; }
        return n;
    }
    function button(label, cls) {
        var n = node('button', cls || 'mtw-rt-button', label);
        n.type = 'button';
        return n;
    }
    function fold(text) {
        text = String(text || '').toLowerCase();
        if (text.normalize) { text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
        return text.replace(/\s+/g, ' ').trim();
    }
    function cleanText(n) {
        var ignored = 'button,.mw-editsection,.mtw-section-link,.mtw-rt-bookmark,script,style';
        if (n.querySelector(ignored)) {
            n = n.cloneNode(true);
            n.querySelectorAll(ignored).forEach(function (item) { item.remove(); });
        }
        return n.textContent.replace(/\s+/g, ' ').trim();
    }
    function visible(n) {
        return !!(n && n.isConnected && n.getClientRects().length &&
            !n.closest('[hidden],[aria-hidden="true"]') && getComputedStyle(n).visibility !== 'hidden');
    }
    function validView() {
        if (mw.config.get('wgAction') !== 'view' || !document.body ||
            document.body.closest('.ve-activated,.ve-active')) { return false; }
        var ns = mw.config.get('wgNamespaceNumber');
        var params = new URLSearchParams(location.search);
        return [0, 4, 10, 12].indexOf(ns) !== -1 && !mw.config.get('wgIsMainPage') &&
            !params.has('diff') && !params.has('oldid') && !params.has('veaction');
    }
    function readSaved() {
        try {
            var data = JSON.parse(window.localStorage.getItem(key) || '[]');
            if (!Array.isArray(data)) { return []; }
            return data.filter(function (r) {
                return r && typeof r.page === 'string' && r.page.length < 400 &&
                    typeof r.id === 'string' && r.id.length <= 1000 &&
                    typeof r.title === 'string' && r.title.length <= 300 &&
                    typeof r.time === 'number' && isFinite(r.time);
            }).slice(0, 60);
        } catch (ignore) { return []; }
    }
    function saved() {
        return readSaved().filter(function (r) { return r.page === activePage(); })[0] || null;
    }
    function announce(message) { if (status) { status.textContent = message; } }
    function storeSection(entry) {
        if (!validView()) { return; }
        var data = readSaved().filter(function (r) { return r.page !== activePage(); });
        if (entry) {
            data.unshift({ page: activePage(), id: entry.id, title: entry.text.slice(0, 300), time: Date.now() });
        }
        try {
            window.localStorage.setItem(key, JSON.stringify(data.slice(0, 60)));
            updateSaved();
            announce(entry ? 'Section saved on this browser.' : 'Saved section removed.');
        } catch (ignore) {
            announce('Browser storage is unavailable; the bookmark could not be updated.');
        }
    }
    function updateSaved() {
        if (!savedArea) { return; }
        var record = saved();
        var target = record && document.getElementById(record.id);
        var found = !!(target && root && root.contains(target));
        var state = JSON.stringify([record && record.id, record && record.title, found]);
        if (savedArea._mtwSavedState !== state) {
            renderSaved(record, found);
            savedArea._mtwSavedState = state;
        }
        if (root) {
            root.querySelectorAll('.mtw-rt-bookmark').forEach(function (b) {
                var selected = !!record && record.id === b.dataset.mtwSection;
                if (b.getAttribute('aria-pressed') !== String(selected)) {
                    b.setAttribute('aria-pressed', String(selected));
                    b.textContent = selected ? '★' : '☆';
                }
            });
        }
    }
    function renderSaved(record, found) {
        savedArea.replaceChildren();
        if (record) {
            savedArea.appendChild(node('span', '', 'Saved section: '));
            if (found) {
                var a = node('a', 'mtw-rt-saved-link', record.title);
                a.href = '#' + encodeURIComponent(record.id);
                savedArea.appendChild(a);
            } else {
                savedArea.appendChild(node('span', '', record.title + ' (section no longer found)'));
            }
            var clear = button('Forget');
            clear.addEventListener('click', function () {
                storeSection(null);
                if (!clear.isConnected) { panel.querySelector('summary').focus(); }
            });
            savedArea.appendChild(clear);
        } else {
            savedArea.appendChild(node('span', '', 'Use the bookmark button beside a heading to save your place on this browser.'));
        }
    }
    function getSections() {
        var used = Object.create(null);
        return Array.prototype.map.call(root.querySelectorAll('h2,h3'), function (h) {
            if (h.closest('.portable-infobox,.toc,.navbox,.mtw-rt-panel,.mtw-no-reader-tools,[contenteditable="true"],.spoiler,.spoilerblur,.spoiler-blur')) { return null; }
            if (!visible(h)) {
                var recovery = window.MTWPageToolsConfig || {};
                var region = h.closest('details:not([open]),.mw-collapsible.mw-collapsed > .mw-collapsible-content,.mw-collapsible.mw-collapsed,.tabber .wds-tab__content,.tabberlive > .tabbertab,.tabber [role="tabpanel"],.tabber__section [role="tabpanel"],tr[data-mtw-rt-filtered="1"],#relationship-atlas.mtw-rx .mtw-rx-filtered');
                if (recovery.anchorRecovery === false || !region || !root.contains(region)) { return null; }
                // Do not offer headings explicitly hidden inside a recoverable region.
                var hidden = h.closest('[hidden],[aria-hidden="true"]');
                if (hidden && hidden !== region && region.contains(hidden)) { return null; }
            }
            var headline = h.querySelector('.mw-headline[id]');
            var target = headline || (h.id ? h : null);
            if (!target || target.id.length > 1000 || used[target.id]) { return null; }
            used[target.id] = true;
            var text = cleanText(headline || h);
            return text ? { h: h, id: target.id, text: text, level: h.tagName } : null;
        }).filter(Boolean);
    }
    function filterSections() {
        if (!list || !search) { return; }
        var terms = fold(search.value).split(' ').filter(Boolean), shown = 0;
        Array.prototype.forEach.call(list.children, function (li) {
            var matches = terms.every(function (t) { return li._mtwSearch.indexOf(t) !== -1; });
            li.hidden = !matches;
            if (matches) { shown++; }
        });
        resultCount.textContent = shown + ' of ' + entries.length + ' sections';
    }
    function rebuildSections() {
        if (!root || !panel) { return; }
        var next = getSections();
        var changed = entries.length !== next.length || next.some(function (entry, index) {
            var previous = entries[index];
            return entry.h !== previous.h || entry.id !== previous.id || entry.text !== previous.text;
        });
        entries = next;
        if (list && changed) { list.replaceChildren(); }
        entries.forEach(function (entry) {
            if (list && changed) {
                var li = node('li', entry.level === 'H3' ? 'mtw-rt-subsection' : '');
                li._mtwSearch = fold(entry.text);
                var a = node('a', '', entry.text);
                a.href = '#' + encodeURIComponent(entry.id);
                li.appendChild(a); list.appendChild(li);
            }
            if (!enabled('bookmarks')) { return; }
            var b = entry.h.querySelector('.mtw-rt-bookmark');
            if (!b) {
                b = button('☆', 'mtw-rt-bookmark');
                b.addEventListener('click', function () {
                    var current = saved();
                    storeSection(current && current.id === b.dataset.mtwSection ? null :
                        {id: b.dataset.mtwSection, text: b.dataset.mtwLabel});
                });
                entry.h.appendChild(b);
            }
            b.dataset.mtwSection = entry.id;
            b.dataset.mtwLabel = entry.text;
            b.title = 'Bookmark section: ' + entry.text;
            b.setAttribute('aria-label', b.title);
        });
        filterSections(); updateSaved();
    }
    function initPanel() {
        if (panel && panel.isConnected) { rebuildSections(); return; }
        if (!enabled('sectionFinder') && !enabled('bookmarks')) { return; }
        if (getSections().length < 4) { return; }
        entries = [];
        panel = node('details', 'mtw-rt-panel mtw-no-preview');
        panel.appendChild(node('summary', '', 'Reader tools'));
        var body = node('div', 'mtw-rt-body');
        panel.appendChild(body);
        search = list = resultCount = savedArea = null;
        if (enabled('sectionFinder')) {
            var label = node('label', 'mtw-rt-label', 'Find a section');
            search = node('input', 'mtw-rt-input');
            search.type = 'search'; search.maxLength = 200;
            search.id = 'mtw-rt-search-' + (++uid);
            search.placeholder = 'Type a heading or keyword…';
            label.htmlFor = search.id;
            body.appendChild(label); body.appendChild(search);
            resultCount = node('p', 'mtw-rt-note');
            resultCount.setAttribute('role', 'status');
            body.appendChild(resultCount);
            var nav = node('nav'); nav.setAttribute('aria-label', 'Article section finder');
            list = node('ul', 'mtw-rt-sections'); nav.appendChild(list); body.appendChild(nav);
            search.addEventListener('input', filterSections);
        }
        if (enabled('bookmarks')) { savedArea = node('div', 'mtw-rt-saved'); body.appendChild(savedArea); }
        status = node('p', 'mtw-rt-note'); status.setAttribute('role', 'status'); body.appendChild(status);
        root.insertBefore(panel, root.firstChild);
        panel.addEventListener('toggle', function () { if (panel.open) { rebuildSections(); } });
        rebuildSections();
    }

    /* [MTW-JS-014] Safe row filtering: native rows and table sorting stay in place. */
    function filterRows(table) {
        if (table.closest('.mtw-no-filter,.portable-infobox,.navbox,.mtw-lineage,.mtw-lineage__table,table table') ||
            table.querySelector('table')) { return []; }
        var rows = [], grouped = false;
        Array.prototype.some.call(table.tBodies, function (body) {
            return Array.prototype.some.call(body.rows, function (row) {
                if (!row.querySelector('td')) {
                    grouped = grouped || (rows.length > 0 && row.cells.length > 0);
                } else if (!row.hidden && row.getAttribute('aria-hidden') !== 'true' &&
                        getComputedStyle(row).display !== 'none') {
                    grouped = Array.prototype.some.call(row.cells, function (cell) {
                        return cell.rowSpan !== 1 || cell.colSpan !== 1;
                    });
                    rows.push(row);
                }
                return grouped || rows.length > maxRows;
            });
        });
        var threshold = table.classList.contains('mtw-filterable') ? 3 : minRows;
        return grouped || rows.length < threshold || rows.length > maxRows ? [] : rows;
    }

    function initTables() {
        if (!enabled('tableFilters')) { return; }
        root.querySelectorAll('table.sortable,table.mtw-filterable').forEach(function (table) {
            var state = tableStates.get(table);
            if (state) { state.refresh(); return; }
            var rows = filterRows(table);
            if (!rows.length) { return; }
            var bar = node('div', 'mtw-rt-filter mtw-no-preview');
            var label = node('label', 'mtw-rt-label', 'Filter table');
            var input = node('input', 'mtw-rt-input');
            input.type = 'search'; input.maxLength = 200; input.placeholder = 'Type to filter rows…';
            input.id = 'mtw-rt-table-' + (++uid); label.htmlFor = input.id;
            var clear = button('Clear');
            var count = node('span', 'mtw-rt-note'); count.setAttribute('role', 'status');
            if (table.caption) {
                input.setAttribute('aria-label', 'Filter table: ' + cleanText(table.caption));
            }
            [label, input, clear, count].forEach(function (n) { bar.appendChild(n); });
            var texts = new WeakMap(), timer, frame;
            function apply() {
                var terms = fold(input.value).split(' ').filter(Boolean), shown = 0;
                rows.forEach(function (row) {
                    var text = texts.get(row);
                    if (terms.length && text === undefined) {
                        text = Array.prototype.map.call(row.cells, function (cell) { return fold(cleanText(cell)); }).join(' ');
                        texts.set(row, text);
                    }
                    var match = terms.every(function (term) { return text.indexOf(term) !== -1; });
                    if (match) { row.removeAttribute('data-mtw-rt-filtered'); shown++; }
                    else { row.setAttribute('data-mtw-rt-filtered', '1'); }
                });
                count.textContent = shown + ' of ' + rows.length + ' rows';
            }
            function refreshRows() {
                // Restore our own rows before checking native visibility, grouping and merge spans.
                rows.forEach(function (row) { row.removeAttribute('data-mtw-rt-filtered'); });
                rows = filterRows(table);
                texts = new WeakMap();
                bar.hidden = !rows.length;
                if (table.parentNode && table.previousElementSibling !== bar) {
                    table.parentNode.insertBefore(bar, table);
                }
                apply();
            }
            function scheduleRows() {
                if (frame) { return; }
                frame = requestAnimationFrame(function () { frame = null; refreshRows(); });
            }
            input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(apply, 100); });
            clear.addEventListener('click', function () { clearTimeout(timer); input.value = ''; apply(); input.focus(); });
            table.parentNode.insertBefore(bar, table);
            tableStates.set(table, {refresh: scheduleRows});
            if (window.MutationObserver) {
                new MutationObserver(scheduleRows).observe(table, {childList: true, subtree: true, characterData: true,
                    attributes: true, attributeFilter: ['class', 'hidden', 'aria-hidden', 'rowspan', 'colspan']});
            }
            apply();
        });
    }

    /* [MTW-JS-015] Copy blocks; denied clipboard permission falls back to selection. */
    function initCopy() {
        if (!enabled('copyCode')) { return; }
        root.querySelectorAll('pre').forEach(function (pre) {
            if (pre.dataset.mtwRtCopy || pre.closest('.mtw-no-copy,.mw-editform,[contenteditable="true"]')) { return; }
            var host = pre.closest('.mw-highlight,.syntaxhighlight') || pre;
            if (host.querySelector('.copycodebutton,.copy-code-button,.mw-highlight-copy-button,[data-copy-code]') ||
                (host.previousElementSibling && host.previousElementSibling.classList.contains('mtw-rt-copybar'))) { return; }
            pre.dataset.mtwRtCopy = '1';
            var bar = node('div', 'mtw-rt-copybar');
            var b = button('Copy text'); b.setAttribute('aria-label', 'Copy this code or preformatted text block');
            var message = node('span', 'mtw-rt-note'); message.setAttribute('role', 'status');
            bar.appendChild(b); bar.appendChild(message); host.parentNode.insertBefore(bar, host);
            function selectFallback(text) {
                var selection = window.getSelection();
                if (selection && text === pre.textContent) {
                    var range = document.createRange();
                    range.selectNodeContents(pre); selection.removeAllRanges(); selection.addRange(range);
                } else {
                    var field = bar.querySelector('textarea');
                    if (!field) {
                        field = node('textarea', 'mtw-rt-input');
                        field.readOnly = true; field.rows = 3;
                        field.setAttribute('aria-label', 'Text to copy');
                        bar.appendChild(field);
                    }
                    field.value = text; field.focus(); field.select();
                }
                message.textContent = 'Text selected. Use your browser’s Copy command.';
            }
            b.addEventListener('click', function () {
                if (!validView()) { return; }
                var clone = pre.cloneNode(true);
                clone.querySelectorAll('.linenos,.linenodiv,button,script,style').forEach(function (n) { n.remove(); });
                clone.querySelectorAll('br').forEach(function (br) { br.replaceWith('\n'); });
                var text = clone.textContent;
                if (!navigator.clipboard || !navigator.clipboard.writeText) { selectFallback(text); return; }
                b.disabled = true;
                var request;
                try { request = navigator.clipboard.writeText(text); }
                catch (ignore) { b.disabled = false; selectFallback(text); return; }
                Promise.resolve(request).then(function () {
                    message.textContent = 'Copied.';
                    var fallback = bar.querySelector('textarea');
                    if (fallback) { fallback.remove(); }
                }, function () { selectFallback(text); })
                    .then(function () { b.disabled = false; });
            });
        });
    }

    /* [MTW-JS-STYLES] Scoped styles: included here; no Common.css edit required. */
    function installStyles() {
        if (document.getElementById('mtw-rt-styles')) { return; }
        var style = node('style'); style.id = 'mtw-rt-styles';
        style.textContent = [
            '.mtw-rt-panel,.mtw-rt-filter,.mtw-rt-copybar{box-sizing:border-box;color:#eee7e9;background:#1b1319;border:1px solid #69404e;border-radius:8px;font:14px/1.5 Arial,sans-serif;max-width:100%;clear:both}',
            '.mtw-rt-panel{margin:0 0 18px}.mtw-rt-panel>summary{cursor:pointer;padding:11px 14px;color:#e9c68b;font-weight:bold;min-height:44px;box-sizing:border-box}.mtw-rt-body{padding:0 14px 12px}',
            '.mtw-rt-label{display:block;color:#efc5d1;font-weight:bold}.mtw-rt-input{box-sizing:border-box;min-width:0;width:100%;max-width:100%;min-height:42px;padding:8px 10px;border:1px solid #8c596c;border-radius:5px;background:#100d10;color:#fff;font:inherit}.mtw-rt-input::placeholder{color:#c0aab4}',
            '.mtw-rt-note{font:12px/1.5 Arial,sans-serif;color:#d1bac6;margin:5px 0}.mtw-rt-note:empty{display:none}',
            '.mtw-rt-panel ul.mtw-rt-sections{list-style:none!important;padding:0!important;margin:8px 0!important;max-height:320px;overflow:auto;overscroll-behavior:contain}.mtw-rt-panel .mtw-rt-sections li{margin:0;padding:0}.mtw-rt-panel .mtw-rt-sections a{display:block;padding:8px;color:#ecd9e5!important;overflow-wrap:anywhere;text-decoration:none}.mtw-rt-panel .mtw-rt-sections .mtw-rt-subsection a{padding-left:24px;font-size:13px}.mtw-rt-panel .mtw-rt-sections a:hover{background:#392532}',
            '.mtw-rt-panel [hidden],.mtw-rt-filter[hidden]{display:none!important}.mtw-rt-saved{border-top:1px solid #69404e;margin-top:10px;padding-top:10px;overflow-wrap:anywhere}.mtw-rt-saved a{color:#e9c68b!important}.mtw-rt-saved button{margin-left:8px}',
            '.mtw-rt-button,.mtw-rt-bookmark{box-sizing:border-box;cursor:pointer;border:1px solid #916378;border-radius:5px;background:#392333;color:#f9eaf3;font:13px/1.3 Arial,sans-serif;padding:8px 12px;min-height:36px;vertical-align:middle}.mtw-rt-button:hover,.mtw-rt-bookmark:hover{background:#513347}.mtw-rt-button:disabled{cursor:wait;opacity:.6}',
            '.mtw-rt-bookmark{margin-left:8px;padding:4px 8px;font-size:20px;min-width:36px}.mtw-rt-bookmark[aria-pressed="true"]{color:#f5d28b;border-color:#c9a261}',
            '.mtw-rt-button:focus-visible,.mtw-rt-bookmark:focus-visible,.mtw-rt-input:focus-visible,.mtw-rt-panel summary:focus-visible,.mtw-rt-panel a:focus-visible{outline:2px solid #d4a9ff;outline-offset:3px}',
            '.mtw-rt-filter{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;margin:14px 0 5px}.mtw-rt-filter .mtw-rt-input{flex:1 1 180px;width:auto}.mtw-rt-filter .mtw-rt-note{white-space:nowrap}',
            '@media screen{html:not(.ve-activated):not(.ve-active) body:not(.ve-activated):not(.ve-active) tr[data-mtw-rt-filtered="1"]{display:none!important}}.mtw-rt-copybar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:6px 9px;margin:8px 0 0}',
            ':is(.ve-activated,.ve-active) :is(.mtw-rt-panel,.mtw-rt-filter,.mtw-rt-copybar,.mtw-rt-bookmark){display:none!important}',
            '@media(max-width:600px){.mtw-rt-button,.mtw-rt-bookmark{min-height:44px}.mtw-rt-bookmark{min-width:44px}.mtw-rt-panel .mtw-rt-sections a{padding-top:11px;padding-bottom:11px}.mtw-rt-filter .mtw-rt-label{flex-basis:100%}}',
            '@media print{.mtw-rt-panel,.mtw-rt-bookmark,.mtw-rt-filter,.mtw-rt-copybar{display:none!important}}'
        ].join('\n');
        document.head.appendChild(style);
    }
    function refresh() {
        if (!validView()) { return; }
        var next = document.querySelector('.page-content .mw-parser-output') || document.querySelector('.mw-parser-output');
        if (!next || next.querySelector('.mtw-no-reader-tools') || next.classList.contains('mtw-no-reader-tools')) { return; }
        if (root !== next) {
            if (panel && panel.isConnected) { panel.remove(); }
            panel = status = search = list = resultCount = savedArea = null;
            entries = []; root = next;
        }
        installStyles();
        [initPanel, initTables, initCopy].forEach(function (fn) {
            try { fn(); } catch (error) { console.warn('[MTW Reader Tools]', error); }
        });
    }
    function start() {
        refresh();
        if (mw.hook) { mw.hook('wikipage.content').add(refresh); }
        window.addEventListener('storage', function (event) { if (event.key === key || event.key === null) { updateSaved(); } });
        // Refresh the list when the reader opens the panel after changing article tabs.
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start, { once: true }); }
    else { start(); }
}(window, document, window.mw));

/* ============================================================================
 * [MTW-JS-018] READING TIME / [MTW-JS-019] READER DISPLAY PREFERENCES
 * Custom local modules for MediaWiki:Common.js, not Dev Wiki imports.
 * Estimate: visible prose at 220 words/minute; excludes tables and references.
 * Display: original / 110% / 120% / 130% text, optional relaxed line spacing.
 * Preferences are saved on this browser; Reset restores the wiki's typography.
 * Only prose is styled. Infoboxes, tables, menus and page layouts are excluded.
 * Configure window.MTWExtraReaderConfig above; page opt-out: mtw-no-reader-tools.
 * ============================================================================ */
(function (window, document, mw) {
    'use strict';
    if (!mw || !mw.config || window.__mtwExtraReaderLoaded) { return; }
    window.__mtwExtraReaderLoaded = true;
    var config = window.MTWExtraReaderConfig || {};
    var key = 'mtw.reader.display.v1:' + String(mw.config.get('wgDBname') || location.host);
    var excluded = '.portable-infobox,.infobox,.toc,.navbox,.gallery,.wikia-gallery,.wikia-gallery-slideshow,.wikia-slideshow,.mtw-poll-archive,.mtw-lineage,table,pre,.references,.reflist,.mw-references-wrap,.mtw-rt-panel,.mtw-rt-filter,.mtw-rt-copybar,.mtw-rdisplay-panel,.mtw-rdisplay-display,.mtw-rdisplay-note,.mtw-reference-finder,.mtw-original-tools,.mtw-no-reader-tools,.mtw-no-reader-display,.spoiler,.spoilerblur,.spoiler-blur,[contenteditable="true"]';
    var prefs = readPrefs(), currentRoot, metricFrame;
    function normalPrefs(value) {
        value = value || {};
        return { size: [100, 110, 120, 130].indexOf(value.size) !== -1 ? value.size : 100, relaxed: value.relaxed === true };
    }
    function readPrefs() {
        try { return normalPrefs(JSON.parse(window.localStorage.getItem(key) || '{}')); }
        catch (ignore) { return normalPrefs({}); }
    }
    function eligible() {
        var params = new URLSearchParams(location.search);
        return mw.config.get('wgAction') === 'view' && mw.config.get('wgNamespaceNumber') === 0 &&
            !mw.config.get('wgIsMainPage') && !document.body.closest('.ve-activated,.ve-active') &&
            !params.has('diff') && !params.has('oldid') && !params.has('veaction');
    }
    function make(tag, cls, text) {
        var n = document.createElement(tag); n.className = cls || '';
        if (text !== undefined) { n.textContent = text; }
        return n;
    }
    function prose(root) {
        return Array.prototype.filter.call(root.querySelectorAll('p,li'), function (n) {
            return !n.closest(excluded) && n.textContent.trim();
        });
    }
    function wordCount(root) {
        // Count each text node once, joining inline markup that splits a word.
        var words = 0, chunks = [];
        function finishRun() {
            var text = chunks.join('').trim();
            if (text) { words += text.split(/\s+/).length; }
            chunks = [];
        }
        function visit(element, inProse) {
            var block = element.matches('p,li,br,div,ul,ol,dl,blockquote');
            if (element.matches(excluded + ',sup.reference,button,script,style,[hidden],[aria-hidden="true"],details:not([open])')) { return; }
            var style = getComputedStyle(element);
            if (style.display === 'none' || style.visibility === 'hidden') { return; }
            if (block) { finishRun(); }
            var countText = inProse || element.matches('p,li');
            for (var child = element.firstChild; child; child = child.nextSibling) {
                if (child.nodeType === 3) {
                    if (countText) { chunks.push(child.nodeValue); }
                } else if (child.nodeType === 1) { visit(child, countText); }
            }
            if (block) { finishRun(); }
        }
        visit(root, false);
        finishRun();
        return words;
    }
    function apply(root) {
        // Remove this tool's overrides before measuring inherited font sizes.
        root.querySelectorAll('.mtw-rdisplay-sized,.mtw-rdisplay-relaxed').forEach(function (n) {
            n.classList.remove('mtw-rdisplay-sized', 'mtw-rdisplay-relaxed');
            n.style.removeProperty('--mtw-rdisplay-size');
            delete n.dataset.mtwRxBase;
        });
        if (prefs.size === 100 && !prefs.relaxed) { return; }
        var items = prose(root);
        var sizes = prefs.size === 100 ? [] : items.map(function (n) {
            return parseFloat(getComputedStyle(n).fontSize);
        });
        items.forEach(function (n, index) {
            var size = sizes[index];
            if (isFinite(size) && size > 0) {
                n.dataset.mtwRxBase = String(size);
                n.style.setProperty('--mtw-rdisplay-size', String(size * prefs.size / 100) + 'px');
                n.classList.add('mtw-rdisplay-sized');
            }
            if (prefs.relaxed) { n.classList.add('mtw-rdisplay-relaxed'); }
        });
    }
    function installStyles() {
        if (document.getElementById('mtw-rdisplay-styles')) { return; }
        var style = make('style'); style.id = 'mtw-rdisplay-styles';
        style.textContent = '.mtw-rdisplay-panel{margin:0 0 18px;padding:0;border:1px solid #69404e;border-radius:8px;background:#1b1319;color:#eee7e9;clear:both;box-sizing:border-box;max-width:100%}.mtw-rdisplay-panel>summary{padding:11px 14px;cursor:pointer;color:#e9c68b;font:700 14px/1.5 Arial,sans-serif}.mtw-rdisplay-panel>.mtw-rdisplay-body{padding:0 14px 12px}.mtw-rdisplay-display{display:flex;flex-wrap:wrap;align-items:center;gap:10px;border-top:1px solid #69404e;margin-top:10px;padding-top:10px;font:14px/1.5 Arial,sans-serif}.mtw-rdisplay-display label{display:flex;align-items:center;gap:6px}.mtw-rdisplay-select,.mtw-rdisplay-reset{font:inherit;min-height:44px;padding:6px 9px;background:#392333;color:#f9eaf3;border:1px solid #916378;border-radius:5px;max-width:100%}.mtw-rdisplay-reset{cursor:pointer}.mtw-rdisplay-display :focus-visible{outline:2px solid #d4a9ff;outline-offset:3px}.mtw-rdisplay-note{font:12px/1.5 Arial,sans-serif;color:#d1bac6;margin:6px 0}.mtw-rdisplay-note:empty{display:none}.mw-parser-output .mtw-rdisplay-sized{font-size:var(--mtw-rdisplay-size)!important}.mw-parser-output .mtw-rdisplay-relaxed{line-height:1.9!important}:is(.ve-activated,.ve-active) :is(.mtw-rdisplay-panel,.mtw-rdisplay-display,.mtw-rdisplay-note){display:none!important}@media print{.mtw-rdisplay-panel,.mtw-rdisplay-display,.mtw-rdisplay-note{display:none!important}}';
        document.head.appendChild(style);
    }
    function updateMetric(root) {
        var metric = root.querySelector('.mtw-rdisplay-time');
        if (!metric || !metric.closest('details[open]')) { return; }
        var count = wordCount(root);
        metric.textContent = count ? 'Approx. ' + Math.max(1, Math.ceil(count / 220)) + ' min read · visible article text' : '';
    }
    function scheduleMetric() {
        if (metricFrame || !currentRoot || !currentRoot.querySelector('.mtw-rt-panel[open],.mtw-rdisplay-panel[open]')) { return; }
        metricFrame = requestAnimationFrame(function () {
            metricFrame = null;
            if (currentRoot && currentRoot.isConnected) { updateMetric(currentRoot); }
        });
    }
    function displayControls(root, container) {
        var controls = make('div', 'mtw-rdisplay-display mtw-no-preview');
        var label = make('label', '', 'Text size');
        var select = make('select', 'mtw-rdisplay-select');
        [100, 110, 120, 130].forEach(function (size) {
            var option = make('option', '', size === 100 ? 'Original' : size + '%');
            option.value = String(size); select.appendChild(option);
        });
        select.value = String(prefs.size); label.appendChild(select); controls.appendChild(label);
        var spacingLabel = make('label', '', 'Relaxed spacing');
        var spacing = make('input'); spacing.type = 'checkbox'; spacing.checked = prefs.relaxed;
        spacingLabel.insertBefore(spacing, spacingLabel.firstChild); controls.appendChild(spacingLabel);
        var reset = make('button', 'mtw-rdisplay-reset', 'Reset'); reset.type = 'button'; controls.appendChild(reset);
        var status = make('p', 'mtw-rdisplay-note'); status.setAttribute('role', 'status');
        controls.appendChild(status); container.appendChild(controls);
        function change() {
            if (!eligible()) { return; }
            prefs = normalPrefs({size:Number(select.value),relaxed:spacing.checked}); apply(root);
            try { window.localStorage.setItem(key, JSON.stringify(prefs)); status.textContent = 'Reading preferences saved on this browser.'; }
            catch (ignore) { status.textContent = 'Applied for this page. Browser storage is unavailable.'; }
        }
        select.addEventListener('change', change); spacing.addEventListener('change', change);
        reset.addEventListener('click', function () { select.value = '100'; spacing.checked = false; change(); });
    }
    function refresh() {
        if (!eligible() || (config.readingTime === false && config.displayControls === false)) { return; }
        var root = document.querySelector('.page-content .mw-parser-output') || document.querySelector('.mw-parser-output');
        if (!root || root.classList.contains('mtw-no-reader-tools') || root.querySelector('.mtw-no-reader-tools')) { return; }
        currentRoot = root;
        var container = root.querySelector('.mtw-rt-panel .mtw-rt-body') || root.querySelector('.mtw-rdisplay-panel .mtw-rdisplay-body');
        if (container && container.classList.contains('mtw-rt-body')) {
            var previous = root.querySelector('.mtw-rdisplay-panel');
            if (previous) { previous.remove(); }
        }
        if (!container) {
            var panel = make('details', 'mtw-rdisplay-panel mtw-no-preview');
            panel.appendChild(make('summary', '', 'Reader tools'));
            container = make('div', 'mtw-rdisplay-body'); panel.appendChild(container); root.insertBefore(panel, root.firstChild);
        }
        installStyles();
        if (config.readingTime !== false) {
            var metric = container.querySelector('.mtw-rdisplay-time');
            if (!metric) { metric = make('p', 'mtw-rdisplay-time mtw-rdisplay-note'); container.insertBefore(metric, container.firstChild); }
            scheduleMetric();
        }
        if (config.displayControls !== false) {
            if (!container.querySelector('.mtw-rdisplay-display')) { displayControls(root, container); }
            apply(root);
        }
        if (!root.dataset.mtwRxEvents) {
            root.dataset.mtwRxEvents = '1';
            root.addEventListener('toggle', scheduleMetric, true);
            root.addEventListener('click', function (e) {
                if (e.target.closest && e.target.closest('.mw-collapsible-toggle,.wds-tab,.tabbernav a,[role="tab"]')) {
                    scheduleMetric();
                }
            });
        }
    }
    function start() {
        refresh();
        if (mw.hook) { mw.hook('wikipage.content').add(refresh); }
    }
    window.addEventListener('storage', function (event) {
        if ((event.key !== key && event.key !== null) || config.displayControls === false || !eligible() || !currentRoot || !currentRoot.isConnected) { return; }
        prefs = readPrefs();
        var controls = currentRoot.querySelector('.mtw-rdisplay-display');
        if (controls) {
            controls.querySelector('select').value = String(prefs.size);
            controls.querySelector('input[type="checkbox"]').checked = prefs.relaxed;
        }
        apply(currentRoot);
    });
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start, {once:true}); }
    else { start(); }
}(window, document, window.mw));

/* ============================================================================
 * [MTW-JS-021–023] REFERENCE FINDER / ORIGINAL IMAGES / ANCHOR RECOVERY
 * Local enhancements. No additional external scripts or Common.css required.
 * Reference search creates a separate result list, never filters/renumbers refs.
 * Original image links use imageinfo from this wiki only and retain file credits.
 * Linked sections and citation backlinks use existing disclosure and tab controls.
 * ============================================================================ */
(function (window, document, mw) {
    'use strict';
    if (!mw || !mw.config || window.__mtwPageToolsLoaded) { return; }
    window.__mtwPageToolsLoaded = true;
    var config = window.MTWPageToolsConfig || {};
    var root = null, referencePanel = null, referenceInput = null, results = null;
    var referenceStatus = null, referenceTimer = null, sequence = 0;
    var originalObserver = null, observedRoot = null, originalFrame = null;
    var galleryHosts = '.wikia-slideshow,.gallerybox,.wikia-gallery-item';
    var spoilers = '.spoiler,.spoiler-blur,.spoilerblur,.mtw-spoiler,[data-spoiler]';
    var referenceIndex = null, recoveryId = 0, openingControl = false;
    var pendingHosts = new Set(), initialHash = location.hash;
    var imageCache = new Map();
    var apiPromise = null;
    function readerView() {
        var params = new URLSearchParams(location.search);
        return mw.config.get('wgAction') === 'view' && [0, 4, 10, 12].indexOf(mw.config.get('wgNamespaceNumber')) !== -1 &&
            document.body && !document.body.classList.contains('ve-activated') &&
            !params.has('diff') && !params.has('veaction');
    }
    function eligible() {
        return readerView() && mw.config.get('wgNamespaceNumber') === 0;
    }
    function element(tag, cls, text) {
        var n = document.createElement(tag);
        n.className = cls || '';
        if (text !== undefined) { n.textContent = text; }
        return n;
    }
    function fold(text) {
        text = String(text || '').toLowerCase();
        if (text.normalize) { text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
        return text.replace(/\s+/g, ' ').trim();
    }
    function installStyles() {
        if (document.getElementById('mtw-page-tools-style')) { return; }
        var style = element('style'); style.id = 'mtw-page-tools-style';
        style.textContent = [
            '.mtw-reference-finder{clear:both;box-sizing:border-box;margin:12px 0;padding:12px;border:1px solid #69404e;border-radius:8px;background:#1b1319;color:#eee7e9}',
            '.mtw-reference-finder>summary{cursor:pointer;color:#e9c68b;font-weight:bold;min-height:32px}',
            '.mtw-page-search{box-sizing:border-box;display:block;width:100%;margin-top:8px;min-height:44px;padding:8px;border:1px solid #916378;border-radius:5px;background:#100d10;color:#fff;font:inherit}',
            '.mtw-reference-results{max-height:320px;overflow:auto;overscroll-behavior:contain}.mtw-reference-results li{margin:8px 0;overflow-wrap:anywhere}.mtw-reference-results a{color:#ecd9e5!important}',
            '.mtw-page-status{font-size:13px;line-height:1.5;overflow-wrap:anywhere}.mtw-original-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;max-width:100%;margin:6px 0;font-size:12px}',
            '.mtw-page-button{cursor:pointer;min-height:36px;padding:6px 10px;border:1px solid #916378;border-radius:5px;background:#392333;color:#f9eaf3;font:inherit}.mtw-page-button:disabled{opacity:.6;cursor:wait}',
            '.mtw-original-tools a{overflow-wrap:anywhere}.mtw-original-tools [hidden]{display:none!important}',
            '.mtw-page-button:focus-visible,.mtw-page-search:focus-visible,.mtw-reference-finder summary:focus-visible{outline:2px solid #d4a9ff;outline-offset:3px}',
            'body.ve-activated .mtw-reference-finder,body.ve-activated .mtw-original-tools{display:none!important}',
            '@media(prefers-reduced-motion:reduce){#mtw-character-float,#mtw-hover-preview,.mtw-family-header-seal{transition:none!important;animation:none!important}}',
            '@media print{.mtw-reference-finder,.mtw-original-tools,#mtw-reading-progress,#mtw-back-to-top,#mtw-hover-preview,#mtw-character-float,.mtw-section-link{display:none!important}}'
        ].join('\n');
        document.head.appendChild(style);
    }
    function referenceEntries() {
        if (referenceIndex) { return referenceIndex; }
        referenceIndex = [];
        root.querySelectorAll('li[id^="cite_note"]').forEach(function (note) {
            if (note.closest(spoilers)) { return; }
            var source = note.querySelector('.reference-text,.mw-reference-text') || note;
            if (source.querySelector(spoilers)) {
                source = source.cloneNode(true);
                source.querySelectorAll(spoilers).forEach(function (n) { n.remove(); });
            }
            var text = source.textContent.replace(/\s+/g, ' ').trim();
            // Reuse the inline citation label, including named groups. List position
            // alone is ambiguous when the page has several independent reference lists.
            var backlink = note.querySelector('a[href^="#cite_ref"]');
            var marker = backlink && hashTarget(backlink.hash);
            var label = marker && marker.querySelector('.mw-reflink-text,a[href*="#cite_note"]');
            var prefix = label ? label.textContent.trim() : '';
            var sources = [];
            source.querySelectorAll('a[href]').forEach(function (link) {
                try {
                    var url = new URL(link.href, location.href);
                    if (/^https?:$/.test(url.protocol) && url.origin !== location.origin) {
                        sources.push(url.hostname);
                    }
                    if (link.title) { sources.push(link.title); }
                } catch (ignore) {}
            });
            referenceIndex.push({note:note, text:text, prefix:prefix, folded:fold(text + ' ' + sources.join(' '))});
        });
        return referenceIndex;
    }
    function searchReferences() {
        if (!eligible() || !root || !results) { return; }
        results.replaceChildren();
        var query = fold(referenceInput.value), notes = referenceEntries();
        if (!query) {
            referenceStatus.textContent = notes.length + ' references. Search by chapter, source or title.';
            return;
        }
        var terms = query.split(' ');
        var chapter = /^(?:ch(?:apter)?\.?\s*)?(\d+)$/.exec(query);
        var number = chapter && new RegExp('(?:^|[^0-9])' + chapter[1] + '(?![0-9])');
        var matches = 0, limit = 50;
        var fragment = document.createDocumentFragment();
        notes.forEach(function (entry) {
            if (number ? !number.test(entry.folded) : !terms.every(function (term) {
                return entry.folded.indexOf(term) !== -1;
            })) { return; }
            matches++;
            if (matches > limit) { return; }
            var li = element('li');
            var link = element('a', '', (entry.prefix ? entry.prefix + ' ' : '') + entry.text);
            link.href = '#' + encodeURIComponent(entry.note.id);
            li.appendChild(link); fragment.appendChild(li);
        });
        results.appendChild(fragment);
        referenceStatus.textContent = matches + ' matching reference' + (matches === 1 ? '' : 's') +
            (matches > limit ? ' · first ' + limit + ' shown; refine your search.' : '.');
    }
    function initReferences() {
        if (config.referenceSearch === false) { return; }
        var first = root.querySelector('li[id^="cite_note"]');
        if (!first) {
            if (referencePanel && referencePanel.isConnected) { referencePanel.remove(); }
            referencePanel = null;
            return;
        }
        if (referencePanel && root.contains(referencePanel)) {
            if (referencePanel.open) { searchReferences(); }
            return;
        }
        var container = first.closest('.mw-references-wrap,.reflist') || first.closest('ol');
        if (!container) { return; }
        referencePanel = element('details', 'mtw-reference-finder mtw-no-preview');
        referencePanel.appendChild(element('summary', '', 'Find a reference'));
        var label = element('label', '', 'Chapter number, source or title');
        referenceInput = element('input', 'mtw-page-search'); referenceInput.type = 'search';
        referenceInput.maxLength = 200; referenceInput.id = 'mtw-reference-query-' + (++sequence);
        label.htmlFor = referenceInput.id;
        referenceStatus = element('p', 'mtw-page-status'); referenceStatus.setAttribute('role', 'status');
        results = element('ul', 'mtw-reference-results');
        referencePanel.appendChild(label); referencePanel.appendChild(referenceInput);
        referencePanel.appendChild(referenceStatus); referencePanel.appendChild(results);
        container.parentNode.insertBefore(referencePanel, container);
        referenceInput.addEventListener('input', function () {
            clearTimeout(referenceTimer); referenceTimer = setTimeout(searchReferences, 120);
        });
        referencePanel.addEventListener('toggle', function () {
            if (this.open) { referenceIndex = null; searchReferences(); }
        });
    }
    function imageTitle(img) {
        if (!img) { return ''; }
        var name = img.getAttribute('data-image-name');
        if (name) { return /^(File|Image):/i.test(name) ? name : 'File:' + name; }
        var anchor = img.closest('a[href]');
        if (!anchor) { return ''; }
        try {
            var url = new URL(anchor.href, location.href);
            if (url.origin !== location.origin) { return ''; }
            var title = url.searchParams.get('title') ||
                (url.pathname.indexOf('/wiki/') === 0 ? decodeURIComponent(url.pathname.slice(6)) : '');
            return /^(File|Image):/i.test(title) ? title.replace(/_/g, ' ') : '';
        } catch (ignore) { return ''; }
    }
    function fileInfo(title) {
        if (imageCache.has(title)) { return imageCache.get(title); }
        if (!apiPromise) {
            apiPromise = Promise.resolve().then(function () {
                return mw.loader.using('mediawiki.api');
            }).then(function () {
                return new mw.Api();
            }).catch(function (error) { apiPromise = null; throw error; });
        }
        var request = apiPromise.then(function (api) {
            return api.get({action:'query', format:'json', titles:title, redirects:1,
                prop:'imageinfo', iiprop:'url|size'});
        }).then(function (data) {
            var pages = data && data.query && data.query.pages;
            var page = pages && pages[Object.keys(pages)[0]];
            var info = page && page.imageinfo && page.imageinfo[0];
            if (!info || !info.url || new URL(info.url).protocol !== 'https:') {
                throw new Error('Original file unavailable');
            }
            return info;
        }).catch(function (error) { if (imageCache.get(title) === request) { imageCache.delete(title); } throw error; });
        imageCache.set(title, request);
        if (imageCache.size > 80) { imageCache.delete(imageCache.keys().next().value); }
        return request;
    }
    function currentImage(host) {
        var slides = host.querySelector('.wikia-slideshow-images');
        var images = (slides || host).querySelectorAll('img');
        return Array.prototype.find.call(images, function (img) {
            if (!imageTitle(img) || img.closest(spoilers + ',.mtw-no-original,[hidden],[aria-hidden="true"]')) { return false; }
            var slide = slides && img.closest('.wikia-slideshow-images > li');
            var style = getComputedStyle(slide || img);
            return img.getClientRects().length && style.display !== 'none' &&
                style.visibility !== 'hidden' && Number(style.opacity) > 0;
        }) || null;
    }
    function initOriginal(host) {
        if (host.dataset.mtwOriginalReady || host.closest(spoilers + ',.mtw-home-characters,.mtw-no-original') ||
            (!host.matches('.wikia-slideshow') && host.closest('.wikia-slideshow')) ||
            !host.querySelector('img')) { return; }
        host.dataset.mtwOriginalReady = '1';
        var bar = element('div', 'mtw-original-tools mtw-no-preview');
        var button = element('button', 'mtw-page-button', 'Original image'); button.type = 'button';
        var status = element('span', 'mtw-page-status'); status.setAttribute('role', 'status');
        var link = element('a', '', 'Open original'); link.target = '_blank'; link.rel = 'noopener'; link.hidden = true;
        bar.appendChild(button); bar.appendChild(status); bar.appendChild(link);
        var caption = host.querySelector('.gallerytext,.caption,.wikia-gallery-caption');
        (host.matches('.wikia-slideshow') ? host : caption || host).appendChild(bar);
        var resultObserver = null;
        function reset() {
            if (resultObserver) { resultObserver.disconnect(); resultObserver = null; }
            link.hidden = true; link.removeAttribute('href'); status.textContent = '';
        }
        button.addEventListener('click', function () {
            if (!eligible()) { return; }
            reset();
            var title = imageTitle(currentImage(host));
            if (!title) { status.textContent = 'Use the image’s file-page link to view its original.'; return; }
            button.disabled = true; status.textContent = 'Looking up original…';
            fileInfo(title).then(function (info) {
                if (!bar.isConnected || imageTitle(currentImage(host)) !== title) { reset(); return; }
                link.href = info.url; link.hidden = false;
                link.textContent = 'Open original: ' + title.replace(/^(File|Image):/i, '');
                status.textContent = info.width && info.height ? info.width + ' × ' + info.height : '';
                var slides = host.querySelector('.wikia-slideshow-images');
                if (slides && window.MutationObserver) {
                    resultObserver = new MutationObserver(function () {
                        if (imageTitle(currentImage(host)) !== title) { reset(); }
                    });
                    resultObserver.observe(slides, {subtree:true, childList:true, attributes:true,
                        attributeFilter:['class','style','aria-hidden','hidden','data-image-name','src']});
                }
            }).catch(function () {
                status.textContent = 'Could not retrieve the original. Try again or open the file page.';
            }).then(function () { button.disabled = false; });
        });
    }
    function observeOriginals() {
        if (!window.MutationObserver || observedRoot === root) { return; }
        observedRoot = root;
        originalObserver = new MutationObserver(function (records) {
            if (!eligible()) { return; }
            records.forEach(function (record) {
                Array.from(record.addedNodes).forEach(function (added) {
                    if (added.nodeType !== 1 || added.closest('.mtw-original-tools')) { return; }
                    if (added.matches(galleryHosts)) { pendingHosts.add(added); }
                    added.querySelectorAll(galleryHosts).forEach(function (host) { pendingHosts.add(host); });
                    // A gallery may receive its first image after its shell was mounted.
                    var owner = added.closest(galleryHosts);
                    if (owner && !owner.dataset.mtwOriginalReady &&
                        (added.matches('img') || added.querySelector('img'))) { pendingHosts.add(owner); }
                });
            });
            if (!pendingHosts.size || originalFrame !== null) { return; }
            originalFrame = requestAnimationFrame(function () {
                originalFrame = null;
                pendingHosts.forEach(function (host) { if (root && root.contains(host)) { initOriginal(host); } });
                pendingHosts.clear();
            });
        });
        originalObserver.observe(root, {childList:true, subtree:true});
    }
    function hashTarget(hash) {
        if (!hash) { return null; }
        try { return document.getElementById(decodeURIComponent(hash.replace(/^#/, ''))); }
        catch (ignore) { return null; }
    }
    function controlClick(control) {
        if (!control) { return false; }
        // A tab label may be an anchor. Let native tab handlers run, then cancel
        // the synthetic link's default URL change so the article fragment survives.
        var a = control.closest('a[href]');
        if (a) {
            var url;
            try { url = new URL(a.href, location.href); } catch (ignore) { return false; }
            if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) { return false; }
        }
        function preserveHash(event) {
            if (a && a.contains(event.target)) { event.preventDefault(); }
        }
        openingControl = true;
        if (a) { window.addEventListener('click', preserveHash); }
        try { control.click(); } finally {
            if (a) { window.removeEventListener('click', preserveHash); }
            openingControl = false;
        }
        return true;
    }
    function openTab(panel) {
        var group = panel.parentElement, header, tabs, panels;
        if (group && group.matches('.tabber') && panel.matches('.wds-tab__content')) {
            if (panel.classList.contains('wds-is-current')) { return false; }
            header = group.querySelector(':scope > .wds-tabs__wrapper > .wds-tabs,:scope > .wds-tabs');
            if (!header) { return false; }
            panels = group.querySelectorAll(':scope > .wds-tab__content');
            tabs = header.querySelectorAll(':scope > .wds-tabs__tab');
        } else if (group && group.matches('.tabberlive') && panel.matches('.tabbertab.tabbertabhide')) {
            panels = group.querySelectorAll(':scope > .tabbertab');
            tabs = group.querySelectorAll(':scope > .tabbernav > li');
        } else if (panel.id && panel.matches('[role="tabpanel"]') &&
            (panel.hidden || panel.getAttribute('aria-hidden') === 'true' || !panel.getClientRects().length)) {
            group = panel.closest('.tabber,.tabberlive');
            if (!group) { return false; }
            var matched = Array.prototype.find.call(group.querySelectorAll('[role="tab"][aria-controls]'), function (t) {
                return t.closest('.tabber,.tabberlive') === group && t.getAttribute('aria-controls') === panel.id;
            });
            return !!matched && matched.getAttribute('aria-selected') !== 'true' && controlClick(matched);
        } else { return false; }
        if (tabs.length !== panels.length) { return false; }
        var tab = tabs[Array.prototype.indexOf.call(panels, panel)];
        return !!tab && controlClick(tab.querySelector('.wds-tabs__tab-label,button,a') || tab);
    }
    function openFold(fold) {
        var widget = window.jQuery && window.jQuery(fold).data('mw-collapsible');
        if (widget && typeof widget.expand === 'function') { widget.expand(); return true; }
        var toggle = Array.prototype.find.call(fold.querySelectorAll('.mw-collapsible-toggle'), function (n) {
            return n.closest('.mw-collapsible') === fold;
        });
        return controlClick(toggle);
    }
    // Some of the published archive's fragment IDs are empty markers immediately
    // before a section. Resolve them to the same native fold as an ID on the section.
    function archiveDestination(target) {
        if (target.matches('#ability-index > p > span[id]:only-child') && !target.textContent.trim()) {
            var next = target.parentElement.nextElementSibling;
            if (next && next.matches('.mtw-ability-section.mw-collapsible')) { return next; }
        }
        return target;
    }
    function revealAnchor(hash) {
        var visit = ++recoveryId;
        if (config.anchorRecovery === false || !readerView() || !root || !root.isConnected) { return; }
        var target = hashTarget(hash);
        if (!target || !root.contains(target) || target.closest(spoilers) ||
            root.matches('.mtw-no-reader-tools') || root.querySelector('.mtw-no-reader-tools')) { return; }
        target = archiveDestination(target);
        var changed = false, containers = [];
        // [MTW-JS-026] Clear the atlas search before opening a hidden destination.
        // The relationship module does not install a competing hashchange handler.
        var relationshipAtlas = target.closest('#relationship-atlas.mtw-rx');
        if (relationshipAtlas && relationshipAtlas.classList.contains('mtw-rx-enhanced')) {
            var filtered = relationshipAtlas.classList.contains('mtw-rx-searching');
            relationshipAtlas.dispatchEvent(new CustomEvent('mtw:relationships-reveal'));
            changed = filtered;
        }
        for (var p = target; p && p !== root; p = p.parentElement) { containers.push(p); }
        containers.reverse().forEach(function (parent) {
            if (parent.matches('details:not([open])')) { parent.open = true; changed = true; }
            else if (parent.matches('.mw-collapsible.mw-collapsed')) { changed = openFold(parent) || changed; }
            else if (parent.matches('.wds-tab__content,.tabbertab,[role="tabpanel"]')) { changed = openTab(parent) || changed; }
            else if (parent.matches('tr[data-mtw-rt-filtered="1"]')) {
                var table = parent.closest('table'), bar = table && table.previousElementSibling;
                if (bar && bar.matches('.mtw-rt-filter')) { changed = controlClick(bar.querySelector('button')) || changed; }
            }
        });
        if (!changed) { return; }
        // Wait for a native tab or collapsing animation to expose the destination.
        var attempts = 0;
        function scrollWhenVisible() {
            if (visit !== recoveryId || !target.isConnected) { return; }
            if (!target.getClientRects().length) {
                if (++attempts < 20) { requestAnimationFrame(scrollWhenVisible); }
                return;
            }
            target.scrollIntoView({block:'start', behavior:'auto'});
            if (document.activeElement && document.activeElement.closest('.mtw-rt-filter')) {
                var temp = !target.hasAttribute('tabindex') && target.tabIndex < 0;
                if (temp) { target.setAttribute('tabindex', '-1'); }
                target.focus({preventScroll:true});
                if (temp) { target.addEventListener('blur', function () { target.removeAttribute('tabindex'); }, {once:true}); }
            }
        }
        requestAnimationFrame(scrollWhenVisible);
    }
    function recoverInitialAnchor() {
        if (!initialHash || location.hash !== initialHash || !root) { return; }
        var target = hashTarget(initialHash);
        if (!target || !root.contains(target)) { return; }
        var dest = archiveDestination(target);
        var closed = 'details:not([open]),.mw-collapsible.mw-collapsed';
        if (dest.closest(closed) || !dest.getClientRects().length) { revealAnchor(initialHash); }
        // Keep the fragment pending until native collapsibles have been initialized.
        if (dest.getClientRects().length && !dest.closest(closed)) { initialHash = ''; }
    }
    function refresh() {
        var next = readerView() && (document.querySelector('.page-content .mw-parser-output') ||
            document.querySelector('.mw-parser-output'));
        if (next && (next.matches('.mtw-no-reader-tools') || next.querySelector('.mtw-no-reader-tools'))) { next = null; }
        var newRoot = root !== next;
        if (newRoot) {
            if (originalObserver) { originalObserver.disconnect(); }
            if (originalFrame !== null) { cancelAnimationFrame(originalFrame); }
            clearTimeout(referenceTimer);
            originalObserver = observedRoot = originalFrame = null; pendingHosts.clear();
            root = next; referencePanel = referenceInput = results = referenceStatus = null;
        }
        if (!root) { return; }
        referenceIndex = null;
        if (eligible()) {
            installStyles(); initReferences();
            if (config.originalImages !== false) {
                root.querySelectorAll(galleryHosts).forEach(initOriginal);
                observeOriginals();
            }
        }
        if (initialHash && location.hash === initialHash) {
            recoverInitialAnchor();
        } else if (newRoot && location.hash) { revealAnchor(location.hash); }
    }
    function start() {
        refresh();
        if (mw.hook) { mw.hook('wikipage.content').add(refresh); }
        if (config.anchorRecovery === false) { return; }
        // Fandom fires this hook after makeCollapsible attaches its native widget.
        if (mw.hook) { mw.hook('wikipage.collapsibleContent').add(recoverInitialAnchor); }
        if (initialHash && document.readyState !== 'complete') {
            window.addEventListener('load', recoverInitialAnchor, {once:true});
        }
        window.addEventListener('hashchange', function () {
            initialHash = ''; revealAnchor(location.hash);
        });
        document.addEventListener('click', function (event) {
            if (openingControl || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
                event.metaKey || event.shiftKey || event.altKey) { return; }
            var a = event.target.closest && event.target.closest('a[href]');
            if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) { return; }
            try {
                var url = new URL(a.href, location.href);
                if (url.origin === location.origin && url.pathname === location.pathname &&
                    url.search === location.search && url.hash === location.hash) { revealAnchor(url.hash); }
                // A different hash is handled once by hashchange, after native navigation.
            } catch (ignore) {}
        });
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start, {once:true}); }
    else { start(); }
}(window, document, window.mw));

/* [MTW-JS-024] Chapter finder for MTW's chronology pages.
 * Reads the published sub-arc ranges. Links always use the wiki's actual heading
 * IDs. Set MTWPageToolsConfig.chapterFinder = false before loading to disable.
 */
(function (mw) {
    'use strict';
    if (!mw || window.__mtwChronologyFinderLoaded) { return; }
    window.__mtwChronologyFinderLoaded = true;

    var root, form, field, results, message, arcs;
    var rangeSelector = '.mtw-chronology-arc-range';
    var ignored = '.mtw-no-reader-tools,.spoiler,.spoiler-blur,.spoilerblur,.mtw-spoiler,[data-spoiler]';

    function element(tag, text) {
        var el = document.createElement(tag);
        if (text !== undefined) { el.textContent = text; }
        return el;
    }

    function headingBefore(marker) {
        var sibling = marker.previousElementSibling;
        if (!sibling) { return null; }
        if (/^H[2-5]$/.test(sibling.tagName)) { return sibling; }
        return sibling.matches('.mw-heading') ? sibling.querySelector('h2,h3,h4,h5') : null;
    }

    function getArcs() {
        var ranges = [];
        root.querySelectorAll(rangeSelector).forEach(function (marker) {
            if (marker.closest(ignored)) { return; }
            var text = marker.textContent.trim();
            var match = /^chapters?\s+(\d+)(?:\s*[-–—]\s*(\d+))?$/i.exec(text);
            var heading = headingBefore(marker);
            if (!match || !heading) { return; }
            var target = heading.querySelector('.mw-headline[id]') || heading;
            var owner = target.id ? target : heading.closest('.mw-heading[id]');
            if (!owner || !owner.id) { return; }
            var decorations = 'button,.mw-editsection,.mtw-section-link,[aria-hidden="true"]';
            var name = target;
            if (target.querySelector(decorations)) {
                name = target.cloneNode(true);
                name.querySelectorAll(decorations).forEach(function (control) { control.remove(); });
            }
            var first = Number(match[1]), last = Number(match[2] || match[1]);
            var title = name.textContent.replace(/\s+/g, ' ').trim();
            if (title && first > 0 && last >= first) {
                ranges.push({ first: first, last: last, id: owner.id, title: title, label: text });
            }
        });
        return ranges;
    }

    function showMatches() {
        results.textContent = '';
        var value = field.value.trim();
        if (!value) {
            message.textContent = '';
            return;
        }
        if (!/^\d+$/.test(value) || Number(value) < 1) {
            message.textContent = 'Enter a positive whole chapter number.';
            return;
        }
        var n = Number(value);
        arcs.forEach(function (arc) {
            if (arc.first <= n && n <= arc.last) {
                var item = element('li');
                var link = element('a', arc.title + ' (' + arc.label + ')');
                link.href = '#' + encodeURIComponent(arc.id);
                item.appendChild(link);
                results.appendChild(item);
            }
        });
        var count = results.children.length;
        message.textContent = count === 0 ? 'No sub-arc on this page covers chapter ' + n + '.' :
            count === 1 ? 'One matching sub-arc.' : count + ' matching sub-arcs.';
    }

    function build() {
        form = element('form');
        form.className = 'mtw-chapter-finder mtw-no-preview';
        form.setAttribute('aria-label', 'Find a chapter in the chronology');
        var label = element('label', 'Find a chapter');
        field = element('input');
        field.type = 'text';
        field.setAttribute('inputmode', 'numeric');
        field.autocomplete = 'off';
        field.maxLength = 10;
        label.appendChild(field);
        var go = element('button', 'Go to sub-arc');
        go.type = 'submit';
        message = element('span');
        message.setAttribute('role', 'status');
        results = element('ul');
        form.appendChild(label);
        form.appendChild(go);
        form.appendChild(message);
        form.appendChild(results);
        field.addEventListener('input', showMatches);
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            showMatches();
            if (results.children.length === 1) {
                results.firstElementChild.firstElementChild.click();
            } else if (results.firstElementChild) {
                results.firstElementChild.firstElementChild.focus();
            } else {
                if (!field.value.trim()) { message.textContent = 'Enter a chapter number.'; }
                field.focus();
            }
        });
        if (!document.getElementById('mtw-chapter-finder-style')) {
            var style = element('style');
            style.id = 'mtw-chapter-finder-style';
            style.textContent = '.mtw-chapter-finder{display:flex;flex-wrap:wrap;align-items:center;gap:.5em .75em;margin:1em 0}' +
                '.mtw-chapter-finder label{display:inline-flex;align-items:center;gap:.5em;font-weight:600}' +
                '.mtw-chapter-finder input,.mtw-chapter-finder button{font:inherit;color:inherit;background:var(--theme-page-background-color,Canvas);border:1px solid var(--theme-border-color,currentColor);border-radius:4px;padding:.4em .65em}' +
                '.mtw-chapter-finder input{width:6em}.mtw-chapter-finder button{cursor:pointer}' +
                '.mtw-chapter-finder ul{flex-basis:100%;margin:0;padding-inline-start:1.5em}.mtw-chapter-finder ul:empty{display:none}' +
                'body.ve-activated .mtw-chapter-finder{display:none}@media print{.mtw-chapter-finder{display:none}}';
            document.head.appendChild(style);
        }
    }

    function refresh(content) {
        var next = document.querySelector('#mw-content-text .mw-parser-output, .page-content .mw-parser-output') ||
            document.querySelector('.mw-parser-output');
        var fragment = content && (content[0] || content);
        if (next && root === next && form && form.isConnected && fragment && fragment.nodeType &&
            !next.contains(fragment) && !fragment.contains(next)) { return; }
        var marker = next && next.querySelector(rangeSelector);
        var params = new URLSearchParams(location.search);
        if (!marker || !document.body || (window.MTWPageToolsConfig || {}).chapterFinder === false ||
            mw.config.get('wgAction') !== 'view' || document.body.classList.contains('ve-activated') ||
            params.has('diff') || params.has('oldid') || params.has('veaction') ||
            next.closest(ignored) || next.querySelector('.mtw-no-reader-tools')) {
            if (form) { form.remove(); form = null; }
            root = null;
            return;
        }
        if (root !== next && form) { form.remove(); form = null; }
        root = next;
        arcs = getArcs();
        if (!arcs.length) {
            if (form) { form.remove(); form = null; }
            return;
        }
        if (form && form.isConnected) { showMatches(); return; }
        build();
        var firstVolume = root.querySelector('.mtw-chronology-volume-range');
        var start = firstVolume ? headingBefore(firstVolume) || firstVolume :
            marker.closest('.mtw-chronology-body') || headingBefore(marker) || marker;
        var wrapper = start.closest('.mw-heading');
        if (wrapper && root.contains(wrapper)) { start = wrapper; }
        start.parentNode.insertBefore(form, start);
    }

    function start() {
        refresh();
        if (mw.hook) { mw.hook('wikipage.content').add(refresh); }
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start, {once:true}); }
    else { start(); }
}(window.mw));


/* [MTW-JS-025] Keep the generic LinkPreview tool away from Victor’s navigation and controls
   that explicitly opt out of previews. The article and gallery handlers above
   arbitrate linked cards individually when their local preview is available. */
(function (mw, $) {
    'use strict';
    if (!mw || !mw.hook || !$ || window.__mtwLinkPreviewBridge) { return; }
    window.__mtwLinkPreviewBridge = true;
    mw.hook('ppreview.ready').add(function (settings) {
        var navigation = 'body.rootpage-Victor_Elderblood .mtw-character-nav';
        if (!settings || !settings.RegExp || !Array.isArray(settings.RegExp.iparents)) { return; }
        [navigation, '.mtw-no-preview'].forEach(function (selector) {
            if (settings.RegExp.iparents.indexOf(selector) < 0) { settings.RegExp.iparents.push(selector); }
        });
        if (Array.isArray(settings.RegExp.iclasses) && settings.RegExp.iclasses.indexOf('mtw-no-preview') < 0) {
            settings.RegExp.iclasses.push('mtw-no-preview');
        }
        // Its first pass may have run before the ready hook. Later content uses the exclusions above.
        var links = $(navigation + ' a, .mtw-no-preview a, a.mtw-no-preview');
        links.off('mouseenter.pp mouseleave.pp');
        if (window.ppViewportObserver && typeof window.ppViewportObserver.unobserve === 'function') {
            links.each(function () { window.ppViewportObserver.unobserve(this); });
        }
    });
}(window.mw, window.jQuery));

/* ============================================================================
 * [MTW-JS-026] VICTOR ELDERBLOOD — RELATIONSHIP ATLAS (MTW-114 v2)
 * Existing native collapsibles own their state. MTW-JS-023 owns all URL anchors.
 * Search and collapse-all are scoped to #relationship-atlas.mtw-rx.
 * Disable with MTWPageToolsConfig.relationshipSearch = false.
 * ============================================================================ */
(function (window, document, mw) {
    'use strict';
    if (!mw || !mw.config || !mw.hook || window.__mtwRelationshipAtlasV2Loaded) { return; }
    window.__mtwRelationshipAtlasV2Loaded = true;
    var selector = '#relationship-atlas.mtw-rx';
    var mounted = new WeakMap(), retryTimer = 0, pendingAtlas = null, tries = 0;

    function eligible() {
        var params = new URLSearchParams(location.search);
        return mw.config.get('wgAction') === 'view' && document.body &&
            !document.body.closest('.ve-activated,.ve-active') &&
            !document.documentElement.matches('.ve-activated,.ve-active') &&
            !params.has('diff') && !params.has('oldid') && !params.has('veaction') &&
            (window.MTWPageToolsConfig || {}).relationshipSearch !== false;
    }
    function child(parent, className) {
        return Array.prototype.find.call(parent.children, function (n) {
            return n.classList.contains(className);
        });
    }
    function ownToggle(fold) {
        var head = child(fold, 'mtw-rx-head');
        var direct = child(fold, 'mw-collapsible-toggle');
        var toggle = direct || (head && Array.prototype.find.call(head.querySelectorAll('.mw-collapsible-toggle'), function (n) {
            return n.closest('.mw-collapsible') === fold;
        }));
        return toggle || null;
    }
    function isOpen(fold) { return !fold.classList.contains('mw-collapsed'); }
    function setOpen(fold, open) {
        if (isOpen(fold) === open) { return; }
        var widget = window.jQuery && window.jQuery(fold).data('mw-collapsible');
        var method = open ? 'expand' : 'collapse';
        if (widget && typeof widget[method] === 'function') {
            widget[method]();
            return;
        }
        var toggle = ownToggle(fold);
        if (toggle) { (toggle.querySelector('a,button') || toggle).click(); }
    }
    function foldText(text) {
        text = String(text || '').toLowerCase();
        if (text.normalize) { text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
        return text.replace(/[\s_\-–—.,:;()'’]+/g, ' ').trim();
    }
    function cleanText(node) {
        if (!node) { return ''; }
        var copy = node.cloneNode(true);
        copy.querySelectorAll('button,.mw-editsection,.mtw-section-link,.mtw-rt-bookmark,.mw-collapsible-toggle,sup.reference,script,style').forEach(function (n) { n.remove(); });
        return copy.textContent.replace(/\s+/g, ' ').trim();
    }
    function headerText(fold) {
        var head = child(fold, 'mtw-rx-head');
        return cleanText(head && head.querySelector('.mtw-rx-card-copy'));
    }
    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        if (text) { node.textContent = text; }
        return node;
    }
    function mount(atlas, index, folds) {
        var entries = folds.filter(function (n) { return n.classList.contains('mtw-rx-entry'); });
        var groups = folds.filter(function (n) { return n.classList.contains('mtw-rx-group'); });
        var sections = folds.filter(function (n) { return n.classList.contains('mtw-rx-section'); });
        var stale = index.querySelector('.mtw-rx-toolbar');
        if (stale) { stale.remove(); }
        atlas.classList.remove('mtw-rx-searching');
        folds.forEach(function (fold) { fold.classList.remove('mtw-rx-filtered'); });
        var toolbar = element('div', 'mtw-rx-toolbar mtw-no-preview');
        toolbar.setAttribute('role', 'group');
        toolbar.setAttribute('aria-label', 'Relationship archive controls');
        var search = element('input', 'mtw-rx-search');
        search.type = 'search'; search.maxLength = 180;
        search.placeholder = 'Find a character, family or faction…';
        search.setAttribute('aria-label', 'Search relationship names, bonds and groups');
        var reset = element('button', 'mtw-rx-tool', 'Clear search');
        var collapse = element('button', 'mtw-rx-tool', 'Collapse all');
        reset.type = collapse.type = 'button';
        var result = element('div', 'mtw-rx-results');
        result.setAttribute('role', 'status');
        [search, reset, collapse, result].forEach(function (node) { toolbar.appendChild(node); });
        index.insertBefore(toolbar, index.querySelector('.mtw-rx-section-grid'));
        var saved = null, frame = 0;
        var defaultMessage = entries.length + ' profile entries · search by name, relationship or group';
        result.textContent = defaultMessage;
        var sectionKeys = new Map();
        sections.forEach(function (section) { sectionKeys.set(section, foldText(headerText(section))); });
        var groupKeys = new Map();
        groups.forEach(function (group) { groupKeys.set(group, foldText(headerText(group))); });
        var records = entries.map(function (entry) {
            var group = entry.parentElement.closest('.mtw-rx-group');
            var section = entry.parentElement.closest('.mtw-rx-section');
            var name = entry.querySelector('.mtw-rx-profile-name');
            var facts = Array.prototype.map.call(entry.querySelectorAll('.mtw-rx-facts,.mtw-rx-fact'), cleanText).join(' ');
            return {entry: entry, group: group, section: section, key: foldText([
                headerText(entry), cleanText(name), facts, groupKeys.get(group) || '', sectionKeys.get(section) || ''
            ].join(' '))};
        });
        function cancelPending() { if (frame) { window.cancelAnimationFrame(frame); frame = 0; } }
        function clearFilter(restore) {
            folds.forEach(function (fold) { fold.classList.remove('mtw-rx-filtered'); });
            atlas.classList.remove('mtw-rx-searching');
            if (saved && restore) {
                folds.slice().reverse().forEach(function (fold) { if (!saved.get(fold)) { setOpen(fold, false); } });
                folds.forEach(function (fold) { if (saved.get(fold)) { setOpen(fold, true); } });
            }
            saved = null;
            result.textContent = defaultMessage;
        }
        function applyFilter() {
            if (!eligible() || !atlas.isConnected) { return; }
            var query = foldText(search.value);
            if (!query) { clearFilter(true); return; }
            if (!saved) {
                saved = new Map();
                folds.forEach(function (fold) { saved.set(fold, isOpen(fold)); });
            }
            atlas.classList.add('mtw-rx-searching');
            var words = query.split(' '), matchingGroups = new Set(), matchingSections = new Set();
            var count = 0, topics = 0;
            function matches(key) { return words.every(function (word) { return key.indexOf(word) !== -1; }); }
            records.forEach(function (record) {
                var match = matches(record.key);
                record.entry.classList.toggle('mtw-rx-filtered', !match);
                if (match) {
                    count++;
                    if (record.group) { matchingGroups.add(record.group); }
                    if (record.section) { matchingSections.add(record.section); }
                }
            });
            sections.forEach(function (section) {
                var topic = !section.querySelector('.mtw-rx-entry') && matches(sectionKeys.get(section));
                var match = matchingSections.has(section) || topic;
                section.classList.toggle('mtw-rx-filtered', !match);
                if (match) { setOpen(section, true); }
                if (topic) { topics++; }
            });
            groups.forEach(function (group) {
                var match = matchingGroups.has(group);
                group.classList.toggle('mtw-rx-filtered', !match);
                if (match) { setOpen(group, true); }
            });
            result.textContent = count || topics ? count + ' matching profile ' + (count === 1 ? 'entry' : 'entries') +
                (topics ? ' · ' + topics + ' matching ' + (topics === 1 ? 'topic' : 'topics') : '') :
                'No matching profiles. Try a shorter name or a different spelling.';
        }
        search.addEventListener('input', function () {
            cancelPending();
            frame = window.requestAnimationFrame(function () { frame = 0; applyFilter(); });
        });
        reset.addEventListener('click', function () {
            cancelPending(); search.value = ''; clearFilter(true); search.focus();
        });
        collapse.addEventListener('click', function () {
            cancelPending(); search.value = ''; clearFilter(false);
            folds.slice().reverse().forEach(function (fold) { setOpen(fold, false); });
            index.scrollIntoView({block: 'start', behavior: 'auto'});
        });
        function onHeaderClick(event) {
            if (!eligible() || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
                !event.target.closest || event.target.closest('a,button,input,select,textarea,label,.mw-collapsible-toggle,.mw-editsection,[role="button"]')) { return; }
            var head = event.target.closest('.mtw-rx-head');
            if (!head || !atlas.contains(head)) { return; }
            var fold = head.parentElement;
            if (fold.classList.contains('mtw-rx-fold')) { setOpen(fold, !isOpen(fold)); }
        }
        function onReveal() {
            // MTW-JS-023 calls this BEFORE it opens the destination's native folds.
            // Do not restore the saved collapse states while recovering a reference.
            cancelPending();
            if (saved || search.value) { search.value = ''; clearFilter(false); }
        }
        atlas.addEventListener('click', onHeaderClick);
        atlas.addEventListener('mtw:relationships-reveal', onReveal);
        atlas.classList.add('mtw-rx-enhanced');
        mounted.set(atlas, {toolbar: toolbar, folds: folds, dispose: function () {
            cancelPending(); clearFilter(false);
            atlas.classList.remove('mtw-rx-enhanced');
            atlas.removeEventListener('click', onHeaderClick);
            atlas.removeEventListener('mtw:relationships-reveal', onReveal);
            toolbar.remove(); mounted.delete(atlas);
        }});
    }
    function refresh() {
        if (!eligible()) { return; }
        var atlas = document.querySelector(selector);
        if (!atlas) { return; }
        var index = atlas.querySelector('.mtw-rx-index');
        if (!index) { return; }
        var folds = Array.from(atlas.querySelectorAll('.mtw-rx-fold'));
        if (!folds.length) { return; }
        var previous = mounted.get(atlas);
        if (previous) {
            if (atlas.contains(previous.toolbar) && folds.length === previous.folds.length && folds.every(function (fold, i) { return fold === previous.folds[i]; })) { return; }
            previous.dispose();
        }
        // Avoid binding duplicate widgets. Native Fandom must initialize every fold.
        if (!folds.every(function (fold) { return !!ownToggle(fold); })) {
            if (pendingAtlas !== atlas) { pendingAtlas = atlas; tries = 0; }
            if (!retryTimer && tries < 30) {
                tries++;
                retryTimer = window.setTimeout(function () { retryTimer = 0; refresh(); }, 150);
            }
            return;
        }
        if (retryTimer) { window.clearTimeout(retryTimer); retryTimer = 0; }
        pendingAtlas = null; tries = 0;
        mount(atlas, index, folds);
    }
    // Fandom content hooks can run repeatedly (including on a small popup fragment).
    mw.hook('wikipage.content').add(refresh);
    mw.hook('wikipage.collapsibleContent').add(refresh);
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', refresh, {once: true}); }
    else { refresh(); }
}(window, document, window.mw));

/* ============================================================================
 * [MTW-JS-028] Discord community — public presence directory
 * Uses Discord's documented unauthenticated widget.json and invite-count APIs.
 * No bot token, private channels, activity history, external proxy or wiki writes.
 * Default: 90-second refresh while visible; six public member cards per page.
 * Set window.MTWPageToolsConfig.discordPresence = false before loading to opt out.
 * Companion: Template:Discord V2 and MTW-124 in Common.css.
 * ============================================================================ */
(function (mw) {
    'use strict';
    if (!mw || !mw.config || window.__mtwDiscordPresenceV2) { return; }
    window.__mtwDiscordPresenceV2 = true;
    var GUILD = '647271138925477898';
    var PRIMARY = 'cwQdRraTMy';
    var LEGACY = '4FETZAf';
    var API = 'https://discord.com/api/v10/';
    var INTERVAL = 90000, PAGE_SIZE = 6;
    var current = null;
    function canRead() {
        var params = new URLSearchParams(location.search);
        return (window.MTWPageToolsConfig || {}).discordPresence !== false &&
            mw.config.get('wgAction') === 'view' && Number(mw.config.get('wgNamespaceNumber')) === 0 &&
            document.body && !document.body.closest('.ve-activated,.ve-active') &&
            !params.has('diff') && !params.has('veaction') && !params.has('oldid');
    }
    function make(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text !== undefined) { n.textContent = text; }
        return n;
    }
    function control(text, label) {
        var b = make('button', 'mtwd-control', text);
        b.type = 'button'; b.setAttribute('aria-label', label);
        return b;
    }
    function count(n) { return typeof n === 'number' && isFinite(n) && n >= 0 && Math.floor(n) === n ? n : null; }
    function formatted(n) { return n === null ? '—' : n.toLocaleString('en-US'); }
    function safeInvite(raw) {
        if (typeof raw !== 'string') { return null; }
        try {
            var u = new URL(raw);
            if (u.protocol !== 'https:' || u.username || u.password || u.port) { return null; }
            var m = u.hostname === 'discord.gg' ? /^\/([A-Za-z0-9-]{2,40})\/?$/.exec(u.pathname) :
                u.hostname === 'discord.com' ? /^\/invite\/([A-Za-z0-9-]{2,40})\/?$/.exec(u.pathname) : null;
            return m ? 'https://discord.gg/' + m[1] : null;
        } catch (ignore) { return null; }
    }
    function safeAvatar(raw) {
        if (typeof raw !== 'string') { return null; }
        try {
            var u = new URL(raw);
            if (u.protocol !== 'https:' || u.username || u.password || u.port ||
                ['cdn.discordapp.com','media.discordapp.net'].indexOf(u.hostname) === -1 ||
                !/^\/(widget-avatars\/|embed\/avatars\/)/.test(u.pathname)) { return null; }
            return u.href;
        } catch (ignore) { return null; }
    }
    function getJSON(path, signal) {
        return Promise.resolve().then(function () {
            return window.fetch(API + path, {method:'GET', credentials:'omit', mode:'cors', redirect:'error', referrerPolicy:'no-referrer', signal:signal});
        }).then(function (r) {
            var retry = r.headers && Number(r.headers.get('Retry-After')) || 0;
            if (!r.ok) { return {ok:false,status:r.status,retry:retry}; }
            return r.json().then(function (data) { return {ok:true,data:data}; });
        }).catch(function () { return {ok:false,status:0,retry:0}; });
    }
    function parseWidget(result) {
        var d = result.ok && result.data;
        if (!d || String(d.id) !== GUILD || count(d.presence_count) === null) { return null; }
        var members = Array.isArray(d.members) ? d.members.slice(0,100).filter(function (m) {
            return m && typeof m.username === 'string' && m.username.trim() && m.status !== 'offline' && m.status !== 'invisible';
        }).map(function (m) {
            return {name:m.username.trim().slice(0,100),presence:['online','idle','dnd'].indexOf(m.status) !== -1 ? m.status : 'unknown',avatar:safeAvatar(m.avatar_url)};
        }) : [];
        return {name:typeof d.name === 'string' ? d.name.slice(0,100) : '', online:count(d.presence_count), members:members, invite:safeInvite(d.instant_invite)};
    }
    function parseInvite(result, code) {
        var d = result.ok && result.data;
        if (!d || !d.guild || String(d.guild.id) !== GUILD) { return null; }
        return {name:typeof d.guild.name === 'string' ? d.guild.name.slice(0,100) : '', online:count(d.approximate_presence_count), total:count(d.approximate_member_count), url:'https://discord.gg/' + code};
    }
    function install(root) {
        var field = function (name) { return root.querySelector('[data-mtw-discord-' + name + ']'); };
        var name = field('name'), online = field('online'), onlineLabel = field('online-label'), total = field('total');
        var state = field('state'), indicator = field('indicator'), status = field('status'), roster = field('roster'), controls = field('controls');
        var joinHost = field('join'), join = joinHost && joinHost.querySelector('a[href]');
        if (!name || !online || !onlineLabel || !total || !state || !indicator || !status || !roster || !controls || !join) { return null; }
        var originalJoin = join.getAttribute('href'), originalName = name.textContent;
        var refreshButton = control('↻ Refresh','Refresh Discord presence');
        var list = make('ul','mtwd-member-list'), note = make('div','mtwd-roster-note');
        var pager = make('div','mtwd-pager'), prev = control('‹ Prev','Previous online members'), next = control('Next ›','Next online members');
        var label = make('span','mtwd-page-label');
        pager.append(prev,label,next); roster.replaceChildren(list,note,pager); controls.replaceChildren(refreshButton);
        roster.hidden = true;
        var snapshot = null, page = 0, busy = false, disposed = false, visible = !window.IntersectionObserver;
        var timer = null, timeout = null, controller = null, observer = null, lastAttempt = 0, retryAt = 0;
        function isVisible() { return !document.hidden && visible && root.isConnected && canRead(); }
        function setStatus(mode, title, text) {
            indicator.setAttribute('data-state',mode); state.textContent = title;
            if (status.textContent !== text) { status.textContent = text; }
        }
        function setJoin(url, invalid) {
            if (invalid && !url) { join.removeAttribute('href'); join.setAttribute('aria-disabled','true'); join.textContent = 'Invite unavailable'; return; }
            join.setAttribute('href',url || originalJoin); join.removeAttribute('aria-disabled'); join.textContent = 'Join the Discord';
        }
        function renderMembers(members, widgetAvailable) {
            var maxPage = Math.max(0,Math.ceil(members.length/PAGE_SIZE)-1);
            page = Math.min(page,maxPage);
            list.replaceChildren();
            var labels = {online:'Online',idle:'Idle',dnd:'Do not disturb',unknown:'Presence not supplied'};
            members.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).forEach(function (m) {
                var li = make('li','mtwd-member'); li.setAttribute('data-presence',m.presence);
                var avatar = make('span','mtwd-avatar',Array.from(m.name)[0] || '?'); avatar.setAttribute('aria-hidden','true');
                if (m.avatar) {
                    var img = make('img'); img.alt = ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
                    img.addEventListener('error',function () { img.remove(); },{once:true}); img.src = m.avatar; avatar.appendChild(img);
                }
                var copy = make('div','mtwd-member-copy'); copy.append(make('div','mtwd-member-name',m.name),make('div','mtwd-member-state',labels[m.presence]));
                li.append(avatar,copy); list.appendChild(li);
            });
            roster.hidden = !widgetAvailable && !members.length;
            note.textContent = members.length ? 'Public widget sample: ' + members.length + ' visible members. Discord exposes at most 100; this is not the complete server roster.' : 'No member names were returned by the public widget.';
            pager.hidden = members.length <= PAGE_SIZE;
            prev.disabled = page === 0; next.disabled = page >= maxPage;
            label.textContent = members.length ? (page*PAGE_SIZE+1) + '–' + Math.min((page+1)*PAGE_SIZE,members.length) + ' / ' + members.length : '';
        }
        function render(data) {
            root.classList.add('mtwd-has-data'); name.textContent = data.name || originalName;
            online.textContent = formatted(data.online); total.textContent = formatted(data.total);
            onlineLabel.textContent = data.approx ? 'Online (approx.)' : 'Online';
            renderMembers(data.members,data.widgetAvailable);
            setJoin(data.invite,data.invalidInvite);
        }
        function schedule(delay) {
            clearTimeout(timer); timer = null;
            if (disposed || !isVisible()) { return; }
            timer = setTimeout(function () { refresh(false); },Math.max(0,delay,retryAt-Date.now()));
        }
        function refresh(manual) {
            if (disposed || busy || (!manual && !isVisible()) || !canRead()) { return; }
            if (Date.now() < retryAt) { schedule(retryAt-Date.now()); return; }
            busy = true; lastAttempt = Date.now(); refreshButton.disabled = true; refreshButton.textContent = 'Refreshing…';
            if (!snapshot) { setStatus('loading','Connecting','Requesting public server presence from Discord…'); }
            controller = new AbortController(); var active = controller;
            timeout = setTimeout(function () { active.abort(); },12000);
            var widgetRequest = getJSON('guilds/' + GUILD + '/widget.json',active.signal);
            var inviteRequest = getJSON('invites/' + PRIMARY + '?with_counts=true',active.signal).then(function (r) {
                var valid = parseInvite(r,PRIMARY);
                // Only try the alternate supplied code after an explicit invalid/mismatched result.
                if (!valid && (r.status === 404 || r.ok)) {
                    return getJSON('invites/' + LEGACY + '?with_counts=true',active.signal).then(function (old) {
                        return {data:parseInvite(old,LEGACY),invalid:true,rate:old.status === 429 ? old.retry || 120 : 0};
                    });
                }
                return {data:valid,invalid:false,rate:r.status === 429 ? r.retry || 120 : 0};
            });
            Promise.all([widgetRequest,inviteRequest]).then(function (results) {
                if (disposed || controller !== active) { return; }
                var w = parseWidget(results[0]), i = results[1].data;
                var rate = Math.max(results[0].status === 429 ? results[0].retry || 120 : 0,results[1].rate);
                if (rate) { retryAt = Date.now() + Math.max(90,rate)*1000; }
                if (w || i) {
                    snapshot = {name:w && w.name || i && i.name || originalName,
                        online:w ? w.online : i.online, total:i ? i.total : null,
                        approx:!w, members:w ? w.members : [], widgetAvailable:!!w,
                        invite:i && i.url || w && w.invite || null, invalidInvite:results[1].invalid,
                        at:new Date()};
                    render(snapshot);
                    var time = snapshot.at.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
                    setStatus(w ? 'fresh' : 'partial',w ? 'Updated' : 'Counts only',
                        w ? 'Checked ' + time + ' · Refreshes every 90 seconds while visible.' : 'Checked ' + time + ' · Invite counts only. Enable the server widget or check browser access to display members.');
                } else if (snapshot) {
                    // Never present an old snapshot as current. Do not retain names after a failed widget refresh.
                    snapshot.members = []; snapshot.widgetAvailable = false; render(snapshot);
                    setStatus('stale','Not current','Last successful check: ' + snapshot.at.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) + '. Counts may be outdated; member list temporarily hidden.');
                } else {
                    root.classList.remove('mtwd-has-data'); online.textContent = total.textContent = '—'; roster.hidden = true;
                    setJoin(null,results[1].invalid);
                    var s = results[0].status;
                    setStatus('unavailable','Unavailable',s === 403 || s === 404 ? 'The public widget is unavailable. Ask a server admin to enable it in Discord Server Settings. You can still use the join link if available.' : 'Discord data could not be loaded. Check the public widget link or retry; browser/network restrictions may prevent access.');
                }
            }).catch(function () {
                if (!disposed) { roster.hidden = true; setStatus('unavailable','Unavailable','Discord data could not be displayed. Use the widget link or retry.'); }
            }).then(function () {
                if (disposed || controller !== active) { return; }
                clearTimeout(timeout); timeout = null; controller = null; busy = false;
                refreshButton.disabled = false; refreshButton.textContent = '↻ Refresh';
                schedule(snapshot ? INTERVAL : 120000);
            });
        }
        function resume() {
            if (!isVisible()) { clearTimeout(timer); timer = null; return; }
            if (!busy) { schedule(lastAttempt ? Math.max(0,INTERVAL-(Date.now()-lastAttempt)) : 0); }
        }
        function previous() { if (snapshot && page > 0) { page--; renderMembers(snapshot.members,snapshot.widgetAvailable); } }
        function following() { if (snapshot && (page+1)*PAGE_SIZE < snapshot.members.length) { page++; renderMembers(snapshot.members,snapshot.widgetAvailable); } }
        function manual() { refresh(true); }
        prev.addEventListener('click',previous); next.addEventListener('click',following); refreshButton.addEventListener('click',manual);
        document.addEventListener('visibilitychange',resume);
        if (window.IntersectionObserver) { observer = new IntersectionObserver(function (entries) { visible = entries.some(function (e) { return e.isIntersecting; }); resume(); }); observer.observe(root); }
        else { resume(); }
        return {root:root,dispose:function () {
            disposed = true; clearTimeout(timer); clearTimeout(timeout); if (controller) { controller.abort(); }
            if (observer) { observer.disconnect(); } document.removeEventListener('visibilitychange',resume);
            controls.replaceChildren(); roster.replaceChildren(); roster.hidden = false; root.classList.remove('mtwd-has-data');
            name.textContent = originalName; online.textContent = total.textContent = '—'; onlineLabel.textContent = 'Online';
            setJoin(originalJoin,false); setStatus('inactive','Not loaded','Online statistics and the public member list load when JavaScript is available.');
        }};
    }
    function mount() {
        var root = canRead() && document.querySelector('#mtw-discord-community.mtw-discord-v2[data-mtw-discord-guild="' + GUILD + '"]');
        if (current && current.root === root && root.isConnected) { return; }
        if (current) { current.dispose(); current = null; }
        if (!root || !window.fetch || !window.AbortController) { return; }
        try { current = install(root); } catch (e) { console.warn('[MTW Discord presence]',e); }
    }
    function start() { mount(); if (mw.hook) { mw.hook('wikipage.content').add(mount); } }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded',start,{once:true}); } else { start(); }
}(window.mw));