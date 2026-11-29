/**
 * Card Search for the Battle Spirits Wiki
 *
 * Runs on any page containing <div id="card-search"></div>.
 * Reads the card index saved by the index bot at MediaWiki:Custom-CardIndex.json
 * and filters it in the browser. Effect text is only loaded when a text search
 * is used.
 *
 * Written in ES5 for Fandom's JavaScript review. No outside resources.
 */
(function ($, mw) {
    'use strict';

    var MANIFEST = 'MediaWiki:Custom-CardIndex.json';
    var PAGE_SIZE = 60;
    var COLORS = ['Red', 'Purple', 'Green', 'White', 'Yellow', 'Blue'];

    var state = {
        manifest: null,
        cards: [],
        text: null,          // id -> lowercase effect text, once loaded
        textLoading: null,
        results: [],
        shown: 0,
        view: 'grid'
    };
    var $root, timer;

    /* ---------- helpers ---------- */

    // Escapes text for use inside HTML
    function esc(s) {
        return mw.html.escape(String(s === undefined || s === null ? '' : s));
    }

    // Builds one HTML element. mw.html.element escapes every attribute value.
    // "inner" must already be safe HTML (built with el() or esc()), or omitted.
    function el(tag, attrs, inner) {
        return mw.html.element(tag, attrs || {},
            inner === undefined ? undefined : new mw.html.Raw(inner));
    }

    // Turns any value into a safe CSS class fragment (letters, digits, hyphens)
    function slug(s) {
        return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    function rawUrl(title, version, maxage) {
        var q = { action: 'raw', ctype: 'application/json', maxage: maxage, smaxage: maxage };
        if (version) {
            q.v = version;
        }
        return mw.util.getUrl(title, q);
    }

    function getJson(title, version, maxage) {
        return $.ajax({ url: rawUrl(title, version, maxage), dataType: 'json', cache: true });
    }

    function lower(s) {
        return String(s || '').toLowerCase();
    }

    function uniqueSorted(list, natural) {
        var seen = {}, out = [];
        $.each(list, function (i, v) {
            if (v && !seen[v]) {
                seen[v] = true;
                out.push(v);
            }
        });
        out.sort(natural ? naturalCompare : function (a, b) {
            return lower(a) < lower(b) ? -1 : lower(a) > lower(b) ? 1 : 0;
        });
        return out;
    }

    function naturalCompare(a, b) {
        var ax = String(a).match(/(\d+|\D+)/g) || [], bx = String(b).match(/(\d+|\D+)/g) || [];
        while (ax.length && bx.length) {
            var x = ax.shift(), y = bx.shift();
            if (/^\d/.test(x) && /^\d/.test(y)) {
                if (+x !== +y) {
                    return +x - +y;
                }
            } else if (x !== y) {
                return x < y ? -1 : 1;
            }
        }
        return ax.length - bx.length;
    }

    function displayName(c) {
        return c.n || c.p;
    }

    function maxBp(c) {
        var m = null;
        $.each(c.lv || [], function (i, l) {
            if (l[2] !== null && (m === null || l[2] > m)) {
                m = l[2];
            }
        });
        return m;
    }

    function thumb(file, width) {
        return mw.util.getUrl('Special:FilePath/' + file, { width: width });
    }

    /* ---------- form ---------- */

    function checkboxes(name, values) {
        return values.map(function (v) {
            return el('label', { 'class': 'cs-check cs-' + slug(v) },
                el('input', { type: 'checkbox', name: name, value: v }) + ' ' + esc(v));
        }).join('');
    }

    function datalist(id, values) {
        return el('datalist', { id: id }, values.map(function (v) {
            return el('option', { value: v }, '');
        }).join(''));
    }

    // options: [[value, label], ...]
    function select(name, options) {
        return el('select', { name: name }, options.map(function (o) {
            return el('option', { value: o[0] }, esc(o[1]));
        }).join(''));
    }

    // A "select" whose first option means "any", followed by values from the data
    function selectAny(name, values, anyLabel) {
        return select(name, [['', anyLabel]].concat(values.map(function (v) {
            return [v, v];
        })));
    }

    function range(name) {
        return el('input', { type: 'number', name: name + 'min', min: '0', placeholder: 'Min' }) +
            ' to ' + el('input', { type: 'number', name: name + 'max', min: '0', placeholder: 'Max' });
    }

    function input(attrs) {
        return el('input', attrs);
    }

    function row(inner) {
        return el('div', { 'class': 'cs-row' }, inner);
    }

    function label(text, extraClass) {
        return el('span', { 'class': 'cs-label' + (extraClass ? ' ' + extraClass : '') }, esc(text));
    }

    function buildForm() {
        var cards = state.cards, types = {}, fam = [], kw = [], sets = [], rar = [], blk = [], art = [];
        $.each(cards, function (i, c) {
            types[c.t] = (types[c.t] || 0) + 1;
            fam = fam.concat(c.f || []);
            kw = kw.concat(c.kw || []);
            art = art.concat(c.a || []);
            $.each(c.pr || [], function (j, p) {
                sets.push(p[0]);
                rar.push(p[1]);
                blk.push(p[2]);
            });
        });
        var typeList = Object.keys(types).filter(Boolean).sort(function (a, b) {
            return types[b] - types[a];
        });

        var form =
            row(label('Name') +
                input({ type: 'search', name: 'name', 'class': 'cs-wide', placeholder: 'English or Japanese name' })) +
            row(label('Card text') +
                input({ type: 'search', name: 'text', 'class': 'cs-wide',
                    placeholder: 'Words in the effect, e.g. destroy "when attacks"' })) +
            row(label('Color') + checkboxes('color', COLORS) +
                select('colormode', [['any', 'Any of these'], ['all', 'All of these'], ['exact', 'Exactly these']])) +
            row(label('Type') + checkboxes('type', typeList)) +
            row(label('Cost') + range('cost') + label('Highest BP', 'cs-gap') + range('bp')) +
            row(label('Family') + input({ name: 'family', list: 'cs-fam', placeholder: 'Any family' }) +
                label('Keyword', 'cs-gap') + input({ name: 'keyword', list: 'cs-kw', placeholder: 'Any keyword' })) +
            row(label('Set') + input({ name: 'set', list: 'cs-set', placeholder: 'e.g. BS14', size: '12' }) +
                label('Rarity', 'cs-gap') + selectAny('rarity', uniqueSorted(rar), 'Any rarity') +
                label('Block icon', 'cs-gap') + selectAny('block', uniqueSorted(blk, true), 'Any')) +
            el('details', { 'class': 'cs-more' },
                el('summary', {}, esc('More filters')) +
                row(label('Reductions') + range('red') + label('Symbols', 'cs-gap') + range('sym')) +
                row(label('Artist') + input({ name: 'artist', list: 'cs-art', 'class': 'cs-wide', placeholder: 'Any artist' }))) +
            el('div', { 'class': 'cs-row cs-bar' },
                label('Sort by') +
                select('sort', [['name', 'Name (A to Z)'], ['costup', 'Cost (low to high)'],
                    ['costdown', 'Cost (high to low)'], ['bp', 'Highest BP']]) +
                el('span', { 'class': 'cs-views' },
                    el('button', { type: 'button', 'data-view': 'grid', 'class': 'cs-on' }, esc('Images')) +
                    el('button', { type: 'button', 'data-view': 'list' }, esc('List'))) +
                el('button', { type: 'reset', 'class': 'cs-reset' }, esc('Clear all'))) +
            datalist('cs-fam', uniqueSorted(fam)) + datalist('cs-kw', uniqueSorted(kw)) +
            datalist('cs-set', uniqueSorted(sets, true)) + datalist('cs-art', uniqueSorted(art));

        $root.html(
            el('form', { 'class': 'cs-form', autocomplete: 'off' }, form) +
            el('div', { 'class': 'cs-status' }, '') +
            el('div', { 'class': 'cs-results' }, '') +
            el('div', { 'class': 'cs-morewrap' },
                el('button', { type: 'button', 'class': 'cs-showmore' }, esc('Show more')))
        );
    }

    /* ---------- reading the form ---------- */

    var FIELDS = ['name', 'text', 'colormode', 'costmin', 'costmax', 'bpmin', 'bpmax', 'family', 'keyword',
        'set', 'rarity', 'block', 'redmin', 'redmax', 'symmin', 'symmax', 'artist', 'sort'];

    function readForm() {
        var $f = $root.find('.cs-form'), q = {};
        $.each(FIELDS, function (i, n) {
            var v = $.trim($f.find('[name="' + n + '"]').val() || '');
            if (v) {
                q[n] = v;
            }
        });
        $.each(['color', 'type'], function (i, n) {
            var vals = $f.find('input[name="' + n + '"]:checked').map(function () {
                return this.value;
            }).get();
            if (vals.length) {
                q[n] = vals;
            }
        });
        return q;
    }

    function writeForm(q) {
        var $f = $root.find('.cs-form');
        $.each(FIELDS, function (i, n) {
            if (q[n] !== undefined) {
                $f.find('[name="' + n + '"]').val(q[n]);
            }
        });
        $.each(['color', 'type'], function (i, n) {
            $.each(q[n] || [], function (j, v) {
                $f.find('input[name="' + n + '"]').filter(function () {
                    return this.value === v;
                }).prop('checked', true);
            });
        });
    }

    function toHash(q) {
        var parts = [];
        $.each(q, function (k, v) {
            if (k === 'sort' && v === 'name') {
                return;
            }
            if (k === 'colormode' && v === 'any') {
                return;
            }
            parts.push(encodeURIComponent(k) + '=' + encodeURIComponent($.isArray(v) ? v.join('|') : v));
        });
        if (state.view !== 'grid') {
            parts.push('view=list');
        }
        return parts.join('&');
    }

    function fromHash() {
        var q = {}, h = location.hash.replace(/^#/, '');
        $.each(h.split('&'), function (i, part) {
            var kv = part.split('=');
            if (kv.length !== 2) {
                return;
            }
            var k = decodeURIComponent(kv[0]), v = decodeURIComponent(kv[1]);
            if (k === 'view') {
                state.view = v === 'list' ? 'list' : 'grid';
            } else if (k === 'color' || k === 'type') {
                q[k] = v.split('|');
            } else if (FIELDS.indexOf(k) > -1) {
                q[k] = v;
            }
        });
        return q;
    }

    /* ---------- matching ---------- */

    function num(v) {
        return v === undefined || v === '' ? null : Number(v);
    }

    function inRange(value, min, max) {
        if (min === null && max === null) {
            return true;
        }
        if (value === null || value === undefined || typeof value !== 'number') {
            return false;
        }
        return (min === null || value >= min) && (max === null || value <= max);
    }

    // Exact match if the value is a known option, otherwise "contains"
    function listMatcher(value, all) {
        if (!value) {
            return null;
        }
        var v = lower(value), exact = false;
        $.each(all, function (i, o) {
            if (lower(o) === v) {
                exact = true;
                return false;
            }
        });
        return function (list) {
            for (var i = 0; i < (list || []).length; i++) {
                var x = lower(list[i]);
                if (exact ? x === v : x.indexOf(v) > -1) {
                    return true;
                }
            }
            return false;
        };
    }

    function textTerms(s) {
        var terms = [], m, re = /"([^"]+)"|(\S+)/g;
        while ((m = re.exec(s)) !== null) {
            terms.push(lower(m[1] || m[2]));
        }
        return terms;
    }

    function search(q) {
        var cards = state.cards;
        var name = lower(q.name);
        var colors = q.color || [], mode = q.colormode || 'any';
        var types = q.type || [];
        var cmin = num(q.costmin), cmax = num(q.costmax), bmin = num(q.bpmin), bmax = num(q.bpmax);
        var rmin = num(q.redmin), rmax = num(q.redmax), smin = num(q.symmin), smax = num(q.symmax);
        var fam = listMatcher(q.family, state.lists.fam);
        var kw = listMatcher(q.keyword, state.lists.kw);
        var art = listMatcher(q.artist, state.lists.art);
        var set = lower(q.set), rarity = q.rarity || '', block = q.block || '';
        var terms = q.text ? textTerms(q.text) : [];
        var out = [];

        for (var i = 0; i < cards.length; i++) {
            var c = cards[i];
            if (name && lower(displayName(c)).indexOf(name) < 0 && lower(c.k).indexOf(name) < 0) {
                continue;
            }
            if (colors.length) {
                var cc = c.c || [], hits = 0;
                for (var j = 0; j < colors.length; j++) {
                    if (cc.indexOf(colors[j]) > -1) {
                        hits++;
                    }
                }
                if (mode === 'any' && !hits) {
                    continue;
                }
                if (mode === 'all' && hits < colors.length) {
                    continue;
                }
                if (mode === 'exact' && (hits < colors.length || cc.length !== colors.length)) {
                    continue;
                }
            }
            if (types.length && types.indexOf(c.t) < 0) {
                continue;
            }
            if (!inRange(c.co, cmin, cmax) || !inRange(c._bp, bmin, bmax)) {
                continue;
            }
            if (!inRange((c.r || '').length, rmin, rmax) || !inRange((c.s || '').length, smin, smax)) {
                continue;
            }
            if ((fam && !fam(c.f)) || (kw && !kw(c.kw)) || (art && !art(c.a))) {
                continue;
            }
            if (set || rarity || block) {
                var ok = false, pr = c.pr || [];
                for (var p = 0; p < pr.length; p++) {
                    if ((!set || lower(pr[p][0]) === set || lower(pr[p][0]).indexOf(set) === 0 && set.length > 2) &&
                        (!rarity || pr[p][1] === rarity) && (!block || pr[p][2] === block)) {
                        ok = true;
                        break;
                    }
                }
                if (!ok) {
                    continue;
                }
            }
            if (terms.length) {
                var t = state.text[i] || '';
                var all = true;
                for (var k = 0; k < terms.length; k++) {
                    if (t.indexOf(terms[k]) < 0) {
                        all = false;
                        break;
                    }
                }
                if (!all) {
                    continue;
                }
            }
            out.push(c);
        }

        var sort = q.sort || 'name';
        out.sort(function (a, b) {
            if (sort === 'costup' || sort === 'costdown') {
                var ac = typeof a.co === 'number' ? a.co : 99, bc = typeof b.co === 'number' ? b.co : 99;
                if (ac !== bc) {
                    return sort === 'costup' ? ac - bc : bc - ac;
                }
            } else if (sort === 'bp') {
                var ab = a._bp || -1, bb = b._bp || -1;
                if (ab !== bb) {
                    return bb - ab;
                }
            }
            return a._sort < b._sort ? -1 : a._sort > b._sort ? 1 : 0;
        });
        return out;
    }

    /* ---------- results ---------- */

    function colorBadges(c) {
        return (c.c || []).map(function (col) {
            return el('span', { 'class': 'cs-dot cs-' + slug(col), title: col }, '');
        }).join('');
    }

    function cardLink(c, text) {
        return el('a', { href: mw.util.getUrl(c.p) }, esc(text));
    }

    function renderGrid(list) {
        return list.map(function (c) {
            var img = c.i ? el('img', { loading: 'lazy', src: thumb(c.i, 180), alt: '' }) :
                el('div', { 'class': 'cs-noimg' }, esc('No image'));
            return el('div', { 'class': 'cs-card' },
                el('a', { 'class': 'cs-img', href: mw.util.getUrl(c.p) }, img) +
                el('div', { 'class': 'cs-name' }, cardLink(c, displayName(c))) +
                (c.v ? el('div', { 'class': 'cs-ver' }, esc(c.v)) : '') +
                el('div', { 'class': 'cs-meta' }, colorBadges(c) + ' ' + esc(c.t) +
                    (c.co !== undefined ? esc(' · Cost ' + c.co) : '')));
        }).join('');
    }

    function cell(inner) {
        return el('td', {}, inner);
    }

    function renderList(list) {
        var head = el('tr', {}, ['Name', 'Type', 'Color', 'Cost', 'Highest BP', 'Family', 'Sets'].map(function (h) {
            return el('th', {}, esc(h));
        }).join(''));
        var rows = list.map(function (c) {
            var sets = uniqueSorted((c.pr || []).map(function (p) {
                return p[0];
            }), true);
            var setText = sets.slice(0, 6).join(', ') + (sets.length > 6 ? ' and ' + (sets.length - 6) + ' more' : '');
            return el('tr', {},
                cell(cardLink(c, displayName(c)) +
                    (c.v ? ' ' + el('small', {}, esc('(' + c.v + ')')) : '') +
                    (c.k ? el('br') + el('small', {}, esc(c.k)) : '')) +
                cell(esc(c.t)) +
                cell(colorBadges(c) + ' ' + esc((c.c || []).join(', '))) +
                cell(esc(c.co !== undefined ? c.co : '')) +
                cell(esc(c._bp !== null ? c._bp : '')) +
                cell(esc((c.f || []).join(', '))) +
                cell(esc(setText)));
        }).join('');
        return el('table', { 'class': 'wikitable cs-table' }, head + rows);
    }

    function render(reset) {
        var $res = $root.find('.cs-results');
        var n = state.results.length;
        if (reset) {
            state.shown = 0;
            $res.empty();
        }
        var next = state.results.slice(state.shown, state.shown + PAGE_SIZE);
        state.shown += next.length;
        if (state.view === 'list') {
            $res.html(renderList(state.results.slice(0, state.shown)));
        } else {
            $res.removeClass('cs-listview').addClass('cs-grid').append(renderGrid(next));
        }
        $root.find('.cs-status').text(n === 1 ? '1 card found' : n.toLocaleString('en-US') + ' cards found');
        $root.find('.cs-morewrap').toggle(state.shown < n);
        $root.find('.cs-showmore').text('Show more (' + (n - state.shown).toLocaleString('en-US') + ' left)');
    }

    /* ---------- running a search ---------- */

    function ensureText() {
        if (state.text) {
            return $.Deferred().resolve().promise();
        }
        if (state.textLoading) {
            return state.textLoading;
        }
        $root.find('.cs-status').text('Loading card text for the first text search...');
        var reqs = $.map(state.manifest.text, function (t) {
            return getJson(t, state.manifest.generated, 86400);
        });
        state.textLoading = $.when.apply($, reqs).then(function () {
            var parts = reqs.length === 1 ? [arguments] : arguments;
            var text = [];
            $.each(parts, function (i, a) {
                $.each(a[0].text, function (j, row) {
                    text[row[0]] = lower(row[1] + ' ' + row[2]);
                });
            });
            state.text = text;
        });
        return state.textLoading;
    }

    function run() {
        var q = readForm();
        var hash = toHash(q);
        if (history.replaceState) {
            history.replaceState(null, '', hash ? '#' + hash : location.pathname + location.search);
        }
        var go = function () {
            state.results = search(q);
            render(true);
        };
        if (q.text) {
            ensureText().then(go, function () {
                $root.find('.cs-status').text('The card text could not be loaded. Please try again later.');
            });
        } else {
            go();
        }
    }

    function bind() {
        var $f = $root.find('.cs-form');
        $f.on('input change', function () {
            clearTimeout(timer);
            timer = setTimeout(run, 250);
        });
        $f.on('submit', function (e) {
            e.preventDefault();
            run();
        });
        $f.on('reset', function () {
            setTimeout(run, 0);
        });
        $f.find('.cs-views button').on('click', function () {
            state.view = $(this).data('view');
            $f.find('.cs-views button').removeClass('cs-on');
            $(this).addClass('cs-on');
            $root.find('.cs-results').toggleClass('cs-grid', state.view === 'grid')
                .toggleClass('cs-listview', state.view === 'list');
            run();
        });
        $root.find('.cs-showmore').on('click', function () {
            render(false);
        });
    }

    /* ---------- start ---------- */

    function prepare(manifestData, parts) {
        var cards = [], fam = [], kw = [], art = [];
        parts.sort(function (a, b) {
            return a.start - b.start;
        });
        $.each(parts, function (i, p) {
            cards = cards.concat(p.cards);
        });
        $.each(cards, function (i, c) {
            c._bp = maxBp(c);
            c._sort = lower(displayName(c)) + ' ' + lower(c.v);
            fam = fam.concat(c.f || []);
            kw = kw.concat(c.kw || []);
            art = art.concat(c.a || []);
        });
        state.manifest = manifestData;
        state.cards = cards;
        state.lists = { fam: uniqueSorted(fam), kw: uniqueSorted(kw), art: uniqueSorted(art) };
    }

    function init($container) {
        $root = $container.addClass('cs-root').text('Loading the card list...');
        getJson(MANIFEST, null, 300).then(function (m) {
            var reqs = $.map(m.core, function (t) {
                return getJson(t, m.generated, 86400);
            });
            return $.when.apply($, reqs).then(function () {
                var args = reqs.length === 1 ? [arguments] : arguments;
                var parts = $.map(args, function (a) {
                    return [a[0]];
                });
                prepare(m, parts);
                buildForm();
                var q = fromHash();
                writeForm(q);
                $root.find('.cs-views button').removeClass('cs-on')
                    .filter('[data-view="' + state.view + '"]').addClass('cs-on');
                $root.find('.cs-results').addClass(state.view === 'grid' ? 'cs-grid' : 'cs-listview');
                bind();
                run();
            });
        }).fail(function () {
            $root.text('The card list could not be loaded. Please refresh the page or try again later.');
        });
    }

    var CSS =
        '.cs-root{margin:1em 0}' +
        '.cs-form{border:1px solid var(--theme-border-color,#ccc);border-radius:6px;padding:10px 12px;margin-bottom:10px}' +
        '.cs-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:6px 0}' +
        '.cs-label{font-weight:bold;min-width:90px}' +
        '.cs-gap{min-width:0;margin-left:14px}' +
        '.cs-wide{flex:1;min-width:220px}' +
        '.cs-form input[type=number]{width:80px}' +
        '.cs-check{white-space:nowrap;cursor:pointer}' +
        '.cs-more summary{cursor:pointer;margin:6px 0;font-weight:bold}' +
        '.cs-bar{border-top:1px solid var(--theme-border-color,#ccc);padding-top:8px;margin-top:8px}' +
        '.cs-views button.cs-on{font-weight:bold;text-decoration:underline}' +
        '.cs-reset{margin-left:auto}' +
        '.cs-status{font-weight:bold;margin:8px 0}' +
        '.cs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}' +
        '.cs-card{text-align:center;font-size:90%}' +
        '.cs-card img{width:100%;max-width:180px;height:auto;border-radius:4px}' +
        '.cs-noimg{aspect-ratio:63/88;display:flex;align-items:center;justify-content:center;' +
        'border:1px dashed var(--theme-border-color,#ccc);border-radius:4px}' +
        '.cs-name{font-weight:bold;margin-top:4px;word-break:break-word}' +
        '.cs-ver,.cs-meta{font-size:90%;opacity:.85}' +
        '.cs-dot{display:inline-block;width:10px;height:10px;border-radius:50%;border:1px solid rgba(0,0,0,.3);vertical-align:middle}' +
        '.cs-dot.cs-red{background:#d33}.cs-dot.cs-purple{background:#8e44ad}.cs-dot.cs-green{background:#2e9e44}' +
        '.cs-dot.cs-white{background:#fff}.cs-dot.cs-yellow{background:#f1c40f}.cs-dot.cs-blue{background:#2a6fdb}' +
        '.cs-table{width:100%}' +
        '.cs-morewrap{text-align:center;margin:14px 0}';

    mw.hook('wikipage.content').add(function ($content) {
        var $c = $content.find('#card-search');
        if ($c.length && !$c.data('cs-started')) {
            $c.data('cs-started', true);
            mw.loader.using(['mediawiki.util']).then(function () {
                mw.util.addCSS(CSS);
                init($c.first());
            });
        }
    });
}(jQuery, mediaWiki));