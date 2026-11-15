/* Questbar RPG Wiki — MediaWiki:Common.js
 *
 * Works on computers, and on phones with "Desktop site" turned on in the browser menu:
 * Fandom never runs JavaScript on its mobile skin. Everything here is an extra — without it the wiki
 * still works, and the ✎ / ＋ buttons open the edit page with the line already written.
 *
 *  1) Remembers the language chosen with the language buttons.
 *  2) Skill Tree map: drag it with the mouse; tap a node to light up the path from the start;
 *     filter the map by type (or show only the nodes that still have no value).
 *  3) Edit in a small window instead of the edit page: map nodes, creatures and stages of the Bestiary.
 *  4) Group edit of map nodes, for administrators: select many nodes and change them all at once.
 *  5) Search and filters on the "All creatures" table of the Bestiary.
 *  6) Rune calculator on the Calculators page: evolve an item, see the new attributes, Gear Score and value,
 *     and compare it with another item. "Choose an item" fills a card with an item of Equipment/Data, and the
 *     numbers then follow the rarity. (Without this script the page shows the multiplier table.)
 *  7) Equipment page: search and filters (name, type, class, level); administrators get a button that
 *     creates the missing item pages ({{Item}}) and the redirects from the Portuguese names.
 *  8) Item pages: choose the enchantment level and see the attributes change; open the item in the rune calculator.
 *  9) Leaderboard page: who edited the wiki the most in the last 7, 30 or 90 days.
 * 10) DPS calculator on the Calculators page: damage per hit and per second of one or two characters, and a straw
 *     dummy that takes the hits at the character's attack speed (pixel art drawn here, on a <canvas>).
 * 2b) Skill Tree map: the gold cost of each node, the cheapest path with its total, and "🧮 Add up" (the sum of what the
 *     chosen nodes give; filtering a type in the legend also shows the sum of all its nodes).
 * 11) Tabs on the Calculators page: the buttons on top show one calculator at a time (Runes · DPS).
 *
 * The texts come from the modules (data-ed and data-f-* attributes) in the reader's language,
 * so a translation can be fixed in Module:Idioma, Module:Bestiário or Module:Calculadora without touching this page.
 */
