/*
=====================================================================
  MediaWiki:Common.js
  Site script for the archive. One self-contained module (ES5), no
  external requests. Every feature can be switched in AU.config and
  every feature fails safe: if it cannot run, the page reads exactly
  as it would without the script.

  CONTENTS
    00  Guard, configuration and data maps
    01  Utilities (storage, clipboard, toast, focus trap, motion)
    02  Reader preferences and dock ............. feature 10
    03  Classification and accent ............... feature 17
    04  Header subtitle and closing line ........ features 18, 19
    05  Theme transition ........................ feature 20
    06  Asset fallback detection ................ feature 21
    07  Skip link, back-to-top, reading progress  features 03, 04
    08  Section permalinks ...................... feature 05
    09  Spoiler disclosure ...................... feature 06
    10  Navbox enhancement ...................... feature 07
    11  Searchable tables and table wrappers .... features 08, 12
    12  Code copy ............................... feature 09
    13  Scroll reveal and text effects .......... features 11, 22
    14  Float guard ............................. feature 12
    15  Image arrival ........................... feature 13
    16  Pointer lighting and tilt ............... feature 14
    17  Animated counters ....................... feature 15
    18  Ambient layer and idle dimming .......... features 16, 22
    19  Tabs (.au-tabs) ......................... (component)
    20  Editorial toolbar, header toolkit, page dialog and
        quick image uploader ..................... features 01, 02
    21  Start-up
=====================================================================
*/
/* jshint esversion: 5, browser: true */
/* global mw, jQuery */
(function (window, document, $, mw) {
	'use strict';

	/* ================================================================
	   00  GUARD, CONFIGURATION AND DATA MAPS
	   ================================================================ */
	if (window.AU && window.AU.loaded) {
		return;
	}
	var AU = window.AU = window.AU || {};
	AU.loaded = true;
	AU.version = '1.0.0';

	AU.config = {
		features: {
			toolbar: true,          /* 01 */
			headerTools: true,      /* 01 header toolkit: new page, navigation, uploads */
			createDialog: true,     /* 02 */
			backToTop: true,        /* 03 */
			progress: true,         /* 04 */
			permalinks: true,       /* 05 */
			spoilers: true,         /* 06 */
			navboxes: true,         /* 07 */
			tableFilter: true,      /* 08 */
			codeCopy: true,         /* 09 */
			dock: true,             /* 10 */
			reveal: true,           /* 11 */
			floatGuard: true,       /* 12 */
			imageArrival: true,     /* 13 */
			pointer: true,          /* 14 */
			counters: true,         /* 15 */
			ambient: false,         /* 16 */
			classify: true,         /* 17 */
			subtitle: false,        /* 18 */
			closingLine: false,     /* 19 */
			themeFlash: true,       /* 20 */
			assets: true,           /* 21 */
			textEffects: true,      /* 22 */
			idle: false             /* 22 */
		},
		/* Section keys follow the order of the four navigation tabs */
		navKeys: ['world', 'life', 'cosmos', 'society'],
		sectionByFamily: {
			geographical: 'world',
			historical: 'world',
			biographical: 'life',
			biological: 'life',
			phenomena: 'life',
			scientific: 'life',
			cosmic: 'cosmos',
			supernatural: 'cosmos',
			institutional: 'society',
			social: 'society',
			material: 'society'
		},
		familyLabels: {
			biographical: 'Individuals',
			biological: 'Life and biology',
			geographical: 'Geography',
			historical: 'History',
			phenomena: 'Powers and phenomena',
			scientific: 'Science and technology',
			cosmic: 'Cosmos',
			supernatural: 'Supernatural',
			institutional: 'Institutions',
			social: 'Society and culture',
			material: 'Objects'
		},
		/* Infobox type -> family (mirrors Infoboxes.css) */
		familyByInfobox: {
			'individual': 'biographical',
			'species': 'biological',
			'country': 'geographical',
			'city': 'geographical',
			'territory': 'geographical',
			'location': 'geographical',
			'realm': 'supernatural',
			'world': 'cosmic',
			'organization': 'institutional',
			'event': 'historical',
			'era': 'historical',
			'phenomenon': 'phenomena',
			'force': 'supernatural',
			'deity': 'supernatural',
			'pantheon': 'supernatural',
			'artifact': 'material',
			'material': 'material',
			'mantle': 'biographical',
			'family': 'biographical',
			'concept': 'social'
		},
		/* Category -> family (mirrors the category tree) */
		familyByCategory: {
			'Individuals': 'biographical',
			'Individuals by species': 'biographical',
			'Individuals by nationality': 'biographical',
			'Individuals by occupation': 'biographical',
			'Individuals by affiliation': 'biographical',
			'Individuals by biological classification': 'biographical',
			'Individuals by status': 'biographical',
			'Baseline humans': 'biographical',
			'Metahumans': 'biographical',
			'Mutants': 'biographical',
			'Mutates': 'biographical',
			'Augmented humans': 'biographical',
			'Mantles': 'biographical',
			'Families': 'biographical',
			'Life and biology': 'biological',
			'Species': 'biological',
			'Human-derived populations': 'biological',
			'Terrestrial species': 'biological',
			'Extraterrestrial species': 'biological',
			'Supernatural species': 'biological',
			'Synthetic life': 'biological',
			'Symbiotic life': 'biological',
			'Biological phenomena': 'biological',
			'Geography': 'geographical',
			'Earth': 'geographical',
			'Geographical spheres': 'geographical',
			'Continents': 'geographical',
			'Geographical regions': 'geographical',
			'Oceans and seas': 'geographical',
			'Sovereign countries': 'geographical',
			'Conventional countries': 'geographical',
			'Concealed countries': 'geographical',
			'Underwater countries': 'geographical',
			'Subterranean countries': 'geographical',
			'Countries of the Occidental Sphere': 'geographical',
			'Countries of Abya Yala': 'geographical',
			'Countries of Anahuac': 'geographical',
			'Countries of Antilles': 'geographical',
			'Countries of Borealis': 'geographical',
			'Countries of the Meridian Sphere': 'geographical',
			'Countries of Alkebulan': 'geographical',
			'Countries of Europa': 'geographical',
			'Countries of Mashriq': 'geographical',
			'Countries of the Oriental Sphere': 'geographical',
			'Countries of Bhārat': 'geographical',
			'Countries of Oceania': 'geographical',
			'Countries of Sinica': 'geographical',
			'Territories and special jurisdictions': 'geographical',
			'Cities and settlements': 'geographical',
			'Extraordinary locations': 'geographical',
			'Realms': 'supernatural',
			'Divine realms': 'supernatural',
			'Elemental realms': 'supernatural',
			'Spatial realms': 'supernatural',
			'Afterlife realms': 'supernatural',
			'Dream realms': 'supernatural',
			'Planets and worlds': 'cosmic',
			'History': 'historical',
			'Historical eras': 'historical',
			'Historical events': 'historical',
			'Conflicts': 'historical',
			'Disasters': 'historical',
			'Treaties': 'historical',
			'Timelines': 'historical',
			'Powers and phenomena': 'phenomena',
			'Power systems': 'phenomena',
			'Cosmic forces': 'phenomena',
			'Emotional Spectrum': 'phenomena',
			'Internal energy': 'phenomena',
			'Psionics': 'phenomena',
			'Dimensional energy': 'phenomena',
			'Classifications': 'phenomena',
			'Cosmos': 'cosmic',
			'Cosmic entities': 'cosmic',
			'Cosmic Abstracts': 'cosmic',
			'Endless': 'cosmic',
			'Celestials': 'cosmic',
			'Cosmic observers': 'cosmic',
			'Interstellar powers': 'cosmic',
			'Cosmic artifacts': 'cosmic',
			'Supernatural': 'supernatural',
			'Magic': 'supernatural',
			'Magical disciplines': 'supernatural',
			'Mystical institutions': 'supernatural',
			'Divine civilizations and pantheons': 'supernatural',
			'Deities': 'supernatural',
			'Elemental Network': 'supernatural',
			'Elemental forces': 'supernatural',
			'Parliaments': 'supernatural',
			'Souls and the afterlife': 'supernatural',
			'Science and technology': 'scientific',
			'Extraordinary materials': 'scientific',
			'Technologies': 'scientific',
			'Artificial intelligence': 'scientific',
			'Cybernetics': 'scientific',
			'Spatial engineering': 'scientific',
			'Energy technology': 'scientific',
			'Powered armor': 'scientific',
			'Scientific disciplines': 'scientific',
			'Institutions': 'institutional',
			'International and governmental organizations': 'institutional',
			'Intelligence and security agencies': 'institutional',
			'Extraordinary teams and units': 'institutional',
			'Scientific institutions': 'institutional',
			'Corporations': 'institutional',
			'Clandestine and criminal organizations': 'institutional',
			'Media organizations': 'institutional',
			'Correctional and medical institutions': 'institutional',
			'Society and culture': 'social',
			'Law and civil rights': 'social',
			'Languages': 'social',
			'Religions and beliefs': 'social',
			'Culture': 'social',
			'Objects': 'material',
			'Artifacts': 'material',
			'Mystical artifacts': 'material',
			'Equipment': 'material',
			'Weapons': 'material',
			'Armor': 'material',
			'Vehicles': 'material',
			'Documents': 'material'
		},
		/* Infobox types offered by the page dialog: [type, template, fields] */
		pageTypes: [
			{ template: 'Individual', fields: ['title', 'image', 'caption', 'full_name', 'native_name', 'codename', 'aliases', 'titles', 'status', 'species', 'subspecies', 'lineage', 'bio_class', 'meta_class', 'phys_class', 'gender', 'birth_date', 'birth_place', 'age', 'death_date', 'death_place', 'age_at_death', 'nationality', 'citizenship', 'ethnicity', 'homeland', 'residence', 'religion', 'languages', 'height', 'weight', 'hair', 'eyes', 'complexion', 'features', 'occupation', 'education', 'relatives', 'marital_status', 'partner', 'children', 'affiliation', 'former_affiliation', 'rank', 'position', 'mantle', 'ability_origin', 'power_source', 'power_class', 'mutant_class', 'magnitude', 'base', 'threat', 'threat_by', 'threat_date', 'confidence', 'variant'] },
			{ template: 'Species', fields: ['title', 'image', 'caption', 'name_native', 'classification', 'subspecies', 'origin', 'homeworld', 'lifespan', 'avg_height', 'avg_weight', 'capabilities', 'limitations', 'environment', 'population', 'population_date', 'distribution', 'civilizations', 'variant'] },
			{ template: 'Country', fields: ['title', 'flag', 'flag_caption', 'arms', 'arms_caption', 'map', 'map_caption', 'official_name', 'native_name', 'motto', 'anthem', 'demonym', 'sphere', 'continent', 'region', 'capital', 'largest_city', 'area', 'government', 'head_state', 'head_government', 'languages', 'currency', 'population', 'population_date', 'country_class', 'established', 'sovereign_status', 'recognition', 'country_class', 'variant'] },
			{ template: 'City', fields: ['title', 'image', 'caption', 'official_name', 'nicknames', 'demonym', 'country', 'division', 'region', 'founded', 'leader', 'population', 'metro_population', 'population_date', 'area', 'time_zone', 'variant'] },
			{ template: 'Territory', fields: ['title', 'image', 'caption', 'official_name', 'administering_country', 'territory_class', 'legal_status', 'sphere', 'continent', 'region', 'capital', 'population', 'population_date', 'area', 'variant'] },
			{ template: 'Location', fields: ['title', 'image', 'caption', 'location_class', 'status', 'discovered', 'country', 'region', 'environment', 'access', 'controlled_by', 'variant'] },
			{ template: 'Realm', fields: ['title', 'image', 'caption', 'realm_class', 'conditions', 'access', 'connections', 'inhabitants', 'rulers', 'associated_force', 'variant'] },
			{ template: 'World', fields: ['title', 'image', 'caption', 'world_class', 'status', 'system', 'satellites', 'civilizations', 'government', 'population', 'population_date', 'variant'] },
			{ template: 'Organization', fields: ['title', 'emblem', 'emblem_caption', 'image', 'caption', 'official_name', 'acronym', 'alt_names', 'motto', 'classification', 'status', 'founded', 'founder', 'founding_authority', 'dissolved', 'predecessor', 'successor', 'headquarters', 'jurisdiction', 'leader', 'parent', 'subsidiaries', 'affiliations', 'variant'] },
			{ template: 'Event', fields: ['title', 'image', 'caption', 'official_name', 'alt_names', 'event_class', 'start_date', 'end_date', 'duration', 'location', 'participants', 'principal_figures', 'outcome', 'associated_conflicts', 'preceded_by', 'followed_by', 'variant'] },
			{ template: 'Era', fields: ['title', 'image', 'caption', 'period', 'start_date', 'end_date', 'preceded_by', 'followed_by', 'overlaps', 'defining_developments', 'variant'] },
			{ template: 'Phenomenon', fields: ['title', 'image', 'caption', 'phenomenon_class', 'nature', 'origin', 'discovered', 'mechanism', 'manifestation', 'dependencies', 'limitations', 'applications', 'associated', 'variant'] },
			{ template: 'Elemental Force', fields: ['title', 'image', 'caption', 'alt_names', 'domain', 'governing_collective', 'avatars', 'elementals', 'realm', 'related_forces', 'variant'] },
			{ template: 'Deity', fields: ['title', 'image', 'caption', 'divine_order', 'pantheon', 'domains', 'titles', 'status', 'parents', 'consorts', 'children', 'realm', 'worshipped_in', 'variant'] },
			{ template: 'Pantheon', fields: ['title', 'image', 'caption', 'realm', 'terrestrial_association', 'ancestry', 'ruler', 'members', 'afterlife', 'variant'] },
			{ template: 'Artifact', fields: ['title', 'image', 'caption', 'designation', 'artifact_class', 'origin', 'creator', 'composition', 'mechanism', 'function', 'owner', 'operators', 'status', 'location', 'variant'] },
			{ template: 'Material', fields: ['title', 'image', 'caption', 'symbol', 'material_class', 'origin', 'deposits', 'properties', 'applications', 'variants', 'limitations', 'variant'] },
			{ template: 'Mantle', fields: ['title', 'image', 'caption', 'first_bearer', 'current_bearer', 'bearers', 'origin', 'associated', 'variant'] },
			{ template: 'Family', fields: ['title', 'image', 'caption', 'progenitor', 'lineage', 'heritable_traits', 'members', 'seat', 'titles', 'variant'] },
			{ template: 'Concept', fields: ['title', 'image', 'caption', 'concept_class', 'jurisdiction', 'established', 'adherents', 'related', 'variant'] }
		],
		/* Texts for features 18 and 19: empty until approved */
		subtitles: {},
		closingLines: {},
		/* Assets probed by feature 21: custom property -> file */
		assets: {
			'--au-asset-emblem': 'Emblem.png',
			'--au-asset-portrait': 'Portrait Placeholder.png',
			'--au-asset-landscape': 'Landscape Placeholder.png'
		},
		/* Namespaces where the editorial toolbar appears */
		toolbarNamespaces: [4, 8, 10, 14],
		backToTopOffset: 600,
		imageTimeout: 2500,
		revealFailsafe: 6000,
		idleDelay: 45000,
		storagePrefix: 'au:prefs:'
	};

	var C = AU.config;
	var F = C.features;
	var FAMILIES = ['biographical', 'biological', 'geographical', 'institutional', 'historical', 'scientific',
		'supernatural', 'cosmic', 'phenomena', 'material', 'social', 'neutral'];

	/* ================================================================
	   01  UTILITIES
	   ================================================================ */
	function each(list, fn) {
		var i;
		if (!list) {
			return;
		}
		for (i = 0; i < list.length; i++) {
			fn(list[i], i);
		}
	}

	function qsa(sel, root) {
		return (root || document).querySelectorAll(sel);
	}

	function el(tag, attrs, text) {
		var node = document.createElement(tag);
		var k;
		if (attrs) {
			for (k in attrs) {
				if (Object.prototype.hasOwnProperty.call(attrs, k)) {
					if (k === 'className') {
						node.className = attrs[k];
					} else {
						node.setAttribute(k, attrs[k]);
					}
				}
			}
		}
		if (text !== undefined && text !== null) {
			node.appendChild(document.createTextNode(text));
		}
		return node;
	}

	function hasClass(node, c) {
		return (' ' + node.className + ' ').indexOf(' ' + c + ' ') > -1;
	}

	function bodyClass(c, on) {
		if (on) {
			document.body.classList.add(c);
		} else {
			document.body.classList.remove(c);
		}
	}

	function once(node, key) {
		var attr = 'data-au-done-' + key;
		if (node.getAttribute(attr)) {
			return false;
		}
		node.setAttribute(attr, '1');
		return true;
	}

	var store = {
		get: function (key) {
			try {
				return window.localStorage.getItem(C.storagePrefix + key);
			} catch (e) {
				return null;
			}
		},
		set: function (key, value) {
			try {
				if (value === null) {
					window.localStorage.removeItem(C.storagePrefix + key);
				} else {
					window.localStorage.setItem(C.storagePrefix + key, value);
				}
			} catch (e) {
				/* storage unavailable: preference lasts for this page only */
			}
		}
	};
	AU.store = store;

	function mediaMatches(query) {
		return !!(window.matchMedia && window.matchMedia(query).matches);
	}

	function systemReducedMotion() {
		return mediaMatches('(prefers-reduced-motion: reduce)');
	}

	function motionReduced() {
		return systemReducedMotion() || hasClass(document.body, 'au-pref-motion');
	}
	AU.motionReduced = motionReduced;

	var rafQueue = window.requestAnimationFrame ? function (fn) {
		window.requestAnimationFrame(fn);
	} : function (fn) {
		window.setTimeout(fn, 16);
	};

	function throttleFrame(fn) {
		var queued = false;
		return function () {
			if (queued) {
				return;
			}
			queued = true;
			rafQueue(function () {
				queued = false;
				fn();
			});
		};
	}

	var toastTimer = null;
	function toast(message, isError) {
		var old = document.querySelector('.au-toast');
		if (old && old.parentNode) {
			old.parentNode.removeChild(old);
		}
		var t = el('div', {
			className: 'au-toast' + (isError ? ' au-toast--error' : ''),
			role: 'status',
			'aria-live': 'polite'
		}, message);
		document.body.appendChild(t);
		window.clearTimeout(toastTimer);
		toastTimer = window.setTimeout(function () {
			if (t.parentNode) {
				t.parentNode.removeChild(t);
			}
		}, 2400);
	}
	AU.toast = toast;

	function copyText(text, done) {
		function fallback() {
			var area = el('textarea', { readonly: 'readonly', 'aria-hidden': 'true' });
			area.value = text;
			area.style.position = 'fixed';
			area.style.top = '-1000px';
			document.body.appendChild(area);
			area.select();
			var ok = false;
			try {
				ok = document.execCommand('copy');
			} catch (e) {
				ok = false;
			}
			document.body.removeChild(area);
			done(ok);
		}
		if (window.navigator.clipboard && window.navigator.clipboard.writeText && window.isSecureContext) {
			window.navigator.clipboard.writeText(text).then(function () {
				done(true);
			}, fallback);
		} else {
			fallback();
		}
	}
	AU.copyText = copyText;

	var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
		'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

	function trapFocus(container, event) {
		if (event.key !== 'Tab' && event.keyCode !== 9) {
			return;
		}
		var nodes = container.querySelectorAll(FOCUSABLE);
		if (!nodes.length) {
			return;
		}
		var first = nodes[0];
		var last = nodes[nodes.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	function isKey(event, names, codes) {
		return names.indexOf(event.key) > -1 || codes.indexOf(event.keyCode) > -1;
	}

	function activateKey(event) {
		return isKey(event, ['Enter', ' ', 'Spacebar'], [13, 32]);
	}

	function scrollbarWidth() {
		return Math.max(0, window.innerWidth - document.documentElement.clientWidth);
	}

	function lockScroll(on) {
		if (on) {
			document.body.style.setProperty('--au-scrollbar-width', scrollbarWidth() + 'px');
		} else {
			document.body.style.removeProperty('--au-scrollbar-width');
		}
		bodyClass('au-scroll-lock', on);
	}

	function cfg(name) {
		return mw.config.get(name);
	}

	function contentRoot($content) {
		if ($content && $content[0]) {
			return $content[0];
		}
		return document.querySelector('.mw-parser-output') || document.body;
	}

	function inView(node) {
		var r = node.getBoundingClientRect();
		return r.bottom > 0 && r.top < (window.innerHeight || document.documentElement.clientHeight);
	}

	/* ================================================================
	   02  READER PREFERENCES AND DOCK  (feature 10)
	   ================================================================ */
	var PREFS = [
		{ key: 'motion', cls: 'au-pref-motion', label: 'Reduce motion', hint: 'Turns off animation and movement.' },
		{ key: 'simple', cls: 'au-pref-simple', label: 'Simplified presentation', hint: 'Removes textures, ink offsets and glows. All information stays.' },
		{ key: 'intensity', cls: 'au-pref-soft', label: 'Reduced intensity', hint: 'Softens accents and textures. Contrast is kept.' },
		{ key: 'font', cls: 'au-pref-plainfont', label: 'Plain reading font', hint: 'Sets article text in a plainer typeface.' }
	];

	function applyPrefs() {
		each(PREFS, function (p) {
			var on = store.get(p.key) === '1';
			if (p.key === 'motion' && systemReducedMotion()) {
				on = true;
			}
			bodyClass(p.cls, on);
		});
	}
	AU.applyPrefs = applyPrefs;

	function buildDock() {
		if (document.querySelector('.au-dock')) {
			return;
		}
		var dock = el('div', { className: 'au-dock', role: 'region', 'aria-label': 'Reader settings' });
		var toggle = el('button', {
			className: 'au-dock__toggle',
			type: 'button',
			'aria-expanded': 'false',
			'aria-controls': 'au-dock-panel',
			title: 'Reader settings'
		}, 'Aa');
		var panel = el('div', { className: 'au-dock__panel', id: 'au-dock-panel' });
		panel.hidden = true;
		panel.appendChild(el('p', { className: 'au-dock__title' }, 'Reader settings'));

		each(PREFS, function (p) {
			var id = 'au-pref-' + p.key;
			var label = el('label', { className: 'au-dock__option', 'for': id });
			var box = el('input', { type: 'checkbox', id: id });
			var forced = p.key === 'motion' && systemReducedMotion();
			box.checked = forced || store.get(p.key) === '1';
			if (forced) {
				box.disabled = true;
			}
			box.addEventListener('change', function () {
				store.set(p.key, box.checked ? '1' : null);
				applyPrefs();
			});
			label.appendChild(box);
			label.appendChild(el('span', null, p.label));
			panel.appendChild(label);
			panel.appendChild(el('p', { className: 'au-dock__hint' },
				forced ? 'Your device already asks for reduced motion.' : p.hint));
		});

		var actions = el('div', { className: 'au-dock__actions' });
		var reset = el('button', { className: 'au-btn au-btn--small', type: 'button' }, 'Reset');
		reset.addEventListener('click', function () {
			each(PREFS, function (p) {
				store.set(p.key, null);
			});
			each(panel.querySelectorAll('input[type="checkbox"]'), function (box) {
				if (!box.disabled) {
					box.checked = false;
				}
			});
			applyPrefs();
			toast('Reader settings reset');
		});
		actions.appendChild(reset);
		panel.appendChild(actions);

		function setOpen(open) {
			panel.hidden = !open;
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		}
		toggle.addEventListener('click', function () {
			setOpen(panel.hidden);
			if (!panel.hidden) {
				var first = panel.querySelector('input:not([disabled])');
				if (first) {
					first.focus();
				}
			}
		});
		dock.addEventListener('keydown', function (e) {
			if (isKey(e, ['Escape', 'Esc'], [27]) && !panel.hidden) {
				setOpen(false);
				toggle.focus();
			}
		});
		document.addEventListener('click', function (e) {
			if (!panel.hidden && !dock.contains(e.target)) {
				setOpen(false);
			}
		});
		dock.appendChild(panel);
		dock.appendChild(toggle);
		document.body.appendChild(dock);
	}

	/* ================================================================
	   03  CLASSIFICATION AND ACCENT  (feature 17)
	   Precedence: explicit marker, infobox type, category, neutral.
	   ================================================================ */
	function validFamily(f) {
		return f && FAMILIES.indexOf(f) > -1 ? f : null;
	}

	function classifyPage(root) {
		var marker = root.querySelector('[data-au-marker="page"][data-au-family]');
		if (marker && validFamily(marker.getAttribute('data-au-family'))) {
			return { family: marker.getAttribute('data-au-family'), source: 'marker' };
		}
		var box = root.querySelector('.portable-infobox');
		if (box) {
			var m = /(?:^|\s)type-au-([a-z-]+)/.exec(box.className);
			if (m && C.familyByInfobox[m[1]]) {
				return { family: C.familyByInfobox[m[1]], source: 'infobox' };
			}
		}
		var cats = cfg('wgCategories') || [];
		var i;
		for (i = 0; i < cats.length; i++) {
			if (C.familyByCategory[cats[i]]) {
				return { family: C.familyByCategory[cats[i]], source: 'category' };
			}
		}
		return { family: 'neutral', source: 'fallback' };
	}

	function tagNavTabs() {
		var bars = qsa('.fandom-community-header__local-navigation .wds-tabs, .fandom-sticky-header .wds-tabs');
		each(bars, function (bar) {
			var tabs = [];
			each(bar.children, function (child) {
				if (hasClass(child, 'wds-tabs__tab')) {
					tabs.push(child);
				}
			});
			each(tabs, function (tab, i) {
				if (C.navKeys[i]) {
					tab.setAttribute('data-au-nav', C.navKeys[i]);
				}
			});
		});
	}

	function applyClassification(root) {
		var result = classifyPage(root);
		var fam = result.family;
		each(FAMILIES, function (f) {
			bodyClass('au-family-' + f, f === fam);
		});
		var section = C.sectionByFamily[fam] || null;
		each(C.navKeys, function (k) {
			bodyClass('au-section-' + k, k === section);
		});
		each(qsa('.wds-tabs__tab[data-au-nav]'), function (tab) {
			var active = tab.getAttribute('data-au-nav') === section;
			tab.classList.toggle('au-is-active', active);
		});
		AU.page = { family: fam, section: section, source: result.source };

		/* Family marker beside the title, on articles only */
		var ns = cfg('wgNamespaceNumber');
		var wrap = document.querySelector('.page-header__title-wrapper');
		var old = document.querySelector('.au-family-marker');
		if (old && old.parentNode) {
			old.parentNode.removeChild(old);
		}
		if (wrap && ns === 0 && fam !== 'neutral' && !cfg('wgIsMainPage') && C.familyLabels[fam]) {
			var marker = el('span', { className: 'au-family-marker', 'data-au-family': fam }, C.familyLabels[fam]);
			wrap.insertBefore(marker, wrap.firstChild);
		}
	}

	/* ================================================================
	   04  HEADER SUBTITLE AND CLOSING LINE  (features 18, 19)
	   ================================================================ */
	function applySubtitle() {
		var text = C.subtitles[(AU.page && AU.page.family) || 'neutral'] || C.subtitles['default'] || '';
		var host = document.querySelector('.fandom-community-header__community-name-wrapper');
		if (!host || !text) {
			return;
		}
		var sub = host.querySelector('.au-header-subtitle');
		if (!sub) {
			sub = el('span', { className: 'au-header-subtitle' });
			host.appendChild(sub);
		}
		sub.textContent = text;
	}

	function applyClosingLine(root) {
		var text = C.closingLines[(AU.page && AU.page.family) || 'neutral'] || C.closingLines['default'] || '';
		if (!text) {
			return;
		}
		each(qsa('.au-end__line', root), function (line) {
			if (!line.textContent) {
				line.textContent = text;
			}
		});
	}

	/* ================================================================
	   05  THEME TRANSITION  (feature 20)
	   ================================================================ */
	function currentTheme() {
		return hasClass(document.body, 'theme-fandomdesktop-dark') ? 'dark' : 'light';
	}

	function watchTheme() {
		if (!window.MutationObserver) {
			return;
		}
		var last = currentTheme();
		var obs = new window.MutationObserver(function () {
			var now = currentTheme();
			if (now === last) {
				return;
			}
			last = now;
			if (!F.themeFlash || hasClass(document.body, 'au-pref-simple')) {
				return;
			}
			var flash = el('div', { className: 'au-theme-flash', 'aria-hidden': 'true' });
			document.body.appendChild(flash);
			window.setTimeout(function () {
				if (flash.parentNode) {
					flash.parentNode.removeChild(flash);
				}
			}, motionReduced() ? 250 : 700);
		});
		obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
	}

	/* ================================================================
	   06  ASSET FALLBACK DETECTION  (feature 21)
	   A missing placeholder file is replaced by "none", so the
	   halftone texture shows instead of a broken image request.
	   ================================================================ */
	function probeAssets() {
		var prop;
		function probe(property, file) {
			var img = new window.Image();
			img.onerror = function () {
				document.body.style.setProperty(property, 'none');
				document.body.setAttribute('data-au-missing-' + property.replace('--au-asset-', ''), '1');
			};
			img.src = mw.util.getUrl('Special:FilePath/' + file);
		}
		for (prop in C.assets) {
			if (Object.prototype.hasOwnProperty.call(C.assets, prop)) {
				probe(prop, C.assets[prop]);
			}
		}
	}

	/* ================================================================
	   07  SKIP LINK, BACK-TO-TOP AND READING PROGRESS  (features 03, 04)
	   ================================================================ */
	function buildSkipLink() {
		var target = document.querySelector('#content, .page-content, .mw-parser-output');
		if (!target || document.querySelector('.au-skip')) {
			return;
		}
		if (!target.id) {
			target.id = 'au-content';
		}
		var link = el('a', { className: 'au-skip', href: '#' + target.id }, 'Skip to article');
		link.addEventListener('click', function () {
			if (!target.hasAttribute('tabindex')) {
				target.setAttribute('tabindex', '-1');
			}
			target.focus();
		});
		document.body.insertBefore(link, document.body.firstChild);
	}

	function stickyHeader() {
		return document.querySelector('.fandom-sticky-header');
	}

	function updateSticky() {
		var sticky = stickyHeader();
		var visible = !!(sticky && (hasClass(sticky, 'is-visible') || sticky.getBoundingClientRect().bottom > 0 &&
			window.getComputedStyle(sticky).visibility !== 'hidden' && sticky.offsetHeight > 0 && window.pageYOffset > 200));
		bodyClass('au-sticky-visible', visible);
		if (visible) {
			document.body.style.setProperty('--au-sticky-height', sticky.offsetHeight + 'px');
		}
	}

	function scrollRatio() {
		var doc = document.documentElement;
		var max = Math.max(1, doc.scrollHeight - window.innerHeight);
		return Math.min(1, Math.max(0, (window.pageYOffset || doc.scrollTop) / max));
	}

	function buildScrollControls() {
		var backtop = null;
		var bar = null;
		var fill = null;
		var ns = cfg('wgNamespaceNumber');

		if (F.backToTop) {
			backtop = el('button', { className: 'au-backtop', type: 'button', 'aria-label': 'Back to top', title: 'Back to top' });
			var svgNS = 'http://www.w3.org/2000/svg';
			var svg = document.createElementNS(svgNS, 'svg');
			svg.setAttribute('class', 'au-backtop__ring');
			svg.setAttribute('viewBox', '0 0 36 36');
			svg.setAttribute('aria-hidden', 'true');
			svg.setAttribute('focusable', 'false');
			var circle = document.createElementNS(svgNS, 'circle');
			circle.setAttribute('cx', '18');
			circle.setAttribute('cy', '18');
			circle.setAttribute('r', '15.9155');
			circle.setAttribute('pathLength', '100');
			svg.appendChild(circle);
			backtop.appendChild(svg);
			backtop.appendChild(el('span', { className: 'au-backtop__icon', 'aria-hidden': 'true' }, '▲'));
			backtop.addEventListener('click', function () {
				var smooth = !motionReduced() && 'scrollBehavior' in document.documentElement.style;
				if (smooth) {
					window.scrollTo({ top: 0, behavior: 'smooth' });
				} else {
					window.scrollTo(0, 0);
				}
				var heading = document.querySelector('#firstHeading, h1');
				if (heading) {
					heading.setAttribute('tabindex', '-1');
					heading.focus({ preventScroll: true });
				}
			});
			document.body.appendChild(backtop);
		}

		var longPage = document.documentElement.scrollHeight > window.innerHeight * 1.6;
		if (F.progress && (ns === 0 || ns === 14) && !cfg('wgIsMainPage') && longPage) {
			bar = el('div', {
				className: 'au-progress',
				role: 'progressbar',
				'aria-label': 'Reading progress',
				'aria-valuemin': '0',
				'aria-valuemax': '100',
				'aria-valuenow': '0'
			});
			fill = el('span', { className: 'au-progress__fill' });
			bar.appendChild(fill);
			document.body.appendChild(bar);
		}

		var lastNow = -1;
		var update = throttleFrame(function () {
			var r = scrollRatio();
			if (backtop) {
				backtop.classList.toggle('au-is-visible', window.pageYOffset > C.backToTopOffset);
				backtop.style.setProperty('--au-progress', r.toFixed(3));
			}
			if (bar) {
				bar.style.setProperty('--au-progress', r.toFixed(3));
				var now = Math.round(r * 100);
				if (now !== lastNow) {
					bar.setAttribute('aria-valuenow', String(now));
					lastNow = now;
				}
			}
			updateSticky();
		});
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		update();
	}

	/* ================================================================
	   08  SECTION PERMALINKS  (feature 05)
	   ================================================================ */
	function headingId(h) {
		if (h.id) {
			return h.id;
		}
		var span = h.querySelector('.mw-headline[id]');
		return span ? span.id : '';
	}

	function addPermalinks(root) {
		each(qsa('h2, h3, h4', root), function (h) {
			if (h.closest && h.closest('.portable-infobox, .au-navbox, .au-dialog, .wds-tabber')) {
				return;
			}
			var id = headingId(h);
			if (!id || !once(h, 'permalink')) {
				return;
			}
			var btn = el('button', {
				className: 'au-permalink',
				type: 'button',
				'aria-label': 'Copy link to section: ' + (h.textContent || '').replace(/\s+/g, ' ').trim()
			}, '#');
			btn.addEventListener('click', function (e) {
				e.preventDefault();
				var url = window.location.href.split('#')[0] + '#' + encodeURIComponent(id).replace(/%20/g, '_');
				copyText(url, function (ok) {
					if (ok) {
						btn.classList.add('au-is-done');
						toast('Link to section copied');
						window.setTimeout(function () {
							btn.classList.remove('au-is-done');
						}, 1600);
					} else {
						toast('Could not copy the link', true);
					}
				});
			});
			var host = h.querySelector('.mw-headline') || h;
			host.appendChild(btn);
		});
	}

	/* ================================================================
	   09  SPOILER DISCLOSURE  (feature 06)
	   ================================================================ */
	var spoilerCount = 0;
	function setupSpoilers(root) {
		each(qsa('.au-spoiler', root), function (sp) {
			if (!once(sp, 'spoiler')) {
				return;
			}
			sp.setAttribute('role', 'button');
			sp.setAttribute('aria-pressed', 'false');
			if (!sp.hasAttribute('tabindex')) {
				sp.setAttribute('tabindex', '0');
			}
			function toggle() {
				var on = !hasClass(sp, 'au-is-revealed');
				sp.classList.toggle('au-is-revealed', on);
				sp.setAttribute('aria-pressed', on ? 'true' : 'false');
			}
			sp.addEventListener('click', function (e) {
				if (!hasClass(sp, 'au-is-revealed') && e.target.tagName === 'A') {
					e.preventDefault();
				}
				toggle();
			});
			sp.addEventListener('keydown', function (e) {
				if (activateKey(e)) {
					e.preventDefault();
					toggle();
				}
			});
		});
		each(qsa('.au-spoiler-block', root), function (block) {
			var btn = block.querySelector('.au-spoiler-block__toggle');
			var content = block.querySelector('.au-spoiler-block__content');
			if (!btn || !content || !once(block, 'spoiler')) {
				return;
			}
			spoilerCount += 1;
			if (!content.id) {
				content.id = 'au-spoiler-' + spoilerCount;
			}
			var label = (btn.textContent || 'Reveal').replace(/\s+/g, ' ').trim();
			btn.setAttribute('role', 'button');
			btn.setAttribute('tabindex', '0');
			btn.setAttribute('aria-controls', content.id);
			function set(open) {
				block.classList.toggle('au-is-open', open);
				btn.setAttribute('aria-expanded', open ? 'true' : 'false');
				btn.textContent = open ? 'Hide' : label;
			}
			set(false);
			btn.addEventListener('click', function () {
				set(!hasClass(block, 'au-is-open'));
			});
			btn.addEventListener('keydown', function (e) {
				if (activateKey(e)) {
					e.preventDefault();
					set(!hasClass(block, 'au-is-open'));
				}
			});
		});
	}

	/* ================================================================
	   10  NAVBOX ENHANCEMENT  (feature 07)
	   When an article carries three or more navboxes, all but the
	   first two start collapsed. A navbox containing the current page
	   always stays open.
	   ================================================================ */
	function enhanceNavboxes() {
		var boxes = [];
		/* The hook passes the collapsible elements themselves, so the
		   navboxes are collected from the whole content area. */
		each(qsa('.mw-parser-output .au-navbox.mw-collapsible'), function (box) {
			if (once(box, 'navbox')) {
				boxes.push(box);
			}
		});
		if (boxes.length < 3) {
			return;
		}
		each(boxes, function (box, i) {
			if (i < 2 || box.querySelector('.mw-selflink')) {
				return;
			}
			var api = $(box).data('mw-collapsible');
			if (api && api.collapse && !hasClass(box, 'mw-collapsed')) {
				api.collapse();
			}
		});
	}

	/* ================================================================
	   11  SEARCHABLE TABLES AND TABLE WRAPPERS  (features 08, 12)
	   ================================================================ */
	var filterCount = 0;
	function textOf(node) {
		return (node.textContent || '').replace(/\s+/g, ' ').toLowerCase();
	}

	function clearHits(table) {
		each(qsa('mark.au-filter-hit', table), function (m) {
			var parent = m.parentNode;
			parent.replaceChild(document.createTextNode(m.textContent), m);
			parent.normalize();
		});
	}

	function markHits(row, term) {
		if (!term) {
			return;
		}
		var walker = document.createTreeWalker(row, window.NodeFilter.SHOW_TEXT, null, false);
		var nodes = [];
		var n;
		while ((n = walker.nextNode())) {
			nodes.push(n);
		}
		each(nodes, function (node) {
			var idx = node.nodeValue.toLowerCase().indexOf(term);
			if (idx < 0 || (node.parentNode && node.parentNode.tagName === 'MARK')) {
				return;
			}
			var hit = node.splitText(idx);
			hit.splitText(term.length);
			var mark = el('mark', { className: 'au-filter-hit' });
			hit.parentNode.replaceChild(mark, hit);
			mark.appendChild(hit);
		});
	}

	function setupTableFilters(root) {
		each(qsa('table.au-filterable', root), function (table) {
			if (!once(table, 'filter')) {
				return;
			}
			var rows = [];
			each(table.tBodies, function (tb) {
				each(tb.rows, function (r) {
					if (!r.querySelector('th') || r.querySelector('td')) {
						rows.push(r);
					}
				});
			});
			if (rows.length < 2) {
				return;
			}
			filterCount += 1;
			var id = 'au-filter-' + filterCount;
			var box = el('div', { className: 'au-filter', role: 'search' });
			box.appendChild(el('label', { className: 'au-filter__label', 'for': id }, 'Filter'));
			var input = el('input', {
				className: 'au-filter__input au-input',
				type: 'search',
				id: id,
				placeholder: 'Type to filter rows',
				autocomplete: 'off'
			});
			var count = el('span', { className: 'au-filter__count', 'aria-live': 'polite' }, rows.length + ' rows');
			box.appendChild(input);
			box.appendChild(count);
			var empty = el('p', { className: 'au-filter__empty' }, 'No matching rows.');
			empty.hidden = true;
			var anchor = table.parentNode && hasClass(table.parentNode, 'au-table-scroll') ? table.parentNode : table;
			anchor.parentNode.insertBefore(box, anchor);
			anchor.parentNode.insertBefore(empty, anchor.nextSibling);

			var timer = null;
			function run() {
				var term = input.value.replace(/\s+/g, ' ').trim().toLowerCase();
				var shown = 0;
				clearHits(table);
				each(rows, function (r) {
					var match = !term || textOf(r).indexOf(term) > -1;
					r.classList.toggle('au-is-filtered', !match);
					if (match) {
						shown += 1;
						markHits(r, term);
					}
				});
				count.textContent = term ? shown + ' of ' + rows.length : rows.length + ' rows';
				empty.hidden = shown > 0;
			}
			input.addEventListener('input', function () {
				window.clearTimeout(timer);
				timer = window.setTimeout(run, 120);
			});
		});
	}

	function wrapWideTables(root) {
		each(qsa('table.wikitable, table.article-table, table.fandom-table', root), function (table) {
			var parent = table.parentNode;
			if (!parent || hasClass(parent, 'au-table-scroll') || hasClass(parent, 'table-wrapper') ||
				(table.closest && table.closest('.portable-infobox, .au-table-scroll'))) {
				return;
			}
			if (table.scrollWidth <= parent.clientWidth + 2) {
				return;
			}
			var wrap = el('div', { className: 'au-table-scroll', tabindex: '0', role: 'region', 'aria-label': 'Scrollable table' });
			parent.insertBefore(wrap, table);
			wrap.appendChild(table);
		});
	}

	/* ================================================================
	   12  CODE COPY  (feature 09)
	   ================================================================ */
	function setupCodeCopy(root) {
		each(qsa('pre', root), function (pre) {
			if ((pre.textContent || '').length < 20 || !once(pre, 'copy')) {
				return;
			}
			if (window.getComputedStyle(pre).position === 'static') {
				pre.style.position = 'relative';
			}
			var btn = el('button', { className: 'au-copy-btn', type: 'button', 'aria-label': 'Copy code' }, 'Copy');
			btn.addEventListener('click', function () {
				var text = '';
				each(pre.childNodes, function (n) {
					if (n !== btn) {
						text += n.textContent;
					}
				});
				copyText(text, function (ok) {
					btn.classList.add(ok ? 'au-is-done' : 'au-is-failed');
					btn.textContent = ok ? 'Copied' : 'Failed';
					window.setTimeout(function () {
						btn.classList.remove('au-is-done', 'au-is-failed');
						btn.textContent = 'Copy';
					}, 1600);
				});
			});
			pre.appendChild(btn);
		});
	}

	/* ================================================================
	   13  SCROLL REVEAL AND TEXT EFFECTS  (features 11, 22)
	   Hiding applies only after body.au-reveal-ready is set, and a
	   failsafe reveals everything that is still waiting.
	   ================================================================ */
	var revealObserver = null;
	function revealNow(node) {
		node.classList.add('au-is-revealed');
	}

	function getRevealObserver() {
		if (revealObserver || !window.IntersectionObserver) {
			return revealObserver;
		}
		revealObserver = new window.IntersectionObserver(function (entries) {
			each(entries, function (entry) {
				if (entry.isIntersecting) {
					revealNow(entry.target);
					revealObserver.unobserve(entry.target);
				}
			});
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
		return revealObserver;
	}

	function setupReveal(root) {
		var targets = [];
		if (F.reveal) {
			each(qsa('.au-reveal', root), function (n) {
				targets.push(n);
			});
		}
		var fx = [];
		each(qsa('.au-fx-type, .au-fx-ink, .au-fx-strike', root), function (n) {
			fx.push(n);
		});
		var observer = getRevealObserver();
		var plain = motionReduced() || !observer;

		/* Text effects: revealed at once when effects are off */
		each(fx, function (n) {
			if (!once(n, 'reveal')) {
				return;
			}
			if (!F.textEffects || plain || inView(n)) {
				revealNow(n);
			} else {
				observer.observe(n);
			}
		});

		if (!targets.length) {
			return;
		}
		if (plain) {
			each(targets, revealNow);
			return;
		}
		bodyClass('au-reveal-ready', true);
		each(targets, function (n) {
			if (!once(n, 'reveal')) {
				return;
			}
			if (inView(n)) {
				rafQueue(function () {
					revealNow(n);
				});
			} else {
				observer.observe(n);
			}
		});
	}

	function revealEverything() {
		each(qsa('.au-reveal, .au-fx-type, .au-fx-ink, .au-fx-strike'), revealNow);
	}

	/* ================================================================
	   14  FLOAT GUARD  (feature 12)
	   A block squeezed into a narrow gap beside a float clears it.
	   ================================================================ */
	function floatGuard(root) {
		var floats = [];
		each(qsa('.portable-infobox, .au-figure--left, .au-figure--right, .au-aside, .au-pullquote--left, .au-pullquote--right, figure.mw-halign-left, figure.mw-halign-right, .tright, .tleft', root), function (f) {
			var cs = window.getComputedStyle(f);
			if (cs.float === 'left' || cs.float === 'right') {
				floats.push(f);
			}
		});
		if (!floats.length) {
			return;
		}
		var minGap = 240;
		each(qsa(':scope > p, :scope > ul, :scope > ol, :scope > dl, :scope > table, :scope > .mw-heading, :scope > h2, :scope > h3', root), function (block) {
			if (hasClass(block, 'au-float-guard')) {
				return;
			}
			var b = block.getBoundingClientRect();
			each(floats, function (f) {
				var r = f.getBoundingClientRect();
				var overlaps = b.top < r.bottom - 4 && b.bottom > r.top + 4;
				if (!overlaps) {
					return;
				}
				var room = b.width - r.width;
				if (room < minGap) {
					block.classList.add('au-float-guard');
				}
			});
		});
	}

	/* ================================================================
	   15  IMAGE ARRIVAL  (feature 13)
	   ================================================================ */
	function setupImages(root) {
		each(qsa('img', root), function (img) {
			if (!once(img, 'img') || hasClass(img, 'lazyload') || img.getAttribute('data-src')) {
				return;
			}
			if (img.complete) {
				if (img.naturalWidth === 0 && img.getAttribute('src')) {
					img.classList.add('au-img-failed');
				}
				return;
			}
			img.classList.add('au-img-pending');
			var settle = function (failed) {
				img.classList.remove('au-img-pending');
				img.classList.add(failed ? 'au-img-failed' : 'au-img-loaded');
			};
			img.addEventListener('load', function () {
				settle(false);
			});
			img.addEventListener('error', function () {
				settle(true);
			});
			window.setTimeout(function () {
				if (hasClass(img, 'au-img-pending')) {
					img.classList.remove('au-img-pending');
				}
			}, C.imageTimeout);
		});
	}

	/* ================================================================
	   16  POINTER LIGHTING AND TILT  (feature 14)
	   ================================================================ */
	function setupPointer(root) {
		if (!mediaMatches('(hover: hover) and (pointer: fine)')) {
			return;
		}
		each(qsa('.au-spot, .au-tilt', root), function (node) {
			if (!once(node, 'pointer')) {
				return;
			}
			var tilt = hasClass(node, 'au-tilt');
			var spot = hasClass(node, 'au-spot');
			var pending = null;
			var apply = throttleFrame(function () {
				if (!pending) {
					return;
				}
				var r = node.getBoundingClientRect();
				var x = Math.min(1, Math.max(0, (pending.x - r.left) / Math.max(1, r.width)));
				var y = Math.min(1, Math.max(0, (pending.y - r.top) / Math.max(1, r.height)));
				if (spot) {
					node.style.setProperty('--au-mx', (x * 100).toFixed(1) + '%');
					node.style.setProperty('--au-my', (y * 100).toFixed(1) + '%');
				}
				if (tilt && !motionReduced()) {
					node.classList.add('au-is-tilting');
					node.style.setProperty('--au-ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
					node.style.setProperty('--au-rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
				}
			});
			node.addEventListener('mousemove', function (e) {
				pending = { x: e.clientX, y: e.clientY };
				apply();
			});
			node.addEventListener('mouseleave', function () {
				pending = null;
				node.classList.remove('au-is-tilting');
				node.style.removeProperty('--au-rx');
				node.style.removeProperty('--au-ry');
			});
		});
	}

	/* ================================================================
	   17  ANIMATED COUNTERS  (feature 15)
	   Opt-in: .au-countup. The final text is always the original text;
	   screen readers read it from a hidden copy, never the animation.
	   ================================================================ */
	function parseCount(text) {
		var m = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(text.replace(/\s+/g, ' ').trim());
		if (!m) {
			return null;
		}
		var raw = m[2];
		var decimals = raw.indexOf('.') > -1 ? raw.split('.')[1].length : 0;
		return { prefix: m[1], value: parseFloat(raw.replace(/,/g, '')), suffix: m[3], decimals: decimals, commas: raw.indexOf(',') > -1 };
	}

	function formatCount(n, spec) {
		var s = n.toFixed(spec.decimals);
		if (spec.commas) {
			var parts = s.split('.');
			parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
			s = parts.join('.');
		}
		return spec.prefix + s + spec.suffix;
	}

	function setupCounters(root) {
		var nodes = [];
		each(qsa('.au-countup', root), function (n) {
			if (once(n, 'count')) {
				nodes.push(n);
			}
		});
		if (!nodes.length || motionReduced()) {
			return;
		}
		function run(node) {
			var original = node.textContent;
			var spec = parseCount(original);
			if (!spec || spec.value === 0) {
				return;
			}
			var shadow = el('span', { className: 'au-visually-hidden' }, original);
			var live = el('span', { 'aria-hidden': 'true' }, formatCount(0, spec));
			node.textContent = '';
			node.appendChild(shadow);
			node.appendChild(live);
			var start = null;
			var duration = 1200;
			function step(ts) {
				if (start === null) {
					start = ts;
				}
				var t = Math.min(1, (ts - start) / duration);
				var eased = 1 - Math.pow(1 - t, 3);
				live.textContent = formatCount(spec.value * eased, spec);
				if (t < 1) {
					window.requestAnimationFrame(step);
				} else {
					node.textContent = original;
				}
			}
			if (window.requestAnimationFrame) {
				window.requestAnimationFrame(step);
			} else {
				node.textContent = original;
			}
		}
		var observer = window.IntersectionObserver ? new window.IntersectionObserver(function (entries) {
			each(entries, function (entry) {
				if (entry.isIntersecting) {
					observer.unobserve(entry.target);
					run(entry.target);
				}
			});
		}, { threshold: 0.4 }) : null;
		each(nodes, function (n) {
			if (observer) {
				observer.observe(n);
			}
		});
	}

	/* ================================================================
	   18  AMBIENT LAYER AND IDLE DIMMING  (features 16, 22)
	   ================================================================ */
	function setupAmbient() {
		if (document.querySelector('.au-ambient')) {
			return;
		}
		var layer = el('div', { className: 'au-ambient', 'aria-hidden': 'true' });
		document.body.appendChild(layer);
		document.addEventListener('visibilitychange', function () {
			layer.classList.toggle('au-is-paused', document.hidden);
		});
	}

	function setupIdle() {
		var timer = null;
		function wake() {
			bodyClass('au-idle', false);
			window.clearTimeout(timer);
			timer = window.setTimeout(function () {
				bodyClass('au-idle', true);
			}, C.idleDelay);
		}
		each(['mousemove', 'keydown', 'scroll', 'touchstart', 'focusin'], function (type) {
			window.addEventListener(type, wake, { passive: true });
		});
		wake();
	}

	/* ================================================================
	   19  TABS (.au-tabs)
	   Without the script every pane shows in order with its label.
	   ================================================================ */
	var tabsCount = 0;
	function setupTabs(root) {
		each(qsa('.au-tabs', root), function (tabs) {
			if (!once(tabs, 'tabs')) {
				return;
			}
			var panes = [];
			each(tabs.children, function (c) {
				if (hasClass(c, 'au-tabs__pane')) {
					panes.push(c);
				}
			});
			if (panes.length < 2) {
				return;
			}
			tabsCount += 1;
			var list = el('ul', { className: 'au-tabs__list', role: 'tablist' });
			var buttons = [];
			function select(i, focus) {
				each(panes, function (p, j) {
					p.hidden = j !== i;
					buttons[j].setAttribute('aria-selected', j === i ? 'true' : 'false');
					buttons[j].setAttribute('tabindex', j === i ? '0' : '-1');
				});
				if (focus) {
					buttons[i].focus();
				}
			}
			each(panes, function (pane, i) {
				var id = 'au-tabs-' + tabsCount + '-' + i;
				pane.id = pane.id || id + '-pane';
				pane.setAttribute('role', 'tabpanel');
				pane.setAttribute('aria-labelledby', id);
				var li = el('li', { role: 'presentation' });
				var b = el('button', {
					className: 'au-tabs__tab',
					type: 'button',
					role: 'tab',
					id: id,
					'aria-controls': pane.id
				}, pane.getAttribute('data-au-label') || ('Tab ' + (i + 1)));
				b.addEventListener('click', function () {
					select(i, false);
				});
				b.addEventListener('keydown', function (e) {
					var next = null;
					if (isKey(e, ['ArrowRight', 'Right'], [39])) {
						next = (i + 1) % panes.length;
					} else if (isKey(e, ['ArrowLeft', 'Left'], [37])) {
						next = (i - 1 + panes.length) % panes.length;
					} else if (isKey(e, ['Home'], [36])) {
						next = 0;
					} else if (isKey(e, ['End'], [35])) {
						next = panes.length - 1;
					}
					if (next !== null) {
						e.preventDefault();
						select(next, true);
					}
				});
				buttons.push(b);
				li.appendChild(b);
				list.appendChild(li);
			});
			tabs.insertBefore(list, tabs.firstChild);
			tabs.classList.add('au-is-ready');
			select(0, false);
		});
	}

	/* ================================================================
	   20  EDITORIAL TOOLBAR AND PAGE CREATION DIALOG  (features 01, 02)
	   Shown to signed-in editors only, on the Main Page and in the
	   project, MediaWiki, Template and Category namespaces.
	   ================================================================ */
	function canEdit() {
		var groups = cfg('wgUserGroups') || [];
		return !!cfg('wgUserName') && groups.indexOf('user') > -1;
	}

	function skeleton(type, title) {
		var lines = [];
		if (type) {
			lines.push('{{' + type.template);
			each(type.fields, function (f) {
				lines.push('|' + f + '=' + (f === 'title' ? title : ''));
			});
			lines.push('}}');
		}
		lines.push('{{Lead|\'\'\'' + title + '\'\'\' is }}');
		lines.push('');
		lines.push('== Overview ==');
		lines.push('');
		lines.push('{{End}}');
		return lines.join('\n') + '\n';
	}

	var dialogState = null;
	function closeDialog() {
		if (!dialogState) {
			return;
		}
		var st = dialogState;
		dialogState = null;
		if (st.onClose) {
			st.onClose();
		}
		if (st.dialog.parentNode) {
			st.dialog.parentNode.removeChild(st.dialog);
		}
		if (st.backdrop.parentNode) {
			st.backdrop.parentNode.removeChild(st.backdrop);
		}
		document.removeEventListener('keydown', st.onKey, true);
		lockScroll(false);
		if (st.returnFocus && st.returnFocus.focus) {
			st.returnFocus.focus();
		}
	}
	AU.closeDialog = closeDialog;

	/* Shared dialog frame: header with title and close button, body,
	   footer; focus trap, Escape, backdrop click and scroll lock. */
	function makeDialog(titleText, opener, onEnter) {
		if (dialogState) {
			return null;
		}
		var backdrop = el('div', { className: 'au-dialog-backdrop' });
		var dialog = el('div', { className: 'au-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'au-dialog-title' });
		var header = el('div', { className: 'au-dialog__header' });
		header.appendChild(el('h2', { className: 'au-dialog__title', id: 'au-dialog-title' }, titleText));
		var close = el('button', { className: 'au-dialog__close', type: 'button', 'aria-label': 'Close' }, '×');
		header.appendChild(close);
		var body = el('div', { className: 'au-dialog__body' });
		var footer = el('div', { className: 'au-dialog__footer' });
		dialog.appendChild(header);
		dialog.appendChild(body);
		dialog.appendChild(footer);
		var message = el('p', { className: 'au-field__message', role: 'alert' });
		message.hidden = true;

		function onKey(e) {
			if (isKey(e, ['Escape', 'Esc'], [27])) {
				e.preventDefault();
				closeDialog();
			} else if (e.key === 'Enter' && onEnter && e.target.tagName === 'INPUT' && e.target.type === 'text') {
				e.preventDefault();
				onEnter();
			} else {
				trapFocus(dialog, e);
			}
		}
		close.addEventListener('click', closeDialog);
		backdrop.addEventListener('click', closeDialog);
		document.addEventListener('keydown', onKey, true);
		dialogState = { dialog: dialog, backdrop: backdrop, onKey: onKey, returnFocus: opener || document.activeElement, onClose: null };
		document.body.appendChild(backdrop);
		document.body.appendChild(dialog);
		lockScroll(true);
		return {
			dialog: dialog,
			body: body,
			footer: footer,
			message: message,
			say: function (text, kind) {
				message.className = 'au-field__message au-field__message--' + kind;
				message.textContent = text;
				message.hidden = !text;
			},
			onClose: function (fn) {
				if (dialogState) {
					dialogState.onClose = fn;
				}
			}
		};
	}

	function openCreateDialog(opener) {
		var create;
		var input;
		var select;
		function submit() {
			var raw = input.value.replace(/\s+/g, ' ').trim();
			if (!raw) {
				d.say('Enter a title.', 'error');
				input.focus();
				return;
			}
			var titleObj = mw.Title.newFromText(raw);
			if (!titleObj) {
				d.say('That title contains characters the wiki does not allow.', 'error');
				input.focus();
				return;
			}
			var title = titleObj.getPrefixedText();
			var type = select.value === '' ? null : C.pageTypes[parseInt(select.value, 10)];
			create.disabled = true;
			d.say('Checking the title…', 'caution');
			var api = new mw.Api();
			api.get({ action: 'query', titles: title, formatversion: 2 }).then(function (data) {
				var page = data && data.query && data.query.pages && data.query.pages[0];
				if (page && !page.missing) {
					create.disabled = false;
					d.say('A page with that title already exists.', 'error');
					return;
				}
				d.say('Creating the page…', 'caution');
				return api.postWithEditToken({
					action: 'edit',
					title: title,
					text: skeleton(type, titleObj.getMainText()),
					summary: 'New page' + (type ? ' (' + type.template + ')' : ''),
					createonly: 1,
					formatversion: 2
				}).then(function () {
					d.say('Opening the editor…', 'success');
					window.location.href = mw.util.getUrl(title, { action: 'edit' });
				});
			}).then(null, function (code) {
				create.disabled = false;
				d.say(code === 'articleexists' ? 'A page with that title already exists.' :
					'The page could not be created. Try again in a moment.', 'error');
			});
		}
		var d = makeDialog('Create a page', opener, function () {
			submit();
		});
		if (!d) {
			return;
		}
		var f1 = el('label', { className: 'au-field', 'for': 'au-new-title' });
		f1.appendChild(el('span', { className: 'au-field__label' }, 'Title'));
		input = el('input', { className: 'au-input', id: 'au-new-title', type: 'text', autocomplete: 'off', maxlength: '255' });
		f1.appendChild(input);
		d.body.appendChild(f1);
		d.body.appendChild(el('p', { className: 'au-field__hint' }, 'Use the subject\'s name exactly as it should appear.'));
		var f2 = el('label', { className: 'au-field', 'for': 'au-new-type' });
		f2.appendChild(el('span', { className: 'au-field__label' }, 'Page type'));
		select = el('select', { className: 'au-input', id: 'au-new-type' });
		select.appendChild(el('option', { value: '' }, 'Article without infobox'));
		each(C.pageTypes, function (t, i) {
			select.appendChild(el('option', { value: String(i) }, t.template));
		});
		f2.appendChild(select);
		d.body.appendChild(f2);
		d.body.appendChild(el('p', { className: 'au-field__hint' }, 'The page is created at once with the infobox form, an opening paragraph and the closing mark, then opens in the editor.'));
		d.body.appendChild(d.message);
		var cancel = el('button', { className: 'au-btn au-btn--ghost', type: 'button' }, 'Cancel');
		create = el('button', { className: 'au-btn au-btn--primary', type: 'button' }, 'Create and edit');
		cancel.addEventListener('click', closeDialog);
		create.addEventListener('click', submit);
		d.footer.appendChild(cancel);
		d.footer.appendChild(create);
		input.focus();
	}
	AU.openCreateDialog = openCreateDialog;

	/* Quick image uploader: several images at once, with previews,
	   editable names and a status for each file. */
	function cleanFileName(name) {
		return name.replace(/[#<>\[\]|{}:\/\\]+/g, '-').replace(/\s+/g, ' ').trim();
	}

	function formatBytes(n) {
		return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
	}

	var UPLOAD_ERRORS = {
		exists: 'A file with this name already exists.',
		'exists-normalized': 'A file with a very similar name already exists.',
		duplicate: 'This image is already on the wiki under another name.',
		'duplicate-archive': 'This image was uploaded before and deleted.',
		'was-deleted': 'A file with this name was deleted before.',
		badfilename: 'That file name is not allowed.',
		'filetype-banned': 'This file type is not allowed.',
		'file-too-large': 'The file is too large.',
		permissiondenied: 'Your account cannot upload files yet.',
		'http': 'The connection was interrupted.'
	};

	function openUploadDialog(opener) {
		var items = [];
		var running = false;
		var d = makeDialog('Upload images', opener, null);
		if (!d) {
			return;
		}
		var drop = el('label', { className: 'au-upload__drop', 'for': 'au-upload-input' });
		drop.innerHTML = ICONS.uploadImage;
		drop.appendChild(el('span', { className: 'au-upload__drop-title' }, 'Drop images here'));
		drop.appendChild(el('span', { className: 'au-upload__drop-hint' }, 'or click to choose. Several at once is fine.'));
		var input = el('input', { className: 'au-upload__input', id: 'au-upload-input', type: 'file', multiple: 'multiple', accept: 'image/*' });
		drop.appendChild(input);
		d.body.appendChild(drop);
		var list = el('ul', { className: 'au-upload__list', 'aria-label': 'Selected images' });
		d.body.appendChild(list);
		var f = el('label', { className: 'au-field', 'for': 'au-upload-desc' });
		f.appendChild(el('span', { className: 'au-field__label' }, 'Description (optional, used for every image)'));
		var desc = el('input', { className: 'au-input', id: 'au-upload-desc', type: 'text', autocomplete: 'off' });
		f.appendChild(desc);
		d.body.appendChild(f);
		d.body.appendChild(d.message);
		var cancel = el('button', { className: 'au-btn au-btn--ghost', type: 'button' }, 'Close');
		var go = el('button', { className: 'au-btn au-btn--primary', type: 'button' }, 'Upload');
		go.disabled = true;
		cancel.addEventListener('click', closeDialog);
		d.footer.appendChild(cancel);
		d.footer.appendChild(go);

		function pending() {
			var n = 0;
			each(items, function (it) {
				if (it.state !== 'done') {
					n += 1;
				}
			});
			return n;
		}

		function refresh() {
			var n = pending();
			go.disabled = running || n === 0;
			go.textContent = n ? 'Upload ' + n + (n === 1 ? ' image' : ' images') : 'Upload';
		}

		function setState(it, state, text, link) {
			it.state = state;
			it.li.setAttribute('data-state', state);
			it.status.textContent = '';
			if (link) {
				it.status.appendChild(el('a', { href: link, target: '_blank', rel: 'noopener' }, text));
			} else {
				it.status.textContent = text;
			}
		}

		function addFiles(files) {
			var skipped = 0;
			each(files, function (file) {
				if (!/^image\//.test(file.type)) {
					skipped += 1;
					return;
				}
				var li = el('li', { className: 'au-upload__item' });
				var thumb = el('img', { className: 'au-upload__thumb', alt: '' });
				var url = window.URL && window.URL.createObjectURL ? window.URL.createObjectURL(file) : '';
				if (url) {
					thumb.src = url;
				}
				var mid = el('div');
				var name = el('input', { className: 'au-input au-upload__name', type: 'text', 'aria-label': 'File name for ' + file.name });
				name.value = cleanFileName(file.name);
				mid.appendChild(name);
				mid.appendChild(el('span', { className: 'au-upload__meta' }, formatBytes(file.size)));
				var right = el('div');
				var status = el('span', { className: 'au-upload__status' }, 'Ready');
				var remove = el('button', { className: 'au-upload__remove', type: 'button', 'aria-label': 'Remove ' + file.name }, '×');
				right.appendChild(status);
				right.appendChild(remove);
				li.appendChild(thumb);
				li.appendChild(mid);
				li.appendChild(right);
				list.appendChild(li);
				var it = { file: file, li: li, name: name, status: status, url: url, state: 'ready' };
				items.push(it);
				remove.addEventListener('click', function () {
					if (running) {
						return;
					}
					items.splice(items.indexOf(it), 1);
					list.removeChild(li);
					if (it.url) {
						window.URL.revokeObjectURL(it.url);
					}
					refresh();
				});
			});
			d.say(skipped ? skipped + (skipped === 1 ? ' file was' : ' files were') + ' not an image. Use Upload files for other file types.' : '', 'caution');
			refresh();
		}

		input.addEventListener('change', function () {
			addFiles(input.files);
			input.value = '';
		});
		each(['dragenter', 'dragover'], function (type) {
			drop.addEventListener(type, function (e) {
				e.preventDefault();
				drop.classList.add('au-is-dragging');
			});
		});
		each(['dragleave', 'drop'], function (type) {
			drop.addEventListener(type, function (e) {
				e.preventDefault();
				drop.classList.remove('au-is-dragging');
				if (type === 'drop' && e.dataTransfer && e.dataTransfer.files) {
					addFiles(e.dataTransfer.files);
				}
			});
		});

		go.addEventListener('click', function () {
			var queue = [];
			each(items, function (it) {
				if (it.state !== 'done') {
					queue.push(it);
				}
			});
			if (!queue.length) {
				return;
			}
			running = true;
			refresh();
			var api = new mw.Api();
			var ok = 0;
			var failed = 0;
			function next(i) {
				if (i >= queue.length) {
					running = false;
					refresh();
					d.say(ok + ' uploaded' + (failed ? ', ' + failed + ' not uploaded. Fix the names marked in red and try again.' : '.'), failed ? 'error' : 'success');
					return;
				}
				var it = queue[i];
				var filename = cleanFileName(it.name.value);
				if (!filename) {
					setState(it, 'error', 'Name needed');
					failed += 1;
					next(i + 1);
					return;
				}
				it.name.value = filename;
				setState(it, 'working', 'Uploading…');
				api.upload(it.file, {
					filename: filename,
					comment: 'Image upload',
					text: desc.value.replace(/\s+/g, ' ').trim(),
					ignorewarnings: false
				}).then(function () {
					ok += 1;
					setState(it, 'done', 'Uploaded', mw.util.getUrl('File:' + filename));
					next(i + 1);
				}, function (code) {
					failed += 1;
					setState(it, 'error', UPLOAD_ERRORS[code] || ('Not uploaded (' + code + ')'));
					next(i + 1);
				});
			}
			d.say('Uploading…', 'caution');
			next(0);
		});

		d.onClose(function () {
			each(items, function (it) {
				if (it.url) {
					window.URL.revokeObjectURL(it.url);
				}
			});
		});
		drop.focus();
		input.focus();
	}
	AU.openUploadDialog = openUploadDialog;

	/* Icons for the header toolkit (24 px grid, drawn with strokes) */
	var ICONS = {
		create: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5"/><path d="M12.5 11v7M9 14.5h7"/></svg>',
		navigation: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M6 12h12M6 16h9M6 20h6"/><path d="M3 12v8"/></svg>',
		uploadImage: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="15" height="14" rx="1"/><path d="M2.5 16l4.5-4.5 4 4 2.5-2.5 4 4"/><circle cx="12.5" cy="9.5" r="1.4"/><path d="M20.5 13V3M17.5 6l3-3 3 3"/></svg>',
		uploadFile: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 14v6h16v-6"/></svg>'
	};

	function canEditInterface() {
		var groups = cfg('wgUserGroups') || [];
		return groups.indexOf('sysop') > -1 || groups.indexOf('content-moderator') > -1 ||
			groups.indexOf('bureaucrat') > -1 || groups.indexOf('interface-admin') > -1;
	}

	function buildHeaderTools() {
		if (!canEdit() || document.querySelector('.au-htools')) {
			return;
		}
		var host = document.querySelector('.fandom-community-header__top-container');
		if (!host) {
			return;
		}
		var group = el('div', { className: 'au-htools', role: 'toolbar', 'aria-label': 'Create and upload' });
		function add(kind, label, href, onClick) {
			var node = href ? el('a', { href: href }) : el('button', { type: 'button' });
			node.className = 'au-htools__btn au-htools__btn--' + kind;
			node.setAttribute('data-label', label);
			node.setAttribute('aria-label', label);
			node.innerHTML = ICONS[kind === 'create' ? 'create' : kind];
			if (onClick) {
				node.addEventListener('click', function (e) {
					e.preventDefault();
					onClick(node);
				});
			}
			group.appendChild(node);
		}
		var apiReady = !!(mw.Api && mw.Title);
		if (F.createDialog && apiReady) {
			add('create', 'New page', null, openCreateDialog);
		} else {
			add('create', 'New page', mw.util.getUrl('Special:CreatePage'));
		}
		add('navigation', 'Wiki navigation', mw.util.getUrl('MediaWiki:Wiki-navigation', canEditInterface() ? { action: 'edit' } : undefined));
		if (apiReady && mw.Api.prototype.upload && window.FormData) {
			add('uploadImage', 'Upload images', null, openUploadDialog);
		} else {
			add('uploadImage', 'Upload images', mw.util.getUrl('Special:Upload'));
		}
		add('uploadFile', 'Upload files', mw.util.getUrl('Special:Upload'));
		var tools = host.querySelector('.wiki-tools');
		if (tools && tools.parentNode) {
			tools.parentNode.insertBefore(group, tools);
		} else {
			host.appendChild(group);
		}
	}

	function buildToolbar() {
		var ns = cfg('wgNamespaceNumber');
		if (!canEdit() || document.querySelector('.au-toolbar')) {
			return;
		}
		if (!cfg('wgIsMainPage') && C.toolbarNamespaces.indexOf(ns) < 0) {
			return;
		}
		var host = document.querySelector('.mw-parser-output');
		if (!host) {
			return;
		}
		var bar = el('div', { className: 'au-toolbar', role: 'toolbar', 'aria-label': 'Editor tools' });
		bar.appendChild(el('span', { className: 'au-toolbar__label' }, 'Editor tools'));
		if (F.createDialog && mw.Api && mw.Title) {
			var make = el('button', { className: 'au-toolbar__btn', type: 'button' }, 'New page');
			make.addEventListener('click', function () {
				openCreateDialog(make);
			});
			bar.appendChild(make);
		}
		each([
			['Upload file', 'Special:Upload'],
			['Recent changes', 'Special:RecentChanges'],
			['Wanted pages', 'Special:WantedPages'],
			['Stubs', 'Category:Stubs'],
			['Needs images', 'Category:Pages needing images'],
			['Navigation', 'MediaWiki:Wiki-navigation']
		], function (item) {
			bar.appendChild(el('a', { className: 'au-toolbar__btn', href: mw.util.getUrl(item[1]) }, item[0]));
		});
		host.insertBefore(bar, host.firstChild);
	}

	/* ================================================================
	   21  START-UP
	   Global features run once; content features run on every
	   rendering of the content (page load and live preview).
	   ================================================================ */
	function safe(name, fn, arg) {
		try {
			fn(arg);
		} catch (e) {
			if (window.console && window.console.warn) {
				window.console.warn('[AU] ' + name + ' skipped:', e);
			}
		}
	}

	function onContent($content) {
		var root = contentRoot($content);
		if (F.classify) {
			safe('classify', applyClassification, root);
		}
		if (F.closingLine) {
			safe('closingLine', applyClosingLine, root);
		}
		/* These two always run: their CSS hides content until handled */
		safe('spoilers', setupSpoilers, root);
		safe('reveal', setupReveal, root);
		if (F.imageArrival) {
			safe('images', setupImages, root);
		}
		if (F.permalinks) {
			safe('permalinks', addPermalinks, root);
		}
		if (F.tableFilter) {
			safe('tableFilter', setupTableFilters, root);
		}
		if (F.floatGuard) {
			safe('tables', wrapWideTables, root);
			window.setTimeout(function () {
				safe('floatGuard', floatGuard, root);
			}, 400);
		}
		if (F.codeCopy) {
			safe('codeCopy', setupCodeCopy, root);
		}
		if (F.pointer) {
			safe('pointer', setupPointer, root);
		}
		if (F.counters) {
			safe('counters', setupCounters, root);
		}
		safe('tabs', setupTabs, root);
	}

	function onCollapsible() {
		if (F.navboxes) {
			safe('navboxes', enhanceNavboxes);
		}
	}

	function init() {
		bodyClass('au-js', true);
		safe('prefs', applyPrefs);
		if (F.dock) {
			safe('dock', buildDock);
		}
		safe('skip', buildSkipLink);
		safe('nav', tagNavTabs);
		if (F.backToTop || F.progress) {
			safe('scroll', buildScrollControls);
		}
		if (F.themeFlash) {
			safe('theme', watchTheme);
		}
		if (F.assets) {
			safe('assets', probeAssets);
		}
		if (F.ambient) {
			safe('ambient', setupAmbient);
		}
		if (F.idle) {
			safe('idle', setupIdle);
		}
		if (F.toolbar) {
			safe('toolbar', buildToolbar);
		}
		if (F.headerTools) {
			safe('headerTools', buildHeaderTools);
		}
		mw.hook('wikipage.content').add(onContent);
		mw.hook('wikipage.collapsibleContent').add(onCollapsible);
		if (F.subtitle) {
			safe('subtitle', applySubtitle);
		}
		/* Failsafe: nothing stays hidden if an observer never fires */
		window.setTimeout(function () {
			each(qsa('.au-fx-type:not(.au-is-revealed), .au-fx-ink:not(.au-is-revealed), .au-fx-strike:not(.au-is-revealed)'), function (n) {
				if (inView(n)) {
					revealNow(n);
				}
			});
		}, C.revealFailsafe);
		window.addEventListener('beforeprint', revealEverything);
		window.addEventListener('resize', throttleFrame(function () {
			if (F.floatGuard) {
				safe('floatGuard', floatGuard, document.querySelector('.mw-parser-output'));
			}
		}));
		if (window.matchMedia) {
			var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
			var onChange = function () {
				applyPrefs();
			};
			if (mq.addEventListener) {
				mq.addEventListener('change', onChange);
			} else if (mq.addListener) {
				mq.addListener(onChange);
			}
		}
	}

	mw.loader.using(['mediawiki.util', 'mediawiki.api', 'mediawiki.Title']).then(function () {
		$(init);
	}, function () {
		/* Without the API modules the reading features still run */
		C.features.createDialog = false;
		$(init);
	});

}(window, document, jQuery, mediaWiki));