/* =========================================================
   VISOR MAESTRO DE PERSONAJES HSR (ÓRBITA + TARJETA + RETRATOS)
   ========================================================= */
(function ($, mw) {
  'use strict';

  function initHsrVisor($content) {
    $content.find('.hsr-master-visor').each(function () {
      var $visor = $(this);
      if ($visor.data('hsr-visor-init')) return;
      $visor.data('hsr-visor-init', true);

      var $orbit = $visor.find('.hsr-world-orbit');
      var $track = $orbit.find('.hsr-orbit-track');
      var $worldItems = $track.find('.hsr-orbit-item');
      var $cards = $visor.find('.hsr-char-panel');
      var $thumbs = $visor.find('.hsr-thumb-btn');
      var $prevBtn = $visor.find('.hsr-thumb-prev');
      var $nextBtn = $visor.find('.hsr-thumb-next');

      var totalWorlds = $worldItems.length;
      var activeWorldIdx = 0;
      var currentWorldId = '';
      var activeCharIdxInWorld = 0;
      var itemHeight = 148;

      $worldItems.each(function (idx) {
        if ($(this).hasClass('is-active')) {
          activeWorldIdx = idx;
        }
      });

      // Seleccionar un personaje dentro del mundo actual
      function selectCharacter(indexInWorld) {
        var $worldThumbs = $thumbs.filter('[data-world="' + currentWorldId + '"]');
        var count = $worldThumbs.length;
        if (!count) {
          $cards.removeClass('is-visible');
          return;
        }

        if (indexInWorld < 0) indexInWorld = count - 1;
        if (indexInWorld >= count) indexInWorld = 0;
        activeCharIdxInWorld = indexInWorld;

        $thumbs.removeClass('is-selected');
        var $selectedThumb = $worldThumbs.eq(activeCharIdxInWorld).addClass('is-selected');
        var charId = $selectedThumb.attr('data-char');

        // Mostrar la tarjeta {{InterfazPersonaje}} correspondiente
        $cards.removeClass('is-visible');
        $cards.filter('[data-world="' + currentWorldId + '"][data-char="' + charId + '"]').addClass('is-visible');
      }

      // Cambiar de mundo en la órbita vertical
      function updateWorld(newWorldIdx) {
        if (!totalWorlds) return;
        if (newWorldIdx < 0) newWorldIdx = 0;
        if (newWorldIdx >= totalWorlds) newWorldIdx = totalWorlds - 1;
        activeWorldIdx = newWorldIdx;

        $worldItems.removeClass('is-active is-near is-far');
        $worldItems.each(function (idx) {
          var dist = Math.abs(idx - activeWorldIdx);
          if (dist === 0) {
            $(this).addClass('is-active');
          } else if (dist === 1) {
            $(this).addClass('is-near');
          } else {
            $(this).addClass('is-far');
          }
        });

        var offsetY = (1 - activeWorldIdx) * itemHeight;
        $track.css('transform', 'translateY(' + offsetY + 'px)');

        $orbit.find('.hsr-orbit-arrow-up').toggleClass('is-disabled', activeWorldIdx === 0);
        $orbit.find('.hsr-orbit-arrow-down').toggleClass('is-disabled', activeWorldIdx === totalWorlds - 1);

        currentWorldId = String($worldItems.eq(activeWorldIdx).attr('data-world-id') || '');

        // Mostrar solo los retratos inferiores de este mundo
        $thumbs.hide();
        $thumbs.filter('[data-world="' + currentWorldId + '"]').css('display', 'flex');

        // Activar el primer personaje de ese mundo
        selectCharacter(0);
      }

      // Eventos de la órbita de mundos
      $worldItems.on('click', function () {
        var idx = $(this).index();
        if (idx !== activeWorldIdx) updateWorld(idx);
      });

      $orbit.find('.hsr-orbit-arrow-up').on('click', function () {
        if (activeWorldIdx > 0) updateWorld(activeWorldIdx - 1);
      });

      $orbit.find('.hsr-orbit-arrow-down').on('click', function () {
        if (activeWorldIdx < totalWorlds - 1) updateWorld(activeWorldIdx + 1);
      });

      // Eventos de la barra inferior de personajes
      $thumbs.on('click', function () {
        var $worldThumbs = $thumbs.filter('[data-world="' + currentWorldId + '"]');
        var idx = $worldThumbs.index(this);
        if (idx !== -1) selectCharacter(idx);
      });

      $prevBtn.on('click', function () {
        selectCharacter(activeCharIdxInWorld - 1);
      });

      $nextBtn.on('click', function () {
        selectCharacter(activeCharIdxInWorld + 1);
      });

      // Inicializar todo
      updateWorld(activeWorldIdx);
    });
  }

  mw.hook('wikipage.content').add(initHsrVisor);
}(jQuery, mediaWiki));