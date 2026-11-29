'use strict';
mw.hook('gadget.skin-setup').add(async skinConfig => {
	$(document.body).prepend($('<div>', {
		id: 'page-grid',
		append: [
			$('<div>', {
				id: 'left-rail-wrapper',
				append: [
					$('<a>', {id: 'p-logo', href: '/wiki/'}),
					...await skinConfig.mainMenu(),
					// portlet('search', 'Search'),
					...skinConfig.toolbox(),
					// portlet('my-tb', 'My tools'),
					skinConfig.langs(),
				],
			}),
			skinConfig.personalTools(),
			$('<div>', {
				id: 'page-actions',
				append: [
					await skinConfig.associatedPages(),
					skinConfig.views(),
					skinConfig.actions(),
				],
			}),
			$('.page__main'),
			skinConfig.footer(),
		],
	}));
	/*
	$('#p-search > div').html($(`<form action="${mw.util.getUrl('Special:Search')}">`));
	$('#p-search > div > form').append(
		$('<input type="search" id="searchInput" name="query" required placeholder="Search Memory Alpha">'),
		$('<input type="submit" class="searchButton" name="go" value="Go" title="Go to a page with this exact name if it exists">'),
		$('<input type="submit" class="searchButton" name="fulltext" value="Search" title="Search Memory Alpha for this text">'),
	);
	*/
});

// {{JavaScript category}}