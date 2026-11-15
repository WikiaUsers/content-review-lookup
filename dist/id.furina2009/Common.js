/* JavaScript yang ada di sini akan diterapkan untuk semua kulit. */

// [[Mediawiki:ImportJS]]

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

window.RatingSystemConfig = {
	ledgerTitle: 'Project:Ratings',
	shard: false,
	namespaces: [0],
	minWidth: 768,
	maxRetries: 3,
	disable: false
};


window.nukeDeleteReason = "Cleanup of pages created by $1";
window.nukeDelay = 1000;
window.nukeTitle = "Mass delete all pages created by this user";