/* =========================================================
   ÁRBOL MULTIVERSAL + LÍNEA TEMPORAL + CONSOLA v4.1
   ========================================================= */
(function ($, mw) {
  'use strict';

  function initMultiverseSystem($content) {
    $content.find('.hsr-mv-container').each(function () {
      var $mv = $(this);
      if ($mv.data('mv-init')) return;
      $mv.data('mv-init', true);

      // Inyectar buscador y selector de tipo de planeta de forma segura por DOM
      var $radarInputs = $mv.find('.hsr-mv-radar-inputs');
      if ($radarInputs.length && !$radarInputs.children().length) {
        $radarInputs.html(
          '<input type="text" class="hsr-mv-search" placeholder="🔍 Buscar mundo..." />' +
          '<select class="hsr-mv-type-filter">' +
            '<option value="all">Todos los tipos</option>' +
            '<option value="elemental">Mundos Elementales</option>' +
            '<option value="nebuloso">Mundos Nebulosos</option>' +
            '<option value="espejo">Mundos Espejo</option>' +
            '<option value="arrasado">Mundos Arrasados</option>' +
            '<option value="estacion">Estaciones y Arcas</option>' +
            '<option value="abismo">Fosas Abisales</option>' +
            '<option value="muerta">Zonas Muertas</option>' +
          '</select>'
        );
      }

      var $dimTabs = $mv.find('.hsr-mv-dim-tab');
      var $modeBtns = $mv.find('.hsr-mv-mode-btn');
      var $canvases = $mv.find('.hsr-mv-canvas');
      var $viewport = $mv.find('.hsr-mv-viewport');
      var $search = $mv.find('.hsr-mv-search');
      var $typeFilter = $mv.find('.hsr-mv-type-filter');
      var $layerBtns = $mv.find('.hsr-mv-layer-btn');
      var $hud = $mv.find('.hsr-mv-hud');
      var $hudClose = $mv.find('.hsr-mv-hud-close');
      var $consoleDefault = $mv.find('.hsr-mv-console-default');
      var $consoleSelected = $mv.find('.hsr-mv-console-selected');

      var currentMode = 'tree';
      var currentLayer = 'all';

      $canvases.each(function () {
        var $c = $(this);
        if (!$c.find('.hsr-mv-lines').length) {
          $c.prepend('<svg class="hsr-mv-lines"></svg>');
        }
        var $bgImg = $c.find('.hsr-mv-custom-bg img');
        if ($bgImg.length && $bgImg.attr('src')) {
          $c.css('background-image', 'url("' + $bgImg.attr('src') + '")');
        }
      });

      function drawLines($canvas) {
        var $svg = $canvas.find('.hsr-mv-lines');
        var $nodes = $canvas.find('.hsr-mv-node:visible');
        if (!$svg.length) return;

        var w = $canvas.outerWidth();
        var h = $canvas.outerHeight();
        $svg.attr('viewBox', '0 0 ' + w + ' ' + h);

        if ($nodes.length < 2) {
          $svg.empty();
          return;
        }

        var glowPaths = '';
        var linePaths = '';

        if (currentMode === 'timeline') {
          var sorted = $nodes.toArray().sort(function (a, b) {
            return (parseInt($(a).attr('data-order') || 0, 10)) - (parseInt($(b).attr('data-order') || 0, 10));
          });
          for (var i = 1; i < sorted.length; i++) {
            var $p = $(sorted[i - 1]);
            var $c = $(sorted[i]);
            var x1 = $p.position().left + $p.outerWidth() / 2;
            var y1 = $p.position().top + $p.outerHeight() / 2;
            var x2 = $c.position().left + $c.outerWidth() / 2;
            var y2 = $c.position().top + $c.outerHeight() / 2;
            var d = 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2;
            glowPaths += '<path class="hsr-mv-path-glow" d="' + d + '" />';
            linePaths += '<path class="hsr-mv-path-line" d="' + d + '" />';
          }
        } else {
          var nodeMap = {};
          $nodes.each(function () {
            var id = $(this).attr('data-id');
            if (id) nodeMap[id] = $(this);
          });

          $nodes.each(function (idx) {
            var $n = $(this);
            var parentId = $.trim($n.attr('data-parent') || '');
            var $parent = parentId ? nodeMap[parentId] : (idx > 0 ? $nodes.eq(idx - 1) : null);
            if ($parent && $parent.length) {
              var x1 = $parent.position().left + $parent.outerWidth() / 2;
              var y1 = $parent.position().top + $parent.outerHeight() / 2;
              var x2 = $n.position().left + $n.outerWidth() / 2;
              var y2 = $n.position().top + $n.outerHeight() / 2;
              var cx = x1 + (x2 - x1) * 0.5;
              var d = 'M ' + x1 + ' ' + y1 + ' C ' + cx + ' ' + y1 + ', ' + cx + ' ' + y2 + ', ' + x2 + ' ' + y2;
              var layer = $n.attr('data-layer') || 'dorada';
              var cls = (layer === 'morada') ? 'hsr-mv-path-purple' : ((layer === 'raiz') ? 'hsr-mv-path-abyss' : 'hsr-mv-path-line');
              glowPaths += '<path class="hsr-mv-path-glow" d="' + d + '" />';
              linePaths += '<path class="' + cls + '" d="' + d + '" />';
            }
          });
        }

        $svg.html(glowPaths + linePaths);
      }

      function focusNode($canvas, $node, smooth) {
        var targetX, targetY;
        if ($node && $node.length) {
          targetX = ($node.position().left + $node.outerWidth() / 2) - ($viewport.width() / 2);
          targetY = ($node.position().top + $node.outerHeight() / 2) - ($viewport.height() / 2);
        } else {
          var $start = $canvas.find('.hsr-mv-node[data-start="si"]').first();
          if ($start.length) {
            return focusNode($canvas, $start, smooth);
          }
          targetX = ($canvas.outerWidth() - $viewport.width()) / 2;
          targetY = ($canvas.outerHeight() - $viewport.height()) / 2;
        }
        if (smooth) {
          $viewport.stop().animate({ scrollLeft: targetX, scrollTop: targetY }, 450);
        } else {
          $viewport.scrollLeft(targetX).scrollTop(targetY);
        }
      }

      function applyFilters() {
        var $active = $canvases.filter('.is-active');
        var q = $.trim($search.val() || '').toLowerCase();
        var tipo = $typeFilter.val() || 'all';

        $active.find('.hsr-mv-node').each(function () {
          var $n = $(this);
          var layer = $n.attr('data-layer') || 'dorada';
          var nTipo = $n.attr('data-tipo') || '';
          var title = ($n.attr('data-title') || '').toLowerCase();

          var matchLayer = (currentLayer === 'all' || layer === currentLayer);
          var matchTipo = (tipo === 'all' || nTipo === tipo);
          var matchText = (!q || title.indexOf(q) !== -1);

          if (matchLayer && matchTipo && matchText) {
            $n.removeClass('is-dimmed');
          } else {
            $n.addClass('is-dimmed');
          }
        });

        drawLines($active);
      }

      function setViewMode(mode) {
        currentMode = mode;
        $modeBtns.removeClass('is-active');
        $modeBtns.filter('[data-mode="' + mode + '"]').addClass('is-active');

        var $active = $canvases.filter('.is-active');
        if (mode === 'timeline') {
          $mv.addClass('is-timeline-mode');
          var $nodes = $active.find('.hsr-mv-node');
          var sorted = $nodes.toArray().sort(function (a, b) {
            return (parseInt($(a).attr('data-order') || 0, 10)) - (parseInt($(b).attr('data-order') || 0, 10));
          });
          var totalW = Math.max(1400, sorted.length * 290 + 240);
          $active.css({ width: totalW + 'px', height: '650px' });

          $active.find('.hsr-mv-wave-track').remove();
          var $waveTrack = $('<div class="hsr-mv-wave-track"></div>');

          $.each(sorted, function (i, el) {
            var $el = $(el);
            var posX = 180 + i * 290;
            $el.css({ left: posX + 'px', top: '205px' });

            var est = ($el.attr('data-estabilidad') || 'Estable').toLowerCase();
            var waveClass = 'is-low';
            var labelText = 'HZ-12 // FRECUENCIA ESTABLE';

            if (est.indexOf('erosi') !== -1 || est.indexOf('fractur') !== -1) {
              waveClass = 'is-mid';
              labelText = 'HZ-64 // OSCILACIÓN INESTABLE';
            } else if (est.indexOf('borrad') !== -1 || est.indexOf('crític') !== -1 || est.indexOf('critic') !== -1) {
              waveClass = 'is-high';
              labelText = 'HZ-99 // RUPTURA TEMPORAL';
            }

            var barsHtml = '';
            for (var b = 0; b < 18; b++) {
              var delay = (b * 0.11).toFixed(2);
              barsHtml += '<span class="hsr-mv-bar" style="animation-delay:-' + delay + 's;"></span>';
            }

            var $waveCell = $(
              '<div class="hsr-mv-wave-cell ' + waveClass + '" style="left:' + posX + 'px;">' +
                '<div class="hsr-mv-wave-beam"></div>' +
                '<div class="hsr-mv-wave-bars">' + barsHtml + '</div>' +
                '<div class="hsr-mv-wave-label">' + labelText + '</div>' +
              '</div>'
            );
            $waveTrack.append($waveCell);
          });

          $active.append($waveTrack);
          $viewport.scrollTop(0).scrollLeft(0);
        } else {
          $mv.removeClass('is-timeline-mode');
          $active.find('.hsr-mv-wave-track').remove();
          $active.css({
            width: $active.attr('data-orig-w') || '2600px',
            height: $active.attr('data-orig-h') || '1800px'
          });
          $active.find('.hsr-mv-node').each(function () {
            $(this).css({
              left: $(this).attr('data-orig-x'),
              top: $(this).attr('data-orig-y')
            });
          });
          focusNode($active, null, false);
        }

        setTimeout(function () {
          drawLines($active);
        }, 40);
      }

      function selectNode($node) {
        if ($node.hasClass('is-locked')) return;

        $mv.find('.hsr-mv-node').removeClass('is-selected');
        $node.addClass('is-selected');

        var glow = $node.attr('data-glow') || '#C09C7B';
        var estrato = $node.attr('data-estrato') || 'Rama Dorada';
        var title = $node.attr('data-title') || 'Mundo';
        var estigma = $node.attr('data-estigma') || 'Sin Estigma';
        var estabilidad = $node.attr('data-estabilidad') || 'Estable';
        var elemento = $node.attr('data-elemento') || 'Neutral';
        var amenaza = $node.attr('data-amenaza') || 'Ninguna';
        var desc = $node.attr('data-desc') || '';
        var chars = $node.attr('data-personajes') || 'Sin registros';
        var link = $node.attr('data-link') || '';
        var historia = $node.attr('data-historia') || desc;
        var tecnico = $node.attr('data-tecnico') || ('Estabilidad: ' + estabilidad + ' | Amenaza: ' + amenaza);
        var imgHtml = $node.find('.hsr-mv-node-banner-src').html() || $node.find('.hsr-mv-planet-img').html();

        $hud.css('--hud-glow', glow);
        $hud.find('.hsr-mv-hud-estrato').text(estrato);
        $hud.find('.hsr-mv-hud-title').text(title);
        $hud.find('.hsr-mv-hud-stigma').text(estigma);
        $hud.find('.hsr-mv-hud-art').html(imgHtml);
        $hud.find('.hsr-mv-chip-est').text(estabilidad);
        $hud.find('.hsr-mv-chip-ele').text(elemento);
        $hud.find('.hsr-mv-chip-ame').text(amenaza);
        $hud.find('.hsr-mv-hud-desc').text(desc);
        $hud.find('.hsr-mv-hud-chars').text(chars);

                var $action = $hud.find('.hsr-mv-hud-action').empty();
        var mapHtml = $node.find('.hsr-mv-node-map-src').html();
        if (mapHtml) {
          $('<div class="hsr-mv-hud-map-btn">🗺 Ver Mapa del Planeta</div>').on('click', function () {
            var $pmap = $mv.find('.hsr-mv-planet-map-modal');
            $pmap.find('.hsr-mv-pmap-title').text('🗺 MAPA // ' + title.toUpperCase());
            $pmap.find('.hsr-mv-pmap-canvas').removeClass('is-zoomed').html(mapHtml);
            $pmap.find('.hsr-mv-pmap-zoom-btn').text('🔍 Zoom 2x');
            $pmap.addClass('is-open');
          }).appendTo($action);
        }
        if (link) {
          $('<a class="hsr-mv-hud-btn">Ir al Mundo ▸</a>').attr('href', mw.util.getUrl(link)).appendTo($action);
        }
        $hud.addClass('is-open');

        $consoleDefault.hide();
        $consoleSelected.find('.hsr-mv-con-world-name').text(title + ' — Historia y Sociedad');
        $consoleSelected.find('.hsr-mv-con-history').text(historia);
        $consoleSelected.find('.hsr-mv-con-tech').text(tecnico);
        $consoleSelected.show();
      }

      function clearSelection() {
$hud.removeClass('is-open');
$mv.find('.hsr-mv-node').removeClass('is-selected');
$consoleSelected.hide();
$consoleDefault.show();
}
function switchDimension(dimId) {
$dimTabs.removeClass('is-active');
$dimTabs.filter('[data-univ="' + dimId + '"]').addClass('is-active');
$canvases.removeClass('is-active');
$canvases.filter('[data-univ="' + dimId + '"]').addClass('is-active');
clearSelection();
setViewMode(currentMode);
applyFilters();
}
$canvases.each(function () {
var $c = $(this);
$c.attr('data-orig-w', $c.css('width'));
$c.attr('data-orig-h', $c.css('height'));
$c.find('.hsr-mv-node').each(function () {
$(this).attr('data-orig-x', $(this).css('left'));
$(this).attr('data-orig-y', $(this).css('top'));
});
});
$dimTabs.on('click', function () {
switchDimension($(this).attr('data-univ'));
});
$modeBtns.on('click', function () {
setViewMode($(this).attr('data-mode'));
});
$layerBtns.on('click', function () {
$layerBtns.removeClass('is-active');
$(this).addClass('is-active');
currentLayer = $(this).attr('data-layer');
applyFilters();
});
$typeFilter.on('change', applyFilters);
$search.on('input', function () {
applyFilters();
var q = $.trim($(this).val() || '').toLowerCase();
if (q.length >= 2) {
var $match = $canvases.filter('.is-active').find('.hsr-mv-node').filter(function () {
return ($(this).attr('data-title') || '').toLowerCase().indexOf(q) !== -1;
}).first();
if ($match.length) {
focusNode($canvases.filter('.is-active'), $match, true);
}
}
});
$mv.find('.hsr-mv-center-btn').on('click', function () {
focusNode($canvases.filter('.is-active'), null, true);
});
$mv.on('click', '.hsr-mv-node', function (e) {
if ($viewport.data('was-dragging')) return;
e.stopPropagation();
selectNode($(this));
});
$hudClose.on('click', clearSelection);
var isDown = false, startX = 0, startY = 0, sLeft = 0, sTop = 0;
$viewport.on('mousedown', function (e) {
if ($(e.target).closest('.hsr-mv-hud, .hsr-mv-left-radar, .hsr-mv-center-btn').length) return;
isDown = true;
$viewport.data('was-dragging', false).addClass('is-grabbing');
startX = e.pageX - $viewport.offset().left;
startY = e.pageY - $viewport.offset().top;
sLeft = $viewport.scrollLeft();
sTop = $viewport.scrollTop();
});
$(document).on('mouseup', function () {
if (!isDown) return;
isDown = false;
$viewport.removeClass('is-grabbing');
setTimeout(function () { $viewport.data('was-dragging', false); }, 50);
});
$viewport.on('mousemove', function (e) {
if (!isDown) return;
e.preventDefault();
var x = e.pageX - $viewport.offset().left;
var y = e.pageY - $viewport.offset().top;
var wx = (x - startX) * 1.25;
var wy = (y - startY) * 1.25;
if (Math.abs(wx) > 6 || Math.abs(wy) > 6) $viewport.data('was-dragging', true);
$viewport.scrollLeft(sLeft - wx);
$viewport.scrollTop(sTop - wy);
});

      // Botón flecha para contraer/expandir el Radar Izquierdo
      var $radar = $mv.find('.hsr-mv-left-radar');
      if ($radar.length && !$radar.find('.hsr-mv-radar-toggle').length) {
        var $toggleBtn = $('<div class="hsr-mv-radar-toggle" title="Ocultar / Mostrar Radar">◀</div>');
        $radar.append($toggleBtn);
        $toggleBtn.on('click', function (e) {
          e.stopPropagation();
          $radar.toggleClass('is-collapsed');
          $(this).text($radar.hasClass('is-collapsed') ? '▶' : '◀');
        });
      }

      // Botón flecha para contraer/expandir el Radar Izquierdo
      var $radar = $mv.find('.hsr-mv-left-radar');
      if ($radar.length && !$radar.find('.hsr-mv-radar-toggle').length) {
        var $toggleBtn = $('<div class="hsr-mv-radar-toggle" title="Ocultar / Mostrar Radar">◀</div>');
        $radar.append($toggleBtn);
        $toggleBtn.on('click', function (e) {
          e.stopPropagation();
          $radar.toggleClass('is-collapsed');
          $(this).text($radar.hasClass('is-collapsed') ? '▶' : '◀');
        });
      }

      // Botón Expandir Pantalla Completa (a prueba de contenedores Fandom) + Tecla ESC
      var $expandBtn = $mv.find('.hsr-mv-expand-btn');
      var $placeholder = $('<div class="hsr-mv-fs-placeholder" style="display:none;"></div>');
      $mv.before($placeholder);

      $expandBtn.on('click', function (e) {
        e.stopPropagation();
        var isFull = !$mv.hasClass('is-fullscreen');
        if (isFull) {
          $mv.addClass('is-fullscreen').appendTo('body');
          $(this).text('✕ Salir Pantalla Completa');
          $('body').css('overflow', 'hidden');
        } else {
          $mv.removeClass('is-fullscreen');
          $placeholder.after($mv);
          $(this).text('⛶ Expandir');
          $('body').css('overflow', '');
        }
        setTimeout(function () {
          drawLines($canvases.filter('.is-active'));
        }, 60);
      });

      $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && $mv.hasClass('is-fullscreen')) {
          $expandBtn.trigger('click');
        }
      });

      // Visor de Términos Resumidos (Columna Derecha)
      var $termModal = $mv.find('.hsr-mv-term-modal');
      $mv.on('click', '.hsr-mv-term-card', function () {
        var $card = $(this);
        if ($card.hasClass('is-denied')) return;
        $termModal.find('.hsr-mv-term-modal-title').text($card.attr('data-title') || 'ARCHIVO');
        $termModal.find('.hsr-mv-term-modal-code').text($card.attr('data-code') || 'ARC-000');
        $termModal.find('.hsr-mv-term-modal-img').html($card.find('.hsr-mv-term-thumb').html());
        $termModal.find('.hsr-mv-term-modal-text').text($card.attr('data-desc') || '');
        $termModal.addClass('is-open');
      });

      $termModal.find('.hsr-mv-term-modal-close').on('click', function () {
        $termModal.removeClass('is-open');
      });

      // Visor de Mapa Planetario (Cerrar + Zoom + Arrastre 360°)
      var $pmapModal = $mv.find('.hsr-mv-planet-map-modal');
      var $pmapViewport = $pmapModal.find('.hsr-mv-pmap-viewport');
      var $pmapCanvas = $pmapModal.find('.hsr-mv-pmap-canvas');

      $pmapModal.find('.hsr-mv-pmap-close').on('click', function () {
        $pmapModal.removeClass('is-open');
      });

      $pmapModal.find('.hsr-mv-pmap-zoom-btn').on('click', function () {
        $pmapCanvas.toggleClass('is-zoomed');
        $(this).text($pmapCanvas.hasClass('is-zoomed') ? '🔍 Ajustar' : '🔍 Zoom 2x');
      });

      var pDown = false, px = 0, py = 0, psl = 0, pst = 0;
      $pmapViewport.on('mousedown', function (e) {
        if (!$pmapCanvas.hasClass('is-zoomed')) return;
        pDown = true;
        px = e.pageX - $pmapViewport.offset().left;
        py = e.pageY - $pmapViewport.offset().top;
        psl = $pmapViewport.scrollLeft();
        pst = $pmapViewport.scrollTop();
      });
      $(document).on('mouseup', function () { pDown = false; });
      $pmapViewport.on('mousemove', function (e) {
        if (!pDown) return;
        e.preventDefault();
        $pmapViewport.scrollLeft(psl - ((e.pageX - $pmapViewport.offset().left) - px));
        $pmapViewport.scrollTop(pst - ((e.pageY - $pmapViewport.offset().top) - py));
      });

      var initialDim = $dimTabs.filter('.is-active').attr('data-univ') || $dimTabs.first().attr('data-univ');
      if (initialDim) switchDimension(initialDim);
    });
  }

  mw.hook('wikipage.content').add(initMultiverseSystem);
}(jQuery, mediaWiki));