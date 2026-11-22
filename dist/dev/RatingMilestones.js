/*
 * Name: RatingMilestones
 * Author: [[User:Eroll5]] and [[User:!Davin012613]]
 * Description: Add-on for RatingSystem. Adds a hover card with the page's milestone to the rating widget in the page header, and a leaderboard of the top-rated pages. Replaces PageRanks and RatingLeaderboard.
 */

/*

	Optional configuration (the values shown are the defaults):

		window.RatingMilestonesConfig = {
			disable: false,
			leaderboardTitle: 'RatingLeaderboard',
			maxEntries: 50,
			minScore: null
		};

		window.RatingMilestonesTiers = [
			{ name: 'Bronze', score: 3, color: '#a66b42' },
			{ name: 'Silver', score: 6, color: '#929da8' },
			{ name: 'Gold', score: 9, color: '#c49a32', textColor: '#000', fontFamily: 'Georgia, serif' },	// textColor (default #fff) and
																						// fontFamily (default: the wiki's font) are optional
			{ name: 'Poor', score: -3, color: '#c33' }						// a negative score is reached at or below it
		];

*/

mw.loader.using(['mediawiki.api', 'mediawiki.util', 'mediawiki.Title']).then(function () {
	'use strict';

	if (window.RatingMilestonesLoaded) {
		return;
	}
	window.RatingMilestonesLoaded = true;

	const ratingConfig = $.extend({
		ledgerTitle: 'Project:Ratings',
		shard: false,
		namespaces: [0],
		minWidth: 768,
		disable: false
	}, window.RatingSystemConfig);

	const config = $.extend({
		disable: false,
		leaderboardTitle: 'RatingLeaderboard',
		maxEntries: 50,
		minScore: null
	}, window.RatingMilestonesConfig);

	let disabledVote = 0;

	if (ratingConfig.disable === 'likes') {
		disabledVote = 1;
	} else if (ratingConfig.disable === 'dislikes') {
		disabledVote = -1;
	}

	let cardsEnabled = true;
	let leaderboardEnabled = true;

	if (config.disable === 'cards') {
		cardsEnabled = false;
	} else if (config.disable === 'leaderboard') {
		leaderboardEnabled = false;
	} else if (config.disable) {
		console.warn('[RatingMilestones] Unknown value for "disable":', config.disable, '(expected "cards" or "leaderboard")');
	}

	const maxEntries = Math.max(1, Math.floor(Number(config.maxEntries)) || 50);
	const minScore = config.minScore === null || config.minScore === '' || isNaN(Number(config.minScore))
		? null
		: Number(config.minScore);

	const POPOVER_ID = 'rm-popover';
	const BATCH_SIZE = 50;
	const VOTE_BUTTONS = '.ejt-up-btn, .ejt-down-btn';

	const DEFAULT_TIERS = [
		{ name: 'Bronze', score: 3, color: '#a66b42' },
		{ name: 'Silver', score: 6, color: '#929da8' },
		{ name: 'Gold', score: 9, color: '#c49a32' },
		{ name: 'Platinum', score: 12, color: '#428b9b' },
		{ name: 'Diamond', score: 18, color: '#537fc7' },
		{ name: 'Legendary', score: 30, color: '#8556b8' }
	];

	const pageName = mw.config.get('wgPageName');
	const api = new mw.Api();

	let i18n = null;

	function t(key) {
		const args = Array.prototype.slice.call(arguments, 1);
		return i18n.msg.apply(i18n, [key].concat(args)).plain();
	}

	function loadMessages() {
		return new Promise(function (resolve) {
			mw.hook('dev.i18n').add(function (lib) {
				// Increase cacheVersion whenever a message is added to i18n
				lib.loadMessages('RatingMilestones', { cacheVersion: 2 }).done(function (loaded) {
					i18n = loaded;
					resolve();
				});
			});

			if (typeof importArticle === 'function') {
				importArticle({ type: 'script', article: 'u:dev:MediaWiki:I18n-js/code.js' });
			}
		});
	}

	function validColor(value, fallback) {
		if (typeof value === 'string' && window.CSS && CSS.supports && CSS.supports('color', value)) {
			return value;
		}

		return fallback;
	}

	function normalizeTiers(list) {
		const result = [];

		if (Array.isArray(list)) {
			list.forEach(function (tier) {
				if (
					!tier ||
					typeof tier.name !== 'string' || !tier.name.trim() ||
					typeof tier.score !== 'number' || !isFinite(tier.score)
				) {
					console.warn('[RatingMilestones] Ignoring an invalid tier:', tier);
					return;
				}

				result.push({
					name: tier.name.trim(),
					score: tier.score,
					color: validColor(tier.color, '#777'),
					textColor: validColor(tier.textColor, '#fff'),
					fontFamily: typeof tier.fontFamily === 'string' && tier.fontFamily.trim()
						? tier.fontFamily.trim()
						: 'inherit'
				});
			});
		}

		return result.sort(function (a, b) {
			return a.score - b.score;
		});
	}

	let tiers = normalizeTiers(window.RatingMilestonesTiers || DEFAULT_TIERS);

	if (!tiers.length) {
		console.warn('[RatingMilestones] RatingMilestonesTiers has no valid tier, using the default ones');
		tiers = normalizeTiers(DEFAULT_TIERS);
	}

	function getMilestone(score) {
		let current = null;
		let next = null;
		let base = 0;

		if (score < 0) {
			const negativeTiers = tiers.filter(function (tier) {
				return tier.score < 0;
			});

			negativeTiers.forEach(function (tier) {
				if (score <= tier.score) {
					if (!current) {
						current = tier;
					}
				} else {
					next = tier;
				}
			});

			if (current) {
				next = null;

				negativeTiers.forEach(function (tier) {
					if (tier.score < current.score) {
						next = tier;
					}
				});

				base = current.score;
			} else {
				base = 0;

				if (!next) {
					next = tiers.find(function (tier) {
						return tier.score >= 0;
					}) || null;
				}
			}
		} else {
			tiers.forEach(function (tier) {
				if (tier.score >= 0 && score >= tier.score) {
					current = tier;
				} else if (tier.score >= 0 && !next) {
					next = tier;
				}
			});

			base = current ? current.score : 0;
		}

		let progress = 100;

		if (next) {
			const range = next.score - base;

			progress = range !== 0
				? Math.max(0, Math.min(100, ((score - base) / range) * 100))
				: 0;
		}

		return { current: current, next: next, progress: progress };
	}

	function normalizePage(name) {
		return String(name).trim().replace(/ /g, '_');
	}

	function normalizeUser(name) {
		return String(name).replace(/%2C/gi, ',').trim().replace(/_/g, ' ');
	}

	function parseVote(text) {
		const value = parseInt(text, 10);
		return value === 1 || value === -1 ? value : 0;
	}

	function parseLedger(text, votes) {
		text.split(/\r?\n/).forEach(function (line) {
			const parts = line.split('|');

			if (parts.length !== 3) {
				return;
			}

			const page = normalizePage(parts[0]);
			const second = parts[1].trim();

			if (!page) {
				return;
			}

			function add(user, vote) {
				if (!user || !vote) {
					return;
				}

				if (!votes[page]) {
					votes[page] = Object.create(null);
				}

				votes[page][user] = vote;
			}

			if (second.indexOf(':') !== -1) {
				second.split(',').forEach(function (token) {
					const separator = token.lastIndexOf(':');

					if (separator === -1) {
						return;
					}

					add(normalizeUser(token.slice(0, separator)), parseVote(token.slice(separator + 1)));
				});
			} else {
				add(normalizeUser(second), parseVote(parts[2]));
			}
		});
	}

	function parseAll(texts) {
		const votes = Object.create(null);

		texts.forEach(function (text) {
			parseLedger(text, votes);
		});

		return votes;
	}

	function scoreOf(pageVotes, ignoredVote) {
		let score = 0;

		Object.keys(pageVotes || {}).forEach(function (user) {
			if (pageVotes[user] !== ignoredVote) {
				score += pageVotes[user];
			}
		});

		return score;
	}

	function formatScore(score) {
		return score > 0 ? '+' + score : String(score);
	}

	function ledgerTitleFor(page) {
		if (!ratingConfig.shard) {
			return ratingConfig.ledgerTitle;
		}

		const first = page.charAt(0).toUpperCase();
		let bucket = 'Other';

		if (/[A-Z]/.test(first)) {
			bucket = first;
		} else if (/[0-9]/.test(first)) {
			bucket = '0-9';
		}

		return ratingConfig.ledgerTitle + '/' + bucket;
	}

	function getLedgerTitles() {
		if (!ratingConfig.shard) {
			return [ratingConfig.ledgerTitle];
		}

		const buckets = [];

		for (let code = 65; code <= 90; code++) {
			buckets.push(String.fromCharCode(code));
		}

		buckets.push('0-9', 'Other');

		return buckets.map(function (bucket) {
			return ratingConfig.ledgerTitle + '/' + bucket;
		});
	}

	function request(promise) {
		return new Promise(function (resolve, reject) {
			promise.then(resolve, function (code, result) {
				reject({ code: code, result: result });
			});
		});
	}

	function fetchLedgerTexts(titles) {
		return request(api.get({
			action: 'query',
			prop: 'revisions',
			titles: titles.join('|'),
			rvprop: 'content',
			rvslots: 'main',
			formatversion: 2,
			cb: Date.now()
		})).then(function (data) {
			const pages = data.query && data.query.pages;

			if (!pages) {
				return Promise.reject({ code: 'invalid-response' });
			}

			const texts = [];

			for (let i = 0; i < pages.length; i++) {
				if (pages[i].missing) {
					continue;
				}

				const revision = pages[i].revisions && pages[i].revisions[0];
				const slot = revision && revision.slots && revision.slots.main;

				if (!slot || typeof slot.content !== 'string') {
					return Promise.reject({ code: 'invalid-response' });
				}

				texts.push(slot.content);
			}

			return texts;
		});
	}

	function el(tag, className, text) {
		const node = document.createElement(tag);

		if (className) {
			node.className = className;
		}

		if (text !== undefined) {
			node.textContent = text;
		}

		return node;
	}

	function clear(node) {
		while (node.firstChild) {
			node.removeChild(node.firstChild);
		}
	}

	function closestFrom(node, selector) {
		return node && node.closest ? node.closest(selector) : null;
	}

	function createBadge(tier) {
		const badge = el('span', 'rm-badge', tier ? tier.name : t('unranked'));

		if (tier) {
			badge.style.setProperty('--rm-tier-color', tier.color);
			badge.style.setProperty('--rm-tier-text', tier.textColor);
			badge.style.fontFamily = tier.fontFamily;
		}

		return badge;
	}

	const state = {
		status: 'loading',
		score: 0
	};

	let loadId = 0;

	function loadRatings() {
		const id = ++loadId;

		fetchLedgerTexts([ledgerTitleFor(pageName)]).then(function (texts) {
			if (id !== loadId) {
				return;
			}

			state.score = scoreOf(parseAll(texts)[normalizePage(pageName)], disabledVote);
			state.status = 'ready';
		}, function (error) {
			if (id !== loadId) {
				return;
			}

			console.warn('[RatingMilestones] Could not load the rating:', error);
			state.status = 'error';
		}).then(renderPopover);
	}

	let popover = null;
	let hideTimer = null;
	let activeTrigger = null;

	function getPopover() {
		if (!popover) {
			popover = el('div', 'rm-popover');
			popover.id = POPOVER_ID;
			popover.hidden = true;
			popover.setAttribute('role', 'tooltip');
			popover.setAttribute('aria-live', 'polite');
			popover.addEventListener('mouseenter', cancelHide);
			popover.addEventListener('mouseleave', scheduleHide);

			document.body.appendChild(popover);
		}

		return popover;
	}

	function cancelHide() {
		if (hideTimer) {
			clearTimeout(hideTimer);
			hideTimer = null;
		}
	}

	function hidePopover() {
		cancelHide();

		if (popover) {
			popover.hidden = true;
		}

		if (activeTrigger) {
			activeTrigger.removeAttribute('aria-describedby');
			activeTrigger = null;
		}
	}

	function scheduleHide() {
		cancelHide();
		hideTimer = setTimeout(hidePopover, 250);
	}

	function positionPopover() {
		const anchor = activeTrigger && (closestFrom(activeTrigger, '.ejt-rating-wrapper') || activeTrigger);

		if (!anchor || !anchor.isConnected) {
			hidePopover();
			return;
		}

		const rect = anchor.getBoundingClientRect();
		const margin = 10;
		let left = rect.left;
		let top = rect.bottom + 6;

		if (left + popover.offsetWidth > window.innerWidth - margin) {
			left = window.innerWidth - popover.offsetWidth - margin;
		}

		if (top + popover.offsetHeight > window.innerHeight - margin) {
			top = rect.top - popover.offsetHeight - 6;
		}

		popover.style.left = Math.max(left, margin) + 'px';
		popover.style.top = Math.max(top, margin) + 'px';
	}

	function renderPopover() {
		if (!popover || popover.hidden) {
			return;
		}

		clear(popover);

		if (state.status !== 'ready') {
			popover.appendChild(el(
				'div',
				'rm-popover-message',
				state.status === 'error' ? t('error-load') : t('loading')
			));
			positionPopover();
			return;
		}

		const data = getMilestone(state.score);

		const top = el('div', 'rm-popover-top');
		top.appendChild(createBadge(data.current));
		top.appendChild(el('span', 'rm-popover-score', t('net-score', formatScore(state.score))));
		popover.appendChild(top);

		if (!data.next && !data.current) {
			positionPopover();
			return;
		}

		let note;

		if (data.next) {
			note = t('next-milestone', data.next.name, formatScore(data.next.score), String(Math.abs(data.next.score - state.score)));
		} else {
			note = t(data.current.score < 0 ? 'lowest-milestone' : 'all-milestones');
		}

		popover.appendChild(el('div', 'rm-popover-next', note));

		const barTier = data.next || data.current;
		const track = el('div', 'rm-progress');
		const fill = el('div', 'rm-progress-fill');

		if (barTier) {
			track.style.setProperty('--rm-tier-color', barTier.color);
		}

		fill.style.width = data.progress + '%';
		track.appendChild(fill);
		popover.appendChild(track);

		positionPopover();
	}

	function showPopover(trigger) {
		cancelHide();

		const box = getPopover();

		if (trigger === activeTrigger && !box.hidden) {
			return;
		}

		if (activeTrigger) {
			activeTrigger.removeAttribute('aria-describedby');
		}

		activeTrigger = trigger;
		trigger.setAttribute('aria-describedby', POPOVER_ID);
		box.hidden = false;
		renderPopover();
	}

	function decorate() {
		document.querySelectorAll('.ejt-rating-tab .ejt-rating-label, .ejt-rating-tab .ejt-score-val').forEach(function (node) {
			if (node.classList.contains('rm-trigger')) {
				return;
			}

			node.classList.add('rm-trigger');

			if (node.classList.contains('ejt-score-val')) {
				node.tabIndex = 0;
			}
		});
	}

	function watchHeader() {
		let queued = false;

		function queueDecorate() {
			if (queued) {
				return;
			}

			queued = true;
			requestAnimationFrame(function () {
				queued = false;
				decorate();
			});
		}

		new MutationObserver(function (mutations) {
			for (let i = 0; i < mutations.length; i++) {
				if (mutations[i].addedNodes.length) {
					queueDecorate();
					return;
				}
			}
		}).observe(document.body, { childList: true, subtree: true });
	}

	function bindEvents() {
		document.addEventListener('mouseover', function (event) {
			const trigger = closestFrom(event.target, '.rm-trigger');

			if (trigger) {
				showPopover(trigger);
			} else if (closestFrom(event.target, VOTE_BUTTONS)) {
				hidePopover();
			}
		});

		document.addEventListener('mouseout', function (event) {
			const trigger = closestFrom(event.target, '.rm-trigger');

			if (trigger && closestFrom(event.relatedTarget, '.rm-trigger') !== trigger) {
				scheduleHide();
			}
		});

		document.addEventListener('focusin', function (event) {
			const trigger = closestFrom(event.target, '.rm-trigger');

			if (trigger) {
				showPopover(trigger);
			} else if (closestFrom(event.target, VOTE_BUTTONS)) {
				hidePopover();
			}
		});

		document.addEventListener('focusout', function (event) {
			if (closestFrom(event.target, '.rm-trigger')) {
				scheduleHide();
			}
		});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && activeTrigger) {
				hidePopover();
			}
		});

		window.addEventListener('scroll', hidePopover, { passive: true });
		window.addEventListener('resize', hidePopover);
	}

	function startCards() {
		loadRatings();

		mw.hook('RatingSystem.voted').add(function (data) {
			if (data && typeof data.score === 'number') {
				loadId++;
				state.score = data.score;
				state.status = 'ready';
				renderPopover();
			} else {
				loadRatings();
			}
		});

		loadMessages().then(function () {
			decorate();
			watchHeader();
			bindEvents();
		});
	}

	function rankCandidates(votes) {
		const namespaces = [].concat(ratingConfig.namespaces);
		const seen = Object.create(null);
		const list = [];

		Object.keys(votes).forEach(function (key) {
			const title = mw.Title.newFromText(key.replace(/_/g, ' '));

			if (!title || namespaces.indexOf(title.getNamespaceId()) === -1) {
				return;
			}

			const text = title.getPrefixedText();
			const score = scoreOf(votes[key], disabledVote);

			if (seen[text] || (minScore !== null && score < minScore)) {
				return;
			}

			seen[text] = true;
			list.push({ title: text, score: score });
		});

		return list.sort(function (a, b) {
			if (b.score !== a.score) {
				return b.score - a.score;
			}

			return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }) ||
				(a.title < b.title ? -1 : a.title > b.title ? 1 : 0);
		});
	}

	function pickExisting(candidates) {
		const picked = [];
		let offset = 0;
		let batches = 0;

		function nextBatch() {
			if (picked.length >= maxEntries || offset >= candidates.length || batches >= 10) {
				return Promise.resolve(picked);
			}

			const batch = candidates.slice(offset, offset + BATCH_SIZE);

			offset += BATCH_SIZE;
			batches++;

			return request(api.get({
				action: 'query',
				prop: 'info',
				titles: batch.map(function (entry) {
					return entry.title;
				}).join('|'),
				formatversion: 2
			})).then(function (data) {
				const exists = Object.create(null);

				((data.query && data.query.pages) || []).forEach(function (page) {
					if (!page.missing && !page.invalid && !page.redirect) {
						exists[page.title] = true;
					}
				});

				batch.forEach(function (entry) {
					if (exists[entry.title] && picked.length < maxEntries) {
						picked.push(entry);
					}
				});

				return nextBatch();
			});
		}

		return nextBatch();
	}

	function loadEntries() {
		return fetchLedgerTexts(getLedgerTitles()).then(function (texts) {
			return pickExisting(rankCandidates(parseAll(texts)));
		});
	}

	function isLeaderboardPage() {
		const title = mw.Title.newFromText(String(config.leaderboardTitle), 4);

		return Boolean(title) && title.getPrefixedDb() === pageName;
	}

	function findPlaceholder(content) {
		return Array.prototype.find.call(content.querySelectorAll('div[id]'), function (div) {
			return div.id === 'rm-leaderboard-placeholder';
		}) || null;
	}

	function addCell(row, tag, className, text) {
		const cell = el(tag, className, text);

		row.appendChild(cell);

		return cell;
	}

	function buildTable(entries) {
		const table = el('table', 'rm-table');
		const head = document.createElement('thead');
		const headRow = document.createElement('tr');

		addCell(headRow, 'th', 'rm-rank', t('column-rank'));
		addCell(headRow, 'th', '', t('column-page'));
		addCell(headRow, 'th', '', t('column-milestone'));
		addCell(headRow, 'th', 'rm-score', t('column-score'));
		head.appendChild(headRow);
		table.appendChild(head);

		const body = document.createElement('tbody');

		entries.forEach(function (entry, index) {
			const row = document.createElement('tr');

			addCell(row, 'td', 'rm-rank', '#' + (index + 1));

			const link = el('a', 'rm-page-link', entry.title);

			link.href = mw.util.getUrl(entry.title);
			addCell(row, 'td', '').appendChild(link);

			addCell(row, 'td', '').appendChild(createBadge(getMilestone(entry.score).current));

			let scoreClass = 'rm-score';

			if (entry.score > 0) {
				scoreClass += ' rm-score--positive';
			} else if (entry.score < 0) {
				scoreClass += ' rm-score--negative';
			}

			addCell(row, 'td', scoreClass, formatScore(entry.score));
			body.appendChild(row);
		});

		table.appendChild(body);

		const wrap = el('div', 'rm-table-wrap');

		wrap.appendChild(table);

		return wrap;
	}

	function mountLeaderboard() {
		const content = document.getElementById('mw-content-text');

		if (!content) {
			return null;
		}

		const container = el('div', 'rm-leaderboard');
		const body = el('div', 'rm-leaderboard-body');

		container.appendChild(el('h2', '', t('leaderboard-heading')));
		container.appendChild(el('p', 'rm-leaderboard-description', t('leaderboard-description')));
		container.appendChild(body);

		const placeholder = findPlaceholder(content);

		if (placeholder) {
			placeholder.appendChild(container);
		} else {
			const root = content.querySelector('.mw-parser-output') || content;

			root.insertBefore(container, root.firstChild);
		}

		return {
			setMessage: function (text, isError) {
				clear(body);
				body.appendChild(el('p', 'rm-message' + (isError ? ' rm-message--error' : ''), text));
			},
			setEntries: function (entries) {
				clear(body);

				if (entries.length) {
					body.appendChild(buildTable(entries));
				} else {
					body.appendChild(el('p', 'rm-message', t('leaderboard-empty')));
				}
			}
		};
	}

	function startLeaderboard() {
		const data = loadEntries().then(function (entries) {
			return { entries: entries };
		}, function (error) {
			console.warn('[RatingMilestones] Could not load the leaderboard:', error);

			return { error: true };
		});

		loadMessages().then(function () {
			const ui = mountLeaderboard();

			if (!ui) {
				return;
			}

			ui.setMessage(t('leaderboard-loading'));

			return data.then(function (result) {
				if (result.error) {
					ui.setMessage(t('leaderboard-error'), true);
				} else {
					ui.setEntries(result.entries);
				}
			});
		});
	}

	function isRatedPage() {
		return mw.config.get('wgArticleId') > 0 &&
			!mw.config.get('wgIsRedirect') &&
			[].concat(ratingConfig.namespaces).indexOf(mw.config.get('wgNamespaceNumber')) !== -1 &&
			!document.body.classList.contains('is-mobile') &&
			window.innerWidth >= ratingConfig.minWidth;
	}

	function start() {
		if (mw.config.get('wgAction') !== 'view') {
			return;
		}

		const showLeaderboard = leaderboardEnabled && isLeaderboardPage();
		const showCards = cardsEnabled && isRatedPage();

		if (!showLeaderboard && !showCards) {
			return;
		}

		if (typeof importArticle === 'function') {
			importArticle({ type: 'style', article: 'u:dev:MediaWiki:RatingMilestones.css' });
		}

		if (showLeaderboard) {
			startLeaderboard();
		}

		if (showCards) {
			startCards();
		}
	}

	$(start);
});