(window.dev = window.dev || {}).profileTags = { noHideTags: true };   // MediaWiki:ProfileTags adds tags; the group tags stay
mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
	'use strict';

	var LINGUAS = ['en', 'es', 'pt', 'fr', 'de', 'ru', 'vi'];
	var ADMINS = ['sysop', 'bureaucrat', 'content-moderator'];
	// English texts, used only when a module does not send its own
	var EN = {
		salvar: 'Save', cancelar: 'Cancel', valor: 'Value (as in the game)', esp: 'Big node (special)', remover: 'Remove this node',
		salvando: 'Saving…', erro: 'Could not save:', completo: 'Open the full editor', tipo: 'Type', linha: 'Line',
		cam: '%d nodes from the start', semcam: 'No known path from the start yet',
		filtro: 'Show only:', semvalor: 'Missing value', tudo: 'Show all', achados: '%d nodes', maistipo: '＋ Type…',
		filtdica: 'Tap the icons in the legend (or pick a type here) to show only those nodes.',
		grupo: '✎ Group edit', grupodica: 'Tap nodes to select them, then change them all at once.', sel: '%d selected',
		iguais: 'Select same', iguaisdica: 'Every node with the same type, value and size as the last one you tapped',
		mesmotipo: 'Same type', visiveis: 'All shown', limpar: 'Clear', editarn: 'Edit %d', sair: 'Exit', grupotit: 'Edit %d nodes',
		mantertipo: 'Keep each node\'s type', mantervalor: 'Empty = keep each node\'s value', espmanter: 'Keep as it is',
		espsim: 'Big (special)', espnao: 'Normal', remsel: 'Delete these %d nodes', confirma: 'Delete %d nodes from the map?',
		novos: 'Choose a type: %d of the selected spaces are empty.', nada: 'Nothing would change.', linhas: 'Lines that will be saved',
		segurar: 'Tip: press and hold a node to start selecting several.',
		imagem: 'Image file', nota: 'Note', habdica: 'Several? Separate them with commas. "Name: description" also works.',
		naosei: 'Don\'t know', regiao: 'Region', incompleta: 'Someone is missing at the start of the list', add: 'Add',
		novo: 'New creature (name as in the game)', escolher: 'Choose a creature…', tirar: 'Remove from this stage',
		ordem: 'In the game\'s order, left to right.', subir: 'Move up', descer: 'Move down',
		todos: 'All', buscar: 'Search a name…', filtrar: 'Filter', mostrando: 'Showing %d of %d', limparf: 'Clear filters',
		classe: 'Class', estilo: 'Fighting style', elem: 'Damage type', gs: 'Gear Score',
		gsdica: 'Added to the account\'s Gear Score, even in reserve', habil: 'Ability', base: 'Base stats (no equipment)',
		naoaplica: 'not applicable',
		itemA: 'Your item', itemB: 'Other item', nivel: 'Level', rar: 'Current rarity', atrs: 'Attributes',
		atrsdica: 'they change with the rune', bons: 'Bonus', bonsdica: 'they don\'t change', addatr: '+ attribute', addbon: '+ bonus',
		valorop: 'Sell value (optional)', evoluir: 'Evolve with the rune', semruna: 'No rune', encslot: 'Slot enchantment', encdica: '+%s%% per level on all the attributes, bonus included. The enchantment belongs to the slot: whatever item you put there gets it too.', resultado: 'After the evolution',
		atual: 'now', escada: 'At each rarity', desconhecido: 'We don\'t know yet how much this rune raises the attributes. Add the numbers to %s.',
		novobonus: 'A new bonus may appear after the evolution; the game\'s preview and this calculator don\'t show it.',
		comparar: '＋ Compare with another item', semcomparar: '✕ Remove the comparison', comparacao: 'Comparison',
		diferenca: 'Difference', melhor: '%s is better: %s more Gear Score.', empate: 'Same Gear Score.',
		exemplo: 'Example', exdica: 'Example from the game: %s. Clear it and type the numbers of your item.',
		total: 'The numbers include the bonus lines.',
		escolheritem: 'Choose an item', trocar: 'Change', buscaitem: 'Search an item…', todostipos: 'All types',
		todasclasses: 'All classes', itensach: '%d items', semitem: 'No item found.', nivelc: 'Lv. %d', fechar: 'Close',
		itemdica: 'The attributes follow the rarity you choose. Type the purple bonuses of your copy below.',
		rardesc: 'Nobody knows yet how much this rarity multiplies the attributes. Add the numbers to %s.'
	};
	// map node types: CSS class -> word used in the list
	var TIPOS = [['ouro', 'gold'], ['xp', 'xp'], ['dano', 'damage'], ['velataque', 'attackspeed'], ['critico', 'critchance'],
		['danocritico', 'critdamage'], ['velmov', 'movespeed'], ['alcance', 'range'], ['hp', 'hp'], ['defesa', 'defense'],
		['bloqueio', 'block'], ['esquiva', 'dodge'], ['subjugacao', 'subjugation'], ['drop', 'drop'], ['venda', 'sellprice'],
		['offline', 'offline'], ['inventario', 'inventory'], ['vidasub', 'subjugatedhp'], ['tropa', 'troop'], ['bau', 'chest']];
	var PALAVRA = { inicio: 'start' };
	TIPOS.forEach(function (t) { PALAVRA[t[0]] = t[1]; });
	// Bestiary fields: word in the list -> icon
	var ATRS = [['hp', 'hp'], ['damage', 'dano'], ['attackspeed', 'velataque'], ['critchance', 'critico'], ['critdamage', 'danocritico'],
		['range', 'alcance'], ['defense', 'defesa'], ['dodge', 'esquiva'], ['block', 'bloqueio'], ['movespeed', 'velmov']];
	var CLASSES = [['mage', 'mago'], ['archer', 'arqueiro'], ['knight', 'cavaleiro'], ['universal', 'universal']];
	var ESTILOS = [['melee', 'corpo'], ['ranged', 'dist']];
	var ELEMS = [['physical', 'fisico'], ['earth', 'terra'], ['ice', 'gelo'], ['light', 'luz'], ['water', 'agua'],
		['fire', 'fogo'], ['dark', 'trevas'], ['poison', 'veneno'], ['lightning', 'raio']];
	var CAMPOS = ['class', 'style', 'element', 'gearscore', 'ability', 'note'];

	/* ---------- helpers ---------- */
	function lista(root, sel) {
		return Array.prototype.slice.call((root || document).querySelectorAll(sel));
	}
	function json(el, attr) {
		try { return JSON.parse((el && el.getAttribute(attr)) || '{}') || {}; } catch (e) { return {}; }
	}
	function criar(tag, classe, texto) {
		var el = document.createElement(tag);
		if (classe) { el.className = classe; }
		if (texto !== undefined) { el.textContent = texto; }
		return el;
	}
	function botao(classe, texto, acao) {
		var b = criar('button', classe, texto);
		b.type = 'button';
		if (acao) { b.addEventListener('click', acao); }
		return b;
	}
	function icone(classe) {
		var s = criar('span', 'qb-ico qb-ico-p qb-t-' + classe);
		var t = criar('span', 'qb-tile');
		t.appendChild(criar('span', 'qb-g qb-g-' + classe));
		s.appendChild(t);
		return s;
	}
	// "Edit %d" + 3 -> "Edit 3"
	function fmt(s) {
		var args = arguments, i = 1;
		return String(s).replace(/%[sd]/g, function () { return String(args[i++]); });
	}
	// texts: from the given elements (module attributes), then English
	function textos() {
		var fontes = [];
		for (var i = 0; i < arguments.length; i++) {
			if (arguments[i]) { fontes.push(json(arguments[i], 'data-f-tx'), json(arguments[i], 'data-ed')); }
		}
		return function (k) {
			for (var j = 0; j < fontes.length; j++) { if (fontes[j][k]) { return fontes[j][k]; } }
			return EN[k] || k;
		};
	}
	function linguaDe(el) {
		var l = el && el.getAttribute('lang');
		return LINGUAS.indexOf(l) >= 0 ? l : String(mw.config.get('wgUserLanguage') || 'en').slice(0, 2);
	}
	function norm(s) {
		s = String(s || '').toLowerCase();
		if (s.normalize) { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
		return s.replace(/[\s\-._\/()'’]/g, '');
	}
	function guardar(k, v) {
		try { window.localStorage.setItem(k, v); } catch (e) { /* private window: just don't remember */ }
	}
	function ler(k) {
		try { return window.localStorage.getItem(k); } catch (e) { return null; }
	}
	function ehAdmin() {
		var g = mw.config.get('wgUserGroups') || [];
		for (var i = 0; i < ADMINS.length; i++) { if (g.indexOf(ADMINS[i]) >= 0) { return true; } }
		return false;
	}
	// group edit of the map: administrators, and the names on MediaWiki:Custom-Skill-Tree-Masters (one per line;
	// only administrators can edit pages in the MediaWiki: namespace, so changing the list needs no script review)
	var mestres = null;
	function podeGrupo() {
		if (ehAdmin()) { return $.Deferred().resolve(true).promise(); }
		var eu = mw.config.get('wgUserName');
		if (!eu) { return $.Deferred().resolve(false).promise(); }
		if (!mestres) {
			mestres = new mw.Api().get({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: 'MediaWiki:Custom-Skill-Tree-Masters', formatversion: 2 })
				.then(function (r) {
					var pg = r.query && r.query.pages && r.query.pages[0];
					var txt = (pg && !pg.missing && pg.revisions) ? pg.revisions[0].slots.main.content : '';
					return txt.split('\n').map(function (l) { return l.replace(/^[*#\s]+|\s+$/g, '').replace(/^(User|Usuário|Utilisateur|Benutzer):/i, '').replace(/_/g, ' '); }).filter(Boolean);
				}, function () { return []; });
		}
		return mestres.then(function (nomes) { return nomes.indexOf(eu) >= 0; });
	}
	// what a ✎/＋ button would write in the edit box: page, section title and line
	function lerLink(a) {
		var u = new URL(a.href, location.href);
		var m = u.pathname.match(/\/wiki\/(.+)$/);
		var pagina = m ? decodeURIComponent(m[1]) : (u.searchParams.get('title') || '');
		return {
			pagina: pagina.replace(/_/g, ' '),
			titulo: u.searchParams.get('preloadtitle') || '',
			linha: u.searchParams.get('preloadparams[]') || '',
			href: a.href
		};
	}

	/* ---------- 1) remember the language ---------- */
	function lembrarIdioma() {
		var u = new URL(location.href);
		var pedido = (u.searchParams.get('uselang') || '').toLowerCase().slice(0, 2);
		if (LINGUAS.indexOf(pedido) >= 0) { guardar('qb-lingua', pedido); }
		var l = ler('qb-lingua');
		if (LINGUAS.indexOf(l) < 0) { return; }
		var atual = String(mw.config.get('wgUserLanguage') || 'en').toLowerCase().slice(0, 2);
		// a page with the language buttons opened without a language: open it again in the chosen one
		if (!pedido && l !== atual && mw.config.get('wgAction') === 'view' && document.querySelector('.qb-langs')) {
			u.searchParams.set('uselang', l);
			location.replace(u.toString());
			return;
		}
		if (l !== 'en') { levarIdioma(document, l); }
	}
	// address of a wiki page ("Golden Plate Armor" -> /wiki/Golden_Plate_Armor), with an optional query
	function urlPagina(p, q) {
		var t = encodeURIComponent(String(p).replace(/ /g, '_')).replace(/%2F/gi, '/').replace(/%3A/gi, ':');
		var u = String(mw.config.get('wgArticlePath') || '/wiki/$1').replace('$1', t);
		return q ? u + (u.indexOf('?') >= 0 ? '&' : '?') + q : u;
	}
	// links to the wiki's own pages keep the language
	function levarIdioma(root, l) {
		var artigo = String(mw.config.get('wgArticlePath') || '/wiki/$1').replace('$1', '');
		var script = String(mw.config.get('wgScript') || '/index.php');
		lista(root, 'a[href]').forEach(function (a) {
			var h = a.getAttribute('href') || '';
			if (h.charAt(0) === '#' || /^(javascript|mailto):/i.test(h)) { return; }
			var u;
			try { u = new URL(a.href, location.href); } catch (e) { return; }
			if (u.host !== location.host || u.searchParams.get('uselang')) { return; }
			if (u.pathname.indexOf(artigo) !== 0 && u.pathname !== script) { return; }
			u.searchParams.set('uselang', l);
			a.href = u.toString();
		});
	}

	/* ---------- 2) the map ---------- */
	function numClasse(el, re) {
		var m = String(el.className || '').match(re);
		return m ? parseInt(m[1], 10) : null;
	}
	function tipoDe(el) {
		var m = String(el.className || '').match(/\bqb-t-([a-z]+)\b/);
		return m ? m[1] : '';
	}
	// every node of the map with its position (from the rulers: the "0" column and row)
	function indice(tree) {
		if (tree.qbIdx) { return tree.qbIdx; }
		var idx = { mapa: {}, nos: [], vazios: [], pagina: '' };
		tree.qbIdx = idx;
		var grid = tree.querySelector('.qb-grid');
		var rx = grid && grid.querySelector('.qb-rx.qb-r0'), ry = grid && grid.querySelector('.qb-ry.qb-r0');
		if (!rx || !ry) { return idx; }
		var c0 = numClasse(rx, /\bqb-x(\d+)\b/), l0 = numClasse(ry, /\bqb-y(\d+)\b/);
		lista(grid, '.qb-c').forEach(function (c) {
			var col = numClasse(c, /\bqb-x(\d+)\b/), lin = numClasse(c, /\bqb-y(\d+)\b/);
			if (col === null || lin === null) { return; }
			var no = { el: c, x: col - c0, y: l0 - lin };
			no.k = no.x + ',' + no.y;
			c.qbNo = no;
			var a = c.querySelector('a[href*="preloadparams"]');
			if (a && !idx.pagina) { idx.pagina = lerLink(a).pagina; }
			if (c.classList.contains('qb-plus')) { no.novo = true; idx.vazios.push(no); return; }
			no.tipo = tipoDe(c);
			no.custo = parseInt(c.getAttribute('data-g') || '0', 10) || 0;
			no.esp = c.classList.contains('qb-esp');
			var v = c.querySelector('.qb-info-val');
			var sem = !v || v.classList.contains('qb-info-sem');
			no.semValor = sem && no.tipo !== 'inicio';
			no.valor = sem ? '' : v.textContent.trim();
			idx.mapa[no.k] = no;
			idx.nos.push(no);
		});
		return idx;
	}

	// drag with the mouse; the map opens centered on the start
	function arrastar(scroll) {
		var apertado = false, moveu = false, x0, y0, sl, st;
		var inicio = scroll.querySelector('.qb-start');
		if (inicio && !location.hash) {
			var a = inicio.getBoundingClientRect(), b = scroll.getBoundingClientRect();
			scroll.scrollLeft += a.left - b.left - scroll.clientWidth / 2 + a.width / 2;
			scroll.scrollTop += a.top - b.top - scroll.clientHeight / 2 + a.height / 2;
		}
		scroll.addEventListener('mousedown', function (e) {
			if (e.button !== 0 || e.target.closest('a, button, input, select')) { return; }
			apertado = true; moveu = false;
			x0 = e.clientX; y0 = e.clientY; sl = scroll.scrollLeft; st = scroll.scrollTop;
		});
		window.addEventListener('mousemove', function (e) {
			if (!apertado) { return; }
			var dx = e.clientX - x0, dy = e.clientY - y0;
			if (Math.abs(dx) + Math.abs(dy) > 4) { moveu = true; scroll.style.cursor = 'grabbing'; }
			scroll.scrollLeft = sl - dx; scroll.scrollTop = st - dy;
		});
		window.addEventListener('mouseup', function () { apertado = false; scroll.style.cursor = ''; });
		// a drag is not a click
		scroll.addEventListener('click', function (e) {
			if (moveu) { e.preventDefault(); e.stopImmediatePropagation(); moveu = false; }
		}, true);
	}

	// path from the start: the cheapest in gold (each node costs what the game asks to unlock it);
	// with no costs on the list it is simply the shortest one
	var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
	function bfs(idx) {
		if (idx.dist) { return; }
		idx.dist = {}; idx.pai = {}; idx.ouro = {};
		var ini = idx.mapa['0,0'];
		if (!ini) { return; }
		var peso = {}, feito = {}, aberto = [ini.k];
		peso[ini.k] = 0; idx.dist[ini.k] = 0; idx.ouro[ini.k] = 0;
		while (aberto.length) {
			var m = 0;
			for (var q = 1; q < aberto.length; q++) { if (peso[aberto[q]] < peso[aberto[m]]) { m = q; } }
			var k = aberto.splice(m, 1)[0];
			if (feito[k]) { continue; }
			feito[k] = true;
			var a = idx.mapa[k];
			for (var d = 0; d < 4; d++) {
				var kk = (a.x + DIRS[d][0]) + ',' + (a.y + DIRS[d][1]), b = idx.mapa[kk];
				if (!b || feito[kk]) { continue; }
				var p = peso[k] + (b.custo || 0) + 1e-3;
				if (peso[kk] === undefined || p < peso[kk]) {
					peso[kk] = p; idx.pai[kk] = k; idx.dist[kk] = idx.dist[k] + 1; idx.ouro[kk] = idx.ouro[k] + (b.custo || 0);
					aberto.push(kk);
				}
			}
		}
	}
	function limparCaminho(tree) {
		tree.classList.remove('qb-com-cam');
		lista(tree, '.qb-cam').forEach(function (e) { e.classList.remove('qb-cam'); });
		lista(tree, '.qb-cam-l').forEach(function (e) { e.classList.remove('qb-cam-l'); });
		lista(tree, '.qb-info-cam').forEach(function (e) { e.parentNode.removeChild(e); });
	}
	function mostrarCaminho(tree, no) {
		var idx = indice(tree), t = textos(tree);
		limparCaminho(tree);
		bfs(idx);
		var d = idx.dist[no.k];
		var pos = no.el.querySelector('.qb-info-pos');
		if (pos && no.k !== '0,0') {
			pos.appendChild(criar('span', 'qb-info-cam', ' · ' + (d === undefined ? t('semcam') : fmt(t('cam'), d))));
			if (d !== undefined && idx.ouro[no.k]) {
				pos.appendChild(criar('span', 'qb-info-cam qb-info-camg', '💰 ' + milhar(idx.ouro[no.k]) + ' · ' + sm(tree).barato));
			}
		}
		if (d === undefined) { return; }
		tree.classList.add('qb-com-cam');
		var k = no.k;
		while (k !== undefined) {
			var atual = idx.mapa[k], kp = idx.pai[k];
			atual.el.classList.add('qb-cam');
			if (kp !== undefined) {
				var p = idx.mapa[kp], liga = null;
				if (p.x === atual.x - 1) { liga = p.el.querySelector('.qb-lr'); }
				else if (p.x === atual.x + 1) { liga = atual.el.querySelector('.qb-lr'); }
				else if (p.y === atual.y + 1) { liga = p.el.querySelector('.qb-ld'); }
				else if (p.y === atual.y - 1) { liga = atual.el.querySelector('.qb-ld'); }
				if (liga) { liga.classList.add('qb-cam-l'); }
			}
			k = kp;
		}
	}

	// filter: types chosen in the legend (or in the bar) and/or "missing value"
	function filtro(tree) {
		if (!tree.qbFiltro) { tree.qbFiltro = { tipos: [], semValor: false }; }
		return tree.qbFiltro;
	}
	function alternarTipo(tree, tipo) {
		var f = filtro(tree), i = f.tipos.indexOf(tipo);
		if (i >= 0) { f.tipos.splice(i, 1); } else { f.tipos.push(tipo); }
		aplicarFiltro(tree);
	}
	function aplicarFiltro(tree) {
		var idx = indice(tree), f = filtro(tree);
		var ativo = f.tipos.length > 0 || f.semValor, n = 0;
		idx.nos.forEach(function (no) {
			var ok = (!f.tipos.length || f.tipos.indexOf(no.tipo) >= 0) && (!f.semValor || no.semValor);
			no.el.classList.toggle('qb-ok', ativo && ok);
			if (ok) { n++; }
		});
		tree.classList.toggle('qb-filtrando', ativo);
		lista(document, '.qb-leg-i').forEach(function (item) {
			item.classList.toggle('qb-leg-on', f.tipos.indexOf(tipoDe(item)) >= 0);
		});
		desenharBarra(tree, ativo, n);
		atualizarGrupo(tree);
	}
	function barraMapa(tree) {
		var t = textos(tree), nomes = json(tree, 'data-nomes'), idx = indice(tree);
		var bar = criar('div', 'qb-fbar');
		bar.setAttribute('lang', linguaDe(tree));
		var l1 = criar('div', 'qb-fbar-l');
		l1.appendChild(criar('span', 'qb-fbar-k', t('filtro')));
		var chips = criar('span', 'qb-fbar-chips');
		l1.appendChild(chips);
		var conta = {};
		idx.nos.forEach(function (no) { conta[no.tipo] = (conta[no.tipo] || 0) + 1; });
		var sel = criar('select', 'qb-fbar-sel');
		sel.appendChild(new Option(t('maistipo'), ''));
		TIPOS.forEach(function (x) {
			if (conta[x[0]]) { sel.appendChild(new Option((nomes[x[0]] || x[1]) + ' (' + conta[x[0]] + ')', x[0])); }
		});
		sel.addEventListener('change', function () {
			if (sel.value && filtro(tree).tipos.indexOf(sel.value) < 0) { alternarTipo(tree, sel.value); }
			sel.value = '';
		});
		l1.appendChild(sel);
		var sv = botao('qb-fbar-b qb-fbar-sv', t('semvalor'), function () {
			filtro(tree).semValor = !filtro(tree).semValor;
			aplicarFiltro(tree);
		});
		l1.appendChild(sv);
		var todos = botao('qb-fbar-b qb-fbar-x', t('tudo'), function () {
			filtro(tree).tipos = []; filtro(tree).semValor = false;
			aplicarFiltro(tree);
		});
		l1.appendChild(todos);
		var n = criar('span', 'qb-fbar-n');
		l1.appendChild(n);
		var bs = botao('qb-fbar-b qb-fbar-s', sm(tree).somar, function () { alternarSoma(tree); });
		bs.title = sm(tree).dica;
		l1.appendChild(bs);
		tree.qbBotaoSoma = bs;
		podeGrupo().then(function (pode) {
			if (!pode) { return; }
			var g = botao('qb-fbar-b qb-fbar-g', t('grupo'), function () { alternarGrupo(tree); });
			g.title = t('segurar');
			l1.insertBefore(g, n);
			tree.qbBotaoGrupo = g;
		});
		bar.appendChild(l1);
		var soma = criar('div', 'qb-fbar-soma');
		bar.appendChild(soma);
		var dica = criar('div', 'qb-fbar-dica', t('filtdica'));
		bar.appendChild(dica);
		tree.parentNode.insertBefore(bar, tree);
		tree.qbBarra = { chips: chips, sv: sv, todos: todos, n: n, soma: soma, dica: dica, nomes: nomes, t: t };
		desenharBarra(tree, false, 0);
	}
	function desenharBarra(tree, ativo, n) {
		var b = tree.qbBarra;
		if (!b) { return; }
		var f = filtro(tree);
		b.chips.textContent = '';
		f.tipos.forEach(function (tipo) {
			var c = botao('qb-fchip', '', function () { alternarTipo(tree, tipo); });
			c.appendChild(icone(tipo));
			c.appendChild(document.createTextNode((b.nomes[tipo] || PALAVRA[tipo] || tipo) + ' ✕'));
			b.chips.appendChild(c);
		});
		b.sv.classList.toggle('qb-on', f.semValor);
		b.todos.style.display = ativo ? '' : 'none';
		b.n.textContent = ativo ? fmt(b.t('achados'), n) : '';
		b.soma.textContent = '';
		if (ativo) {
			var r = somar(indice(tree).nos.filter(function (no) { return no.el.classList.contains('qb-ok'); }));
			b.soma.textContent = r.lin.slice(0, 6).map(function (l) { return (b.nomes[l.tipo] || l.tipo) + ' ' + textoSoma(tree, l, l.s.u === 'min'); }).join(' · ') +
				(r.ouro ? ' · 💰 ' + milhar(r.ouro) : '');
		}
		cartaoSoma(tree);
		b.dica.style.display = ativo ? 'none' : '';
	}
	function legenda(tree) {
		lista(document, '.qb-leg-i').forEach(function (item) {
			var tipo = tipoDe(item);
			if (!tipo || tipo === 'inicio' || item.getAttribute('data-qb-f')) { return; }
			item.setAttribute('data-qb-f', '1');
			item.setAttribute('role', 'button');
			item.tabIndex = 0;
			item.addEventListener('click', function () { alternarTipo(tree, tipo); });
			item.addEventListener('keydown', function (e) {
				if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternarTipo(tree, tipo); }
			});
		});
	}

	/* ---------- 2b) the map: add up what the chosen nodes give, and the gold they cost ---------- */
	var SM = {
		en: { somar: '🧮 Add up', tit: 'Sum of %d nodes', dica: 'Tap nodes to add up what they give. To add a whole type, pick it in the legend and tap "All shown".', vis: 'All shown', limpar: 'Clear', sair: 'Exit', ouro: 'Gold to unlock', base: 'with the 6 h base', nada: 'No node chosen yet.', barato: 'cheapest path' },
		es: { somar: '🧮 Sumar', tit: 'Suma de %d nodos', dica: 'Toca los nodos para sumar lo que dan. Para sumar un tipo entero, elígelo en la leyenda y toca «Todos los visibles».', vis: 'Todos los visibles', limpar: 'Limpiar', sair: 'Salir', ouro: 'Oro para desbloquear', base: 'con la base de 6 h', nada: 'Aún no hay nodos elegidos.', barato: 'camino más barato' },
		pt: { somar: '🧮 Somar', tit: 'Soma de %d nós', dica: 'Toque nos nós para somar o que eles dão. Para somar um tipo inteiro, escolha o tipo na legenda e toque em “Todos os visíveis”.', vis: 'Todos os visíveis', limpar: 'Limpar', sair: 'Sair', ouro: 'Gold para liberar', base: 'com a base de 6 h', nada: 'Nenhum nó escolhido ainda.', barato: 'caminho mais barato' },
		fr: { somar: '🧮 Additionner', tit: 'Somme de %d nœuds', dica: 'Touchez les nœuds pour additionner ce qu\'ils donnent. Pour tout un type, choisissez-le dans la légende puis touchez « Tous les visibles ».', vis: 'Tous les visibles', limpar: 'Effacer', sair: 'Quitter', ouro: 'Or pour débloquer', base: 'avec la base de 6 h', nada: 'Aucun nœud choisi.', barato: 'chemin le moins cher' },
		de: { somar: '🧮 Addieren', tit: 'Summe von %d Knoten', dica: 'Tippe auf Knoten, um zu addieren, was sie geben. Für einen ganzen Typ wähle ihn in der Legende und tippe auf „Alle sichtbaren“.', vis: 'Alle sichtbaren', limpar: 'Leeren', sair: 'Beenden', ouro: 'Gold zum Freischalten', base: 'mit der Basis von 6 h', nada: 'Noch kein Knoten gewählt.', barato: 'günstigster Weg' },
		ru: { somar: '🧮 Сложить', tit: 'Сумма %d узлов', dica: 'Нажимайте на узлы, чтобы сложить их бонусы. Чтобы сложить целый тип, выберите его в легенде и нажмите «Все видимые».', vis: 'Все видимые', limpar: 'Очистить', sair: 'Выйти', ouro: 'Золото на открытие', base: 'с базой 6 ч', nada: 'Узлы ещё не выбраны.', barato: 'самый дешёвый путь' },
		vi: { somar: '🧮 Cộng dồn', tit: 'Tổng của %d nút', dica: 'Chạm vào các nút để cộng những gì chúng cho. Để cộng cả một loại, chọn loại đó trong chú giải rồi chạm “Tất cả đang hiện”.', vis: 'Tất cả đang hiện', limpar: 'Xóa', sair: 'Thoát', ouro: 'Vàng để mở khóa', base: 'với mức gốc 6 giờ', nada: 'Chưa chọn nút nào.', barato: 'đường rẻ nhất' }
	};
	function sm(tree) { return SM[linguaDe(tree)] || SM.en; }
	// 4654764 -> "4,654,764" (the way the game writes gold)
	function milhar(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
	// "+18.6%" -> {n: 18.6, u: '%'}; "+15 min" -> {n: 15, u: 'min'}; "+1 slot" -> {n: 1, u: 'slot'}
	function valorNum(v) {
		var m = String(v || '').replace(',', '.').match(/[-+]?\d+(?:\.\d+)?/);
		if (!m) { return null; }
		return { n: parseFloat(m[0]), u: /%/.test(v) ? '%' : (/min/i.test(v) ? 'min' : (/slot/i.test(v) ? 'slot' : '')) };
	}
	function horas(min) {
		var h = Math.floor(min / 60), m = Math.round(min - h * 60);
		return ((h ? h + ' h ' : '') + (m || !h ? (m < 10 && h ? '0' : '') + m + ' min' : '')).trim();
	}
	// the sums of a list of nodes: per type (in the order of the legend) and the gold
	function somar(nos) {
		var por = {}, ouro = 0;
		nos.forEach(function (no) {
			ouro += no.custo || 0;
			var v = valorNum(no.valor);
			if (!v || no.tipo === 'inicio') { return; }
			var s = por[no.tipo] || (por[no.tipo] = { n: 0, u: v.u, q: 0 });
			s.n += v.n;
			s.q++;
		});
		var lin = [];
		TIPOS.forEach(function (x) { if (por[x[0]]) { lin.push({ tipo: x[0], s: por[x[0]] }); } });
		return { lin: lin, ouro: ouro };
	}
	function textoSoma(tree, l, longo) {
		var s = l.s, n = Math.round(s.n * 100) / 100;
		if (s.u === 'min') {
			return '+' + horas(s.n) + (longo ? ' → ' + horas(360 + s.n) + ' (' + sm(tree).base + ')' : '');
		}
		return '+' + n + (s.u === '%' ? '%' : (s.u === 'slot' ? ' slot' : ''));
	}
	function escolhidos(tree) {
		if (!tree.qbSoma) {
			tree.qbSoma = {};
			var salvo = [];
			try { salvo = JSON.parse(ler('qb-soma') || '[]'); } catch (e) { salvo = []; }
			var idx = indice(tree);
			(salvo instanceof Array ? salvo : []).forEach(function (k) {
				var no = idx.mapa[k];
				if (no && k !== '0,0') { tree.qbSoma[k] = no; no.el.classList.add('qb-soma-sel'); }
			});
		}
		return tree.qbSoma;
	}
	function marcarSoma(tree, no, forcar) {
		if (!no || no.novo || no.k === '0,0') { return; }
		var e = escolhidos(tree), on = (forcar === undefined) ? !e[no.k] : forcar;
		if (on) { e[no.k] = no; } else { delete e[no.k]; }
		no.el.classList.toggle('qb-soma-sel', on);
	}
	function salvarSoma(tree) { guardar('qb-soma', JSON.stringify(Object.keys(escolhidos(tree)))); }
	function alternarSoma(tree, ligar) {
		var on = (ligar === undefined) ? !tree.classList.contains('qb-soma') : ligar;
		if (on && tree.classList.contains('qb-grupo')) { alternarGrupo(tree, false); }
		tree.classList.toggle('qb-soma', on);
		limparCaminho(tree);
		if (document.activeElement && tree.contains(document.activeElement)) { document.activeElement.blur(); }
		if (tree.qbBotaoSoma) { tree.qbBotaoSoma.classList.toggle('qb-on', on); }
		escolhidos(tree);
		cartaoSoma(tree);
	}
	// the card in the corner with the sums (only while "Add up" is on)
	function cartaoSoma(tree) {
		var card = tree.qbCartao;
		if (!tree.classList.contains('qb-soma')) {
			if (card && card.parentNode) { card.parentNode.removeChild(card); }
			tree.qbCartao = null;
			return;
		}
		var T = sm(tree), nomes = json(tree, 'data-nomes');
		if (!card) {
			card = criar('div', 'qb-scard');
			card.setAttribute('lang', linguaDe(tree));
			document.body.appendChild(card);
			tree.qbCartao = card;
		}
		card.textContent = '';
		var e = escolhidos(tree), nos = Object.keys(e).map(function (k) { return e[k]; });
		var r = somar(nos);
		card.appendChild(criar('div', 'qb-scard-t', fmt(T.tit, nos.length)));
		var corpo = criar('div', 'qb-scard-b');
		if (!nos.length) { corpo.appendChild(criar('div', 'qb-scard-dica', T.dica)); }
		r.lin.forEach(function (l) {
			var li = criar('div', 'qb-scard-l');
			li.appendChild(icone(l.tipo));
			li.appendChild(criar('span', 'qb-scard-n', (nomes[l.tipo] || PALAVRA[l.tipo] || l.tipo) + ' ×' + l.s.q));
			li.appendChild(criar('span', 'qb-scard-v', textoSoma(tree, l, true)));
			corpo.appendChild(li);
		});
		card.appendChild(corpo);
		if (nos.length) { card.appendChild(criar('div', 'qb-scard-g', '💰 ' + T.ouro + ': ' + milhar(r.ouro))); }
		var bs = criar('div', 'qb-scard-bs');
		if (tree.classList.contains('qb-filtrando')) {
			bs.appendChild(botao('qb-fbar-b', T.vis, function () {
				indice(tree).nos.forEach(function (no) { if (no.el.classList.contains('qb-ok')) { marcarSoma(tree, no, true); } });
				salvarSoma(tree); cartaoSoma(tree);
			}));
		}
		var lb = botao('qb-fbar-b', T.limpar, function () {
			Object.keys(escolhidos(tree)).forEach(function (k) { marcarSoma(tree, escolhidos(tree)[k], false); });
			salvarSoma(tree); cartaoSoma(tree);
		});
		lb.disabled = !nos.length;
		bs.appendChild(lb);
		bs.appendChild(botao('qb-fbar-b qb-fbar-x', T.sair, function () { alternarSoma(tree, false); }));
		card.appendChild(bs);
	}
	// in "Add up", a tap chooses the node instead of opening it
	function modoSoma(tree, scroll) {
		scroll.addEventListener('click', function (e) {
			if (!tree.classList.contains('qb-soma')) { return; }
			var c = e.target.closest('.qb-c');
			e.preventDefault();
			e.stopImmediatePropagation();
			if (c && c.qbNo) { marcarSoma(tree, c.qbNo); salvarSoma(tree); cartaoSoma(tree); }
		}, true);
		scroll.addEventListener('focusin', function () {
			if (tree.classList.contains('qb-soma') && document.activeElement) { document.activeElement.blur(); }
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && tree.classList.contains('qb-soma')) { alternarSoma(tree, false); }
		});
	}
	function cssSoma() {
		return '.qb-tree .qb-c.qb-soma-sel .qb-cell .qb-tile{outline:3px solid #7dff8a;outline-offset:2px;box-shadow:0 0 12px #7dff8a}' +
			'.qb-tree.qb-soma .qb-c:not(.qb-soma-sel) .qb-cell .qb-tile{opacity:.55}.qb-tree.qb-soma .qb-cell{cursor:copy}' +
			'.qb-fbar-s{color:#dcffd6;border-color:#3f8a3a;background:#132a12}.qb-fbar-s.qb-on{color:#0e2a0b;background:#7dff8a;border-color:#7dff8a}' +
			'.qb-fbar-soma{font-size:12px;color:#ffe9b5}' +
			'.qb-info-camg{display:block;margin-top:2px;font-size:9px;color:#ffd76a}' +
			'.qb-scard{position:fixed;right:12px;bottom:12px;z-index:1000;width:min(330px,calc(100vw - 24px));max-height:70vh;display:flex;flex-direction:column;box-sizing:border-box;padding:10px 12px;' +
			'background:#1b120b;color:#f3e3c3;border:3px solid #3f8a3a;border-radius:6px;box-shadow:0 0 0 2px #0e2a0b,0 10px 24px rgba(0,0,0,.6);font-size:13px}' +
			'.qb-scard-t{' + PX + 'font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#7dff8a;margin-bottom:6px}' +
			'.qb-scard-b{overflow:auto;min-height:0}.qb-scard-l{display:flex;align-items:center;gap:6px;padding:3px 0;border-bottom:1px solid rgba(255,234,176,.08)}' +
			'.qb-scard-n{flex:1 1 auto;min-width:0}.qb-scard-v{color:#fff1d0;font-weight:bold;text-align:right;font-variant-numeric:tabular-nums}' +
			'.qb-scard-g{margin-top:6px;padding:5px 7px;background:#2b1d12;border-radius:3px;color:#ffd76a;font-weight:bold;font-variant-numeric:tabular-nums}' +
			'.qb-scard-dica{font-size:12px;color:#bfa98a;line-height:1.45}.qb-scard-bs{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}' +
			'.qb-scard-t:lang(vi){font-family:VT323,monospace;font-size:16px}';
	}

	/* ---------- 3) group edit (administrators) ---------- */
	function selecao(tree) {
		if (!tree.qbSel) { tree.qbSel = {}; }
		return tree.qbSel;
	}
	function alternarGrupo(tree, ligar) {
		var on = (ligar === undefined) ? !tree.classList.contains('qb-grupo') : ligar;
		if (on && tree.classList.contains('qb-soma')) { alternarSoma(tree, false); }
		tree.classList.toggle('qb-grupo', on);
		limparCaminho(tree);
		if (document.activeElement && tree.contains(document.activeElement)) { document.activeElement.blur(); }
		if (tree.qbBotaoGrupo) { tree.qbBotaoGrupo.classList.toggle('qb-on', on); }
		if (!on) { limparSel(tree); }
		barraGrupo(tree, on);
	}
	function alternarSel(tree, no, forcar) {
		var sel = selecao(tree);
		var on = (forcar === undefined) ? !sel[no.k] : forcar;
		if (on) {
			sel[no.k] = no;
			if (!no.novo) { tree.qbRef = no; }
		} else {
			delete sel[no.k];
		}
		no.el.classList.toggle('qb-sel', on);
		atualizarGrupo(tree);
	}
	function limparSel(tree) {
		var sel = selecao(tree);
		Object.keys(sel).forEach(function (k) { sel[k].el.classList.remove('qb-sel'); });
		tree.qbSel = {};
		tree.qbRef = null;
		atualizarGrupo(tree);
	}
	function selecionar(tree, teste) {
		indice(tree).nos.forEach(function (no) { if (teste(no)) { alternarSel(tree, no, true); } });
	}
	function barraGrupo(tree, on) {
		var bar = tree.qbGbar;
		if (!on) {
			if (bar && bar.parentNode) { bar.parentNode.removeChild(bar); }
			tree.qbGbar = null;
			return;
		}
		if (bar) { return; }
		var t = textos(tree);
		bar = criar('div', 'qb-gbar');
		bar.setAttribute('lang', linguaDe(tree));
		var q = {};
		q.n = criar('span', 'qb-gbar-n');
		q.iguais = botao('qb-gbar-b', t('iguais'), function () {
			var r = tree.qbRef;
			if (r) { selecionar(tree, function (no) { return no.tipo === r.tipo && no.valor === r.valor && no.esp === r.esp; }); }
		});
		q.iguais.title = t('iguaisdica');
		q.tipo = botao('qb-gbar-b', t('mesmotipo'), function () {
			var r = tree.qbRef;
			if (r) { selecionar(tree, function (no) { return no.tipo === r.tipo; }); }
		});
		q.vis = botao('qb-gbar-b', t('visiveis'), function () {
			selecionar(tree, function (no) { return no.el.classList.contains('qb-ok'); });
		});
		q.limpar = botao('qb-gbar-b', t('limpar'), function () { limparSel(tree); });
		q.ok = botao('qb-gbar-ok', '', function () { editarGrupo(tree); });
		q.sair = botao('qb-gbar-x', t('sair'), function () { alternarGrupo(tree, false); });
		q.dica = criar('div', 'qb-gbar-dica', t('grupodica'));
		[q.n, q.iguais, q.tipo, q.vis, q.limpar, q.ok, q.sair, q.dica].forEach(function (x) { bar.appendChild(x); });
		bar.qb = q;
		document.body.appendChild(bar);
		tree.qbGbar = bar;
		atualizarGrupo(tree);
	}
	function atualizarGrupo(tree) {
		var bar = tree.qbGbar;
		if (!bar) { return; }
		var t = textos(tree), q = bar.qb, n = Object.keys(selecao(tree)).length;
		q.n.textContent = fmt(t('sel'), n);
		q.ok.textContent = fmt(t('editarn'), n);
		q.ok.disabled = !n;
		q.iguais.disabled = q.tipo.disabled = !tree.qbRef;
		q.limpar.disabled = !n;
		q.vis.style.display = tree.classList.contains('qb-filtrando') ? '' : 'none';
		q.dica.style.display = n ? 'none' : '';
	}
	// tap selects in group mode; press and hold a node turns group mode on
	function modoGrupo(tree, scroll) {
		var timer = null, alvo = null, segurou = false, x0 = 0, y0 = 0;
		function cancelar() { if (timer) { clearTimeout(timer); timer = null; } }
		scroll.addEventListener('pointerdown', function (e) {
			if (tree.classList.contains('qb-grupo') || tree.classList.contains('qb-soma') || (e.pointerType === 'mouse' && e.button !== 0)) { return; }
			var cel = e.target.closest('.qb-cell');
			var c = cel && cel.parentNode;
			if (!c || !c.qbNo || c.qbNo.novo) { return; }
			alvo = c.qbNo; x0 = e.clientX; y0 = e.clientY; segurou = false;
			cancelar();
			timer = setTimeout(function () {
				timer = null;
				segurou = true;
				alternarGrupo(tree, true);
				alternarSel(tree, alvo, true);
				if (navigator.vibrate) { navigator.vibrate(30); }
			}, 550);
		});
		scroll.addEventListener('pointermove', function (e) {
			if (timer && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 10) { cancelar(); }
		});
		scroll.addEventListener('pointerup', cancelar);
		scroll.addEventListener('pointercancel', cancelar);
		scroll.addEventListener('scroll', cancelar);
		scroll.addEventListener('contextmenu', function (e) { if (timer || segurou) { e.preventDefault(); } });
		scroll.addEventListener('click', function (e) {
			if (segurou) { e.preventDefault(); e.stopImmediatePropagation(); segurou = false; return; }
			if (!tree.classList.contains('qb-grupo')) { return; }
			var c = e.target.closest('.qb-c');
			e.preventDefault();
			e.stopImmediatePropagation();
			if (c && c.qbNo) { alternarSel(tree, c.qbNo); }
		}, true);
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && tree.classList.contains('qb-grupo') && !document.querySelector('.qb-ed-raiz')) {
				alternarGrupo(tree, false);
			}
		});
	}

	/* ---------- 4) small edit windows ---------- */
	// "x, y | type | value | note | special" <-> parts
	function lerLinhaNo(s) {
		var p = String(s || '').split('|').map(function (x) { return x.trim(); });
		var r = { xy: p[0] || '', tipo: (p[1] && p[1] !== 'TYPE') ? p[1] : '', valor: '', notas: [], esp: false };
		var resto = p.slice(2).filter(function (x) {
			if (/^(special|especial|spécial|★|\*)$/i.test(x)) { r.esp = true; return false; }
			return true;
		});
		r.valor = (resto[0] && resto[0] !== 'VALUE') ? resto[0] : '';
		r.notas = resto.slice(1).filter(function (x) { return x !== ''; });
		return r;
	}
	function montarLinhaNo(r) {
		var p = [r.xy, r.tipo || 'TYPE'];
		if (r.valor || r.notas.length || r.esp) { p.push(r.valor); }
		p = p.concat(r.notas);
		if (r.esp) { p.push('special'); }
		return p.join(' | ');
	}
	function linhaDoNo(no) {
		var a = no.el.querySelector('a[href*="preloadparams"]');
		var d = a ? lerLink(a) : null;
		if (d && d.linha) { return lerLinhaNo(d.linha); }
		return { xy: no.x + ', ' + no.y, tipo: no.novo ? '' : (PALAVRA[no.tipo] || no.tipo), valor: no.valor || '', notas: [], esp: !!no.esp };
	}
	function copiaNo(r) {
		return { xy: r.xy, tipo: r.tipo, valor: r.valor, notas: r.notas.slice(), esp: r.esp };
	}

	function janela(caixa, titulo) {
		lista(document, '.qb-ed-raiz').forEach(function (x) { x.parentNode.removeChild(x); });
		// its own "mw-parser-output" box on the page body: the wiki's icon styles apply,
		// and nothing in Fandom's layout can move the fixed window
		var raiz = criar('div', 'mw-parser-output qb-ed-raiz');
		var fundo = criar('div', 'qb-ed-fundo');
		var jan = criar('div', 'qb-ed');
		jan.setAttribute('lang', linguaDe(caixa));
		jan.setAttribute('role', 'dialog');
		fundo.appendChild(jan);
		raiz.appendChild(fundo);
		jan.appendChild(criar('div', 'qb-ed-t', titulo));
		function esc(e) { if (e.key === 'Escape') { fechar(); } }
		function fechar() {
			if (raiz.parentNode) { raiz.parentNode.removeChild(raiz); }
			document.removeEventListener('keydown', esc);
		}
		document.addEventListener('keydown', esc);
		fundo.addEventListener('click', function (e) { if (e.target === fundo) { fechar(); } });
		document.body.appendChild(raiz);
		return { jan: jan, fechar: fechar };
	}
	function campo(jan, rotulo, valor, exemplo) {
		var l = criar('label', 'qb-ed-k', rotulo);
		var i = criar('input', 'qb-ed-in');
		i.type = 'text';
		i.value = valor || '';
		i.placeholder = exemplo || '';
		l.appendChild(i);
		jan.appendChild(l);
		return i;
	}
	function marcar(jan, rotulo, valor, aoMudar) {
		var l = criar('label', 'qb-ed-ch');
		var c = criar('input');
		c.type = 'checkbox';
		c.checked = !!valor;
		c.addEventListener('change', function () { aoMudar(c.checked); });
		l.appendChild(c);
		l.appendChild(document.createTextNode(' ' + rotulo));
		jan.appendChild(l);
		return c;
	}
	function rodape(j, t, hrefCompleto, aoSalvar) {
		var msg = criar('div', 'qb-ed-msg');
		j.jan.appendChild(msg);
		var b = criar('div', 'qb-ed-b');
		var ok = botao('qb-ed-ok', t('salvar'), aoSalvar);
		b.appendChild(ok);
		b.appendChild(botao('qb-ed-nao', t('cancelar'), j.fechar));
		if (hrefCompleto) {
			var tudo = criar('a', 'qb-ed-full', t('completo'));
			tudo.href = hrefCompleto;
			b.appendChild(tudo);
		}
		j.jan.appendChild(b);
		return { msg: msg, ok: ok };
	}
	// adds a new section with the line(s) to the data page ("the last line wins"), then reloads the page
	function salvar(pagina, titulo, texto, resumo, r, t) {
		if (!pagina) { r.msg.textContent = t('erro') + ' (page?)'; return; }
		r.ok.disabled = true;
		r.msg.textContent = t('salvando');
		var api = new mw.Api();
		api.postWithToken('csrf', {
			action: 'edit', title: pagina, section: 'new', sectiontitle: titulo, text: texto, summary: resumo.slice(0, 480)
		}).then(function () {
			return api.post({ action: 'purge', titles: mw.config.get('wgPageName') }).then(null, function () { return true; });
		}).then(function () {
			location.reload();
		}, function (codigo, resp) {
			r.ok.disabled = false;
			r.msg.textContent = t('erro') + ' ' + ((resp && resp.error && resp.error.info) || codigo);
		});
	}
	function gradeTipos(nomes, atual, aoEscolher, manter) {
		var grade = criar('div', 'qb-ed-grade');
		function opcao(palavra, rotulo, ico) {
			var b = botao('qb-ed-tipo', '', function () {
				lista(grade, '.qb-ed-tipo').forEach(function (x) { x.classList.toggle('qb-ed-on', x === b); });
				aoEscolher(palavra);
			});
			b.setAttribute('data-palavra', palavra);
			if (ico) { b.appendChild(icone(ico)); }
			b.appendChild(criar('span', 'qb-ed-n', rotulo));
			if (palavra === atual) { b.classList.add('qb-ed-on'); }
			grade.appendChild(b);
		}
		if (manter) { opcao('', manter, null); }
		TIPOS.forEach(function (x) { opcao(x[1], nomes[x[0]] || x[1], x[0]); });
		return grade;
	}

	// one map node
	function editorNo(a) {
		var tree = a.closest('.qb-tree');
		var t = textos(tree), nomes = json(tree, 'data-nomes'), d = lerLink(a);
		var r0 = lerLinhaNo(d.linha), r = copiaNo(r0), novo = !r0.tipo, rr;
		var j = janela(tree, (novo ? '＋ ' : '✎ ') + '(' + r0.xy.replace(/-/g, '−') + ')');
		var linha = criar('code', 'qb-ed-linha');
		function montar() { linha.textContent = montarLinhaNo(r); }
		j.jan.appendChild(criar('div', 'qb-ed-k', t('tipo')));
		j.jan.appendChild(gradeTipos(nomes, r.tipo, function (w) { r.tipo = w; montar(); }));
		var iv = campo(j.jan, t('valor'), r.valor, '+2.8%');
		iv.addEventListener('input', function () { r.valor = iv.value.trim(); montar(); });
		marcar(j.jan, t('esp'), r.esp, function (v) { r.esp = v; montar(); });
		if (!novo) {
			j.jan.appendChild(botao('qb-ed-rem', t('remover'), function () {
				salvar(d.pagina, d.titulo, r0.xy + ' | remove', d.titulo + ': remove', rr, t);
			}));
		}
		j.jan.appendChild(linha);
		rr = rodape(j, t, d.href, function () {
			if (!r.tipo) { rr.msg.textContent = '← ' + t('tipo'); return; }
			var s = montarLinhaNo(r);
			salvar(d.pagina, d.titulo, s, d.titulo + ': ' + s, rr, t);
		});
		montar();
	}

	// many map nodes at once
	function editarGrupo(tree) {
		var t = textos(tree), nomes = json(tree, 'data-nomes'), idx = indice(tree), sel = selecao(tree);
		var nos = Object.keys(sel).map(function (k) { return sel[k]; });
		if (!nos.length) { return; }
		var escolha = { tipo: '', valor: '', esp: '' }, linhas = [], rr;
		var j = janela(tree, fmt(t('grupotit'), nos.length));
		j.jan.classList.add('qb-ed-larga');
		j.jan.appendChild(criar('div', 'qb-ed-k', t('tipo')));
		j.jan.appendChild(gradeTipos(nomes, '', function (w) { escolha.tipo = w; montar(); }, t('mantertipo')));
		var iv = campo(j.jan, t('valor'), '', t('mantervalor'));
		iv.addEventListener('input', function () { escolha.valor = iv.value.trim(); montar(); });
		var le = criar('label', 'qb-ed-k', t('esp'));
		var se = criar('select', 'qb-ed-in');
		[['', t('espmanter')], ['sim', t('espsim')], ['nao', t('espnao')]].forEach(function (o) { se.appendChild(new Option(o[1], o[0])); });
		se.addEventListener('change', function () { escolha.esp = se.value; montar(); });
		le.appendChild(se);
		j.jan.appendChild(le);
		var existentes = nos.filter(function (no) { return !no.novo; });
		if (existentes.length) {
			j.jan.appendChild(botao('qb-ed-rem', fmt(t('remsel'), existentes.length), function () {
				if (!window.confirm(fmt(t('confirma'), existentes.length))) { return; }
				var rem = existentes.map(function (no) { return linhaDoNo(no).xy + ' | remove'; });
				salvar(idx.pagina, 'Group edit: ' + rem.length + ' nodes', '<pre>\n' + rem.join('\n') + '\n</pre>',
					'Group edit: remove ' + rem.length + ' nodes', rr, t);
			}));
		}
		j.jan.appendChild(criar('div', 'qb-ed-k', t('linhas')));
		var pre = criar('pre', 'qb-ed-pre');
		j.jan.appendChild(pre);
		rr = rodape(j, t, null, function () {
			if (!linhas.length) { return; }
			var o = [];
			if (escolha.tipo) { o.push('type = ' + escolha.tipo); }
			if (escolha.valor) { o.push('value = ' + escolha.valor); }
			if (escolha.esp) { o.push(escolha.esp === 'sim' ? 'special' : 'not special'); }
			salvar(idx.pagina, 'Group edit: ' + linhas.length + ' nodes', '<pre>\n' + linhas.join('\n') + '\n</pre>',
				'Group edit: ' + linhas.length + ' nodes' + (o.length ? ' (' + o.join(', ') + ')' : ''), rr, t);
		});
		function montar() {
			var semTipo = 0;
			linhas = [];
			nos.forEach(function (no) {
				var antes = linhaDoNo(no), depois = copiaNo(antes);
				if (no.novo) {
					if (!escolha.tipo) { semTipo++; return; }
					depois = { xy: antes.xy, tipo: escolha.tipo, valor: '', notas: [], esp: false };
				}
				if (escolha.tipo) { depois.tipo = escolha.tipo; }
				if (escolha.valor) { depois.valor = escolha.valor; }
				if (escolha.esp === 'sim') { depois.esp = true; }
				if (escolha.esp === 'nao') { depois.esp = false; }
				var s = montarLinhaNo(depois);
				if (no.novo || s !== montarLinhaNo(antes)) { linhas.push(s); }
			});
			pre.textContent = linhas.length ? linhas.join('\n') : '—';
			rr.msg.textContent = semTipo ? fmt(t('novos'), semTipo) : (linhas.length ? '' : t('nada'));
			rr.ok.disabled = !linhas.length || semTipo > 0;
		}
		montar();
	}

	// Bestiary: "Name | Image.png | hp = 10 | ... | class = mage | ..." <-> parts
	function lerLinhaBicho(s) {
		var p = String(s || '').split('|').map(function (x) { return x.trim(); });
		var r = { nome: p[0] || '', imagem: p[1] || '', v: {}, extras: [] };
		var conhecidas = ATRS.map(function (a) { return a[0]; }).concat(CAMPOS);
		p.slice(2).forEach(function (x) {
			var m = x.match(/^([^=]+?)\s*=\s*(.*)$/);
			if (!m) { if (x) { r.extras.push(x); } return; }
			var k = m[1].trim().toLowerCase(), v = m[2].trim();
			if (conhecidas.indexOf(k) >= 0) { r.v[k] = (v === '?') ? '' : v; } else { r.extras.push(m[1].trim() + ' = ' + v); }
		});
		return r;
	}
	function montarLinhaBicho(r) {
		var p = [r.nome, r.imagem || (r.nome + '.png')];
		ATRS.map(function (a) { return a[0]; }).concat(CAMPOS).forEach(function (k) {
			if (r.v[k]) { p.push(k + ' = ' + r.v[k]); }
		});
		return p.concat(r.extras).join(' | ');
	}
	// row of buttons: class / style / damage type
	function escolhas(jan, rotulo, opcoes, nomes, chave, r, t, montar) {
		jan.appendChild(criar('div', 'qb-ed-k', rotulo));
		var g = criar('div', 'qb-ed-esc');
		var atual = String(r.v[chave] || '');
		var conhecido = !atual;
		opcoes.forEach(function (o) { if (o[0] === atual.toLowerCase()) { conhecido = true; } });
		function op(palavra, texto, ico, ligado) {
			var b = botao('qb-ed-tipo qb-ed-op', '', function () {
				lista(g, '.qb-ed-op').forEach(function (x) { x.classList.toggle('qb-ed-on', x === b); });
				r.v[chave] = palavra;
				montar();
			});
			if (ico) { b.appendChild(icone(ico)); }
			b.appendChild(criar('span', 'qb-ed-n', texto));
			if (ligado) { b.classList.add('qb-ed-on'); }
			g.appendChild(b);
		}
		opcoes.forEach(function (o) { op(o[0], nomes[o[0]] || o[0], o[1], o[0] === atual.toLowerCase()); });
		if (!conhecido) { op(atual, atual, null, true); }   // a word the wiki does not know yet: keep it
		op('', t('naosei'), null, !atual);
		jan.appendChild(g);
	}
	function editorBicho(a) {
		var best = a.closest('.qb-best') || document.querySelector('.qb-best') || a.closest('.mw-parser-output');
		var t = textos(best), d = lerLink(a), r = lerLinhaBicho(d.linha), rr;
		var atr = json(best, 'data-f-atr'), bichos = json(best, 'data-f-bichos');
		var j = janela(best, '✎ ' + (bichos[r.nome] || r.nome));
		j.jan.classList.add('qb-ed-larga');
		var linha = criar('code', 'qb-ed-linha');
		function montar() { linha.textContent = montarLinhaBicho(r); }
		escolhas(j.jan, t('classe'), CLASSES, json(best, 'data-f-cls'), 'class', r, t, montar);
		escolhas(j.jan, t('estilo'), ESTILOS, json(best, 'data-f-est'), 'style', r, t, montar);
		escolhas(j.jan, t('elem'), ELEMS, json(best, 'data-f-ele'), 'element', r, t, montar);
		var na = r.v.gearscore === '-';
		var gi = campo(j.jan, t('gs'), na ? '' : r.v.gearscore, '4500');
		gi.inputMode = 'numeric';
		gi.disabled = na;
		gi.addEventListener('input', function () { r.v.gearscore = gi.value.trim(); montar(); });
		j.jan.appendChild(criar('div', 'qb-ed-dica', t('gsdica')));
		marcar(j.jan, t('naoaplica'), na, function (v) {
			gi.disabled = v;
			r.v.gearscore = v ? '-' : gi.value.trim();
			montar();
		});
		j.jan.appendChild(criar('div', 'qb-ed-k', t('base')));
		var grade = criar('div', 'qb-ed-atr');
		ATRS.forEach(function (x) {
			var l = criar('label', 'qb-ed-atr-l');
			l.appendChild(icone(x[1]));
			l.appendChild(criar('span', 'qb-ed-atr-n', atr[x[0]] || x[0]));
			var i = criar('input', 'qb-ed-atr-in');
			i.type = 'text';
			i.value = r.v[x[0]] || '';
			i.placeholder = '?';
			i.addEventListener('input', function () { r.v[x[0]] = i.value.trim(); montar(); });
			l.appendChild(i);
			grade.appendChild(l);
		});
		j.jan.appendChild(grade);
		var hi = campo(j.jan, t('habil'), r.v.ability, 'Healer');
		hi.addEventListener('input', function () { r.v.ability = hi.value.replace(/\|/g, '/').trim(); montar(); });
		j.jan.appendChild(criar('div', 'qb-ed-dica', t('habdica')));
		var ni = campo(j.jan, t('nota'), r.v.note, '');
		ni.addEventListener('input', function () { r.v.note = ni.value.replace(/\|/g, '/').trim(); montar(); });
		var ii = campo(j.jan, t('imagem'), r.imagem, r.nome + '.png');
		ii.addEventListener('input', function () { r.imagem = ii.value.replace(/\|/g, '').trim(); montar(); });
		j.jan.appendChild(linha);
		rr = rodape(j, t, d.href, function () {
			var s = montarLinhaBicho(r);
			salvar(d.pagina, d.titulo, s, d.titulo + ': ' + s, rr, t);
		});
		montar();
	}

	// Bestiary: "number | region | creature, creature, ..."
	function fotosDosBichos(best) {
		var m = {};
		lista(best, '.qb-cr').forEach(function (cr) {
			var a = cr.querySelector('.qb-cr-ed a'), img = cr.querySelector('.qb-thumb img');
			if (!a || !img) { return; }
			var nome = lerLink(a).titulo.replace(/^Creature:\s*/, '');
			var src = img.getAttribute('data-src') || img.currentSrc || img.src;
			if (nome && !m[nome] && src && !/^data:image\/gif/.test(src)) { m[nome] = src; }   // not the lazy-load placeholder
		});
		return m;
	}
	function montarLinhaFase(f) {
		return f.n + ' | ' + f.regiao + ' | ' + (f.inc ? ['...'] : []).concat(f.lista).join(', ');
	}
	function editorFase(a) {
		var best = a.closest('.qb-best') || document.querySelector('.qb-best') || a.closest('.mw-parser-output');
		var t = textos(best), d = lerLink(a), rr;
		var bichos = json(best, 'data-f-bichos'), regs = json(best, 'data-f-reg'), fotos = fotosDosBichos(best);
		var p = d.linha.split('|').map(function (x) { return x.trim(); });
		var f = { n: p[0] || '', regiao: p[1] || '', lista: [], inc: false };
		p.slice(2).join(' ').split(',').forEach(function (x) {
			x = x.trim();
			if (/^(\.\.\.|…)/.test(x)) { f.inc = true; } else if (x) { f.lista.push(x); }
		});
		var j = janela(best, '✎ ' + (regs[f.regiao] || f.regiao) + ' ' + f.n);
		j.jan.classList.add('qb-ed-larga');
		var linha = criar('code', 'qb-ed-linha');
		function montar() { linha.textContent = montarLinhaFase(f); }
		j.jan.appendChild(criar('div', 'qb-ed-dica', t('ordem')));
		var ol = criar('ol', 'qb-ed-lista');
		j.jan.appendChild(ol);
		function mudou() { desenhar(); montar(); }
		function mini(sinal, dica, desligado, acao) {
			var b = botao('qb-ed-mini', sinal, acao);
			b.title = dica;
			b.setAttribute('aria-label', dica);
			b.disabled = desligado;
			return b;
		}
		function desenhar() {
			ol.textContent = '';
			f.lista.forEach(function (nome, i) {
				var li = criar('li', 'qb-ed-li');
				var th = criar('span', 'qb-ed-th', fotos[nome] ? undefined : '?');
				if (fotos[nome]) {
					var img = criar('img');
					img.src = fotos[nome];
					img.alt = '';
					th.appendChild(img);
				}
				li.appendChild(th);
				var nm = criar('span', 'qb-ed-li-n', bichos[nome] || nome);
				if (bichos[nome] && bichos[nome] !== nome) { nm.appendChild(criar('small', '', nome)); }
				li.appendChild(nm);
				li.appendChild(mini('↑', t('subir'), i === 0, function () {
					f.lista.splice(i - 1, 0, f.lista.splice(i, 1)[0]); mudou();
				}));
				li.appendChild(mini('↓', t('descer'), i === f.lista.length - 1, function () {
					f.lista.splice(i + 1, 0, f.lista.splice(i, 1)[0]); mudou();
				}));
				li.appendChild(mini('✕', t('tirar'), false, function () { f.lista.splice(i, 1); mudou(); }));
				ol.appendChild(li);
			});
		}
		var l1 = criar('div', 'qb-ed-add');
		var sel = criar('select', 'qb-ed-in');
		sel.appendChild(new Option(t('escolher'), ''));
		Object.keys(bichos).sort(function (x, y) { return String(bichos[x]).localeCompare(String(bichos[y])); }).forEach(function (n) {
			sel.appendChild(new Option(bichos[n] + (bichos[n] !== n ? ' — ' + n : ''), n));
		});
		l1.appendChild(sel);
		l1.appendChild(botao('qb-ed-addb', t('add'), function () {
			if (sel.value) { f.lista.push(sel.value); sel.value = ''; mudou(); }
		}));
		j.jan.appendChild(l1);
		var l2 = criar('div', 'qb-ed-add');
		var novo = criar('input', 'qb-ed-in');
		novo.type = 'text';
		novo.placeholder = t('novo');
		l2.appendChild(novo);
		l2.appendChild(botao('qb-ed-addb', t('add'), function () {
			var v = novo.value.replace(/[|,]/g, ' ').replace(/\s+/g, ' ').trim();
			if (v) { f.lista.push(v); novo.value = ''; mudou(); }
		}));
		j.jan.appendChild(l2);
		marcar(j.jan, t('incompleta') + ' (...)', f.inc, function (v) { f.inc = v; montar(); });
		var ri = campo(j.jan, t('regiao'), f.regiao, '');
		ri.addEventListener('input', function () { f.regiao = ri.value.replace(/\|/g, '').trim(); montar(); });
		j.jan.appendChild(linha);
		rr = rodape(j, t, d.href, function () {
			var s = montarLinhaFase(f);
			salvar(d.pagina, d.titulo, s, d.titulo + ': ' + s, rr, t);
		});
		mudou();
	}

	// anything else: the line in a text box
	function editorTexto(a) {
		var caixa = a.closest('.qb-tree, .qb-best') || a.closest('.mw-parser-output');
		var t = textos(caixa), d = lerLink(a), rr;
		var j = janela(caixa, '✎ ' + d.titulo);
		j.jan.appendChild(criar('div', 'qb-ed-k', t('linha')));
		var ta = criar('textarea', 'qb-ed-ta');
		ta.value = d.linha;
		ta.rows = 4;
		j.jan.appendChild(ta);
		rr = rodape(j, t, d.href, function () {
			var s = ta.value.replace(/\s*\n\s*/g, ' ').trim();
			salvar(d.pagina, d.titulo, s, d.titulo + ': ' + s, rr, t);
		});
	}

	function interceptar(root) {
		// visitors without an account keep the normal links (Fandom asks them to sign in)
		if (!mw.config.get('wgUserName') || root.getAttribute('data-qb-ed')) { return; }
		root.setAttribute('data-qb-ed', '1');
		root.addEventListener('click', function (e) {
			var a = e.target.closest && e.target.closest('.qb-info-ed a, .qb-plus a, .qb-cr-ed a, .qb-fase-ed a, .qb-fase-vazia a, .qb-fase-inc a');
			if (!a || !a.href || a.href.indexOf('preloadparams') < 0) { return; }
			if (e.ctrlKey || e.metaKey || e.shiftKey) { return; }   // new tab: the normal edit page
			e.preventDefault();
			var titulo = lerLink(a).titulo;
			if (a.closest('.qb-tree')) { editorNo(a); }
			else if (/^Creature:/.test(titulo)) { editorBicho(a); }
			else if (/^Stage /.test(titulo)) { editorFase(a); }
			else { editorTexto(a); }
		});
	}

	/* ---------- 5) Bestiary table: search and filters ---------- */
	function filtrosTabela(tab) {
		if (tab.getAttribute('data-qb-f')) { return; }
		tab.setAttribute('data-qb-f', '1');
		var linhas = lista(tab, 'tr[data-nome]');
		if (!linhas.length) { return; }
		var t = textos(tab, document.querySelector('.qb-best'));
		var estado = { q: '' }, grupos = [];
		var bar = criar('div', 'qb-tf');
		bar.setAttribute('lang', linguaDe(tab));
		var busca = criar('input', 'qb-tf-q');
		busca.type = 'search';
		busca.placeholder = t('buscar');
		busca.addEventListener('input', function () { estado.q = norm(busca.value); aplicar(); });
		bar.appendChild(busca);
		function grupo(rotulo, attr, ordem, nomes) {
			var conta = {}, chaves = [];
			linhas.forEach(function (tr) {
				String(tr.getAttribute(attr) || '').split('|').forEach(function (v) {
					if (!v) { return; }
					if (!conta[v]) { conta[v] = 0; if (ordem.indexOf(v) < 0) { chaves.push(v); } }
					conta[v]++;
				});
			});
			chaves = ordem.filter(function (k) { return conta[k]; }).concat(chaves);
			if (!chaves.length) { return; }
			estado[attr] = '';
			var g = criar('div', 'qb-tf-g');
			g.appendChild(criar('span', 'qb-tf-k', rotulo));
			var bts = [];
			function chip(valor, texto) {
				var b = botao('qb-tf-c' + (valor ? '' : ' qb-tf-on'), texto, function () {
					estado[attr] = valor;
					bts.forEach(function (x) { x.classList.toggle('qb-tf-on', x === b); });
					aplicar();
				});
				b.setAttribute('data-v', valor);
				bts.push(b);
				g.appendChild(b);
			}
			chip('', t('todos'));
			chaves.forEach(function (k) { chip(k, (nomes[k] || k) + ' · ' + conta[k]); });
			bar.appendChild(g);
			grupos.push({ attr: attr, bts: bts });
		}
		grupo(t('classe'), 'data-cls', CLASSES.map(function (c) { return c[0]; }), json(tab, 'data-f-cls'));
		grupo(t('estilo'), 'data-est', ESTILOS.map(function (c) { return c[0]; }), json(tab, 'data-f-est'));
		grupo(t('elem'), 'data-ele', ELEMS.map(function (c) { return c[0]; }), json(tab, 'data-f-ele'));
		grupo(t('regiao'), 'data-reg', [], json(tab, 'data-f-reg'));
		var pe = criar('div', 'qb-tf-p');
		var n = criar('span', 'qb-tf-n');
		var limpar = botao('qb-tf-x', t('limparf'), function () {
			busca.value = '';
			estado.q = '';
			grupos.forEach(function (g) {
				estado[g.attr] = '';
				g.bts.forEach(function (b) { b.classList.toggle('qb-tf-on', !b.getAttribute('data-v')); });
			});
			aplicar();
		});
		pe.appendChild(n);
		pe.appendChild(limpar);
		bar.appendChild(pe);
		tab.parentNode.insertBefore(bar, tab);
		function aplicar() {
			var vis = 0, algum = !!estado.q;
			linhas.forEach(function (tr) {
				var ok = true;
				if (estado.q) {
					var nm = tr.querySelector('.qb-tab-nome');
					ok = norm((nm ? nm.textContent : '') + ' ' + tr.getAttribute('data-nome')).indexOf(estado.q) >= 0;
				}
				grupos.forEach(function (g) {
					var v = estado[g.attr];
					if (v) {
						algum = true;
						if (String(tr.getAttribute(g.attr) || '').split('|').indexOf(v) < 0) { ok = false; }
					}
				});
				tr.style.display = ok ? '' : 'none';
				if (ok) { vis++; }
			});
			n.textContent = fmt(t('mostrando'), vis, linhas.length);
			limpar.style.visibility = algum ? '' : 'hidden';
		}
		aplicar();
	}

	/* ---------- 6) rune calculator (Calculators page) ---------- */
	// numbers as people type them: "8,75", "+2%", " 12.5 " -> number; anything else -> null
	function numCalc(s) {
		s = String(s === undefined || s === null ? '' : s).replace(/[%+\s]/g, '').replace(',', '.');
		if (s === '' || !/^-?\d*\.?\d+$/.test(s)) { return null; }
		var n = parseFloat(s);
		return isFinite(n) ? n : null;
	}
	function calculadora(el) {
		var D;
		try { D = JSON.parse(el.getAttribute('data-calc') || '{}'); } catch (e) { return; }
		if (!D || !D.rar || !D.rar.length || !D.stats) { return; }
		var app = el.querySelector('.qb-calc-app');
		if (!app) { return; }
		el.classList.add('qb-calc-js');
		var t = function (k) { return (D.tx && D.tx[k]) || EN[k] || k; };
		var ST = {};
		D.stats.forEach(function (s) { ST[s.k] = s; });
		var N = D.rar.length;
		// the items of Equipment/Data (Module:Itens): name, type, class, level, rarity seen (r) and its attributes there
		var ITENS = (D.itens instanceof Array) ? D.itens.filter(function (x) { return x && x.n && x.a instanceof Array; }) : [];
		var PORNOME = {};
		ITENS.forEach(function (x) { PORNOME[x.n] = x; });
		var LG = el.getAttribute('lang') || 'en';
		var QL = (LG !== 'en') ? 'uselang=' + LG : '';
		var EXEMPLO = { ex: 'Arma dos Botões Perdidos', tipo: 'weapon', cls: 'universal', nivel: '11', rar: 2, alvo: 3, enc: 0, valor: '1053',
			atr: [{ k: 'damage', v: '8.75' }, { k: 'critchance', v: '2.66' }, { k: 'critdamage', v: '9.68' }], bon: [{ k: 'critchance', v: '2' }] };
		function novo() { return { tipo: '', cls: '', nivel: '', rar: 0, alvo: 0, enc: 0, valor: '', atr: [{ k: 'damage', v: '' }], bon: [] }; }
		function copia(o) { return JSON.parse(JSON.stringify(o)); }
		function valido(it) {
			if (!it || typeof it !== 'object' || !(it.atr instanceof Array) || !(it.bon instanceof Array)) { return null; }
			it.rar = Math.max(0, Math.min(N - 1, parseInt(it.rar, 10) || 0));
			it.alvo = Math.max(it.rar, Math.min(N - 1, parseInt(it.alvo, 10) || 0));
			it.enc = Math.max(0, Math.min(99, parseInt(it.enc, 10) || 0));
			it.atr = it.atr.filter(function (l) { return l && ST[l.k]; });
			it.bon = it.bon.filter(function (l) { return l && ST[l.k]; });
			// a card tied to an item takes its numbers again (the data page may have changed)
			if (it.item) { preencher(it); }
			return it;
		}
		var est = null;
		try { est = JSON.parse(window.localStorage.getItem('qb-calc') || 'null'); } catch (e) { est = null; }
		if (!est || !valido(est.a)) { est = { a: copia(EXEMPLO), b: null }; }
		est.b = est.b ? valido(est.b) : null;
		function guardarCalc() {
			try { window.localStorage.setItem('qb-calc', JSON.stringify(est)); } catch (e) { /* not remembered */ }
		}
		// ?item=Name&rar=epic: the "Open in the rune calculator" link of the item pages fills item A
		(function () {
			var p = null;
			if (window.qbPedido) {   // the kit's preview
				p = window.qbPedido;
				window.qbPedido = null;
			} else {
				var u = null;
				try { u = new URL(location.href); } catch (e) { u = null; }
				if (u) { p = { item: u.searchParams.get('item'), rar: u.searchParams.get('rar') }; }
				if (p && p.item) {   // out of the address, so that reloading the page keeps what the reader typed
					try {
						u.searchParams.delete('item');
						u.searchParams.delete('rar');
						history.replaceState(history.state, '', u.toString());
					} catch (e) { /* the address keeps it: no harm */ }
				}
			}
			if (!p || !p.item) { return; }
			var x = PORNOME[p.item];
			if (!x) {
				ITENS.forEach(function (y) { if (!x && (norm(y.n) === norm(p.item) || (y.p && norm(y.p) === norm(p.item)))) { x = y; } });
			}
			if (!x) { return; }
			var a = novo();
			D.rar.forEach(function (r, i) { if (r.k === p.rar) { a.rar = i; } });
			a.alvo = a.rar;
			a.item = x.n;
			preencher(a);
			est.a = a;
			guardarCalc();
		})();

		// --- math ---
		function mult(i) { var r = D.rar[i]; return (r && typeof r.m === 'number') ? r.m : null; }
		function multV(i) { var r = D.rar[i]; return (r && typeof r.v === 'number') ? r.v : null; }
		function fator(i, j) {
			if (i === j) { return 1; }
			var a = mult(i), b = mult(j);
			return (a && b) ? b / a : null;
		}
		function peso(k) { var s = ST[k]; return (s && typeof s.a === 'number' && s.a > 0) ? 100 / s.a : null; }
		// an attribute of item x at rarity j (null = not known yet)
		function valorItem(x, v, j) {
			if (j === x.r) { return v; }
			var a = mult(x.r), b = mult(j);
			return (a && b) ? v * b / a : null;
		}
		// the number as the game writes it
		function escrito(v, k) {
			var s = v.toFixed(casas(k));
			return (s.indexOf('.') >= 0) ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
		}
		// a card tied to an item: its type, class, level, attributes and sell value at the card's rarity
		// (the exact number stays in "x", so the Gear Score is the same as on the item's page)
		function preencher(it) {
			var x = PORNOME[it.item];
			if (!x) { delete it.item; return; }
			it.tipo = x.t || '';
			it.cls = x.c || '';
			it.nivel = x.l ? String(x.l) : '';
			it.atr = x.a.filter(function (a) { return a && ST[a[0]] && typeof a[1] === 'number'; }).map(function (a) {
				var v = valorItem(x, a[1], it.rar);
				return (v === null) ? { k: a[0], v: '' } : { k: a[0], v: escrito(v, a[0]), x: v };
			});
			var vm = multV(it.rar);
			it.valor = (vm && x.l && typeof D.vpn === 'number') ? String(Math.round(D.vpn * x.l * vm)) : '';
		}
		// the item at rarity j: main lines (multiplied), bonus lines (as they are), Gear Score, sell value, totals per attribute
		function estado(it, j) {
			var e = 1 + ((typeof D.enc === 'number') ? D.enc : 3) / 100 * (it.enc || 0);   // the slot enchantment: every line, bonus included
			var f0 = fator(it.rar, j), f = (f0 === null) ? null : f0 * e, r = { linhas: [], bonus: [], gs: 0, valor: null, total: {}, f: f, vazio: true };
			function somar(k, v) { r.total[k] = (r.total[k] || 0) + v; }
			it.atr.forEach(function (l) {
				var v0 = (typeof l.x === 'number' && isFinite(l.x)) ? l.x : numCalc(l.v);
				if (v0 === null) { return; }
				r.vazio = false;
				var v1 = (f === null) ? null : v0 * f;
				r.linhas.push({ k: l.k, v0: v0 * e, v1: v1 });
				if (v1 === null || r.gs === null) { r.gs = null; } else {
					var w = peso(l.k);
					r.gs = (w === null) ? null : r.gs + v1 * w;
				}
				if (v1 !== null) { somar(l.k, v1); } else { r.total[l.k] = null; }
			});
			it.bon.forEach(function (l) {
				var v = numCalc(l.v);
				if (v === null) { return; }
				r.vazio = false;
				v = v * e;
				r.bonus.push({ k: l.k, v: v });
				if (r.gs !== null) {
					var w = peso(l.k);
					r.gs = (w === null) ? null : r.gs + v * w;
				}
				if (r.total[l.k] !== null) { somar(l.k, v); }
			});
			var val = numCalc(it.valor), x = it.item && PORNOME[it.item];
			if (x && x.l && typeof D.vpn === 'number') {   // an item of the wiki: the game's own rule (value per level × rarity)
				var vj = multV(j);
				r.valor = vj ? Math.round(D.vpn * x.l * vj) : null;
			} else if (val !== null) {
				var a = multV(it.rar), b = multV(j);
				r.valor = (it.rar === j) ? val : ((a && b) ? val * b / a : null);
			}
			return r;
		}
		function casas(k) { return (ST[k] && ST[k].d) || 2; }
		function fmtN(v, k) {
			if (v === null || v === undefined) { return '?'; }
			var d = casas(k), s = v.toFixed(d);
			if (d !== 3 && s.indexOf('.') >= 0) { s = s.replace(/0+$/, '').replace(/\.$/, ''); }
			return s + ((ST[k] && ST[k].p) ? '%' : '');
		}
		function fmtGS(v) { return (v === null) ? '?' : String(Math.round(v)); }
		function nomeRar(i) { return D.rar[i] ? D.rar[i].n : '?'; }
		function nomeItem(lado) { return t(lado === 'a' ? 'itemA' : 'itemB'); }

		// --- drawing ---
		function rotulo(texto, dica) {
			var k = criar('div', 'qbc-k', texto);
			if (dica) { k.appendChild(document.createTextNode(' ')); k.appendChild(criar('small', '', '(' + dica + ')')); }
			return k;
		}
		function chip(i, ligado, acao, desligado) {
			var r = D.rar[i];
			var b = botao('qb-rb qb-t-' + r.t + (ligado ? ' qb-on' : ''), '', acao);
			b.appendChild(icone(r.t));
			b.appendChild(criar('span', 'qb-rn', r.n));
			if (mult(i) === null) { b.appendChild(criar('span', 'qb-rb-q', '?')); }
			if (desligado) { b.disabled = true; }
			b.setAttribute('aria-pressed', ligado ? 'true' : 'false');
			return b;
		}
		function seletor(opcoes, valor, vazio, aoMudar) {
			var s = criar('select', 'qbc-sel');
			if (vazio) { s.appendChild(new Option(vazio, '')); }
			opcoes.forEach(function (o) { s.appendChild(new Option(o[1], o[0])); });
			s.value = valor || '';
			s.addEventListener('change', function () { aoMudar(s.value); });
			return s;
		}
		function entrada(valor, exemplo, modo, aoMudar) {
			var i = criar('input', 'qbc-in');
			i.type = 'text';
			i.value = valor || '';
			i.placeholder = exemplo || '';
			i.setAttribute('inputmode', modo || 'decimal');
			i.addEventListener('input', function () { aoMudar(i.value); });
			return i;
		}
		function linhas(it, qual) {
			var caixa = criar('div', 'qbc-ls');
			it[qual].forEach(function (l, n) {
				var row = criar('div', 'qbc-l');
				row.appendChild(icone(ST[l.k].i));
				row.appendChild(seletor(D.stats.map(function (s) { return [s.k, s.n]; }), l.k, null, function (v) {
					l.k = v; mexeu(it, qual === 'atr'); guardarCalc(); desenhar();
				}));
				row.appendChild(entrada(l.v, ST[l.k].p ? '2.5' : '10', 'decimal', function (v) {
					l.v = v; delete l.x; mexeu(it, qual === 'atr'); guardarCalc(); atualizar();
				}));
				row.appendChild(criar('span', 'qbc-pct', ST[l.k].p ? '%' : ''));
				var x = botao('qbc-x', '✕', function () { it[qual].splice(n, 1); mexeu(it, qual === 'atr'); guardarCalc(); desenhar(); });
				x.title = t('remover');
				x.setAttribute('aria-label', t('remover'));
				row.appendChild(x);
				caixa.appendChild(row);
			});
			return caixa;
		}
		// "proprio": the item's own numbers changed, so it is no longer the item of the wiki
		function mexeu(it, proprio) {
			delete it.ex;
			if (proprio) { delete it.item; }
		}
		var areas = {}, caixasIt = {}, escAberta = {};
		function imagemItem(nome, caixa) {
			var img = criar('img');
			img.alt = '';
			img.loading = 'lazy';
			img.addEventListener('error', function () {
				if (img.parentNode) { img.parentNode.removeChild(img); }
				caixa.classList.add('qbc-semimg');
				caixa.textContent = '?';
			});
			img.src = (typeof window.qbImagem === 'function') ? (window.qbImagem(nome) || '') : urlPagina('Special:FilePath/' + nome + '.png');
			return img;
		}
		// the "Choose an item" button, or the item the card is tied to
		function desenharItem(lado) {
			var it = est[lado], ib = caixasIt[lado];
			if (!it || !ib) { return; }
			var nome = (it.item && PORNOME[it.item]) ? it.item : '';
			if (ib.qbNome === nome) { return; }
			ib.qbNome = nome;
			ib.textContent = '';
			if (!ITENS.length) { return; }
			if (!nome) {
				var pb = botao('qbc-pick', '', function () { escolherItem(lado); });
				pb.appendChild(icone('inventario'));
				pb.appendChild(criar('span', '', t('escolheritem')));
				ib.appendChild(pb);
				return;
			}
			var row = criar('div', 'qbc-it');
			var fig = criar('span', 'qbc-it-img');
			fig.appendChild(imagemItem(nome, fig));
			row.appendChild(fig);
			var tx = criar('div', 'qbc-it-tx');
			var a = criar('a', 'qbc-it-n', nome);
			a.href = urlPagina(nome, QL);
			tx.appendChild(a);
			tx.appendChild(criar('div', 'qbc-it-d', t('itemdica')));
			row.appendChild(tx);
			row.appendChild(botao('qbc-mini', t('trocar'), function () { escolherItem(lado); }));
			ib.appendChild(row);
		}
		function escolher(lado, x) {
			var it = est[lado];
			if (!it) { return; }
			if (it.ex || (it.item && it.item !== x.n)) { it.bon = []; }   // the bonus lines of the example or of another item
			delete it.ex;
			it.item = x.n;
			preencher(it);
			if (it.alvo < it.rar) { it.alvo = it.rar; }
			guardarCalc();
			desenhar();
		}
		// the window with every item of the wiki: search, type and class
		function escolherItem(lado) {
			var it = est[lado];
			if (!it || !ITENS.length) { return; }
			var jn = janela(el, t('escolheritem'));
			jn.jan.className += ' qb-ed-larga qbc-pk';
			var tit = jn.jan.firstChild;
			var cab = criar('div', 'qbc-pk-cab');
			jn.jan.insertBefore(cab, tit);
			cab.appendChild(tit);
			var fx = botao('qbc-pk-x', '✕', function () { jn.fechar(); });
			fx.title = t('fechar');
			fx.setAttribute('aria-label', t('fechar'));
			tit.appendChild(fx);
			var salvo = {};
			try { salvo = JSON.parse(ler('qb-calc-pk') || '{}') || {}; } catch (e) { salvo = {}; }
			var barra = criar('div', 'qbc-pk-f');
			var q = criar('input', 'qbc-in qbc-pk-q');
			q.type = 'search';
			q.placeholder = t('buscaitem');
			q.setAttribute('aria-label', t('buscaitem'));
			var st = seletor(D.tipos || [], salvo.t, t('todostipos'), function () { aplicar(); lembrar(); });
			var sc = seletor(D.cls || [], salvo.c, t('todasclasses'), function () { aplicar(); lembrar(); });
			var cont = criar('div', 'qbc-pk-n');
			[q, st, sc, cont].forEach(function (e) { barra.appendChild(e); });
			cab.appendChild(barra);
			var nomeCls = {};
			(D.cls || []).forEach(function (c) { nomeCls[c[0]] = c[1]; });
			var g = criar('div', 'qbc-pk-g');
			var grupos = [];
			(D.tipos || []).forEach(function (tp) {
				var grupo = { h: criar('div', 'qbc-pk-h', tp[1]), itens: [] };
				ITENS.forEach(function (x) {
					if (x.t !== tp[0]) { return; }
					var b = botao('qbc-pk-i' + (x.n === it.item ? ' qb-ed-on' : ''), '', function () { jn.fechar(); escolher(lado, x); });
					b.title = x.n + (x.p ? ' · ' + x.p : '');
					var fig = criar('span', 'qbc-pk-img');
					fig.appendChild(imagemItem(x.n, fig));
					b.appendChild(fig);
					b.appendChild(criar('span', 'qbc-pk-nm', x.n));
					b.appendChild(criar('span', 'qbc-pk-s', fmt(t('nivelc'), x.l || '?') + ' · ' + (nomeCls[x.c] || x.c || '')));
					grupo.itens.push({ el: b, x: x, busca: norm(x.n + ' ' + (x.p || '')) });
				});
				if (!grupo.itens.length) { return; }
				g.appendChild(grupo.h);
				grupo.itens.forEach(function (o) { g.appendChild(o.el); });
				grupos.push(grupo);
			});
			jn.jan.appendChild(g);
			// a class shows its own items and the universal ones (both can be equipped)
			function aplicar() {
				var termo = norm(q.value), tp = st.value, cl = sc.value, vis = 0, unico = null;
				grupos.forEach(function (gr) {
					var n = 0;
					gr.itens.forEach(function (o) {
						var ok = (!termo || o.busca.indexOf(termo) >= 0) && (!tp || o.x.t === tp) &&
							(!cl || o.x.c === cl || (cl !== 'universal' && o.x.c === 'universal'));
						o.el.style.display = ok ? '' : 'none';
						if (ok) { n++; unico = o.x; }
					});
					gr.h.style.display = n ? '' : 'none';
					vis += n;
				});
				cont.textContent = vis ? fmt(t('itensach'), vis) : t('semitem');
				return (vis === 1) ? unico : null;
			}
			function lembrar() { guardar('qb-calc-pk', JSON.stringify({ t: st.value, c: sc.value })); }
			q.addEventListener('input', function () { aplicar(); });
			q.addEventListener('keydown', function (e) {
				if (e.key !== 'Enter') { return; }
				var x = aplicar();
				if (x) { jn.fechar(); escolher(lado, x); }
			});
			aplicar();
			// the item already chosen in view; the search box ready on computers (on phones it would open the keyboard)
			var on = g.querySelector('.qb-ed-on');
			if (on && on.style.display !== 'none' && on.scrollIntoView) { on.scrollIntoView({ block: 'center' }); }
			if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) { q.focus(); }
		}
		function cartao(lado) {
			var it = est[lado];
			var c = criar('div', 'qbc-card qbc-' + lado);
			var h = criar('div', 'qbc-h');
			h.appendChild(criar('span', 'qbc-badge', lado.toUpperCase()));
			h.appendChild(criar('span', 'qbc-t', nomeItem(lado)));
			h.appendChild(criar('span', 'qbc-sp'));
			if (lado === 'a') {
				h.appendChild(botao('qbc-mini', t('exemplo'), function () { est.a = copia(EXEMPLO); guardarCalc(); desenhar(); }));
				h.appendChild(botao('qbc-mini', t('limpar'), function () { est.a = novo(); guardarCalc(); desenhar(); }));
			} else {
				h.appendChild(botao('qbc-mini', t('semcomparar'), function () { est.b = null; guardarCalc(); desenhar(); }));
			}
			c.appendChild(h);
			var ib = criar('div', 'qbc-itbox');
			c.appendChild(ib);
			caixasIt[lado] = ib;
			if (it.ex) { c.appendChild(criar('div', 'qbc-ex', fmt(t('exdica'), it.ex))); }
			var row = criar('div', 'qbc-row');
			var lt = criar('label', 'qbc-f', t('tipo'));
			lt.appendChild(seletor(D.tipos || [], it.tipo, t('escolher'), function (v) { it.tipo = v; mexeu(it, true); guardarCalc(); atualizar(); }));
			var lc = criar('label', 'qbc-f', t('classe'));
			lc.appendChild(seletor(D.cls || [], it.cls, t('escolher'), function (v) { it.cls = v; mexeu(it, true); guardarCalc(); atualizar(); }));
			var ln = criar('label', 'qbc-f', t('nivel'));
			ln.appendChild(entrada(it.nivel, '13', 'numeric', function (v) { it.nivel = v; mexeu(it, true); guardarCalc(); atualizar(); }));
			row.appendChild(lt); row.appendChild(lc); row.appendChild(ln);
			c.appendChild(row);
			c.appendChild(rotulo(t('rar')));
			var rars = criar('div', 'qbc-rars');
			D.rar.forEach(function (r, i) {
				rars.appendChild(chip(i, i === it.rar, function () {
					it.rar = i;
					if (it.alvo < i) { it.alvo = i; }
					if (it.item) { preencher(it); }   // the item of the wiki at this rarity
					mexeu(it); guardarCalc(); desenhar();
				}));
			});
			c.appendChild(rars);
			c.appendChild(rotulo(t('atrs'), t('atrsdica')));
			c.appendChild(linhas(it, 'atr'));
			c.appendChild(botao('qbc-add', t('addatr'), function () {
				it.atr.push({ k: 'damage', v: '' }); mexeu(it, true); guardarCalc(); desenhar();
			}));
			c.appendChild(rotulo(t('bons'), t('bonsdica')));
			c.appendChild(linhas(it, 'bon'));
			c.appendChild(botao('qbc-add', t('addbon'), function () {
				it.bon.push({ k: 'critchance', v: '' }); mexeu(it); guardarCalc(); desenhar();
			}));
			var lv = criar('label', 'qbc-k', t('valorop'));
			lv.appendChild(entrada(it.valor, '1053', 'numeric', function (v) { it.valor = v; mexeu(it, true); guardarCalc(); atualizar(); }));
			c.appendChild(lv);
			c.appendChild(rotulo(t('evoluir')));
			var runas = criar('div', 'qbc-runes');
			var sem = botao('qb-rb qbc-sem' + (it.alvo === it.rar ? ' qb-on' : ''), t('semruna'), function () {
				it.alvo = it.rar; guardarCalc(); desenhar();
			});
			runas.appendChild(sem);
			D.rar.forEach(function (r, j) {
				if (j === 0 || !r.u) { return; }   // only the rarities that have a rune (no rune is known for Unique and Ultra Secret)
				var b = chip(j, j === it.alvo && j !== it.rar, function () { it.alvo = j; guardarCalc(); desenhar(); }, j <= it.rar);
				b.title = r.u; b.querySelector('.qb-rn').textContent = r.u;
				runas.appendChild(b);
			});
			c.appendChild(runas);
			var pct = (typeof D.enc === 'number') ? D.enc : 3;
			it.enc = parseInt(it.enc, 10) || 0;
			c.appendChild(rotulo(t('encslot'), '+' + (it.enc * pct) + '%'));
			var enc = criar('div', 'qbc-enc');
			enc.appendChild(botao('qbc-mini', '−', function () { if (it.enc > 0) { it.enc--; guardarCalc(); desenhar(); } }));
			enc.appendChild(criar('b', 'qbc-enc-n', '+' + it.enc));
			enc.appendChild(botao('qbc-mini', '+', function () { if (it.enc < 99) { it.enc++; guardarCalc(); desenhar(); } }));
			c.appendChild(enc);
			c.appendChild(criar('div', 'qbc-nota', t('encdica').replace('%s%%', pct + '%').replace('%s %%', pct + ' %')));
			var res = criar('div', 'qbc-res');
			c.appendChild(res);
			areas[lado] = res;
			return c;
		}
		function linhaRes(classe, ico, nome, valor, delta) {
			var r = criar('div', 'qbc-r ' + (classe || ''));
			if (ico) { r.appendChild(icone(ico)); }
			r.appendChild(criar('span', 'qbc-r-n', nome));
			var v = criar('span', 'qbc-r-v');
			if (valor instanceof Array) {
				v.appendChild(criar('s', '', valor[0]));
				v.appendChild(document.createTextNode(' → ' + valor[1]));
			} else {
				v.textContent = valor;
			}
			r.appendChild(v);
			if (delta) { r.appendChild(criar('span', 'qbc-up', delta)); }
			return r;
		}
		function notaDesconhecido(chave) {
			var p = criar('div', 'qbc-nota');
			var partes = t(chave || 'desconhecido').split('%s');
			p.appendChild(document.createTextNode(partes[0]));
			var a = criar('a', '', D.dados || 'Calculators/Data');
			a.href = D.dadosurl || '#';
			p.appendChild(a);
			p.appendChild(document.createTextNode(partes.slice(1).join('%s')));
			return p;
		}
		function evolucao(it, agora, depois) {
			var out = criar('div', 'qbc-out');
			var tt = criar('div', 'qbc-out-t');
			tt.appendChild(document.createTextNode(t('resultado') + ': '));
			var cor = criar('span', 'qb-t-' + D.rar[it.alvo].t);
			cor.appendChild(criar('span', 'qb-rn', nomeRar(it.alvo)));
			tt.appendChild(cor);
			out.appendChild(tt);
			depois.linhas.forEach(function (l) {
				var d = (l.v1 === null) ? '' : '+' + fmtN(l.v1 - l.v0, l.k);
				out.appendChild(linhaRes('', ST[l.k].i, ST[l.k].n, [fmtN(l.v0, l.k), fmtN(l.v1, l.k)], d));
			});
			depois.bonus.forEach(function (l) {
				out.appendChild(linhaRes('qbc-r-bon', ST[l.k].i, ST[l.k].n + ' (' + t('bons').toLowerCase() + ')', '+' + fmtN(l.v, l.k), ''));
			});
			var dg = (agora.gs !== null && depois.gs !== null) ? '+' + Math.round(depois.gs - agora.gs) : '';
			out.appendChild(linhaRes('qbc-r-gs', 'gs', t('gs'), [fmtGS(agora.gs), fmtGS(depois.gs)], dg));
			if (agora.valor !== null) {
				out.appendChild(linhaRes('qbc-r-val qb-t-ouro', 'ouro', t('valor'),
					[String(Math.round(agora.valor)), depois.valor === null ? '?' : (it.item ? '' : '~') + Math.round(depois.valor)], ''));
			}
			if (depois.f === null) { out.appendChild(notaDesconhecido()); }
			out.appendChild(criar('div', 'qbc-nota', t('novobonus')));
			return out;
		}
		function resultado(lado) {
			var it = est[lado], area = areas[lado];
			if (!it || !area) { return; }
			area.textContent = '';
			var agora = estado(it, it.rar), depois = estado(it, it.alvo);
			var g = criar('div', 'qbc-gs');
			g.appendChild(icone('gs'));
			g.appendChild(document.createTextNode(t('gs') + ': '));
			g.appendChild(criar('b', '', agora.vazio ? '—' : fmtGS(agora.gs)));
			area.appendChild(g);
			if (agora.vazio) {
				area.appendChild((it.item && mult(it.rar) === null) ? notaDesconhecido('rardesc') : criar('div', 'qbc-nota', t('nada')));
				return;
			}
			if (it.alvo !== it.rar) { area.appendChild(evolucao(it, agora, depois)); }
			// the item at every rarity from the current one up
			var det = criar('details', 'qbc-esc');
			det.open = !!escAberta[lado];
			det.addEventListener('toggle', function () { escAberta[lado] = det.open; });
			det.appendChild(criar('summary', '', t('escada')));
			var tw = criar('div', 'qbc-tw');
			var tab = criar('table', 'qbc-tab');
			var cab = criar('tr');
			cab.appendChild(criar('th', '', ''));
			var cols = [];
			for (var j = it.rar; j < N; j++) {
				cols.push(estado(it, j));
				var th = criar('th', 'qb-t-' + D.rar[j].t);
				th.appendChild(criar('span', 'qb-rn', D.rar[j].n));
				cab.appendChild(th);
			}
			tab.appendChild(cab);
			function linhaTab(nome, valores) {
				var tr = criar('tr');
				tr.appendChild(criar('td', '', nome));
				valores.forEach(function (v) { tr.appendChild(criar('td', v === '?' ? 'qbc-q' : '', v)); });
				tab.appendChild(tr);
			}
			agora.linhas.forEach(function (l, n) {
				linhaTab(ST[l.k].n, cols.map(function (c) { return fmtN(c.linhas[n].v1, l.k); }));
			});
			linhaTab(t('gs'), cols.map(function (c) { return fmtGS(c.gs); }));
			if (agora.valor !== null) {
				linhaTab(t('valor'), cols.map(function (c) { return c.valor === null ? '?' : String(Math.round(c.valor)); }));
			}
			tw.appendChild(tab);
			det.appendChild(tw);
			area.appendChild(det);
		}
		var areaCmp = null;
		function comparacao() {
			if (!areaCmp) { return; }
			areaCmp.textContent = '';
			if (!est.b) { return; }
			var A = estado(est.a, est.a.alvo), B = estado(est.b, est.b.alvo);
			var h = criar('div', 'qbc-h');
			h.appendChild(criar('span', 'qbc-t', t('comparacao')));
			areaCmp.appendChild(h);
			var chaves = [];
			D.stats.forEach(function (s) {
				if ((s.k in A.total) || (s.k in B.total)) { chaves.push(s.k); }
			});
			var tw = criar('div', 'qbc-tw');
			var tab = criar('table', 'qbc-tab qbc-tab-c');
			var cab = criar('tr');
			cab.appendChild(criar('th', '', ''));
			[['a', est.a], ['b', est.b]].forEach(function (x) {
				var th = criar('th', 'qb-t-' + D.rar[x[1].alvo].t);
				th.appendChild(criar('span', 'qbc-badge', x[0].toUpperCase()));
				th.appendChild(document.createTextNode(' '));
				th.appendChild(criar('span', 'qb-rn', nomeRar(x[1].alvo)));
				cab.appendChild(th);
			});
			cab.appendChild(criar('th', '', t('diferenca')));
			tab.appendChild(cab);
			function linha(nome, ico, va, vb, f) {
				var tr = criar('tr');
				var td0 = criar('td');
				if (ico) { td0.appendChild(icone(ico)); td0.appendChild(document.createTextNode(' ')); }
				td0.appendChild(document.createTextNode(nome));
				tr.appendChild(td0);
				var a = (va === undefined) ? 0 : va, b = (vb === undefined) ? 0 : vb;
				var ca = criar('td', '', f(a)), cb = criar('td', '', f(b));
				var dif = (a === null || b === null) ? null : a - b;
				if (dif !== null && Math.abs(dif) > 1e-9) { (dif > 0 ? ca : cb).className = 'qbc-win'; }
				tr.appendChild(ca); tr.appendChild(cb);
				tr.appendChild(criar('td', dif === null ? 'qbc-q' : '', dif === null ? '?' : ((dif > 0 ? 'A +' : dif < 0 ? 'B +' : '') + f(Math.abs(dif)))));
				tab.appendChild(tr);
			}
			chaves.forEach(function (k) {
				linha(ST[k].n, ST[k].i, A.total[k], B.total[k], function (v) { return fmtN(v, k); });
			});
			// Gear Score is compared as the game shows it (whole numbers)
			function inteiro(v) { return (v === null) ? null : Math.round(v); }
			linha(t('gs'), 'gs', A.vazio ? 0 : inteiro(A.gs), B.vazio ? 0 : inteiro(B.gs), fmtGS);
			tw.appendChild(tab);
			areaCmp.appendChild(tw);
			areaCmp.appendChild(criar('div', 'qbc-nota', t('total')));
			if (A.gs !== null && B.gs !== null && !A.vazio && !B.vazio) {
				var d = Math.round(A.gs) - Math.round(B.gs);
				areaCmp.appendChild(criar('div', 'qbc-ver', d === 0 ? t('empate') :
					fmt(t('melhor'), d > 0 ? nomeItem('a') + ' (A)' : nomeItem('b') + ' (B)', String(Math.abs(d)))));
			}
		}
		function atualizar() {
			desenharItem('a');
			resultado('a');
			if (est.b) { desenharItem('b'); resultado('b'); }
			comparacao();
		}
		function desenhar() {
			app.textContent = '';
			areas = {};
			caixasIt = {};
			var raiz = criar('div', 'qbc');
			var cards = criar('div', 'qbc-cards' + (est.b ? ' qbc-2' : ''));
			cards.appendChild(cartao('a'));
			if (est.b) { cards.appendChild(cartao('b')); }
			raiz.appendChild(cards);
			if (!est.b) {
				raiz.appendChild(botao('qbc-cmpb', t('comparar'), function () {
					est.b = novo();
					est.b.rar = est.a.alvo; est.b.alvo = est.a.alvo; est.b.enc = est.a.enc || 0;
					guardarCalc(); desenhar();
				}));
				areaCmp = null;
			} else {
				areaCmp = criar('div', 'qbc-cmp');
				raiz.appendChild(areaCmp);
			}
			app.appendChild(raiz);
			atualizar();
		}
		desenhar();
	}


	/* ---------- 9) Leaderboard: who edited the wiki the most in the last 7, 30 or 90 days ---------- */
	var RK = {
		en: { d7: 'Last 7 days', d30: 'Last 30 days', d90: 'Last 90 days', pos: '#', user: 'Member', ed: 'Edits', pg: 'New pages', by: 'Bytes added',
			lendo: 'Counting the edits…', nada: 'No edits in this period.', erro: 'Could not read the recent changes:', dica: 'Edits by registered members (bots not counted), counted from the wiki\'s recent changes every time the page opens.' },
		es: { d7: 'Últimos 7 días', d30: 'Últimos 30 días', d90: 'Últimos 90 días', pos: '#', user: 'Miembro', ed: 'Ediciones', pg: 'Páginas nuevas', by: 'Bytes añadidos',
			lendo: 'Contando las ediciones…', nada: 'No hay ediciones en este periodo.', erro: 'No se pudieron leer los cambios recientes:', dica: 'Ediciones de miembros registrados (sin bots), contadas a partir de los cambios recientes de la wiki cada vez que se abre la página.' },
		pt: { d7: 'Últimos 7 dias', d30: 'Últimos 30 dias', d90: 'Últimos 90 dias', pos: '#', user: 'Membro', ed: 'Edições', pg: 'Páginas novas', by: 'Bytes adicionados',
			lendo: 'Contando as edições…', nada: 'Nenhuma edição nesse período.', erro: 'Não deu para ler as mudanças recentes:', dica: 'Edições de membros registrados (sem contar robôs), contadas nas mudanças recentes da wiki toda vez que a página abre.' },
		fr: { d7: '7 derniers jours', d30: '30 derniers jours', d90: '90 derniers jours', pos: '#', user: 'Membre', ed: 'Modifications', pg: 'Nouvelles pages', by: 'Octets ajoutés',
			lendo: 'Comptage des modifications…', nada: 'Aucune modification sur cette période.', erro: 'Impossible de lire les modifications récentes :', dica: 'Modifications des membres inscrits (sans les robots), comptées dans les modifications récentes du wiki à chaque ouverture de la page.' },
		de: { d7: 'Letzte 7 Tage', d30: 'Letzte 30 Tage', d90: 'Letzte 90 Tage', pos: '#', user: 'Mitglied', ed: 'Bearbeitungen', pg: 'Neue Seiten', by: 'Hinzugefügte Bytes',
			lendo: 'Bearbeitungen werden gezählt…', nada: 'Keine Bearbeitungen in diesem Zeitraum.', erro: 'Die letzten Änderungen konnten nicht gelesen werden:', dica: 'Bearbeitungen angemeldeter Mitglieder (ohne Bots), bei jedem Öffnen der Seite aus den letzten Änderungen des Wikis gezählt.' },
		ru: { d7: 'Последние 7 дней', d30: 'Последние 30 дней', d90: 'Последние 90 дней', pos: '#', user: 'Участник', ed: 'Правки', pg: 'Новые страницы', by: 'Добавлено байт',
			lendo: 'Считаем правки…', nada: 'За этот период правок нет.', erro: 'Не удалось прочитать свежие правки:', dica: 'Правки зарегистрированных участников (без ботов), подсчитанные по свежим правкам вики при каждом открытии страницы.' },
		vi: { d7: '7 ngày qua', d30: '30 ngày qua', d90: '90 ngày qua', pos: '#', user: 'Thành viên', ed: 'Sửa đổi', pg: 'Trang mới', by: 'Byte thêm vào',
			lendo: 'Đang đếm các sửa đổi…', nada: 'Không có sửa đổi nào trong khoảng này.', erro: 'Không đọc được các thay đổi gần đây:', dica: 'Sửa đổi của thành viên đã đăng ký (không tính bot), đếm từ các thay đổi gần đây của wiki mỗi khi mở trang.' }
	};
	function ranking(el) {
		var T = RK[el.getAttribute('lang')] || RK.en, api = new mw.Api(), dias = 30, cache = {};
		el.textContent = '';
		var bar = criar('div', 'qb-rk-bar'), out = criar('div', 'qb-rk-out');
		[7, 30, 90].forEach(function (d) {
			var b = botao('qb-rb' + (d === dias ? ' qb-on' : ''), T['d' + d], function () {
				dias = d;
				lista(bar, 'button').forEach(function (x) { x.classList.remove('qb-on'); });
				b.classList.add('qb-on');
				mostrar();
			});
			bar.appendChild(b);
		});
		el.appendChild(bar);
		el.appendChild(criar('div', 'qb-rk-dica', T.dica));
		el.appendChild(out);
		function buscar(d) {
			if (cache[d]) { return cache[d]; }
			var fim = new Date(Date.now() - d * 864e5).toISOString().replace(/\.\d+Z$/, 'Z'), todas = [];
			function pagina(cont, n) {
				var q = { action: 'query', list: 'recentchanges', rcprop: 'user|sizes', rctype: 'edit|new', rcshow: '!bot|!anon', rclimit: 500, rcend: fim, formatversion: 2 };
				Object.keys(cont || {}).forEach(function (k) { q[k] = cont[k]; });
				return api.get(q).then(function (r) {
					todas = todas.concat((r.query && r.query.recentchanges) || []);
					return (r['continue'] && n < 40) ? pagina(r['continue'], n + 1) : todas;
				});
			}
			cache[d] = pagina(null, 0);
			return cache[d];
		}
		function mostrar() {
			var pedido = dias;
			out.textContent = T.lendo;
			buscar(dias).then(function (rc) {
				if (pedido !== dias) { return; }
				var por = {}, gente = [];
				rc.forEach(function (x) {
					if (!x.user) { return; }
					var p = por[x.user];
					if (!p) { p = por[x.user] = { u: x.user, ed: 0, pg: 0, by: 0 }; gente.push(p); }
					p.ed++;
					if (x.type === 'new') { p.pg++; }
					p.by += Math.max(0, (x.newlen || 0) - (x.oldlen || 0));
				});
				gente.sort(function (a, b) { return b.ed - a.ed || b.by - a.by; });
				out.textContent = '';
				if (!gente.length) { out.textContent = T.nada; return; }
				var tab = criar('table', 'qb-rk-tab'), cab = criar('tr');
				[T.pos, T.user, T.ed, T.pg, T.by].forEach(function (x) { cab.appendChild(criar('th', '', x)); });
				tab.appendChild(cab);
				gente.slice(0, 50).forEach(function (p, i) {
					var tr = criar('tr', i < 3 ? 'qb-rk-' + (i + 1) : '');
					tr.appendChild(criar('td', 'qb-rk-n', i < 3 ? ['🥇', '🥈', '🥉'][i] : String(i + 1)));
					var td = criar('td', 'qb-rk-u'), a = criar('a', '', p.u);
					a.href = mw.util.getUrl('User:' + p.u);
					td.appendChild(a);
					tr.appendChild(td);
					tr.appendChild(criar('td', '', String(p.ed)));
					tr.appendChild(criar('td', '', String(p.pg)));
					tr.appendChild(criar('td', '', p.by.toLocaleString()));
					tab.appendChild(tr);
				});
				out.appendChild(tab);
			}, function (e) { out.textContent = T.erro + ' ' + e; delete cache[pedido]; });
		}
		mostrar();
	}

	/* ---------- 10) DPS calculator (Calculators page): damage per hit and per second, and a straw dummy that takes the hits ---------- */
	// English texts, used only when Module:Calculadora does not send its own ("%s" is a value, "%%" is a percent sign)
	var DPSEN = {
		a: 'Character A', b: 'Character B', nome: 'Name', visual: 'Look', slime: 'Slime', knight: 'Knight', archer: 'Archer', mage: 'Mage',
		damage: 'Damage', attackspeed: 'Attack speed', critchance: 'Crit chance', critdamage: 'Crit damage',
		normal: 'Normal hit', crit: 'Critical hit', media: 'Average per hit', hits: 'Hits per second', intervalo: '1 hit every %s s',
		dps: 'DPS', min1: 'Damage in 1 minute', total: 'Total', nhits: 'hits: %s · crits: %s',
		cap: 'Crit chance stops at 100%%: the extra %s%% does nothing.',
		red: 'Damage reduction of the target', reddica: 'A straw dummy has no defense (0%%). In battle the enemy\'s defenses lower the damage, so the numbers on the screen can be smaller.',
		pausar: '⏸ Pause', continuar: '▶ Play', reiniciar: '↺ Restart', vel: 'Animation speed',
		comparar: '＋ Compare with another character', semcomparar: '✕ Remove the comparison', comparacao: 'Comparison',
		vezes: '%s deals %s× the DPS of %s.', maisp: '%s deals %s%% more DPS than %s.', igual: 'Same DPS.',
		porhit: 'Per hit, %s hits harder: %s on average, against %s.',
		exdica: 'Example: a Slime and an Archer from a player\'s video. Type the numbers of your character: the last column of each line of the stats screen.',
		usarex: 'Use the example', menos: 'Less', mais: 'More', tela: '%s hitting a straw dummy'
	};
	// pixel art: one letter is one pixel ("." = empty)
	var DPS_PAL = { k: '#24160d', w: '#9a6533', W: '#6b4220', s: '#dcc48c', S: '#b89a5e', h: '#f0e0b0', y: '#f4d36c', Y: '#c9a03c', r: '#c8402e', R: '#8e2a1e', q: '#efe6d2', p: '#b07d45', P: '#7f5528', H: '#d3d8e2', G: '#8b93a3', g: '#5b6272', b: '#3d6fd6', B: '#274a99', l: '#7a4a26', L: '#4f2f17', f: '#f0c49a', F: '#c9946a', o: '#f2c544', O: '#b8862b', v: '#4c9a55', V: '#2f6a37', n: '#8a5a2b', N: '#5e3b1b', i: '#3a2a20', m: '#8158cc', M: '#553596', c: '#7fe9ff', C: '#2aa6d6', x: '#ffffff', z: '#ddd8cc', a: '#6fd34a', A: '#3f9a2a', j: '#c2f59a', e: '#183010' };
	var DPS_SPR = {
		dummy: ['........y........', '......y.Y.y......', '.......yYy.......', '......kkkkk......', '.....khhsssk.....', '....khssssssk....', '....kskssskSk....', '....kssssssSk....', '....ksskkkSSk....', '.....kSssSSk.....', '......kkkkk......', '.......kPk.......', '....kkkpPpkkk....', 'kkkkkhssssSSkkkkk', 'ywwwkhssssSSkwwwy', 'YkkkkhsrrrsSkkkkY', 'y...khrqqqrSk...y', '....khrqrqrSk....', '....khrqqqrSk....', '....khsrrrsSk....', '....khsssssSk....', '....kPpPpPpPk....', '....khsssSSSk....', '.....kkkkkkk.....', '......kwwWk......', '......kwwWk......', '......kwwWk......', '......kwwWk......', '......kwwWk......'],
		base: ['...kkkkwwWkkkk...', '...kwwwwwwwwWk...', '...kkkkkkkkkkk...'],
		knight: ['......rrr.......', '.....kkkkk......', '....kHHHHGk.....', '...kHHHHHHGk....', '...kHkkkkkGk....', '...kHHHHHHGk....', '....kGHHHGk.....', '...kkbbbbbkk....', '..kGbbbbbbbGk...', '..kGbbBbbbbGk...', '..kkbbBoobbkk...', '...kbbbbbbbk....', '...kBbbbbbBk....', '....kkBkBkk.....', '....kLLkLLk.....', '....kLLkLLk.....', '...kllLkllLk....', '...kkkkkkkkk....'],
		sword: ['..k..', '.kxk.', '.kHk.', '.kHk.', '.kHk.', '.kHk.', '.kHk.', '.kGk.', 'kOoOk', '.kLk.', '.kHk.', '.kok.', '..k..'],
		archer: ['....kkkkk.......', '...kVvvvvk......', '..kVvvvvvvk.....', '..kVvkiiiik.....', '..kVvkffffk.....', '..kVvfffkfk.....', '..kVvvffffk.....', '...kVvvvvk......', '..kVvvnvvvk.....', '.kVvvvvnvvvk....', '.kVvvvvvnvvk....', '.kVvvvvvvnvk....', '..kVvvvvvvk.....', '...knnNnnk......', '...knnkNnk......', '...knnkNnk......', '..kNNNkNNNk.....', '..kkkkkkkkk.....'],
		mage: ['.......kk.......', '......kmMk......', '.....kmmMk......', '.....kmmmMk.....', '....kmmomMMk....', '...kmmmmmmMMk...', '..kkkkkkkkkkkk..', '....kffffffk....', '....kfkffkfk....', '....kzzffzzk....', '...kmzzzzzzmk...', '..kmmmzzzzmmMk..', '..kmmmmzzmmmMk..', '..kmmmmmmmmmMk..', '..kMmmmmmmmMMk..', '..kMmmmmmmmMMk..', '.kMMmmmmmmMMMMk.', '.kkkkkkkkkkkkkk.'],
		slime: ['....kkkkkk....', '..kkajjaaakk..', '.kajjaaaaaaAk.', '.kajaaaaaaaAk.', 'kaaaaeaaaeaaAk', 'kaaaaeaaaeaaAk', 'kaaaaaaaaaaaAk', 'kaaaaaaeaaaaAk', 'kAaaaaaaaaaAAk', '.kAAAAAAAAAAk.', '..kkkkkkkkkk..'],
		arrow: ['r.....G.', 'nnnnnnHx', 'r.....G.'],
		cloud: ['....zzzz......', '..zzzzzzzz.z..', '.zzzzzzzzzzzz.', 'zzzzzzzzzzzzzz']
	};
	var DPS_LOOKS = ['slime', 'knight', 'archer', 'mage'];
	var DPS_ST = [['damage', 'dano', 'd', 2], ['attackspeed', 'velataque', 's', 3], ['critchance', 'critico', 'c', 2], ['critdamage', 'danocritico', 'm', 2]];
	var DPS_W = 192, DPS_H = 64, DPS_CHAO = 55, DPS_ALVO = 152;   // the scene, in pixels of the pixel art (CSS scales the canvas up)
	// the numbers that pop out of the dummy: a 3×5 pixel font
	var DPS_FONTE = {
		'0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
		'3': ['111', '001', '011', '001', '111'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
		'6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
		'9': ['111', '101', '111', '001', '111'], '.': ['0', '0', '0', '0', '1'], 'k': ['100', '101', '110', '101', '101'],
		'M': ['10001', '11011', '10101', '10001', '10001'], 'B': ['110', '101', '110', '101', '110'], '!': ['1', '1', '1', '0', '1']
	};
	function fmtDps(s) {   // "%s" -> the values in order, "%%" -> "%"
		var args = arguments, i = 1;
		return String(s).replace(/%%|%s/g, function (m) { return m === '%%' ? '%' : String(args[i++]); });
	}
	// 1234.5 -> "1,234.5" (the way the game writes gold); "casas" = most decimals
	function nDps(v, casas) {
		if (v === null || v === undefined || !isFinite(v)) { return '?'; }
		var s = Number(v).toFixed(casas === undefined ? 2 : casas);
		if (s.indexOf('.') >= 0) { s = s.replace(/0+$/, '').replace(/\.$/, ''); }
		var p = s.split('.');
		p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
		return p.join('.');
	}
	// the game's short way: 329, 8.5k, 153k, 1.2M
	function curtoDps(v) {
		if (!isFinite(v) || v < 0) { return '0'; }
		if (v < 1000) { return String(Math.round(v)); }
		var u = [[1e3, 'k'], [1e6, 'M'], [1e9, 'B']], j = 0;
		while (j < 2 && v >= u[j + 1][0] * 0.9995) { j++; }
		var x = v / u[j][0];
		return (x < 9.995 ? x.toFixed(1).replace(/\.0$/, '') : String(Math.round(x))) + u[j][1];
	}
	// a picture drawn once on its own little canvas (or its white silhouette, for the flash of a hit)
	var DPS_CACHE = {};
	function folhaDps(nome, branco) {
		var id = nome + (branco ? '*' : '');
		if (DPS_CACHE[id]) { return DPS_CACHE[id]; }
		var m = DPS_SPR[nome], c = document.createElement('canvas');
		c.width = m[0].length;
		c.height = m.length;
		var g = c.getContext('2d');
		for (var y = 0; y < m.length; y++) {
			for (var x = 0; x < m[y].length; x++) {
				var ch = m[y].charAt(x);
				if (ch === '.' || !DPS_PAL[ch]) { continue; }
				g.fillStyle = branco ? '#ffffff' : DPS_PAL[ch];
				g.fillRect(x, y, 1, 1);
			}
		}
		DPS_CACHE[id] = c;
		return c;
	}
	function textoPx(s, esc, cor1, cor2) {
		var gl = [], w = 0, i;
		for (i = 0; i < s.length; i++) {
			var f = DPS_FONTE[s.charAt(i)];
			if (f) { gl.push(f); w += f[0].length + 1; }
		}
		var c = document.createElement('canvas');
		c.width = Math.max(1, w - 1) * esc + 2;
		c.height = 5 * esc + 2;
		var g = c.getContext('2d');
		for (var vez = 0; vez < 2; vez++) {   // the dark outline first, then the letters
			var x0 = 1;
			for (i = 0; i < gl.length; i++) {
				for (var y = 0; y < 5; y++) {
					for (var x = 0; x < gl[i][y].length; x++) {
						if (gl[i][y].charAt(x) !== '1') { continue; }
						if (vez === 0) {
							g.fillStyle = '#24160d';
							g.fillRect(x0 + x * esc - 1, y * esc, esc + 2, esc + 2);
						} else {
							g.fillStyle = y < 3 ? cor1 : cor2;
							g.fillRect(x0 + x * esc, 1 + y * esc, esc, esc);
						}
					}
				}
				x0 += (gl[i][0].length + 1) * esc;
			}
		}
		return c;
	}
	// the night sky and the sandy ground, drawn once
	var DPS_FUNDO = null;
	function fundoDps() {
		if (DPS_FUNDO) { return DPS_FUNDO; }
		var c = document.createElement('canvas'), x, y, i, sem = 7;
		c.width = DPS_W;
		c.height = DPS_H;
		var g = c.getContext('2d');
		function acaso() { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }
		var faixas = ['#1d1226', '#23152b', '#2a1931', '#321d37', '#3b223d', '#452842'];
		var hb = Math.ceil(DPS_CHAO / faixas.length);
		for (i = 0; i < faixas.length; i++) { g.fillStyle = faixas[i]; g.fillRect(0, i * hb, DPS_W, hb); }
		for (i = 1; i < faixas.length; i++) {   // dithered edges between the bands
			g.fillStyle = faixas[i];
			for (x = (i % 2); x < DPS_W; x += 2) { g.fillRect(x, i * hb - 1, 1, 1); }
		}
		for (i = 0; i < 22; i++) {   // stars
			g.fillStyle = acaso() < 0.3 ? '#fff4c8' : '#9c86b8';
			g.fillRect(Math.floor(acaso() * DPS_W), Math.floor(acaso() * (DPS_CHAO - 22)), 1, 1);
		}
		g.fillStyle = '#2a1a30';   // hills far away
		for (x = 0; x < DPS_W; x++) {
			var hh = 6 + Math.round(3 * Math.sin(x / 13) + 2 * Math.sin(x / 5.3 + 1));
			g.fillRect(x, DPS_CHAO - hh, 1, hh);
		}
		g.fillStyle = '#c9a66b';
		g.fillRect(0, DPS_CHAO, DPS_W, DPS_H - DPS_CHAO);
		g.fillStyle = '#e2c487';
		g.fillRect(0, DPS_CHAO, DPS_W, 1);
		for (i = 0; i < 40; i++) {   // pebbles
			g.fillStyle = acaso() < 0.5 ? '#a8834f' : '#d8b97a';
			g.fillRect(Math.floor(acaso() * DPS_W), DPS_CHAO + 2 + Math.floor(acaso() * (DPS_H - DPS_CHAO - 5)), 1 + (acaso() < 0.3 ? 1 : 0), 1);
		}
		g.fillStyle = '#5b3a4c';
		g.fillRect(0, DPS_H - 2, DPS_W, 2);
		for (y = 0; y < 1; y++) {
			for (x = 0; x < DPS_W; x += 3) { g.fillRect(x + Math.floor(acaso() * 2), DPS_H - 3, 2, 1); }
		}
		DPS_FUNDO = c;
		return c;
	}
	// the numbers of one character: per hit and per second ("red" = the target's damage reduction, 0 to 1)
	function contaDps(p, red) {
		var d = numCalc(p.d), s = numCalc(p.s), c = numCalc(p.c), m = numCalc(p.m);
		d = Math.max(0, d || 0) * (1 - red);
		s = Math.max(0, s || 0);
		var cc = Math.min(100, Math.max(0, c || 0)) / 100, cm = Math.max(0, (m === null) ? 100 : m) / 100;
		var media = d * (1 + cc * (cm - 1));
		return { normal: d, crit: d * cm, media: media, s: s, dps: media * s, cc: cc, sobra: Math.max(0, (c || 0) - 100) };
	}
	function easeDps(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

	// one lane of the animation: a character and its straw dummy
	function pistaDps(canvas) {
		canvas.width = DPS_W;
		canvas.height = DPS_H;
		var g = canvas.getContext('2d');
		g.imageSmoothingEnabled = false;
		return { cv: canvas, g: g, look: 'slime', conta: null, prox: 0, ultimo: -9, proj: [], nums: [], part: [], ang: 0, vang: 0, flash: 0,
			total: 0, hits: 0, crits: 0, rastro: 0 };
	}
	function ataqueDps(P) {   // seconds between two attacks (the animation stops at 30 hits a second)
		var s = P.conta ? P.conta.s : 0;
		return s > 0 ? 1 / Math.min(s, 30) : 0;
	}
	function distanteDps(look) { return look === 'archer' || look === 'mage'; }
	function heroiX(P) { return distanteDps(P.look) ? 22 : (P.look === 'slime' ? DPS_ALVO - 34 : DPS_ALVO - 31); }
	function reiniciarPista(P) {
		P.total = 0;
		P.hits = 0;
		P.crits = 0;
		P.prox = 0;
		P.ultimo = -9;
		P.proj = [];
		P.nums = [];
		P.part = [];
		P.rastro = 0;
	}
	// a hit lands on the dummy
	function acertoDps(P, dano, crit, rnd) {
		P.total += dano;
		P.hits++;
		if (crit) { P.crits++; }
		P.vang += crit ? 6.5 : 3.4;
		P.flash = crit ? 0.1 : 0.06;
		var txt = curtoDps(dano) + (crit ? '!' : ''), s = P.conta ? P.conta.s : 1, k = P.hits % 4, lugar = [-14, 9, -5, 15][k];
		P.nums.push({ x: DPS_ALVO + lugar + Math.round((rnd() - 0.5) * 4), y: 30 + [0, -8, 3, -5][k] + Math.round(rnd() * 3), dx: lugar * 0.6,
			idade: 0, vida: Math.max(0.5, Math.min(crit ? 1.05 : 0.85, (crit ? 2.4 : 2) / Math.max(s, 0.1))), crit: crit,
			img: crit ? textoPx(txt, 2, '#ffe25a', '#ff9a2e') : textoPx(txt, 1, '#ffffff', '#d9d4cc') });
		if (P.nums.length > 36) { P.nums.shift(); }
		for (var j = 0; j < P.nums.length - 4; j++) { P.nums[j].vida = Math.min(P.nums[j].vida, P.nums[j].idade + 0.12); }
		var n = crit ? 10 : 4, cores = P.look === 'mage' ? ['#7fe9ff', '#ffffff', '#2aa6d6'] : ['#f4d36c', '#c9a03c', '#efe6d2'];
		for (var i = 0; i < n; i++) {
			P.part.push({ x: DPS_ALVO - 4 + rnd() * 4, y: DPS_CHAO - 18 - rnd() * 10, vx: -20 - rnd() * 60 + (P.look === 'mage' ? rnd() * 50 : 0),
				vy: -30 - rnd() * 60, vida: 0.45 + rnd() * 0.4, idade: 0, cor: cores[Math.floor(rnd() * cores.length)] });
		}
		if (P.part.length > 160) { P.part.splice(0, P.part.length - 160); }
	}
	// the character attacks: a melee hit lands now, an arrow or a magic bolt flies to the dummy
	function golpeDps(P, quando, agora, rnd) {
		var c = P.conta, crit = rnd() < c.cc, dano = crit ? c.crit : c.normal;
		P.ultimo = quando;
		if (distanteDps(P.look)) {
			var v = P.look === 'archer' ? 280 : 210, x0 = heroiX(P) + 15;
			P.proj.push({ x: x0 + v * (agora - quando), y: DPS_CHAO - (P.look === 'archer' ? 11 : 15), v: v, dano: dano, crit: crit, tipo: P.look });
		} else {
			acertoDps(P, dano, crit, rnd);
			P.rastro = 0.12;
		}
	}
	function passoDps(P, agora, dt, rnd) {
		var T = ataqueDps(P), i;
		if (T && P.conta) {
			if (!P.prox) { P.prox = agora + Math.min(0.35, T); }
			var n = 0;
			while (agora >= P.prox && n++ < 60) {
				golpeDps(P, P.prox, agora, rnd);
				P.prox += T;
			}
			if (agora >= P.prox) { P.prox = agora + T; }
		} else {
			P.prox = 0;
		}
		var alvo = DPS_ALVO - 6;
		P.proj = P.proj.filter(function (q) {
			q.x += q.v * dt;
			if (q.x >= alvo) { acertoDps(P, q.dano, q.crit, rnd); return false; }
			return true;
		});
		var h = Math.min(dt, 0.04);   // the dummy is a spring that leans back and comes back
		for (var k = dt; k > 1e-6; k -= h) {
			var e = Math.min(h, k);
			P.vang += (-110 * P.ang - 10 * P.vang) * e;
			P.ang = Math.max(-0.2, Math.min(0.55, P.ang + P.vang * e));
		}
		P.flash = Math.max(0, P.flash - dt);
		P.rastro = Math.max(0, P.rastro - dt);
		for (i = 0; i < P.nums.length; i++) {
			var nb = P.nums[i];
			nb.idade += dt;
			nb.y -= (nb.crit ? 20 : 24) * dt;
			nb.x += nb.dx * dt;
		}
		P.nums = P.nums.filter(function (x) { return x.idade < x.vida; });
		for (i = 0; i < P.part.length; i++) {
			var pt = P.part[i];
			pt.idade += dt;
			pt.vy += 220 * dt;
			pt.x += pt.vx * dt;
			pt.y = Math.min(DPS_CHAO, pt.y + pt.vy * dt);
		}
		P.part = P.part.filter(function (x) { return x.idade < x.vida; });
	}
	// how far the next attack is: 0 = resting, 1 = the moment of the hit (or of letting the arrow go)
	function preparoDps(P, agora) {
		var T = ataqueDps(P);
		if (!T || !P.prox) { return 0; }
		var prep = Math.min(distanteDps(P.look) ? 0.3 : 0.24, T * 0.6);
		return 1 - Math.max(0, Math.min(1, (P.prox - agora) / prep));
	}
	function pintarDps(P, agora) {
		var g = P.g, i, x, y;
		g.imageSmoothingEnabled = false;
		g.clearRect(0, 0, DPS_W, DPS_H);
		g.drawImage(fundoDps(), 0, 0);
		var nuvem = folhaDps('cloud');   // two clouds drifting by
		g.globalAlpha = 0.18;
		g.drawImage(nuvem, Math.round(((agora * 4) % (DPS_W + 30)) - 20), 9);
		g.drawImage(nuvem, Math.round(((agora * 2.5 + 90) % (DPS_W + 30)) - 20), 20);
		g.globalAlpha = 1;
		// the dummy, leaning around the foot of its post
		var base = folhaDps('base'), bon = folhaDps('dummy');
		g.drawImage(base, DPS_ALVO - 8, DPS_CHAO - 3);
		g.save();
		g.translate(DPS_ALVO, DPS_CHAO - 3);
		g.rotate(P.ang);
		g.drawImage(bon, -8, -bon.height);
		if (P.flash > 0) {
			g.globalAlpha = Math.min(0.85, P.flash * 9);
			g.drawImage(folhaDps('dummy', true), -8, -bon.height);
		}
		g.restore();
		// the character
		var look = P.look, hx = heroiX(P), chao = DPS_CHAO + 1, p = preparoDps(P, agora), desde = agora - P.ultimo;
		var T = ataqueDps(P), volta = T ? Math.min(0.22, T * 0.4) : 0.22, r = desde < volta ? 1 - desde / volta : 0;   // r: right after a hit
		var resp = Math.round(Math.sin(agora * 3.2) * 0.6);   // breathing
		if (look === 'slime') {
			var sl = folhaDps('slime'), sx = 1 + 0.05 * Math.sin(agora * 5), sy = 1 / sx, dx = 0, dy = 0;
			if (p > 0 && p < 0.55) {   // squashes down...
				var q = easeDps(p / 0.55);
				sx = 1 + 0.28 * q;
				sy = 1 - 0.3 * q;
			} else if (p >= 0.55) {    // ...and jumps at the dummy
				var u = (p - 0.55) / 0.45;
				dx = Math.round(11 * easeDps(u));
				dy = -Math.round(7 * Math.sin(Math.PI * Math.min(1, u * 1.1)));
				sx = 0.86;
				sy = 1.18;
			} else if (r > 0) {        // bounces back
				dx = Math.round(11 * r * r);
				sx = 1.2 - 0.2 * (1 - r);
				sy = 0.82 + 0.18 * (1 - r);
			}
			var lw = Math.round(sl.width * sx), lh = Math.round(sl.height * sy);
			g.drawImage(sl, hx + dx + Math.round((sl.width - lw) / 2), chao + dy - lh, lw, lh);
		} else if (look === 'knight') {
			var kn = folhaDps('knight'), sw = folhaDps('sword'), ang = -0.35, lean = 0;
			if (p > 0 && p < 0.62) { ang = -0.35 - 1.15 * easeDps(p / 0.62); }                 // raises the sword
			else if (p >= 0.62) { ang = -1.5 + 3.4 * easeDps((p - 0.62) / 0.38); lean = 1; } // swings it
			else if (r > 0) { ang = -0.35 + 2.25 * r; lean = 1; }                               // and brings it back
			var kx = hx + lean, ky = chao - kn.height + (p > 0 || r > 0 ? 0 : resp);
			g.drawImage(kn, kx, ky);
			g.save();
			g.translate(kx + 12.5, ky + 10.5);
			g.rotate(ang);
			g.drawImage(sw, -2.5, -10.5);
			g.restore();
			if (P.rastro > 0) {   // the white slash in front of the dummy
				g.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, P.rastro * 8) + ')';
				for (var a = -0.6; a <= 1.9; a += 0.09) {
					for (var rr = 11; rr <= 13; rr++) {
						g.fillRect(Math.round(kx + 12.5 + Math.sin(a) * rr), Math.round(ky + 10.5 - Math.cos(a) * rr), 1, 1);
					}
				}
			}
		} else if (look === 'archer') {
			var ar = folhaDps('archer'), ay = chao - ar.height + (p > 0 ? 0 : resp);
			g.drawImage(ar, hx, ay);
			var gx = hx + 15, gy = ay + 10, puxa = Math.round(4 * easeDps(p)), tx = gx - 3, desenho = g;
			desenho.fillStyle = DPS_PAL.n;   // the bow: two curved limbs
			for (y = -8; y <= 8; y++) {
				var bx = Math.round(gx - 3 * (y * y) / 64);
				desenho.fillStyle = (Math.abs(y) === 8) ? DPS_PAL.N : DPS_PAL.n;
				desenho.fillRect(bx, gy + y, 1, 1);
				if (Math.abs(y) < 7 && Math.abs(y) > 2) { desenho.fillStyle = DPS_PAL.k; desenho.fillRect(bx + 1, gy + y, 1, 1); }
			}
			desenho.fillStyle = '#e8e2d4';   // the string, pulled back to the hand
			for (y = -8; y <= 8; y++) {
				var f = 1 - Math.abs(y) / 8;
				desenho.fillRect(Math.round(tx - 1 - puxa * f), gy + y, 1, 1);
			}
			if (p > 0.05 || (desde > volta && T > 0.32)) {   // an arrow on the string
				desenho.drawImage(folhaDps('arrow'), tx - 1 - puxa, gy - 1);
			}
		} else {
			var mg = folhaDps('mage'), my = chao - mg.height + (p > 0 ? 0 : resp), inc = -0.1 + 0.55 * easeDps(p) - 0.3 * r;
			g.drawImage(mg, hx, my);
			g.save();   // the staff, tilting forward to cast
			g.translate(hx + 14, my + 17);
			g.rotate(inc);
			g.fillStyle = DPS_PAL.k;
			g.fillRect(-1, -19, 3, 21);
			g.fillStyle = DPS_PAL.n;
			g.fillRect(0, -18, 1, 19);
			var brilho = 0.55 + 0.45 * Math.max(p, 0.5 + 0.5 * Math.sin(agora * 6));
			g.fillStyle = 'rgba(127,233,255,' + (0.25 * brilho) + ')';
			g.fillRect(-3, -25, 7, 7);
			g.fillStyle = DPS_PAL.C;
			g.fillRect(-2, -24, 5, 5);
			g.fillStyle = DPS_PAL.c;
			g.fillRect(-1, -23, 3, 3);
			g.fillStyle = '#ffffff';
			g.fillRect(-1, -23, 1, 1);
			g.restore();
		}
		// arrows and magic bolts in the air
		for (i = 0; i < P.proj.length; i++) {
			var q2 = P.proj[i];
			if (q2.tipo === 'archer') {
				g.drawImage(folhaDps('arrow'), Math.round(q2.x) - 6, Math.round(q2.y) - 1);
			} else {
				for (x = 1; x <= 5; x++) {
					g.fillStyle = 'rgba(127,233,255,' + (0.5 - x * 0.08) + ')';
					g.fillRect(Math.round(q2.x) - 2 - x * 2, Math.round(q2.y) - 1, 2, 2);
				}
				g.fillStyle = DPS_PAL.C;
				g.fillRect(Math.round(q2.x) - 2, Math.round(q2.y) - 2, 4, 4);
				g.fillStyle = '#ffffff';
				g.fillRect(Math.round(q2.x) - 1, Math.round(q2.y) - 1, 2, 2);
			}
		}
		// straw (or sparks) flying
		for (i = 0; i < P.part.length; i++) {
			var pt = P.part[i];
			g.globalAlpha = Math.max(0, 1 - pt.idade / pt.vida);
			g.fillStyle = pt.cor;
			g.fillRect(Math.round(pt.x), Math.round(pt.y), 1, 1);
		}
		g.globalAlpha = 1;
		// the damage numbers
		for (i = 0; i < P.nums.length; i++) {
			var nb = P.nums[i], vida = nb.idade / nb.vida;
			g.globalAlpha = vida > 0.65 ? Math.max(0, (1 - vida) / 0.35) : 1;
			var esc = (nb.crit && nb.idade < 0.08) ? 1.3 : 1, iw = nb.img.width * esc, ih = nb.img.height * esc;
			g.drawImage(nb.img, Math.round(nb.x - iw / 2), Math.round(nb.y - ih / 2), Math.round(iw), Math.round(ih));
		}
		g.globalAlpha = 1;
	}

	function calcDps(el) {
		var D = json(el, 'data-dps');
		var app = el.querySelector('.qb-dps-app');
		if (!app) { return; }
		el.classList.add('qb-dps-js');
		var t = function (k) { return (D.tx && D.tx[k]) || DPSEN[k] || k; };
		var teste = el.getAttribute('data-dps-teste');   // the GIF and the tests: a fixed clock and fixed dice
		var sem = 12345;
		var rnd = teste ? function () { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; } : Math.random;
		var EX = (D.ex instanceof Array && D.ex.length) ? D.ex : [
			{ n: 'Slime', v: 'slime', d: '329.21', s: '1.410', c: '16.97', m: '329.42' },
			{ n: 'Archer', v: 'archer', d: '1391.63', s: '4.428', c: '100', m: '611.33' }];
		function copia(o) { return JSON.parse(JSON.stringify(o)); }
		function valido(p) {
			if (!p || typeof p !== 'object') { return null; }
			if (DPS_LOOKS.indexOf(p.v) < 0) { p.v = 'knight'; }
			p.n = String(p.n || '').slice(0, 40);
			['d', 's', 'c', 'm'].forEach(function (k) { p[k] = (p[k] === undefined || p[k] === null) ? '' : String(p[k]).slice(0, 20); });
			return p;
		}
		function exemplo() { return { a: valido(copia(EX[0])), b: EX[1] ? valido(copia(EX[1])) : null, red: '0' }; }
		var est = null;
		if (!teste) {
			try { est = JSON.parse(ler('qb-dps') || 'null'); } catch (e) { est = null; }
		}
		if (!est || !valido(est.a)) { est = exemplo(); }
		est.b = est.b ? valido(est.b) : null;
		est.red = String(est.red || '0');
		function salvar() { if (!teste) { guardar('qb-dps', JSON.stringify(est)); } }
		function reducao() { var r = numCalc(est.red); return Math.max(0, Math.min(100, r || 0)) / 100; }
		function nomeDe(lado) { var p = est[lado]; return (p && p.n) ? p.n : t(lado); }

		var reduzir = false;
		try { reduzir = !teste && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduzir = false; }
		var rodando = !reduzir, vel = 1, tSim = 0, antes = null, raf = 0, visivel = true;
		var pistas = {}, huds = {}, cards = {}, palco, ctl, tempo, bPausa, areaCards, barCmp, areaCmp;

		// --- the stage: one lane per character ---
		function montarPalco() {
			palco.textContent = '';
			pistas = {};
			huds = {};
			['a', 'b'].forEach(function (lado) {
				if (!est[lado]) { return; }
				var linha = criar('div', 'qb-dps-pista qb-dps-' + lado);
				var cv = criar('canvas', 'qb-dps-cv');
				cv.setAttribute('role', 'img');
				linha.appendChild(cv);
				var h = criar('div', 'qb-dps-hud');
				var hn = criar('div', 'qb-dps-hn');
				var hd = criar('div', 'qb-dps-hd');
				var hi = criar('div', 'qb-dps-hi');
				var ht = criar('div', 'qb-dps-ht');
				var hh = criar('div', 'qb-dps-hh');
				h.appendChild(hn);
				h.appendChild(hd);
				h.appendChild(hi);
				h.appendChild(ht);
				h.appendChild(hh);
				linha.appendChild(h);
				palco.appendChild(linha);
				pistas[lado] = pistaDps(cv);
				huds[lado] = { n: hn, d: hd, i: hi, t: ht, h: hh, cv: cv, ultimo: null };
			});
			aplicar(true);
		}
		// the numbers of both characters into the lanes, the cards and the comparison
		function aplicar(zerar) {
			var red = reducao();
			['a', 'b'].forEach(function (lado) {
				var P = pistas[lado], p = est[lado];
				if (!P || !p) { return; }
				P.look = p.v;
				P.conta = contaDps(p, red);
				var H = huds[lado];
				H.n.textContent = nomeDe(lado);
				H.d.textContent = t('dps') + ' ' + nDps(P.conta.dps, P.conta.dps < 100 ? 1 : 0);
				H.i.textContent = P.conta.s > 0 ? '⏱ ' + fmtDps(t('intervalo'), nDps(1 / P.conta.s, 3)) : '';
				if (H.ultimo !== null && Math.abs(P.conta.dps - H.ultimo) > 1e-9) {   // the DPS went up (green) or down (red)
					H.d.classList.remove('qb-dps-sobe', 'qb-dps-desce');
					H.d.getBoundingClientRect();   // (restarts the animation)
					H.d.classList.add(P.conta.dps > H.ultimo ? 'qb-dps-sobe' : 'qb-dps-desce');
				}
				H.ultimo = P.conta.dps;
				H.cv.setAttribute('aria-label', fmtDps(t('tela'), nomeDe(lado)));
			});
			if (zerar) {
				tSim = 0;
				Object.keys(pistas).forEach(function (k) { reiniciarPista(pistas[k]); });
			}
			resultados();
			comparacao();
			hud();
			if (!rodando || !raf) { desenharTudo(); }
		}
		function hud() {
			Object.keys(pistas).forEach(function (lado) {
				var P = pistas[lado], H = huds[lado];
				H.t.textContent = t('total') + ' ' + nDps(P.total, 0);
				H.h.textContent = fmtDps(t('nhits'), P.hits, P.crits);
			});
			if (tempo) { tempo.textContent = '⏱ ' + tSim.toFixed(1) + ' s'; }
		}
		function desenharTudo() {
			Object.keys(pistas).forEach(function (k) { pintarDps(pistas[k], tSim); });
		}
		function quadro(agora) {
			raf = 0;
			if (!document.body.contains(el)) { return; }   // the page went away (the kit's preview swaps pages)
			var dt = (antes === null) ? 0 : Math.min(0.1, (agora - antes) / 1000);
			antes = agora;
			avancar(dt * vel);
			if (rodando && visivel) { raf = window.requestAnimationFrame(quadro); }
		}
		function avancar(ds) {
			if (rodando) {
				tSim += ds;
				Object.keys(pistas).forEach(function (k) { passoDps(pistas[k], tSim, ds, rnd); });
			}
			desenharTudo();
			hud();
		}
		function tocar() {
			if (teste || raf || !rodando || !visivel) { return; }
			antes = null;
			raf = window.requestAnimationFrame(quadro);
		}
		function pausar(sim) {
			rodando = !sim;
			bPausa.textContent = rodando ? t('pausar') : t('continuar');
			bPausa.setAttribute('aria-pressed', String(!rodando));
			if (rodando) { tocar(); }
		}

		// --- the controls under the stage ---
		function montarControles() {
			ctl.textContent = '';
			var l1 = criar('div', 'qb-dps-ctl1');
			bPausa = botao('qb-rb', '', function () { pausar(rodando); });
			l1.appendChild(bPausa);
			l1.appendChild(botao('qb-rb', t('reiniciar'), function () { aplicar(true); tocar(); }));
			var vs = criar('span', 'qb-dps-vel');
			vs.setAttribute('role', 'group');
			vs.setAttribute('aria-label', t('vel'));
			vs.title = t('vel');
			[[1, '1×'], [0.5, '½×'], [0.25, '¼×']].forEach(function (o) {
				var b = botao('qb-rb' + (o[0] === vel ? ' qb-on' : ''), o[1], function () {
					vel = o[0];
					lista(vs, 'button').forEach(function (x) { x.classList.remove('qb-on'); x.setAttribute('aria-pressed', 'false'); });
					b.classList.add('qb-on');
					b.setAttribute('aria-pressed', 'true');
				});
				b.setAttribute('aria-pressed', String(o[0] === vel));
				vs.appendChild(b);
			});
			l1.appendChild(vs);
			tempo = criar('span', 'qb-dps-tempo');
			l1.appendChild(tempo);
			ctl.appendChild(l1);
			var l2 = criar('label', 'qb-dps-red');
			l2.appendChild(criar('span', 'qb-dps-redt', t('red')));
			var ri = criar('input', 'qb-dps-in qb-dps-in-red');
			ri.type = 'text';
			ri.setAttribute('inputmode', 'decimal');
			ri.value = est.red;
			ri.addEventListener('input', function () { est.red = ri.value; salvar(); aplicar(true); });
			l2.appendChild(ri);
			l2.appendChild(criar('span', 'qb-dps-pc', '%'));
			ctl.appendChild(l2);
			ctl.appendChild(criar('div', 'qb-dps-dica', fmtDps(t('reddica'))));
			pausar(!rodando);
		}

		// --- one card per character: name, look, the four numbers and what they give ---
		function iconeLook(look) {
			var c = criar('canvas', 'qb-dps-look-i'), f = folhaDps(look);
			c.width = 18;
			c.height = 18;
			var g = c.getContext('2d');
			g.imageSmoothingEnabled = false;
			g.drawImage(f, Math.floor((18 - f.width) / 2), 18 - f.height);
			return c;
		}
		function campoNumero(lado, st) {
			var p = est[lado], linha = criar('div', 'qb-dps-st');
			var rot = criar('label', 'qb-dps-stk');
			rot.appendChild(icone(st[1]));
			rot.appendChild(document.createTextNode(' ' + ((D.st && D.st[st[0]]) || t(st[0]))));
			var inp = criar('input', 'qb-dps-in');
			inp.type = 'text';
			inp.setAttribute('inputmode', 'decimal');
			inp.value = p[st[2]];
			inp.id = 'qb-dps-' + lado + '-' + st[2];
			rot.htmlFor = inp.id;
			inp.addEventListener('input', function () { est[lado][st[2]] = inp.value; salvar(); aplicar(true); });
			linha.appendChild(rot);
			var cx = criar('div', 'qb-dps-stv');
			cx.appendChild(inp);
			cx.appendChild(criar('span', 'qb-dps-pc' + ((st[2] === 'c' || st[2] === 'm') ? '' : ' qb-dps-pc0'), '%'));
			// − and +: watch the attacks speed up and the damage climb
			function mexer(sinal) {
				var v = numCalc(inp.value) || 0;
				if (st[2] === 'd') { v = sinal > 0 ? v * 1.1 : v / 1.1; }
				else if (st[2] === 's') { v = v + sinal * 0.1; }
				else if (st[2] === 'c') { v = v + sinal * 5; }
				else { v = v + sinal * 25; }
				v = Math.max(0, v);
				inp.value = nDps(v, st[3]).replace(/,/g, '');
				est[lado][st[2]] = inp.value;
				salvar();
				aplicar(true);
				tocar();
			}
			var bm = botao('qb-rb qb-dps-pm', '−', function () { mexer(-1); });
			var bp = botao('qb-rb qb-dps-pm', '+', function () { mexer(1); });
			bm.setAttribute('aria-label', t('menos') + ': ' + ((D.st && D.st[st[0]]) || t(st[0])));
			bp.setAttribute('aria-label', t('mais') + ': ' + ((D.st && D.st[st[0]]) || t(st[0])));
			cx.appendChild(bm);
			cx.appendChild(bp);
			linha.appendChild(cx);
			return linha;
		}
		function montarCard(lado) {
			var p = est[lado], c = criar('div', 'qb-dps-card qb-dps-' + lado);
			var cab = criar('div', 'qb-dps-cab');
			cab.appendChild(criar('span', 'qb-dps-letra', lado.toUpperCase()));
			var nm = criar('input', 'qb-dps-in qb-dps-nome');
			nm.type = 'text';
			nm.value = p.n;
			nm.placeholder = t(lado);
			nm.setAttribute('aria-label', t('nome'));
			nm.addEventListener('input', function () { est[lado].n = nm.value; salvar(); aplicar(false); });
			cab.appendChild(nm);
			c.appendChild(cab);
			var lk = criar('div', 'qb-dps-looks');
			lk.setAttribute('role', 'group');
			lk.setAttribute('aria-label', t('visual'));
			DPS_LOOKS.forEach(function (look) {
				var b = botao('qb-rb qb-dps-look' + (p.v === look ? ' qb-on' : ''), '', function () {
					est[lado].v = look;
					lista(lk, 'button').forEach(function (x) { x.classList.remove('qb-on'); x.setAttribute('aria-pressed', 'false'); });
					b.classList.add('qb-on');
					b.setAttribute('aria-pressed', 'true');
					salvar();
					aplicar(true);
					tocar();
				});
				b.appendChild(iconeLook(look));
				b.appendChild(criar('span', '', t(look)));
				b.setAttribute('aria-pressed', String(p.v === look));
				lk.appendChild(b);
			});
			c.appendChild(lk);
			DPS_ST.forEach(function (st) { c.appendChild(campoNumero(lado, st)); });
			var aviso = criar('div', 'qb-dps-cap');
			c.appendChild(aviso);
			var res = criar('div', 'qb-dps-res');
			c.appendChild(res);
			cards[lado] = { el: c, res: res, aviso: aviso };
			return c;
		}
		function linhaRes(res, k, v, classe) {
			var l = criar('div', 'qb-dps-rl' + (classe ? ' ' + classe : ''));
			l.appendChild(criar('span', 'qb-dps-rk', k));
			l.appendChild(criar('span', 'qb-dps-rv', v));
			res.appendChild(l);
			return l;
		}
		function resultados() {
			var red = reducao();
			['a', 'b'].forEach(function (lado) {
				var C = cards[lado], p = est[lado];
				if (!C || !p) { return; }
				var c = contaDps(p, red);
				C.res.textContent = '';
				linhaRes(C.res, t('normal'), nDps(c.normal));
				linhaRes(C.res, t('crit'), nDps(c.crit), 'qb-dps-rc');
				linhaRes(C.res, t('media'), nDps(c.media));
				linhaRes(C.res, t('hits'), nDps(c.s, 3) + (c.s > 0 ? ' · ' + fmtDps(t('intervalo'), nDps(1 / c.s, 3)) : ''));
				linhaRes(C.res, t('dps'), nDps(c.dps), 'qb-dps-rdps');
				linhaRes(C.res, t('min1'), nDps(c.dps * 60, 0));
				C.aviso.textContent = c.sobra > 0 ? fmtDps(t('cap'), nDps(c.sobra)) : '';
				C.aviso.hidden = c.sobra <= 0;
			});
		}
		function comparacao() {
			areaCmp.textContent = '';
			if (!est.b) { areaCmp.hidden = true; return; }
			areaCmp.hidden = false;
			var red = reducao(), ca = contaDps(est.a, red), cb = contaDps(est.b, red), mx = Math.max(ca.dps, cb.dps) || 1;
			areaCmp.appendChild(criar('div', 'qb-dps-cmpt', t('comparacao')));
			[['a', ca], ['b', cb]].forEach(function (x) {
				var l = criar('div', 'qb-dps-barra qb-dps-' + x[0]);
				l.appendChild(criar('span', 'qb-dps-bn', nomeDe(x[0])));
				var tr = criar('span', 'qb-dps-bt'), fi = criar('span', 'qb-dps-bf');
				fi.style.width = Math.max(1, Math.round(100 * x[1].dps / mx)) + '%';
				tr.appendChild(fi);
				l.appendChild(tr);
				l.appendChild(criar('span', 'qb-dps-bv', nDps(x[1].dps, 0)));
				areaCmp.appendChild(l);
			});
			var frase, maior = ca.dps >= cb.dps ? 'a' : 'b', menor = maior === 'a' ? 'b' : 'a';
			var vm = Math.max(ca.dps, cb.dps), vn = Math.min(ca.dps, cb.dps);
			if (!vm || Math.abs(ca.dps - cb.dps) < 1e-9 * vm) { frase = t('igual'); }
			else if (!vn || vm / vn >= 2) { frase = fmtDps(t('vezes'), nomeDe(maior), vn ? nDps(vm / vn, 1) : '∞', nomeDe(menor)); }
			else { frase = fmtDps(t('maisp'), nomeDe(maior), nDps(100 * (vm / vn - 1), 1), nomeDe(menor)); }
			areaCmp.appendChild(criar('p', 'qb-dps-frase', frase));
			var hm = ca.media >= cb.media ? 'a' : 'b';
			if (hm !== maior && Math.abs(ca.media - cb.media) > 1e-9) {
				areaCmp.appendChild(criar('p', 'qb-dps-frase2', fmtDps(t('porhit'), nomeDe(hm), nDps(hm === 'a' ? ca.media : cb.media, 0), nDps(hm === 'a' ? cb.media : ca.media, 0))));
			}
		}
		function montarCards() {
			areaCards.textContent = '';
			cards = {};
			areaCards.appendChild(montarCard('a'));
			if (est.b) {
				areaCards.appendChild(montarCard('b'));
			}
			barCmp.textContent = '';
			var bb = botao('qb-rb qb-dps-cmpb', est.b ? t('semcomparar') : t('comparar'), function () {
				if (est.b) { est.b = null; } else {
					est.b = valido(copia(est.a));
					est.b.n = '';
				}
				salvar();
				montarCards();
				montarPalco();
				tocar();
			});
			barCmp.appendChild(bb);
		}

		app.textContent = '';
		palco = criar('div', 'qb-dps-palco');
		ctl = criar('div', 'qb-dps-ctl');
		areaCards = criar('div', 'qb-dps-cards');
		barCmp = criar('div', 'qb-dps-cmpbar');
		areaCmp = criar('div', 'qb-dps-cmp');
		app.appendChild(palco);
		app.appendChild(ctl);
		app.appendChild(areaCards);
		app.appendChild(barCmp);
		app.appendChild(areaCmp);
		var nota = criar('div', 'qb-dps-nota');
		nota.appendChild(document.createTextNode(fmtDps(t('exdica')) + ' '));
		nota.appendChild(botao('qb-rb qb-dps-ex', t('usarex'), function () {
			est = exemplo();
			salvar();
			montarControles();
			montarCards();
			montarPalco();
			tocar();
		}));
		app.appendChild(nota);
		montarControles();
		montarCards();
		montarPalco();
		// only while it can be seen
		if (!teste && window.IntersectionObserver) {
			new window.IntersectionObserver(function (es) {
				visivel = es[0] ? es[0].isIntersecting : true;
				if (visivel) { tocar(); }
			}).observe(palco);
		}
		document.addEventListener('visibilitychange', function () {
			visivel = !document.hidden;
			if (visivel) { tocar(); }
		});
		// for the tests and the GIF: move the clock by hand
		el.qbDps = { avancar: function (s) { avancar(s); }, pistas: function () { return pistas; }, est: function () { return est; } };
		tocar();
	}
	function cssDps() {   // (a function: PX is set in the styles part, further down)
		return '.qb-dps-js .qb-dps-sem{display:none}.qb-dps-app{margin:6px 0 4px;max-width:900px}' +
		'.qb-rk-bar .qb-rb.qb-on,.qb-dps .qb-rb.qb-on{color:#2a1608;background:#ffd76a;border-color:#ffd76a}' +
		'.qb-dps-palco{border:3px solid #6b4423;border-radius:6px;background:#140d08;box-shadow:0 0 0 2px #2a1a0e;overflow:hidden}' +
		'.qb-dps-pista{display:flex;flex-wrap:wrap;align-items:stretch;background:#1b120b}.qb-dps-pista+.qb-dps-pista{border-top:3px solid #2a1a0e}' +
		'.qb-dps-cv{display:block;flex:1 1 320px;min-width:0;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;background:#1d1226}' +
		'.qb-dps-hud{flex:1 0 10em;max-width:100%;box-sizing:border-box;padding:6px 10px;background:#1b120b;display:flex;flex-direction:column;justify-content:center;gap:1px;font-variant-numeric:tabular-nums;line-height:1.35}' +
		'.qb-dps-hn{font-weight:bold;color:#fff1d0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
		'.qb-dps-hn::before{display:inline-block;margin-right:6px;padding:0 5px;font-size:11px;color:#14202b;background:#7fc4ff;border-radius:3px}' +
		'.qb-dps-a .qb-dps-hn::before{content:"A"}.qb-dps-b .qb-dps-hn::before{content:"B";background:#ffb15c;color:#2b1708}' +
		'.qb-dps-hd{' + PX + 'font-size:16px;color:#ffd76a;transform-origin:left center}.qb-dps-hi{font-size:11px;color:#d9c3a0}.qb-dps-ht{font-size:13px;color:#f3e3c3}.qb-dps-hh{font-size:11px;color:#d9c3a0}' +
		'.qb-dps-sobe{animation:qbDpsSobe .7s ease-out}.qb-dps-desce{animation:qbDpsDesce .7s ease-out}' +
		'@keyframes qbDpsSobe{0%{color:#9cff8a;transform:scale(1.18)}100%{color:#ffd76a;transform:none}}@keyframes qbDpsDesce{0%{color:#ff8a7a;transform:scale(.9)}100%{color:#ffd76a;transform:none}}' +
		'.qb-dps-ctl{margin:8px 0 10px;display:flex;flex-direction:column;gap:6px}' +
		'.qb-dps-ctl1{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.qb-dps-ctl .qb-rb{padding:4px 10px}' +
		'.qb-dps-vel{display:inline-flex;gap:3px}.qb-dps-tempo{margin-left:auto;font-size:13px;color:#d9c3a0;font-variant-numeric:tabular-nums}' +
		'.qb-dps-red{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13px;color:#e9d6b0}' +
		'.qb-dps-dica{font-size:12px;color:#bfa98a;line-height:1.45}' +
		'.qb-dps-in{box-sizing:border-box;margin:0;padding:5px 7px;font:inherit;font-size:14px;color:#fff3d6;background:#120c07;border:2px solid #4a3019;border-radius:4px;width:5.6em;min-width:0}' +
		'.qb-dps-in:focus{outline:none;border-color:#ffd76a}.qb-dps-in-red{width:4.5em}.qb-dps-pc{color:#d9c3a0;font-size:13px}.qb-dps-pc0{visibility:hidden}' +
		'.qb-dps-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;align-items:start}.qb-dps-cmpbar{margin-top:8px}' +
		'.qb-dps-card{min-width:0;box-sizing:border-box;padding:10px 12px;background:#1b120b;border:3px solid #6b4423;border-radius:6px;box-shadow:0 0 0 2px #2a1a0e;color:#f3e3c3}' +
		'.qb-dps-card.qb-dps-a{border-top-color:#7fc4ff}.qb-dps-card.qb-dps-b{border-top-color:#ffb15c}' +
		'.qb-dps-cab{display:flex;align-items:center;gap:8px;margin-bottom:8px}.qb-dps-nome{flex:1 1 auto;width:auto}' +
		'.qb-dps-letra{' + PX + 'font-size:13px;padding:2px 7px;border-radius:3px;color:#14202b;background:#7fc4ff}.qb-dps-b .qb-dps-letra{background:#ffb15c;color:#2b1708}' +
		'.qb-dps-looks{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.qb-dps-look{padding:2px 8px 2px 4px}' +
		'.qb-dps-look-i{width:27px;height:27px;image-rendering:pixelated;image-rendering:crisp-edges}' +
		'.qb-dps-st{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;padding:4px 0;border-top:1px solid rgba(255,234,176,.08)}' +
		'.qb-dps-stk{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:#e9d6b0}.qb-dps-stv{display:inline-flex;align-items:center;gap:4px}' +
		'.qb-dps-pm{min-width:1.9em;justify-content:center;padding:3px 0 !important;font-size:15px;font-weight:bold}' +
		'.qb-dps-cap{margin:6px 0 0;padding:6px 8px;font-size:12px;color:#ffd9a0;background:#3a1d08;border-left:3px solid #f08a2a;border-radius:3px}' +
		'.qb-dps-res{margin-top:8px;padding-top:6px;border-top:2px solid #4a3019;font-variant-numeric:tabular-nums}' +
		'.qb-dps-rl{display:flex;justify-content:space-between;gap:10px;padding:2px 0;font-size:13px}.qb-dps-rk{color:#d9c3a0}.qb-dps-rv{text-align:right;color:#fff1d0}' +
		'.qb-dps-rc .qb-dps-rv{color:#ffd76a}.qb-dps-rdps{margin:3px 0;padding:4px 6px;background:#2b1d12;border-radius:3px}.qb-dps-rdps .qb-dps-rk{color:#fff1d0;font-weight:bold}' +
		'.qb-dps-rdps .qb-dps-rv{' + PX + 'font-size:15px;color:#ffd76a}' +
		'.qb-dps-cmpb{padding:6px 12px}' +
		'.qb-dps-cmp{margin-top:12px;padding:10px 12px;background:#1b120b;border:2px solid #4a3019;border-radius:6px}' +
		'.qb-dps-cmpt{' + PX + 'font-size:12px;text-transform:uppercase;color:#e9c98e;margin-bottom:6px}' +
		'.qb-dps-barra{display:grid;grid-template-columns:minmax(4em,9em) 1fr auto;align-items:center;gap:8px;margin:4px 0;font-size:13px}' +
		'.qb-dps-bn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qb-dps-bt{height:12px;background:#120c07;border:1px solid #4a3019;border-radius:2px;overflow:hidden}' +
		'.qb-dps-bf{display:block;height:100%;background:#7fc4ff}.qb-dps-b .qb-dps-bf{background:#ffb15c}.qb-dps-bv{font-variant-numeric:tabular-nums;color:#ffd76a}' +
		'.qb-dps-frase{margin:8px 0 0;font-weight:bold;color:#fff1d0}.qb-dps-frase2{margin:4px 0 0;font-size:13px;color:#e9d6b0}' +
		'.qb-dps-nota{margin-top:10px;font-size:12px;line-height:1.5;color:#bfa98a}.qb-dps-ex{margin-left:4px;vertical-align:middle}';
	}

	/* ---------- 11) Tabs (Calculators page): one calculator at a time, chosen with the buttons on top ---------- */
	// The page has <div class="qb-abas"> with a bar of links (<div class="qb-abas-bar">[[#runes|…]] [[#dps|…]]</div>)
	// and one <div class="qb-aba" id="…"> per part. Without the script the links just jump down the page to each part.
	function abas(box) {
		var paineis = lista(box, '.qb-aba').filter(function (p) { return p.id && p.parentNode === box; });
		var bar = box.querySelector('.qb-abas-bar');
		if (paineis.length < 2 || !bar) { return; }
		var chave = 'qb-aba:' + (mw.config.get('wgPageName') || ''), botoes = {}, n = 0;
		var nav = criar('div', 'qb-abas-tabs');
		nav.setAttribute('role', 'tablist');
		lista(bar, 'a[href*="#"]').forEach(function (a) {
			var id = '';
			try { id = decodeURIComponent((a.getAttribute('href') || '').split('#')[1] || ''); } catch (e) { id = ''; }
			var p = id && document.getElementById(id);
			if (!p || paineis.indexOf(p) < 0 || botoes[id]) { return; }
			var b = botao('qb-abas-tab', a.textContent, function () { abrir(id, true); });
			b.setAttribute('role', 'tab');
			b.id = 'qb-tab-' + id;
			b.setAttribute('aria-controls', id);
			p.setAttribute('role', 'tabpanel');
			p.setAttribute('aria-labelledby', b.id);
			botoes[id] = b;
			n++;
			nav.appendChild(b);
		});
		if (n < 2) { return; }
		box.insertBefore(nav, box.firstChild);
		box.classList.add('qb-abas-js');
		function abrir(id, clicou) {
			paineis.forEach(function (p) {
				var on = p.id === id;
				p.classList.toggle('qb-aba-on', on);
				if (botoes[p.id]) {
					botoes[p.id].classList.toggle('qb-on', on);
					botoes[p.id].setAttribute('aria-selected', String(on));
					botoes[p.id].tabIndex = on ? 0 : -1;
				}
			});
			if (clicou) {
				guardar(chave, id);
				try { history.replaceState(history.state, '', '#' + id); } catch (e) { /* the address keeps the old part: no harm */ }
			}
		}
		// ← → between the buttons, like other tab bars
		nav.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') { return; }
			var bs = lista(nav, '.qb-abas-tab'), i = bs.indexOf(document.activeElement);
			if (i < 0) { return; }
			var j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
			bs[j].focus();
			bs[j].click();
			e.preventDefault();
		});
		// which part to show: the one in the address (#dps, or something inside it), then the last one seen, then the first
		function daHash() {
			var h = '';
			try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { h = ''; }
			var alvo = h && document.getElementById(h);
			for (var i = 0; i < paineis.length; i++) { if (alvo && paineis[i].contains(alvo)) { return paineis[i].id; } }
			return null;
		}
		var visto = ler(chave);
		abrir(daHash() || (botoes[visto] ? visto : paineis[0].id), false);
		window.addEventListener('hashchange', function () {
			if (!document.body.contains(box)) { return; }
			var id = daHash();
			if (id) { abrir(id, false); }
		});
	}
	function cssAbas() {
		return '.qb-abas-js>.qb-abas-bar{display:none}.qb-abas-js>.qb-aba{display:none}.qb-abas-js>.qb-aba.qb-aba-on{display:block}' +
			'.qb-abas-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 6px;padding:0 4px;border-bottom:3px solid #6b4423}' +
			'.qb-abas-tab{position:relative;bottom:-3px;margin:0;padding:10px 16px 9px;' + PX + 'font-size:13px;letter-spacing:.04em;text-transform:uppercase;' +
			'color:#e9d6b0;background:#24180f;border:3px solid #4a3019;border-bottom-color:#6b4423;border-radius:6px 6px 0 0;cursor:pointer}' +
			'.qb-abas-tab:hover{color:#fff1d0;background:#3a2612}.qb-abas-tab:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
			'.qb-abas-tab.qb-on{color:#2a1608;background:#ffd76a;border-color:#6b4423 #6b4423 #ffd76a}' +
			'.qb-abas-tab:lang(vi){font-family:VT323,"Pixelify Sans",monospace;font-size:17px}.qb-abas-tab:lang(ru){font-family:"Pixelify Sans",Silkscreen,monospace}';
	}

	/* ---------- styles of everything above ---------- */
	var PX = 'font-family:Silkscreen,"Pixelify Sans",monospace;';
	mw.util.addCSS('.qb-rk-bar{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.qb-rk-dica{font-size:13px;opacity:.8;margin:0 0 10px}.qb-rk-tab{width:100%;border-collapse:collapse}.qb-rk-tab th,.qb-rk-tab td{padding:7px 10px;border-bottom:1px solid rgba(255,234,176,.15);text-align:right}.qb-rk-tab th:nth-child(2),.qb-rk-tab td:nth-child(2){text-align:left}.qb-rk-tab th{' + PX + 'font-size:11px;text-transform:uppercase;color:#e9c98e}.qb-rk-n{width:3em;text-align:center !important;font-weight:bold}.qb-rk-1 td{background:rgba(242,211,122,.16)}.qb-rk-2 td{background:rgba(200,200,210,.12)}.qb-rk-3 td{background:rgba(205,127,50,.14)}.qb-rk-u a{font-weight:bold}');
	mw.util.addCSS(cssDps());
	mw.util.addCSS(cssAbas());
	mw.util.addCSS(cssSoma());
	mw.util.addCSS('.qbc-enc{display:flex;align-items:center;gap:10px;margin:4px 0 2px}.qbc-enc .qbc-mini{min-width:2.4em;font-size:1.1em}.qbc-enc-n{min-width:2.5em;text-align:center;font-size:1.1em}');
	mw.util.addCSS(
		// edit window
		'.qb-ed-raiz{margin:0;padding:0;border:0}' +
		'.qb-ed-fundo{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)}' +
		'.qb-ed{width:min(560px,100%);max-height:90vh;overflow:auto;box-sizing:border-box;padding:14px 16px;background:#1b120b;color:#f3e3c3;border:3px solid #6b4423;border-radius:6px;box-shadow:0 0 0 2px #2a1a0e,0 12px 30px rgba(0,0,0,.6)}' +
		'.qb-ed.qb-ed-larga{width:min(700px,100%)}' +
		'.qb-ed-t{margin:0 0 10px;' + PX + 'font-size:14px;letter-spacing:.05em;text-transform:uppercase;color:#ffd76a}' +
		'.qb-ed-k{display:block;margin:12px 0 5px;font-size:12px;color:#d9c3a0}' +
		'.qb-ed-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:5px}' +
		'.qb-ed-esc{display:flex;flex-wrap:wrap;gap:5px}' +
		'.qb-ed-tipo{display:flex;align-items:center;gap:7px;padding:4px 8px 4px 5px;text-align:left;font:inherit;font-size:12px;color:#f3e3c3;background:#24180f;border:1px solid #3d2716;border-radius:3px;cursor:pointer}' +
		'.qb-ed-tipo:hover{border-color:#8a6a3a}.qb-ed-on{border-color:#ffd76a;box-shadow:0 0 0 2px rgba(255,215,106,.35);background:#2f2114}' +
		'.qb-ed .qb-ico-p,.qb-fbar .qb-ico-p{position:relative;display:inline-block;flex:0 0 auto;width:20px;height:20px}' +
		'.qb-ed-in,.qb-ed-ta{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:8px;font:inherit;font-size:14px;color:#fff3d6;background:#120c07;border:2px solid #4a3019;border-radius:4px}' +
		'.qb-ed-in:disabled{opacity:.45}' +
		'.qb-ed-ch{display:block;margin:10px 0 0;font-size:13px}' +
		'.qb-ed-dica{margin:4px 0 0;font-size:12px;color:#a88d68}' +
		'.qb-ed-rem{margin-top:12px;padding:5px 9px;font:inherit;font-size:12px;color:#ffb3a6;background:transparent;border:1px solid #7a3a2e;border-radius:3px;cursor:pointer}' +
		'.qb-ed-linha{display:block;margin:12px 0 0;padding:6px 8px;font-size:12px;color:#ffe2a0;background:#2b1d12;border-radius:3px;overflow-wrap:anywhere}' +
		'.qb-ed-pre{max-height:170px;overflow:auto;margin:0;padding:8px;font-size:12px;line-height:1.5;color:#ffe2a0;background:#2b1d12;border:0;border-radius:3px;white-space:pre-wrap}' +
		'.qb-ed-msg{min-height:1.2em;margin-top:8px;font-size:13px;color:#ffcf5c}' +
		'.qb-ed-b{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}' +
		'.qb-ed-ok,.qb-ed-nao{padding:8px 14px;' + PX + 'font-size:11px;text-transform:uppercase;border-radius:3px;cursor:pointer}' +
		'.qb-ed-ok{color:#fff6dc;background:linear-gradient(#5fae54,#2f6a2a);border:2px solid #1d3d1a}.qb-ed-ok:disabled{opacity:.5;cursor:default}' +
		'.qb-ed-nao{color:#ffeab0;background:linear-gradient(#8a5a30,#5c3a1f);border:2px solid #2a1a0e}' +
		'.qb-ed-full{margin-left:auto;font-size:12px;color:#ffcf5c}' +
		'.qb-ed-atr{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:5px}' +
		'.qb-ed-atr-l{display:flex;align-items:center;gap:7px;padding:3px 4px 3px 6px;background:#24180f;border:1px solid #3d2716;border-radius:3px}' +
		'.qb-ed-atr-n{flex:1;min-width:0;font-size:12px;color:#d9c3a0}' +
		'.qb-ed-atr-in{flex:0 0 74px;width:74px;box-sizing:border-box;padding:5px 6px;font:inherit;font-size:13px;color:#fff3d6;background:#120c07;border:1px solid #4a3019;border-radius:3px}' +
		'.qb-ed-lista{margin:8px 0 0;padding:0;list-style:none;counter-reset:qbl}' +
		'.qb-ed-li{display:flex;align-items:center;gap:7px;margin:0 0 4px;padding:4px 6px;background:#24180f;border:1px solid #3d2716;border-radius:3px;counter-increment:qbl}' +
		'.qb-ed-li::before{content:counter(qbl);min-width:16px;' + PX + 'font-size:10px;color:#a88d68;text-align:right}' +
		'.qb-ed-th{display:flex;align-items:center;justify-content:center;flex:0 0 40px;width:40px;height:30px;overflow:hidden;background:#15110d;border:1px solid #2e1f13;border-radius:3px;color:#5d4a35;font-size:12px}' +
		'.qb-ed-th img{width:40px;height:auto;image-rendering:pixelated}' +
		'.qb-ed-li-n{flex:1;min-width:0;font-size:13px}.qb-ed-li-n small{display:block;font-size:11px;color:#a88d68}' +
		'.qb-ed-mini{flex:0 0 auto;min-width:30px;padding:4px 8px;font:inherit;font-size:13px;color:#ffeab0;background:#3a2612;border:1px solid #5c3a1f;border-radius:3px;cursor:pointer}' +
		'.qb-ed-mini:disabled{opacity:.3;cursor:default}' +
		'.qb-ed-add{display:flex;gap:6px;margin-top:8px}.qb-ed-add .qb-ed-in{flex:1;margin-top:0}' +
		'.qb-ed-addb{flex:0 0 auto;padding:6px 12px;font:inherit;font-size:13px;color:#fff6dc;background:linear-gradient(#5fae54,#2f6a2a);border:2px solid #1d3d1a;border-radius:3px;cursor:pointer}' +
		// bar above the map: filters and group edit
		'.qb-fbar{display:flex;flex-direction:column;gap:6px;margin:0 0 8px;padding:8px 10px;background:#1b120b;border:2px solid #4a3019;border-radius:4px;font-size:13px;color:#f3e3c3}' +
		'.qb-fbar-l{display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
		'.qb-fbar-k{' + PX + 'font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:#d9c3a0}' +
		'.qb-fbar-chips{display:contents}' +
		'.qb-fchip{display:inline-flex;align-items:center;gap:6px;padding:3px 8px 3px 4px;font:inherit;font-size:12px;color:#fff3d6;background:#2f2114;border:1px solid #ffd76a;border-radius:3px;cursor:pointer}' +
		'.qb-fbar-sel{padding:4px 6px;font:inherit;font-size:12px;color:#f3e3c3;background:#24180f;border:1px solid #4a3019;border-radius:3px}' +
		'.qb-fbar-b{padding:4px 9px;font:inherit;font-size:12px;color:#f3e3c3;background:#24180f;border:1px solid #4a3019;border-radius:3px;cursor:pointer}' +
		'.qb-fbar-b:hover{border-color:#8a6a3a}.qb-fbar-b.qb-on{color:#2a1608;background:#ffd76a;border-color:#ffd76a}' +
		'.qb-fbar-x{color:#ffb3a6;border-color:#7a3a2e;background:transparent}' +
		'.qb-fbar-n{font-size:12px;color:#ffd76a}' +
		'.qb-fbar-g{margin-left:auto;color:#d8efff;border-color:#2f6f9f;background:#122434}' +
		'.qb-fbar-g.qb-on{color:#06233a;background:#7cc8ff;border-color:#7cc8ff}' +
		'.qb-fbar-dica{font-size:12px;color:#a88d68}' +
		'.qb-tree.qb-filtrando .qb-c:not(.qb-ok):not(.qb-plus){opacity:.14}' +
		'.qb-tree.qb-filtrando .qb-c.qb-ok .qb-cell .qb-tile{box-shadow:0 0 0 2px #fff3d6,0 0 10px rgba(255,243,214,.8)}' +
		'.qb-leg-i[data-qb-f]{cursor:pointer}.qb-leg-i[data-qb-f]:hover{border-color:#8a6a3a}' +
		'.qb-leg-i.qb-leg-on{border-color:#ffd76a;background:#2f2114;box-shadow:0 0 0 2px rgba(255,215,106,.35)}' +
		// path from the start
		'.qb-tree.qb-com-cam .qb-c:not(.qb-cam):not(.qb-plus) .qb-cell .qb-tile{opacity:.4}' +
		'.qb-tree .qb-c.qb-cam .qb-cell .qb-tile{opacity:1;box-shadow:0 0 0 2px #ffd76a,0 0 10px rgba(255,215,106,.9)}' +
		'.qb-tree .qb-lr.qb-cam-l,.qb-tree .qb-ld.qb-cam-l{background:#fff1b0;box-shadow:0 0 8px #ffd76a}' +
		'.qb-info-cam{color:#ffd76a}' +
		// group edit
		'.qb-tree.qb-grupo{box-shadow:0 0 0 2px #2a1a0e,0 0 0 5px #4fb3ff}' +
		'.qb-tree.qb-grupo .qb-info{display:none !important}' +
		'.qb-tree.qb-grupo .qb-scroll{cursor:crosshair}' +
		'.qb-tree .qb-cell{-webkit-touch-callout:none}' +
		'.qb-tree .qb-c.qb-sel .qb-cell .qb-tile{outline:3px solid #4fb3ff;outline-offset:2px;box-shadow:0 0 12px #4fb3ff}' +
		'.qb-tree .qb-plus.qb-sel a{background:rgba(79,179,255,.35);border-color:#4fb3ff;border-style:solid}' +
		'.qb-gbar{position:fixed;left:50%;bottom:14px;z-index:900;transform:translateX(-50%);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;' +
		'width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;padding:8px 10px;background:#1b120b;border:3px solid #4fb3ff;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.6);color:#f3e3c3;font-size:13px}' +
		'.qb-gbar-n{margin-right:4px;' + PX + 'font-size:11px;color:#9fd8ff}' +
		'.qb-gbar button{padding:6px 10px;font:inherit;font-size:12px;color:#ffeab0;background:linear-gradient(#8a5a30,#5c3a1f);border:2px solid #2a1a0e;border-radius:3px;cursor:pointer}' +
		'.qb-gbar button:disabled{opacity:.4;cursor:default}' +
		'.qb-gbar .qb-gbar-ok{color:#fff6dc;background:linear-gradient(#5fae54,#2f6a2a);border-color:#1d3d1a}' +
		'.qb-gbar .qb-gbar-x{color:#ffb3a6;background:transparent;border-color:#7a3a2e}' +
		'.qb-gbar-dica{flex:0 0 100%;text-align:center;font-size:12px;color:#a88d68}' +
		// Bestiary table filters
		'.qb-tf{display:flex;flex-direction:column;gap:7px;margin:8px 0;padding:10px;background:#1b120b;border:2px solid #4a3019;border-radius:4px;color:#f3e3c3}' +
		'.qb-tf-q{width:100%;max-width:340px;box-sizing:border-box;padding:7px 9px;font:inherit;font-size:14px;color:#fff3d6;background:#120c07;border:2px solid #4a3019;border-radius:4px}' +
		'.qb-tf-g{display:flex;flex-wrap:wrap;align-items:center;gap:5px}' +
		'.qb-tf-k{min-width:120px;' + PX + 'font-size:9px;letter-spacing:.04em;text-transform:uppercase;color:#a88d68}' +
		'.qb-tf-c{padding:4px 10px;font:inherit;font-size:12px;color:#f3e3c3;background:#24180f;border:1px solid #4a3019;border-radius:12px;cursor:pointer}' +
		'.qb-tf-c:hover{border-color:#8a6a3a}.qb-tf-c.qb-tf-on{color:#2a1608;background:#ffd76a;border-color:#ffd76a}' +
		'.qb-tf-p{display:flex;align-items:center;gap:10px;font-size:12px;color:#d9c3a0}' +
		'.qb-tf-x{padding:3px 8px;font:inherit;font-size:12px;color:#ffb3a6;background:transparent;border:1px solid #7a3a2e;border-radius:3px;cursor:pointer}' +
		// rune calculator
		'.qbc{display:flex;flex-direction:column;gap:12px;margin:0 0 6px}' +
		'.qbc-cards{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}' +
		'.qbc-cards.qbc-2{grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr))}' +
		'.qbc-cards:not(.qbc-2) .qbc-card{max-width:820px}' +
		'.qbc-cmp{max-width:820px}' +
		'.qbc-card{min-width:0;box-sizing:border-box;padding:12px 14px;background:#1b120b;border:3px solid #6b4423;border-radius:6px;box-shadow:0 0 0 2px #2a1a0e;color:#f3e3c3}' +
		'.qbc-card.qbc-b{border-color:#2f6f9f}' +
		'.qbc-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px}' +
		'.qbc-badge{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 4px;box-sizing:border-box;' + PX + 'font-size:11px;color:#2a1608;background:#ffd76a;border-radius:3px}' +
		'.qbc-b .qbc-badge,.qbc-tab-c th:nth-child(3) .qbc-badge{background:#7cc8f5}' +
		'.qbc-t{' + PX + 'font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:#ffd76a}' +
		'.qbc-sp{flex:1}' +
		'.qbc-mini{padding:5px 10px;font:inherit;font-size:12px;color:#ffeab0;background:#3a2612;border:1px solid #5c3a1f;border-radius:3px;cursor:pointer}' +
		'.qbc-mini:hover{background:#4a3019}' +
		'.qbc-ex{margin:0 0 8px;padding:6px 9px;font-size:12px;line-height:1.4;color:#d9c3a0;background:#2a1d10;border-left:3px solid #ffd76a;border-radius:2px}' +
		'.qbc-row{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(64px,.6fr);gap:6px}' +
		'.qbc-f{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:12px;color:#d9c3a0}' +
		'.qbc-k{display:block;margin:12px 0 5px;font-size:12px;color:#d9c3a0}' +
		'.qbc-k small{font-size:11px;color:#8f7758}' +
		'.qbc-in,.qbc-sel{display:block;width:100%;min-width:0;box-sizing:border-box;margin:0;padding:7px 8px;font:inherit;font-size:14px;color:#fff3d6;background:#120c07;border:2px solid #4a3019;border-radius:4px}' +
		'.qbc-k .qbc-in{margin-top:4px;max-width:200px}' +
		'.qbc-rars,.qbc-runes{display:flex;flex-wrap:wrap;gap:5px}' +
		'.qbc-sem{padding-left:9px}' +
		'.qbc-sem.qb-on{background:#2f2114;border-color:#ffd76a;box-shadow:0 0 0 2px rgba(255,215,106,.35)}' +
		'.qbc-ls{display:flex;flex-direction:column;gap:5px}' +
		'.qbc-l{display:flex;align-items:center;gap:6px}' +
		'.qbc-l .qbc-sel{flex:1 1 auto}' +
		'.qbc-l .qbc-in{flex:0 0 92px;width:92px}' +
		'.qbc-pct{flex:0 0 12px;font-size:13px;color:#a88d68}' +
		'.qbc-x{flex:0 0 auto;width:30px;height:32px;padding:0;font:inherit;font-size:13px;color:#ffb3a6;background:transparent;border:1px solid #7a3a2e;border-radius:3px;cursor:pointer}' +
		'.qbc-add{margin:6px 0 0;padding:5px 10px;font:inherit;font-size:12px;color:#ffeab0;background:transparent;border:1px dashed #6b4423;border-radius:3px;cursor:pointer}' +
		'.qbc-add:hover{border-style:solid}' +
		'.qbc .qb-ico-p{flex:0 0 auto}' +
		'.qbc-gs{display:flex;align-items:center;gap:8px;margin:14px 0 0;padding:7px 10px;background:#231b07;border:1px solid #7a5f1e;border-radius:4px;font-size:13px;color:#d9c3a0}' +
		'.qbc-gs b{' + PX + 'font-weight:400;font-size:15px;color:#ffd76a}' +
		'.qbc-out{margin:10px 0 0;padding:10px 12px;background:#24180f;border:2px solid #4a3019;border-radius:5px}' +
		'.qbc-out-t{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px;font-size:12px;color:#d9c3a0}' +
		'.qbc-r{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #3a2616;font-size:13px}' +
		'.qbc-r-n{flex:1;min-width:0;color:#d9c3a0}' +
		'.qbc-r-v{' + PX + 'font-size:12px;color:#fff3d6;white-space:nowrap}' +
		'.qbc-r-v s{color:#8f7758;text-decoration:none}' +
		'.qbc-up{min-width:58px;text-align:right;' + PX + 'font-size:11px;color:#7fe597;white-space:nowrap}' +
		'.qbc-r-bon .qbc-r-n{color:#c9a6ff}' +
		'.qbc-r-gs .qbc-r-v{color:#ffd76a}' +
		'.qbc-nota{margin:8px 0 0;font-size:12px;line-height:1.45;color:#bfa27c}' +
		'.qbc-nota a{color:#ffcf5c}' +
		'.qbc-esc{margin:10px 0 0}' +
		'.qbc-esc summary{cursor:pointer;font-size:13px;color:#ffcf5c}' +
		'.qbc-tw{overflow-x:auto;margin-top:6px}' +
		'.qbc-tab{border-collapse:collapse;font-size:12px}' +
		'.qbc-tab th,.qbc-tab td{border:1px solid #4a3019;padding:5px 8px;text-align:right;white-space:nowrap}' +
		'.qbc-tab th{background:#2b1d12;font-weight:400}' +
		'.qbc-tab th .qb-rn{font-size:9px}' +
		'.qbc-tab td:first-child,.qbc-tab th:first-child{text-align:left}' +
		'.qbc-tab td:first-child .qb-ico-p{vertical-align:middle}' +
		'.qbc-tab .qbc-q{color:#7d6a52}' +
		'.qbc-tab .qbc-win{color:#7fe597;font-weight:700}' +
		'.qbc-cmpb{align-self:flex-start;padding:9px 14px;' + PX + 'font-size:11px;text-transform:uppercase;color:#d8efff;background:#122434;border:2px solid #2f6f9f;border-radius:4px;cursor:pointer}' +
		'.qbc-cmpb:hover{background:#183247}' +
		'.qbc-cmp{padding:12px 14px;background:#101c26;border:3px solid #2f6f9f;border-radius:6px;color:#e3f1ff}' +
		'.qbc-cmp .qbc-t{color:#9fd8ff}' +
		'.qbc-cmp .qbc-tab{background:#0c1620}' +
		'.qbc-cmp .qbc-tab th{background:#14283a}' +
		'.qbc-cmp .qbc-tab th,.qbc-cmp .qbc-tab td{border-color:#2a4a66}' +
		'.qbc-ver{margin:10px 0 0;' + PX + 'font-size:12px;line-height:1.6;color:#ffd76a}' +
		// the item of the wiki in a card, and the window to choose it
		'.qbc-itbox{margin:0 0 8px}.qbc-itbox:empty{display:none}' +
		'.qbc-pick{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;padding:9px 12px;font:inherit;font-size:13px;color:#ffeab0;background:#2a1d10;border:2px dashed #8a6a3a;border-radius:4px;cursor:pointer}' +
		'.qbc-pick:hover{border-style:solid;background:#33230f}' +
		'.qbc-it{display:flex;align-items:center;gap:10px;padding:6px 8px;background:#24180f;border:1px solid #6b4423;border-radius:4px}' +
		'.qbc-it-img,.qbc-pk-img{display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:#7d6a52;font-size:16px}' +
		'.qbc-it-img{width:48px;height:48px;background:#15110d;border:1px solid #2e1f13;border-radius:3px}' +
		'.qbc-it-img img{max-width:44px;max-height:44px;image-rendering:pixelated}' +
		'.qbc-it-tx{flex:1;min-width:0}' +
		'.qbc a.qbc-it-n{font-weight:700;color:#ffcf5c;overflow-wrap:anywhere}' +
		'.qbc-it-d{margin-top:2px;font-size:11px;line-height:1.35;color:#a88d68}' +
		'.qbc-pk-cab{position:sticky;top:-14px;z-index:2;margin:-14px -16px 8px;padding:14px 16px 8px;background:#1b120b;border-bottom:1px solid #3d2716}' +
		'.qbc-pk .qb-ed-t{display:flex;align-items:center;gap:8px}' +
		'.qbc-pk-x{margin-left:auto;width:32px;height:30px;padding:0;font:inherit;font-size:14px;color:#ffeab0;background:#3a2612;border:1px solid #5c3a1f;border-radius:3px;cursor:pointer}' +
		'.qbc-pk-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
		'.qbc-pk-f .qbc-pk-q{flex:1 1 200px;width:auto}.qbc-pk-f .qbc-sel{flex:0 1 auto;width:auto;max-width:48%}' +
		'.qbc-pk-n{flex:0 0 100%;font-size:12px;color:#ffd76a}' +
		'.qbc-pk-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px}' +
		'.qbc-pk-h{grid-column:1 / -1;margin:8px 0 0;' + PX + 'font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:#ffd76a}' +
		'.qbc-pk-h:first-child{margin-top:0}' +
		'.qbc-pk-i{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:6px 4px 7px;font:inherit;color:#f3e3c3;text-align:center;background:#24180f;border:1px solid #3d2716;border-radius:4px;cursor:pointer}' +
		'.qbc-pk-i:hover,.qbc-pk-i:focus-visible{border-color:#ffd76a;background:#2f2114}' +
		'.qbc-pk-img{width:56px;height:56px}.qbc-pk-img img{max-width:56px;max-height:56px;image-rendering:pixelated}' +
		'.qbc-pk-nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;width:100%;font-size:12px;line-height:1.25;color:#fff3d6}' +
		'.qbc-pk-s{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:11px;color:#a88d68}' +
		// item pages: the link to the rune calculator
		'.qb-it a.qb-it-calc{display:inline-flex;align-items:center;gap:7px;margin:10px 0 0;padding:6px 12px 6px 7px;font-size:13px;color:#d8efff;text-decoration:none;background:#122434;border:2px solid #2f6f9f;border-radius:4px}' +
		'.qb-it a.qb-it-calc:hover{background:#183247}' +
		'@media (max-width:600px){.qbc-card{padding:10px}.qbc-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.qbc-row .qbc-f:last-child{grid-column:1 / -1}.qbc-l .qbc-in{flex-basis:76px;width:76px}}' +
		'@media (max-width:600px){.qb-tf-k{min-width:0;flex:0 0 100%}.qb-gbar{bottom:8px}.qb-ed-atr{grid-template-columns:minmax(0,1fr)}}' +
		// the pixel font has no Vietnamese or Russian letters
		'.qb-ed-t:lang(vi),.qb-ed-ok:lang(vi),.qb-ed-nao:lang(vi),.qb-fbar-k:lang(vi),.qb-gbar-n:lang(vi),.qb-tf-k:lang(vi),.qbc-t:lang(vi),.qbc-badge:lang(vi),.qbc-r-v:lang(vi),.qbc-up:lang(vi),.qbc-gs b:lang(vi),.qbc-cmpb:lang(vi),.qbc-ver:lang(vi),.qbc-pk-h:lang(vi){font-family:VT323,monospace;font-size-adjust:.5}' +
		'.qb-ed-t:lang(ru),.qb-ed-ok:lang(ru),.qb-ed-nao:lang(ru),.qb-fbar-k:lang(ru),.qb-gbar-n:lang(ru),.qb-tf-k:lang(ru),.qbc-t:lang(ru),.qbc-cmpb:lang(ru),.qbc-ver:lang(ru),.qbc-pk-h:lang(ru){font-family:"Pixelify Sans",monospace}'
	);

	/* ---------- 7) Equipment page: search and filters; administrators create the missing item pages ---------- */
	function equipamentos(el) {
		var F = json(el, 'data-f');
		var tx = F.tx || {};
		var t = function (k) { return tx[k] || k; };
		var area = el.querySelector('.qb-eq-busca');
		var linhas = lista(el, 'tr.qb-eq-r');
		var secoes = lista(el, '.qb-eq-sec');
		if (!area || !linhas.length) { return; }
		var q = criar('input');
		q.type = 'search';
		q.placeholder = t('busca');
		var lq = criar('label', 'qb-eq-q');
		lq.appendChild(q);
		function seletorF(rotulo, opcoes) {
			var l = criar('label', '', rotulo);
			var s = criar('select');
			var o = criar('option', '', t('todos'));
			o.value = '';
			s.appendChild(o);
			(opcoes || []).forEach(function (op) {
				var x = criar('option', '', op[1]);
				x.value = op[0];
				s.appendChild(x);
			});
			l.appendChild(s);
			return { l: l, s: s };
		}
		var st = seletorF(t('tipo'), F.tipos), sc = seletorF(t('classe'), F.classes);
		var ln = criar('label', '', t('nivel'));
		var lv0 = criar('input', 'qb-eq-lvin'), lv1 = criar('input', 'qb-eq-lvin');
		[lv0, lv1].forEach(function (x) { x.type = 'number'; x.min = '1'; x.inputMode = 'numeric'; });
		lv0.placeholder = t('de');
		lv1.placeholder = t('ate');
		var lw = criar('span');
		lw.appendChild(lv0);
		lw.appendChild(document.createTextNode(' – '));
		lw.appendChild(lv1);
		ln.appendChild(lw);
		var n = criar('div', 'qb-eq-n');
		function aplicar() {
			var termo = norm(q.value), tp = st.s.value, cl = sc.s.value;
			var a = parseInt(lv0.value, 10), b = parseInt(lv1.value, 10), vis = 0;
			linhas.forEach(function (r) {
				var lv = parseInt(r.getAttribute('data-l'), 10) || 0, c = r.getAttribute('data-c');
				// a class shows its own items and the universal ones (both can be equipped)
				var ok = (!termo || norm(r.getAttribute('data-n')).indexOf(termo) >= 0) &&
					(!tp || r.getAttribute('data-t') === tp) &&
					(!cl || c === cl || (cl !== 'universal' && c === 'universal')) &&
					(isNaN(a) || lv >= a) && (isNaN(b) || lv <= b);
				r.classList.toggle('qb-off', !ok);
				if (ok) { vis++; }
			});
			secoes.forEach(function (s) { s.classList.toggle('qb-off', !s.querySelector('tr.qb-eq-r:not(.qb-off)')); });
			n.textContent = vis ? fmt(t('achados'), vis) : t('nada');
		}
		// the filters are remembered (not the search text)
		function guardarF() { guardar('qb-eq', JSON.stringify({ t: st.s.value, c: sc.s.value, a: lv0.value, b: lv1.value })); }
		var salvo = {};
		try { salvo = JSON.parse(ler('qb-eq') || '{}') || {}; } catch (e) { salvo = {}; }
		st.s.value = salvo.t || '';
		sc.s.value = salvo.c || '';
		lv0.value = salvo.a || '';
		lv1.value = salvo.b || '';
		var limpar = botao('', t('limpar'), function () {
			q.value = ''; st.s.value = ''; sc.s.value = ''; lv0.value = ''; lv1.value = '';
			aplicar(); guardarF();
		});
		[lq, st.l, sc.l, ln, limpar, n].forEach(function (x) { area.appendChild(x); });
		var tot = el.querySelector('.qb-eq-tot');
		if (tot) { tot.style.display = 'none'; }
		[q, lv0, lv1].forEach(function (x) { x.addEventListener('input', function () { aplicar(); guardarF(); }); });
		[st.s, sc.s].forEach(function (x) { x.addEventListener('change', function () { aplicar(); guardarF(); }); });
		aplicar();
		if (ehAdmin()) { geradorItens(el, t); }
	}
	function geradorItens(el, t) {
		var g = el.querySelector('.qb-eq-gen');
		if (!g) { return; }
		var nomes = json(g, 'data-itens'), redir = json(g, 'data-redir');
		var paginas = (Array.isArray(nomes) ? nomes : []).map(function (x) { return { t: x, txt: '{{Item}}' }; });
		Object.keys(redir).forEach(function (pt) { paginas.push({ t: pt, txt: '#REDIRECT [[' + redir[pt] + ']]' }); });
		if (!paginas.length) { return; }
		var api = new mw.Api();
		var s = criar('span', 'qb-eq-gen-s');
		var b = botao('', t('gerar'));
		g.appendChild(b);
		g.appendChild(s);
		b.addEventListener('click', function () {
			b.disabled = true;
			s.textContent = '…';
			var faltam = [], i = 0;
			function criarTodas() {
				if (!faltam.length) { s.textContent = t('jatem'); return; }
				var k = 0, feitas = 0, erros = [];
				function proxima() {
					if (k >= faltam.length) {
						s.textContent = fmt(t('gerado'), feitas) + (erros.length ? ' ' + t('erro') + ' ' + erros.join(', ') : '');
						return;
					}
					var x = faltam[k++];
					s.textContent = fmt(t('gerando'), k, faltam.length);
					api.postWithToken('csrf', { action: 'edit', title: x.t, text: x.txt, summary: 'Item page (from Equipment/Data)', createonly: 1, formatversion: 2 })
						.then(function () { feitas++; setTimeout(proxima, 700); },
							function (code) { erros.push(x.t + ' (' + code + ')'); setTimeout(proxima, 700); });
				}
				proxima();
			}
			// which pages already exist, 50 titles per question
			function checar() {
				if (i >= paginas.length) { criarTodas(); return; }
				var lote = paginas.slice(i, i + 50);
				i += 50;
				api.get({ action: 'query', titles: lote.map(function (x) { return x.t; }).join('|'), formatversion: 2 }).then(function (r) {
					var existe = {}, norma = {};
					((r.query && r.query.pages) || []).forEach(function (pg) { if (!pg.missing) { existe[pg.title] = true; } });
					((r.query && r.query.normalized) || []).forEach(function (x) { norma[x.from] = x.to; });
					lote.forEach(function (x) { if (!existe[norma[x.t] || x.t]) { faltam.push(x); } });
					checar();
				}, function (code) { s.textContent = t('erro') + ' ' + code; b.disabled = false; });
			}
			checar();
		});
	}

	/* ---------- 8) Item pages: enchantment level, and the item in the rune calculator ---------- */
	function paginaItem(el) {
		var F = json(el, 'data-f');
		var area = el.querySelector('.qb-it-enc');
		if (!area) { return; }
		encantamento(el, F, area);
		if (!F.calcurl) { return; }
		var a = criar('a', 'qb-it-calc');
		a.href = F.calcurl;
		a.appendChild(icone('calc'));
		a.appendChild(criar('span', '', F.calc || 'Open in the rune calculator'));
		// the rarity chosen on this page goes along (#r-epic -> &rar=epic)
		a.addEventListener('click', function () {
			var m = /^#r-([a-z]+)$/.exec(location.hash || '');
			try {
				var u = new URL(F.calcurl, location.href);
				if (m) { u.searchParams.set('rar', m[1]); } else { u.searchParams.delete('rar'); }
				a.href = u.toString();
			} catch (e) { /* the plain address still works */ }
		});
		area.appendChild(a);
	}
	function encantamento(el, F, area) {
		var pct = parseFloat(el.getAttribute('data-enc')) || 0;
		if (!pct) { return; }
		var bar = criar('div', 'qb-it-encb');
		bar.appendChild(criar('span', '', (F.encanto || 'Enchantment') + ':'));
		var nivel = 0, chips = [];
		var vals = lista(el, '.qb-itc-v[data-v]'), gss = lista(el, '.qb-itc-gsv[data-v]');
		vals.forEach(function (s) { s.qbPct = /%$/.test(s.textContent); });
		function numero(v, k) {
			if (k === 'attackspeed') { return v.toFixed(3); }
			return (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '');
		}
		function aplicar() {
			var f = 1 + nivel * pct / 100;
			vals.forEach(function (s) {
				s.textContent = numero(parseFloat(s.getAttribute('data-v')) * f, s.getAttribute('data-k')) + (s.qbPct ? '%' : '');
				s.classList.toggle('qb-enc', nivel > 0);
			});
			gss.forEach(function (s) {
				s.textContent = String(Math.round(parseFloat(s.getAttribute('data-v')) * f));
				s.classList.toggle('qb-enc', nivel > 0);
			});
			chips.forEach(function (c, i) { c.classList.toggle('qb-on', i === nivel); });
		}
		function chipEnc(nv) {
			var c = botao('qb-rb', (nv ? '+' : '') + nv, function () { nivel = nv; aplicar(); });
			chips.push(c);
			bar.appendChild(c);
		}
		for (var i = 0; i <= 10; i++) { chipEnc(i); }
		area.appendChild(bar);
		aplicar();
	}

	/* ---------- start ---------- */
	var idiomaFeito = false;
	mw.hook('wikipage.content').add(function ($conteudo) {
		var root = $conteudo[0] || document;
		if (!idiomaFeito) { idiomaFeito = true; lembrarIdioma(); }
		lista(root, '.qb-tree').forEach(function (tree) {
			if (tree.getAttribute('data-qb-js')) { return; }
			tree.setAttribute('data-qb-js', '1');
			var scroll = tree.querySelector('.qb-scroll');
			if (!scroll) { return; }
			arrastar(scroll);
			indice(tree);
			scroll.addEventListener('focusin', function (e) {
				if (tree.classList.contains('qb-grupo')) { return; }
				var cel = e.target.closest && e.target.closest('.qb-cell');
				if (cel && cel.parentNode.qbNo) { mostrarCaminho(tree, cel.parentNode.qbNo); }
			});
			scroll.addEventListener('focusout', function (e) {
				if (!e.relatedTarget || !tree.contains(e.relatedTarget)) { limparCaminho(tree); }
			});
			barraMapa(tree);
			legenda(tree);
			modoSoma(tree, scroll);
			podeGrupo().then(function (pode) { if (pode) { modoGrupo(tree, scroll); } });
		});
		lista(root, 'table.qb-tab').forEach(filtrosTabela);
		lista(root, '.qb-calc').forEach(function (c) {
			if (!c.getAttribute('data-qb-js')) { c.setAttribute('data-qb-js', '1'); calculadora(c); }
		});
		lista(root, '.qb-eq').forEach(function (e) {
			if (!e.getAttribute('data-qb-js')) { e.setAttribute('data-qb-js', '1'); equipamentos(e); }
		});
		lista(root, '.qb-it').forEach(function (e) {
			if (!e.getAttribute('data-qb-js')) { e.setAttribute('data-qb-js', '1'); paginaItem(e); }
		});
		lista(root, '.qb-rank').forEach(function (e) {
			if (!e.getAttribute('data-qb-js')) { e.setAttribute('data-qb-js', '1'); ranking(e); }
		});
		lista(root, '.qb-dps').forEach(function (e) {
			if (!e.getAttribute('data-qb-js')) { e.setAttribute('data-qb-js', '1'); calcDps(e); }
		});
		lista(root, '.qb-abas').forEach(function (e) {
			if (!e.getAttribute('data-qb-js')) { e.setAttribute('data-qb-js', '1'); abas(e); }
		});
		interceptar(root);
	});
});