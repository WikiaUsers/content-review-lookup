(() => {
    'use strict';

    // Nendalla is the former username and current profile nickname of JBEquinox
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

    function showFormerUsernameInRecentChanges() {
        if (!document.body.classList.contains('page-Special_RecentChanges')) return;

        const content = document.getElementById('mw-content-text');
        if (!content) return;

        const selector = '.mw-changeslist a.mw-userlink[href="/wiki/User:JBEquinox"] > bdi';

        function updateRecentChangesLinks() {
            for (const label of content.querySelectorAll(selector)) {
                if (label.textContent === 'JBEquinox' && !label.closest('.comment')) {
                    label.textContent = 'Nendalla';
                }
            }
        }

        // Filters and Live Updates can replace the list inside the content area
        new MutationObserver(updateRecentChangesLinks).observe(content, {
            childList: true,
            subtree: true
        });
        updateRecentChangesLinks();
    }

    function showFormerUsernameOnPage() {
        showFormerUsername();
        showFormerUsernameInRecentChanges();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showFormerUsernameOnPage, { once: true });
    } else {
        showFormerUsernameOnPage();
    }
})();