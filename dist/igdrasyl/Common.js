/* =====================================================================
   MediaWiki:Common.js
   IGDRASYL | THE GILDED ARCHIVE
   ---------------------------------------------------------------------
   Optional enhancements for the Igdrasyl wiki. Everything on the site
   reads and works without this script: it only adds behaviour on top
   of the markup and classes documented in MediaWiki:Common.css.

   Conventions
     ES5 only, one isolated function scope, one-time guard.
     Namespace: ig- classes, --ig- properties, data-ig- attributes,
     localStorage key "ig-prefs".
     No external requests, no tracking, no automatic edits. The only
     network call is a read-only title check through the wiki's own API
     when someone uses the New Page dialog.
     Every feature can be switched off in CONFIG.features without
     deleting its code.

   CONTENTS
     00  Guard, configuration and helpers
     01  Editorial toolbar
     02  Page creation dialog
     03  Back-to-top control
     04  Reading progress indicator
     05  Section permalinks
     06  Spoiler disclosure
     07  Navigation box enhancement
     08  Searchable tables
     09  Code copy
     10  Reader preference dock (Still, Plain, Dim)
     11  Scroll-triggered reveal
     12  Float guard
     13  Image arrival
     14  Pointer-responsive light and tilt
     15  Animated counters
     16  Ambient layer (embers and compass rings)
     17  Page classification and Bough accent
     18  Header subtitle
     19  Article closing line
     20  Theme transition veil
     21  Asset fallback detection
     22  Idle dimming and hidden-tab pause
     23  Contents tracking
     99  Start
   ===================================================================== */
