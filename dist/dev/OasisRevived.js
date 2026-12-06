$.when($.ready, mw.loader.using(["mediawiki.api", "mediawiki.jqueryMsg"])).then(function(){
	return new mw.Api().loadMessagesIfMissing(["fd-global-navigation-create-wiki-link-start-wikia"]);
}).then(function(){
	//prevent double loading
	if( $(document.body).hasClass("oasis-is-revived") ) {
		return;
	}

	var oasisRevivedClass = $(document.body).addClass("oasis-is-revived");

	var startWikiButton = $("<a>", {
		class: "wds-button wds-is-secondary",
		href: "https://createnewwiki.fandom.com/wiki/Special:CreateNewWiki",
		target: "_blank",
		text: mw.msg("fd-global-navigation-create-wiki-link-start-wikia")
	});

	$(".global-top-navigation__action-wrapper").prepend(startWikiButton);
});