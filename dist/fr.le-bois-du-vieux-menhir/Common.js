/* ==========================================================
   Wiki Le bois du Vieux Menhir — MediaWiki:Common.js
   Convertisseur d'âge lutin <-> humain, en temps réel.

   Il remplace chaque <div class="bvm-convertisseur" data-grelots="204">
   présent dans une page par un formulaire interactif.
   Sans JavaScript, le contenu de repli du div reste affiché.

   Base de calcul : 204 grelots = 144 ans humains (âge de Jacques).
   Espérance de vie lutine : 240 à 260 ans humains (moyenne 250).
   ========================================================== */
(function () {
	'use strict';

	var ANS_PAR_GRELOT = 144 / 204;
	var VIE_MIN = 240;
	var VIE_MAX = 260;
	var VIE_MOY = 250;
	var VIE_HUMAINE = 80;
	var GRELOTS_MAX = Math.ceil(VIE_MAX / ANS_PAR_GRELOT);

	function arrondi(x, decimales) {
		var m = Math.pow(10, decimales || 0);
		return Math.round(x * m) / m;
	}

	function fr(x, decimales) {
		return arrondi(x, decimales).toLocaleString('fr-FR');
	}

	function lireNombre(champ) {
		var v = parseFloat(String(champ.value).replace(',', '.'));
		return isNaN(v) || v < 0 ? null : v;
	}

	function verdict(ans) {
		if (ans >= VIE_MAX) {
			return 'Au-delà de l\'espérance de vie lutine : un record pour le Bois du Vieux Menhir.';
		}
		if (ans >= VIE_MIN) {
			return 'Ce lutin est entré dans la tranche où l\'on meurt habituellement (240 à 260 ans).';
		}
		var reste = VIE_MOY - ans;
		return 'Il lui reste en moyenne ' + fr(reste, 0) + ' ans humains à vivre, soit environ ' +
			fr(reste / ANS_PAR_GRELOT, 0) + ' grelots.';
	}

	function creerChamp(id, libelle, attributs) {
		var bloc = document.createElement('div');
		var label = document.createElement('label');
		label.htmlFor = id;
		label.textContent = libelle;
		var input = document.createElement('input');
		input.id = id;
		Object.keys(attributs).forEach(function (cle) {
			input.setAttribute(cle, attributs[cle]);
		});
		bloc.appendChild(label);
		bloc.appendChild(input);
		return { bloc: bloc, input: input };
	}

	function monter(conteneur, index) {
		var depart = parseFloat(conteneur.getAttribute('data-grelots')) || 204;
		var prefixe = 'bvm-conv-' + index + '-';

		conteneur.textContent = '';

		var titre = document.createElement('div');
		titre.className = 'bvm-encadre__titre';
		titre.textContent = 'Convertisseur d\'âge';
		conteneur.appendChild(titre);

		var champs = document.createElement('div');
		champs.className = 'bvm-convertisseur__champs';
		var grelots = creerChamp(prefixe + 'grelots', 'Âge en grelots', {
			type: 'number', min: '0', step: '1', inputmode: 'decimal'
		});
		var ans = creerChamp(prefixe + 'ans', 'Âge en années humaines', {
			type: 'number', min: '0', step: '0.1', inputmode: 'decimal'
		});
		champs.appendChild(grelots.bloc);
		champs.appendChild(ans.bloc);
		conteneur.appendChild(champs);

		var curseur = document.createElement('input');
		curseur.type = 'range';
		curseur.min = '0';
		curseur.max = String(GRELOTS_MAX);
		curseur.step = '1';
		curseur.setAttribute('aria-label', 'Âge en grelots');
		conteneur.appendChild(curseur);

		var barre = document.createElement('div');
		barre.className = 'bvm-convertisseur__vie';
		barre.setAttribute('role', 'progressbar');
		barre.setAttribute('aria-valuemin', '0');
		barre.setAttribute('aria-valuemax', '100');
		var remplissage = document.createElement('span');
		barre.appendChild(remplissage);
		conteneur.appendChild(barre);

		var resultat = document.createElement('div');
		resultat.className = 'bvm-convertisseur__verdict';
		resultat.setAttribute('aria-live', 'polite');
		conteneur.appendChild(resultat);

		function afficher(g, source) {
			var a = g * ANS_PAR_GRELOT;
			if (source !== 'grelots') { grelots.input.value = arrondi(g, 1); }
			if (source !== 'ans') { ans.input.value = arrondi(a, 1); }
			if (source !== 'curseur') { curseur.value = Math.min(Math.round(g), GRELOTS_MAX); }

			var part = Math.min(a / VIE_MOY * 100, 100);
			remplissage.style.width = part + '%';
			barre.setAttribute('aria-valuenow', String(Math.round(part)));

			resultat.textContent = fr(g, 1) + ' grelots ≈ ' + fr(a, 1) + ' ans humains. ' +
				'Stade de vie équivalent : un humain de ' + fr(a / VIE_MOY * VIE_HUMAINE, 0) + ' ans (' +
				fr(part, 0) + ' % de la vie d\'un lutin). ' + verdict(a);
		}

		grelots.input.addEventListener('input', function () {
			var g = lireNombre(grelots.input);
			if (g !== null) { afficher(g, 'grelots'); }
		});
		ans.input.addEventListener('input', function () {
			var a = lireNombre(ans.input);
			if (a !== null) { afficher(a / ANS_PAR_GRELOT, 'ans'); }
		});
		curseur.addEventListener('input', function () {
			afficher(parseFloat(curseur.value), 'curseur');
		});

		afficher(depart, null);
	}

	mw.hook('wikipage.content').add(function ($contenu) {
		$contenu.find('.bvm-convertisseur').each(function (i) {
			if (this.getAttribute('data-monte')) { return; }
			this.setAttribute('data-monte', '1');
			monter(this, i);
		});
	});
}());