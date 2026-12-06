/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi No License Warning v1.0.0 - script
 * Styles live in MediaWiki:HyggshiNoLicenseWarning.css
 *
 * Warns uploaders on Special:Upload when no license is selected.
 *
 * Optional config (put BEFORE the loader in Common.js):
 *   window.HyggshiNoLicenseWarningConfig = {
 *       block: false,                 // true = do not allow "Upload anyway"
 *       helpPage: "Project:Licensing", // optional link shown in the warning
 *       texts: { title: "Choose a license" }
 *   };
 */
(function () {
    "use strict";

    var VERSION = "1.0.0";

    if (window.HyggshiNoLicenseWarning) {
        return;
    }
    if (!window.mw || !mw.config) {
        return;
    }

    /* ---------- Config ---------- */

    var DEFAULTS = {
        pages: ["Upload", "MultipleUpload"],
        block: false,
        showInlineHint: true,
        checkDescription: true,
        emptyValues: ["", "none", "unknown", "unspecified"],
        helpPage: "",
        animMs: 200,
        texts: {
            title: "No license selected",
            message: "You are about to upload a file without choosing a license. Files without a license may be deleted by the administrators.",
            helpLink: "Read about licensing",
            hint: "No license selected.",
            choose: "Choose a license",
            anyway: "Upload anyway"
        }
    };

    function merge(base, extra) {
        var out = {};
        var key;
        for (key in base) {
            if (Object.prototype.hasOwnProperty.call(base, key)) {
                out[key] = base[key];
            }
        }
        for (key in extra) {
            if (Object.prototype.hasOwnProperty.call(extra, key)) {
                out[key] = extra[key];
            }
        }
        return out;
    }

    var userConfig = window.HyggshiNoLicenseWarningConfig || {};
    var CONFIG = merge(DEFAULTS, userConfig);
    CONFIG.texts = merge(DEFAULTS.texts, userConfig.texts || {});

    /* ---------- Page check ---------- */

    var specialPage = mw.config.get("wgCanonicalSpecialPageName");
    if (CONFIG.pages.indexOf(specialPage) === -1) {
        return;
    }

    window.HyggshiNoLicenseWarning = true;
    window.HyggshiNoLicenseWarningVersion = VERSION;

    /* ---------- State ---------- */

    var form = null;
    var overlay = null;
    var dialog = null;
    var chooseBtn = null;
    var anywayBtn = null;
    var hint = null;
    var submitter = null;
    var allowed = false;
    var open = false;
    var lastFocus = null;
    var hideTimer = null;
    var highlightTimer = null;
    var bootTimer = null;
    var destroyed = false;
    var listeners = [];

    function listen(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        listeners.push({ target: target, type: type, handler: handler, options: options });
    }

    /* ---------- License check ---------- */

    function getSelect() {
        return document.getElementById("wpLicense");
    }

    function isMissing() {
        // Re-uploads (new version of an existing file) already have a license.
        if (form && form.querySelector("input[name=\"wpForReUpload\"]") &&
            form.querySelector("input[name=\"wpForReUpload\"]").value === "1") {
            return false;
        }

        var select = getSelect();
        if (select) {
            var value = String(select.value || "").replace(/^\s+|\s+$/g, "").toLowerCase();
            return CONFIG.emptyValues.indexOf(value) !== -1;
        }

        if (CONFIG.checkDescription) {
            var description = document.getElementById("wpUploadDescription");
            if (description) {
                return !/\{\{|licens/i.test(description.value);
            }
        }

        return false;
    }

    /* ---------- Inline hint ---------- */

    function updateHint() {
        if (!hint) {
            return;
        }
        hint.style.display = isMissing() ? "" : "none";
    }

    function setupHint() {
        var select = getSelect();
        if (!CONFIG.showInlineHint || !select || !select.parentNode) {
            return;
        }

        hint = document.createElement("span");
        hint.className = "hsi-nlw-hint";
        hint.textContent = CONFIG.texts.hint;
        select.parentNode.insertBefore(hint, select.nextSibling);

        listen(select, "change", updateHint);
        updateHint();
    }

    /* ---------- Modal ---------- */

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) {
            node.className = className;
        }
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    }

    function buildModal() {
        var T = CONFIG.texts;

        overlay = el("div", "hsi-nlw-overlay");
        overlay.setAttribute("role", "presentation");

        dialog = el("section", "hsi-nlw-dialog");
        dialog.setAttribute("role", "alertdialog");
        dialog.setAttribute("aria-modal", "true");
        dialog.setAttribute("aria-labelledby", "hsi-nlw-title");
        dialog.setAttribute("aria-describedby", "hsi-nlw-desc");

        var head = el("div", "hsi-nlw-head");
        var icon = el("span", "hsi-nlw-icon", "⚠");
        icon.setAttribute("aria-hidden", "true");
        var title = el("div", "hsi-nlw-title", T.title);
        title.id = "hsi-nlw-title";
        title.setAttribute("role", "heading");
        title.setAttribute("aria-level", "2");
        head.appendChild(icon);
        head.appendChild(title);

        var message = el("p", "hsi-nlw-message", T.message);
        message.id = "hsi-nlw-desc";

        dialog.appendChild(head);
        dialog.appendChild(message);

        if (CONFIG.helpPage) {
            var help = el("a", "hsi-nlw-help", T.helpLink);
            help.href = mw.util && mw.util.getUrl
                ? mw.util.getUrl(CONFIG.helpPage)
                : "/wiki/" + encodeURIComponent(CONFIG.helpPage);
            help.target = "_blank";
            help.rel = "noopener noreferrer";
            help.setAttribute("data-hsi-no-warn", "1");
            dialog.appendChild(help);
        }

        var actions = el("div", "hsi-nlw-actions");

        if (!CONFIG.block) {
            anywayBtn = el("button", "hsi-nlw-btn hsi-nlw-btn-secondary", T.anyway);
            anywayBtn.type = "button";
            actions.appendChild(anywayBtn);
            anywayBtn.addEventListener("click", uploadAnyway);
        }

        chooseBtn = el("button", "hsi-nlw-btn hsi-nlw-btn-primary", T.choose);
        chooseBtn.type = "button";
        actions.appendChild(chooseBtn);
        chooseBtn.addEventListener("click", chooseLicense);

        dialog.appendChild(actions);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
    }

    function openModal() {
        if (!overlay) {
            buildModal();
        }

        clearTimeout(hideTimer);
        lastFocus = document.activeElement;
        open = true;

        overlay.style.display = "flex";
        void overlay.offsetWidth;
        overlay.classList.add("hsi-nlw-show");
        document.documentElement.classList.add("hsi-nlw-open");

        chooseBtn.focus();
    }

    function closeModal() {
        if (!overlay || !open) {
            return;
        }

        open = false;
        overlay.classList.remove("hsi-nlw-show");
        document.documentElement.classList.remove("hsi-nlw-open");

        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () {
            if (overlay && !overlay.classList.contains("hsi-nlw-show")) {
                overlay.style.display = "none";
            }
        }, CONFIG.animMs);
    }

    function chooseLicense() {
        closeModal();

        var select = getSelect();
        var target = select || lastFocus;

        if (target && target.focus) {
            target.focus();
        }

        if (select) {
            if (select.scrollIntoView) {
                select.scrollIntoView({ block: "center" });
            }
            select.classList.add("hsi-nlw-highlight");
            clearTimeout(highlightTimer);
            highlightTimer = setTimeout(function () {
                select.classList.remove("hsi-nlw-highlight");
            }, 2500);
        }
    }

    function uploadAnyway() {
        closeModal();
        allowed = true;

        var button = submitter || (form && form.querySelector("[name=\"wpUpload\"]"));

        // Use the real button so MediaWiki receives the "wpUpload" field.
        if (button && button.click) {
            button.click();
        } else if (form) {
            form.submit();
        }
    }

    /* ---------- Events ---------- */

    function onSubmit(event) {
        if (allowed) {
            allowed = false;
            return;
        }

        if (!isMissing()) {
            return;
        }

        event.preventDefault();
        submitter = event.submitter || null;
        openModal();
    }

    function getFocusable() {
        var nodes = dialog.querySelectorAll("button, a[href]");
        var list = [];
        for (var i = 0; i < nodes.length; i++) {
            list.push(nodes[i]);
        }
        return list;
    }

    function onKeyDown(event) {
        if (!open || !dialog) {
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();
            chooseLicense();
            return;
        }

        if (event.key === "Tab") {
            var items = getFocusable();
            if (!items.length) {
                return;
            }

            var first = items[0];
            var last = items[items.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            } else if (!dialog.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
            }
        }
    }

    /* ---------- Init / destroy ---------- */

    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;

        clearTimeout(hideTimer);
        clearTimeout(highlightTimer);
        clearTimeout(bootTimer);
        open = false;

        for (var i = 0; i < listeners.length; i++) {
            var item = listeners[i];
            item.target.removeEventListener(item.type, item.handler, item.options);
        }
        listeners = [];

        if (overlay && overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
        if (hint && hint.parentNode) {
            hint.parentNode.removeChild(hint);
        }
        overlay = null;
        dialog = null;
        hint = null;

        document.documentElement.classList.remove("hsi-nlw-open");

        window.HyggshiNoLicenseWarning = false;
        window.HyggshiNoLicenseWarningAPI = undefined;

        console.log("[Hyggshi NoLicenseWarning] Destroyed");
    }

    function findForm() {
        var select = getSelect();
        if (select && select.form) {
            return select.form;
        }
        return document.getElementById("mw-upload-form");
    }

    function boot(attempt) {
        if (destroyed) {
            return;
        }

        form = findForm();

        if (form) {
            listen(form, "submit", onSubmit, true);
            listen(document, "keydown", onKeyDown, true);
            setupHint();
            console.log("[Hyggshi NoLicenseWarning] Initialized successfully (v" + VERSION + ")");
            return;
        }

        // The upload form can render late: retry for a few seconds.
        if (attempt < 20) {
            bootTimer = setTimeout(function () {
                boot(attempt + 1);
            }, 500);
        }
    }

    window.HyggshiNoLicenseWarningAPI = {
        version: VERSION,
        config: CONFIG,
        destroy: destroy
    };

    function start() {
        if (mw.loader && mw.loader.using) {
            mw.loader.using(["mediawiki.util"]).then(function () {
                boot(0);
            });
        } else {
            boot(0);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
        start();
    }
})();