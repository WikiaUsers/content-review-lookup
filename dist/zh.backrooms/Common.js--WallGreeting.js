(($, mw) => {
	'use strict';
	const user = mw.config.get('wgTitle'),
		username = mw.config.get('wgUserName'),
		groups = mw.config.get('wgUserGroups');
	if (mw.config.get('wgNamespaceNumber') !== 1200 || window.__devWallGreeting) return;
	window.__devWallGreeting = true;
	const Greeting = {
		init() {
			mw.hook('wikipage.content').add(() => {
				const target = $('#MessageWall');
				if (target.length) this.load(target);
			});
		},
		load(target) {
			if ($('#MessageWallGreeting').length) return;
			this.render(target);
			new mw.Api().get({
				action: 'parse',
				page,
				prop: 'text',
				disabletoc: true,
				formatversion: 2
			}).done(data => {
				const content = $('#MessageWallGreetingContent').html(data.parse.text);
				mw.hook('wikipage.content').fire(content);
			});
		},
		render(target) {
			if ($('#MessageWallGreeting').length) return;
			const wrapper = $('<section>', {
				id: 'MessageWallGreeting',
				class: 'MessageWallGreeting'
			}).append($('<div>', {
				id: 'MessageWallGreetingContent',
				class: 'MessageWallGreetingContent'
			}));
			target.before(wrapper);
			if (this.canEdit()) this.renderButton(wrapper);
		},
		canEdit() {
			return username === user || groups.some(group =>
				['bureaucrat', 'sysop', 'staff'].includes(group)
			);
		},
		renderButton(wrapper) {
			const button = $('<a>', {
				class: 'wds-button MessageWallEditButton',
				href: mw.util.getUrl(page, { action: 'edit' })
			}).append($('<span>', {
				class: 'edit-button-text',
				text: this.i18n.msg('edit').plain()
			}));
			mw.hook('dev.wds').add(() => {
				button.prepend(window.dev.wds.icon('pencil-small'));
			});
			$('<div>', { class: 'MessageWallButtons' }).css({
				marginBottom: '1em',
				textAlign: $('body').hasClass('sitedir-rtl') ? 'left' : 'right'
			}).append(button).prependTo(wrapper);
		}
	};
	let page;
	const initI18n = i18n => {
		i18n.loadMessages('WallGreeting').done(instance => {
			Greeting.i18n = instance;
			page = `${mw.config.get('wgFormattedNamespaces')[2]}:${user}/${instance.inContentLang().msg('subpage-name').plain()}`;
			Greeting.init();
		});
	}
	mw.hook('dev.i18n').add(initI18n);
	if (window.dev && window.dev.i18n)
		initI18n(window.dev.i18n);
	else
		importArticles({
			type: 'script',
			articles: 'u:dev:MediaWiki:I18n-js/code.js'
		});
})(jQuery, mediaWiki);