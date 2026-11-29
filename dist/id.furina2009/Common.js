/* JavaScript yang ada di sini akan diterapkan untuk semua kulit. */

// [[Mediawiki:ImportJS]]
// [[Mediawiki:Import.js]]

importscript({
    type: 'script',
    articles: [ 
    "MediaWiki:Import.js",
] 
});


// =======================================================================
// NoLicenseWarning script
window.NoLicenseWarning = {
    forceLicense: true,
    excludedGroups: [
        'sysop',
    ]
};

// Standard_Edit_Summary script
window.dev = window.dev || {};
window.dev.editSummaries = {
	select: 'MediaWiki:Custom-StandardEditSummaries'
};

// Rainting system script
window.RatingSystemConfig = {
	ledgerTitle: 'Project:Ratings',
	shard: false,
	namespaces: [0] [1] [2] [3] [4] [5] [6] [7] [8] [9] [10] [11] [12] [13] [14] [15],
	minWidth: 768,
	maxRetries: 4,
	disable: false
};

// Pass nuke or delete mass script
window.nukeDeleteReason = "Cleanup of pages created by $1";
window.nukeDelay = 350;
window.nukeTitle = "Mass delete all pages created by this user";


if (mw.config.get("wgUserGroups").indexOf('sysop') > -1) {
  massCategorizationDelay = 300;
}

// user tag (testing edit, day, and inactive extrimes)
window.UserTagsJS = {
    modules: {
        inactive: 15,
        newuser: {
            days: 30,
            edits: 50,
        },
        olduser: {
            days: 90,
            edits: 500,
        }
    }
};

window.ajaxRefresh = 1e309;

(function () {
    var rarityColors = {
        Basic: '#d4d4d8', Common: '#9ca3af', Uncommon: '#4ade80', Rare: '#38bdf8',
        SuperRare: '#22d3ee', Epic: '#a855f7', Mythic: '#ec4899', Mythical: '#fb7185',
        Legendary: '#eab308', Exotic: '#2dd4bf', Titan: '#94a3b8', Limited: '#fb923c',
        Eternal: '#ff9900', Celestial: '#7dd3fc', Divine: '#ffe28a', Cosmic: '#a5b4fc',
        Superior: '#fbbf24', Secret: '#f5f5f5', Exclusive: '#ef4444', BrainrotGod: '#7bc450',
        Transcendent: '#ffffff', Rainbow: '#ff8fd6', Prismatic: '#c4b5fd', Event: '#fb923c'
    };
});