(function () {
	'use strict';
	if (window.navButtonGlowLoaded) return;
	window.navButtonGlowLoaded = true;

	var SKIP = /navButton-(Rays_for|Kannonbiraki)/;
	var SHIFT = 7;

	function clamp(v) {
		return v < 0 ? 0 : v > 1 ? 1 : v;
	}

	function findTarget(icon) {
		var custom = icon.closest('.nb-glow-target');
		if (custom) return custom;
		var link = icon.closest('a');
		if (link && link.firstElementChild && link.firstElementChild.contains(icon)) {
			return link.firstElementChild;
		}
		return icon.parentElement;
	}

	function bind(target) {
		if (!target || target.classList.contains('nb-glow')) return;
		target.classList.add('nb-glow');
		if (getComputedStyle(target).position === 'static') {
			target.style.position = 'relative';
		}
		var rgb = getComputedStyle(target).backgroundImage.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
		if (rgb) target.style.setProperty('--nb-glow-rgb', rgb[1] + ', ' + rgb[2] + ', ' + rgb[3]);

		var frame = 0;
		var lastEvent = null;

		function update() {
			frame = 0;
			var r = target.getBoundingClientRect();
			var x = clamp((lastEvent.clientX - r.left) / r.width);
			var y = clamp((lastEvent.clientY - r.top) / r.height);
			var dx = (x - 0.5) * 2;
			var dy = (y - 0.5) * 2;
			var focus = Math.min(1, Math.sqrt(dx * dx + dy * dy) / Math.SQRT2 * 1.2);

			target.style.setProperty('--nb-x', (x * 100).toFixed(1) + '%');
			target.style.setProperty('--nb-y', (y * 100).toFixed(1) + '%');
			target.style.setProperty('--nb-dx', (dx * SHIFT).toFixed(1) + 'px');
			target.style.setProperty('--nb-dy', (dy * SHIFT).toFixed(1) + 'px');
			target.style.setProperty('--nb-focus', focus.toFixed(3));
		}

		target.addEventListener('pointerenter', function (e) {
			if (e.pointerType === 'touch') return;
			target.classList.add('nb-glow--active');
		});
		target.addEventListener('pointermove', function (e) {
			if (e.pointerType === 'touch') return;
			lastEvent = e;
			if (!frame) frame = requestAnimationFrame(update);
		});
		target.addEventListener('pointerleave', function () {
			target.classList.remove('nb-glow--active');
		});
	}


	function init() {
		var icons = document.querySelectorAll('[class*="navButton-"]');
		for (var i = 0; i < icons.length; i++) {
			if (SKIP.test(icons[i].className)) continue;
			bind(findTarget(icons[i]));
		}
	}

	$(init);
	mw.hook('wikipage.content').add(init);
})();

(function () {
	'use strict';
	if (window.tierListSearchLoaded) return;
	window.tierListSearchLoaded = true;

	function normalize(s) {
		return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
	}

	function unitName(item) {
		var link = item.querySelector('a[href*="/wiki/"]');
		if (!link) return '';
		var page = link.getAttribute('href').split('/wiki/')[1] || '';
		return normalize(decodeURIComponent(page.split('#')[0]).replace(/_/g, ' '));
	}

	function init() {
		var root = document;
		var lists = root.querySelectorAll('.tierList_container');
		if (!lists.length || root.querySelector('.tl-search')) return;

		var items = [];
		var rows = root.querySelectorAll('.tierList_containerItem');
		for (var i = 0; i < rows.length; i++) {
			var kids = rows[i].querySelector('.tierList_containerItem__container').children;
			for (var j = 0; j < kids.length; j++) {
				if (kids[j].classList.contains('tierList_item')) continue;
				items.push({ el: kids[j], row: rows[i], name: unitName(kids[j]) });
			}
		}

		var box = document.createElement('div');
		box.className = 'tl-search';
		box.innerHTML =
			'<input class="tl-search__input" type="search" placeholder="Search units...  ( / )" aria-label="Search units in the tier list" autocomplete="off">' +
			'<span class="tl-search__count" aria-live="polite"></span>';
		var input = box.firstChild;
		var count = box.lastChild;

		var anchor = lists[0].closest('.portable-infobox') || lists[0];
		anchor.parentNode.insertBefore(box, anchor);

		function filter() {
			var q = normalize(input.value);
			var hits = 0;
			var rowHits = [];
			for (var i = 0; i < items.length; i++) {
				var match = !q || items[i].name.indexOf(q) !== -1;
				items[i].el.classList.toggle('tl-dim', !match);
				items[i].el.classList.toggle('tl-hit', !!q && match);
				if (match) {
					hits++;
					rowHits.push(items[i].row);
				}
			}
			for (var r = 0; r < rows.length; r++) {
				rows[r].classList.toggle('tl-row-empty', !!q && rowHits.indexOf(rows[r]) === -1);
			}
			box.classList.toggle('tl-search--active', !!q);
			count.textContent = q ? hits + (hits === 1 ? ' match' : ' matches') : '';
		}

		input.addEventListener('input', filter);
		input.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				input.value = '';
				filter();
				input.blur();
			}
		});
		document.addEventListener('keydown', function (e) {
			var tag = (document.activeElement || {}).tagName;
			if (e.key !== '/' || tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable) return;
			e.preventDefault();
			input.focus();
		});
	}

	$(init);
	mw.hook('wikipage.content').add(init);
})();
/* 5. Game Modes page
 * Turns the .gm page (User:You.rayn/Modes for now) into a mode picker with an
 * in-game style stage select: acts on the left, the stage in the middle and
 * worlds on the right. Also adds the "Where do I farm this?" search and links
 * like #Raids/Sacred_Planet/4 that open a specific stage.
 * Without JS the page still reads top to bottom as plain sections.
 */
