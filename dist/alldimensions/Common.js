/* Any JavaScript here will be loaded for all users on every page load. */

// Process div.t-css elements
mw.hook('wikipage.content').add(function ($content) {
	$content.find('div.t-css').each(function () {
		const style = mw.util.addCSS(this.dataset.css);
		$(style).addClass('t-css');
		Object.assign(style.dataset, this.dataset);
		delete style.dataset.css;

		const wait = this.dataset.wait;
		const portal = this.dataset.portal;

		if (wait && wait !== 'none') {
			style.disabled = true;
			setTimeout(() => { style.disabled = false; }, Number(wait) || 0);
		}
		if (portal && portal !== 'none') {
			style.disabled = true;
			const $portal = $('.t-css-portal-' + CSS.escape(portal));
			$portal.off('click.t-css').on('click.t-css', () => {
				style.disabled = !style.disabled;
			});
		}
	});
});

// Live preview on .css pages
if (mw.config.get('wgPageName', '').includes('.css')) {
	const title = mw.config.get('wgPageName');
	const url = mw.util.wikiScript() + '?title=' + encodeURIComponent(title) + '&action=raw';
	fetch(url)
		.then(r => r.ok ? r.text() : Promise.reject(r.status))
		.then(css => $(mw.util.addCSS(css)).addClass('t-css'))
		.catch(err => console.error('t-css live preview failed', err));
}