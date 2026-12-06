/**
 * WallGreeting
 *
 * @author Ultimate Dark Carnage ([[User:Ultimate_Dark_Carnage]])
 * @author HumansCanWinElves ([[User:HumansCanWinElves]])
 * @author 0.Phixley ([[User:0.Phixley]])
 * @version 1.5
 *
 * @note Originally developed by Ultimate Dark Carnage.
 * 		 Some improvements and fixes by HumansCanWinElves.
 * 		 Rewritten and optimized by 0.Phixley.
 */

(($, mw) => {
	'use strict';

	// MediaWiki configuration variables
	const conf = mw.config.get([
		'wgTitle',
		'wgFormattedNamespaces',
		'wgNamespaceNumber',
		'wgUserGroups',
		'wgUserName'
	]);
	const user = conf.wgTitle;

	// If this is not a message wall page, do not run
	window.UCP = window.UCP || {};
	if (conf.wgNamespaceNumber !== 1200 || window.UCP.WallGreeting) return;

	// Loading dependencies if they do not exist
	window.dev = window.dev || {};

	if (!window.dev.wds) {
		importArticles({
			type: 'script',
			articles: 'u:dev:MediaWiki:WDSIcons/code.js'
		});
	}

	const Greeting = window.UCP.WallGreeting = {
		init() {
			const load = () => {
				const target = $('#MessageWall');
				if (!target.length) return false;

				observer.disconnect();

				if (target.find('.MessageWallSingleThread').length
					&& !target.find('.MessageWallForum').length) {
					target.off('click.wallGreeting', '.SingleThreadToolbar>button')
						.one('click.wallGreeting', '.SingleThreadToolbar>button', () => {
							this.load(target);
						});
					return true;
				}

				this.load(target);
				return true;
			};

			const observer = new MutationObserver(mutations => {
				if (mutations.some(mutation => Array.from(mutation.addedNodes).some(node =>
					node.nodeType === 1 &&
					(node.id === 'MessageWall' || node.querySelector('#MessageWall'))
				))) load();
			});

			if (!load()) {
				observer.observe(document.body, {
					childList: true,
					subtree: true
				});
			}
		},

		load(target) {
			if ($('#MessageWallGreeting').length) return;

			const content = this.render(target);
			const wrapper = content.parent();

			this.fetchGreeting().done(result => {
				if (result.data.parse && result.data.parse.text)
					content.html(result.data.parse.text);
				this.renderButton(wrapper, result.isLegacy);

				mw.hook('wikipage.content').fire(content);
			}).fail(() => {
				this.renderButton(wrapper, false);
			});
		},

		render(target) {
			const wrapper = $('<section>', {
				id: 'MessageWallGreeting',
				class: 'MessageWallGreeting'
			});
			const content = $('<div>', {
				id: 'MessageWallGreetingContent',
				class: 'MessageWallGreetingContent'
			});

			wrapper.append(content);
			target.before(wrapper);

			return content;
		},

		canEdit() {
			return conf.wgUserName === user || conf.wgUserGroups.some(group =>
				['sysop', 'staff', 'soap', 'wiki-specialist'].includes(group)
			);
		},

		renderButton(wrapper, isLegacy) {
			if (!this.canEdit()) return;

			const params = { action: 'edit' };

			if (isLegacy)
				params.preload = legacyPage;

			const button = $('<a>', {
				class: 'wds-button MessageWallEditButton',
				href: mw.util.getUrl(page, params)
			}).append($('<span>', {
				class: 'edit-button-text',
				text: this.i18n.msg('edit').plain()
			}));

			mw.hook('dev.wds').add(() => {
				button.prepend(window.dev.wds.icon('pencil-small'));
			});

			$('<div>', {
				class: 'MessageWallButtons'
			}).css({
				marginBottom: '1em',
				textAlign: $('body').hasClass('sitedir-rtl') ? 'left' : 'right'
			}).append(button)
				.prependTo(wrapper);
		},

		fetchGreeting() {
			const api = new mw.Api();
			const getPage = title => api.get({
				action: 'parse',
				page: title,
				prop: 'text',
				disabletoc: true,
				formatversion: 2
			});

			// Fetching the legacy Message Wall page if the new page is unavailable
			const getLegacy = () => getPage(legacyPage).then(data => ({
				data,
				isLegacy: !data.error && !!data.parse
			}));

			return getPage(page).then(data => {
				if (data.error || !data.parse || !data.parse.text)
					return getLegacy();

				return { data, isLegacy: false };
			}, getLegacy);
		}
	};

	let page, legacyPage;

	// Loading I18n-js if it does not exist
	let initialized = false;

	const initI18n = i18n => {
		if (initialized) return;

		i18n.loadMessages('WallGreeting').done(instance => {
			if (initialized) return;
			initialized = true;

			Greeting.i18n = instance;

			const subpage = instance.inContentLang().msg('subpage-name').plain();
			page = `${conf.wgFormattedNamespaces[2]}:${user}/${subpage}`;
			legacyPage = `${conf.wgFormattedNamespaces[1202]}:${user}`;

			mw.loader.using('mediawiki.api').then(() => Greeting.init());
		});
	};

	mw.hook('dev.i18n').add(initI18n);

	if (window.dev.i18n) {
		initI18n(window.dev.i18n);
	} else {
		importArticles({
			type: 'script',
			articles: 'u:dev:MediaWiki:I18n-js/code.js'
		});
	}
})(jQuery, mediaWiki);