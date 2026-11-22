/* Auto updating recent changes opt-in
 * See w:c:dev:AjaxRC for info & attribution 
 */

AjaxRCRefreshText = 'Auto-refresh';
AjaxRCRefreshHoverText = 'Automatically refresh the page';
ajaxPages = ["Special:RecentChanges","Special:WikiActivity"];
importScriptPage('AjaxRC/code.js', 'dev');


/* Display category sort keys as article names
   in selected bending categories. */

(function () {
    'use strict';

    var allowedCategories = [
        'Firebenders',
        'Combustionbenders',
        'Waterbenders',
        'Healers',
        'Spiritbenders',
        'Bloodbenders',
        'Earthbenders',
        'Lavabenders',
        'Metalbenders',
        'Airbenders',
        'Harmonic Convergence airbenders',
        'Energybenders'
    ];

    mw.hook('wikipage.content').add(function () {
        var title = mw.config.get('wgPageName') || '';

        if (mw.config.get('wgNamespaceNumber') !== 14) {
            return;
        }

        var category = title
            .replace(/^Category:/, '')
            .replace(/_/g, ' ');

        if (allowedCategories.indexOf(category) === -1) {
            return;
        }

        var api = new mw.Api();
        var members = [];
        var continuation = null;

        function loadMembers() {
            var params = {
                action: 'query',
                list: 'categorymembers',
                cmtitle: 'Category:' + category,
                cmprop: 'title|sortkeyprefix',
                cmlimit: 'max',
                format: 'json'
            };

            if (continuation) {
                params.cmcontinue = continuation;
            }

            api.get(params).done(function (data) {
                var results = data.query &&
                    data.query.categorymembers || [];

                members = members.concat(results);

                if (data.continue && data.continue.cmcontinue) {
                    continuation = data.continue.cmcontinue;
                    loadMembers();
                } else {
                    updateNames();
                }
            });
        }

        function updateNames() {
            var container = document.querySelector(
                '.category-page__members'
            );

            if (!container) {
                return;
            }

            members.forEach(function (member) {
                var sortName = member.sortkeyprefix;

                if (!sortName) {
                    return;
                }

                var pageName = member.title.replace(/ /g, '_');

                var links = container.querySelectorAll(
                    'a[href]'
                );

                Array.prototype.forEach.call(
                    links,
                    function (link) {
                        var href = link.getAttribute('href');

                        if (!href) {
                            return;
                        }

                        var linkedPage;

                        try {
                            linkedPage = decodeURIComponent(
                                href.split('/wiki/')[1] || ''
                            ).split(/[?#]/)[0];
                        } catch (e) {
                            return;
                        }

                        if (linkedPage !== pageName) {
                            return;
                        }

                        // Never modify thumbnail links.
                        if (link.querySelector('img')) {
                            return;
                        }

                        link.textContent = sortName;
                        link.classList.add(
                            'custom-category-display-name'
                        );
                    }
                );
            });
        }

        loadMembers();
    });
}());