mw.hook('wikipage.content').add(() => {
	const $target = $('#mw-clearyourcache');
	if (!($('.rootpage-MediaWiki_Common_css').length
		|| ['MediaWiki:Fonts.css', 'MediaWiki:StaffFlairs.css'].includes(mw.config.get('wgPageName')))
		|| $target.data('wikitext-imported')) return;
	new mw.Api().get({
		action: 'parse',
		text: '{{:MediaWiki:Custom-Clearyourcache}}',
		prop: 'text',
		formatversion: 2
	}).then(data => {
		const $wrapper = $('<div>', { id: 'imported-wikitext' });
		$(data.parse.text).filter('.mw-parser-output').first()[0].childNodes.forEach(node => { $wrapper.append(node); });
		$target.after($wrapper).data('wikitext-imported', true);
		mw.loader.using('jquery.makeCollapsible').then(() => {
			$wrapper.find('.mw-collapsible').makeCollapsible();
			mw.hook('wikipage.content').fire($wrapper);
		});
	});
});