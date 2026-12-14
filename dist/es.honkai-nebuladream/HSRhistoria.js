/* =========================================================
   PROGRESO DE LECTURA AUTOMÁTICO POR ARCO (HSR SAGA SYSTEM)
   ========================================================= */
$(function() {
    var STORAGE_KEY = 'nebula_saga_read_v1';

    function getReadPages() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveReadPages(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    // Normaliza la ruta de la página (ej: "/es/wiki/Capitulo_1")
    function normalizePath(href) {
        if (!href) return '';
        try {
            var url = new URL(href, window.location.origin);
            return decodeURIComponent(url.pathname);
        } catch (e) {
            return decodeURIComponent(href.split('#')[0].split('?')[0]);
        }
    }

    // 1. Registrar la página actual como leída automáticamente al visitarla
    var currentPath = normalizePath(window.location.pathname);
    var savedList = getReadPages();
    if (currentPath && savedList.indexOf(currentPath) === -1) {
        savedList.push(currentPath);
        saveReadPages(savedList);
    }

    // 2. Si estamos en una página con Arcos de Historia, calcular y pintar progreso
    var $sagas = $('.hsr-saga-timeline-block');
    if (!$sagas.length) return;

    function refreshAllSagas() {
        var readList = getReadPages();

        $sagas.each(function() {
            var $saga = $(this);
            // Detecta cada tarjeta de capítulo dentro del hub (excluyendo el cable vertical)
            var $cards = $saga.find('.hsr-history-master-hub').children().not('.hsr-saga-vertical-wire');
            var total = 0;
            var completed = 0;

            $cards.each(function() {
                var $card = $(this);
                var $link = $card.find('a[href*="/wiki/"]').last();
                if (!$link.length) return;

                total++;
                var targetPath = normalizePath($link.attr('href'));
                $card.attr('data-target-chapter', targetPath);

                // Inyectar botón táctico de estado en la tarjeta si no existe
                if (!$card.find('.hsr-chapter-sync-btn').length) {
                    $card.css('position', 'relative');
                    $card.append('<button type="button" class="hsr-chapter-sync-btn" title="Alternar estado de lectura"></button>');
                }

                var $btn = $card.find('.hsr-chapter-sync-btn');
                if (readList.indexOf(targetPath) !== -1) {
                    completed++;
                    $card.addClass('is-read');
                    $btn.text('✓ LEÍDO');
                } else {
                    $card.removeClass('is-read');
                    $btn.text('○ PENDIENTE');
                }
            });

            // Actualizar la barra y el porcentaje de este Arco específico
            var pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            $saga.find('.hsr-saga-progress-text').text('SYNC: ' + pct + '% (' + completed + '/' + total + ')');
            $saga.find('.hsr-saga-progress-fill').css('width', pct + '%');
        });
    }

    // Permitir al lector marcar o desmarcar manualmente cualquier tomo con un clic
    $(document).on('click', '.hsr-chapter-sync-btn', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var path = $(this).closest('[data-target-chapter]').attr('data-target-chapter');
        if (!path) return;

        var list = getReadPages();
        var idx = list.indexOf(path);
        if (idx === -1) {
            list.push(path);
        } else {
            list.splice(idx, 1);
        }
        saveReadPages(list);
        refreshAllSagas();
    });

    refreshAllSagas();
});