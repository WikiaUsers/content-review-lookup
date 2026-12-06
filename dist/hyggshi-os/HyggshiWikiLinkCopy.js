/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi WikiLinkCopy v1.0.0
 * One-click copy of the page URL and wiki/Markdown link syntax.
 * ES5 syntax only (Fandom's JS parser rejects newer syntax).
 */
(function () {
    "use strict";

    if (window.HyggshiWikiLinkCopy) { return; }
    if (!window.mw || !mw.config || typeof document === "undefined") { return; }

    var VERSION = "1.0.0";

    var DEFAULTS = {
        // Where the button is placed (first match wins).
        anchorSelector: ".page-header__title-wrapper, .page-header__title, #firstHeading, h1",
        // Alt+click on an internal link in the content copies its [[wikitext]].
        altClick: true,
        contentSelector: "#mw-content-text, .page-content, .mw-body-content",
        toastMs: 1800,
        texts: {
            button: "Copy link",
            url: "Canonical URL",
            wiki: "[[Page]]",
            wikiPiped: "[[Page|Display text]]",
            markdown: "Markdown link",
            copied: "Copied",
            failed: "Copy failed: press Ctrl+C",
            hint: "Select text on the page first to use it as the display text."
        }
    };

    function merge(base, extra) {
        var out = {}, k;
        for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) { out[k] = base[k]; } }
        if (extra && typeof extra === "object") {
            for (k in extra) {
                if (!Object.prototype.hasOwnProperty.call(extra, k)) { continue; }
                out[k] = (base[k] && typeof base[k] === "object" && extra[k] && typeof extra[k] === "object")
                    ? merge(base[k], extra[k]) : extra[k];
            }
        }
        return out;
    }

    var CONFIG = merge(DEFAULTS, window.HyggshiWikiLinkCopyConfig);
    var listeners = [];
    var button = null, menu = null, toast = null, toastTimer = null;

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

    /* ---------- link builders (pure, exposed through the API) ---------- */

    function pageTitle() {
        var name = mw.config.get("wgPageName") || "";
        return String(name).replace(/_/g, " ");
    }

    function canonicalUrl(title) {
        if (!title) {
            var link = document.querySelector("link[rel=canonical]");
            if (link && link.href) { return link.href; }
            title = pageTitle();
        }
        var path = "/wiki/" + encodeURIComponent(String(title).replace(/ /g, "_")).replace(/%2F/gi, "/").replace(/%3A/gi, ":");
        try {
            if (mw.util && mw.util.getUrl) { path = mw.util.getUrl(String(title).replace(/ /g, "_")); }
        } catch (e) { /* keep default */ }
        return location.origin + path;
    }

    function wikiLink(title) { return "[[" + title + "]]"; }

    function pipedLink(title, display) {
        display = String(display || "").replace(/\s+/g, " ").trim();
        if (!display || display === title) { display = "Display text"; }
        return "[[" + title + "|" + display + "]]";
    }

    function markdownLink(title, url) {
        var safe = String(title).replace(/([\[\]\\])/g, "\\$1");
        var href = String(url).replace(/\)/g, "%29").replace(/\(/g, "%28");
        return "[" + safe + "](" + href + ")";
    }

    function selectionText() {
        try { return String(window.getSelection ? window.getSelection().toString() : "").trim(); }
        catch (e) { return ""; }
    }

    /* ---------- clipboard + toast ---------- */

    function showToast(message, isError) {
        if (!toast) {
            toast = el("div", "hsi-wlc-toast");
            toast.setAttribute("role", "status");
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.className = "hsi-wlc-toast hsi-wlc-show" + (isError ? " hsi-wlc-error" : "");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.className = "hsi-wlc-toast"; }, CONFIG.toastMs);
    }

    function legacyCopy(text) {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        document.body.appendChild(area);
        area.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(area);
        return ok;
    }

    function copy(text, label) {
        function done(ok) {
            showToast(ok ? CONFIG.texts.copied + ": " + label : CONFIG.texts.failed, !ok);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
        } else {
            done(legacyCopy(text));
        }
    }

    /* ---------- menu ---------- */

    function closeMenu() {
        if (!menu) { return; }
        menu.parentNode.removeChild(menu);
        menu = null;
        if (button) { button.setAttribute("aria-expanded", "false"); }
    }

    function entries() {
        var T = CONFIG.texts, title = pageTitle(), url = canonicalUrl();
        var display = selectionText() || title;
        return [
            { label: T.url, value: url },
            { label: T.wiki, value: wikiLink(title) },
            { label: T.wikiPiped, value: pipedLink(title, display) },
            { label: T.markdown, value: markdownLink(display, url) }
        ];
    }

    function openMenu() {
        closeMenu();
        menu = el("ul", "hsi-wlc-menu");
        menu.setAttribute("role", "menu");
        var items = entries(), i;
        items.forEach(function (item) {
            var li = el("li", "hsi-wlc-li");
            li.setAttribute("role", "none");
            var b = el("button", "hsi-wlc-item");
            b.type = "button";
            b.setAttribute("role", "menuitem");
            b.appendChild(el("span", "hsi-wlc-label", item.label));
            b.appendChild(el("code", "hsi-wlc-preview", item.value));
            b.addEventListener("click", function () { copy(item.value, item.label); closeMenu(); });
            li.appendChild(b);
            menu.appendChild(li);
        });
        menu.appendChild(el("li", "hsi-wlc-hint", CONFIG.texts.hint));
        button.parentNode.appendChild(menu);
        button.setAttribute("aria-expanded", "true");
        var first = menu.querySelector("button");
        if (first) { first.focus(); }

        menu.addEventListener("keydown", function (e) {
            var key = e.key, btns = menu.querySelectorAll("button"), idx = -1;
            for (i = 0; i < btns.length; i++) { if (btns[i] === document.activeElement) { idx = i; } }
            if (key === "ArrowDown") { e.preventDefault(); btns[(idx + 1) % btns.length].focus(); }
            else if (key === "ArrowUp") { e.preventDefault(); btns[(idx - 1 + btns.length) % btns.length].focus(); }
            else if (key === "Escape") { e.preventDefault(); closeMenu(); button.focus(); }
        });
    }

    function onDocClick(e) {
        if (menu && !menu.contains(e.target) && e.target !== button && !button.contains(e.target)) { closeMenu(); }
    }

    /* ---------- Alt+click on links ---------- */

    function titleFromHref(href) {
        try {
            var u = new URL(href, location.href);
            if (u.origin !== location.origin) { return ""; }
            var m = /\/wiki\/(.+)$/.exec(u.pathname);
            if (!m) { return u.searchParams.get("title") ? u.searchParams.get("title").replace(/_/g, " ") : ""; }
            return decodeURIComponent(m[1]).replace(/_/g, " ");
        } catch (e) { return ""; }
    }

    function onAltClick(e) {
        if (!e.altKey || e.ctrlKey || e.metaKey || (e.button !== undefined && e.button !== 0)) { return; }
        var node = e.target;
        while (node && node.nodeType === 1 && node.tagName !== "A") { node = node.parentNode; }
        if (!node || node.nodeType !== 1 || !node.closest || !node.closest(CONFIG.contentSelector)) { return; }
        var title = titleFromHref(node.href);
        if (!title) { return; }
        e.preventDefault();
        e.stopPropagation();
        var text = (node.textContent || "").replace(/\s+/g, " ").trim();
        copy(text && text !== title ? pipedLink(title, text) : wikiLink(title), "[[" + title + "]]");
    }

    function destroy() {
        closeMenu();
        for (var i = 0; i < listeners.length; i++) {
            listeners[i].t.removeEventListener(listeners[i].y, listeners[i].f, listeners[i].c);
        }
        listeners = [];
        if (button && button.parentNode) { button.parentNode.removeChild(button); }
        if (toast && toast.parentNode) { toast.parentNode.removeChild(toast); }
        window.HyggshiWikiLinkCopy = false;
    }

    function init() {
        var anchor = document.querySelector(CONFIG.anchorSelector);
        if (anchor) {
            var wrap = el("span", "hsi-wlc-wrap");
            button = el("button", "hsi-wlc-button", CONFIG.texts.button);
            button.type = "button";
            button.setAttribute("aria-haspopup", "menu");
            button.setAttribute("aria-expanded", "false");
            wrap.appendChild(button);
            anchor.appendChild(wrap);
            listen(button, "click", function () { if (menu) { closeMenu(); } else { openMenu(); } });
            listen(document, "click", onDocClick);
        }
        if (CONFIG.altClick) { listen(document, "click", onAltClick, true); }

        window.HyggshiWikiLinkCopyAPI = {
            version: VERSION,
            config: CONFIG,
            canonicalUrl: canonicalUrl,
            wikiLink: wikiLink,
            pipedLink: pipedLink,
            markdownLink: markdownLink,
            copy: copy,
            destroy: destroy
        };
    }

    window.HyggshiWikiLinkCopy = true;
    window.HyggshiWikiLinkCopyVersion = VERSION;

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
    else { init(); }
})();