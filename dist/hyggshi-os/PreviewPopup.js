/* Hyggshi PreviewPopup v0.1.1 */
(function () {
    "use strict";

    if (window.HyggshiPreviewPopup) {
        return;
    }
    window.HyggshiPreviewPopup = true;

    var CONFIG = {
        hoverDelay: 400,
        hideDelay: 180,
        width: 340,
        thumbnailWidth: 320,
        maxExtractSentences: 3
    };

    var cache = new Map();
    var popup = null;
    var showTimer = null;
    var hideTimer = null;
    var activeLink = null;
    var requestToken = 0;
    var API_URL = null;

    /** Extract the page title from a link, or "" if not an eligible wiki link. */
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

        if (path.endsWith("/index.php")) {
            title = url.searchParams.get("title") || "";
        } else {
            var wikiIndex = path.indexOf("/wiki/");
            if (wikiIndex === -1) {
                return "";
            }
            try {
                title = decodeURIComponent(path.substring(wikiIndex + 6));
            } catch (error) {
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

        // Skip edit/history/etc. links on index.php
        var action = url.searchParams.get("action");
        if (action && action !== "view") {
            return "";
        }

        return title;
    }

    function createPopup() {
        if (popup) {
            return popup;
        }

        popup = document.createElement("section");
        popup.id = "hyggshi-preview-popup";
        popup.className = "hsi-preview-popup";
        popup.setAttribute("role", "tooltip");
        popup.setAttribute("aria-hidden", "true");
        popup.style.display = "none";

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

        if (left + CONFIG.width > window.innerWidth - margin) {
            left = window.innerWidth - CONFIG.width - margin;
        }
        if (left < margin) {
            left = margin;
        }

        var height = popup.offsetHeight || 180;
        if (top + height > window.innerHeight - margin) {
            top = rect.top - height - 8;
        }
        if (top < margin) {
            top = margin;
        }

        popup.style.left = left + "px";
        popup.style.top = top + "px";
    }

    function showLoading() {
        var element = createPopup();
        element.replaceChildren();

        var loading = document.createElement("div");
        loading.className = "hsi-preview-loading";
        loading.textContent = "Loading preview...";
        element.appendChild(loading);
    }

    async function fetchPreview(title) {
        if (cache.has(title)) {
            return cache.get(title);
        }

        var params = new URLSearchParams({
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

        var response = await fetch(API_URL + "?" + params.toString(), {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Preview API request failed");
        }

        var data = await response.json();

        if (!data.query || !data.query.pages || !data.query.pages.length) {
            throw new Error("Page preview not found");
        }

        var page = data.query.pages[0];
        if (page.missing) {
            throw new Error("Page does not exist");
        }

        var result = {
            title: page.title || title,
            extract: page.extract || "",
            thumbnail: page.thumbnail ? page.thumbnail.source : null
        };

        cache.set(title, result);
        return result;
    }

    function renderPreview(data) {
        var element = createPopup();
        element.replaceChildren();

        var content = document.createElement("div");
        content.className = "hsi-preview-content";

        if (data.thumbnail) {
            var image = document.createElement("img");
            image.className = "hsi-preview-thumbnail";
            image.src = data.thumbnail;
            image.alt = "";
            image.loading = "lazy";
            content.appendChild(image);
        }

        var title = document.createElement("div");
        title.className = "hsi-preview-title";
        title.textContent = data.title;
        content.appendChild(title);

        var description = document.createElement("div");
        description.className = "hsi-preview-description";
        description.textContent =
            data.extract || "No preview description is available.";
        content.appendChild(description);

        element.appendChild(content);
    }

    function renderError(message) {
        var element = createPopup();
        element.replaceChildren();

        var error = document.createElement("div");
        error.className = "hsi-preview-error";
        error.textContent = message;
        element.appendChild(error);
    }

    async function showPreview(link) {
        var title = getTitleFromLink(link);
        if (!title) {
            return;
        }

        clearTimeout(showTimer);
        clearTimeout(hideTimer);

        activeLink = link;
        var currentToken = ++requestToken;

        var element = createPopup();
        element.style.display = "block";
        element.setAttribute("aria-hidden", "false");

        showLoading();
        positionPopup(link);

        try {
            var data = await fetchPreview(title);
            if (currentToken !== requestToken || activeLink !== link) {
                return;
            }
            renderPreview(data);
            positionPopup(link);
        } catch (error) {
            if (currentToken !== requestToken || activeLink !== link) {
                return;
            }
            console.warn("[Hyggshi PreviewPopup] Preview error:", error);
            renderError("Preview is currently unavailable.");
            positionPopup(link);
        }
    }

    function hidePopup() {
        if (!popup) {
            return;
        }
        popup.style.display = "none";
        popup.setAttribute("aria-hidden", "true");
        activeLink = null;
        requestToken++;
    }

    function scheduleHide() {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
        hideTimer = setTimeout(hidePopup, CONFIG.hideDelay);
    }

    function handleMouseOver(event) {
        if (!event.target || !event.target.closest) {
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
        if (!event.target || !event.target.closest) {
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

    function init() {
        API_URL = mw.util.wikiScript("api");

        document.addEventListener("mouseover", handleMouseOver);
        document.addEventListener("mouseout", handleMouseOut);
        document.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleScroll, true);

        console.log("[Hyggshi PreviewPopup] Initialized successfully");
    }

    mw.loader.using(["mediawiki.util"]).then(function () {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", init, { once: true });
        } else {
            init();
        }
    });
})();