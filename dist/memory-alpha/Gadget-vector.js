'use strict';
mw.hook('gadget.skin-setup').add(async skinConfig => {
	const actions = skinConfig.actions();
	$(actions).addClass('wds-dropdown');
	$(actions).find('label').addClass('wds-dropdown__toggle');
	$(actions).find('div').addClass('wds-dropdown__content');
	$(actions).find('ul').addClass(['wds-list', 'wds-is-linked']);
	$(document.body).prepend($('<div>', {
		id: 'page-grid',
		append: [
			$('<div>', {
				id: 'left-rail-wrapper',
				append: [
					$('<a>', {id: 'p-logo', href: '/wiki/'}),
					...await skinConfig.mainMenu(),
					...skinConfig.toolbox(),
					skinConfig.langs(),
				],
			}),
			skinConfig.personalTools(),
			$('<div>', {
				id: 'page-actions',
				append: [
					$('<div>', {
						id: 'left-navigation',
						append: await skinConfig.associatedPages(),
					}),
					$('<div>', {
						id: 'right-navigation',
						append: [
							skinConfig.views(),
							actions,
							$('<div>', {
								id: 'search-box',
								append: $('<form>', {
									action: mw.util.getUrl('Special:Search'),
									append: [
										$('<input>', {
											type: 'search',
											id: 'searchInput',
											name: 'query',
											required: true,
											placeholder: 'Search Memory Alpha',
										}),
										$('<input>', {
											type: 'submit',
											id: 'searchButton',
											name: 'go',
											value: '🔍',
											title: 'Go to a page with this exact name if it exists',
										}),
									],
								}),
							}),
						],
					}),
				],
			}),
			$('.page__main'),
			skinConfig.footer(),
		],
	}));
});

// {{JavaScript category}}