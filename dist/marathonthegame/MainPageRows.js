/* Main page "Recommended" (Fandom's Just for You) and "Trending" (most viewed) rows.
   Captions use the letters in File:Marathon Glyphs.png; GLYPHS holds each letter's [x, width]. */
(function () {
	'use strict';

	var SHEET_WIDTH = 631.5;
	var LETTER_HEIGHT = 13.75;
	var CAPTION_WIDTH = 110;
	var GLYPHS = {
		A: [0, 13.12], B: [15.25, 12.18], C: [29.5, 12.8], D: [44.5, 12.45], E: [59, 11.13], F: [72.25, 10.88],
		G: [85.25, 13.29], H: [100.75, 12.61], I: [115.5, 8.32], J: [126, 11.3], K: [139.5, 12.12], L: [153.75, 10.85],
		M: [166.75, 16.16], N: [185, 12.92], O: [200, 13.31], P: [215.5, 11.82], Q: [229.5, 13.31], R: [245, 12.25],
		S: [259.25, 11.7], T: [273, 11.06], U: [286.25, 12.56], V: [301, 12.32], W: [315.5, 17.28], X: [335, 12.52],
		Y: [349.75, 12.11], Z: [364, 11.75],
		0: [377.75, 12.15], 1: [392, 8.55], 2: [402.75, 11.14], 3: [416, 11.14], 4: [429.25, 11.14],
		5: [442.5, 11.07], 6: [455.75, 11.44], 7: [469.25, 10.54], 8: [482, 11.56], 9: [495.75, 11.28],
		' ': [509.25, 4.73], '-': [516, 5.75], '/': [524, 6.52], '&': [532.75, 12.78], "'": [547.75, 3.08],
		'.': [553, 4.59], ',': [559.75, 4.59], '(': [566.5, 5.78], ')': [574.5, 5.75], ':': [582.5, 4.52],
		'!': [589.25, 4.54], '?': [596, 9.95], '+': [608, 9.44], '#': [619.5, 9.98]
	};

	function key(title) {
		return title.replace(/_/g, ' ').trim().toLowerCase();
	}

	function getJSON(url) {
		return fetch(url).then(function (r) { return r.json(); }).catch(function () { return null; });
	}

	function justForYou() {
		return getJSON(mw.util.wikiScript('wikia') + '?' + $.param({
			controller: 'GlobalExploreNavApiController',
			method: 'getOthersLikeYou',
			articleId: mw.config.get('wgArticleId'),
			limit: 30
		})).then(function (items) {
			return (Array.isArray(items) ? items : []).filter(function (item) {
				return item.url && item.url.indexOf(location.host) !== -1;
			}).map(function (item) {
				return { title: item.article_title, url: item.url, thumbnail: item.thumbnail_url };
			});
		});
	}

	function trending() {
		return getJSON(mw.config.get('wgScriptPath') + '/api/v1/Articles/Top?limit=50&expand=1').then(function (data) {
			return ((data && data.items) || []).filter(function (page) { return page.ns === 0; });
		});
	}

	// pages that already have a tile on the main page
	function alreadyShown() {
		var shown = {};
		document.querySelectorAll('.explorer-tile a, .wikia-gallery a').forEach(function (link) {
			var title = decodeURIComponent((link.getAttribute('href') || '').split('/wiki/')[1] || '');
			shown[key(title)] = shown[key(title.replace(/^[^:]+:/, ''))] = true;
		});
		shown[key(mw.config.get('wgPageName'))] = true;
		return shown;
	}

	function pick(pages, limit, skip) {
		var picked = [];
		pages.forEach(function (page) {
			var name = page.title.split('/').pop();
			if (picked.length >= limit || !page.thumbnail || skip[key(page.title)] || skip[key(name)]) return;
			skip[key(page.title)] = skip[key(name)] = true;
			picked.push({ page: page, name: name });
		});
		return picked;
	}

	// caption in the Marathon font, scaled down when the longest word is wider than the tile
	function marathonText(text, sheet) {
		var words = text.toUpperCase().split(' ');
		var widest = Math.max.apply(null, words.map(function (word) {
			return word.split('').reduce(function (w, c) { return w + (GLYPHS[c] ? GLYPHS[c][1] : 8); }, 0);
		}));
		var scale = Math.min(1, CAPTION_WIDTH / widest);
		var line = $('<span class="row-caption-text">').attr('aria-label', text).css('column-gap', GLYPHS[' '][1] * scale);
		words.forEach(function (word) {
			var wordBox = $('<span class="row-caption-word">').appendTo(line);
			word.split('').forEach(function (c) {
				var g = GLYPHS[c];
				wordBox.append(!g ? $('<span>').text(c) : $('<span class="row-letter">').css({
					width: g[1] * scale,
					height: LETTER_HEIGHT * scale,
					backgroundImage: 'url("' + sheet + '")',
					backgroundPosition: (-g[0] * scale) + 'px 0',
					backgroundSize: (SHEET_WIDTH * scale) + 'px ' + (LETTER_HEIGHT * scale) + 'px'
				}));
			});
		});
		return line;
	}

	function render(row, picks, sheet) {
		$(row).empty().append(picks.map(function (item) {
			return $('<div class="explorer-tile row-tile">').append(
				$('<a>').attr({ href: item.page.url, title: item.page.title })
					.append($('<img>').attr({ src: item.page.thumbnail, alt: '', loading: 'lazy' })),
				$('<div class="row-caption">').append(marathonText(item.name, sheet))
			);
		}));
	}

	mw.loader.using('mediawiki.util').then(function () {
		mw.hook('wikipage.content').add(function ($content) {
			var recommendedRow = $content.find('.recommended-row')[0];
			var trendingRow = $content.find('.trending-row')[0];
			if (!recommendedRow || !trendingRow) return;
			var sheet = mw.util.getUrl('Special:FilePath/Marathon Glyphs.png');
			Promise.all([justForYou(), trending()]).then(function (lists) {
				var skip = alreadyShown();
				var recommended = pick(lists[0], 4, skip);
				var popular = pick(lists[1], 4, skip);
				recommended = recommended.concat(pick(lists[1], 4 - recommended.length, skip));
				render(recommendedRow, recommended, sheet);
				render(trendingRow, popular, sheet);
			});
		});
	});
}());