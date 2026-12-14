/* =========================================================
   HONKAI: NEBULA DREAM — ARSENAL DE RESONANCIA (5 FORMAS CON NOMBRE)
   ========================================================= */
(function ($, mw) {
  'use strict';
     var SVG_NS = 'http://w3.org';

  // Acepta tanto los nombres oficiales como forma1..forma5
  function normalizeForma(raw) {
    var f = (raw || 'astrolabio').toLowerCase().trim();
    if (f === 'forma1' || f === 'astrolabio' || f === 'radial') return 'astrolabio';
    if (f === 'forma2' || f === 'trinidad') return 'trinidad';
    if (f === 'forma3' || f === 'espiral' || f === 'nebulosa') return 'espiral';
    if (f === 'forma4' || f === 'arbol' || f === 'árbol') return 'arbol';
    if (f === 'forma5' || f === 'matriz') return 'matriz';
    return 'astrolabio';
  }

  function detectCategory(colorStr) {
    var c = (colorStr || '').toLowerCase().replace(/\s+/g, '');
    if (c.indexOf('ef4444') !== -1 || c.indexOf('dc2626') !== -1 || c.indexOf('f87171') !== -1) return 'ofensiva';
    if (c.indexOf('38bdf8') !== -1 || c.indexOf('0ea5e9') !== -1 || c.indexOf('22d3ee') !== -1) return 'defensa';
    if (c.indexOf('c084fc') !== -1 || c.indexOf('a855f7') !== -1 || c.indexOf('e879f9') !== -1) return 'anomalia';
    return 'resonancia';
  }

  // LAS 5 GEOMETRÍAS OFICIALES (40 RANURAS)
  function getSlotCoords(forma, slot) {
    var idx = Math.max(0, Math.min(39, slot - 1));

    // 1. ASTROLABIO (Forma 1 original - Anillos radiales concéntricos)
    if (forma === 'astrolabio') {
      var ring, posInRing, countInRing, radius;
      if (idx < 8) { ring = 1; posInRing = idx; countInRing = 8; radius = 19.5; }
      else if (idx < 22) { ring = 2; posInRing = idx - 8; countInRing = 14; radius = 32.5; }
      else { ring = 3; posInRing = idx - 22; countInRing = 18; radius = 44.5; }
      var angle = (posInRing / countInRing) * Math.PI * 2 - Math.PI / 2;
      return {
        x: 50 + Math.cos(angle) * radius,
        y: 50 + Math.sin(angle) * radius,
        parentSlot: ring === 1 ? 0 : (ring === 2 ? (posInRing % 8) + 1 : (posInRing % 14) + 9)
      };
    }

    // 2. TRINIDAD (Forma 2 original - Constelación Tri-Rama Divergente)
    if (forma === 'trinidad') {
      var branch = idx % 3;
      var step = Math.floor(idx / 3);
      var baseAngles = [-Math.PI / 2, (5 * Math.PI) / 6, Math.PI / 6];
      var subCol = (step % 3) - 1;
      var tier = Math.floor(step / 3);
      var spread = subCol * (0.29 - tier * 0.02);
      var dist = 20.5 + tier * 6.8 + (subCol === 0 ? 0 : 2.2);
      var a = baseAngles[branch] + spread;
      return {
        x: Math.max(7, Math.min(93, 50 + Math.cos(a) * dist)),
        y: Math.max(8, Math.min(91, 50 + Math.sin(a) * dist)),
        parentSlot: step === 0 ? 0 : (slot - 3)
      };
    }

    // 3. ESPIRAL (Forma 3 original - Espiral Galáctica de 3 Arcos)
    if (forma === 'espiral') {
      var arc = idx % 3;
      var pos = Math.floor(idx / 3);
      var arcRadius = 24 + arc * 12;
      var startAngle = Math.PI * 0.54;
      var endAngle = Math.PI * 1.48;
      var t = pos / 13;
      var theta = startAngle + t * (endAngle - startAngle);
      return {
        x: 66 + Math.cos(theta) * arcRadius,
        y: 52 + Math.sin(theta) * arcRadius * 0.92,
        parentSlot: pos === 0 ? 0 : (slot - 3)
      };
    }

    // 4. ÁRBOL (Forma 4 original - Tronco y copa ramificada)
    if (forma === 'arbol') {
      var rowA = Math.floor(idx / 8);
      var colA = idx % 8;
      var spreadX = 14 + rowA * 3.2;
      var xTree = 50 + (colA - 3.5) * (spreadX / 2.2);
      var yTree = 81 - rowA * 16.5;
      return {
        x: Math.max(8, Math.min(92, xTree)),
        y: Math.max(10, Math.min(90, yTree)),
        parentSlot: rowA === 0 ? 0 : (slot - 8)
      };
    }

    // 5. MATRIZ (Forma 5 - Red Geométrica Ortogonal 5x8)
    var rowM = Math.floor(idx / 8);
    var colM = idx % 8;
    var xMat = 11 + colM * 11.1;
    var yMat = 80 - rowM * 15.8;
    return {
      x: xMat,
      y: yMat,
      parentSlot: rowM === 0 ? 0 : (slot - 8)
    };
  }

  function initSkillTrees($content) {
    $content.find('.hsr-st-container').each(function () {
      var $tree = $(this);
      if ($tree.data('st-init')) return;
      $tree.data('st-init', true);

      var currentForma = normalizeForma($tree.attr('data-forma'));
      $tree.attr('data-forma', currentForma);

      var $geoBar = $tree.find('.hsr-st-geo-switcher');
      var $filterBar = $tree.find('.hsr-st-color-filter');
      var $stage = $tree.find('.hsr-st-stage');
      var $core = $tree.find('.hsr-st-core');
      var $nodes = $tree.find('.hsr-st-node');
      var $charView = $tree.find('.hsr-st-char-view');
      var $skillView = $tree.find('.hsr-st-skill-view');

      var placedMap = {};
      var activeSlot = null;
      var activeCat = 'all';

      // Los 5 botones con sus nombres oficiales
      var geos = [
        { id: 'astrolabio', label: '✺ ASTROLABIO' },
        { id: 'trinidad',   label: '❖ TRINIDAD' },
        { id: 'espiral',    label: '✦ ESPIRAL' },
        { id: 'arbol',      label: '⸙ ÁRBOL' },
        { id: 'matriz',     label: '⊞ MATRIZ' }
      ];
      $.each(geos, function (_, g) {
        var $btn = $('<button type="button" class="hsr-st-geo-btn" data-geo="' + g.id + '">' + g.label + '</button>');
        if (g.id === currentForma) $btn.addClass('is-active');
        $btn.on('click', function () {
          if (currentForma === g.id) return;
          currentForma = g.id;
          $tree.attr('data-forma', currentForma);
          $geoBar.find('.hsr-st-geo-btn').removeClass('is-active');
          $btn.addClass('is-active');
          renderConstellation();
        });
        $geoBar.append($btn);
      });

      // Filtro rápido por color
      var cats = [
        { id: 'resonancia', color: '#E8C598', title: 'Dorado: Resonancia' },
        { id: 'ofensiva',   color: '#ef4444', title: 'Carmesí: Ofensiva' },
        { id: 'defensa',    color: '#38bdf8', title: 'Cian: Defensa' },
        { id: 'anomalia',   color: '#c084fc', title: 'Violeta: Anomalía' }
      ];
      $.each(cats, function (_, c) {
        var $dot = $('<button type="button" class="hsr-st-cf-dot" data-cat="' + c.id + '" title="' + c.title + '"><span style="background:' + c.color + ';"></span></button>');
        $dot.on('click', function () {
          if (activeCat === c.id) {
            activeCat = 'all';
            $filterBar.find('.hsr-st-cf-dot').removeClass('is-active');
          } else {
            activeCat = c.id;
            $filterBar.find('.hsr-st-cf-dot').removeClass('is-active');
            $dot.addClass('is-active');
          }
          if (activeCat === 'all') {
            $nodes.removeClass('is-dimmed');
          } else {
            $nodes.each(function () {
              $(this).toggleClass('is-dimmed', $(this).attr('data-cat') !== activeCat);
            });
          }
        });
        $filterBar.append($dot);
      });

      // Polvo estelar y anillos concéntricos
      if (!$stage.find('.hsr-st-stardust').length) {
        $stage.prepend(
          '<div class="hsr-st-stardust"></div>' +
          '<div class="hsr-st-orbits">' +
            '<div class="hsr-st-orbit-ring r1"></div>' +
            '<div class="hsr-st-orbit-ring r2"></div>' +
            '<div class="hsr-st-orbit-ring r3"></div>' +
          '</div>'
        );
      }

      // SVG de líneas de constelación
      $stage.find('.hsr-st-lines').remove();
      var svgEl = document.createElementNS(SVG_NS, 'svg');
      svgEl.setAttribute('class', 'hsr-st-lines');
      svgEl.setAttribute('width', '100%');
      svgEl.setAttribute('height', '100%');
      $stage.prepend(svgEl);

      $nodes.each(function () {
        var $n = $(this);
        $n.attr('data-cat', detectCategory($n.attr('style') || ''));
      });

      function getCorePos() {
        if (currentForma === 'espiral') return { x: 66, y: 84 };
        if (currentForma === 'arbol' || currentForma === 'matriz') return { x: 50, y: 90.5 };
        return { x: 50, y: 50 };
      }

      function renderConstellation() {
        var corePos = getCorePos();
        $core.css({ left: corePos.x + '%', top: corePos.y + '%' });
        $stage.find('.hsr-st-orbits').css({ left: corePos.x + '%', top: corePos.y + '%' });

        placedMap = {};
        $nodes.each(function (i) {
          var $n = $(this);
          var slot = parseInt($n.attr('data-slot') || (i + 1), 10);
          var coords = getSlotCoords(currentForma, slot);
          $n.css({ left: coords.x + '%', top: coords.y + '%' });
          placedMap[slot] = coords;
        });

        drawLines(corePos);
      }

      function drawLines(corePos) {
        while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);

        var litSlots = {};
        if (activeSlot && activeSlot > 0 && placedMap[activeSlot]) {
          var curr = activeSlot;
          var guard = 0;
          while (curr && placedMap[curr] && guard < 45) {
            litSlots[curr] = true;
            curr = placedMap[curr].parentSlot;
            guard++;
          }
        }

        var litQueue = [];
        $nodes.each(function (i) {
          var $n = $(this);
          var slot = parseInt($n.attr('data-slot') || (i + 1), 10);
          var c = placedMap[slot];
          if (!c) return;
          var target = (c.parentSlot && placedMap[c.parentSlot]) ? placedMap[c.parentSlot] : corePos;

          if (litSlots[slot]) {
            litQueue.push({ x1: target.x, y1: target.y, x2: c.x, y2: c.y });
          } else {
            var line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', target.x + '%');
            line.setAttribute('y1', target.y + '%');
            line.setAttribute('x2', c.x + '%');
            line.setAttribute('y2', c.y + '%');
            line.setAttribute('class', 'hsr-st-line-base');
            svgEl.appendChild(line);
          }
        });

$.each(litQueue, function (_, seg) {
var glow = document.createElementNS(SVG_NS, 'line');
glow.setAttribute('x1', seg.x1 + '%');
glow.setAttribute('y1', seg.y1 + '%');
glow.setAttribute('x2', seg.x2 + '%');
glow.setAttribute('y2', seg.y2 + '%');
glow.setAttribute('class', 'hsr-st-line-glow');
svgEl.appendChild(glow);
var activeLine = document.createElementNS(SVG_NS, 'line');
activeLine.setAttribute('x1', seg.x1 + '%');
activeLine.setAttribute('y1', seg.y1 + '%');
activeLine.setAttribute('x2', seg.x2 + '%');
activeLine.setAttribute('y2', seg.y2 + '%');
activeLine.setAttribute('class', 'hsr-st-line-active');
svgEl.appendChild(activeLine);
});
}
$core.on('click', function () {
var $box = $core.find('.hsr-st-core-data');
activeSlot = 0;
$nodes.removeClass('is-active');
$core.addClass('is-active');
$tree.addClass('is-core-supreme');
drawLines(getCorePos());
$skillView.find('.hsr-st-sk-big-art').html($box.find('.hsr-st-d-art').html());
$skillView.find('.hsr-st-sk-tipo').text($box.find('.hsr-st-d-tipo').text());
$skillView.find('.hsr-st-sk-name').text($box.find('.hsr-st-d-title').text());
$skillView.find('.hsr-st-sk-desc').html($box.find('.hsr-st-d-desc').html());
$skillView.find('.hsr-st-sk-effects').html($box.find('.hsr-st-d-efectos').html());
$charView.hide();
$skillView.show();
});
$nodes.on('click', function () {
var $n = $(this);
var $box = $n.find('.hsr-st-data-box');
activeSlot = parseInt($n.attr('data-slot') || 1, 10);
$core.removeClass('is-active');
$tree.removeClass('is-core-supreme');
$nodes.removeClass('is-active');
$n.addClass('is-active');
drawLines(getCorePos());
$skillView.find('.hsr-st-sk-big-art').html($box.find('.hsr-st-d-art').html());
$skillView.find('.hsr-st-sk-tipo').text($box.find('.hsr-st-d-tipo').text());
$skillView.find('.hsr-st-sk-name').text($box.find('.hsr-st-d-title').text());
$skillView.find('.hsr-st-sk-desc').html($box.find('.hsr-st-d-desc').html());
$skillView.find('.hsr-st-sk-effects').html($box.find('.hsr-st-d-efectos').html());
$charView.hide();
$skillView.show();
});
$skillView.find('.hsr-st-sk-back').on('click', function () {
activeSlot = null;
$nodes.removeClass('is-active');
$core.removeClass('is-active');
$tree.removeClass('is-core-supreme');
drawLines(getCorePos());
$skillView.hide();
$charView.show();
});
renderConstellation();
});
}
mw.hook('wikipage.content').add(initSkillTrees);
}(jQuery, mediaWiki));