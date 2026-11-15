(() => {
    'use strict';

    // Nendalla is the former username and current profile nickname of JBEquinox.
    function showFormerUsername() {
        const sidebar = document.querySelector('.page__right-rail');
        if (!sidebar) return;

        const selector = '#wikia-recent-activity a.edit-info-user' +
            '[href="/wiki/User:JBEquinox"]:not([data-nendalla-alias])';

        function updateActivityLinks() {
            for (const link of sidebar.querySelectorAll(selector)) {
                link.setAttribute('data-nendalla-alias', '');
                link.textContent = 'Nendalla';
            }
        }

        // Fandom can insert or refresh the activity list after the page is ready.
        new MutationObserver(updateActivityLinks).observe(sidebar, {
            childList: true,
            subtree: true
        });
        updateActivityLinks();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showFormerUsername, { once: true });
    } else {
        showFormerUsername();
    }
})();