(function () {
	'use strict';
	if (window.gameModesLoaded) return;
	window.gameModesLoaded = true;

	var MAX_RESULTS = 40;
	var root, modes = [], index = [];

	function toArray(list) {
		return Array.prototype.slice.call(list);
	}

	function el(tag, cls, text) {
		var node = document.createElement(tag);
		if (cls) node.className = cls;
		if (text) node.textContent = text;
		return node;
	}

	function urlName(text) {
		return text.replace(/ /g, '_');
	}

	function normalize(text) {
		return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
	}

	// Hidden worlds never get seen by Fandom's lazy loader, so load them here
	function loadImages(node) {
		toArray(node.querySelectorAll('img[data-src]')).forEach(function (img) {
			img.src = img.getAttribute('data-src');
			img.removeAttribute('data-src');
			img.classList.remove('lazyload');
		});
	}

	function imageUrl(node) {
		var img = node && node.querySelector('img');
		return img ? (img.getAttribute('data-src') || img.getAttribute('src')) : '';
	}

	/* ---- one mode ---- */

	function setupMode(panel) {
		var mode = {
			panel: panel,
			id: panel.getAttribute('data-mode'),
			name: panel.getAttribute('data-name'),
			card: root.querySelector('.gm-card[data-mode="' + panel.getAttribute('data-mode') + '"]'),
			worlds: toArray(panel.querySelectorAll('.gm-world'))
		};
		modes.push(mode);
		if (!mode.worlds.length) return;

		var select = el('div', 'gm-select');
		var actsCol = el('div', 'gm-col gm-col--acts');
		actsCol.appendChild(el('div', 'gm-col__title', 'Acts'));
		mode.actList = actsCol.appendChild(el('div', 'gm-actlist'));
		var stage = el('div', 'gm-stage');
		var worldsCol = el('div', 'gm-col gm-col--worlds');
		worldsCol.appendChild(el('div', 'gm-col__title', 'Select World'));
		var worldList = worldsCol.appendChild(el('div', 'gm-worldlist'));

		var holder = panel.querySelector('.gm-worlds');
		holder.parentNode.insertBefore(select, holder);
		stage.appendChild(holder);
		select.appendChild(actsCol);
		select.appendChild(stage);
		select.appendChild(worldsCol);
		mode.select = select;

		mode.buttons = mode.worlds.map(function (world, i) {
			var button = el('button', 'gm-wbtn');
			button.type = 'button';
			var map = imageUrl(world.querySelector('.gm-world__map'));
			if (map) button.style.backgroundImage = 'url("' + map + '")';
			button.appendChild(el('span', 'gm-wbtn__name', world.getAttribute('data-name')));
			var acts = world.querySelectorAll('.gm-act').length;
			button.appendChild(el('span', 'gm-wbtn__meta', acts ? acts + ' acts' : 'Overview'));
			if (world.hasAttribute('data-removed')) {
				button.classList.add('is-removed');
				button.appendChild(el('span', 'gm-wbtn__flag', 'Removed'));
			}
			button.addEventListener('click', function () {
				pick(mode, i);
			});
			worldList.appendChild(button);
			return button;
		});
	}

	function defaultWorld(mode) {
		return mode.panel.getAttribute('data-newest') === 'last' ? mode.worlds.length - 1 : 0;
	}

	// Selects a world (and act) inside a mode
	function pick(mode, worldIndex, actNumber, keepHash) {
		var world = mode.worlds[worldIndex];
		if (!world) return;
		mode.current = worldIndex;
		mode.worlds.forEach(function (w, i) {
			w.classList.toggle('is-current', i === worldIndex);
			mode.buttons[i].classList.toggle('is-current', i === worldIndex);
		});
		loadImages(world);

		var acts = toArray(world.querySelectorAll('.gm-act'));
		mode.select.classList.toggle('gm-select--noacts', !acts.length);
		mode.actList.textContent = '';
		var chosen = acts.filter(function (a) { return +a.getAttribute('data-act') === +actNumber; })[0] || acts[acts.length - 1];
		acts.forEach(function (act) {
			var button = el('button', 'gm-abtn');
			button.type = 'button';
			button.appendChild(el('span', 'gm-abtn__no', act.getAttribute('data-act')));
			button.appendChild(el('span', 'gm-abtn__title', act.getAttribute('data-title')));
			button.addEventListener('click', function () {
				pick(mode, worldIndex, act.getAttribute('data-act'));
			});
			act.button = button;
			mode.actList.appendChild(button);
		});
		acts.forEach(function (act) {
			act.classList.toggle('is-current', act === chosen);
			act.button.classList.toggle('is-current', act === chosen);
		});
		if (!keepHash) setHash(mode, world, chosen);
	}

	function showMode(mode, scroll) {
		modes.forEach(function (m) {
			m.panel.classList.toggle('is-current', m === mode);
			if (m.card) m.card.classList.toggle('is-current', m === mode);
		});
		var info = mode.panel.querySelector('.gm-info');
		if (info) loadImages(info);
		if (mode.worlds.length && mode.current === undefined) pick(mode, defaultWorld(mode), null, true);
		if (scroll) mode.panel.scrollIntoView({behavior: 'smooth', block: 'start'});
	}

	/* ---- links like #Raids/Sacred_Planet/4 ---- */

	function setHash(mode, world, act) {
		var hash = '#' + urlName(mode.name);
		if (world) hash += '/' + urlName(world.getAttribute('data-name'));
		if (act) hash += '/' + act.getAttribute('data-act');
		if (window.history && history.replaceState) history.replaceState(null, '', hash);
	}

	function openFromHash() {
		var parts = decodeURIComponent(location.hash.slice(1)).split('/');
		var key = parts[0].replace(/_/g, ' ').toLowerCase().replace(/^gm-/, '');
		var mode = modes.filter(function (m) {
			return m.name.toLowerCase() === key || m.id === key;
		})[0];
		if (!mode) return false;
		showMode(mode);
		if (parts[1] && mode.worlds.length) {
			var name = parts[1].replace(/_/g, ' ');
			var worldIndex = mode.worlds.map(function (w) { return w.getAttribute('data-name'); }).indexOf(name);
			if (worldIndex !== -1) pick(mode, worldIndex, parts[2], true);
		}
		return true;
	}

	/* ---- "Where do I farm this?" ---- */

	function textOf(node) {
		var bits = [node.textContent];
		toArray(node.querySelectorAll('img[alt], a[title]')).forEach(function (n) {
			bits.push(n.getAttribute('alt') || n.getAttribute('title'));
		});
		return bits.join(' ');
	}

	function addToIndex(mode, worldIndex, act, kind, node) {
		// Join the pieces with spaces ("Quirk Amplifier 2-3x"), and drop the file
		// names that missing images leave behind as text
		var label = toArray(node.childNodes).map(function (n) {
			return n.textContent.trim();
		}).filter(Boolean).join(' ').replace(/File:\S+?\.(png|gif|jpe?g|webp)/gi, '').replace(/\s+/g, ' ').trim();
		if (!label) {
			var img = node.querySelector('img[alt]');
			label = img ? img.getAttribute('alt') : '';
		}
		if (!label) return;
		index.push({mode: mode, world: worldIndex, act: act, kind: kind, label: label, node: node, text: normalize(textOf(node))});
	}

	function buildIndex() {
		modes.forEach(function (mode) {
			mode.worlds.forEach(function (world, w) {
				toArray(world.querySelectorAll('.gm-act')).forEach(function (act) {
					var n = act.getAttribute('data-act');
					addToIndex(mode, w, n, 'Boss', act.querySelector('.gm-boss__name'));
					toArray(act.querySelectorAll('.gm-reward')).forEach(function (r) { addToIndex(mode, w, n, 'Drop', r); });
				});
				toArray(world.querySelectorAll('.gm-world__rewards .gm-reward, .gm-world__meta .gm-meta')).forEach(function (r) {
					addToIndex(mode, w, null, r.classList.contains('gm-meta') ? 'Info' : 'Drop', r);
				});
				// Shops, clear rewards, dungeon drops and so on live in dropdowns
				toArray(world.querySelectorAll('.gm-drop')).forEach(function (extra) {
					var kind = extra.firstElementChild.firstChild.textContent;
					toArray(extra.querySelectorAll('li, tr')).forEach(function (row) {
						if (!row.querySelector('th')) addToIndex(mode, w, null, kind, row);
					});
				});
			});
		});
	}

	function buildSearch() {
		var slot = root.querySelector('.gm-search-slot');
		if (!slot) return;
		var box = el('div', 'gm-search');
		box.innerHTML = '<span class="gm-search__label">Where do I farm this?</span>' +
			'<input class="gm-search__input" type="search" placeholder="Item, unit or boss: Mage Mark, Spider, Getu..." aria-label="Search drops, units and bosses" autocomplete="off">' +
			'<div class="gm-results" role="listbox" hidden></div>';
		slot.appendChild(box);
		var input = box.querySelector('input');
		var list = box.querySelector('.gm-results');

		function run() {
			var q = normalize(input.value);
			list.textContent = '';
			if (q.length < 2) {
				list.hidden = true;
				return;
			}
			var hits = index.filter(function (item) { return item.text.indexOf(q) !== -1; });
			list.hidden = false;
			if (!hits.length) {
				list.appendChild(el('div', 'gm-results__empty', 'Nothing drops that yet, or it isn\'t documented.'));
				return;
			}
			list.appendChild(el('div', 'gm-results__count', hits.length + (hits.length === 1 ? ' place' : ' places')));
			hits.slice(0, MAX_RESULTS).forEach(function (hit) {
				var row = el('button', 'gm-hit');
				row.type = 'button';
				row.appendChild(el('span', 'gm-hit__kind', hit.kind));
				row.appendChild(el('span', 'gm-hit__label', hit.label));
				var world = hit.mode.worlds[hit.world].getAttribute('data-name');
				row.appendChild(el('span', 'gm-hit__where', hit.mode.name + ' › ' + world + (hit.act ? ' › Act ' + hit.act : '')));
				row.addEventListener('click', function () {
					list.hidden = true;
					showMode(hit.mode);
					pick(hit.mode, hit.world, hit.act);
					var target = hit.node;
					revealDrops(target);
					hit.mode.select.scrollIntoView({behavior: 'smooth', block: 'start'});
					target.classList.remove('gm-flash');
					void target.offsetWidth;
					target.classList.add('gm-flash');
				});
				list.appendChild(row);
			});
		}

		input.addEventListener('input', run);
		input.addEventListener('focus', run);
		input.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				input.value = '';
				run();
				input.blur();
			}
		});
		document.addEventListener('click', function (e) {
			if (!box.contains(e.target)) list.hidden = true;
		});
	}

	/* ---- dropdowns ---- */

	function setDrop(drop, open) {
		drop.classList.toggle('is-open', open);
		drop.firstElementChild.setAttribute('aria-expanded', open ? 'true' : 'false');
		if (open) loadImages(drop);
	}

	function setupDrops() {
		toArray(root.querySelectorAll('.gm-drop')).forEach(function (drop) {
			var head = drop.firstElementChild;
			head.setAttribute('role', 'button');
			head.setAttribute('tabindex', '0');
			setDrop(drop, drop.hasAttribute('data-open'));
			head.addEventListener('click', function () {
				setDrop(drop, !drop.classList.contains('is-open'));
			});
			head.addEventListener('keydown', function (e) {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					setDrop(drop, !drop.classList.contains('is-open'));
				}
			});
		});
	}

	// Opens every dropdown around a node, so search results inside one are visible
	function revealDrops(node) {
		for (var n = node; n && n !== root; n = n.parentNode) {
			if (n.classList && n.classList.contains('gm-drop')) setDrop(n, true);
		}
	}

	/* ---- start ---- */

	function init() {
		root = document.querySelector('.gm:not(.gm--ready)');
		if (!root) return;
		root.classList.add('gm--ready');
		loadImages(root.querySelector('.gm-picker') || root);
		toArray(root.querySelectorAll('.gm-mode')).forEach(setupMode);
		setupDrops();
		modes.forEach(function (mode) {
			if (!mode.card) return;
			mode.card.addEventListener('click', function (e) {
				e.preventDefault();
				showMode(mode, true);
				if (mode.worlds.length) pick(mode, mode.current, null);
				else setHash(mode);
			});
		});
		buildIndex();
		buildSearch();
		if (!openFromHash() && modes.length) showMode(modes[0]);
	}

	$(init);
	mw.hook('wikipage.content').add(init);
})();
/* END 5. Game Modes page */