;(function (window, document, $, mw) {
	'use strict';

	/* =================================================================
	   00  GUARD, CONFIGURATION AND HELPERS
	   ================================================================= */
	if (!window || !document || window.igdrasylLoaded) {
		return;
	}
	window.igdrasylLoaded = true;

	var CONFIG = {
		features: {
			toolbar: true,
			createDialog: true,
			toTop: true,
			progress: true,
			permalinks: true,
			spoilers: true,
			navboxes: true,
			tableFilter: true,
			codeCopy: true,
			dock: true,
			reveal: true,
			floatGuard: true,
			imageArrival: true,
			pointer: true,
			counters: true,
			ambient: true,
			bough: true,
			subtitle: true,
			closingLine: true,
			themeVeil: true,
			assets: true,
			idle: true,
			tocTrack: true
		},

		storageKey: 'ig-prefs',
		toTopThreshold: 600,
		idleAfterMs: 120000,
		floatMinTextWidth: 260,
		emberCount: 16,
		ambientMinWidth: 760,
		tiltMaxDeg: 6,
		counterDurationMs: 1400,
		imageGraceMs: 8000,

		/* Elements that reveal automatically as they scroll into view,
		   in addition to anything given .ig-reveal or .ig-stagger. */
		autoReveal: [
			'.ig-card', '.ig-tile', '.ig-panel', '.ig-feature', '.ig-stat',
			'.ig-tl', '.ig-notice', '.ig-quote', '.ig-detail', '.ig-series',
			'.ig-bough', '.ig-mstat', '.ig-power', '.ig-people', '.ig-age',
			'.ig-atlas__theater', '.ig-roster__item', '.ig-compare', '.ig-splash'
		],

		/* Pointer light (writes --ig-mx / --ig-my) and tilt targets */
		lightTargets: '.ig-card, .ig-glow, .ig-torch, .ig-torch-border, .ig-bough, .ig-tile, .ig-power',
		tiltTargets: '.ig-tilt, .ig-bough, .ig-splash',

		/* The four Boughs. Labels must match MediaWiki:Wiki-navigation.
		   Categories are matched exactly (case-insensitive) against the
		   page's categories; add approved category names as the wiki
		   grows. Infobox types follow the approved information
		   architecture (Implementation directive §06). */
		boughs: {
			characters: {
				label: 'Characters',
				categories: ['Characters'],
				infoboxTypes: ['character', 'esper']
			},
			locations: {
				label: 'Locations',
				categories: ['Locations'],
				infoboxTypes: ['location', 'world', 'continent', 'ocean', 'river', 'sovereign', 'dungeon', 'tower', 'celestial']
			},
			species: {
				label: 'Species',
				categories: ['Species'],
				infoboxTypes: ['species']
			},
			lore: {
				label: 'Lore',
				categories: ['Lore'],
				infoboxTypes: ['deity', 'principle', 'supernatural', 'remnant', 'resource', 'hazard', 'era', 'event',
					'doctrine', 'organization', 'artifact', 'discipline', 'ability', 'class', 'material', 'equipment', 'publication']
			}
		},

		/* Approved text only. Leave empty until the creator supplies it;
		   empty entries are simply not shown. */
		subtitles: {
			characters: '',
			locations: '',
			species: '',
			lore: ''
		},
		closingLines: {
			characters: '',
			locations: '',
			species: '',
			lore: '',
			fallback: ''
		},

		/* Site assets checked for fallback presentation */
		assets: {
			'ig-no-wordmark': 'Wordmark.png',
			'ig-no-banner': 'Banner.jpg',
			'ig-no-seal': 'Seal.png'
		}
	};

	var body = document.body;
	var root = document.documentElement;
	var hasIO = typeof window.IntersectionObserver === 'function';
	var hasMO = typeof window.MutationObserver === 'function';
	var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
	var mqHover = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
	var prefs = { still: false, plain: false, dim: false };

	function cfg(key) {
		return mw && mw.config ? mw.config.get(key) : null;
	}

	function on(el, type, fn, opts) {
		if (el && el.addEventListener) {
			el.addEventListener(type, fn, opts || false);
		}
	}

	function qsa(sel, scope) {
		return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
	}

	function qs(sel, scope) {
		return (scope || document).querySelector(sel);
	}

	function make(tag, cls, attrs) {
		var el = document.createElement(tag);
		var k;
		if (cls) {
			el.className = cls;
		}
		if (attrs) {
			for (k in attrs) {
				if (Object.prototype.hasOwnProperty.call(attrs, k)) {
					if (k === 'text') {
						el.textContent = attrs[k];
					} else {
						el.setAttribute(k, attrs[k]);
					}
				}
			}
		}
		return el;
	}

	function trim(t) {
		return String(t == null ? '' : t).replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, '');
	}

	function hasClass(el, c) {
		return !!el && (' ' + el.className + ' ').indexOf(' ' + c + ' ') > -1;
	}

	function addClass(el, c) {
		if (el && el.classList) {
			el.classList.add(c);
		}
	}

	function removeClass(el, c) {
		if (el && el.classList) {
			el.classList.remove(c);
		}
	}

	function toggleClass(el, c, state) {
		if (el && el.classList) {
			if (state) {
				el.classList.add(c);
			} else {
				el.classList.remove(c);
			}
		}
	}

	function motionAllowed() {
		return !(mqReduce && mqReduce.matches) && !prefs.still;
	}

	function decorationAllowed() {
		return motionAllowed() && !prefs.plain;
	}

	function content() {
		return qs('#mw-content-text .mw-parser-output') || qs('.mw-parser-output');
	}

	function rafThrottle(fn) {
		var queued = false;
		var lastArgs = null;
		var raf = window.requestAnimationFrame || function (cb) { return window.setTimeout(cb, 16); };
		return function () {
			lastArgs = arguments;
			if (!queued) {
				queued = true;
				raf(function () {
					queued = false;
					fn.apply(null, lastArgs);
				});
			}
		};
	}

	function storageGet() {
		try {
			var raw = window.localStorage.getItem(CONFIG.storageKey);
			return raw ? JSON.parse(raw) : null;
		} catch (e) {
			return null;
		}
	}

	function storageSet(obj) {
		try {
			window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(obj));
			return true;
		} catch (e) {
			return false;
		}
	}

	/* Toast messages (copy confirmations and similar) */
	var toastEl = null;
	var toastTimer = null;
	function toast(message, isError) {
		if (!toastEl) {
			toastEl = make('div', 'ig-toast', { role: 'status', 'aria-live': 'polite' });
			body.appendChild(toastEl);
		}
		toastEl.textContent = message;
		toggleClass(toastEl, 'is-error', !!isError);
		addClass(toastEl, 'is-shown');
		window.clearTimeout(toastTimer);
		toastTimer = window.setTimeout(function () {
			removeClass(toastEl, 'is-shown');
		}, 2200);
	}

	/* Clipboard with a textarea fallback; never assumes success */
	function copyText(text, done) {
		function fallback() {
			var ok = false;
			var ta = make('textarea', 'ig-sr-only');
			ta.value = text;
			ta.setAttribute('readonly', '');
			body.appendChild(ta);
			ta.select();
			try {
				ok = document.execCommand('copy');
			} catch (e) {
				ok = false;
			}
			body.removeChild(ta);
			done(ok);
		}
		if (window.navigator && window.navigator.clipboard && window.navigator.clipboard.writeText) {
			window.navigator.clipboard.writeText(text).then(function () {
				done(true);
			}, fallback);
		} else {
			fallback();
		}
	}

	/* Scroll lock limited to the lifetime of a modal */
	function lockScroll(state) {
		if (state) {
			var gap = window.innerWidth - root.clientWidth;
			body.style.setProperty('--ig-scrollbar-gap', (gap > 0 ? gap : 0) + 'px');
			addClass(body, 'ig-scroll-locked');
		} else {
			removeClass(body, 'ig-scroll-locked');
			body.style.removeProperty('--ig-scrollbar-gap');
		}
	}

	/* Shared IntersectionObserver for one-time "is-visible" marking */
	var revealObserver = null;
	var revealCallbacks = [];
	function whenVisible(el, cb, margin) {
		if (!hasIO) {
			cb(el);
			return;
		}
		if (!revealObserver) {
			revealObserver = new window.IntersectionObserver(function (entries) {
				var i, entry, j;
				for (i = 0; i < entries.length; i++) {
					entry = entries[i];
					if (entry.isIntersecting) {
						revealObserver.unobserve(entry.target);
						for (j = revealCallbacks.length - 1; j >= 0; j--) {
							if (revealCallbacks[j].el === entry.target) {
								revealCallbacks[j].cb(entry.target);
								revealCallbacks.splice(j, 1);
							}
						}
					}
				}
			}, { rootMargin: margin || '0px 0px -8% 0px', threshold: 0.08 });
		}
		revealCallbacks.push({ el: el, cb: cb });
		revealObserver.observe(el);
	}

	/* =================================================================
	   01  EDITORIAL TOOLBAR
	   Shortcuts only; every target page enforces its own permissions.
	   ================================================================= */
	function initToolbar() {
		var user = cfg('wgUserName');
		var groups = cfg('wgUserGroups') || [];
		var anchor = qs('.fandom-community-header .wiki-tools') || qs('.fandom-community-header__top-container');
		var bar;
		var articlePath = cfg('wgArticlePath') || '/wiki/$1';
		function link(page) {
			return articlePath.replace('$1', encodeURIComponent(page).replace(/%2F/g, '/').replace(/%3A/g, ':'));
		}
		if (!user || !anchor || qs('.ig-toolbar')) {
			return;
		}
		bar = make('div', 'ig-toolbar', { role: 'toolbar', 'aria-label': 'Editor shortcuts' });

		if (CONFIG.features.createDialog) {
			var newBtn = make('button', 'ig-toolbar__btn', { type: 'button', text: 'New page' });
			on(newBtn, 'click', function () {
				openCreateDialog(newBtn);
			});
			bar.appendChild(newBtn);
		}
		if (groups.indexOf('sysop') > -1 || groups.indexOf('content-moderator') > -1) {
			bar.appendChild(make('a', 'ig-toolbar__btn', {
				href: link('MediaWiki:Wiki-navigation') + '?action=edit',
				text: 'Navigation'
			}));
		}
		bar.appendChild(make('a', 'ig-toolbar__btn', { href: link('Special:Upload'), text: 'Upload' }));
		anchor.appendChild(bar);
	}

	/* =================================================================
	   02  PAGE CREATION DIALOG
	   Title input, existing-title check through the wiki API, editor
	   choice, confirm and cancel. Escape closes; focus is contained and
	   restored; scroll lock is released on every exit path.
	   ================================================================= */
	var dialog = null;
	var dialogReturn = null;

	function buildCreateDialog() {
		var wrap = make('div', 'ig-dialog', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ig-dialog-title' });
		var panel = make('div', 'ig-dialog__panel');
		var close = make('button', 'ig-dialog__close', { type: 'button', 'aria-label': 'Close' });
		var title = make('h2', 'ig-dialog__title', { id: 'ig-dialog-title', text: 'Create a page' });
		var field = make('label', 'ig-field', { 'for': 'ig-new-title' });
		var input = make('input', 'ig-input', { id: 'ig-new-title', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'Exact page title' });
		var editors = make('div', 'ig-radio-row', { role: 'radiogroup', 'aria-label': 'Editor' });
		var srcLabel = make('label');
		var srcRadio = make('input', '', { type: 'radio', name: 'ig-editor', value: 'source' });
		var visLabel = make('label');
		var visRadio = make('input', '', { type: 'radio', name: 'ig-editor', value: 'visual' });
		var status = make('p', 'ig-dialog__status', { 'aria-live': 'polite' });
		var actions = make('div', 'ig-dialog__actions');
		var cancel = make('button', 'ig-btn ig-btn--secondary', { type: 'button', text: 'Cancel' });
		var go = make('button', 'ig-btn', { type: 'button', text: 'Create' });

		close.textContent = '✕';
		field.appendChild(document.createTextNode('Page title'));
		field.appendChild(input);
		srcRadio.checked = true;
		srcLabel.appendChild(srcRadio);
		srcLabel.appendChild(document.createTextNode(' Source editor'));
		visLabel.appendChild(visRadio);
		visLabel.appendChild(document.createTextNode(' Visual editor'));
		editors.appendChild(srcLabel);
		editors.appendChild(visLabel);
		actions.appendChild(cancel);
		actions.appendChild(go);
		panel.appendChild(close);
		panel.appendChild(title);
		panel.appendChild(field);
		panel.appendChild(editors);
		panel.appendChild(status);
		panel.appendChild(actions);
		wrap.appendChild(panel);
		body.appendChild(wrap);

		function setStatus(msg, kind) {
			status.textContent = msg || '';
			toggleClass(status, 'is-error', kind === 'error');
			toggleClass(status, 'is-ok', kind === 'ok');
		}

		function normalise(t) {
			return trim(String(t || '').replace(/_/g, ' ').replace(/\s+/g, ' '));
		}

		function submit() {
			var t = normalise(input.value);
			var titleObj = null;
			var editor = visRadio.checked ? 'visual' : 'source';
			if (!t) {
				setStatus('Enter a page title.', 'error');
				input.setAttribute('aria-invalid', 'true');
				input.focus();
				return;
			}
			try {
				titleObj = mw.Title ? mw.Title.newFromText(t) : null;
			} catch (e) {
				titleObj = null;
			}
			if (mw.Title && !titleObj) {
				setStatus('That title contains characters a page title cannot use.', 'error');
				input.setAttribute('aria-invalid', 'true');
				return;
			}
			input.removeAttribute('aria-invalid');
			setStatus('Checking whether the page exists…');
			go.disabled = true;

			mw.loader.using(['mediawiki.api']).then(function () {
				return new mw.Api().get({
					action: 'query',
					titles: titleObj ? titleObj.getPrefixedText() : t,
					formatversion: 2
				});
			}).then(function (data) {
				var page = data && data.query && data.query.pages && data.query.pages[0];
				var name = titleObj ? titleObj.getPrefixedText() : t;
				go.disabled = false;
				if (page && page.invalid) {
					setStatus('That title is not valid on this wiki.', 'error');
					return;
				}
				if (page && !page.missing) {
					setStatus('A page with that title already exists. Choose another title or open the existing page.', 'error');
					return;
				}
				setStatus('Opening the editor…', 'ok');
				window.location.href = mw.util.getUrl(name, editor === 'visual' ? { veaction: 'edit' } : { action: 'edit' });
			}, function () {
				go.disabled = false;
				setStatus('The title could not be checked (network or permission problem). Try again in a moment.', 'error');
			});
		}

		function closeDialog() {
			removeClass(wrap, 'is-open');
			lockScroll(false);
			setStatus('');
			go.disabled = false;
			if (dialogReturn && dialogReturn.focus) {
				dialogReturn.focus();
			}
		}

		on(close, 'click', closeDialog);
		on(cancel, 'click', closeDialog);
		on(go, 'click', submit);
		on(input, 'keydown', function (e) {
			if (e.key === 'Enter') {
				e.preventDefault();
				submit();
			}
		});
		on(wrap, 'click', function (e) {
			if (e.target === wrap) {
				closeDialog();
			}
		});
		on(document, 'keydown', function (e) {
			if (e.key === 'Escape' && hasClass(wrap, 'is-open')) {
				e.preventDefault();
				closeDialog();
			}
		});
		on(wrap, 'keydown', function (e) {
			var focusables, first, last;
			if (e.key === 'Tab') {
				focusables = qsa('button:not([disabled]), input, a[href]', panel);
				first = focusables[0];
				last = focusables[focusables.length - 1];
				if (e.shiftKey && document.activeElement === first) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		});

		return { el: wrap, input: input, close: closeDialog, setStatus: setStatus };
	}

	function openCreateDialog(returnTo) {
		if (!mw || !mw.loader || !mw.util) {
			window.location.href = (cfg('wgArticlePath') || '/wiki/$1').replace('$1', 'Special:CreatePage');
			return;
		}
		if (!dialog) {
			dialog = buildCreateDialog();
		}
		dialogReturn = returnTo || document.activeElement;
		addClass(dialog.el, 'is-open');
		lockScroll(true);
		dialog.input.value = '';
		dialog.setStatus('');
		window.setTimeout(function () {
			dialog.input.focus();
		}, 30);
	}

	/* =================================================================
	   03  BACK-TO-TOP CONTROL (with progress ring)
	   04  READING PROGRESS INDICATOR
	   One scroll listener drives both.
	   ================================================================= */
	function initScrollControls() {
		var toTop = null;
		var bar = null;
		var barInner = null;
		var lastPct = -1;

		if (CONFIG.features.toTop) {
			toTop = make('button', 'ig-totop', { type: 'button', 'aria-label': 'Back to top' });
			on(toTop, 'click', function () {
				var smooth = motionAllowed();
				try {
					window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
				} catch (e) {
					window.scrollTo(0, 0);
				}
				var target = qs('#firstHeading') || qs('.page-header__title');
				if (target) {
					target.setAttribute('tabindex', '-1');
					window.setTimeout(function () {
						target.focus({ preventScroll: true });
					}, smooth ? 500 : 0);
				}
			});
			body.appendChild(toTop);
		}

		if (CONFIG.features.progress && cfg('wgNamespaceNumber') === 0 && !cfg('wgIsMainPage')) {
			bar = make('div', 'ig-progress', {
				role: 'progressbar',
				'aria-label': 'Reading progress',
				'aria-valuemin': '0',
				'aria-valuemax': '100',
				'aria-valuenow': '0'
			});
			barInner = make('div', 'ig-progress__bar');
			bar.appendChild(barInner);
			body.appendChild(bar);
		}

		function update() {
			var article = content();
			var scrollY = window.pageYOffset || root.scrollTop || 0;
			var start = 0;
			var range = 0;
			var progress = 0;
			var rect;
			if (article) {
				rect = article.getBoundingClientRect();
				start = rect.top + scrollY;
				range = rect.height - window.innerHeight;
			} else {
				range = root.scrollHeight - window.innerHeight;
			}
			if (range > 1) {
				progress = (scrollY - start) / range;
			} else {
				progress = scrollY > 0 ? 1 : 0;
			}
			progress = Math.max(0, Math.min(1, progress));
			body.style.setProperty('--ig-progress', progress.toFixed(4));
			if (toTop) {
				toggleClass(toTop, 'is-shown', scrollY > CONFIG.toTopThreshold);
			}
			if (bar) {
				var pct = Math.round(progress * 100);
				if (pct !== lastPct) {
					bar.setAttribute('aria-valuenow', String(pct));
					lastPct = pct;
				}
			}
		}

		var throttled = rafThrottle(update);
		on(window, 'scroll', throttled, { passive: true });
		on(window, 'resize', throttled);
		update();
	}

	/* =================================================================
	   05  SECTION PERMALINKS
	   ================================================================= */
	function initPermalinks() {
		var article = content();
		if (!article) {
			return;
		}
		qsa('h2, h3, h4', article).forEach(function (h) {
			var headline = qs('.mw-headline[id]', h) || (h.id ? h : null);
			var id, btn;
			if (!headline || qs('.ig-permalink', h) || h.closest('.portable-infobox, .toc, #toc, .ig-navbox')) {
				return;
			}
			id = headline.id;
			btn = make('button', 'ig-permalink', {
				type: 'button',
				'aria-label': 'Copy link to the section “' + trim(headline.textContent) + '”'
			});
			on(btn, 'click', function (e) {
				var url = window.location.href.split('#')[0] + '#' + encodeURIComponent(id).replace(/%20/g, '_');
				e.preventDefault();
				copyText(url, function (ok) {
					if (ok) {
						addClass(btn, 'is-copied');
						toast('Section link copied');
						window.setTimeout(function () {
							removeClass(btn, 'is-copied');
						}, 1800);
					} else {
						toast('Could not copy. The link is: ' + url, true);
					}
				});
			});
			var editsection = qs('.mw-editsection', h);
			if (editsection) {
				h.insertBefore(btn, editsection);
			} else {
				h.appendChild(btn);
			}
		});
	}

	/* =================================================================
	   06  SPOILER DISCLOSURE
	   Only authorised public spoilers use these components. Permanent
	   redactions (.ig-redact) contain no text and are never touched.
	   ================================================================= */
	function initSpoilers() {
		var article = content();
		if (!article) {
			return;
		}
		qsa('.ig-spoiler', article).forEach(function (s) {
			if (!s.hasAttribute('tabindex')) {
				s.setAttribute('tabindex', '0');
			}
			s.setAttribute('role', 'button');
			s.setAttribute('aria-pressed', 'false');
			if (!s.getAttribute('aria-label')) {
				s.setAttribute('aria-label', 'Spoiler, activate to reveal');
			}
			function reveal(e) {
				if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') {
					return;
				}
				if (e) {
					e.preventDefault();
				}
				var open = !hasClass(s, 'is-revealed');
				toggleClass(s, 'is-revealed', open);
				s.setAttribute('aria-pressed', open ? 'true' : 'false');
				s.setAttribute('aria-label', open ? 'Spoiler revealed, activate to hide' : 'Spoiler, activate to reveal');
			}
			on(s, 'click', reveal);
			on(s, 'keydown', reveal);
		});

		qsa('.ig-spoiler-block', article).forEach(function (block) {
			var label = qs('.ig-spoiler-block__label', block);
			var panel = qs('.ig-spoiler-block__content', block);
			if (!label || !panel) {
				return;
			}
			panel.id = panel.id || 'ig-spoiler-' + Math.random().toString(36).slice(2, 9);
			label.setAttribute('role', 'button');
			label.setAttribute('tabindex', '0');
			label.setAttribute('aria-expanded', 'false');
			label.setAttribute('aria-controls', panel.id);
			panel.setAttribute('aria-hidden', 'true');
			function toggle(e) {
				if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') {
					return;
				}
				e.preventDefault();
				var open = !hasClass(block, 'is-revealed');
				toggleClass(block, 'is-revealed', open);
				label.setAttribute('aria-expanded', open ? 'true' : 'false');
				panel.setAttribute('aria-hidden', open ? 'false' : 'true');
			}
			on(label, 'click', toggle);
			on(label, 'keydown', toggle);
		});
	}

	/* =================================================================
	   07  NAVIGATION BOX ENHANCEMENT
	   Explicit variant classes win. A navbox without one is matched by
	   its data-ig-navbox attribute; no title guessing. Collapse itself
	   is native (mw-collapsible); this only adds labels and state.
	   ================================================================= */
	var NAVBOX_VARIANTS = ['peoples', 'cosmology', 'supernatural', 'discipline', 'atlas', 'history', 'characters'];

	function initNavboxes() {
		var article = content();
		if (!article) {
			return;
		}
		qsa('.ig-navbox', article).forEach(function (nb) {
			var key = nb.getAttribute('data-ig-navbox');
			var title = qs('.ig-navbox__title', nb);
			var hasVariant = NAVBOX_VARIANTS.some(function (v) {
				return hasClass(nb, 'ig-navbox--' + v);
			});
			if (!hasVariant && key && NAVBOX_VARIANTS.indexOf(key) > -1) {
				addClass(nb, 'ig-navbox--' + key);
			}
			if (!nb.getAttribute('role')) {
				nb.setAttribute('role', 'navigation');
			}
			if (!nb.getAttribute('aria-label') && title) {
				nb.setAttribute('aria-label', trim(title.textContent));
			}
		});
	}

	/* =================================================================
	   08  SEARCHABLE TABLES
	   Opt in with class="ig-filterable". Header rows stay; clearing
	   the filter restores every row.
	   ================================================================= */
	var filterCount = 0;

	function initTableFilter() {
		var article = content();
		if (!article) {
			return;
		}
		qsa('table.ig-filterable', article).forEach(function (table) {
			var rows, wrap, input, count, empty, cols, id;
			if (table.getAttribute('data-ig-filter-ready')) {
				return;
			}
			table.setAttribute('data-ig-filter-ready', '1');
			rows = qsa('tr', table).filter(function (tr) {
				return qsa('td', tr).length > 0;
			});
			if (!rows.length) {
				return;
			}
			filterCount += 1;
			id = 'ig-filter-' + filterCount;
			wrap = make('div', 'ig-filter');
			input = make('input', 'ig-input', {
				id: id,
				type: 'search',
				placeholder: 'Filter this table',
				'aria-label': 'Filter the rows of this table'
			});
			count = make('span', 'ig-filter__count', { 'aria-live': 'polite', text: rows.length + ' rows' });
			wrap.appendChild(input);
			wrap.appendChild(count);
			var anchor = table.parentNode && hasClass(table.parentNode, 'ig-table-scroll') ? table.parentNode : table;
			anchor.parentNode.insertBefore(wrap, anchor);

			cols = Math.max.apply(null, rows.map(function (r) {
				return r.cells.length;
			}));
			empty = make('tr', 'ig-filter-empty');
			var td = make('td', '', { colspan: String(cols), text: 'No rows match this filter.' });
			empty.appendChild(td);
			empty.style.display = 'none';
			rows[rows.length - 1].parentNode.appendChild(empty);

			var run = rafThrottle(function () {
				var q = trim(input.value).toLowerCase();
				var shown = 0;
				rows.forEach(function (tr) {
					var match = !q || tr.textContent.toLowerCase().indexOf(q) > -1;
					toggleClass(tr, 'ig-filtered-out', !match);
					if (match) {
						shown += 1;
					}
				});
				empty.style.display = shown === 0 ? '' : 'none';
				count.textContent = q ? shown + ' of ' + rows.length + ' rows' : rows.length + ' rows';
			});
			on(input, 'input', run);
		});
	}

	/* =================================================================
	   09  CODE COPY
	   Copies the code only, never the button or wrapper.
	   ================================================================= */
	function initCodeCopy() {
		var article = content();
		if (!article || cfg('wgNamespaceNumber') === 8) {
			return;
		}
		qsa('pre', article).forEach(function (pre) {
			var wrap, btn;
			if (pre.closest('.ig-code-wrap, .ig-no-copy') || trim(pre.textContent).length < 2) {
				return;
			}
			wrap = make('div', 'ig-code-wrap');
			pre.parentNode.insertBefore(wrap, pre);
			wrap.appendChild(pre);
			btn = make('button', 'ig-copy-btn', { type: 'button', text: 'Copy', 'aria-label': 'Copy this code' });
			wrap.appendChild(btn);
			on(btn, 'click', function () {
				copyText(pre.textContent, function (ok) {
					removeClass(btn, 'is-done');
					removeClass(btn, 'is-failed');
					addClass(btn, ok ? 'is-done' : 'is-failed');
					btn.textContent = ok ? 'Copied' : 'Copy failed';
					window.setTimeout(function () {
						removeClass(btn, 'is-done');
						removeClass(btn, 'is-failed');
						btn.textContent = 'Copy';
					}, 1800);
				});
			});
		});
	}

	/* =================================================================
	   10  READER PREFERENCE DOCK
	   Still: no decorative motion. Plain: decoration removed, all
	   information kept. Dim: lower visual intensity, contrast kept.
	   Only these three booleans are stored.
	   ================================================================= */
	function applyPrefs() {
		toggleClass(body, 'ig-still', prefs.still);
		toggleClass(body, 'ig-plain', prefs.plain);
		toggleClass(body, 'ig-dim', prefs.dim);
	}

	function loadPrefs() {
		var saved = storageGet();
		if (saved) {
			prefs.still = !!saved.still;
			prefs.plain = !!saved.plain;
			prefs.dim = !!saved.dim;
		}
		applyPrefs();
	}

	function initDock() {
		var dock = make('div', 'ig-dock', { role: 'group', 'aria-label': 'Reading preferences' });
		var toggle = make('button', 'ig-dock__toggle', {
			type: 'button',
			'aria-expanded': 'false',
			'aria-controls': 'ig-dock-panel',
			'aria-label': 'Reading preferences'
		});
		var panel = make('div', 'ig-dock__panel', { id: 'ig-dock-panel' });
		var opts = [
			{ key: 'still', label: 'Still', hint: 'Stop decorative motion' },
			{ key: 'plain', label: 'Plain', hint: 'Simplify decoration' },
			{ key: 'dim', label: 'Dim', hint: 'Lower visual intensity' }
		];
		panel.appendChild(make('div', 'ig-dock__title', { text: 'Reading' }));
		opts.forEach(function (o) {
			var b = make('button', 'ig-dock__opt', {
				type: 'button',
				'aria-pressed': prefs[o.key] ? 'true' : 'false',
				'data-ig-pref': o.key,
				title: o.hint,
				text: o.label
			});
			on(b, 'click', function () {
				prefs[o.key] = !prefs[o.key];
				b.setAttribute('aria-pressed', prefs[o.key] ? 'true' : 'false');
				applyPrefs();
				if (!storageSet(prefs)) {
					toast('Preference applied for this visit only (storage unavailable).', true);
				}
				refreshAmbient();
			});
			panel.appendChild(b);
		});
		if (mqReduce && mqReduce.matches) {
			panel.appendChild(make('div', 'ig-dock__hint', { text: 'Your device asks for reduced motion; animation is already limited.' }));
		}
		on(toggle, 'click', function () {
			var open = !hasClass(dock, 'is-open');
			toggleClass(dock, 'is-open', open);
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
		on(document, 'keydown', function (e) {
			if (e.key === 'Escape' && hasClass(dock, 'is-open')) {
				removeClass(dock, 'is-open');
				toggle.setAttribute('aria-expanded', 'false');
				toggle.focus();
			}
		});
		on(document, 'click', function (e) {
			if (hasClass(dock, 'is-open') && !dock.contains(e.target)) {
				removeClass(dock, 'is-open');
				toggle.setAttribute('aria-expanded', 'false');
			}
		});
		dock.appendChild(toggle);
		dock.appendChild(panel);
		body.appendChild(dock);
	}

	/* =================================================================
	   11  SCROLL-TRIGGERED REVEAL
	   Content is hidden only after body.ig-js is set, and only when
	   IntersectionObserver exists, so nothing can stay hidden.
	   ================================================================= */
	function initReveal() {
		var article = content();
		var targets;
		if (!article || !hasIO) {
			qsa('.mw-parser-output h2').forEach(function (h) {
				addClass(h, 'is-visible');
			});
			return;
		}
		qsa('h2', article).forEach(function (h) {
			whenVisible(h, function (el) {
				addClass(el, 'is-visible');
			});
		});
		if (!motionAllowed()) {
			return;
		}
		targets = qsa(CONFIG.autoReveal.join(', '), article).filter(function (el) {
			return !el.closest('.ig-stagger') && !hasClass(el, 'ig-reveal');
		});
		targets.forEach(function (el) {
			var rect = el.getBoundingClientRect();
			if (rect.top < window.innerHeight * 0.92) {
				return;
			}
			addClass(el, 'ig-reveal');
		});
		qsa('.ig-reveal, .ig-stagger', article).forEach(function (el) {
			whenVisible(el, function (node) {
				addClass(node, 'is-visible');
			});
		});
	}

	/* =================================================================
	   12  FLOAT GUARD
	   When a floated figure or infobox would squeeze neighbouring text
	   below a readable width, the float is released into normal flow.
	   ================================================================= */
	function initFloatGuard() {
		var article = content();
		if (!article) {
			return;
		}
		var floats = '.ig-figure--left, .ig-figure--right, .ig-pullquote--left, .ig-pullquote--right, .thumb.tleft, .thumb.tright, figure.mw-halign-left, figure.mw-halign-right, .ig-marginalia';
		function check() {
			var width = article.clientWidth;
			var hasInfobox = !!qs('.portable-infobox', article);
			qsa(floats, article).forEach(function (el) {
				var free = width - el.offsetWidth - (hasInfobox ? 320 : 0);
				var guard = free < CONFIG.floatMinTextWidth;
				toggleClass(el, 'ig-float-guarded', guard);
				el.style.float = guard ? 'none' : '';
				el.style.marginLeft = guard ? 'auto' : '';
				el.style.marginRight = guard ? 'auto' : '';
			});
		}
		check();
		on(window, 'resize', rafThrottle(check));
	}

	/* =================================================================
	   13  IMAGE ARRIVAL
	   Fade-in for images that are still loading. A grace timer always
	   removes the pending state; failures keep their box and say so.
	   ================================================================= */
	function initImageArrival() {
		var article = content();
		if (!article || !motionAllowed()) {
			return;
		}
		qsa('img', article).forEach(function (img) {
			var timer;
			if (img.complete && img.naturalWidth > 0) {
				return;
			}
			addClass(img, 'ig-img-pending');
			function done() {
				window.clearTimeout(timer);
				removeClass(img, 'ig-img-pending');
				addClass(img, 'ig-img-ready');
			}
			function fail() {
				var note;
				window.clearTimeout(timer);
				removeClass(img, 'ig-img-pending');
				if (img.getAttribute('data-src') && !img.getAttribute('src')) {
					return;
				}
				if (!img.nextSibling || !hasClass(img.nextSibling, 'ig-img-failed')) {
					note = make('span', 'ig-img-failed', { role: 'img', text: img.alt ? 'Image unavailable: ' + img.alt : 'Image unavailable' });
					img.parentNode.insertBefore(note, img.nextSibling);
					img.style.display = 'none';
				}
			}
			on(img, 'load', function () {
				if (img.naturalWidth > 1) {
					done();
				}
			});
			on(img, 'error', fail);
			timer = window.setTimeout(done, CONFIG.imageGraceMs);
		});
	}

	/* =================================================================
	   14  POINTER-RESPONSIVE LIGHT AND TILT
	   Only on fine pointers with hover, and only when motion is
	   allowed. Never needed to read or operate anything.
	   ================================================================= */
	function initPointer() {
		if (!mqHover || !mqHover.matches) {
			return;
		}
		var active = null;

		var move = rafThrottle(function (e) {
			var target, rect, x, y, rx, ry;
			if (!decorationAllowed()) {
				return;
			}
			body.style.setProperty('--ig-mx', e.clientX + 'px');
			body.style.setProperty('--ig-my', e.clientY + 'px');

			target = e.target && e.target.closest ? e.target.closest(CONFIG.lightTargets + ', ' + CONFIG.tiltTargets) : null;
			if (active && active !== target) {
				resetEl(active);
				active = null;
			}
			if (!target) {
				return;
			}
			active = target;
			rect = target.getBoundingClientRect();
			x = (e.clientX - rect.left) / rect.width;
			y = (e.clientY - rect.top) / rect.height;
			target.style.setProperty('--ig-mx', (x * 100).toFixed(1) + '%');
			target.style.setProperty('--ig-my', (y * 100).toFixed(1) + '%');
			if (target.matches && target.matches(CONFIG.tiltTargets)) {
				rx = ((0.5 - y) * CONFIG.tiltMaxDeg * 2).toFixed(2);
				ry = ((x - 0.5) * CONFIG.tiltMaxDeg * 2).toFixed(2);
				target.style.setProperty('--ig-tilt-x', rx + 'deg');
				target.style.setProperty('--ig-tilt-y', ry + 'deg');
			}
		});

		function resetEl(el) {
			el.style.removeProperty('--ig-tilt-x');
			el.style.removeProperty('--ig-tilt-y');
		}

		on(document, 'pointermove', move, { passive: true });
		on(document, 'pointerleave', function () {
			if (active) {
				resetEl(active);
				active = null;
			}
		});
	}

	/* =================================================================
	   15  ANIMATED COUNTERS
	   Counts up to the real value already in the page. The final text
	   is always restored exactly as written (separators included).
	   ================================================================= */
	function initCounters() {
		var nodes = qsa('.ig-stat__value, .ig-mstat__value, [data-ig-count]');
		nodes.forEach(function (el) {
			var original = trim(el.textContent);
			var target = parseInt(original.replace(/[^0-9]/g, ''), 10);
			if (!original || isNaN(target) || /[^0-9,.\s]/.test(original)) {
				return;
			}
			if (!motionAllowed() || target === 0) {
				return;
			}
			el.setAttribute('aria-label', original);
			whenVisible(el, function () {
				var startTime = null;
				var raf = window.requestAnimationFrame;
				if (!raf) {
					return;
				}
				function frame(ts) {
					if (startTime === null) {
						startTime = ts;
					}
					var t = Math.min(1, (ts - startTime) / CONFIG.counterDurationMs);
					var eased = 1 - Math.pow(1 - t, 3);
					if (t < 1) {
						el.textContent = Math.round(target * eased).toLocaleString();
						raf(frame);
					} else {
						el.textContent = original;
					}
				}
				raf(frame);
			});
		});
	}

	/* =================================================================
	   16  AMBIENT LAYER
	   Drifting embers and turning compass rings. Decorative only;
	   removed whenever motion or decoration is unwanted, on narrow
	   screens, and with the data-saver preference.
	   ================================================================= */
	var ambientEls = [];

	function clearAmbient() {
		ambientEls.forEach(function (el) {
			if (el.parentNode) {
				el.parentNode.removeChild(el);
			}
		});
		ambientEls = [];
	}

	function buildAmbient() {
		var layer, rings, i, ember, kinds;
		var saveData = window.navigator && window.navigator.connection && window.navigator.connection.saveData;
		if (!decorationAllowed() || saveData || window.innerWidth < CONFIG.ambientMinWidth || ambientEls.length) {
			return;
		}
		rings = make('div', 'ig-ambient-rings', { 'aria-hidden': 'true' });
		layer = make('div', 'ig-ambient', { 'aria-hidden': 'true' });
		kinds = ['', '', '', 'ig-ember--gihon', 'ig-ember--crimson'];
		for (i = 0; i < CONFIG.emberCount; i++) {
			ember = make('span', 'ig-ember ' + kinds[i % kinds.length]);
			ember.style.setProperty('--ig-x', (4 + Math.random() * 92).toFixed(1) + '%');
			ember.style.setProperty('--ig-size', (2 + Math.random() * 3).toFixed(1) + 'px');
			ember.style.setProperty('--ig-life', (11 + Math.random() * 12).toFixed(1) + 's');
			ember.style.setProperty('--ig-delay', (-Math.random() * 20).toFixed(1) + 's');
			layer.appendChild(ember);
		}
		body.insertBefore(rings, body.firstChild);
		body.insertBefore(layer, body.firstChild);
		ambientEls.push(rings, layer);
	}

	function refreshAmbient() {
		if (!CONFIG.features.ambient) {
			return;
		}
		if (decorationAllowed()) {
			buildAmbient();
		} else {
			clearAmbient();
		}
	}

	/* =================================================================
	   17  PAGE CLASSIFICATION AND BOUGH ACCENT
	   Precedence: explicit marker in the page (data-ig-bough on an
	   element with class ig-bough-marker), then the first infobox type,
	   then the page's categories. No match leaves the neutral accent.
	   Classification only changes presentation, never article data.
	   ================================================================= */
	var currentBough = null;

	function resolveBough() {
		var marker = qs('.mw-parser-output .ig-bough-marker[data-ig-bough]');
		var key, infobox, type, cats, i, j, b;
		if (marker) {
			key = marker.getAttribute('data-ig-bough');
			if (CONFIG.boughs[key]) {
				return key;
			}
		}
		infobox = qs('.mw-parser-output .portable-infobox');
		if (infobox) {
			type = (infobox.className.match(/\btype-([a-z0-9_-]+)/) || [])[1];
			if (type) {
				for (key in CONFIG.boughs) {
					if (Object.prototype.hasOwnProperty.call(CONFIG.boughs, key) && CONFIG.boughs[key].infoboxTypes.indexOf(type) > -1) {
						return key;
					}
				}
			}
		}
		cats = (cfg('wgCategories') || []).map(function (c) {
			return String(c).toLowerCase();
		});
		for (key in CONFIG.boughs) {
			if (Object.prototype.hasOwnProperty.call(CONFIG.boughs, key)) {
				b = CONFIG.boughs[key];
				for (i = 0; i < b.categories.length; i++) {
					for (j = 0; j < cats.length; j++) {
						if (cats[j] === b.categories[i].toLowerCase()) {
							return key;
						}
					}
				}
			}
		}
		return null;
	}

	function labelTabs() {
		var labels = {};
		var key;
		for (key in CONFIG.boughs) {
			if (Object.prototype.hasOwnProperty.call(CONFIG.boughs, key)) {
				labels[CONFIG.boughs[key].label.toLowerCase()] = key;
			}
		}
		qsa('.fandom-community-header__local-navigation .wds-tabs__tab, .fandom-sticky-header .wds-tabs__tab').forEach(function (tab) {
			var label = qs('.wds-tabs__tab-label', tab);
			var text = label ? trim(label.textContent).toLowerCase() : '';
			var k = labels[text];
			if (k) {
				tab.setAttribute('data-ig-bough', k);
				toggleClass(tab, 'ig-active', k === currentBough);
			}
		});
	}

	function initBough() {
		labelTabs();
		if (cfg('wgNamespaceNumber') !== 0 || cfg('wgIsMainPage')) {
			return;
		}
		currentBough = resolveBough();
		if (!currentBough) {
			return;
		}
		addClass(body, 'ig-bough-' + currentBough);
		labelTabs();
		var header = qs('.page-header');
		if (header && !header.getAttribute('data-ig-eyebrow')) {
			header.setAttribute('data-ig-eyebrow', CONFIG.boughs[currentBough].label);
		}
	}

	/* =================================================================
	   18  HEADER SUBTITLE
	   Shows creator-approved text for the current Bough, if any.
	   ================================================================= */
	function initSubtitle() {
		var text = currentBough ? CONFIG.subtitles[currentBough] : '';
		var name = qs('.fandom-community-header__community-name-wrapper') || qs('.fandom-community-header__community-name');
		if (!text || !name || qs('.ig-header-subtitle')) {
			return;
		}
		name.appendChild(make('span', 'ig-header-subtitle', { text: text }));
	}

	/* =================================================================
	   19  ARTICLE CLOSING LINE
	   Fills the {{End}} hook once with approved text; never duplicates.
	   ================================================================= */
	function initClosingLine() {
		var hook = qs('.mw-parser-output .ig-end__line[data-ig-closing]');
		var text;
		if (!hook || trim(hook.textContent)) {
			return;
		}
		text = (currentBough && CONFIG.closingLines[currentBough]) || CONFIG.closingLines.fallback;
		if (text) {
			hook.textContent = text;
		}
	}

	/* =================================================================
	   20  THEME TRANSITION VEIL
	   Plays once when FandomDesktop switches light/dark in place.
	   ================================================================= */
	function initThemeVeil() {
		if (!hasMO) {
			return;
		}
		var veil = make('div', 'ig-theme-veil', { 'aria-hidden': 'true' });
		var lastDark = hasClass(body, 'theme-fandomdesktop-dark');
		body.appendChild(veil);
		new window.MutationObserver(function () {
			var dark = hasClass(body, 'theme-fandomdesktop-dark');
			if (dark === lastDark) {
				return;
			}
			lastDark = dark;
			if (!decorationAllowed()) {
				return;
			}
			removeClass(veil, 'is-playing');
			void veil.offsetWidth;
			addClass(veil, 'is-playing');
			window.setTimeout(function () {
				removeClass(veil, 'is-playing');
			}, 1300);
		}).observe(body, { attributes: true, attributeFilter: ['class'] });
	}

	/* =================================================================
	   21  ASSET FALLBACK DETECTION
	   If a site image is missing or fails, the CSS switches to its
	   typographic or painted fallback.
	   ================================================================= */
	function initAssets() {
		var base = (cfg('wgArticlePath') || '/wiki/$1').replace('$1', 'Special:FilePath/');
		var cls;
		for (cls in CONFIG.assets) {
			if (Object.prototype.hasOwnProperty.call(CONFIG.assets, cls)) {
				(function (className, file) {
					var probe = new window.Image();
					probe.onerror = function () {
						addClass(body, className);
					};
					probe.src = base + encodeURIComponent(file.replace(/ /g, '_'));
				}(cls, CONFIG.assets[cls]));
			}
		}
	}

	/* =================================================================
	   22  IDLE DIMMING AND HIDDEN-TAB PAUSE
	   ================================================================= */
	function initIdle() {
		var timer = null;
		function wake() {
			removeClass(body, 'ig-idle');
			window.clearTimeout(timer);
			timer = window.setTimeout(function () {
				addClass(body, 'ig-idle');
			}, CONFIG.idleAfterMs);
		}
		var throttledWake = rafThrottle(wake);
		['pointermove', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach(function (t) {
			on(window, t, throttledWake, { passive: true });
		});
		wake();
	}

	function initHiddenPause() {
		on(document, 'visibilitychange', function () {
			toggleClass(body, 'ig-hidden', document.hidden);
		});
	}

	/* =================================================================
	   23  CONTENTS TRACKING
	   Highlights the table-of-contents entry for the section in view.
	   ================================================================= */
	function initTocTrack() {
		var toc = qs('.mw-parser-output .toc, .mw-parser-output #toc');
		var map = {};
		var headings;
		if (!toc || !hasIO) {
			return;
		}
		qsa('a[href^="#"]', toc).forEach(function (a) {
			map[decodeURIComponent(a.getAttribute('href').slice(1))] = a;
		});
		headings = qsa('.mw-parser-output .mw-headline[id]').filter(function (h) {
			return map[h.id];
		});
		if (!headings.length) {
			return;
		}
		var current = null;
		var io = new window.IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					if (current) {
						removeClass(current, 'ig-toc-current');
					}
					current = map[entry.target.id];
					addClass(current, 'ig-toc-current');
				}
			});
		}, { rootMargin: '-10% 0px -75% 0px' });
		headings.forEach(function (h) {
			io.observe(h);
		});
	}

	/* =================================================================
	   99  START
	   Each feature runs in its own try block so one failure cannot stop
	   the others.
	   ================================================================= */
	function run(name, fn) {
		if (CONFIG.features[name] === false) {
			return;
		}
		try {
			fn();
		} catch (e) {
			if (window.console && window.console.warn) {
				window.console.warn('[Igdrasyl] ' + name + ' could not start:', e);
			}
		}
	}

	function start() {
		addClass(body, 'ig-js');
		run('dock', loadPrefs);
		run('bough', initBough);
		run('subtitle', initSubtitle);
		run('closingLine', initClosingLine);
		run('toolbar', initToolbar);
		run('toTop', initScrollControls);
		run('permalinks', initPermalinks);
		run('spoilers', initSpoilers);
		run('navboxes', initNavboxes);
		run('tableFilter', initTableFilter);
		run('codeCopy', initCodeCopy);
		run('dock', initDock);
		run('floatGuard', initFloatGuard);
		run('imageArrival', initImageArrival);
		run('reveal', initReveal);
		run('pointer', initPointer);
		run('counters', initCounters);
		run('ambient', refreshAmbient);
		run('themeVeil', initThemeVeil);
		run('assets', initAssets);
		run('idle', initIdle);
		run('idle', initHiddenPause);
		run('tocTrack', initTocTrack);
		if (mqReduce && mqReduce.addEventListener) {
			mqReduce.addEventListener('change', refreshAmbient);
		}
	}

	if (!document.body.classList || !Array.prototype.forEach || !Element.prototype.closest) {
		return;
	}

	$(start);
}(window, document, window.jQuery, window.mw));