/**
 * ImportJS
 *
 * A lightweight Fandom ImportJS implementation supporting configurable wiki sources,
 * parallel script loading and optional local caching.
 *
 * @author 0.Phixley ([[User:0.Phixley]])
 * @requires MediaWiki
 * @requires jQuery
 */

((window, mw, $) => {
	'use strict';

	const config = window.ImportJSConfig || {},
		/**
		 * Normalize a wiki identifier into its URL information.
		 *
		 * @param {string} wiki
		 * @return {Object}
		 */
		getWiki = wiki => {
			if (!wiki) return {
				origin: mw.config.get('wgServer'),
				path: mw.config.get('wgScriptPath') || ''
			};

			const match = wiki.match(/^([a-z0-9-]+)(?:\.([a-z]{2,3}(?:-[a-z0-9]+)*))?$/i);
			if (!match)
				throw new Error(`Invalid wiki identifier: ${wiki}`);

			return {
				origin: `https://${match[1]}.fandom.com`,
				path: match[2] ? `/${match[2]}` : ''
			};
		},

		/**
		 * Construct an API endpoint for a wiki.
		 *
		 * @param {Object} wiki
		 * @return {string}
		 */
		getApiUrl = wiki => new URL(
			`${wiki.path}/${mw.util.wikiScript('api').split('/').pop()}`,
			wiki.origin
		).href,

		/**
		 * Get an API instance for the target wiki.
		 *
		 * @param {Object} wiki
		 * @return {Promise}
		 */
		getApi = wiki => {
			const url = getApiUrl(wiki),
				currentUrl = new URL(
					mw.util.wikiScript('api'),
					mw.config.get('wgServer')
				).href;

			if (url === currentUrl)
				return Promise.resolve(new mw.Api());

			return mw.loader.using('mediawiki.ForeignApi').then(() =>
				new mw.ForeignApi(url, { anonymous: true })
			);
		},

		/**
		 * Fetch the import page content.
		 *
		 * @param {Object} wiki
		 * @param {string} page
		 * @return {Promise<string>}
		 */
		fetchPage = (wiki, page) => {
			const cacheEnabled = config.cache === true,
				cacheKey = `ImportJS:${wiki.origin}${wiki.path}:${page}`,
				cacheDuration = 10 * 60 * 1000;

			// Read from cache.
			if (cacheEnabled) {
				try {
					const cached = localStorage.getItem(cacheKey);
					if (cached) {
						const data = JSON.parse(cached);

						if (
							typeof data.content === 'string' &&
							Date.now() - data.timestamp < cacheDuration
						) return Promise.resolve(data.content);

						localStorage.removeItem(cacheKey);
					}
				} catch (e) { }
			}

			// Request import page.
			return getApi(wiki).then(api => api.get({
				action: 'query',
				prop: 'revisions',
				titles: page,
				rvprop: 'content',
				rvslots: 'main',
				format: 'json',
				formatversion: 2
			})).then(data => {
				const pages = data.query && data.query.pages,
					revision = pages && pages[0] &&
						pages[0].revisions &&
						pages[0].revisions[0],
					slot = revision && revision.slots &&
						revision.slots.main,
					content = slot && (
						typeof slot.content === 'string'
							? slot.content
							: slot['*']
					);

				if (typeof content !== 'string')
					throw new Error(`Import page does not exist or cannot be read: ${page}`);

				// Write cache.
				if (cacheEnabled) {
					try {
						localStorage.setItem(cacheKey, JSON.stringify({
							content: content,
							timestamp: Date.now()
						}));
					} catch (e) { }
				}

				return content;
			});
		},

		/**
		 * Clear all ImportJS caches.
		 */
		clearCache = () => {
			try {
				for (let i = localStorage.length - 1; i >= 0; i--) {
					const key = localStorage.key(i);
					if (key && key.startsWith('ImportJS:'))
						localStorage.removeItem(key);
				}
			} catch (e) { }
		},

		/**
		 * Parse the import page.
		 *
		 * @param {string} content
		 * @param {Object} defaultWiki
		 * @return {Array}
		 */
		parse = (content, defaultWiki) => {
			const articles = [],
				seen = new Set();

			content.split(/\r?\n/).forEach(line => {
				line = line.trim();
				if (!line || /^(\/\/|#)/.test(line)) return;

				let wiki = defaultWiki,
					title = line;
				if (/^dev:/i.test(line)) {
					wiki = getWiki('dev');
					title = line.slice(4);
				}

				// Only the MediaWiki namespace is allowed.
				if (/^MediaWiki:/i.test(title))
					title = title.slice(10);
				else if (title.includes(':'))
					return;

				if (!title) return;
				title = `MediaWiki:${title}`;

				const key = `${wiki.origin}${wiki.path}:${title}`;
				if (!seen.has(key)) {
					seen.add(key);
					articles.push({ wiki: wiki, title: title });
				}
			});

			return articles;
		},

		/**
		 * Construct a raw JS page URL.
		 *
		 * @param {Object} wiki
		 * @param {string} title
		 * @return {string}
		 */
		getScriptUrl = (wiki, title) => {
			const scriptName = mw.util.wikiScript().split('/').pop(),
				url = new URL(`${wiki.path}/${scriptName}`, wiki.origin);

			url.search = new URLSearchParams({
				title,
				action: 'raw',
				ctype: 'text/javascript'
			});

			return url.href;
		},

		/**
		 * Load a JavaScript file.
		 *
		 * @param {string} url
		 * @return {Promise}
		 */
		loadScript = url => new Promise((resolve, reject) => {
			const $script = $('<script>');

			$script.on('load', () => {
				$script.remove();
				resolve();
			}).on('error', () => {
				$script.remove();
				reject(new Error(`Failed to load: ${url}`));
			}).prop('src', url)
				.appendTo('head');
		}),

		/**
		 * Load imported articles in parallel.
		 *
		 * @param {Array} articles
		 * @return {Promise}
		 */
		loadArticles = articles => Promise.all(
			articles.map(article =>
				loadScript(getScriptUrl(article.wiki, article.title)).catch(e => {
					console.error('[ImportJS]', e);
				})
			)
		),

		/**
		 * Initialize ImportJS.
		 *
		 * @param {Object} options
		 * @return {Promise}
		 */
		ImportJS = options => {
			options = options || {};
			const username = mw.config.get('wgUserName');

			if (!username && !options.page && !config.page)
				return Promise.resolve();

			let wiki;
			try {
				wiki = getWiki(options.wiki || config.wiki);
			} catch (e) {
				return Promise.reject(e);
			}

			const page = options.page || config.page ||
				`User:${username}/ImportJS`;
			return fetchPage(wiki, page).then(content =>
				loadArticles(parse(content, wiki))
			);
		};

	// Clear cache when the native Purge button is clicked.
	$(document).on('click', '#ca-purge', clearCache);

	// Initialization.
	window.ImportJS = ImportJS;
	ImportJS().catch(e => {
		console.error('[ImportJS]', e);
		mw.notify(e.message, { type: 'error' });
	});
})(window, mediaWiki, jQuery);