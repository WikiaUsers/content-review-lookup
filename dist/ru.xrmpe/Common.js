/* Размещённый здесь код JavaScript будет загружаться пользователям при обращении к каждой странице */

/* xrMPE MAP */
mw.loader.load('/ru/wiki/MediaWiki:Map.js?action=raw&ctype=text/javascript');

/* xrMPE — MAP Editor */
// MediaWiki:Common.js
importScript('MediaWiki:MapEditor.js');


if (document.querySelector("body").classList.contains('theme-fandomdesktop-dark')){
    mw.loader.load( '/ru/wiki/Mediawiki:' + mw.config.get( 'wgPageName' ).replace(/:/g,'_') + '.css?action=raw&ctype=text/css', 'text/css' );
}

/* Any JavaScript here will be loaded for all users on every page load. */
/* Quest toggle; author: RheingoldRiver */
$.when( mw.loader.using( 'mediawiki.util' ), $.ready ).then( function () { 
	$dealerList = $('.dealer-toggle');
	
	if (! $dealerList.length) {
		return;
	}
	
	function togglecontent(dealer, display) {
		$('.' + dealer + '-content').each(function() {
			$(this).css('display',display);
		});
	}

	function setDealer(index, element) {
	$dealerList.each(function() {
		$(this).removeClass('current-dealer');
		togglecontent($(this).attr('data-dealer'), 'none');
		});
		$(element).addClass('current-dealer');
		togglecontent($(element).attr('data-dealer'),'');
		$.cookie("lastDealer", index, { expires: 3, path: window.location.pathname });
	}
	
	$dealerList.each(function(index) {
		$(this).click(function() {
			setDealer(index, this);
		});
		if (parseInt($.cookie("lastDealer")) === index  || (index === 0 && ! parseInt($.cookie("lastDealer")))) {
			setDealer(index, this);
		}
		else {
			togglecontent($(this).attr('data-dealer'), 'none');
		}
	});
});

/* Temporary add 'Random page' for anons under 'Explore' menu */
$(document).ready(function() {
	if(mw.config.get("wgUserName")) return;

    $(".explore-menu .wds-list").append('<li><a href="/wiki/Special:Random"><span>Random Page</span></a></li>');
});

/* Interactive maps: Collectible markers button text  */
window.dev = window.dev || {};
window.dev.i18n = window.dev.i18n || {};
window.dev.i18n.overrides = window.dev.i18n.overrides || {};
var mxoverrides = window.dev.i18n.overrides["MapsExtended"] = window.dev.i18n.overrides["MapsExtended"] || {};

mxoverrides["collect-mark-button"] = "Отметить выполненным";
mxoverrides["collect-unmark-button"] = "Выполнено";

/* MapsExtended global config */
window.mapsExtendedConfig = {
    "minimalLayout": true,
    "enableSidebar": true,
    "iconAnchor": "center",
    "enableSearch": true,
    "openPopupsOnHover": false,
    "useCustomPopups": false,
    "enableTooltips": true,
    "enableFullscreen": true,
    "fullscreenMode": "window",
    "mapControls": [
                    [],
                    [
                        "zoom",
                        "fullscreen"
                    ],
                    [
                        "edit"
                    ],
                    []
                ],
    "hiddenControls": ["edit"],
    "collectibleCategories": [
           "loot_drop",
            "container_drop_box",
            "container_metal_case",
            "container_wooden_box",
            "container_safe",
            "container_backpack"
],
    "collectibleCheckboxStyle": "fandom",
    "sortMarkers": "category",
    "categoryGroups": [
        {
            "label": "Спавны",
            "children": [
    "spawn_quest_nps",
    "spawn_trader",
    "spawn_medic",
    "spawn_mechanic",
    "spawn_guide",
    "spawn_othernps",
    "spawn_mutants",
    "spawn_boss",
    "spawn_sleep_place"
]
        },
        {
            "label": "Аномалии",
            "children": [
                "teleport",
                "anomaly1",
                "anomaly2",
                "anomaly3",
                "anomaly4"
            ]
        },
       {
            "label": "Лагеря",
            "children": [
                "camp_1",
                "camp_2"
            ]
        },
        {
            "label": "Лут",
            "children": [
                "loot_drop",
                "loot_self_drop_box",
                {
                    "label": "Контейнеры",
                    "children": [
                        "container_drop_box",
                        "container_metal_case",
                        "container_wooden_box",
                        "container_safe",
                        "container_backpack"

                    ]
                }
            ]
        }
    ]
};


