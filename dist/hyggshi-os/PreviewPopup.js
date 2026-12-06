/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html */

/* =========================================================
 * Hyggshi PreviewPopup v1.0.3 (Stable) - script
 * Styles live in MediaWiki:HyggshiPreviewPopup.css
 *
 * | Version | Feature                       |
 * |---------|-------------------------------|
 * | v0.1.0  | Basic hover preview           |
 * | v0.2.0  | Thumbnail and description     |
 * | v0.3.0  | Cache and API optimization    |
 * | v0.4.0  | Dark mode                     |
 * | v0.5.0  | Configurable hover timing     |
 * | v0.6.0  | Mobile support                |
 * | v1.0.0  | Stable release                |
 * | v1.0.1  | Width config, touch, API errors, destroy(), a11y |
 * | v1.0.2  | JS and CSS split into separate pages |
 * | v1.0.3  | No popup on logo, nav, TOC or edit links; cleaner extracts |
 *
 * Optional config (put BEFORE the loader in Common.js):
 *   window.HyggshiPreviewPopupConfig = { hoverDelay: 250, width: 380 };
 * ========================================================= */
(function () {
    "use strict";

    var VERSION = "1.0.3";

    if (window.HyggshiPreviewPopup) {
        return;
    }

    // Feature detection: exit quietly on browsers without the required APIs.
    if (
        !window.fetch ||
        !window.Promise ||
        !window.URL ||
        !window.URLSearchParams ||
        !window.DOMParser ||
        !window.Element ||
        !Element.prototype.closest
    ) {
        if (window.console && console.warn) {
            console.warn("[Hyggshi PreviewPopup] Browser not supported, skipping.");
        }
        return;
    }

    window.HyggshiPreviewPopup = true;
    window.HyggshiPreviewPopupVersion = VERSION;

    /* ---------- Config ---------- */

    var DEFAULTS = {
        hoverDelay: 350,
        hideDelay: 180,
        longPressDelay: 500,
        animMs: 200,
        width: 340,
        thumbnailWidth: 320,
        maxExtractSentences: 3,
        fallbackMaxChars: 280,
        cacheTtlMs: 10 * 60 * 1000,
        useSessionCache: true,
        enableMobile: true,
        // Only links inside these containers get a preview.
        contentSelector: "#mw-content-text, .page-content, .mw-body-content, #content",
        // Links inside these are never previewed (logo, navigation, TOC, edit links...).
        ignoreSelector: [
            ".mw-editsection", ".toc", "#toc", ".mw-toc", "#mw-toc-heading",
            ".fandom-community-header", ".global-navigation", ".fandom-sticky-header",
            ".page-header", ".page-footer", ".wiki-tools", ".mw-indicators",
            "header", "nav", "[role=navigation]", ".hsi-preview-ignore"
        ].join(", ")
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

    var CONFIG = merge(DEFAULTS, window.HyggshiPreviewPopupConfig || {});

    /* ---------- State ---------- */

    var popup = null;
    var showTimer = null;
    var hideTimer = null;
    var finishTimer = null;
    var pressTimer = null;
    var suppressTimer = null;
    var activeLink = null;
    var suppressClickLink = null;
    var describedLink = null;
    var describedPrev = null;
    var requestToken = 0;
    var lastTouch = 0;
    var destroyed = false;
    var API_URL = null;
    var listeners = [];

    var isTouchDevice = !!(window.matchMedia &&
        window.matchMedia("(hover: none)").matches);

    function listen(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        listeners.push({ target: target, type: type, handler: handler, options: options });
    }

    /* ---------- Cache ---------- */

    var CACHE_PREFIX = "hsi-pp:v1:";
    var memCache = {};
    var pendingRequests = {};

    function cacheGet(title) {
        var now = Date.now();
        var entry = memCache[title];

        if (entry && now - entry.t < CONFIG.cacheTtlMs) {
            return entry.v;
        }

        if (CONFIG.useSessionCache) {
            try {
                var raw = window.sessionStorage.getItem(CACHE_PREFIX + title);
                if (raw) {
                    var parsed = JSON.parse(raw);
                    if (parsed && now - parsed.t < CONFIG.cacheTtlMs) {
                        memCache[title] = parsed;
                        return parsed.v;
                    }
                }
            } catch (storageError) {
                /* storage unavailable: ignore */
            }
        }

        return null;
    }

    function cacheSet(title, value) {
        var entry = { t: Date.now(), v: value };
        memCache[title] = entry;

        if (CONFIG.useSessionCache) {
            try {
                window.sessionStorage.setItem(
                    CACHE_PREFIX + title,
                    JSON.stringify(entry)
                );
            } catch (storageError) {
                /* quota or disabled: ignore */
            }
        }
    }

    function clearCache() {
        memCache = {};
        try {
            var keys = [];
            var i;
            for (i = 0; i < window.sessionStorage.length; i++) {
                var key = window.sessionStorage.key(i);
                if (key && key.indexOf(CACHE_PREFIX) === 0) {
                    keys.push(key);
                }
            }
            for (i = 0; i < keys.length; i++) {
                window.sessionStorage.removeItem(keys[i]);
            }
        } catch (storageError) {
            /* ignore */
        }
    }

    /* ---------- Helpers ---------- */

    function isPreviewableLocation(link) {
        if (CONFIG.ignoreSelector && link.closest(CONFIG.ignoreSelector)) {
            return false;
        }
        if (CONFIG.contentSelector && !link.closest(CONFIG.contentSelector)) {
            return false;
        }
        return true;
    }

    // Removes leftovers such as "Contents" and "[edit]" from extracted text.
    function cleanExtract(text) {
        return String(text || "")
            .replace(/\[\s*(edit|sửa|chỉnh sửa|edit source)\s*\]/gi, "")
            .replace(/^\s*(Contents|Mục lục)\s+(?=\S)/i, "")
            .replace(/[ \t]+/g, " ")
            .trim();
    }

    function getTitleFromLink(link) {
        if (!link || !link.href) {
            return "";
        }

        var url;
        try {
            url = new URL(link.href, window.location.href);
        } catch (error) {
            return "";
        }

        if (url.origin !== window.location.origin) {
            return "";
        }

        var path = url.pathname;
        var title = "";

        if (path.slice(-10) === "/index.php") {
            title = url.searchParams.get("title") || "";
        } else {
            var wikiIndex = path.indexOf("/wiki/");
            if (wikiIndex === -1) {
                return "";
            }
            try {
                title = decodeURIComponent(path.substring(wikiIndex + 6));
            } catch (decodeError) {
                return "";
            }
        }

        title = title.replace(/_/g, " ").trim();
        if (!title) {
            return "";
        }

        var excluded = ["Special:", "File:", "Image:", "Media:"];
        for (var i = 0; i < excluded.length; i++) {
            if (title.indexOf(excluded[i]) === 0) {
                return "";
            }
        }

        var action = url.searchParams.get("action");
        if (action && action !== "view") {
            return "";
        }
        if (url.searchParams.get("veaction") || url.searchParams.get("section")) {
            return "";
        }

        // In-page anchors (for example the table of contents) are not page previews.
        if (url.hash && path === window.location.pathname) {
            return "";
        }

        if (!isPreviewableLocation(link)) {
            return "";
        }

        return title;
    }

    function clearChildren(element) {
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
    }

    function div(className) {
        var el = document.createElement("div");
        el.className = className;
        return el;
    }

    function buildQuery(obj) {
        return new URLSearchParams(obj).toString();
    }

    /* ---------- Accessibility helpers ---------- */

    function clearDescribed() {
        if (!describedLink) {
            return;
        }
        if (describedPrev === null) {
            describedLink.removeAttribute("aria-describedby");
        } else {
            describedLink.setAttribute("aria-describedby", describedPrev);
        }
        describedLink = null;
        describedPrev = null;
    }

    function setDescribed(link) {
        clearDescribed();
        if (!popup) {
            return;
        }
        describedLink = link;
        describedPrev = link.getAttribute("aria-describedby");
        link.setAttribute(
            "aria-describedby",
            describedPrev ? describedPrev + " " + popup.id : popup.id
        );
    }

    /* ---------- Popup element and positioning ---------- */

    function createPopup() {
        if (popup) {
            return popup;
        }

        popup = document.createElement("section");
        popup.id = "hyggshi-preview-popup";
        popup.className = "hsi-preview-popup";
        // Touch popups contain an "Open page" link, so they are dialogs, not tooltips.
        popup.setAttribute("role", isTouchDevice ? "dialog" : "tooltip");
        if (isTouchDevice) {
            popup.setAttribute("aria-label", "Page preview");
        }
        popup.setAttribute("aria-hidden", "true");
        popup.style.display = "none";
        popup.style.setProperty("--hsi-width", CONFIG.width + "px");

        document.body.appendChild(popup);

        popup.addEventListener("mouseenter", function () {
            clearTimeout(hideTimer);
        });
        popup.addEventListener("mouseleave", scheduleHide);

        return popup;
    }

    function positionPopup(link) {
        if (!popup || !link) {
            return;
        }

        var rect = link.getBoundingClientRect();
        var margin = 12;
        var left = rect.left;
        var top = rect.bottom + 8;
        var above = false;

        var width = Math.min(CONFIG.width, window.innerWidth - margin * 2);

        if (left + width > window.innerWidth - margin) {
            left = window.innerWidth - width - margin;
        }
        if (left < margin) {
            left = margin;
        }

        var height = popup.offsetHeight || 180;
        if (top + height > window.innerHeight - margin) {
            top = rect.top - height - 8;
            above = true;
        }
        if (top < margin) {
            top = margin;
        }

        popup.style.left = left + "px";
        popup.style.top = top + "px";

        if (above) {
            popup.classList.add("hsi-above");
        } else {
            popup.classList.remove("hsi-above");
        }
    }

    /* ---------- Rendering ---------- */

    function showLoading() {
        var element = createPopup();
        clearChildren(element);

        var wrap = div("hsi-preview-loading");
        wrap.setAttribute("aria-label", "Loading preview");
        wrap.appendChild(div("hsi-skel hsi-skel-img"));
        wrap.appendChild(div("hsi-skel hsi-skel-title"));
        wrap.appendChild(div("hsi-skel"));
        wrap.appendChild(div("hsi-skel hsi-skel-short"));
        element.appendChild(wrap);
    }

    function renderPreview(data, link) {
        var element = createPopup();
        clearChildren(element);

        var content = div("hsi-preview-content");

        if (data.thumbnail) {
            var wrap = div("hsi-preview-thumbwrap");
            var image = document.createElement("img");

            image.className = "hsi-preview-thumbnail";
            image.alt = "";
            image.onload = function () {
                image.classList.add("hsi-loaded");
                positionPopup(activeLink);
            };
            image.onerror = function () {
                if (wrap.parentNode) {
                    wrap.parentNode.removeChild(wrap);
                }
                positionPopup(activeLink);
            };
            image.src = data.thumbnail;

            if (image.complete && image.naturalWidth) {
                image.classList.add("hsi-loaded");
            }

            wrap.appendChild(image);
            content.appendChild(wrap);
        }

        var title = div("hsi-preview-title");
        title.textContent = data.title;
        content.appendChild(title);

        var description = div("hsi-preview-description");
        description.textContent =
            data.extract || "No preview description is available.";
        content.appendChild(description);

        if (isTouchDevice && link && link.href) {
            var open = document.createElement("a");
            open.className = "hsi-preview-open";
            open.href = link.href;
            open.textContent = "Open page \u2192";
            content.appendChild(open);
        }

        element.appendChild(content);
    }

    function renderError(message) {
        var element = createPopup();
        clearChildren(element);

        var error = div("hsi-preview-error");
        error.textContent = message;
        element.appendChild(error);
    }

    /* ---------- Data fetching ---------- */

    function fetchFallbackExtract(title) {
        var query = buildQuery({
            action: "parse",
            format: "json",
            formatversion: "2",
            page: title,
            prop: "text",
            section: "0",
            redirects: "1",
            disablelimitreport: "1",
            disableeditsection: "1"
        });

        return fetch(API_URL + "?" + query, { credentials: "same-origin" })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Parse API request failed");
                }
                return response.json();
            })
            .then(function (data) {
                if (data.error || !data.parse || !data.parse.text) {
                    return "";
                }

                var doc = new DOMParser().parseFromString(
                    data.parse.text,
                    "text/html"
                );

                var junk = doc.querySelectorAll(
                    "style,script,table,aside,figure,sup,.portable-infobox,.mw-editsection,.toc,.navbox,.noprint"
                );
                for (var i = 0; i < junk.length; i++) {
                    if (junk[i].parentNode) {
                        junk[i].parentNode.removeChild(junk[i]);
                    }
                }

                var paragraphs = doc.querySelectorAll("p");
                for (var j = 0; j < paragraphs.length; j++) {
                    var text = (paragraphs[j].textContent || "")
                        .replace(/\s+/g, " ")
                        .trim();

                    if (text.length >= 20) {
                        if (text.length > CONFIG.fallbackMaxChars) {
                            text = text
                                .substring(0, CONFIG.fallbackMaxChars)
                                .replace(/\s+\S*$/, "") + "\u2026";
                        }
                        return cleanExtract(text);
                    }
                }

                return "";
            })
            .catch(function () {
                return "";
            });
    }

    function requestPreview(title) {
        var query = buildQuery({
            action: "query",
            format: "json",
            formatversion: "2",
            prop: "extracts|pageimages",
            titles: title,
            exintro: "1",
            explaintext: "1",
            exsentences: String(CONFIG.maxExtractSentences),
            piprop: "thumbnail",
            pithumbsize: String(CONFIG.thumbnailWidth),
            redirects: "1"
        });

        return fetch(API_URL + "?" + query, { credentials: "same-origin" })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Preview API request failed (" + response.status + ")");
                }
                return response.json();
            })
            .then(function (data) {
                // The API reports errors (e.g. permission denied) with HTTP 200.
                if (data.error) {
                    throw new Error(
                        "API error: " + (data.error.code || data.error.info || "unknown")
                    );
                }

                if (!data.query || !data.query.pages || !data.query.pages.length) {
                    throw new Error("Page preview not found");
                }

                var page = data.query.pages[0];
                if (page.missing || page.invalid) {
                    throw new Error("Page does not exist or is invalid");
                }

                var result = {
                    title: page.title || title,
                    extract: cleanExtract(page.extract),
                    thumbnail: page.thumbnail ? page.thumbnail.source : null
                };

                if (result.extract) {
                    return result;
                }

                return fetchFallbackExtract(result.title).then(function (text) {
                    result.extract = text;
                    return result;
                });
            });
    }

    function fetchPreview(title) {
        var cached = cacheGet(title);
        if (cached) {
            return Promise.resolve(cached);
        }

        if (pendingRequests[title]) {
            return pendingRequests[title];
        }

        var promise = requestPreview(title).then(
            function (result) {
                delete pendingRequests[title];
                cacheSet(title, result);
                return result;
            },
            function (error) {
                delete pendingRequests[title];
                throw error;
            }
        );

        pendingRequests[title] = promise;
        return promise;
    }

    /* ---------- Show / hide ---------- */

    function showPreview(link) {
        var title = getTitleFromLink(link);
        if (!title || destroyed) {
            return;
        }

        clearTimeout(showTimer);
        clearTimeout(hideTimer);
        clearTimeout(finishTimer);

        activeLink = link;
        var currentToken = ++requestToken;

        var element = createPopup();
        element.style.display = "block";
        element.setAttribute("aria-hidden", "false");
        setDescribed(link);

        showLoading();
        positionPopup(link);

        void element.offsetWidth;
        element.classList.add("hsi-show");

        fetchPreview(title).then(function (data) {
            if (currentToken !== requestToken || activeLink !== link) {
                return;
            }
            renderPreview(data, link);
            positionPopup(link);
        }).catch(function (error) {
            if (currentToken !== requestToken || activeLink !== link) {
                return;
            }
            console.warn("[Hyggshi PreviewPopup] Preview error:", error);
            renderError("Preview is currently unavailable.");
            positionPopup(link);
        });
    }

    function hidePopup() {
        if (!popup) {
            return;
        }

        popup.classList.remove("hsi-show");
        popup.setAttribute("aria-hidden", "true");
        clearDescribed();

        activeLink = null;
        requestToken++;

        clearTimeout(finishTimer);
        finishTimer = setTimeout(function () {
            if (popup && !popup.classList.contains("hsi-show")) {
                popup.style.display = "none";
            }
        }, CONFIG.animMs + 40);
    }

    function scheduleHide() {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
        hideTimer = setTimeout(hidePopup, CONFIG.hideDelay);
    }

    /* ---------- Mouse handlers ---------- */

    function isRecentTouch() {
        return Date.now() - lastTouch < 1000;
    }

    function handleMouseOver(event) {
        if (isRecentTouch() || !event.target || !event.target.closest) {
            return;
        }
        if (popup && popup.contains(event.target)) {
            return;
        }

        var link = event.target.closest("a");
        if (!link || !getTitleFromLink(link) || link === activeLink) {
            return;
        }

        clearTimeout(hideTimer);
        clearTimeout(showTimer);
        showTimer = setTimeout(function () {
            showPreview(link);
        }, CONFIG.hoverDelay);
    }

    function handleMouseOut(event) {
        if (isRecentTouch() || !event.target || !event.target.closest) {
            return;
        }

        var link = event.target.closest("a");
        if (!link) {
            return;
        }

        var related = event.relatedTarget;
        if (related && link.contains(related)) {
            return;
        }
        if (popup && related && popup.contains(related)) {
            return;
        }
        scheduleHide();
    }

    /* ---------- Keyboard focus handlers ---------- */

    function handleFocusIn(event) {
        if (isRecentTouch() || !event.target || !event.target.closest) {
            return;
        }
        if (popup && popup.contains(event.target)) {
            return;
        }

        var link = event.target.closest("a");
        if (!link || !getTitleFromLink(link) || link === activeLink) {
            return;
        }

        // Only react to keyboard focus, not focus caused by mouse clicks.
        try {
            if (link.matches && !link.matches(":focus-visible")) {
                return;
            }
        } catch (selectorError) {
            /* :focus-visible unsupported: fall through */
        }

        clearTimeout(hideTimer);
        clearTimeout(showTimer);
        showTimer = setTimeout(function () {
            showPreview(link);
        }, CONFIG.hoverDelay);
    }

    function handleFocusOut(event) {
        if (popup && event.relatedTarget && popup.contains(event.relatedTarget)) {
            return;
        }
        scheduleHide();
    }

    /* ---------- Touch handlers ---------- */

    function expireSuppress() {
        clearTimeout(suppressTimer);
        suppressTimer = setTimeout(function () {
            suppressClickLink = null;
        }, 700);
    }

    function handleTouchStart(event) {
        lastTouch = Date.now();

        if (!CONFIG.enableMobile || !event.target || !event.target.closest) {
            return;
        }

        if (popup && popup.contains(event.target)) {
            return;
        }

        var link = event.target.closest("a");

        if (!link || !getTitleFromLink(link)) {
            clearTimeout(pressTimer);
            if (popup && popup.classList.contains("hsi-show")) {
                hidePopup();
            }
            return;
        }

        clearTimeout(pressTimer);
        pressTimer = setTimeout(function () {
            suppressClickLink = link;
            expireSuppress();
            showPreview(link);
        }, CONFIG.longPressDelay);
    }

    function handleTouchMove() {
        clearTimeout(pressTimer);
    }

    function handleTouchEnd() {
        clearTimeout(pressTimer);
        if (suppressClickLink) {
            expireSuppress();
        }
    }

    function handleClickCapture(event) {
        if (!suppressClickLink || !event.target || !event.target.closest) {
            return;
        }

        if (popup && popup.contains(event.target)) {
            return;
        }

        var link = event.target.closest("a");
        if (link === suppressClickLink) {
            event.preventDefault();
            event.stopPropagation();
        }
        suppressClickLink = null;
        clearTimeout(suppressTimer);
    }

    function handleContextMenu(event) {
        if (!isTouchDevice || !isRecentTouch() || !event.target || !event.target.closest) {
            return;
        }

        var link = event.target.closest("a");
        if (link && getTitleFromLink(link)) {
            event.preventDefault();
        }
    }

    /* ---------- Misc handlers ---------- */

    function handleScroll() {
        if (popup && activeLink) {
            positionPopup(activeLink);
        }
    }

    function handleKeyDown(event) {
        if (event.key === "Escape") {
            clearTimeout(showTimer);
            clearTimeout(hideTimer);
            hidePopup();
        }
    }

    /* ---------- Init / destroy ---------- */

    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;

        clearTimeout(showTimer);
        clearTimeout(hideTimer);
        clearTimeout(finishTimer);
        clearTimeout(pressTimer);
        clearTimeout(suppressTimer);

        requestToken++;
        activeLink = null;
        suppressClickLink = null;
        clearDescribed();

        for (var i = 0; i < listeners.length; i++) {
            var item = listeners[i];
            item.target.removeEventListener(item.type, item.handler, item.options);
        }
        listeners = [];

        if (popup && popup.parentNode) {
            popup.parentNode.removeChild(popup);
        }
        popup = null;

        window.HyggshiPreviewPopup = false;
        window.HyggshiPreviewPopupAPI = undefined;

        console.log("[Hyggshi PreviewPopup] Destroyed");
    }

    function init() {
        if (destroyed) {
            return;
        }

        API_URL = mw.util.wikiScript("api");

        listen(document, "mouseover", handleMouseOver);
        listen(document, "mouseout", handleMouseOut);
        listen(document, "focusin", handleFocusIn);
        listen(document, "focusout", handleFocusOut);
        listen(document, "keydown", handleKeyDown);
        listen(window, "scroll", handleScroll, true);

        listen(document, "touchstart", handleTouchStart, { passive: true });
        listen(document, "touchmove", handleTouchMove, { passive: true });
        listen(document, "touchend", handleTouchEnd, { passive: true });
        listen(document, "touchcancel", handleTouchEnd, { passive: true });
        listen(document, "click", handleClickCapture, true);
        listen(document, "contextmenu", handleContextMenu);

        window.HyggshiPreviewPopupAPI = {
            version: VERSION,
            config: CONFIG,
            clearCache: clearCache,
            destroy: destroy
        };

        console.log("[Hyggshi PreviewPopup] Initialized successfully (v" + VERSION + ")");
    }

    mw.loader.using(["mediawiki.util"]).then(function () {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", init, { once: true });
        } else {
            init();
        }
    });
})();