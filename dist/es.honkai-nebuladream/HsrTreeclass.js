/* =========================================================
   SISTEMA MODULAR DE DOBLE TABBER + 7 RESONANCIAS OFICIALES
   ========================================================= */
$(function() {
    var SKILL_LABELS = [
        'Habilidad 1',
        'Habilidad 2',
        'Habilidad 3',
        'Habilidad 4',
        'Awakening',
        'AWK Var. 2',
        'Defensa'
    ];

    // 1. Generar botones internos de habilidades
    $('.nid-unit').each(function() {
        var $unit = $(this);
        var $nav = $unit.find('.nid-skill-nav');
        var $views = $unit.find('.nid-sview');

        if ($nav.length && $views.length) {
            $nav.empty();
            $views.each(function(idx) {
                var label = SKILL_LABELS[idx] || ('Skill ' + (idx + 1));
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'nid-sbtn' + (idx === 0 ? ' is-active' : '');
                btn.textContent = label;

                $(btn).on('click', function() {
                    $nav.find('.nid-sbtn').removeClass('is-active');
                    $(this).addClass('is-active');
                    $views.removeClass('is-active').eq(idx).addClass('is-active');
                });

                $nav.append(btn);
            });
        }
    });

    // 2. Inicializar Buscador, 7 Resonancias, Doble Tabber y Sincronización de Color
    $('.nid-hub').each(function() {
        var $hub = $(this);
        var $units = $hub.find('.nid-unit');
        if (!$units.length) return;

        var $searchWrap = $hub.find('.nid-search-wrap');
        var $lvl1Bar = $hub.find('.nid-level1-bar');
        var $lvl2Bar = $hub.find('.nid-level2-bar');
        var $noResults = $hub.find('.nid-no-results');

        $searchWrap.empty().append(
            '<select class="nid-filter-select" title="Filtrar por Resonancia">' +
                '<option value="">Resonancia: Todas</option>' +
                '<option value="furia|wrath|ígnea">◆ Furia (Ígnea)</option>' +
                '<option value="anhelo|lust|ámbar">◆ Anhelo (Ámbar)</option>' +
                '<option value="estasis|sloth|glacial">◆ Estasis (Glacial)</option>' +
                '<option value="voracidad|gluttony|abisal">◆ Voracidad (Abisal)</option>' +
                '<option value="soberanía|pride|imperial">◆ Soberanía (Imperial)</option>' +
                '<option value="reflejo|envy|espejo">◆ Reflejo (Espejo)</option>' +
                '<option value="duelo|gloom|crepuscular">◆ Duelo (Crepuscular)</option>' +
            '</select>' +
            '<input type="text" class="nid-search-input" placeholder="Buscar identidad, resonancia o habilidad..." />' +
            '<button type="button" class="nid-search-clear" title="Limpiar">✕</button>'
        );

        var $filterSelect = $searchWrap.find('.nid-filter-select');
        var $searchInput = $searchWrap.find('.nid-search-input');
        var $clearBtn = $searchWrap.find('.nid-search-clear');
        var currentPath = '';

        function getPathsData(filteredUnits) {
            var map = {};
            var order = [];
            filteredUnits.each(function() {
                var p = $(this).attr('data-path') || 'Path Principal';
                if (!map[p]) {
                    map[p] = [];
                    order.push(p);
                }
                map[p].push($(this));
            });
            return { order: order, map: map };
        }

        function renderSubTabs(pathName, unitsList) {
            $lvl2Bar.empty();
            unitsList.forEach(function($unit, idx) {
                var subLabel = $unit.attr('data-sub') || ('Identidad ' + (idx + 1));
                var subBtn = document.createElement('button');
                subBtn.type = 'button';
                subBtn.className = 'nid-tab2';
                subBtn.innerHTML = '<span class="nid-dot"></span>' + mw.html.escape(subLabel);

                $(subBtn).on('click', function() {
                    $lvl2Bar.find('.nid-tab2').removeClass('is-active');
                    $(this).addClass('is-active');

                    $units.removeClass('is-visible');
                    $unit.addClass('is-visible');

                    var rawColor = ($unit.css('--nid-accent') || '').trim() || '#C09C7B';
                    $hub.css('--nid-active-color', rawColor);
                });

                $lvl2Bar.append(subBtn);
            });

            $lvl2Bar.find('.nid-tab2').first().trigger('click');
        }

        function applyFilters() {
            var q = ($searchInput.val() || '').toLowerCase().trim();
            var sinFilter = ($filterSelect.val() || '').toLowerCase().trim();

            var matchedUnits = $units.filter(function() {
                var fullText = (
                    $(this).attr('data-path') + ' ' +
                    $(this).attr('data-sub') + ' ' +
                    $(this).text()
                ).toLowerCase();

                var matchText = !q || fullText.indexOf(q) !== -1;
                var matchSin = true;

                if (sinFilter) {
                    var aliases = sinFilter.split('|');
                    matchSin = aliases.some(function(alias) {
                        return fullText.indexOf(alias) !== -1;
                    });
                }

                return matchText && matchSin;
            });

            $lvl1Bar.empty();
            $lvl2Bar.empty();
            $units.removeClass('is-visible');

            if (!matchedUnits.length) {
                $noResults.show();
                return;
            }
            $noResults.hide();

            var data = getPathsData(matchedUnits);

            data.order.forEach(function(pathName) {
                var count = data.map[pathName].length;
                var countStr = count < 10 ? '0' + count : count;
                var btn1 = document.createElement('button');
                btn1.type = 'button';
                btn1.className = 'nid-tab1';
                btn1.innerHTML = mw.html.escape(pathName) + ' <span class="nid-count">[' + countStr + ']</span>';

                $(btn1).on('click', function() {
                    currentPath = pathName;
                    $lvl1Bar.find('.nid-tab1').removeClass('is-active');
                    $(this).addClass('is-active');
                    renderSubTabs(pathName, data.map[pathName]);
                });

                $lvl1Bar.append(btn1);
            });

            var targetIdx = data.order.indexOf(currentPath);
            if (targetIdx === -1) targetIdx = 0;
            $lvl1Bar.find('.nid-tab1').eq(targetIdx).trigger('click');
        }

        $searchInput.on('input', applyFilters);
        $filterSelect.on('change', applyFilters);
        $clearBtn.on('click', function() {
            $searchInput.val('');
            $filterSelect.val('');
            applyFilters();
        });

        applyFilters();
    });
});