/* Переключение главной карточки релиза в блоке «История развития» при наведении на версии в хронологии */
(function () {
function initChronicles() {
var roots = document.querySelectorAll('.xrmpe-chronicle');

roots.forEach(function (root) {
if (root.dataset.chronicleInitialized === 'true') return;

var panels = root.querySelectorAll('.xrmpe-chronicle__release-panel');
var events = root.querySelectorAll('.xrmpe-chronicle__event');

if (!panels.length || !events.length) return;

function activate(version) {
var targetPanel = null;

panels.forEach(function (panel) {
var active = panel.getAttribute('data-version') === version;
panel.classList.toggle('is-active', active);

if (active) targetPanel = panel;
});

if (!targetPanel) return;

events.forEach(function (event) {
var active = event.getAttribute('data-version') === version;

event.classList.toggle('is-active', active);
event.setAttribute('aria-pressed', active ? 'true' : 'false');
});
}

events.forEach(function (event) {
event.addEventListener('mouseenter', function () {
activate(event.getAttribute('data-version'));
});

event.addEventListener('click', function () {
activate(event.getAttribute('data-version'));
});

event.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') {
e.preventDefault();
activate(event.getAttribute('data-version'));
}
});
});

activate('0.9');
root.dataset.chronicleInitialized = 'true';
});
}

if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initChronicles);
} else {
initChronicles();
}
})();

/* =========================================================
   Автоматическое раскрытие версии по якорю
   ========================================================= */

