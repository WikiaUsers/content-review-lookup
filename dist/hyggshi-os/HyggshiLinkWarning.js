/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi Link Warning v1.0.0
 * Shows a confirmation dialog before visitors leave the wiki through an external link.
 * ES5 syntax only (Fandom's JS parser rejects newer syntax).
 */
(function () {
    "use strict";

    if (window.HyggshiLinkWarningLoaded) { return; }
    window.HyggshiLinkWarningLoaded = true;

    var VERSION = "1.0.0";
    var STORE_KEY = "hyggshi-linkwarning-trusted";

    var DEFAULTS = {
        // Where links are checked. Links outside these containers are ignored.
        containers: "#mw-content-text, .page-content, #content, .mw-body-content",
        // Hosts that never trigger a warning. "example.com" also covers subdomains.
        trustedDomains: [],
        // Let visitors tick "Don't warn me again for this site".
        allowRemember: true,
        // Also warn for links that point to another *.fandom.com / *.wikia.com wiki.
        warnOtherFandomWikis: false,
        // Open links in a new tab when confirmed (always true for ctrl/middle click).
        openInNewTab: true,
        // Skip links inside these selectors.
        ignoreSelector: ".hsi-lw-ignore, .mw-editsection, .toc, #toc",
        texts: {
            title: "You are leaving this wiki",
            body: "This link goes to an external website. We do not control its content.",
            destination: "Destination:",
            cancel: "Stay here",
            proceed: "Continue",
            remember: "Don't warn me again for this site"
        }
    };

    function merge(base, extra) {
        var out = {}, k;
        for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) { out[k] = base[k]; } }
        if (extra && typeof extra === "object") {
            for (k in extra) {
                if (!Object.prototype.hasOwnProperty.call(extra, k)) { continue; }
                if (base[k] && typeof base[k] === "object" && !(base[k] instanceof Array) &&
                    extra[k] && typeof extra[k] === "object") {
                    out[k] = merge(base[k], extra[k]);
                } else {
                    out[k] = extra[k];
                }
            }
        }
        return out;
    }

    var CONFIG = merge(DEFAULTS, window.HyggshiLinkWarningConfig);

    /* ---------- storage (always wrapped: it can throw or be empty) ---------- */

    function loadTrusted() {
        try {
            var raw = window.localStorage.getItem(STORE_KEY);
            var list = raw ? JSON.parse(raw) : [];
            return list instanceof Array ? list : [];
        } catch (e) { return []; }
    }

    function saveTrusted(list) {
        try { window.localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    }

    var remembered = loadTrusted();

    /* ---------- host helpers ---------- */

    function normHost(h) {
        return String(h || "").toLowerCase().replace(/^www\./, "");
    }

    function hostMatches(host, domain) {
        domain = normHost(domain);
        return !!domain && (host === domain || host.slice(-(domain.length + 1)) === "." + domain);
    }

    function isFandomHost(host) {
        return hostMatches(host, "fandom.com") || hostMatches(host, "wikia.com") || hostMatches(host, "wikia.org");
    }

    function parseUrl(href) {
        var a = document.createElement("a");
        a.href = href;
        // IE-style normalisation: host/protocol are filled in after assigning href.
        if (!a.protocol || !a.hostname) { return null; }
        return a;
    }

    function isTrusted(host) {
        var i, list = CONFIG.trustedDomains || [];
        if (host === normHost(location.hostname)) { return true; }
        if (!CONFIG.warnOtherFandomWikis && isFandomHost(host) && isFandomHost(normHost(location.hostname))) {
            return true;
        }
        for (i = 0; i < list.length; i++) { if (hostMatches(host, list[i])) { return true; } }
        for (i = 0; i < remembered.length; i++) { if (host === remembered[i]) { return true; } }
        return false;
    }

    /* ---------- link detection ---------- */

    function closest(el, selector) {
        while (el && el.nodeType === 1) {
            var fn = el.matches || el.msMatchesSelector || el.webkitMatchesSelector;
            if (fn && fn.call(el, selector)) { return el; }
            el = el.parentNode;
        }
        return null;
    }

    function findLink(target) {
        var a = closest(target, "a[href]");
        if (!a) { return null; }
        if (!closest(a, CONFIG.containers)) { return null; }
        if (CONFIG.ignoreSelector && closest(a, CONFIG.ignoreSelector)) { return null; }
        var href = a.getAttribute("href");
        if (!href || href.charAt(0) === "#") { return null; }
        var u = parseUrl(a.href);
        if (!u || (u.protocol !== "http:" && u.protocol !== "https:")) { return null; }
        if (isTrusted(normHost(u.hostname))) { return null; }
        return { anchor: a, url: a.href, host: normHost(u.hostname) };
    }

    /* ---------- dialog ---------- */

    var dialog = null;

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text !== undefined) { n.appendChild(document.createTextNode(text)); }
        return n;
    }

    function closeDialog(restore) {
        if (!dialog) { return; }
        var d = dialog;
        dialog = null;
        document.removeEventListener("keydown", d.onKey, true);
        if (d.root.parentNode) { d.root.parentNode.removeChild(d.root); }
        document.documentElement.className = document.documentElement.className.replace(/\s*hsi-lw-open/g, "");
        if (restore && d.opener && d.opener.focus) { try { d.opener.focus(); } catch (e) { /* ignore */ } }
    }

    function go(info, newTab) {
        if (newTab) {
            var w = window.open(info.url, "_blank", "noopener,noreferrer");
            if (w) { return; }
        }
        window.location.href = info.url;
    }

    function openDialog(info, forceNewTab) {
        closeDialog(false);
        var T = CONFIG.texts;
        var uid = "hsi-lw-" + Math.floor(Math.random() * 1e6);

        var root = el("div", "hsi-lw-overlay");
        var box = el("div", "hsi-lw-dialog");
        box.setAttribute("role", "alertdialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-labelledby", uid + "-t");
        box.setAttribute("aria-describedby", uid + "-b");

        var title = el("h2", "hsi-lw-title", T.title);
        title.id = uid + "-t";
        var body = el("p", "hsi-lw-body", T.body);
        body.id = uid + "-b";
        var destLabel = el("div", "hsi-lw-dest-label", T.destination);
        var dest = el("div", "hsi-lw-dest");
        var hostEl = el("strong", "hsi-lw-host", info.host);
        var urlEl = el("span", "hsi-lw-url", info.url);
        dest.appendChild(hostEl);
        dest.appendChild(urlEl);

        var checkbox = null;
        var rememberRow = null;
        if (CONFIG.allowRemember) {
            rememberRow = el("label", "hsi-lw-remember");
            checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            rememberRow.appendChild(checkbox);
            rememberRow.appendChild(document.createTextNode(" " + T.remember));
        }

        var actions = el("div", "hsi-lw-actions");
        var cancel = el("button", "hsi-lw-btn hsi-lw-cancel", T.cancel);
        cancel.type = "button";
        var proceed = el("button", "hsi-lw-btn hsi-lw-proceed", T.proceed);
        proceed.type = "button";
        actions.appendChild(cancel);
        actions.appendChild(proceed);

        box.appendChild(title);
        box.appendChild(body);
        box.appendChild(destLabel);
        box.appendChild(dest);
        if (rememberRow) { box.appendChild(rememberRow); }
        box.appendChild(actions);
        root.appendChild(box);

        var opener = document.activeElement;

        function onKey(e) {
            var key = e.key || e.keyCode;
            if (key === "Escape" || key === "Esc" || key === 27) {
                e.preventDefault();
                closeDialog(true);
                return;
            }
            if (key === "Tab" || key === 9) {
                var items = [cancel, proceed];
                if (checkbox) { items.splice(0, 0, checkbox); }
                var first = items[0], last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault(); last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault(); first.focus();
                } else if (!box.contains(document.activeElement)) {
                    e.preventDefault(); first.focus();
                }
            }
        }

        cancel.addEventListener("click", function () { closeDialog(true); });
        root.addEventListener("mousedown", function (e) {
            if (e.target === root) { closeDialog(true); }
        });
        proceed.addEventListener("click", function () {
            if (checkbox && checkbox.checked && remembered.indexOf(info.host) === -1) {
                remembered.push(info.host);
                saveTrusted(remembered);
            }
            closeDialog(false);
            go(info, forceNewTab || CONFIG.openInNewTab || info.anchor.target === "_blank");
        });

        document.addEventListener("keydown", onKey, true);
        document.body.appendChild(root);
        document.documentElement.className += " hsi-lw-open";
        dialog = { root: root, onKey: onKey, opener: opener };
        // Cancel is the safe default focus target.
        cancel.focus();
    }

    /* ---------- events ---------- */

    var listeners = [];
    function listen(target, type, fn, capture) {
        target.addEventListener(type, fn, capture);
        listeners.push({ t: target, y: type, f: fn, c: capture });
    }

    function onClick(e) {
        if (e.defaultPrevented) { return; }
        if (e.button !== undefined && e.button !== 0 && e.type === "click") { return; }
        var info = findLink(e.target);
        if (!info) { return; }
        e.preventDefault();
        e.stopPropagation();
        openDialog(info, !!(e.ctrlKey || e.metaKey || e.shiftKey || e.type === "auxclick"));
    }

    function onAux(e) {
        if (e.button !== 1) { return; }
        onClick(e);
    }

    function destroy() {
        closeDialog(false);
        for (var i = 0; i < listeners.length; i++) {
            listeners[i].t.removeEventListener(listeners[i].y, listeners[i].f, listeners[i].c);
        }
        listeners = [];
        window.HyggshiLinkWarningLoaded = false;
    }

    listen(document, "click", onClick, true);
    listen(document, "auxclick", onAux, true);

    window.HyggshiLinkWarningAPI = {
        version: VERSION,
        config: CONFIG,
        trust: function (host) {
            host = normHost(host);
            if (host && remembered.indexOf(host) === -1) { remembered.push(host); saveTrusted(remembered); }
        },
        forget: function (host) {
            if (host === undefined) { remembered = []; } else {
                var h = normHost(host), i = remembered.indexOf(h);
                if (i !== -1) { remembered.splice(i, 1); }
            }
            saveTrusted(remembered);
        },
        trusted: function () { return remembered.slice(); },
        destroy: destroy
    };
})();