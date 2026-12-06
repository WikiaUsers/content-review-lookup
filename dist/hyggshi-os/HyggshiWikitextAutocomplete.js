/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi WikitextAutocomplete v1.0.0
 * Suggestions while writing wikitext: template names, template parameters,
 * namespaces, categories and internal links. For people who write wiki content
 * (use AutocompleteCSSJS for CSS/JS pages).
 * ES5 syntax only (Fandom's JS parser rejects newer syntax).
 */
(function () {
    "use strict";

    if (window.HyggshiWikitextAutocomplete) { return; }
    if (!window.mw || !mw.config || typeof document === "undefined") { return; }

    var VERSION = "1.0.0";

    var action = mw.config.get("wgAction");
    if (action !== "edit" && action !== "submit") { return; }

    var model = String(mw.config.get("wgPageContentModel") || "wikitext").toLowerCase();
    if (model !== "wikitext") { return; }
    if (/\.(css|js|json)$/i.test(String(mw.config.get("wgPageName") || ""))) { return; }

    var DEFAULTS = {
        debounceMs: 180,
        maxItems: 8,
        minChars: 1,              // characters needed before searching titles
        cacheTtlMs: 5 * 60 * 1000,
        suggestNamespaces: true,
        suggestMagicWords: true,
        acceptKeys: ["Enter", "Tab"],
        extraTemplates: []        // names to always offer, e.g. ["Infobox character"]
    };

    function merge(base, extra) {
        var out = {}, k;
        for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) { out[k] = base[k]; } }
        if (extra) { for (k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) { out[k] = extra[k]; } } }
        return out;
    }

    var CONFIG = merge(DEFAULTS, window.HyggshiWikitextAutocompleteConfig);

    var MAGIC = [
        "#if:", "#ifeq:", "#ifexist:", "#iferror:", "#ifexpr:", "#switch:", "#expr:", "#tag:", "#time:",
        "#titleparts:", "#invoke:", "#language:", "lc:", "uc:", "lcfirst:", "ucfirst:", "urlencode:",
        "anchorencode:", "padleft:", "padright:", "ns:", "localurl:", "fullurl:", "plural:", "gender:",
        "PAGENAME", "FULLPAGENAME", "BASEPAGENAME", "SUBPAGENAME", "NAMESPACE", "SITENAME",
        "CURRENTYEAR", "CURRENTMONTH", "CURRENTDAY", "CURRENTTIME", "NUMBEROFARTICLES", "REVISIONID",
        "!", "=", "subst:", "safesubst:"
    ];

    /* ====================================================================
     * Context detection (pure, exposed through the API for testing)
     * ==================================================================== */

    // Splits template arguments on | at depth 0 (ignores pipes inside {{ }} and [[ ]]).
    function splitArgs(seg) {
        var parts = [], cur = "", depth = 0, i = 0;
        while (i < seg.length) {
            var two = seg.substr(i, 2), c = seg.charAt(i);
            if (two === "{{" || two === "[[") { depth++; cur += two; i += 2; continue; }
            if ((two === "}}" || two === "]]") && depth > 0) { depth--; cur += two; i += 2; continue; }
            if (c === "|" && depth === 0) { parts.push(cur); cur = ""; i++; continue; }
            cur += c; i++;
        }
        parts.push(cur);
        return parts;
    }

    function innermostOpen(before) {
        // Stack scan for unclosed "{{" (template) or "{{{" (parameter reference).
        var stack = [], i = 0, base = Math.max(0, before.length - 6000);
        i = base;
        while (i < before.length) {
            if (before.substr(i, 3) === "{{{") { stack.push({ p: true, i: i }); i += 3; }
            else if (before.substr(i, 2) === "{{") { stack.push({ p: false, i: i }); i += 2; }
            else if (before.substr(i, 3) === "}}}" && stack.length && stack[stack.length - 1].p) { stack.pop(); i += 3; }
            else if (before.substr(i, 2) === "}}" && stack.length) { stack.pop(); i += 2; }
            else { i++; }
        }
        return stack.length ? stack[stack.length - 1] : null;
    }

    function parseContext(text, caret) {
        var before = String(text).substring(0, caret);

        // 1. Internal link: [[query
        var li = before.lastIndexOf("[[");
        if (li !== -1) {
            var seg = before.substring(li + 2);
            if (!/[\[\]|{}\n<>]/.test(seg)) {
                var colon = seg.charAt(0) === ":" ? 1 : 0;
                return { type: "link", query: seg.substring(colon), start: li + 2 + colon, end: caret };
            }
        }

        // 2. Template name or parameter: {{Name|param
        var open = innermostOpen(before);
        if (open && !open.p) {
            var inner = before.substring(open.i + 2);
            var parts = splitArgs(inner);
            if (parts.length === 1) {
                if (/\n/.test(inner)) { return null; }
                var lead = inner.match(/^\s*/)[0].length;
                var name = inner.substring(lead), skip = 0;
                var pre = /^(safe)?subst:/i.exec(name);
                if (pre) { skip = pre[0].length; name = name.substring(skip); }
                if (/[{}<>\[\]]/.test(name)) { return null; }
                return { type: "template", query: name, start: open.i + 2 + lead + skip, end: caret };
            }
            var templateName = parts[0].trim();
            var last = parts[parts.length - 1];
            if (!templateName || /^#|:/.test(templateName) || /[{}\[\]]/.test(templateName)) { return null; }
            if (last.indexOf("=") !== -1) { return null; } // typing a value
            var used = [], j, eq;
            for (j = 1; j < parts.length - 1; j++) {
                eq = parts[j].indexOf("=");
                if (eq > 0) { used.push(parts[j].substring(0, eq).trim().toLowerCase()); }
            }
            var leadParam = last.match(/^\s*/)[0].length;
            return {
                type: "param", template: templateName, used: used,
                query: last.substring(leadParam), start: caret - last.length + leadParam, end: caret
            };
        }
        return null;
    }

    /* ====================================================================
     * Data sources
     * ==================================================================== */

    var cache = {};
    var token = 0;

    function cached(key) {
        var hit = cache[key];
        return hit && Date.now() - hit.t < CONFIG.cacheTtlMs ? hit.v : null;
    }
    function store(key, value) { cache[key] = { t: Date.now(), v: value }; return value; }

    function apiUrl() {
        try { return mw.util.wikiScript("api"); } catch (e) { return "/api.php"; }
    }

    function api(params) {
        if (typeof fetch !== "function" || typeof URLSearchParams !== "function") { return Promise.reject(new Error("unsupported")); }
        params.format = "json";
        params.formatversion = "2";
        return fetch(apiUrl() + "?" + new URLSearchParams(params).toString(), { credentials: "same-origin" })
            .then(function (r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
            .then(function (data) { if (data.error) { throw new Error(data.error.code || "api"); } return data; });
    }

    function prefixSearch(query, namespace) {
        var key = "ps:" + namespace + ":" + query.toLowerCase();
        var hit = cached(key);
        if (hit) { return Promise.resolve(hit); }
        return api({ action: "query", list: "prefixsearch", pssearch: query, psnamespace: String(namespace), pslimit: String(CONFIG.maxItems + 4) })
            .then(function (d) {
                return store(key, ((d.query && d.query.prefixsearch) || []).map(function (p) { return p.title; }));
            })
            .catch(function () {
                // Fallback for wikis without prefixsearch.
                return api({ action: "query", list: "allpages", apprefix: query, apnamespace: String(namespace), aplimit: String(CONFIG.maxItems + 4) })
                    .then(function (d) {
                        var nsName = (mw.config.get("wgFormattedNamespaces") || {})[namespace] || "";
                        return store(key, ((d.query && d.query.allpages) || []).map(function (p) { return p.title || (nsName ? nsName + ":" : "") + p.title; }));
                    });
            });
    }

    function templateParams(name) {
        var key = "tp:" + name.toLowerCase();
        var hit = cached(key);
        if (hit) { return Promise.resolve(hit); }
        return api({
            action: "query", prop: "revisions", rvprop: "content", rvslots: "main",
            titles: "Template:" + name, redirects: "1"
        }).then(function (d) {
            var page = d.query && d.query.pages && d.query.pages[0];
            var rev = page && page.revisions && page.revisions[0];
            var src = rev && ((rev.slots && rev.slots.main && rev.slots.main.content) || rev.content) || "";
            var found = [], seen = {}, re = /\{\{\{\s*([^{}|#<>\n=]+?)\s*(?:\||\}\}\})/g, m;
            while ((m = re.exec(src))) {
                var p = m[1].trim();
                if (p && !seen[p.toLowerCase()]) { seen[p.toLowerCase()] = true; found.push(p); }
            }
            return store(key, found);
        });
    }

    function namespaceIds() {
        // name (lowercase) -> id, including aliases.
        var ids = mw.config.get("wgNamespaceIds") || {}, out = {}, k;
        for (k in ids) { if (Object.prototype.hasOwnProperty.call(ids, k)) { out[k.toLowerCase().replace(/_/g, " ")] = ids[k]; } }
        return out;
    }

    function namespaceNames() {
        var names = mw.config.get("wgFormattedNamespaces") || {}, out = [], id;
        for (id in names) {
            if (Object.prototype.hasOwnProperty.call(names, id) && parseInt(id, 10) > 0 && names[id]) { out.push(names[id]); }
        }
        return out;
    }

    /* ====================================================================
     * Building suggestions
     * ==================================================================== */

    function startsWithCI(text, prefix) { return text.toLowerCase().indexOf(prefix.toLowerCase()) === 0; }

    function localMatches(list, query, type, limit) {
        var out = [], i;
        for (i = 0; i < list.length && out.length < limit; i++) {
            if (startsWithCI(list[i], query)) { out.push({ label: list[i], insert: list[i], type: type }); }
        }
        return out;
    }

    function suggest(ctx) {
        var q = ctx.query, max = CONFIG.maxItems, ids, t;

        if (ctx.type === "param") {
            return templateParams(ctx.template).then(function (params) {
                var items = [];
                params.forEach(function (p) {
                    if (ctx.used.indexOf(p.toLowerCase()) !== -1) { return; }
                    if (startsWithCI(p, q)) { items.push({ label: p, insert: p + "=", type: "param" }); }
                });
                return items.slice(0, max);
            });
        }

        if (q.length < CONFIG.minChars) { return Promise.resolve([]); }

        if (ctx.type === "template") {
            var local = localMatches(CONFIG.extraTemplates, q, "template", max);
            if (CONFIG.suggestMagicWords) { local = local.concat(localMatches(MAGIC, q, "magic", max)); }
            if (/^#|:/.test(q)) { return Promise.resolve(local.slice(0, max)); }
            return prefixSearch(q, 10).then(function (titles) {
                var items = titles.map(function (title) {
                    var short = title.replace(/^[^:]+:/, "");
                    return { label: short, insert: short, type: "template" };
                });
                return local.concat(items).slice(0, max);
            }, function () { return local.slice(0, max); });
        }

        // link
        ids = namespaceIds();
        var colon = q.indexOf(":");
        if (colon > 0) {
            var nsName = q.substring(0, colon).trim().toLowerCase();
            var nsId = ids[nsName];
            if (nsId !== undefined && nsId >= 0) {
                var rest = q.substring(colon + 1);
                if (!rest.trim()) { return Promise.resolve([]); }
                return prefixSearch(rest.replace(/^\s+/, ""), nsId).then(function (titles) {
                    return titles.slice(0, max).map(function (title) {
                        return { label: title, insert: title, type: nsId === 14 ? "category" : "page" };
                    });
                }, function () { return []; });
            }
        }
        var nsItems = [];
        if (CONFIG.suggestNamespaces && q.indexOf(":") === -1) {
            nsItems = localMatches(namespaceNames(), q, "namespace", 4).map(function (item) {
                return { label: item.label + ":", insert: item.label + ":", type: "namespace" };
            });
        }
        return prefixSearch(q, 0).then(function (titles) {
            var items = titles.map(function (title) { return { label: title, insert: title, type: "page" }; });
            return nsItems.concat(items).slice(0, max);
        }, function () { return nsItems; });
    }

    /* ====================================================================
     * Caret position (mirror element technique)
     * ==================================================================== */

    var MIRROR_PROPS = [
        "boxSizing", "width", "height", "overflowX", "overflowY",
        "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
        "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
        "fontStyle", "fontVariant", "fontWeight", "fontStretch", "fontSize", "fontFamily",
        "lineHeight", "textAlign", "textTransform", "textIndent", "letterSpacing", "wordSpacing", "tabSize"
    ];

    function caretCoords(textarea, position) {
        var style = window.getComputedStyle(textarea), mirror = document.createElement("div"), i;
        for (i = 0; i < MIRROR_PROPS.length; i++) { mirror.style[MIRROR_PROPS[i]] = style[MIRROR_PROPS[i]]; }
        mirror.style.position = "absolute";
        mirror.style.visibility = "hidden";
        mirror.style.top = "0";
        mirror.style.left = "-9999px";
        mirror.style.whiteSpace = "pre-wrap";
        mirror.style.wordWrap = "break-word";
        mirror.textContent = textarea.value.substring(0, position);
        var marker = document.createElement("span");
        marker.textContent = textarea.value.substring(position) || ".";
        mirror.appendChild(marker);
        document.body.appendChild(mirror);
        var rect = textarea.getBoundingClientRect();
        var lineHeight = parseFloat(style.lineHeight) || (parseFloat(style.fontSize) || 13) * 1.4;
        var coords = {
            left: rect.left + marker.offsetLeft - textarea.scrollLeft,
            top: rect.top + marker.offsetTop - textarea.scrollTop,
            height: lineHeight
        };
        document.body.removeChild(mirror);
        return coords;
    }

    /* ====================================================================
     * UI
     * ==================================================================== */

    var ta = null, list = null, listeners = [], timer = null;
    var state = { open: false, items: [], index: 0, ctx: null };
    var suppressInput = false;

    function listen(target, type, fn, capture) {
        target.addEventListener(type, fn, !!capture);
        listeners.push({ t: target, y: type, f: fn, c: !!capture });
    }

    var TYPE_LABEL = { template: "template", param: "parameter", category: "category", page: "page", namespace: "namespace", magic: "magic" };

    function close() {
        state.open = false;
        state.items = [];
        if (list) { list.style.display = "none"; }
        if (ta) { ta.removeAttribute("aria-activedescendant"); }
    }

    function highlight() {
        var nodes = list.childNodes, i;
        for (i = 0; i < nodes.length; i++) {
            nodes[i].className = "hsi-wta-item" + (i === state.index ? " hsi-wta-active" : "");
            nodes[i].setAttribute("aria-selected", i === state.index ? "true" : "false");
        }
        var active = nodes[state.index];
        if (active) {
            ta.setAttribute("aria-activedescendant", active.id);
            if (active.scrollIntoView && list.scrollHeight > list.clientHeight) {
                var top = active.offsetTop, bottom = top + active.offsetHeight;
                if (top < list.scrollTop) { list.scrollTop = top; }
                else if (bottom > list.scrollTop + list.clientHeight) { list.scrollTop = bottom - list.clientHeight; }
            }
        }
    }

    function render() {
        while (list.firstChild) { list.removeChild(list.firstChild); }
        state.items.forEach(function (item, i) {
            var li = document.createElement("li");
            li.id = "hsi-wta-opt-" + i;
            li.setAttribute("role", "option");
            var label = document.createElement("span");
            label.className = "hsi-wta-label";
            label.textContent = item.label;
            var tag = document.createElement("span");
            tag.className = "hsi-wta-tag hsi-wta-tag-" + item.type;
            tag.textContent = TYPE_LABEL[item.type] || item.type;
            li.appendChild(label);
            li.appendChild(tag);
            li.addEventListener("mousedown", function (e) { e.preventDefault(); accept(i); });
            li.addEventListener("mousemove", function () { if (state.index !== i) { state.index = i; highlight(); } });
            list.appendChild(li);
        });
        var pos = caretCoords(ta, ta.selectionStart);
        list.style.display = "block";
        var width = list.offsetWidth, height = list.offsetHeight;
        var left = Math.max(8, Math.min(pos.left, window.innerWidth - width - 8));
        var top = pos.top + pos.height + 4;
        if (top + height > window.innerHeight - 8) { top = Math.max(8, pos.top - height - 4); }
        list.style.left = left + "px";
        list.style.top = top + "px";
        highlight();
    }

    function accept(index) {
        var item = state.items[index], ctx = state.ctx;
        if (!item || !ctx) { return; }
        var value = ta.value;
        var text = item.insert, after = value.substring(ctx.end), close_ = "", caret;

        if (ctx.type === "link" && item.type !== "namespace") {
            // Keep a display part or an existing closer when present, otherwise close the link.
            if (!/^(\]\]|\|)/.test(after)) { close_ = "]]"; }
        } else if (ctx.type === "template") {
            if (!/^(\}\}|\|)/.test(after)) { close_ = "}}"; }
        }
        ta.value = value.substring(0, ctx.start) + text + close_ + after;
        caret = ctx.start + text.length;
        ta.setSelectionRange(caret, caret);
        ta.focus();
        close();
        // Let other tools (and MediaWiki's own listeners) know the text changed.
        suppressInput = true;
        try {
            var ev = document.createEvent("Event");
            ev.initEvent("input", true, false);
            ta.dispatchEvent(ev);
        } catch (e) { /* ignore */ }
        suppressInput = false;
        // A namespace prefix or a template name invites the next suggestion straight away.
        if (item.type === "namespace") { schedule(0); }
    }

    function run() {
        if (!ta || ta.selectionStart !== ta.selectionEnd) { close(); return; }
        var ctx = parseContext(ta.value, ta.selectionStart);
        if (!ctx) { close(); return; }
        var my = ++token;
        suggest(ctx).then(function (items) {
            if (my !== token) { return; }
            if (!items.length) { close(); return; }
            // Do not offer a suggestion that is exactly what is typed already.
            if (items.length === 1 && items[0].insert === ctx.query) { close(); return; }
            state.items = items;
            state.index = 0;
            state.ctx = ctx;
            state.open = true;
            render();
        }, close);
    }

    function schedule(delay) {
        clearTimeout(timer);
        timer = setTimeout(run, delay === undefined ? CONFIG.debounceMs : delay);
    }

    function onKeydown(e) {
        if (!state.open) { return; }
        var key = e.key;
        if (key === "ArrowDown") { e.preventDefault(); state.index = (state.index + 1) % state.items.length; highlight(); }
        else if (key === "ArrowUp") { e.preventDefault(); state.index = (state.index - 1 + state.items.length) % state.items.length; highlight(); }
        else if (key === "Escape") { e.preventDefault(); close(); }
        else if (CONFIG.acceptKeys.indexOf(key) !== -1 && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            accept(state.index);
        }
    }

    function onInput() {
        // Skip the input event we fire ourselves right after accepting a suggestion.
        if (suppressInput) { return; }
        schedule();
    }

    function destroy() {
        clearTimeout(timer);
        token++;
        for (var i = 0; i < listeners.length; i++) {
            listeners[i].t.removeEventListener(listeners[i].y, listeners[i].f, listeners[i].c);
        }
        listeners = [];
        if (list && list.parentNode) { list.parentNode.removeChild(list); }
        window.HyggshiWikitextAutocomplete = false;
    }

    function init() {
        ta = document.getElementById("wpTextbox1");
        if (!ta) { return; }
        list = document.createElement("ul");
        list.className = "hsi-wta-list";
        list.setAttribute("role", "listbox");
        list.style.display = "none";
        document.body.appendChild(list);
        ta.setAttribute("aria-autocomplete", "list");

        listen(ta, "input", onInput);
        listen(ta, "keydown", onKeydown, true);
        listen(ta, "blur", function () { setTimeout(close, 120); });
        listen(ta, "click", close);
        listen(window, "scroll", close, true);
        listen(window, "resize", close);
    }

    window.HyggshiWikitextAutocomplete = true;
    window.HyggshiWikitextAutocompleteVersion = VERSION;
    window.HyggshiWikitextAutocompleteAPI = {
        version: VERSION,
        config: CONFIG,
        parseContext: parseContext,
        suggest: suggest,
        trigger: function () { schedule(0); },
        destroy: destroy
    };

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
    else { init(); }
})();