(function ($, mw) {
    'use strict';

    function openChangelogVersion() {
        var hash = decodeURIComponent(window.location.hash.substring(1));
        var match = hash.match(/^version-([a-z0-9]+)$/i);

        if (!match) {
            return;
        }

        var version = match[1];
        var box = document.getElementById(
            'mw-customcollapsible-update' + version
        );

        if (!box) {
            return;
        }

        mw.loader.using('jquery.makeCollapsible').then(function () {
            var $box = $(box);

            if (!$box.data('mw-made-collapsible')) {
                $box.makeCollapsible();
            }

            var collapsible = $box.data('mw-collapsible');

            if (collapsible && box.classList.contains('mw-collapsed')) {
                collapsible.expand();
            }

            window.setTimeout(function () {
                var anchor = document.getElementById(hash);
                var target = anchor || box.querySelector('.xrmpe-changelog-header') || box;

                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 150);
        });
    }

    $(function () {
        openChangelogVersion();
    });

    window.addEventListener('hashchange', openChangelogVersion);

})(jQuery, mw);

/* XRMPE ITEM ID — COPY TO CLIPBOARD */

(function () {
    function copyItemId(element) {
        var id = element.textContent.trim();

        if (!id) return;

        function showCopied() {
            element.classList.add('is-copied');

            setTimeout(function () {
                element.classList.remove('is-copied');
            }, 1400);
        }

        function fallbackCopy() {
            var textarea = document.createElement('textarea');
            textarea.value = id;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();

            var success = document.execCommand('copy');
            textarea.remove();

            if (success) showCopied();
        }

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(id)
                .then(showCopied)
                .catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
    }

    document.addEventListener('click', function (event) {
        var element = event.target.closest('.xrmpe-item-id--copy');

        if (element) {
            copyItemId(element);
        }
    });

    document.addEventListener('keydown', function (event) {
        var element = event.target.closest('.xrmpe-item-id--copy');

        if (element && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            copyItemId(element);
        }
    });
})();


/* =========================================================
   XRMPE ARCHIVE — SMART LIVE SEARCH
   ========================================================= */

(function () {
    'use strict';

    function initArchiveSearch(archive) {
        if (archive.dataset.searchInitialized === 'true') return;

        const mount = archive.querySelector('.xrmpe-search__mount');
        const status = archive.querySelector('.xrmpe-search__status');

        if (!mount) return;

        // Создание поля поиска
        const input = document.createElement('input');

        input.type = 'text';
        input.className = 'xrmpe-search__input';
        input.placeholder = 'Поиск по названию или ID';
        input.autocomplete = 'off';
        input.spellcheck = false;

        mount.replaceChildren(input);

        // Получение всех карточек
        const cards = Array.from(
            archive.querySelectorAll('.xrmpe-item-card')
        );

        if (!cards.length) return;

        archive.dataset.searchInitialized = 'true';

        // Нормализация текста
        function normalize(value) {
            return String(value || '')
                .toLocaleLowerCase('ru')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .trim();
        }

        // Проверка наличия видимых карточек
        function hasVisibleCards(container) {
            return Array.from(
                container.querySelectorAll('.xrmpe-item-card')
            ).some(function (card) {
                return !card.classList.contains('xrmpe-search-hidden');
            });
        }

        // Скрытие пустых контейнеров
        function updateContainers() {

            // Специальные группы предметов
            archive.querySelectorAll(
                '.xrmpe-winter-items, .xrmpe-defence-items'
            ).forEach(function (container) {
                container.classList.toggle(
                    'xrmpe-search-hidden',
                    !hasVisibleCards(container)
                );
            });

            // Сетки предметов
            archive.querySelectorAll('.xrmpe-item-grid').forEach(
                function (grid) {
                    grid.classList.toggle(
                        'xrmpe-search-hidden',
                        !hasVisibleCards(grid)
                    );
                }
            );

            // Подкатегории
            archive.querySelectorAll('.xrmpe-subcategory').forEach(
                function (subcategory) {
                    subcategory.classList.toggle(
                        'xrmpe-search-hidden',
                        !hasVisibleCards(subcategory)
                    );
                }
            );

            // Основные категории
            archive.querySelectorAll('.xrmpe-category').forEach(
                function (category) {
                    category.classList.toggle(
                        'xrmpe-search-hidden',
                        !hasVisibleCards(category)
                    );
                }
            );
        }

        // Основной поиск
        function updateSearch() {
            const query = normalize(input.value);

            let visible = 0;

            cards.forEach(function (card) {
                const content = normalize(card.textContent);

                const matches = !query || content.includes(query);

                card.classList.toggle(
                    'xrmpe-search-hidden',
                    !matches
                );

                if (matches) visible++;
            });

            // Обновление структуры каталога
            updateContainers();

            // Статус результатов
            if (status) {
                if (!query) {
                    status.textContent =
                        'Всего предметов: ' + cards.length;
                } else if (visible > 0) {
                    status.textContent =
                        'Найдено предметов: ' + visible;
                } else {
                    status.textContent =
                        'Ничего не найдено';
                }
            }
        }

        // Обработка ввода
        input.addEventListener('input', updateSearch);

        input.addEventListener('keydown', function (event) {
            event.stopPropagation();
        });

        // Первоначальное состояние
        updateSearch();
    }

    function init() {
        document.querySelectorAll('.xrmpe-admin').forEach(
            initArchiveSearch
        );
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();


/* XRMPE Quest Chain loader — add to the END of MediaWiki:Common.js.
 * CSS is stored in MediaWiki:InterMap.css as requested; QuestChain JS remains separate.
 * Do not replace Common.js or the existing InterMap.css contents.
 */
(function () {
  'use strict';
  var FLAG = 'XRMPEQuestChainAssetsRequested_v011';
  var ROOT = '.xrmpe-winter-map-v2';
  function rawUrl(title, type) {
    var url;
    if (window.mw && mw.util && mw.util.wikiScript) {
      url = new URL(mw.util.wikiScript('index'), window.location.origin);
    } else {
      url = new URL('/ru/index.php', window.location.origin);
    }
    url.searchParams.set('title', title);
    url.searchParams.set('action', 'raw');
    url.searchParams.set('ctype', type);
    return url.toString();
  }
  function stylesheetAlreadyPresent(title) {
    var needle = String(title || '').toLowerCase();
    for (var i = 0; i < document.styleSheets.length; i++) {
      var href = document.styleSheets[i] && document.styleSheets[i].href;
      if (href && decodeURIComponent(href).toLowerCase().indexOf(needle) !== -1) return true;
    }
    return false;
  }
  function boot() {
    if (window[FLAG] || !document.querySelector(ROOT)) return;
    window[FLAG] = true;
    if (!document.querySelector('link[data-xrmpe-questchain="css"]') && !stylesheetAlreadyPresent('InterMap.css')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = rawUrl('MediaWiki:InterMap.css', 'text/css');
      css.setAttribute('data-xrmpe-questchain', 'css');
      css.onerror = function () { console.error('[XRMPE QuestChain] Не удалось загрузить MediaWiki:InterMap.css'); };
      document.head.appendChild(css);
    }
    if (!document.querySelector('script[data-xrmpe-questchain="js"]')) {
      var js = document.createElement('script');
      js.src = rawUrl('MediaWiki:QuestChain.js', 'text/javascript');
      js.async = true;
      js.setAttribute('data-xrmpe-questchain', 'js');
      js.onerror = function () { window[FLAG] = false; console.error('[XRMPE QuestChain] Не удалось загрузить MediaWiki:QuestChain.js'); };
      document.head.appendChild(js);
    }
  }
  boot();
  if (window.mw && mw.hook) mw.hook('wikipage.content').add(boot);
  if (!window[FLAG] && window.MutationObserver && document.body) {
    var observer = new MutationObserver(function () {
      if (document.querySelector(ROOT)) { boot(); if (window[FLAG]) observer.disconnect(); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();