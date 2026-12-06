/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi WikiPageAudit v1.0.0
 * Quality checks for article pages: categories, broken internal links,
 * title and heading structure, introduction, length and images.
 * ES5 syntax only (Fandom's JS parser rejects newer syntax).
 */
(function () {
    "use strict";

    if (window.HyggshiWikiPageAudit) { return; }
    if (!window.mw || !mw.config || typeof document === "undefined") { return; }

    var VERSION = "1.0.0";

    var DEFAULTS = {
        namespaces: [0],              // namespace numbers to audit (0 = articles)
        contentSelector: "#mw-content-text .mw-parser-output, #mw-content-text, .page-content",
        minIntroWords: 15,            // intro paragraph shorter than this is flagged
        minArticleWords: 100,         // shorter pages are reported as stubs
        maxTitleLength: 80,
        maxHeadingLength: 80,
        requireCategory: true,
        checkImages: true,
        texts: {
            button: "Audit page",
            title: "Page audit",
            close: "Close",
            edit: "Edit page",
            score: "Quality score"
        }
    };

    function merge(base, extra) {
        var out = {}, k;
        for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) { out[k] = base[k]; } }
        if (extra && typeof extra === "object") {
            for (k in extra) {
                if (!Object.prototype.hasOwnProperty.call(extra, k)) { continue; }
                out[k] = (base[k] && typeof base[k] === "object" && !(base[k] instanceof Array) &&
                    extra[k] && typeof extra[k] === "object") ? merge(base[k], extra[k]) : extra[k];
            }
        }
        return out;
    }

    var CONFIG = merge(DEFAULTS, window.HyggshiWikiPageAuditConfig);

    function inArray(list, value) {
        for (var i = 0; i < list.length; i++) { if (list[i] === value) { return true; } }
        return false;
    }

    function words(text) {
        var t = String(text || "").replace(/\s+/g, " ").trim();
        return t ? t.split(" ").length : 0;
    }

    var SKIP = ".portable-infobox, aside, table, .toc, #toc, .mw-editsection, .navbox, .noprint, .hatnote, .mw-empty-elt, style, script, figure, .thumb, .gallery";

    function matches(node, selector) {
        var fn = node.matches || node.msMatchesSelector || node.webkitMatchesSelector;
        return !!fn && fn.call(node, selector);
    }

    function insideSkipped(node, root) {
        while (node && node !== root && node.nodeType === 1) {
            if (matches(node, SKIP)) { return true; }
            node = node.parentNode;
        }
        return false;
    }

    function headingLevel(node) { return parseInt(node.tagName.charAt(1), 10); }

    function headingText(node) {
        var clone = node.cloneNode(true);
        var junk = clone.querySelectorAll(".mw-editsection, .mw-editsection-bracket");
        for (var i = 0; i < junk.length; i++) { junk[i].parentNode.removeChild(junk[i]); }
        return (clone.textContent || "").replace(/\s+/g, " ").trim();
    }

    /* ---------- pure audit (exposed through the API for testing) ---------- */

    function audit(root, ctx) {
        var results = [];
        function add(status, id, label, detail) {
            results.push({ status: status, id: id, label: label, detail: detail || "" });
        }

        // --- Title
        var title = String(ctx.title || "");
        if (title.length > CONFIG.maxTitleLength) {
            add("warn", "title-length", "Title is long", title.length + " characters (limit " + CONFIG.maxTitleLength + ").");
        } else if (/^[a-zà-ỹ]/.test(title) && ctx.namespace === 0 && !/^[a-z]+\s*:/.test(title)) {
            add("warn", "title-case", "Title starts with a lowercase letter", "\"" + title + "\"");
        } else if (/\s{2,}|^\s|\s$/.test(title)) {
            add("warn", "title-space", "Title has extra spaces", "\"" + title + "\"");
        } else if (/[.!?,;:]$/.test(title)) {
            add("warn", "title-punct", "Title ends with punctuation", "\"" + title + "\"");
        } else {
            add("pass", "title", "Title looks fine", "\"" + title + "\"");
        }

        // --- Categories
        var cats = ctx.categories || [];
        if (CONFIG.requireCategory) {
            if (!cats.length) { add("fail", "category", "No categories", "Add at least one [[Category:...]]."); }
            else { add("pass", "category", cats.length + " categor" + (cats.length === 1 ? "y" : "ies"), cats.join(", ")); }
        }

        // --- Broken internal links
        var broken = root.querySelectorAll("a.new").length, i;
        if (broken) { add("warn", "broken-links", broken + " broken internal link" + (broken === 1 ? "" : "s"), "Links to pages that do not exist (red links)."); }
        else { add("pass", "broken-links", "No broken internal links"); }

        // --- Headings
        var headings = root.querySelectorAll("h1, h2, h3, h4, h5, h6"), list = [], h;
        for (i = 0; i < headings.length; i++) {
            h = headings[i];
            if (matches(h, ".portable-infobox *, aside *, .toc *, #toc *, .mw-toc-heading, #mw-toc-heading, [class*='pi-']") ||
                h.className.indexOf("pi-") !== -1 || (h.id === "mw-toc-heading")) { continue; }
            list.push(h);
        }
        var problems = [], seen = {}, prevLevel = 1, text, level;
        for (i = 0; i < list.length; i++) {
            h = list[i];
            level = headingLevel(h);
            text = headingText(h);
            if (level === 1) { problems.push("Heading \"" + text + "\" uses H1 (reserved for the page title)."); }
            if (level > prevLevel + 1 && i > 0) { problems.push("Heading level jumps from H" + prevLevel + " to H" + level + " at \"" + text + "\"."); }
            if (text.length > CONFIG.maxHeadingLength) { problems.push("Heading \"" + text.substring(0, 40) + "...\" is very long."); }
            if (!text) { problems.push("Empty heading found."); }
            var key = text.toLowerCase();
            if (key && seen[key]) { problems.push("Duplicate heading \"" + text + "\"."); }
            seen[key] = true;
            prevLevel = level;
        }
        // Empty sections: a heading followed directly by another heading (same or higher level) or the end.
        for (i = 0; i < list.length; i++) {
            var node = list[i].nextElementSibling || (list[i].parentNode && list[i].parentNode.nextElementSibling);
            var hasContent = false;
            while (node && !/^H[1-6]$/.test(node.tagName) && !(node.querySelector && node.querySelector("h1, h2, h3, h4, h5, h6"))) {
                if (words(node.textContent) > 0 || node.querySelector && node.querySelector("img")) { hasContent = true; break; }
                node = node.nextElementSibling;
            }
            if (!hasContent) { problems.push("Section \"" + headingText(list[i]) + "\" is empty."); }
        }
        if (problems.length) {
            add("warn", "headings", problems.length + " heading issue" + (problems.length === 1 ? "" : "s"), problems.slice(0, 6).join("\n"));
        } else if (list.length) {
            add("pass", "headings", "Heading structure is consistent", list.length + " heading" + (list.length === 1 ? "" : "s") + ".");
        } else {
            add("info", "headings", "No headings", "Longer articles read better with sections.");
        }

        // --- Introduction: first real paragraph before the first section heading.
        var intro = "", firstHeading = list.length ? list[0] : null, ps = root.querySelectorAll("p"), p;
        for (i = 0; i < ps.length; i++) {
            p = ps[i];
            if (insideSkipped(p, root)) { continue; }
            if (firstHeading && (firstHeading.compareDocumentPosition(p) & 4) /* p follows heading */) { break; }
            if (words(p.textContent) > 0) { intro = p.textContent; break; }
        }
        var introWords = words(intro);
        if (!introWords) { add("fail", "intro", "No introduction", "Add an opening paragraph before the first heading."); }
        else if (introWords < CONFIG.minIntroWords) {
            add("warn", "intro", "Introduction is very short", introWords + " words (aim for " + CONFIG.minIntroWords + "+).");
        } else { add("pass", "intro", "Has an introduction", introWords + " words."); }

        // --- Length
        var total = 0;
        for (i = 0; i < ps.length; i++) { if (!insideSkipped(ps[i], root)) { total += words(ps[i].textContent); } }
        if (total < CONFIG.minArticleWords) { add("info", "length", "Short article", total + " words of body text (stub?)."); }
        else { add("pass", "length", "Article length", total + " words of body text."); }

        // --- Images
        if (CONFIG.checkImages) {
            var imgs = root.querySelectorAll("img");
            var real = 0;
            for (i = 0; i < imgs.length; i++) { if ((imgs[i].getAttribute("width") || 100) > 30) { real++; } }
            if (!real) { add("info", "images", "No images", "A picture or infobox image helps readers."); }
            else { add("pass", "images", real + " image" + (real === 1 ? "" : "s")); }
        }

        var score = 100, j;
        for (j = 0; j < results.length; j++) {
            if (results[j].status === "fail") { score -= 20; }
            else if (results[j].status === "warn") { score -= 8; }
            else if (results[j].status === "info") { score -= 3; }
        }
        return { score: Math.max(0, score), results: results };
    }

    /* ---------- page integration ---------- */

    var ns = mw.config.get("wgNamespaceNumber");
    var listeners = [], button = null, panel = null;

    function listen(target, type, fn, capture) {
        target.addEventListener(type, fn, !!capture);
        listeners.push({ t: target, y: type, f: fn, c: !!capture });
    }

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (text !== undefined) { node.appendChild(document.createTextNode(text)); }
        return node;
    }

    function findRoot() {
        var parts = CONFIG.contentSelector.split(","), i, node;
        for (i = 0; i < parts.length; i++) {
            node = document.querySelector(parts[i].trim());
            if (node) { return node; }
        }
        return null;
    }

    function currentAudit() {
        var root = findRoot();
        if (!root) { return null; }
        return audit(root, {
            title: String(mw.config.get("wgTitle") || mw.config.get("wgPageName") || "").replace(/_/g, " "),
            namespace: ns,
            categories: mw.config.get("wgCategories") || []
        });
    }

    function closePanel() {
        if (!panel) { return; }
        document.removeEventListener("keydown", panel.onKey, true);
        panel.root.parentNode.removeChild(panel.root);
        panel = null;
        if (button) { button.focus(); }
    }

    var ICONS = { pass: "✔", warn: "⚠", fail: "✖", info: "ℹ" };

    function openPanel() {
        closePanel();
        var data = currentAudit();
        var T = CONFIG.texts;
        var root = el("aside", "hsi-wpa-panel");
        root.setAttribute("role", "dialog");
        root.setAttribute("aria-label", T.title);

        var head = el("div", "hsi-wpa-head");
        head.appendChild(el("strong", "hsi-wpa-title", T.title));
        var close = el("button", "hsi-wpa-close", T.close);
        close.type = "button";
        close.addEventListener("click", closePanel);
        head.appendChild(close);
        root.appendChild(head);

        if (!data) {
            root.appendChild(el("p", "hsi-wpa-empty", "Could not find the page content to audit."));
        } else {
            var grade = data.score >= 85 ? "good" : data.score >= 60 ? "ok" : "poor";
            var scoreBox = el("div", "hsi-wpa-score hsi-wpa-" + grade);
            scoreBox.appendChild(el("span", "hsi-wpa-score-num", String(data.score)));
            scoreBox.appendChild(el("span", "hsi-wpa-score-label", T.score + " / 100"));
            root.appendChild(scoreBox);

            var ul = el("ul", "hsi-wpa-list");
            data.results.forEach(function (r) {
                var li = el("li", "hsi-wpa-item hsi-wpa-" + r.status);
                li.appendChild(el("span", "hsi-wpa-icon", ICONS[r.status] || ""));
                var body = el("div", "hsi-wpa-body");
                body.appendChild(el("div", "hsi-wpa-label", r.label));
                if (r.detail) { body.appendChild(el("div", "hsi-wpa-detail", r.detail)); }
                li.appendChild(body);
                ul.appendChild(li);
            });
            root.appendChild(ul);
        }

        var edit = el("a", "hsi-wpa-edit", T.edit);
        try { edit.href = mw.util.getUrl(mw.config.get("wgPageName"), { action: "edit" }); } catch (e) { edit.href = "?action=edit"; }
        root.appendChild(edit);

        function onKey(e) {
            if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); closePanel(); }
        }
        document.addEventListener("keydown", onKey, true);
        document.body.appendChild(root);
        panel = { root: root, onKey: onKey };
        close.focus();
    }

    function destroy() {
        closePanel();
        for (var i = 0; i < listeners.length; i++) {
            listeners[i].t.removeEventListener(listeners[i].y, listeners[i].f, listeners[i].c);
        }
        listeners = [];
        if (button && button.parentNode) { button.parentNode.removeChild(button); }
        window.HyggshiWikiPageAudit = false;
    }

    function init() {
        window.HyggshiWikiPageAuditAPI = {
            version: VERSION, config: CONFIG, audit: audit, run: currentAudit, open: openPanel, destroy: destroy
        };
        if (mw.config.get("wgAction") !== "view") { return; }
        if (!inArray(CONFIG.namespaces, ns)) { return; }
        if (document.querySelector(".redirectMsg")) { return; }
        button = el("button", "hsi-wpa-button", CONFIG.texts.button);
        button.type = "button";
        listen(button, "click", openPanel);
        document.body.appendChild(button);
    }

    window.HyggshiWikiPageAudit = true;
    window.HyggshiWikiPageAuditVersion = VERSION;

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
    else { init(); }
})();