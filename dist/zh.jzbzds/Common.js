/* 这里的任何JavaScript将为所有用户在每次页面加载时加载。 */
/* ============================================
   JIANGZHONG CHAMPIONSHIP
   INTERACTION SYSTEM 2.0
   ============================================ */

(function () {
    "use strict";

    function initJZ() {
        if (document.body.dataset.jzInitialized) return;
        document.body.dataset.jzInitialized = "true";

        /* 1. Reading progress */

        const bar = document.createElement("div");
        bar.id = "jz-reading-progress";

        Object.assign(bar.style, {
            position: "fixed",
            top: "0",
            left: "0",
            width: "0%",
            height: "2px",
            background: "#343a40",
            zIndex: "9999",
            pointerEvents: "none"
        });

        document.body.appendChild(bar);

        function updateProgress() {
            const max =
                document.documentElement.scrollHeight -
                window.innerHeight;

            const value = max > 0
                ? window.scrollY / max * 100
                : 0;

            bar.style.width = value + "%";
        }

        window.addEventListener(
            "scroll",
            updateProgress,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            updateProgress
        );

        updateProgress();

        /* 2. Card reveal */

        const cards = document.querySelectorAll(
            ".jz-card"
        );

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            entry.target.classList.add(
                                "jz-in-view"
                            );

                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.08 }
            );

            cards.forEach(function (card) {
                observer.observe(card);
            });
        } else {
            cards.forEach(function (card) {
                card.classList.add("jz-in-view");
            });
        }

        /* 3. Active page navigation */

        const currentTitle =
            mw.config.get("wgPageName");

        document.querySelectorAll(
            ".jz-navigation a"
        ).forEach(function (link) {
            const title = decodeURIComponent(
                link.pathname.split("/wiki/")[1] || ""
            ).replace(/_/g, " ");

            if (title === currentTitle.replace(/_/g, " ")) {
                link.classList.add("jz-active");
                link.setAttribute(
                    "aria-current",
                    "page"
                );
            }
        });

        /* 4. Announcement search */

        const search = document.querySelector(
            "#jz-announcement-search"
        );

        if (search) {
            const items = document.querySelectorAll(
                ".jz-announcement-item"
            );

            search.addEventListener("input", function () {
                const keyword = search.value
                    .trim()
                    .toLocaleLowerCase();

                items.forEach(function (item) {
                    const content =
                        item.textContent.toLocaleLowerCase();

                    item.hidden = !content.includes(keyword);
                });
            });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initJZ,
            { once: true }
        );
    } else {
        initJZ();
    }

})();