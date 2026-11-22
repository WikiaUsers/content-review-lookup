/* Credits to joritochip 
     Content from adopt me wiki and htmlcss wiki
/* Please don't change without Admin's permission. That means another Admin, not just you. */

mw.hook("wikipage.content").add(function($content) {
	var links = $('#mw-content-text a.new');
	links.each(function(index, element){
		 if (!$(element).attr('href')) {
			var title = $(element).attr('title');
			if (title.startsWith('User:') && title.endsWith('(page does not exist)')) {
				title = title.slice(0, -22);
				var decodedURL = mw.util.getUrl(title);
				$(element).removeAttr('data-uncrawlable-url');
				$(element).attr('href', decodedURL);
			}
		}
	});
});

/* Restores the post button to redirect to user's Discussions posts on MediaWiki 1.33.3 as it did on MediaWiki 1.19.24 */
mw.loader.using('mediawiki.api', function() {
	'use strict';
	
	var user = mw.config.get('wgRelevantUserName');
	
	if (
		window.DiscussionPLReady ||
		!user
	) return;
	window.DiscussionPLReady = true;
	
	var api = new mw.Api(),
		data, id;
		
	api.get({
		action: 'query',
		list: 'users',
		ususers: user
	}).then(function(d) {
		data = d.query.users;
		if (!data.length) return;
		id = data[0].userid;
		
		var interval = setInterval(function() {
			if ($('#userProfileApp .user-profile-navigation').length) {
				clearInterval(interval);
				
				var identity = $('.user-identity-stats a[href^="/wiki/Special:UserProfileActivity/'+user+'"]');
				if (identity.length) {
					identity.each(function() {
						$(this).attr('href', '/f/u/'+id);
					});
				}
			}
		}, 1000);
	});
});


/* ========================================== */

( function( window, $, mw ) { 
    "use strict";
    const isAdmin = Object.freeze( [  
        "staff",
        "helper",
        "wiki-manager",
        "soap",
        "bureaucrat",
        "sysop"
    ] );
    
    const isMod = Object.freeze( isAdmin.concat( [
        "global-discussions-moderator",
        "discussions-moderator",
        "content-moderator"
    ] ) );
    
    const scripts = [
        // Dev scripts
        "u:dev:MediaWiki:InfoboxEditorPreview.js",
        // Local scripts
        "MediaWiki:Common.js",
        "Mediawiki:Fandomdesktop.js",
    ];
    
    const checkRights = function checkRights( group ) { 
        return mw.config.get( "wgUserGroups" ).includes( group );
    };
    
    if ( isAdmin.some( checkRights ) ) {
        scripts.push( "MediaWiki:Wikia.js/admin.js" );
    }
    
    if ( isMod.some( checkRights ) ) {
        scripts.push( "MediaWiki:Wikia.js/mod.js" );
    }
    
    importArticles( { 
        type: "script",
        articles : scripts
    } );
} )( this, jQuery, mediaWiki );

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
importArticles({
    type: 'script',
    articles: [
        'u:dev:MediaWiki:WikiActivity.js',
        'u:dev:MediaWiki:MassEdit/code.js',
    ]
});