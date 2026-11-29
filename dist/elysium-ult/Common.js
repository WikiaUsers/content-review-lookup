/* Any JavaScript here will be loaded for all users on every page load. */
/* =========================================================
   ELYSIUM WIKI - Page search
   Adds a search box under the banner of the Weapons, Armors,
   Animas, Bosses, Areas and NPCs pages. Typing filters the
   cards on the page; sections with no matches are hidden.
   ========================================================= */
(function () {
    'use strict';

    // Card types used on each page, and the sections that hold them.
    var CARD = '.wp-card, .am-card, .an-card, .bs-card, .np-card, .ar-card';
    var SECTION = '.wp-section, .am-tier, .bs-section, .np-section';

    function norm(s) {
        return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, '');
    }

    function setup() {
        var page = document.querySelector('.mw-parser-output .ar-page');
        if (!page || page.querySelector('.elys-search')) return;
        var cards = Array.prototype.slice.call(page.querySelectorAll(CARD));
        if (cards.length < 5) return; // not a list page (e.g. a single raid)

        // Each card also matches its section's title (area, tier, role...)
        var texts = cards.map(function (c) {
            var sec = c.closest(SECTION);
            var head = sec ? sec.querySelector('.wp-sec-head, .am-tier-head, .bs-sec-head, .np-sec-head') : null;
            return norm(c.textContent + ' ' + (head ? head.textContent : ''));
        });
        var sections = Array.prototype.slice.call(page.querySelectorAll(SECTION));

        var box = document.createElement('div');
        box.className = 'elys-search';
        var icon = document.createElement('span');
        icon.className = 'elys-search-icon';
        icon.textContent = '🔍';
        var input = document.createElement('input');
        input.type = 'search';
        input.className = 'elys-search-input';
        input.placeholder = 'Search this page… (name, rarity, boss, area)';
        input.setAttribute('aria-label', 'Search this page');
        var info = document.createElement('span');
        info.className = 'elys-search-info';
        info.textContent = cards.length + ' entries';
        box.appendChild(icon);
        box.appendChild(input);
        box.appendChild(info);

        var empty = document.createElement('div');
        empty.className = 'elys-search-empty';
        empty.textContent = 'Nothing matches your search.';
        empty.style.display = 'none';

        var banner = page.querySelector('.ar-banner');
        var anchor = banner && banner.parentNode === page ? banner : page.firstElementChild;
        page.insertBefore(box, anchor ? anchor.nextSibling : page.firstChild);
        page.insertBefore(empty, box.nextSibling);

        function run() {
            var words = norm(input.value).split(/\s+/).filter(Boolean);
            var shown = 0;
            cards.forEach(function (c, i) {
                var ok = words.every(function (w) { return texts[i].indexOf(w) !== -1; });
                c.classList.toggle('elys-hide', !ok);
                if (ok) shown++;
            });
            sections.forEach(function (s) {
                var any = s.querySelector(CARD.split(', ').map(function (x) { return x + ':not(.elys-hide)'; }).join(', '));
                s.classList.toggle('elys-hide', !!words.length && !any);
            });
            page.classList.toggle('elys-searching', !!words.length);
            info.textContent = words.length ? shown + ' of ' + cards.length : cards.length + ' entries';
            empty.style.display = words.length && !shown ? '' : 'none';
        }

        input.addEventListener('input', run);
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { input.value = ''; run(); }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();