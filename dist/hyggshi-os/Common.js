/* =========================================================
 * Hyggshi PreviewPopup v1.0.1 (Stable)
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
 * | v1.0.1  | Fixes: width config, touch, API errors,
 *           | destroy(), keyboard/ARIA support |
 *
 * Optional config (put BEFORE this script):
 *   window.HyggshiPreviewPopupConfig = { hoverDelay: 250, width: 380 };
 * ========================================================= */
(function () {
    "use strict";

    var VERSION = "1.0.1";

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
        enableMobile: true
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

    /* ---------- Styles ---------- */

    var CSS = [
        ".hsi-preview-popup{position:fixed;z-index:99999;box-sizing:border-box;width:var(--hsi-width,340px);max-width:calc(100vw - 24px);max-height:min(420px,calc(100vh - 24px));overflow:auto;padding:16px;color:#202124;background:#fff;border:1px solid #d9e0e6;border-radius:12px;box-shadow:0 10px 30px rgb(0 0 0 / 18%);font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;overflow-wrap:anywhere;",
        "opacity:0;transform:translateY(8px) scale(.96);transform-origin:top left;pointer-events:none;transition:opacity .2s ease,transform .2s cubic-bezier(.2,.8,.2,1)}",
        ".hsi-preview-popup.hsi-above{transform:translateY(-8px) scale(.96);transform-origin:bottom left}",
        ".hsi-preview-popup.hsi-show{opacity:1;transform:none;pointer-events:auto}",

        ".hsi-preview-popup .hsi-preview-content{animation:hsi-fade-up .28s ease both}",
        "@keyframes hsi-fade-up{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",

        ".hsi-preview-popup .hsi-preview-thumbwrap{overflow:hidden;margin:0 0 10px;border-radius:8px;background:rgb(127 127 127 / 15%)}",
        ".hsi-preview-popup .hsi-preview-thumbnail{display:block;width:100%;max-height:170px;object-fit:cover;opacity:0;transform:scale(1.04);transition:opacity .35s ease,transform .5s ease}",
        ".hsi-preview-popup .hsi-preview-thumbnail.hsi-loaded{opacity:1;transform:scale(1)}",
        ".hsi-preview-popup:hover .hsi-preview-thumbnail.hsi-loaded{transform:scale(1.04)}",

        ".hsi-preview-popup .hsi-preview-title{margin:0 0 8px;padding-bottom:6px;font-size:17px;font-weight:700;line-height:1.3;background:linear-gradient(90deg,#6c8cff,#c46bff) left bottom/36px 2px no-repeat;transition:background-size .3s ease}",
        ".hsi-preview-popup:hover .hsi-preview-title{background-size:100% 2px}",
        ".hsi-preview-popup .hsi-preview-description{margin:0}",
        ".hsi-preview-popup .hsi-preview-error{opacity:.75}",
        ".hsi-preview-popup .hsi-preview-open{display:inline-block;margin-top:12px;font-weight:600;text-decoration:none}",

        ".hsi-preview-popup .hsi-skel{height:12px;margin:0 0 9px;border-radius:6px;background:linear-gradient(90deg,rgb(127 127 127 / 18%) 25%,rgb(127 127 127 / 34%) 50%,rgb(127 127 127 / 18%) 75%);background-size:200% 100%;animation:hsi-shimmer 1.2s linear infinite}",
        ".hsi-preview-popup .hsi-skel-img{height:120px;border-radius:8px}",
        ".hsi-preview-popup .hsi-skel-title{width:55%;height:16px}",
        ".hsi-preview-popup .hsi-skel-short{width:75%}",
        "@keyframes hsi-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}",

        "html.skin-theme-clientpref-night .hsi-preview-popup,html.theme-dark .hsi-preview-popup,body.theme-fandomdesktop-dark .hsi-preview-popup{color:#e8eaed;background:#20252b;border-color:#424b55;box-shadow:0 10px 30px rgb(0 0 0 / 45%)}",

        "@media (max-width:600px),(hover:none) and (pointer:coarse){",
        ".hsi-preview-popup{left:12px !important;right:12px !important;top:auto !important;bottom:12px !important;width:auto;max-width:none;max-height:55vh;transform:translateY(24px);transform-origin:bottom center}",
        ".hsi-preview-popup.hsi-above{transform:translateY(24px)}",
        ".hsi-preview-popup.hsi-show{transform:none}",
        "}",

        "@media (prefers-reduced-motion:reduce){.hsi-preview-popup,.hsi-preview-popup *{transition:none !important;animation:none !important}}"
    ].join("\n");

    /* ---------- State ---------- */

    var popup = null;
    var styleSheet = null;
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
                        return text;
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
                    extract: (page.extract || "").trim(),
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

        if (styleSheet && styleSheet.ownerNode && styleSheet.ownerNode.parentNode) {
            styleSheet.ownerNode.parentNode.removeChild(styleSheet.ownerNode);
        }
        styleSheet = null;

        window.HyggshiPreviewPopup = false;
        window.HyggshiPreviewPopupAPI = undefined;

        console.log("[Hyggshi PreviewPopup] Destroyed");
    }

    function init() {
        if (destroyed) {
            return;
        }

        API_URL = mw.util.wikiScript("api");
        styleSheet = mw.util.addCSS(CSS);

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
    
    /* =========================================
     * Custom NoLicenseWarning messages
     * Applies to images & videos
     * ========================================= */

    window.dev.i18n.overrides.NoLicenseWarning['warning-text'] =
        '⚠ <b>Missing license information</b><br><br>' +
        'This file does not include any license or copyright details.<br>' +
        'All images and videos on <b>Hyggshi OS Wiki</b> must clearly state a valid license ' +
        '(Creative Commons, © Copyright, TM, or Public Domain).<br><br>' +
        '<i>Files without license information may be flagged or removed.</i>';

    window.dev.i18n.overrides.NoLicenseWarning['rejected-text'] =
        '⛔ <b>Upload rejected</b><br><br>' +
        'You must provide valid license information before uploading files to ' +
        '<b>Hyggshi OS Wiki</b>.<br><br>' +
        'If you are not the rights holder, please do not upload this content.';

})();