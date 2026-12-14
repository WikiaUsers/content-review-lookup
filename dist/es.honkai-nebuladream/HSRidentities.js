/* =========================================================
   SISTEMA MODULAR DE IDENTIDADES Y HABILIDADES INFINITAS v1.0
   ========================================================= */
(function ($, mw) {
  'use strict';

  function initIdentitySystem($content) {
    $content.find('.hsr-id-system').each(function () {
      var $sys = $(this);
      if ($sys.data('id-init')) return;
      $sys.data('id-init', true);

      var $toolbar = $sys.find('.hsr-id-toolbar');
      var $mainTabs = $sys.find('.hsr-id-main-tabs');
      var $groups = $sys.find('.hsr-id-group');

      // 1. Inyectar Buscador y Filtros dinámicos
      var paths = {}, elems = {};
      $sys.find('.hsr-id-card').each(function () {
        var p = $.trim($(this).attr('data-id-path') || '');
        var e = $.trim($(this).attr('data-id-elem') || '');
        if (p) paths[p] = true;
        if (e) elems[e] = true;
      });

      var pathOpts = '<option value="all">Todas las Vías</option>';
      $.each(paths, function (k) { pathOpts += '<option value="' + k.toLowerCase() + '">' + k + '</option>'; });

      var elemOpts = '<option value="all">Todos los Elementos</option>';
      $.each(elems, function (k) { elemOpts += '<option value="' + k.toLowerCase() + '">' + k + '</option>'; });

      $toolbar.html(
        '<input type="text" class="hsr-id-search" placeholder="🔍 Buscar identidad..." />' +
        '<select class="hsr-id-filter-path">' + pathOpts + '</select>' +
        '<select class="hsr-id-filter-elem">' + elemOpts + '</select>'
      );

      var $search = $toolbar.find('.hsr-id-search');
      var $fPath = $toolbar.find('.hsr-id-filter-path');
      var $fElem = $toolbar.find('.hsr-id-filter-elem');

      // 2. Construir Tabs Principales Infinitos (Grupos)
      $groups.each(function (gIdx) {
        var $grp = $(this);
        var gName = $grp.attr('data-group-name') || ('Path ' + (gIdx + 1));
        var gColor = $grp.css('--id-accent');

        var $mBtn = $('<div class="hsr-id-main-tab">' + gName + '</div>');
        if (gColor) $mBtn.css('--tab-accent', gColor);

        $mBtn.on('click', function () {
          $mainTabs.find('.hsr-id-main-tab').removeClass('is-active');
          $mBtn.addClass('is-active');
          $groups.removeClass('is-active');
          $grp.addClass('is-active');
          // Activar primer subtab visible si no hay activo
          var $subTabs = $grp.find('.hsr-id-sub-tab:visible');
          if (!$subTabs.filter('.is-active').length && $subTabs.length) {
            $subTabs.first().trigger('click');
          }
        });
        $mainTabs.append($mBtn);

        // 3. Construir Sub-tabs Infinitos (Identidades dentro del Grupo)
        var $subBar = $grp.find('.hsr-id-sub-tabs');
        var $cards = $grp.find('.hsr-id-card');

        $cards.each(function (cIdx) {
          var $card = $(this);
          var cName = $card.attr('data-id-name') || ('Identidad ' + (cIdx + 1));
          var cColor = $card.css('--id-accent');

          // Renderizar estrellas según rareza
          var starsCount = parseInt($card.attr('data-id-rank') || 5, 10);
          var starsStr = '';
          for (var s = 0; s < starsCount; s++) starsStr += '★';
          $card.find('.hsr-id-stars').text(starsStr);

          var $sBtn = $('<div class="hsr-id-sub-tab">' + cName + '</div>');
          if (cColor) $sBtn.css('--tab-accent', cColor);
          $sBtn.data('target-card', $card);
          $card.data('owner-tab', $sBtn);

          $sBtn.on('click', function () {
            $subBar.find('.hsr-id-sub-tab').removeClass('is-active');
            $sBtn.addClass('is-active');
            $cards.removeClass('is-active');
            $card.addClass('is-active');
          });
          $subBar.append($sBtn);

          // 4. Construir Tabs de Habilidades Infinitas dentro de cada Ficha
          var $skBar = $card.find('.hsr-id-skill-tabs');
          var $skPanels = $card.find('.hsr-id-skill-panel');

          $skPanels.each(function (skIdx) {
            var $panel = $(this);
            var skName = $panel.attr('data-skill-name') || ('Habilidad ' + (skIdx + 1));
            var $skBtn = $('<div class="hsr-id-sk-tab">' + skName + '</div>');

            $skBtn.on('click', function () {
              $skBar.find('.hsr-id-sk-tab').removeClass('is-active');
              $skBtn.addClass('is-active');
              $skPanels.removeClass('is-active');
              $panel.addClass('is-active');
            });
            $skBar.append($skBtn);
          });

          $skBar.find('.hsr-id-sk-tab').first().addClass('is-active');
          $skPanels.first().addClass('is-active');
        });

        $subBar.find('.hsr-id-sub-tab').first().addClass('is-active');
        $cards.first().addClass('is-active');
      });

      // Activar primer grupo por defecto
      $mainTabs.find('.hsr-id-main-tab').first().addClass('is-active');
      $groups.first().addClass('is-active');

      // 5. Lógica del Buscador y Filtros en tiempo real
      function filterIdentities() {
        var q = $.trim($search.val() || '').toLowerCase();
        var fp = $fPath.val() || 'all';
        var fe = $fElem.val() || 'all';

        $groups.each(function (idx) {
          var $grp = $(this);
          var $mTab = $mainTabs.find('.hsr-id-main-tab').eq(idx);
          var visibleCount = 0;

          $grp.find('.hsr-id-card').each(function () {
            var $c = $(this);
            var $sTab = $c.data('owner-tab');
            var name = ($c.attr('data-id-name') || '').toLowerCase();
            var path = ($c.attr('data-id-path') || '').toLowerCase();
            var elem = ($c.attr('data-id-elem') || '').toLowerCase();

            var ok = (!q || name.indexOf(q) !== -1) &&
                     (fp === 'all' || path === fp) &&
                     (fe === 'all' || elem === fe);

            if (ok) {
              $sTab.show();
              visibleCount++;
            } else {
              $sTab.hide();
              $c.removeClass('is-active');
            }
          });

          if (visibleCount === 0 && (q || fp !== 'all' || fe !== 'all')) {
            $mTab.addClass('is-empty');
          } else {
            $mTab.removeClass('is-empty');
          }

          if ($grp.hasClass('is-active') && !$grp.find('.hsr-id-card.is-active').length) {
            $grp.find('.hsr-id-sub-tab:visible').first().trigger('click');
          }
        });
      }

      $search.on('input', filterIdentities);
      $fPath.on('change', filterIdentities);
      $fElem.on('change', filterIdentities);
    });
  }

  mw.hook('wikipage.content').add(initIdentitySystem);
}(jQuery, mediaWiki));