/* Размещённый здесь код JavaScript будет загружаться пользователям при обращении к каждой странице */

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


/* XRMPE Field Operations — independent map interface */
(function () {
'use strict';
if (window.XRMPEFieldOperationsV1) return;
window.XRMPEFieldOperationsV1 = true;
var ROOT = '.xrmpe-winter-map-v2';
function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
function fileCandidates(name) {
  var clean = String(name || '').replace(/^(Файл|File):/i, '').trim().replace(/ /g, '_');
  if (!clean) return [];
  var local = '';
  try {
    if (window.mw && mw.util && mw.util.getUrl) local = mw.util.getUrl('Special:FilePath/' + clean);
  } catch(e) {}
  var server = '';
  try { server = window.mw && mw.config && mw.config.get('wgServer') || ''; } catch(e) {}
  var encoded = encodeURIComponent(clean).replace(/%2F/gi, '/');
  return [local, server ? server + '/wiki/Special:FilePath/' + encoded : '', '/wiki/Special:FilePath/' + encoded, '/ru/wiki/Special:FilePath/' + encoded].filter(function(v,i,a){return v && a.indexOf(v)===i;});
}
function readConfig(node) {
  var raw = node.textContent || node.innerText || '';
  function parse(s) {
    s = String(s || '').replace(/^\s*<nowiki>\s*/i,'').replace(/\s*<\/nowiki>\s*$/i,'').trim();
    return JSON.parse(s);
  }
  try { return parse(raw); } catch(e) {}
  try {
    var area = document.createElement('textarea');
    area.innerHTML = node.innerHTML || '';
    return parse(area.value);
  } catch(e) {}
  throw new Error('JSON конфигурации карты не удалось прочитать');
}
function setFile(img, name, fallback) {
  var urls=fileCandidates(name), i=0;
  img.onerror=function(){i++;if(i<urls.length)img.src=urls[i];else{img.hidden=true;if(fallback)fallback();}};
  if(urls.length)img.src=urls[0];else{img.hidden=true;if(fallback)fallback();}
}
function parseDescription(raw) {
  var box=el('div','xfo-description'), text=String(raw||'');
  if (!text.trim()) return box;
  if (window.mw && mw.Api && /\{\{/.test(text)) {
    var fallback=text.replace(/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,'$1 ×$2').replace(/\{\{[^}]+\}\}/g,'');
    box.textContent=fallback;
    new mw.Api().get({action:'parse',text:text,contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'}).then(function(r){
      if(!r||!r.parse||!r.parse.text)return;
      var d=new DOMParser().parseFromString(r.parse.text,'text/html');
      d.querySelectorAll('script,iframe,object,embed,form').forEach(function(x){x.remove();});
      d.body.querySelectorAll('*').forEach(function(x){Array.prototype.slice.call(x.attributes).forEach(function(a){if(/^on/i.test(a.name)||((a.name==='href'||a.name==='src')&&/^javascript:/i.test(a.value)))x.removeAttribute(a.name);});});
      box.innerHTML=d.body.innerHTML;
    }).catch(function(){});
  } else {
    var re=/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,last=0,m;
    while((m=re.exec(text))){if(m.index>last)box.appendChild(document.createTextNode(text.slice(last,m.index)));var chip=el('span','xfo-item-chip',m[1].trim());if(m[2])chip.appendChild(el('small','', ' ×'+m[2].trim()));box.appendChild(chip);last=re.lastIndex;}
    if(last<text.length)box.appendChild(document.createTextNode(text.slice(last)));
  }
  return box;
}
function init(root) {
  if(root.dataset.xfoReady)return;
  var dataNode=root.querySelector('.xw-map-data');if(!dataNode)return;
  var data;try{data=readConfig(dataNode);}catch(e){root.innerHTML='<div class="xfo-load-error">XRMPE MAP: не удалось прочитать JSON конфигурацию карты.<br><small>Проверьте содержимое блока .xw-map-data.</small></div>';return;}
  if(!data||!Array.isArray(data.categories)||!Array.isArray(data.markers))return;
  root.dataset.xfoReady='1';
  /* Move the map root out of Fandom's article/header stacking contexts.
     A high z-index alone cannot escape a transformed/isolated parent. */
  var originalParent=root.parentNode, originalNext=root.nextSibling, placeholder=document.createComment('XRMPE map position');
  if(originalParent) originalParent.insertBefore(placeholder,root);
  var launcher=el('button','xfo-map-launcher','ОТКРЫТЬ КАРТУ');launcher.type='button';
  if(originalParent) originalParent.insertBefore(launcher,placeholder.nextSibling);
  if (root.parentNode !== document.body) document.body.appendChild(root);
  root.classList.add('xfo-map-root-portal');
  var cats=data.categories, markers=data.markers, mapId=(data.mapImage||'map').replace(/[^\w-]/g,'_');
  var storeKey='xrmpe-mapgenie-progress-'+mapId, favKey='xrmpe-mapgenie-favorites-'+mapId;
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){return {};}}
  var found=read(storeKey), favorites=read(favKey), active={}, collapsedGroups={}, query='', scale=1, tx=0, ty=0, drag=null, selected=null, hasInitialFit=false, focusedMarker=null, isExpanded=true;
  var viewKey='xrmpe-mapgenie-view-'+mapId;
  try{var savedView=JSON.parse(localStorage.getItem(viewKey)||'null');if(savedView){scale=Number(savedView.scale)||1;tx=Number(savedView.tx)||0;ty=Number(savedView.ty)||0;}}catch(e){}
  function saveView(){try{localStorage.setItem(viewKey,JSON.stringify({scale:scale,tx:tx,ty:ty}));}catch(e){}}
  cats.forEach(function(c){active[c.id]=true;});
  try{var savedActive=JSON.parse(localStorage.getItem('xrmpe-mapgenie-filters-'+mapId)||'null');if(savedActive)cats.forEach(function(c){if(typeof savedActive[c.id]==='boolean')active[c.id]=savedActive[c.id];});}catch(e){}
  function saveFilters(){try{localStorage.setItem('xrmpe-mapgenie-filters-'+mapId,JSON.stringify(active));}catch(e){}}
  var app=el('div','xfo-replica');
  var map=el('div','xfo-map');
  var top=el('div','xfo-topbar');
  var mobileLogo=el('div','xfo-mobile-brand','XRMPE');top.appendChild(mobileLogo);
  var sidebar=el('aside','xfo-sidebar');
  var close=el('button','xfo-sidebar-close','‹');close.type='button';close.setAttribute('aria-label','Свернуть панель');
  var panel=el('div','xfo-panel');
  var logoLink=el('div','xfo-logo');logoLink.appendChild(el('div','xfo-logo-mark','XRMPE'));logoLink.appendChild(el('div','xfo-logo-sub','FIELD OPERATIONS'));
  panel.appendChild(logoLink);
  panel.appendChild(el('h1','xfo-subtitle',(data.title||data.location||'XRMPE INTERACTIVE MAP')));
  var social=el('div','xfo-social');social.appendChild(el('span','','MAP'));social.appendChild(el('span','xfo-social-muted','ZONE MAP'));panel.appendChild(social);
  var visibility=el('div','xfo-visibility');var showAll=el('button','','ВСЕ МЕТКИ'),hideAll=el('button','','СКРЫТЬ');showAll.type=hideAll.type='button';visibility.appendChild(showAll);visibility.appendChild(hideAll);panel.appendChild(visibility);
  var searchWrap=el('div','xfo-search-wrap');var search=el('input','xfo-search');search.type='search';search.placeholder='Поиск по объектам…';search.setAttribute('aria-label','Поиск объектов');var searchBtn=el('button','xfo-search-btn','НАЙТИ');searchBtn.type='button';searchWrap.appendChild(search);searchWrap.appendChild(searchBtn);panel.appendChild(searchWrap);
  var research=el('section','xfo-research');
  var researchHead=el('div','xfo-research-head');researchHead.appendChild(el('span','xfo-research-label','ИССЛЕДОВАНИЕ'));var researchPct=el('strong','xfo-research-percent','0%');researchHead.appendChild(researchPct);research.appendChild(researchHead);
  var researchTrack=el('div','xfo-research-track');var researchFill=el('span','xfo-research-fill');researchTrack.appendChild(researchFill);research.appendChild(researchTrack);
  var researchStats=el('div','xfo-research-stats');var researchDone=el('span','','0 найдено');var researchTotal=el('span','',String(markers.length)+' объектов');researchStats.appendChild(researchDone);researchStats.appendChild(researchTotal);research.appendChild(researchStats);panel.appendChild(research);
  var categories=el('div','xfo-categories');panel.appendChild(categories);
  sidebar.appendChild(close);sidebar.appendChild(panel);
  var viewport=el('div','xfo-viewport');var world=el('div','xfo-world');var image=el('img','xfo-map-image');image.alt='Карта локации';image.draggable=false;setFile(image,data.mapImage,function(){viewport.classList.add('xfo-image-error');});world.appendChild(image);
  var pinLayer=el('div','xfo-pin-layer');world.appendChild(pinLayer);viewport.appendChild(world);
  var controls=el('div','xfo-map-controls');[['+','Zoom in'],['−','Zoom out'],['⌖','Reset view'],['↙','Свернуть карту']].forEach(function(a,i){var b=el('button','xfo-control',a[0]);b.type='button';b.title=a[1];b.dataset.action=String(i);controls.appendChild(b);});viewport.appendChild(controls);
  var mapHint=el('div','xfo-map-hint','Перемещение — перетаскивание · Масштаб — колесо');viewport.appendChild(mapHint);
  map.appendChild(viewport);
  var checklist=el('aside','xfo-checklist');checklist.appendChild(el('div','xfo-checklist-head','СПИСОК ОБЪЕКТОВ'));var checklistCount=el('div','xfo-checklist-count','0 / '+markers.length);checklist.appendChild(checklistCount);var checklistList=el('div','xfo-checklist-list');checklist.appendChild(checklistList);
  var toggleList=el('button','xfo-list-toggle','ОБЪЕКТЫ');toggleList.type='button';top.appendChild(toggleList);
  var popup=el('div','xfo-popup');popup.hidden=true;var popupCard=el('div','xfo-popup-card');var popupClose=el('button','xfo-popup-close','×');popupClose.type='button';popupCard.appendChild(popupClose);var popupContent=el('div','xfo-popup-content');popupCard.appendChild(popupContent);popup.appendChild(popupCard);
  var workspace=el('div','xfo-workspace');workspace.appendChild(sidebar);workspace.appendChild(map);workspace.appendChild(checklist);
  app.appendChild(top);app.appendChild(workspace);app.appendChild(popup);root.appendChild(app);
  function title(m){return (m.popup&&m.popup.title)||m.title||'Без названия';}
  function category(m){return cats.find(function(c){return c.id===m.categoryId;});}
  function matches(m){return (active[m.categoryId]!==false)&&(!focusedMarker||String(m.id)===String(focusedMarker))&&(!query||((title(m)+' '+((m.popup&&m.popup.description)||'')).toLowerCase().indexOf(query)>=0));}
  function applyTransform(){world.style.transform='translate(calc(-50% + '+tx+'px),calc(-50% + '+ty+'px)) scale('+scale+')';saveView();}
  function updateProgress(){var total=markers.length,done=markers.filter(function(m){return !!found[m.id];}).length,pct=total?Math.round(done/total*100):0;checklistCount.textContent=done+' / '+total;researchPct.textContent=pct+'%';researchFill.style.width=pct+'%';researchDone.textContent=done+' найдено';researchTotal.textContent=total+' объектов';}
  function openMarker(m){
    selected=m;popupContent.innerHTML='';
    var c=category(m);
    if(m.popup&&m.popup.image){var im=el('img','xfo-popup-image');im.alt='';setFile(im,m.popup.image);popupContent.appendChild(im);}
    popupContent.appendChild(el('h2','xfo-popup-title',title(m)));
    popupContent.appendChild(el('div','xfo-popup-category',c?c.name:'LOCATION'));
    popupContent.appendChild(parseDescription(m.popup&&m.popup.description));
    var actions=el('div','xfo-popup-actions');
    var done=el('button','xfo-action-button'+(found[m.id]?' is-active':''),found[m.id]?'✓ НАЙДЕНО':'ОТМЕТИТЬ');done.type='button';done.addEventListener('click',function(){found[m.id]=!found[m.id];try{localStorage.setItem(storeKey,JSON.stringify(found));}catch(e){}openMarker(m);render();});actions.appendChild(done);
    var fav=el('button','xfo-action-button'+(favorites[m.id]?' is-active':''),favorites[m.id]?'★ В ИЗБРАННОМ':'☆ ИЗБРАННОЕ');fav.type='button';fav.addEventListener('click',function(){favorites[m.id]=!favorites[m.id];try{localStorage.setItem(favKey,JSON.stringify(favorites));}catch(e){}openMarker(m);});actions.appendChild(fav);var copy=el('button','xfo-action-button','КОПИРОВАТЬ ССЫЛКУ');copy.type='button';copy.addEventListener('click',function(){var u=new URL(window.location.href);u.searchParams.set('marker',m.id);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u.toString());else{var t=el('textarea');t.value=u.toString();document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}copy.textContent='ССЫЛКА СКОПИРОВАНА';});actions.appendChild(copy);popupContent.appendChild(actions);
    if(m.popup&&m.popup.link&&m.popup.link.url){var a=el('a','xfo-popup-link',m.popup.link.label||'ОТКРЫТЬ СТАТЬЮ');a.href=/^https?:/i.test(m.popup.link.url)?m.popup.link.url:(window.mw&&mw.util?mw.util.getUrl(m.popup.link.url):'/ru/wiki/'+encodeURIComponent(m.popup.link.url.replace(/ /g,'_')));popupContent.appendChild(a);}
    popup.hidden=false;
  }
  function classifyCategory(c){
    var n=String(c.name||'').toLowerCase();
    if(/ключев|основн.*лагер|главн.*лагер/.test(n))return {group:'ЛАГЕРЯ',order:0,label:'Основные'};
    if(/второстеп.*лагер|мал.*стоян/.test(n))return {group:'ЛАГЕРЯ',order:1,label:'Второстепенные'};
    if(/торгов|техник|медик|проводник|квестов.*нпс|персонаж/.test(n))return {group:'ПЕРСОНАЖИ'};
    if(/личн.*ящ|спальн|место для сна|спальное место/.test(n))return {group:'ЛИЧНЫЕ ОБЪЕКТЫ'};
    if(/телепорт|пространствен.*пузыр|пузырь/.test(n))return {group:'ПЕРЕМЕЩЕНИЕ'};
    if(/квест/.test(n))return {group:'КВЕСТЫ',order:/второстеп|дополн/.test(n)?1:0,label:/второстеп|дополн/.test(n)?'Второстепенные':'Основные'};
    if(/тайник|ящик|кейс|контейнер|схрон/.test(n))return {group:'ТАЙНИКИ И КОНТЕЙНЕРЫ'};
    if(c.group)return {group:String(c.group).toUpperCase()};
    return {group:'ДРУГОЕ'};
  }
  function renderCategories(){
    categories.innerHTML='';
    var groups={}, order=['ЛАГЕРЯ','ПЕРСОНАЖИ','ЛИЧНЫЕ ОБЪЕКТЫ','ПЕРЕМЕЩЕНИЕ','КВЕСТЫ','ТАЙНИКИ И КОНТЕЙНЕРЫ','ДРУГОЕ'];
    var groupDescriptions={'ЛАГЕРЯ':'Базы, поселения и стоянки','ПЕРСОНАЖИ':'Торговцы, техники и жители Зоны','ЛИЧНЫЕ ОБЪЕКТЫ':'Спальные места и личные ящики','ПЕРЕМЕЩЕНИЕ':'Телепорты и пространственные пузыри','КВЕСТЫ':'Сюжетные и дополнительные задания','ТАЙНИКИ И КОНТЕЙНЕРЫ':'Тайники, ящики и контейнеры'};
    cats.forEach(function(c){var meta=classifyCategory(c);var hasMatches=markers.some(function(m){return m.categoryId===c.id&&(!query||((title(m)+' '+((m.popup&&m.popup.description)||'')).toLowerCase().indexOf(query)>=0));});if(!query||hasMatches||String(c.name||'').toLowerCase().indexOf(query)>=0)(groups[meta.group]||(groups[meta.group]=[])).push({category:c,order:meta.order||0});});
    Object.keys(groups).forEach(function(g){if(order.indexOf(g)<0)order.push(g);});
    order.forEach(function(groupName){var items=groups[groupName];if(!items||!items.length)return;
      items.sort(function(a,b){return a.order-b.order;});
      var section=el('section','xfo-category-group'+(collapsedGroups[groupName]?' is-collapsed':''));
      var head=el('button','xfo-category-group-head');head.type='button';head.setAttribute('aria-expanded',collapsedGroups[groupName]?'false':'true');
      head.appendChild(el('span','xfo-category-group-name',groupName));
      var total=items.reduce(function(sum,item){return sum+markers.filter(function(m){return m.categoryId===item.category.id;}).length;},0);
      head.appendChild(el('span','xfo-category-group-count',String(total)));
      head.appendChild(el('span','xfo-category-group-chevron',collapsedGroups[groupName]?'＋':'−'));
      head.addEventListener('click',function(){collapsedGroups[groupName]=!collapsedGroups[groupName];renderCategories();});section.appendChild(head);
      if(groupDescriptions[groupName])section.appendChild(el('div','xfo-category-group-description',groupDescriptions[groupName]));
      var grid=el('div','xfo-category-grid');
      items.forEach(function(item){var c=item.category,count=markers.filter(function(m){return m.categoryId===c.id;}).length;
        var row=el('button','xfo-category'+(active[c.id]!==false?' is-on':' is-off'));row.type='button';row.dataset.cat=c.id;
        var icon=el('img','xfo-category-icon');icon.alt='';setFile(icon,c.icon,function(){icon.hidden=true;});row.appendChild(icon);
        row.appendChild(el('span','xfo-category-title',item.label||c.name));row.appendChild(el('span','xfo-category-count',String(count)));
        row.addEventListener('click',function(){active[c.id]=active[c.id]===false;saveFilters();renderCategories();render();});grid.appendChild(row);
      });section.appendChild(grid);categories.appendChild(section);
    });
  }
  function renderPins(){
    pinLayer.innerHTML='';
    markers.filter(matches).forEach(function(m){
      var c=category(m),pin=el('button','xfo-pin'+(found[m.id]?' is-found':''));pin.type='button';pin.setAttribute('aria-label',title(m));pin.appendChild(el('span','xfo-pin-tooltip',title(m)));
      pin.style.left=(m.position[0]/data.mapBounds[1][0]*100)+'%';pin.style.top=((1-m.position[1]/data.mapBounds[1][1])*100)+'%';
      if(c&&c.icon){var im=el('img','');im.alt='';setFile(im,c.icon,function(){pin.classList.add('xfo-pin-fallback');pin.textContent=(c.name||'?').slice(0,1);});pin.appendChild(im);}else{pin.classList.add('xfo-pin-fallback');pin.textContent='?';}
      pin.addEventListener('click',function(e){e.stopPropagation();openMarker(m);});pinLayer.appendChild(pin);
    });
  }
  function renderChecklist(){
    checklistList.innerHTML='';
    markers.filter(matches).forEach(function(m){
      var row=el('button','xfo-check-item'+(found[m.id]?' is-found':''));row.type='button';
      var check=el('span','xfo-check-box',found[m.id]?'✓':'');var info=el('span','xfo-check-info');info.appendChild(el('strong','',title(m)));var c=category(m);info.appendChild(el('small','',c?c.name:''));row.appendChild(check);row.appendChild(info);
      row.addEventListener('click',function(){openMarker(m);center(m);});checklistList.appendChild(row);
    });
  }
  function center(m){var w=world.getBoundingClientRect();var px=(m.position[0]/data.mapBounds[1][0]-.5)*w.width;var py=(.5-m.position[1]/data.mapBounds[1][1])*w.height;scale=Math.max(scale,1.6);tx=-px*scale;ty=-py*scale;applyTransform();}
  function render(){renderPins();renderChecklist();updateProgress();}
  function expandMap(){if(isExpanded)return;isExpanded=true;if(root.parentNode!==document.body)document.body.appendChild(root);root.classList.add('xfo-map-root-portal');launcher.hidden=true;window.setTimeout(fit,60);}
  function collapseMap(){if(!isExpanded)return;isExpanded=false;popup.hidden=true;root.classList.remove('xfo-map-root-portal');if(placeholder.parentNode)placeholder.parentNode.insertBefore(root,placeholder.nextSibling);launcher.hidden=false;}
  launcher.addEventListener('click',expandMap);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isExpanded){collapseMap();}});
  var params=new URLSearchParams(window.location.search);if(params.has('marker')){focusedMarker=params.get('marker');var target=markers.find(function(m){return String(m.id)===String(focusedMarker);});if(target){var resetFocus=el('button','xfo-focus-reset','ПОКАЗАТЬ ВСЕ МЕТКИ');resetFocus.type='button';resetFocus.addEventListener('click',function(){focusedMarker=null;var u=new URL(window.location.href);u.searchParams.delete('marker');history.replaceState({},'',u.toString());resetFocus.remove();render();});panel.insertBefore(resetFocus,searchWrap);window.setTimeout(function(){center(target);openMarker(target);render();},250);}else{focusedMarker=null;}}
  showAll.addEventListener('click',function(){cats.forEach(function(c){active[c.id]=true;});saveFilters();renderCategories();render();});
  hideAll.addEventListener('click',function(){cats.forEach(function(c){active[c.id]=false;});saveFilters();renderCategories();render();});
  search.addEventListener('input',function(){query=search.value.trim().toLowerCase();renderCategories();render();});
  searchBtn.addEventListener('click',function(){search.focus();query=search.value.trim().toLowerCase();renderCategories();render();});
  controls.addEventListener('click',function(e){var b=e.target.closest('button[data-action]');if(!b)return;var a=Number(b.dataset.action);if(a===0)scale=Math.min(5,scale*1.25);else if(a===1)scale=Math.max(1,scale/1.25);else if(a===2){scale=1;tx=ty=0;applyTransform();}else if(a===3){collapseMap();return;}applyTransform();});
  close.addEventListener('click',function(){app.classList.toggle('xfo-sidebar-collapsed');window.setTimeout(fit,240);});
  toggleList.addEventListener('click',function(){app.classList.toggle('xfo-checklist-open');});
  popupClose.addEventListener('click',function(){popup.hidden=true;});popup.addEventListener('click',function(e){if(e.target===popup)popup.hidden=true;});
  viewport.addEventListener('pointerdown',function(e){if(e.target.closest('.xfo-pin,.xfo-map-controls'))return;drag={x:e.clientX,y:e.clientY,tx:tx,ty:ty};viewport.classList.add('is-dragging');if(viewport.setPointerCapture)viewport.setPointerCapture(e.pointerId);});
  viewport.addEventListener('pointermove',function(e){if(!drag)return;tx=drag.tx+e.clientX-drag.x;ty=drag.ty+e.clientY-drag.y;applyTransform();});
  function endDrag(){drag=null;viewport.classList.remove('is-dragging');}viewport.addEventListener('pointerup',endDrag);viewport.addEventListener('pointercancel',endDrag);
  viewport.addEventListener('wheel',function(e){e.preventDefault();scale=Math.max(1,Math.min(5,scale*(e.deltaY<0?1.12:1/1.12)));applyTransform();},{passive:false});
  function fit(){
    var rect=viewport.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    var ratio=(image.naturalWidth&&image.naturalHeight)?image.naturalWidth/image.naturalHeight:(Number(data.mapBounds[1][0])/Number(data.mapBounds[1][1]));
    if(!ratio||!isFinite(ratio))ratio=1;
    /* Contain the complete source map in the viewport; blurred background fills the remaining area. */
    var w=Math.min(rect.width,rect.height*ratio);
    var h=w/ratio;
    world.style.width=w+'px';world.style.height=h+'px';
    if(!hasInitialFit){scale=1;tx=0;ty=0;hasInitialFit=true;}
    if(image.src)viewport.style.setProperty('--xfo-map-background','url("'+image.src.replace(/\"/g,'%22')+'")');
    applyTransform();
  }
  image.addEventListener('load',fit);image.addEventListener('error',function(){viewport.classList.add('xfo-image-error');fit();});
  window.addEventListener('resize',fit);if(window.ResizeObserver){var mapResizeObserver=new ResizeObserver(fit);mapResizeObserver.observe(viewport);}fit();
  renderCategories();render();applyTransform();
}
function boot(){document.querySelectorAll(ROOT).forEach(function(root){try{init(root);}catch(err){if(window.console)console.error('XRMPE Field Operations:',err);root.innerHTML='<div class="xfo-load-error">Не удалось запустить интерактивную карту.<br><small>'+String(err&&err.message||err)+'</small></div>';}});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
if(window.mw&&mw.hook)mw.hook('wikipage.content').add(boot);
})();