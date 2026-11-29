'use strict';
(async () => {
	const skinConfig = {};
	const config = mw.config.values;
	const currentPage = new mw.Title(config.wgRelevantPageName);
	const api = new mw.Api({parameters: {
		action: 'query',
		format: 'json',
		formatversion: 2,
		errorformat: 'plaintext',
		uselang: config.wgUserLanguage,
	}});
	const pageInfo = (await api.get({
		titles: currentPage.toText(),
		prop: ['deletedrevisions', 'info', 'langlinks', 'pageprops'],
		drvprop: '',
		drvlimit: 1,
		inprop: ['protection', 'watched'],
		intestactions: ['block', 'delete', 'move', 'protect', 'undelete'],
		llprop: ['url', 'langname', 'autonym'],
		llinlanguagecode: config.wgUserLanguage,
		lllimit: 'max',
		ppprop: 'notoc',
	})).query.pages[0];

	await api.loadMessagesIfMissing([
		'accesskey-ca-delete',
		'accesskey-ca-edit',
		'accesskey-ca-history',
		'accesskey-ca-move',
		'accesskey-ca-nstab',
		'accesskey-ca-protect',
		'accesskey-ca-talk',
		'accesskey-ca-undelete',
		'accesskey-ca-unprotect',
		'accesskey-ca-unwatch',
		'accesskey-ca-view',
		'accesskey-ca-viewsource',
		'accesskey-ca-watch',
		'accesskey-pt-createaccount',
		'accesskey-pt-login',
		'accesskey-pt-logout',
		'accesskey-pt-mycontris',
		'accesskey-pt-mytalk',
		'accesskey-pt-preferences',
		'accesskey-pt-userpage',
		'accesskey-pt-watchlist',
		'accesskey-t-blockip',
		'accesskey-t-contributions',
		'accesskey-t-info',
		'accesskey-t-log',
		'accesskey-t-permalink',
		'accesskey-t-print',
		'accesskey-t-recentchangeslinked',
		'accesskey-t-userrights',
		'accesskey-t-whatlinkshere',
		'associated-pages',
		'blockip',
		'cactions',
		'custom-license-description',
		'fd-notifications-notifications',
		'global-footer-company-overview-link-about',
		'global-footer-site-overview-link-privacy-policy',
		'global-footer-site-overview-link-terms-of-use',
		'interlanguage-link-title',
		'log',
		'mainpage',
		'mycontris',
		'mypreferences',
		'mytalk',
		'mywatchlist',
		'nstab-mainpage',
		'otherlanguages',
		'pageinfo-toolboxlink',
		'permalink',
		'personal',
		'printableversion',
		'pt-createaccount',
		'pt-login',
		'pt-userlogout',
		'recentchangeslinked-toolbox',
		'skin-action-delete',
		'skin-action-move',
		'skin-action-protect',
		'skin-action-undelete',
		'skin-action-unprotect',
		'skin-action-viewsource',
		'skin-view-create',
		'skin-view-edit',
		'skin-view-history',
		'skin-view-view',
		'talk',
		'toc',
		'tool-link-contributions',
		'tool-link-userrights-readonly',
		'toolbox',
		'tooltip-ca-delete',
		'tooltip-ca-edit',
		'tooltip-ca-history',
		'tooltip-ca-move',
		'tooltip-ca-nstab',
		'tooltip-ca-protect',
		'tooltip-ca-talk',
		'tooltip-ca-undelete',
		'tooltip-ca-unprotect',
		'tooltip-ca-unwatch',
		'tooltip-ca-view',
		'tooltip-ca-viewsource',
		'tooltip-ca-watch',
		'tooltip-pt-createaccount',
		'tooltip-pt-login',
		'tooltip-pt-logout',
		'tooltip-pt-mycontris',
		'tooltip-pt-mytalk',
		'tooltip-pt-preferences',
		'tooltip-pt-userpage',
		'tooltip-pt-watchlist',
		'tooltip-t-blockip',
		'tooltip-t-contributions',
		'tooltip-t-info',
		'tooltip-t-log',
		'tooltip-t-permalink',
		'tooltip-t-print',
		'tooltip-t-recentchangeslinked',
		'tooltip-t-userrights',
		'tooltip-t-whatlinkshere',
		'unwatch',
		'views',
		'watch',
		'whatlinkshere',
	]);

	skinConfig.mainMenu = async () => {
		let activePortlet;
		const mainMenu = {};
		const mainMenuPortlets = [];
		const systemMessages = [];
		const sidebar = (await api.get({
			titles: 'MediaWiki:Sidebar',
			prop: 'revisions',
			rvprop: 'content',
			rvslots: 'main',
		})).query.pages[0].revisions[0].slots.main.content;
		for (const item of sidebar.split(/\s*\n/)) {
			if (/^\*\*/.test(item)) {
				const linkMessages = item.replace(/^\*\*+\s*/, '').split('|');
				mainMenu[activePortlet].push(linkMessages);
				systemMessages.push(
					...linkMessages,
					`accesskey-n-${linkMessages[1]}`,
					`tooltip-n-${linkMessages[1]}`,
				);
			} else {
				activePortlet = item.replace(/^\*\s*/, '');
				mainMenu[activePortlet] = [];
				systemMessages.push(activePortlet);
			}
		}
		await api.loadMessagesIfMissing(systemMessages);
		for (const key of Object.keys(mainMenu)) {
			const portlet = buildPortlet(key);
			mainMenuPortlets.push(portlet);
			for (const link of mainMenu[key]) {
				standardPortletLink(portlet, ...link, 'n');
			}
		}
		return mainMenuPortlets;
	};

	skinConfig.toolbox = () => {
		const toolboxPortlets = [];
		const mainPortlet = buildPortlet('tb', 'toolbox');
		toolboxPortlets.push(mainPortlet);
		if (currentPage.getNamespaceId() > -1) {
			standardPortletLink(
				mainPortlet,
				`Special:WhatLinksHere/${currentPage.toText()}`,
				'whatlinkshere',
				't',
			);
			standardPortletLink(
				mainPortlet,
				`Special:RecentChangesLinked/${currentPage.toText()}`,
				'recentchangeslinked-toolbox',
				't',
				'recentchangeslinked',
			);
		}
		if (config.wgRelevantUserName) {
			standardPortletLink(
				mainPortlet,
				`Special:Contributions/${config.wgRelevantUserName}`,
				'tool-link-contributions',
				't',
				'contributions',
				[config.wgRelevantUserName],
			);
			standardPortletLink(
				mainPortlet,
				`Special:Log/${config.wgRelevantUserName}`,
				'log',
				't',
			);
			if (pageInfo.actions.block) {
				standardPortletLink(
					mainPortlet,
					`Special:Block/${config.wgRelevantUserName}`,
					'blockip',
					't',
					undefined,
					[config.wgRelevantUserName],
				);
			}
			standardPortletLink(
				mainPortlet,
				`Special:UserRights/${config.wgRelevantUserName}`,
				'tool-link-userrights-readonly',
				't',
				'userrights',
				[config.wgRelevantUserName],
			);
		}
		const printLink = standardPortletLink(
			mainPortlet,
			'#',
			'printableversion',
			't',
			'print',
		);
		if (currentPage.getNamespaceId() > -1) {
			if (config.wgRevisionId && config.wgUserId) {
				standardPortletLink(
					mainPortlet,
					{oldid: config.wgRevisionId},
					'permalink',
					't',
				);
			}
			standardPortletLink(
				mainPortlet,
				{action: 'info'},
				'pageinfo-toolboxlink',
				't',
				'info',
			);
		}
		$(printLink).find('a').on('click', event => {
			event.preventDefault();
			print();
		});
		if ($('.content-review__widget').length) {
			const reviewPortlet = buildPortlet('js-review', 'Review status');
			toolboxPortlets.push(reviewPortlet);
			$(reviewPortlet).find('div').html($('.content-review__widget__title').nextAll());
		}
		$('.page__right-rail').remove();
		return toolboxPortlets;
	};

	skinConfig.langs = () => {
		const langs = buildPortlet('lang', 'otherlanguages');
		if (!pageInfo.langlinks) {
			return langs;
		}
		for (const langlink of pageInfo.langlinks) {
			genericPortletLink(
				langs,
				{
					href: langlink.url,
					text: langlink.autonym,
					tooltip: mw.message(
						'interlanguage-link-title',
						langlink.title,
						langlink.langname,
					),
				},
			);
		}
		return langs;
	};

	skinConfig.associatedPages = async () => {
		const subjectPage = currentPage.getSubjectPage();
		const talkPage = currentPage.getTalkPage();
		const associatedPages = buildPortlet('associated-pages');

		if (!talkPage) {
			return associatedPages;
		}

		let subjectNamespace = subjectPage.getNamespaceId();
		let talkNamespace = talkPage.getNamespaceId();

		if (!subjectNamespace) {
			subjectNamespace = 'Main';
			talkNamespace = 'Talk';
		} else if (subjectNamespace === 4) {
			subjectNamespace = 'Project';
			talkNamespace = 'Project talk';
		} else if (subjectNamespace === 6) {
			subjectNamespace = 'Image';
			talkNamespace = 'Image talk';
		} else if (subjectNamespace === 112) {
			subjectNamespace = 'Help';
			talkNamespace = 'Help talk';
		} else {
			subjectNamespace = config.wgFormattedNamespaces[subjectNamespace];
			talkNamespace = config.wgFormattedNamespaces[talkNamespace];
		}

		const accesskeyMsg = `accesskey-ca-nstab-${formatMessageKey(subjectNamespace)}`;
		const subjectMsg = `nstab-${formatMessageKey(subjectNamespace)}`;
		const talkMsg = `nstab-${formatMessageKey(talkNamespace)}`;
		const tooltipMsg = `tooltip-ca-nstab-${formatMessageKey(subjectNamespace)}`;

		await api.loadMessagesIfMissing([
			accesskeyMsg,
			subjectMsg,
			talkMsg,
			tooltipMsg,
		]);

		const mainPage = new mw.Title(mw.message('mainpage').text());
		const mainPageLabel = mw.message('nstab-mainpage');
		let subjectLabel = subjectNamespace;
		let talkLabel = mw.message('talk').text();
		let tooltip = mw.message('tooltip-ca-nstab').text();
		let accesskey = mw.message('accesskey-ca-nstab').text();

		if (isValid(mainPageLabel) && subjectPage.toText() === mainPage.toText()) {
			subjectLabel = mainPageLabel.text();
		} else if (isValid(mw.message(subjectMsg))) {
			subjectLabel = mw.message(subjectMsg).text();
		}

		if (isValid(mw.message(talkMsg))) {
			talkLabel = mw.message(talkMsg).text();
		}

		if (isValid(mw.message(tooltipMsg))) {
			tooltip = mw.message(tooltipMsg).text();
		}

		if (isValid(mw.message(accesskeyMsg))) {
			accesskey = mw.message(accesskeyMsg).text();
		}

		const subjectLink = genericPortletLink(
			associatedPages,
			{
				href: mw.util.getUrl(subjectPage.toText()),
				text: subjectLabel,
				tooltip,
				accesskey,
			},
			`ca-${subjectMsg}`,
		);
		const talkLink = genericPortletLink(
			associatedPages,
			{
				href: mw.util.getUrl(talkPage.toText()),
				text: talkLabel,
				tooltip: mw.message('tooltip-ca-talk').text(),
				accesskey: mw.message('accesskey-ca-talk').text(),
			},
			'ca-talk',
		);

		if (currentPage.toText() === talkPage.toText()) {
			$(talkLink).addClass('selected');
		} else {
			$(subjectLink).addClass('selected');
		}

		return associatedPages;
	};

	skinConfig.views = () => {
		const views = buildPortlet('views');
		if (currentPage.getNamespaceId() === -1) {
			return views;
		}
		if (config.wgRelevantArticleId) {
			const viewLink = standardPortletLink(
				views,
				currentPage.toText(),
				'skin-view-view',
				'ca',
				'view',
			);
			if (config.wgAction === 'view' && config.wgPageName === config.wgRelevantPageName) {
				$(viewLink).addClass('selected');
			}
		}
		if (config.wgRelevantArticleId || config.wgRelevantPageIsProbablyEditable) {
			let editMsg = 'skin-view-create';
			if (!config.wgRelevantPageIsProbablyEditable) {
				editMsg = 'skin-action-viewsource';
			} else if (config.wgRelevantArticleId) {
				editMsg = 'skin-view-edit';
			}
			const editLink = standardPortletLink(
				views,
				{action: 'edit'},
				editMsg,
				'ca',
				config.wgRelevantPageIsProbablyEditable ? 'edit' : 'viewsource',
			);
			if (['edit', 'submit'].includes(config.wgAction)) {
				$(editLink).addClass('selected');
			}
		}
		if (config.wgRelevantArticleId) {
			const historyLink = standardPortletLink(
				views,
				{action: 'history'},
				'skin-view-history',
				'ca',
				'history',
			);
			if (config.wgAction === 'history') {
				$(historyLink).addClass('selected');
			}
		}
		if (config.wgUserId) {
			const watchAction = pageInfo.watched ? 'unwatch' : 'watch';
			const watchLink = standardPortletLink(
				views,
				{action: watchAction},
				watchAction,
				'ca',
			);
			const watch = require('mediawiki.page.watch.ajax');
			watch.watchstar($(watchLink).find('a'), currentPage.toText());
			if (['watch', 'unwatch'].includes(config.wgAction)) {
				$(watchLink).addClass('selected');
			}
		}
		return views;
	};

	skinConfig.actions = () => {
		const actions = buildPortlet('cactions');
		if (currentPage.getNamespaceId() === -1) {
			return actions;
		}
		if (pageInfo.actions.delete && config.wgRelevantArticleId) {
			const deleteLink = standardPortletLink(
				actions,
				{action: 'delete'},
				'skin-action-delete',
				'ca',
				'delete',
			);
			if (config.wgAction === 'delete') {
				$(deleteLink).addClass('selected');
			}
		}
		if (pageInfo.actions.undelete && pageInfo.deletedrevisions && !config.wgRelevantArticleId) {
			const undeleteLink = standardPortletLink(
				actions,
				`Special:Undelete/${currentPage.toText()}`,
				'skin-action-undelete',
				'ca',
				'undelete',
			);
			if (config.wgCanonicalSpecialPageName === 'Undelete') {
				$(undeleteLink).addClass('selected');
			}
		}
		if (pageInfo.actions.move && config.wgRelevantArticleId) {
			const moveLink = standardPortletLink(
				actions,
				`Special:MovePage/${currentPage.toText()}`,
				'skin-action-move',
				'ca',
				'move',
			);
			if (config.wgCanonicalSpecialPageName === 'Movepage') {
				$(moveLink).addClass('selected');
			}
		}
		if (pageInfo.actions.protect) {
			const mode = pageInfo.protection.length ? 'unprotect' : 'protect';
			const protectLink = standardPortletLink(
				actions,
				{action: mode},
				`skin-action-${mode}`,
				'ca',
				mode,
			);
			if (['protect', 'unprotect'].includes(config.wgAction)) {
				$(protectLink).addClass('selected');
			}
		}
		return actions;
	};

	skinConfig.personalTools = () => {
		const personalTools = buildPortlet('personal');
		$(personalTools).addClass('global-top-navigation');
		if (config.wgUserId) {
			$('#pt-userpage').remove();
			genericPortletLink(
				personalTools,
				{
					href: mw.util.getUrl(`User:${config.wgUserName}`),
					text: config.wgUserName,
					tooltip: mw.message('tooltip-pt-userpage').text(),
					accesskey: mw.message('accesskey-pt-userpage').text(),
				},
				'pt-userpage',
			);
			const notifications = standardPortletLink(
				personalTools,
				'#',
				'fd-notifications-notifications',
				'pt',
				'notifications',
			);
			$(notifications).html($('#global-top-navigation .notifications'));
			$('.notifications__toggle').attr(
				'title',
				mw.message('fd-notifications-notifications').text(),
			);
			standardPortletLink(
				personalTools,
				`User talk:${config.wgUserName}`,
				'mytalk',
				'pt',
			);
			standardPortletLink(
				personalTools,
				'Special:Preferences',
				'mypreferences',
				'pt',
				'preferences',
			);
			standardPortletLink(
				personalTools,
				'Special:Watchlist',
				'mywatchlist',
				'pt',
				'watchlist',
			);
			standardPortletLink(
				personalTools,
				`Special:Contributions/${config.wgUserName}`,
				'mycontris',
				'pt',
			);
			standardPortletLink(
				personalTools,
				'Special:UserLogout',
				'pt-userlogout',
				'pt',
				'logout',
			);
		} else {
			standardPortletLink(
				personalTools,
				'Special:CreateAccount',
				'pt-createaccount',
				'pt',
				'createaccount',
			);
			standardPortletLink(
				personalTools,
				'Special:UserLogin',
				'pt-login',
				'pt',
				'login',
			);
		}
		return personalTools;
	};

	skinConfig.toc = () => {
		$('#toc').remove();
		const notoc = pageInfo.pageprops;
		let headings = $('#mw-content-text').find('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]');

		if ($('.mw-parser-output').length) {
			headings = $('#mw-content-text').find('.mw-headline[id]');
		}

		if (notoc || !headings.length) {
			return;
		}

		const processedHeadings = [{
			target: '#',
			text: '(Top)',
			trail: [0],
		}];
		const toc = buildPortlet('toc');

		headings.each((index, heading) => {
			const headingEntry = {};
			const objPrev = processedHeadings[processedHeadings.length - 1];

			headingEntry.target = '#' + $(heading).attr('id');
			headingEntry.text = $(heading).html().replace(
				/<(?!(?:b|bdi|i|q|s|span|sub|sup|\/)\b).+?>(.+?)<\/.+?>/gi,
				'$1',
			).replace(
				/<(b|bdi|i|q|s|span|sub|sup) .+?>(.+?)<\/\1>/gi,
				'<$1>$2</$1>',
			);
			headingEntry.level = Number($(heading).parent().prop('tagName').substring(1)) || Number($(heading).prop('tagName').substring(1));

			if (processedHeadings.length === 1) {
				objPrev.level = headingEntry.level;
			}

			const levelPrev = objPrev.level;
			const trailPrev = objPrev.trail;

			if (levelPrev < headingEntry.level) {
				headingEntry.trail = [...trailPrev, 1];
			} else if (levelPrev === headingEntry.level) {
				headingEntry.trail = window.structuredClone(trailPrev);
				headingEntry.trail[trailPrev.length - 1]++;
			} else if (trailPrev.length === 1) {
				headingEntry.trail = [trailPrev[0] + 1];
			} else {
				headingEntry.trail = window.structuredClone(trailPrev);
				headingEntry.trail.splice(headingEntry.level - 1);
				headingEntry.trail[headingEntry.trail.length - 1]++;
			}

			processedHeadings.push(headingEntry);
		});

		const sublists = [];
		const levels = [];

		processedHeadings.forEach((obj, i) => {
			const listItem = $('<li>');
			const link = $('<a>');
			const tocNumber = $('<span class="toc-numb">').html(obj.trail.join('.'));
			const tocText = $('<span>').html(obj.text);
			link.attr('href', obj.target);
			link.append(tocNumber, tocText);
			listItem.append(link);

			if (processedHeadings[i + 1] && processedHeadings[i + 1].trail.length > obj.trail.length) {
				sublists[i] = $('<ul>');
				if (obj.trail.length === 1) {
					const button = $('<button>', {
						'class': 'toc-sublist-toggle',
						'aria-expanded': false,
					});
					listItem.append(button);
					sublists[i].toggle();
					button.on('click', () => {
						sublists[i].toggle();
						button.attr(
							'aria-expanded',
							button.attr('aria-expanded') !== 'true',
						);
					});
				}
				listItem.append(sublists[i]);
			}

			if (obj.trail.length === 1) {
				$(toc).find('div > ul').append(listItem);
			} else {
				sublists[levels[obj.trail.length - 1]].append(listItem);
			}

			levels[obj.trail.length] = i;
		});

		showPortlet(toc);
		return toc;
	};

	skinConfig.footer = () => {
		const iconClasses = [
			'cdx-button',
			'cdx-button--fake-button',
			'cdx-button--size-large',
			'cdx-button--fake-button--enabled',
		];
		const footer = $('<footer>', {id: 'footer'}).append(
			$('<div>', {
				id: 'footer-info',
				html: mw.message('custom-license-description').parse(),
			}),
			$('<ul>', {id: 'footer-places'}).append(
				$('<li>', {id: 'footer-places-terms'}).append($('<a>', {
					href: 'https://www.fandom.com/terms-of-use',
					text: mw.message('global-footer-site-overview-link-terms-of-use').text(),
				})),
				$('<li>', {id: 'footer-places-privacy'}).append($('<a>', {
					href: 'https://www.fandom.com/privacy-policy',
					text: mw.message('global-footer-site-overview-link-privacy-policy').text(),
				})),
				$('<li>', {id: 'footer-places-about'}).append($('<a>', {
					href: 'https://about.fandom.com/about',
					text: mw.message('global-footer-company-overview-link-about').text(),
				})),
			),
			$('<ul>', {id: 'footer-icons'}).append(
				$('<li>', {id: 'footer-hostedbyico'}).append($('<a>', {
					title: 'Hosting provided by Fandom',
					href: 'https://www.fandom.com',
					class: iconClasses.join(' '),
				})),
				$('<li>', {id: 'footer-poweredbyico'}).append($('<a>', {
					title: 'Powered by MediaWiki',
					href: 'https://www.mediawiki.org',
					class: iconClasses.join(' '),
				})),
			),
		);
		return footer;
	};

	skinConfig.appearance = () => {
		// TODO
	};

	skinConfig.search = () => {
		// TODO
	};

	function buildPortlet(key, label = key) {
		$(`#p-${key}`).remove();
		label = isValid(mw.message(label)) ? mw.message(label).text() : label;
		return mw.util.addPortlet(`p-${key}`, label);
	}

	function standardPortletLink(
		portlet,
		target,
		linkText,
		prefix,
		internalName = linkText,
		args = [],
	) {
		$(`#${prefix}-${internalName}`).remove();
		let href = mw.message(String(target));
		let text = mw.message(linkText, ...args);
		let tooltip = mw.message(`tooltip-${prefix}-${internalName}`, ...args);
		let accesskey = mw.message(`accesskey-${prefix}-${internalName}`);

		href = isValid(href) ? href.text() : target;

		if (target === '#') {
			href = target;
		} else if (typeof target === 'object') {
			href = mw.util.getUrl(currentPage.toText(), target);
		} else {
			href = mw.util.getUrl(href);
		}

		text = isValid(text) ? text.text() : linkText;
		tooltip = isValid(tooltip) ? tooltip.text() : undefined;
		accesskey = isValid(accesskey) ? accesskey.text() : undefined;

		return genericPortletLink(
			portlet,
			{href, text, tooltip, accesskey},
			`${prefix}-${internalName}`,
		);
	}

	function showPortlet(portlet) {
		$(portlet).removeClass('emptyPortlet');
	}

	function genericPortletLink(portlet, options, id) {
		options.title = options.tooltip;
		delete options.tooltip;
		const item = $('<li>', {
			id,
			addClass: ['mw-list-item', 'mw-list-item-js'],
			append: $('<a>', options).updateTooltipAccessKeys(),
		});
		$(portlet).find('ul').append(item);
		showPortlet(portlet);
		return item;
	}

	function isValid(message) {
		return Boolean(message.exists() && message.text() && message.text() !== '-');
	}

	function formatMessageKey(key) {
		return key.toLowerCase().replaceAll(' ', '_');
	}

	mw.hook('gadget.skin-setup').fire(skinConfig);
})();

// {{JavaScript category}}