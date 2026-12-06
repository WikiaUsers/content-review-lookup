/* Report Article — add a button that posts a report to members of one or more groups.
	Reports go to each member's Message Wall or, on wikis that use Talk pages instead
	of Message Walls, to each member's User talk page

	Configure BEFORE import via window.reportArticleConfig, e.g.:

	window.reportArticleConfig = {
		group: ['sysop', 'content-moderator'],		// string or array; also supports `groups: [...]`
		namespaces: [0, 6],							// namespace IDs where the button is shown (default: [0])
														 accepts negative IDs, 'all' and '*'
		mode: 'auto',								// 'auto' (default), 'wall' or 'talk'
		title: 'Reported article: $1',				// optional; $1 = page name (plain text in title)
		body:	'An article has been reported: $1'	// optional; $1 becomes a link in body
														 (HTML on Message Wall, wikitext on Talk pages)
	};

	Behavior:
	- Only logged-in users see the button
	- The button is shown only on existing pages in the configured namespaces
		(main namespace only by default; virtual namespaces must be
		enabled explicitly with a negative ID or '*')
	- Delivery mode: 'wall' posts a Message Wall thread, 'talk' adds a new section to User talk:<member>;
		'auto' (default) checks whether the wiki loads the MessageWall extension
	- Per-page, per-day throttle (localStorage); released again if nothing could be delivered
	- Click prompts for a REQUIRED reason; reason appended under the default body
	- Exempts User:Abuse_filter, users in the 'bot' group and the reporter themself
*/	
mw.loader.using(['mediawiki.api', 'mediawiki.user', 'mediawiki.util']).then(function () {
	var currentUser = mw.config.get('wgUserName');
	if (!currentUser) return;

	var cfg = Object.assign({
		group: 'sysop',
		namespaces: [0],
		mode: 'auto'
	}, window.reportArticleConfig || {});

	var BATCH_SIZE = 5; // max simultaneous posts
	var i18n;

	var targetGroups = Array.isArray(cfg.group)
		? cfg.group
		: (Array.isArray(cfg.groups) ? cfg.groups : [cfg.group || 'sysop']);

	var api = new mw.Api();

	// number / numeric string	-> that namespace ID (negative IDs = virtual namespaces)
	// 'all'					-> every namespace with ID >= 0
	// '*'						-> every namespace, including virtual ones (ID < 0)
	// Accepts a single value or mixing (e.g. ['all', -1])
	function isNamespaceAllowed(ns) {
		var allowed = Array.isArray(cfg.namespaces) ? cfg.namespaces : [cfg.namespaces];
		return allowed.some(function (entry) {
			var v = String(entry).trim().toLowerCase();
			if (v === '*') return true;
			if (v === 'all') return ns >= 0;
			return v !== '' && Number(v) === ns;
		});
	}

	function isReportablePage() {
		var ns = mw.config.get('wgNamespaceNumber');
		if (!isNamespaceAllowed(ns)) return false;
		if (ns < 0) {
			return ns !== -1 || !!mw.config.get('wgCanonicalSpecialPageName');
		}
		return !!mw.config.get('wgArticleId');
	}

	var wallDetection = null;

	// Message Wall wikis load the 'MessageWall' extension, Talk page wikis do not (apparently)
	function usesMessageWall() {
		var mode = String(cfg.mode || 'auto').trim().toLowerCase();
		if (mode === 'wall') return Promise.resolve(true);
		if (mode === 'talk') return Promise.resolve(false);

		if (!wallDetection) {
			wallDetection = Promise.resolve(api.get({
				action: 'query',
				meta: 'siteinfo',
				siprop: 'extensions',
				formatversion: 2
			})).then(function (data) {
				var list = data && data.query && data.query.extensions;
				if (!Array.isArray(list)) throw new Error('extension list unavailable');
				return list.some(function (ext) { return ext && ext.name === 'MessageWall'; });
			}).catch(function (error) {
				wallDetection = null;
				throw error;
			});
		}
		return wallDetection;
	}

	function loadI18n() {
		var deferred = $.Deferred();

		// avoid race conditions
		mw.hook('dev.i18n').add(function (lib) {
			lib.loadMessages('ReportArticle', { cacheVersion: 2 }).done(function (loaded) {
				deferred.resolve(loaded);
			});
		});

		if (!(window.dev && window.dev.i18n && window.dev.i18n.loadMessages)) {
			importArticle({ type: 'script', article: 'u:dev:MediaWiki:I18n-js/code.js' });
		}

		return deferred.promise();
	}

	// Message in the reporter's language, as plain text (for UI: prompt, notifications, labels)
	function t(key) {
		var args = Array.prototype.slice.call(arguments, 1);
		var msg = i18n.msg.apply(i18n, [key].concat(args));
		return msg.plain();
	}

	function tc(key) {
		var args = Array.prototype.slice.call(arguments, 1);
		return i18n.inContentLang().msg.apply(i18n, [key].concat(args));
	}

	function wikiHref(title) {
		var base = mw.config.get('wgServer');
		var path = mw.config.get('wgArticlePath') || '/wiki/$1';
		var slug = mw.util.wikiUrlencode(title);
		return base + path.replace('$1', function () { return slug; });
	}

	function escapeHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	function unescapeHtml(s) {
		return String(s)
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&quot;/g, '"')
			.replace(/&#0*39;/g, "'")
			.replace(/&amp;/g, '&'); // must be last
	}

	function jsonModelFromHtml(html) {
		var paras = String(html).split(/\n{2,}/);
		var model = { type: 'doc', content: [] };
		paras.forEach(function (para) {
			var parts = [];
			var re = /<a\s+href="([^"]+)">([^<]+)<\/a>/gi, m, last = 0;
			while ((m = re.exec(para)) !== null) {
				if (m.index > last) parts.push({ type: 'text', text: unescapeHtml(para.slice(last, m.index)) });
				parts.push({ type: 'text', text: unescapeHtml(m[2]), marks: [{ type: 'link', attrs: { href: m[1] } }] });
				last = re.lastIndex;
			}
			if (last < para.length) parts.push({ type: 'text', text: unescapeHtml(para.slice(last)) });
			model.content.push({ type: 'paragraph', content: parts.length ? parts : [{ type: 'text', text: '' }] });
		});
		return JSON.stringify(model);
	}

	function normalizeName(name) {
		return String(name).replace(/_/g, ' ').trim().toLowerCase();
	}

	var abuseFilterName = null;

	function getAbuseFilterName() {
		if (!abuseFilterName) {
			abuseFilterName = api.get({
				action: 'query',
				meta: 'allmessages',
				ammessages: 'abusefilter-blocker',
				amlang: mw.config.get('wgContentLanguage'),
				formatversion: 2
			}).then(function (data) {
				var message = data.query && data.query.allmessages && data.query.allmessages[0];
				return message && typeof message.content === 'string' ? normalizeName(message.content) : '';
			}, function (error) {
				console.warn('ReportArticle: could not read the name of the Abuse Filter account', error);
				return '';
			});
		}
		return abuseFilterName;
	}

	function isExempt(username, groups, filterName) {
		var norm = normalizeName(username);
		if (norm === 'abuse filter') return true;
		if (filterName && norm === filterName) return true;
		if (norm === normalizeName(currentUser)) return true;
		if (Array.isArray(groups) && groups.indexOf('bot') !== -1) return true;
		return false;
	}

	function postToWall(user, title, bodyHtml) {
		return $.ajax({
			type: 'POST',
			url: mw.util.wikiScript('wikia') + '?controller=Fandom%5CMessageWall%5CMessageWall&method=createThread&format=json',
			data: {
				token: mw.user.tokens.get('csrfToken'),
				wallOwnerId: user.userid,
				title: title,
				rawContent: bodyHtml,
				jsonModel: jsonModelFromHtml(bodyHtml),
				attachments: '{"contentImages":[],"openGraphs":[],"atMentions":[]}'
			},
			xhrFields: { withCredentials: true }
		});
	}

	function postToTalk(user, title, wikitext) {
		return api.postWithEditToken({
			action: 'edit',
			title: 'User talk:' + user.name,
			section: 'new',
			sectiontitle: String(title).replace(/\s+/g, ' ').trim(),
			text: wikitext,
			watchlist: 'nochange'
		}).then(function (res) {
			if (!res || !res.edit || res.edit.result !== 'Success') {
				return $.Deferred().reject('edit-failed', res).promise();
			}
			return res;
		});
	}

	// Send posts in small batches to avoid rate limits; resolves with the number of successes
	function postInBatches(users, send) {
		var ok = 0;
		var chain = Promise.resolve();
		for (var i = 0; i < users.length; i += BATCH_SIZE) {
			(function (batch) {
				chain = chain.then(function () {
					return Promise.all(batch.map(function (u) {
						
						return send(u).then(
							function () { return true; },
							function () { return false; }
						);
					})).then(function (results) {
						ok += results.filter(Boolean).length;
					});
				});
			})(users.slice(i, i + BATCH_SIZE));
		}
		return chain.then(function () { return ok; });
	}

	function reportKey(pageName) {
		return 'reportArticle:' + pageName + ':' + new Date().toISOString().slice(0, 10);
	}

	function wasReportedToday(pageName) {
		try {
			return !!localStorage.getItem(reportKey(pageName));
		} catch (e) {
			return false;
		}
	}

	function markReportedToday(pageName) {
		try {
			localStorage.setItem(reportKey(pageName), '1');
		} catch (e) { /* storage blocked, ignore */ }
	}

	function clearReportedToday(pageName) {
		try {
			localStorage.removeItem(reportKey(pageName));
		} catch (e) { /* storage blocked, ignore */ }
	}

	function getAllGroupMembers(group) {
		var users = [];
		function loop(aufrom) {
			var params = {
				action: 'query',
				list: 'allusers',
				augroup: group,
				aulimit: 'max',
				auprop: 'groups'
			};
			if (aufrom) params.aufrom = aufrom;
			return api.get(params).then(function (res) {
				var list = (res.query && res.query.allusers) || [];
				users.push.apply(users, list);
				var cont = res.continue && (res.continue.aufrom || res.continue.aucontinue);
				return cont ? loop(cont) : null;
			});
		}
		return loop().then(function () { return users; });
	}

	function buildReport(pageDisplay, pageHref, reason) {
		var htmlLink = '<a href="' + pageHref + '">' + escapeHtml(pageDisplay) + '</a>';
		var wikiLink = '[[:' + pageDisplay + '|' + pageDisplay + ']]'; // leading colon: link, never include/categorize

		var title = cfg.title
			? String(cfg.title).replace(/\$1/g, function () { return pageDisplay; })
			: tc('default-title', '$1').plain().replace(/\$1/g, function () { return pageDisplay; });

		var htmlTemplate = cfg.body
			? String(cfg.body)
			: tc('default-body', '$1').escape() + '\n\n' +
				tc('default-body-note').escape();

		var wikiTemplate = cfg.body
			? String(cfg.body)
			: tc('default-body', '$1').plain() + '\n\n' +
				tc('default-body-note').plain();

		var bodyHtml =
			htmlTemplate.replace(/\$1/g, function () { return htmlLink; }) +
			'\n\n' + tc('body-reason').escape() + '\n' + escapeHtml(reason);

		var safeReason = '<nowiki>' + reason.replace(/<\/nowiki/gi, '&lt;/nowiki') + '</nowiki>';

		var wikitext =
			wikiTemplate.replace(/\$1/g, function () { return wikiLink; }) +
			'\n\n' + tc('body-reason').plain() + '\n' + safeReason + ' ~~' + '~~';

		return { title: title, bodyHtml: bodyHtml, wikitext: wikitext };
	}

	function sendReports() {
		var pageName = mw.config.get('wgPageName');
		if (wasReportedToday(pageName)) {
			mw.notify(t('already-reported'), { type: 'warn' });
			return;
		}

		var pageDisplay = pageName.replace(/_/g, ' ');
		var pageHref = wikiHref(pageName);

		var reason = window.prompt(
			t('prompt-question', pageDisplay, targetGroups.join(', ')) + '\n\n' + t('prompt-reason'),
			''
		);
		if (reason === null) return;
		reason = reason.trim();
		if (!reason) {
			mw.notify(t('reason-required'), { type: 'warn' });
			return;
		}

		markReportedToday(pageName);

		var report = buildReport(pageDisplay, pageHref, reason);

		Promise.all([
			Promise.all(targetGroups.map(getAllGroupMembers)),
			getAbuseFilterName(),
			usesMessageWall()
		]).then(function (loaded) {
			var results = loaded[0];
			var filterName = loaded[1];
			var wall = loaded[2];

			function send(user) {
				return wall
					? postToWall(user, report.title, report.bodyHtml)
					: postToTalk(user, report.title, report.wikitext);
			}

			var byName = Object.create(null);
			results.forEach(function (list) {
				list.forEach(function (u) { byName[u.name] = u; });
			});

			var targets = Object.keys(byName)
				.map(function (k) { return byName[k]; })
				.filter(function (u) { return u.userid && !isExempt(u.name, u.groups, filterName); });

			if (!targets.length) {
				clearReportedToday(pageName);
				mw.notify(t('no-recipients', targetGroups.join(', ')), { type: 'warn' });
				return;
			}

			return postInBatches(targets, send).then(function (ok) {
				if (!ok) {
					clearReportedToday(pageName);
					mw.notify(t('failed-none'), { type: 'error' });
					return;
				}
				mw.notify(t('success', ok, targets.length));
			});
		}).catch(function (err) {
			clearReportedToday(pageName);
			console.error('ReportArticle:', err);
			mw.notify(t('failed-error'), { type: 'error' });
		});
	}

	function addButton() {
		if (document.getElementById('ca-report-article')) return;

		var portlets = ['p-cactions', 'p-views', 'p-tb'];
		var link = null;
		for (var i = 0; i < portlets.length && !link; i++) {
			link = mw.util.addPortletLink(
				portlets[i],
				'#',					// href so it gets styled as a link/button
				t('button-label'),		// label
				'ca-report-article',	// id
				t('button-tooltip')		// tooltip
			);
		}
		if (!link) return;

		link.classList.add('js-report-article');

		$(link).on('click', function (e) {
			e.preventDefault();
			e.stopPropagation();
			sendReports();
		});
	}

	if (!isReportablePage()) return;

	loadI18n().then(function (loaded) {
		i18n = loaded;
		$(addButton);
	});
});