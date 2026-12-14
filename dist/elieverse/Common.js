/* Any JavaScript here will be loaded for all users on every page load. */

/* =========================================
   NSONIKI — RENDU MANDOMBE
   ========================================= */

(function () {
    "use strict";

    function hasMandombe(text) {
        for (const char of String(text || "")) {
            const cp = char.codePointAt(0);

            if (
                (cp >= 0xE030 && cp <= 0xE03E) ||
                (cp >= 0xE3FF && cp <= 0xE7B2)
            ) {
                return true;
            }
        }

        return false;
    }

    function scan(root) {
        if (!root) return;

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT
        );

        let node;

        while ((node = walker.nextNode())) {
            if (!hasMandombe(node.nodeValue)) continue;

            const parent = node.parentElement;

            if (
                parent &&
                !parent.classList.contains("mandombe-script")
            ) {
                parent.classList.add("mandombe-glyph");
            }
        }
    }

    function start() {
        scan(document.body);

        const observer = new MutationObserver(function (mutations) {
            for (const mutation of mutations) {

                if (mutation.type === "characterData") {
                    scan(mutation.target.parentElement);
                }

                for (const added of mutation.addedNodes || []) {

                    if (added.nodeType === Node.ELEMENT_NODE) {
                        scan(added);

                    } else if (
                        added.nodeType === Node.TEXT_NODE &&
                        hasMandombe(added.nodeValue)
                    ) {
                        scan(added.parentElement);
                    }
                }
            }
        });

        if (document.body) {
            observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }

        if (window.mw && mw.hook) {
            mw.hook("wikipage.content").add(function ($content) {
                if ($content && $content[0]) {
                    scan($content[0]);
                }
            });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            start,
            { once: true }
        );
    } else {
        start();
    }

})();