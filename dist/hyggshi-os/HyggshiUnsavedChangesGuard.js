/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi UnsavedChangesGuard v1.0.0
 * Warns before leaving an edit page with unsaved changes (link click, reload,
 * closing the tab), shows a saved/unsaved indicator and offers
 * "Keep editing" or "Leave page".
 * ES5 syntax only (Fandom's JS parser rejects newer syntax).
 */
(function () {
    "use strict";

    if (window.HyggshiUnsavedChangesGuard) { return; }
    if (!window.mw || !mw.config || typeof document === "undefined") { return; }

    var action = mw.config.get("wgAction");
    if (action !== "edit" && action !== "submit") { return; }

    var VERSION = "1.0.0";

    var DEFAULTS = {
        watchSummary: true,        // changes to the edit summary count too
        showIndicator: true,       // floating "Unsaved changes" / "All changes saved" badge
        titleMarker: "● ",    // prepended to document.title while dirty
        interceptLinks: true,      // show our dialog for in-page link clicks
        texts: {
            saved: "All changes saved",
            unsaved: "Unsaved changes",
            title: "Leave this page?",
            body: "You have unsaved changes. If you leave now they will be lost.",
            keep: "Keep editing",
            leave: "Leave page"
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

    var CONFIG = merge(DEFAULTS, window.HyggshiUnsavedChangesGuardConfig);

    var listeners = [];
    var ta = null, summary = null, form = null;
    var baseline = { text: "", summary: "" };
    var dirty = false;
    var submitting = false;
    var badge = null, dialog = null;
    var baseTitle = document.title;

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

    /* ---------- reading the editor ---------- */

    function aceValue() {
        // Best effort for Ace-based code editors; falls back to the textarea.
        try {
            if (window.ace && ta) {
                var holder = document.querySelector(".ace_editor");
                if (holder) { return window.ace.edit(holder).getValue(); }
            }
        } catch (e) { /* ignore */ }
        return null;
    }

    function currentText() {
        var fromAce = aceValue();
        return fromAce !== null ? fromAce : (ta ? ta.value : "");
    }

    function currentSummary() {
        return CONFIG.watchSummary && summary ? summary.value : "";
    }

    function normalize(s) { return String(s).replace(/\r\n?/g, "\n"); }

    function computeDirty() {
        return normalize(currentText()) !== baseline.text ||
            normalize(currentSummary()) !== baseline.summary;
    }

    /* ---------- state + indicator ---------- */

    function setBadge() {
        if (!badge) { return; }
        badge.className = "hsi-ucg-badge " + (dirty ? "hsi-ucg-dirty" : "hsi-ucg-saved");
        badge.textContent = dirty ? CONFIG.texts.unsaved : CONFIG.texts.saved;
        badge.setAttribute("role", "status");
    }

    function refresh() {
        var now = computeDirty();
        if (now === dirty) { return; }
        dirty = now;
        setBadge();
        document.title = dirty ? CONFIG.titleMarker + baseTitle : baseTitle;
    }

    function markSaved() {
        baseline.text = normalize(currentText());
        baseline.summary = normalize(currentSummary());
        dirty = false;
        setBadge();
        document.title = baseTitle;
    }

    /* ---------- dialog ---------- */

    function closeDialog() {
        if (!dialog) { return; }
        document.removeEventListener("keydown", dialog.onKey, true);
        if (dialog.root.parentNode) { dialog.root.parentNode.removeChild(dialog.root); }
        var opener = dialog.opener;
        dialog = null;
        if (opener && opener.focus) { try { opener.focus(); } catch (e) { /* ignore */ } }
    }

    function leaveTo(url) {
        submitting = true; // stop beforeunload from asking a second time
        window.location.href = url;
    }

    function openDialog(url) {
        closeDialog();
        var T = CONFIG.texts;
        var uid = "hsi-ucg-" + Math.floor(Math.random() * 1e6);
        var root = el("div", "hsi-ucg-overlay");
        var box = el("div", "hsi-ucg-dialog");
        box.setAttribute("role", "alertdialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-labelledby", uid + "-t");
        box.setAttribute("aria-describedby", uid + "-b");
        var title = el("h2", "hsi-ucg-title", T.title); title.id = uid + "-t";
        var body = el("p", "hsi-ucg-body", T.body); body.id = uid + "-b";
        var actions = el("div", "hsi-ucg-actions");
        var leave = el("button", "hsi-ucg-btn hsi-ucg-leave", T.leave); leave.type = "button";
        var keep = el("button", "hsi-ucg-btn hsi-ucg-keep", T.keep); keep.type = "button";
        actions.appendChild(leave); actions.appendChild(keep);
        box.appendChild(title); box.appendChild(body); box.appendChild(actions);
        root.appendChild(box);

        function onKey(e) {
            var key = e.key || e.keyCode;
            if (key === "Escape" || key === "Esc" || key === 27) { e.preventDefault(); closeDialog(); }
            else if (key === "Tab" || key === 9) {
                var first = leave, last = keep;
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
                else if (!box.contains(document.activeElement)) { e.preventDefault(); keep.focus(); }
            }
        }

        keep.addEventListener("click", closeDialog);
        leave.addEventListener("click", function () { closeDialog(); leaveTo(url); });
        root.addEventListener("mousedown", function (e) { if (e.target === root) { closeDialog(); } });
        var opener = document.activeElement;
        document.addEventListener("keydown", onKey, true);
        document.body.appendChild(root);
        dialog = { root: root, onKey: onKey, opener: opener };
        keep.focus();
    }

    /* ---------- events ---------- */

    function closestLink(node) {
        while (node && node.nodeType === 1) {
            if (node.tagName === "A" && node.getAttribute("href")) { return node; }
            node = node.parentNode;
        }
        return null;
    }

    function onInput() { refresh(); }

    function onSubmit() {
        // Save, Show preview and Show changes all submit the form: do not warn.
        submitting = true;
    }

    function onClick(e) {
        if (!CONFIG.interceptLinks || !dirty || submitting || e.defaultPrevented) { return; }
        if (e.button !== undefined && e.button !== 0) { return; }
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { return; }
        var a = closestLink(e.target);
        if (!a) { return; }
        var href = a.getAttribute("href");
        if (!href || href.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(href)) { return; }
        if (a.target && a.target !== "_self") { return; }
        // The save/preview controls are buttons, but guard against links inside the edit form too.
        if (form && form.contains(a)) { return; }
        e.preventDefault();
        e.stopPropagation();
        openDialog(a.href);
    }

    function onBeforeUnload(e) {
        if (!dirty || submitting) { return undefined; }
        var message = CONFIG.texts.body;
        e.preventDefault();
        e.returnValue = message; // required by some browsers; the text itself is not shown by modern ones
        return message;
    }

    function onPageShow() {
        // Coming back through bfcache: the form is restored, so recompute.
        submitting = false;
        refresh();
    }

    function destroy() {
        closeDialog();
        for (var i = 0; i < listeners.length; i++) {
            listeners[i].t.removeEventListener(listeners[i].y, listeners[i].f, listeners[i].c);
        }
        listeners = [];
        if (badge && badge.parentNode) { badge.parentNode.removeChild(badge); }
        document.title = baseTitle;
        window.HyggshiUnsavedChangesGuard = false;
    }

    function init() {
        ta = document.getElementById("wpTextbox1");
        if (!ta) { return; }
        summary = document.getElementById("wpSummary");
        form = document.getElementById("editform") || ta.form;

        baseline.text = normalize(currentText());
        baseline.summary = normalize(currentSummary());

        if (CONFIG.showIndicator) {
            badge = el("div", "hsi-ucg-badge hsi-ucg-saved", CONFIG.texts.saved);
            badge.setAttribute("role", "status");
            document.body.appendChild(badge);
        }

        listen(ta, "input", onInput);
        listen(ta, "change", onInput);
        if (summary) { listen(summary, "input", onInput); }
        if (form) { listen(form, "submit", onSubmit); }
        listen(document, "click", onClick, true);
        listen(window, "beforeunload", onBeforeUnload);
        listen(window, "pageshow", onPageShow);
        // Code editors that replace the textarea (Ace, CodeMirror) change it on blur/submit.
        listen(document, "keyup", onInput);
        listen(document, "mouseup", onInput);

        window.HyggshiUnsavedChangesGuardAPI = {
            version: VERSION,
            config: CONFIG,
            isDirty: function () { return dirty; },
            markSaved: markSaved,
            check: refresh,
            destroy: destroy
        };
    }

    window.HyggshiUnsavedChangesGuard = true;
    window.HyggshiUnsavedChangesGuardVersion = VERSION;

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
    else { init(); }
})();