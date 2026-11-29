(function ($, mw) {
    'use strict';

    function initCustomFilters($content) {
        $content.find('.custom-filters').each(function () {
            var $container = $(this);
            if ($container.data('cf-initialized')) {
                return;
            }
            $container.data('cf-initialized', true);

            var $items = $container.find('.cf-item');
            var $searchMount = $container.find('.cf-search-box');
            var placeholder = $searchMount.attr('data-cf-placeholder') || 'Filtrar personaje...';

            var $input = $('<input type="text" class="cf-search-input">').attr('placeholder', placeholder);
            $searchMount.empty().append($input);

            function applyFilters() {
                var searchText = $input.val().toLowerCase().trim();
                var activeGroups = {};

                $container.find('.cf-filter-group').each(function () {
                    var filterKey = $(this).attr('data-cf-filter');
                    var $allBtns = $(this).find('.cf-filter-button');
                    var $activeBtns = $(this).find('.cf-filter-button.active');

                    if ($activeBtns.length === 0 || $activeBtns.length === $allBtns.length) {
                        activeGroups[filterKey] = null;
                    } else {
                        var selectedValues = [];
                        $activeBtns.each(function () {
                            selectedValues.push($(this).attr('data-cf-value').toLowerCase());
                        });
                        activeGroups[filterKey] = selectedValues;
                    }
                });

                $items.each(function () {
                    var $item = $(this);
                    var itemName = ($item.attr('data-cf-name') || '').toLowerCase();
                    var matchesSearch = !searchText || itemName.indexOf(searchText) !== -1;
                    var matchesGroups = true;

                    for (var key in activeGroups) {
                        if (Object.prototype.hasOwnProperty.call(activeGroups, key)) {
                            var allowed = activeGroups[key];
                            if (allowed !== null) {
                                var itemVal = ($item.attr('data-cf-' + key) || '').toLowerCase();
                                if (allowed.indexOf(itemVal) === -1) {
                                    matchesGroups = false;
                                    break;
                                }
                            }
                        }
                    }

                    // Cancelar temporizadores previos si el usuario escribe muy rápido
                    var hideTimer = $item.data('cf-timer');
                    if (hideTimer) {
                        clearTimeout(hideTimer);
                        $item.removeData('cf-timer');
                    }

                    if (matchesSearch && matchesGroups) {
                        if ($item.hasClass('cf-hidden') || $item.hasClass('cf-hiding')) {
                            $item.removeClass('cf-hidden cf-hiding').addClass('cf-showing');
                        }
                    } else {
                        if (!$item.hasClass('cf-hidden') && !$item.hasClass('cf-hiding')) {
                            $item.removeClass('cf-showing').addClass('cf-hiding');
                            var timer = setTimeout(function () {
                                $item.removeClass('cf-hiding').addClass('cf-hidden');
                            }, 220);
                            $item.data('cf-timer', timer);
                        }
                    }
                });
            }

            $container.find('.cf-filter-button').on('click', function () {
                $(this).toggleClass('active');
                applyFilters();
            });

            $container.find('.cf-select-all').on('click', function () {
                $(this).closest('.cf-filter-group').find('.cf-filter-button').addClass('active');
                applyFilters();
            });

            $container.find('.cf-select-none').on('click', function () {
                $(this).closest('.cf-filter-group').find('.cf-filter-button').removeClass('active');
                applyFilters();
            });

            $input.on('input', applyFilters);
        });
    }

    mw.hook('wikipage.content').add(initCustomFilters);

}(jQuery, mediaWiki));