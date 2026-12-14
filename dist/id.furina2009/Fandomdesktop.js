/* All JavaScript codes for Fandomdesktop. Do not edit this script if you don't know what you're doing. 

[[mediawiki:common.js]]

[[mediawiki:import.js]]
*/


importArticles({
    type: 'script',
    articles: [
        "u:id.furina2009:MediaWiki:Common.js",
        "u:id.furina2009:MediaWiki:Import.js",
    ]
});

// register hook before import to avoid race conditions
mw.hook('dev.wds').add(function(wds) {
    // wds is a shortcut to window.dev.wds
});


// AjaxRC
window.AjaxRCRefreshText = 'Auto-refresh';
window.AjaxRCRefreshHoverText = 'Automatically refreshes the page when new edits occur.';
window.ajaxPages = [
    "Special:RecentChanges",
    "Special:WikiActivity",
    "Special:Log",
    "Special:NewFiles",
    "Special:Videos",
    "Special:Contributions"
];