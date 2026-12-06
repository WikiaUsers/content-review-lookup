
/* DiscordIntegrator - MediaWiki */
(function () {
    'use strict';

    function initDiscordIntegrator() {
        document.querySelectorAll('.DiscordIntegrator').forEach(function (container) {
            if (container.dataset.discordInitialized === 'true') {
                return;
            }

            var id = container.getAttribute('data-id');

            if (!id) {
                console.error('[DiscordIntegrator] Missing server ID.');
                return;
            }

            var theme = container.getAttribute('data-theme') || 'dark';
            var width = container.getAttribute('data-width') || '100%';
            var height = container.getAttribute('data-height') || '90%';

            var iframe = document.createElement('iframe');

            iframe.src = 'https://discord.com/widget?id=' +
                encodeURIComponent(id) +
                '&theme=' + encodeURIComponent(theme);

            iframe.style.width = width;
            iframe.style.height = height;
            iframe.style.border = '0';
            iframe.style.display = 'block';

            iframe.setAttribute('frameborder', '0');
            iframe.setAttribute('allowtransparency', 'true');
            iframe.setAttribute('loading', 'lazy');
            iframe.setAttribute('title', 'Discord Server Widget');

            container.replaceChildren(iframe);
            container.dataset.discordInitialized = 'true';
        });
    }

    // Initial page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDiscordIntegrator);
    } else {
        initDiscordIntegrator();
    }

    // MediaWiki dynamic content support
    if (window.mw && mw.hook) {
        mw.hook('wikipage.content').add(initDiscordIntegrator);
    }
})();