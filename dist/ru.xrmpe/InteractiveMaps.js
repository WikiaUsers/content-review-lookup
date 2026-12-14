/*
 * XRMPE — INTERACTIVE MAPS HUB
 */

(function () {
"use strict";
var ROOT_ID = "xrmpe-maphub";
var IMMERSIVE = "xrmpe-maphub-immersive";
/* The hub markup is owned by this script. Keep this structure in sync with the
   existing selectors and collapse styles; do not move collapse logic here. */
var HUB_MARKUP = "<div id=\"xrmpe-maphub\" class=\"xrmpe-maphub\">\n<div class=\"xrmpe-maphub__backdrop\" aria-hidden=\"true\"></div>\n<div class=\"xrmpe-maphub__header\">\n<div class=\"xrmpe-maphub__brand\">XRMPE</div>\n<div class=\"xrmpe-maphub__brand-divider\"></div>\n<div class=\"xrmpe-maphub__headcopy\">\n<div class=\"xrmpe-maphub__eyebrow\">X-RAY MULTIPLAYER EXTENSION</div>\n<h1>КАТАЛОГ ИНТЕРАКТИВНЫХ КАРТ</h1>\n<p>ТЕРРИТОРИИ И ЛОКАЦИИ ЗОНЫ</p>\n</div>\n<div class=\"xrmpe-maphub__fullscreen\" data-maphub-action=\"fullscreen\" role=\"button\" tabindex=\"0\" aria-label=\"Развернуть каталог на весь экран\">⛶</div>\n</div>\n<div class=\"xrmpe-maphub__rail\" aria-label=\"Интерактивные карты\">\n<div class=\"xrmpe-maphub__rail-arrow\" data-maphub-action=\"scroll-left\" role=\"button\" tabindex=\"0\" aria-label=\"Прокрутить влево\">‹</div>\n<div class=\"xrmpe-maphub__cards\" data-maphub-cards>\n<button class=\"xrmpe-maphub__card xrmpe-maphub--active\" type=\"button\" data-index=\"0\"><span class=\"xrmpe-maphub__card-content\"><span class=\"xrmpe-maphub__card-mode\">CO-OP</span><span class=\"xrmpe-maphub__card-title\">ЗИМНИЕ ИСТОРИИ</span><span class=\"xrmpe-maphub__card-state\">СКОРО</span></span></button>\n<button class=\"xrmpe-maphub__card\" type=\"button\" data-index=\"1\"><span class=\"xrmpe-maphub__card-content\"><span class=\"xrmpe-maphub__card-mode\">DEFENCE</span><span class=\"xrmpe-maphub__card-title\">ЗАСТАВА</span><span class=\"xrmpe-maphub__card-state\">СКОРО</span></span></button>\n<button class=\"xrmpe-maphub__card\" type=\"button\" data-index=\"2\"><span class=\"xrmpe-maphub__card-content\"><span class=\"xrmpe-maphub__card-mode\">DEFENCE</span><span class=\"xrmpe-maphub__card-title\">ЛЕСОПИЛКА</span><span class=\"xrmpe-maphub__card-state\">СКОРО</span></span></button>\n<button class=\"xrmpe-maphub__card\" type=\"button\" data-index=\"3\"><span class=\"xrmpe-maphub__card-content\"><span class=\"xrmpe-maphub__card-mode\">DEFENCE</span><span class=\"xrmpe-maphub__card-title\">ПОЛИГОН</span><span class=\"xrmpe-maphub__card-state\">СКОРО</span></span></button>\n<button class=\"xrmpe-maphub__card\" type=\"button\" data-index=\"4\"><span class=\"xrmpe-maphub__card-content\"><span class=\"xrmpe-maphub__card-mode\">DEFENCE</span><span class=\"xrmpe-maphub__card-title\">ПРОСТРАНСТВЕННАЯ АНОМАЛИЯ</span><span class=\"xrmpe-maphub__card-state\">СКОРО</span></span></button>\n<button class=\"xrmpe-maphub__card\" type=\"button\" data-index=\"5\"><span class=\"xrmpe-maphub__card-content\"><span class=\"xrmpe-maphub__card-mode\">DEFENCE</span><span class=\"xrmpe-maphub__card-title\">ПУТЕПРОВОД</span><span class=\"xrmpe-maphub__card-state\">СКОРО</span></span></button>\n</div>\n<div class=\"xrmpe-maphub__rail-arrow\" data-maphub-action=\"scroll-right\" role=\"button\" tabindex=\"0\" aria-label=\"Прокрутить вправо\">›</div>\n</div>\n<div class=\"xrmpe-maphub__scene\" aria-live=\"polite\">\n<div class=\"xrmpe-maphub__scene-image\" data-maphub-art aria-hidden=\"true\"></div>\n<div class=\"xrmpe-maphub__scene-shade\" aria-hidden=\"true\"></div>\n<div class=\"xrmpe-maphub__info\">\n<div class=\"xrmpe-maphub__statusline\"><span class=\"xrmpe-maphub__status-dot\"></span><span data-maphub-status>КАРТА В РАЗРАБОТКЕ</span><span class=\"xrmpe-maphub__separator\">/</span><span data-maphub-mode>CO-OP</span></div>\n<h2 data-maphub-title>ЗИМНИЕ ИСТОРИИ</h2>\n<div class=\"xrmpe-maphub__rule\"><span></span></div>\n<div class=\"xrmpe-maphub__description-label\">ОПИСАНИЕ:</div>\n<p class=\"xrmpe-maphub__description\" data-maphub-description>Интерактивная карта аддона «Зимние истории». Территории и объекты аддона собраны на одной карте.</p>\n<div class=\"xrmpe-maphub__features\" data-maphub-features><span class=\"xrmpe-maphub__feature\">ТЕРРИТОРИИ</span><span class=\"xrmpe-maphub__feature\">ПЕРСОНАЖИ</span><span class=\"xrmpe-maphub__feature\">ЗАДАНИЯ</span><span class=\"xrmpe-maphub__feature\">ТАЙНИКИ</span></div>\n</div>\n<div class=\"xrmpe-maphub__actions\">\n<div class=\"xrmpe-maphub__button xrmpe-maphub__button--primary xrmpe-maphub--disabled\" data-maphub-action=\"open\" role=\"button\" tabindex=\"0\" aria-disabled=\"true\"><span>ОТКРЫТЬ</span><b>↗</b></div>\n<div class=\"xrmpe-maphub__button xrmpe-maphub__button--secondary\" data-maphub-action=\"back\" role=\"button\" tabindex=\"0\"><span>НАЗАД В МЕНЮ</span></div>\n<div class=\"xrmpe-maphub__collapse\" data-maphub-action=\"exit-fullscreen\" role=\"button\" tabindex=\"0\">СВЕРНУТЬ КАТАЛОГ</div>\n</div>\n</div>\n</div>";
function isHubPage(){
  var pageName=window.mw&&mw.config&&typeof mw.config.get==="function"?mw.config.get("wgPageName"):"";
  if(pageName) return String(pageName).replace(/_/g," ")==="Интерактивные карты";
  var path=window.location.pathname||"";
  try{path=decodeURIComponent(path);}catch(error){}
  return /\/wiki\/Интерактивные[_ ]карты\/?$/i.test(path);
}
function mountHub(){
  var existing=document.getElementById(ROOT_ID);
  if(existing) return existing;
  var template=document.createElement("template");
  template.innerHTML=HUB_MARKUP;
  var root=template.content.firstElementChild;
  if(!root || root.id!==ROOT_ID) return null;
  var mountPoint=document.querySelector("#mw-content-text .mw-parser-output") || document.querySelector("#mw-content-text") || document.querySelector("main");
  if(!mountPoint) return null;
  mountPoint.appendChild(root);
  return root;
}
var MAPS = [
{id:"winter-stories",title:"Зимние истории",mode:"CO-OP",status:"КАРТА В РАЗРАБОТКЕ",description:"Праздничное кооперативное приключение на заснеженном Кордоне. Густой снегопад, холодный ветер и знакомые места, преображённые зимней погодой, создают особую атмосферу новогодней Зоны. Игрокам предстоит помогать сталкерам, выполнять задания и исследовать окрестности. На карте собраны места, где можно отыскать тайники, припасы и другие интересные находки.",features:["КООПЕРАТИВ","ПЕРСОНАЖИ","ЗАДАНИЯ","ТАЙНИКИ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Зимние_истории",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/a/a2/E7GlzImRHUKzc133SAgJ2Eh0CL9sR6.jpg/revision/latest?cb=20250629170127&path-prefix=ru",info:{addon:"Зимние истории",players:2,quests:16}},
{id:"rookie-village",title:"Деревня Новичков",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Небольшое поселение на юго-западе Кордона, состоящее из жилых домов, хозяйственных построек и лагеря сталкеров. Это одно из первых мест, где новички могут найти укрытие и подготовиться к путешествию по Зоне. В домах и окрестностях спрятаны оружие, медикаменты и боеприпасы — отмеченные тайники и ящики помогут не пропустить полезные находки.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Деревня_Новичков",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/1/16/%D0%94%D0%B5%D1%80%D0%B5%D0%B2%D0%BD%D1%8F%D0%9D%D0%BE%D0%B2%D0%B8%D1%87%D0%BA%D0%BE%D0%B2%D0%9E.png/revision/latest?cb=20230109060926&path-prefix=ru",info:{addon:"",players:null,waves:10,bosses:"",opponent:"Мутанты",faction:{name:"Вольные сталкеры",color:"#bd966c"}}},
{id:"outpost",title:"Застава",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Ночной блокпост на севере Свалки, включающий укреплённую позицию, проходящую рядом дорогу и два небольших лагеря за полем с аномалиями. Территория находится под контролем группировки «Долг» и постоянно подвергается угрозам со стороны мутантов. В самом блокпосте и окрестных лагерях можно разыскать спрятанное снаряжение, оружие и медикаменты.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Застава",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/b/bc/Zastava0.png/revision/latest?cb=20230109114553&path-prefix=ru",info:{addon:"",players:null,waves:9,bosses:"",opponent:"Мутанты",faction:{name:"Долг",color:"#944343"}}},
{id:"barrier",title:"Барьер",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Укреплённая позиция группировки «Свобода», расположенная в опасной части Зоны неподалёку от Выжигателя. Постоянная угроза со стороны мутантов заставляет защитников держать оборону и следить за окружающей территорией. За пределами укреплений тоже есть что поискать: отметки тайников и ящиков с припасами помогут подготовиться к вылазкам.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Барьер",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/2/24/Intro_df_baryer_7.png/revision/latest?cb=20251107190320&path-prefix=ru",info:{addon:"",players:null,waves:10,bosses:"",opponent:"Мутанты",faction:{name:"Свобода",color:"#679460"}}},
{id:"polygon",title:"Полигон",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Бывший тактический полигон группировки «Свобода», который после нападения мутантов превратился в опасную территорию. Помимо мутантов, угрозу представляют враждебные сталкеры, способные атаковать из укрытий. Среди заброшенных построек и укрытий можно найти спрятанное снаряжение и ресурсы — известные места находок отмечены на карте.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Полигон",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/4/43/Intro_df_polygon.png/revision/latest?cb=20251205171338&path-prefix=ru",info:{addon:"",players:null,waves:8,bosses:"",opponent:"Мутанты, Сталкеры",faction:{name:"Свобода",color:"#679460"}}},
{id:"sawmill",title:"Лесопилка",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Заброшенная лесопильная территория среди лесных массивов Зоны. Старые производственные постройки и окружающая местность создают множество укрытий и опасных участков, где легко потерять ориентир. Промышленные здания и лесные окраины могут скрывать полезные припасы, а отметки схронов помогут обследовать территорию основательнее.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Лесопилка",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/2/21/Intro_df_les.png/revision/latest?cb=20251204144346&path-prefix=ru",info:{addon:"",players:null,waves:8,bosses:"",opponent:"Мутанты",faction:{name:"Вольные сталкеры",color:"#bd966c"}}},
{id:"spatial-anomaly",title:"Пространственная аномалия",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Загадочная территория Зоны, искажённая неизвестными пространственными явлениями. Необычная обстановка и опасные аномальные образования делают исследование этой местности серьёзным испытанием даже для опытных сталкеров. Расположение опасных участков и возможных находок поможет продумать маршрут и не упустить ценные предметы.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Пространственная_аномалия",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/3/36/%D0%9F%D1%80%D0%BE%D1%81%D1%82%D1%80%D0%90%D0%BD%D0%BE%D0%BC%D0%B0%D0%BB%D0%B8%D1%8F%D0%9E.png/revision/latest?cb=20230711095227&path-prefix=ru",info:{addon:"",players:null,waves:10,bosses:"",opponent:"Мутанты",faction:{name:"Вольные сталкеры",color:"#bd966c"}}},
{id:"overpass",title:"Путепровод",mode:"DEFENCE",status:"КАРТА ДОСТУПНА",description:"Главный зал транспортного шлюза «Припять-1», соединяющего завод «Юпитер» с Припятью. Просторные подземные помещения, железнодорожные пути и многочисленные боковые проходы образуют сложный и мрачный комплекс. В его помещениях и укромных проходах скрываются тайники и припасы — отметки помогут не пропустить их во время исследования.",features:["ОБОРОНА","ТАЙНИКИ","ЯЩИКИ СНАБЖЕНИЯ"],href:"https://xrmpe.fandom.com/ru/wiki/Интерактивная_карта:_Путепровод",cardImage:"https://static.wikia.nocookie.net/xrmpe/images/b/b8/Intro_df_catacomb.png/revision/latest?cb=20251205173710&path-prefix=ru",info:{addon:"",players:null,waves:8,bosses:"",opponent:"Мутанты, Зомбированные",faction:{name:"Вольные сталкеры",color:"#bd966c"}}}
 ];
var ABOUT_PAGES={
"winter-stories":"https://xrmpe.fandom.com/ru/wiki/%D0%97%D0%B8%D0%BC%D0%BD%D0%B8%D0%B5_%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%B8",
"rookie-village":"https://xrmpe.fandom.com/ru/wiki/%D0%94%D0%B5%D1%80%D0%B5%D0%B2%D0%BD%D1%8F_%D0%9D%D0%BE%D0%B2%D0%B8%D1%87%D0%BA%D0%BE%D0%B2_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)",
"barrier":"https://xrmpe.fandom.com/ru/wiki/%D0%91%D0%B0%D1%80%D1%8C%D0%B5%D1%80_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)",
"outpost":"https://xrmpe.fandom.com/ru/wiki/%D0%97%D0%B0%D1%81%D1%82%D0%B0%D0%B2%D0%B0_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)",
"sawmill":"https://xrmpe.fandom.com/ru/wiki/%D0%9B%D0%B5%D1%81%D0%BE%D0%BF%D0%B8%D0%BB%D0%BA%D0%B0_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)",
"polygon":"https://xrmpe.fandom.com/ru/wiki/%D0%9F%D0%BE%D0%BB%D0%B8%D0%B3%D0%BE%D0%BD_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)",
"spatial-anomaly":"https://xrmpe.fandom.com/ru/wiki/%D0%9F%D1%80%D0%BE%D1%81%D1%82%D1%80%D0%B0%D0%BD%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%B0%D1%8F_%D0%B0%D0%BD%D0%BE%D0%BC%D0%B0%D0%BB%D0%B8%D1%8F_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)",
"overpass":"https://xrmpe.fandom.com/ru/wiki/%D0%9F%D1%83%D1%82%D0%B5%D0%BF%D1%80%D0%BE%D0%B2%D0%BE%D0%B4_(%D0%9E%D0%B1%D0%BE%D1%80%D0%BE%D0%BD%D0%B0)"
};
function init(root){
if(!root || root.dataset.maphubReady==="1") return;
/* Fandom desktop mode may report a tablet/desktop virtual viewport on a phone.
   Use physical screen size plus touch support so the phone layout still activates. */
var physicalScreenWidth=(window.screen&&Math.min(window.screen.width||0,window.screen.height||0))||0;
var touchPoints=(navigator.maxTouchPoints||0);
var coarsePointer=!!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);
var mobileUA=/Android|iPhone|iPod|Mobile/i.test(navigator.userAgent||"");
/* Force the XRMPE desktop-style two-column catalogue on phones, even when
   Fandom serves its desktop shell with a wide virtual viewport. This does not
   switch Fandom's site skin; it activates the catalogue's own phone layout. */
var touchPhone=physicalScreenWidth>0 && physicalScreenWidth<=900 &&
  (touchPoints>0 || coarsePointer || mobileUA);
root.classList.toggle("xrmpe-maphub--touch-layout",touchPhone);
if(touchPhone) root.setAttribute("data-maphub-phone-layout","desktop");
else root.removeAttribute("data-maphub-phone-layout");
root.dataset.maphubReady="1";
var cardsBox=root.querySelector("[data-maphub-cards]");
var leftArrow=root.querySelector('[data-maphub-action="scroll-left"]');
var rightArrow=root.querySelector('[data-maphub-action="scroll-right"]');
var title=root.querySelector("[data-maphub-title]");
var description=root.querySelector("[data-maphub-description]");
var mode=root.querySelector("[data-maphub-mode]");
var status=root.querySelector("[data-maphub-status]");
var features=root.querySelector("[data-maphub-features]");
var scene=root.querySelector("[data-maphub-art]");
var open=root.querySelector('[data-maphub-action="open"]');
var aboutButton=null;
var detailsIndex=0;
if(open){
  aboutButton=document.createElement("button");
  aboutButton.type="button";
  aboutButton.className="xrmpe-maphub__button xrmpe-maphub__button--secondary";
  aboutButton.setAttribute("data-maphub-action","about");
  aboutButton.setAttribute("aria-label","О карте");
  aboutButton.textContent="О КАРТЕ";
  open.parentNode.insertBefore(aboutButton,open.nextSibling);
}
var fullscreen=root.querySelector(".xrmpe-maphub__fullscreen");
var header=root.querySelector(".xrmpe-maphub__header");
if(fullscreen && header){
  fullscreen.setAttribute("data-maphub-tooltip","Поверх всех окон");
  fullscreen.setAttribute("aria-label","Поверх всех окон");
  fullscreen.removeAttribute("title");
  var actions=document.createElement("div");
  actions.className="xrmpe-maphub__header-actions";
  fullscreen.parentNode.insertBefore(actions,fullscreen);
  actions.appendChild(fullscreen);
  var collapse=document.createElement("button");
  collapse.type="button";
  collapse.className="xrmpe-maphub__collapse";
  collapse.setAttribute("data-maphub-action","exit-fullscreen");
  collapse.setAttribute("data-maphub-tooltip","Свернуть каталог");
  collapse.setAttribute("aria-label","Свернуть каталог");
  collapse.removeAttribute("title");
  collapse.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 9h17M12 17v-5m-3 3 3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>РАЗВЕРНУТЬ КАТАЛОГ</span>';
  actions.insertBefore(collapse,fullscreen);
}
/* Reuse the header control in both states. Remove the detached fixed control
   from earlier builds so it cannot be misplaced by the Fandom page layout. */
var oldRestoreControl=document.querySelector(".xrmpe-maphub-restore");
if(oldRestoreControl) oldRestoreControl.remove();
var collapseControl=root.querySelector(".xrmpe-maphub__collapse");
if(collapseControl){
  collapseControl.setAttribute("data-maphub-action","exit-fullscreen");
  collapseControl.setAttribute("aria-label","Свернуть каталог");
  collapseControl.setAttribute("data-maphub-tooltip","Свернуть каталог");
}
Array.prototype.forEach.call(root.querySelectorAll("button,a,[role='button']"),function(el){
  var label=(el.textContent||"").replace(/\\s+/g," ").trim().toLocaleLowerCase();
  if(label==="свернуть каталог" || label==="свернуть"){
    el.classList.add("xrmpe-maphub__collapse-bottom");
    el.setAttribute("aria-hidden","true");
    el.setAttribute("tabindex","-1");
  }
});
var headerTitle=root.querySelector(".xrmpe-maphub__headcopy h1");
var headerSubtitle=root.querySelector(".xrmpe-maphub__headcopy p");
if(headerTitle) headerTitle.textContent="INTERACTIVE MAPS";
if(headerSubtitle) headerSubtitle.textContent="Хаб интерактивных карт";
var selected=0;
var selectedId=MAPS[0]&&MAPS[0].id;
if(!cardsBox||!title||!description||!mode||!status||!features||!scene||!open) return;
/* Show only arrows that can currently move the rail. The right edge is
   calculated from scrollWidth/clientWidth, not from the selected card. */
function updateRailArrows(){
  var max=Math.max(0,cardsBox.scrollWidth-cardsBox.clientWidth);
  var current=Math.max(0,cardsBox.scrollLeft);
  var hasOverflow=max>2;
  var canGoLeft=hasOverflow&&current>2;
  var canGoRight=hasOverflow&&current<max-2;
  if(leftArrow){
    leftArrow.classList.toggle("xrmpe-maphub--edge-hidden",!canGoLeft);
    leftArrow.setAttribute("aria-hidden",canGoLeft?"false":"true");
    leftArrow.setAttribute("aria-disabled",canGoLeft?"false":"true");
    leftArrow.tabIndex=canGoLeft?0:-1;
  }
  if(rightArrow){
    rightArrow.classList.toggle("xrmpe-maphub--edge-hidden",!canGoRight);
    rightArrow.setAttribute("aria-hidden",canGoRight?"false":"true");
    rightArrow.setAttribute("aria-disabled",canGoRight?"false":"true");
    rightArrow.tabIndex=canGoRight?0:-1;
  }
}
var railArrowFrame=0;
function scheduleRailArrowUpdate(){
  if(railArrowFrame) return;
  railArrowFrame=window.requestAnimationFrame(function(){railArrowFrame=0;updateRailArrows();});
}
cardsBox.addEventListener("scroll",scheduleRailArrowUpdate,{passive:true});
window.addEventListener("resize",scheduleRailArrowUpdate,{passive:true});
if(window.ResizeObserver){
  var railResizeObserver=new ResizeObserver(scheduleRailArrowUpdate);
  railResizeObserver.observe(cardsBox);
}
/* Desktop mouse-drag navigation: frame-synced pointer tracking + smooth inertial decay. Touch keeps native swipe. */
(function enableInertialMouseDrag(){
  var drag=null;
  var suppressClick=false;
  var inertiaFrame=0;
  var dragFrame=0;
  var velocity=0;                 // scroll pixels per millisecond
  var lastFrameTime=0;
  var lastAppliedScroll=0;
  var lastSampleTime=0;

  function now(){return window.performance&&performance.now?performance.now():Date.now();}
  function stopInertia(){
    if(inertiaFrame){window.cancelAnimationFrame(inertiaFrame);inertiaFrame=0;}
    velocity=0;
    lastFrameTime=0;
  }
  function stopDragFrame(){
    if(dragFrame){window.cancelAnimationFrame(dragFrame);dragFrame=0;}
  }
  function maxScroll(){return Math.max(0,cardsBox.scrollWidth-cardsBox.clientWidth);}
  function applyDragPosition(time){
    dragFrame=0;
    if(!drag) return;
    var wanted=drag.startScroll-(drag.latestX-drag.startX);
    wanted=Math.max(0,Math.min(maxScroll(),wanted));
    var before=cardsBox.scrollLeft;
    cardsBox.scrollLeft=wanted;
    var actual=cardsBox.scrollLeft;
    var dt=Math.max(1,time-lastSampleTime);
    var sample=(actual-lastAppliedScroll)/dt;
    /* A low-pass filter rejects noisy mouse-event bursts without making the rail feel heavy. */
    drag.velocity=drag.velocity*0.72+sample*0.28;
    lastAppliedScroll=actual;
    lastSampleTime=time;
    if(Math.abs(actual-drag.startScroll)>5) drag.moved=true;
    if(drag.moved) cardsBox.classList.add("xrmpe-maphub--dragging");
    if(before!==actual && drag.moved) drag.lastMovedAt=time;
  }
  function scheduleDragFrame(){
    if(!dragFrame) dragFrame=window.requestAnimationFrame(applyDragPosition);
  }
  function runInertia(timestamp){
    inertiaFrame=0;
    if(!lastFrameTime) lastFrameTime=timestamp||now();
    var current=timestamp||now();
    var elapsed=Math.max(0,Math.min(32,current-lastFrameTime));
    lastFrameTime=current;
    if(elapsed>0){
      var next=cardsBox.scrollLeft+velocity*elapsed;
      var limit=maxScroll();
      if(next<=0){next=0;velocity=0;}
      else if(next>=limit){next=limit;velocity=0;}
      cardsBox.scrollLeft=next;
      /* Exponential decay is frame-rate independent and avoids stepped easing. */
      velocity*=Math.exp(-elapsed/430);
    }
    if(Math.abs(velocity)<0.012){velocity=0;lastFrameTime=0;return;}
    inertiaFrame=window.requestAnimationFrame(runInertia);
  }
  cardsBox.addEventListener("pointerdown",function(event){
    if(event.pointerType!=="mouse" || event.button!==0) return;
    if(event.target && event.target.closest && event.target.closest("a,button,input,textarea,select,[data-maphub-no-drag]")) return;
    stopInertia();
    stopDragFrame();
    var time=now();
    drag={pointerId:event.pointerId,startX:event.clientX,latestX:event.clientX,startScroll:cardsBox.scrollLeft,moved:false,velocity:0,lastMovedAt:time};
    lastAppliedScroll=cardsBox.scrollLeft;
    lastSampleTime=time;
    cardsBox.classList.remove("xrmpe-maphub--dragging");
    /* Do not capture the pointer on pointerdown: capturing before a drag retargets
       a normal click to the rail and prevents the card's click handler from firing. */
    drag.captured=false;
  });
  cardsBox.addEventListener("pointermove",function(event){
    if(!drag || event.pointerId!==drag.pointerId) return;
    drag.latestX=event.clientX;
    if(Math.abs(drag.latestX-drag.startX)>5){
      drag.moved=true;
      event.preventDefault();
      if(!drag.captured){
        try{cardsBox.setPointerCapture(event.pointerId);drag.captured=true;}catch(ignore){}
      }
      cardsBox.classList.add("xrmpe-maphub--dragging");
      scheduleDragFrame();
    }
  },{passive:false});
  function finishDrag(event){
    if(!drag || (event && event.pointerId!==drag.pointerId)) return;
    var active=drag;
    if(active.moved){
      /* Flush the final pointer position before releasing the gesture. */
      stopDragFrame();
      applyDragPosition(now());
    }
    try{if(active.captured && cardsBox.hasPointerCapture(active.pointerId)) cardsBox.releasePointerCapture(active.pointerId);}catch(ignore){}
    drag=null;
    cardsBox.classList.remove("xrmpe-maphub--dragging");
    if(active.moved){
      suppressClick=true;
      window.setTimeout(function(){suppressClick=false;},180);
      velocity=Math.max(-1.65,Math.min(1.65,active.velocity));
      if(Math.abs(velocity)>0.012){
        lastFrameTime=0;
        inertiaFrame=window.requestAnimationFrame(runInertia);
      }
    }
  }
  cardsBox.addEventListener("pointerup",finishDrag);
  cardsBox.addEventListener("pointercancel",finishDrag);
  cardsBox.addEventListener("lostpointercapture",finishDrag);
  cardsBox.addEventListener("click",function(event){
    if(!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    if(event.stopImmediatePropagation) event.stopImmediatePropagation();
    suppressClick=false;
  },true);
})();
function createCard(map,index){
var card=document.createElement("div");
card.className="xrmpe-maphub__card";card.dataset.index=String(index);
card.setAttribute("role","button");card.setAttribute("tabindex","0");
card.setAttribute("aria-pressed","false");
if(map.cardImage) card.style.setProperty("--maphub-card-image",'url("'+map.cardImage.replace(/"/g,'\\"')+'")');
var content=document.createElement("span");content.className="xrmpe-maphub__card-content";
var m=document.createElement("span");m.className="xrmpe-maphub__card-mode";m.textContent=map.mode;
var t=document.createElement("span");t.className="xrmpe-maphub__card-title";t.textContent=map.title;
var s=document.createElement("span");s.className="xrmpe-maphub__card-state";
s.textContent=map.exists===true?"ДОСТУПНА":map.exists===false?"СКОРО":map.exists===null?"НЕ ПРОВЕРЕНО":"ПРОВЕРКА...";
var lock=document.createElement("span");lock.className="xrmpe-maphub__lock";lock.setAttribute("aria-hidden","true");
var lockLabel=document.createElement("span");lockLabel.className="xrmpe-maphub__lock-label";lockLabel.textContent="КАРТА ГОТОВИТСЯ";lockLabel.setAttribute("aria-hidden","true");
content.append(m,t,s);card.appendChild(content);card.appendChild(lock);card.appendChild(lockLabel);
var info=map.info||{};
var metrics=document.createElement("span");metrics.className="xrmpe-maphub__card-metrics"+(map.mode==="CO-OP"?" xrmpe-maphub--coop":"");metrics.setAttribute("aria-hidden","true");
function metric(icon,label,value){
  var item=document.createElement("span");item.className="xrmpe-maphub__metric";
  var glyph=document.createElement("span");glyph.className="xrmpe-maphub__metric-icon";glyph.textContent=icon;
  var text=document.createElement("span");text.className="xrmpe-maphub__metric-text";
  if(label) text.appendChild(document.createTextNode(label+" "));
  if(value&&typeof value==="object"&&value.name){
    var valueNode=document.createElement("span");
    valueNode.textContent=value.name;
    valueNode.style.color=value.color||"#e0c8ae";
    text.appendChild(valueNode);
  }else{
    var shown=value===null||value===undefined||value===""?"—":String(value);
    text.appendChild(document.createTextNode(shown));
  }
  item.append(glyph,text);metrics.appendChild(item);
}
if(map.mode==="CO-OP"){
  metric("♙","ИГРОКИ",info.players);
  metric("▤","КВЕСТЫ",info.quests);
}else{
  metric("≋","ВОЛНЫ",info.waves);
  metric("⚑","",info.opponent);
  metric("▧","",info.faction);
}
card.appendChild(metrics);
card.classList.toggle("xrmpe-maphub--locked",map.exists===false);
card.setAttribute("aria-disabled",map.exists===false?"true":"false");
card.setAttribute("aria-label",map.title+(map.exists===false?", страница ещё не создана":""));
card.addEventListener("click",function(){if(map.exists===false)return;select(index);});
card.addEventListener("keydown",function(event){if((event.key==="Enter"||event.key===" ")&&event.target===card){event.preventDefault();if(map.exists!==false)select(index);}});
card.addEventListener("pointerenter",function(){preview(index);});
card.addEventListener("pointerleave",function(){renderDetails(selected);});
card.addEventListener("focus",function(){preview(index);});
card.addEventListener("blur",function(event){if(!card.contains(event.relatedTarget)){renderDetails(selected);}});
return card;
}
function renderCards(){
cardsBox.textContent="";
MAPS.forEach(function(map,index){cardsBox.appendChild(createCard(map,index));});
scheduleRailArrowUpdate();
}
function renderDetails(index){
var map=MAPS[index];
if(!map) return;
detailsIndex=index;
if(aboutButton){
  aboutButton.textContent=map.mode==="CO-OP"?"О ДОПОЛНЕНИИ":"О КАРТЕ";
  aboutButton.setAttribute("aria-label",aboutButton.textContent);
  aboutButton.classList.toggle("xrmpe-maphub--disabled",!ABOUT_PAGES[map.id]);
  aboutButton.setAttribute("aria-disabled",ABOUT_PAGES[map.id]?"false":"true");
}
title.textContent=map.title.toUpperCase();
description.textContent=map.description;
mode.textContent=map.mode;
status.textContent=map.exists===true?"КАРТА ДОСТУПНА":map.exists===false?"СТРАНИЦА ЕЩЁ НЕ СОЗДАНА":map.exists===null?"СТАТУС НЕ ПРОВЕРЕН":"ПРОВЕРКА ДОСТУПНОСТИ СТРАНИЦЫ";
features.textContent="";
(map.features||[]).forEach(function(label){
var tag=document.createElement("span");tag.className="xrmpe-maphub__feature";tag.textContent=label;features.appendChild(tag);
});
}
function preview(index){
renderDetails(index);
}
function select(index){
if(!MAPS[index] || MAPS[index].exists===false) return;
selected=index;
selectedId=MAPS[index].id;
Array.prototype.forEach.call(cardsBox.children,function(card,i){
card.classList.toggle("xrmpe-maphub--active",i===index);
card.classList.toggle("xrmpe-maphub--locked",MAPS[i].exists===false);
card.setAttribute("aria-pressed",i===index?"true":"false");
card.setAttribute("aria-disabled",MAPS[i].exists===false?"true":"false");
});
renderDetails(index);
open.classList.toggle("xrmpe-maphub--disabled",MAPS[index].exists!==true);
open.setAttribute("aria-disabled",MAPS[index].exists===true?"false":"true");
}
function normalizeTitle(value){
return String(value||"").replace(/_/g," ").trim().toLocaleLowerCase();
}
function getPageTitle(map){
var part=String(map.href||"").split("/wiki/")[1]||"";
part=part.split(/[?#]/)[0];
try{part=decodeURIComponent(part);}catch(ignore){}
return part.replace(/_/g," ");
}
function applyPageQuery(data){
var pages=data&&data.query&&data.query.pages;
if(!pages) throw new Error("MediaWiki API did not return pages");
if(!Array.isArray(pages)) pages=Object.keys(pages).map(function(key){return pages[key];});
var found=Object.create(null);
pages.forEach(function(page){found[normalizeTitle(page.title)]=page.missing!==true;});
MAPS.forEach(function(map,index){
map._catalogOrder=typeof map._catalogOrder==="number"?map._catalogOrder:index;
map.exists=found[normalizeTitle(getPageTitle(map))]===true;
map.status=map.exists?"КАРТА ДОСТУПНА":"СТРАНИЦА ЕЩЁ НЕ СОЗДАНА";
});
/* Existing pages move to the left; each group retains its original order. */
MAPS.sort(function(a,b){
var groupA=a.exists===true?0:1;
var groupB=b.exists===true?0:1;
return groupA-groupB || a._catalogOrder-b._catalogOrder;
});
var selectedIndex=MAPS.findIndex(function(map){return map.id===selectedId && map.exists!==false;});
if(selectedIndex<0) selectedIndex=MAPS.findIndex(function(map){return map.exists===true;});
if(selectedIndex<0) selectedIndex=MAPS.findIndex(function(map){return map.exists!==false;});
if(selectedIndex<0) selectedIndex=0;
renderCards();
select(selectedIndex);
}
function checkPageAvailability(){
var titles=MAPS.map(getPageTitle);
var apiUrl=(window.mw&&mw.util&&typeof mw.util.wikiScript==="function")?mw.util.wikiScript("api"):"/api.php";
var params=new URLSearchParams();
params.set("action","query");
params.set("titles",titles.join("|"));
params.set("format","json");
params.set("formatversion","2");
var request;
if(window.mw&&mw.Api){
request=new mw.Api().get({action:"query",titles:titles.join("|"),formatversion:2});
}else{
request=fetch(apiUrl+"?"+params.toString(),{credentials:"same-origin"}).then(function(response){
if(!response.ok) throw new Error("API request failed: "+response.status);
return response.json();
});
}
return Promise.resolve(request).then(applyPageQuery).catch(function(error){
if(window.console&&console.warn) console.warn("XRMPE catalog: page availability check failed",error);
MAPS.forEach(function(map){map.exists=null;map.status="СТАТУС НЕ ПРОВЕРЕН";});
renderCards();
var selectedIndex=MAPS.findIndex(function(map){return map.id===selectedId;});
select(selectedIndex<0?0:selectedIndex);
});
}
function updateCollapseControl(collapsed){
  if(!collapseControl) return;
  var label=collapseControl.querySelector("span");
  var text=collapsed?"РАЗВЕРНУТЬ КАТАЛОГ":"Свернуть каталог";
  collapseControl.setAttribute("aria-label",text);
  collapseControl.setAttribute("data-maphub-tooltip",text);
  if(label) label.textContent=collapsed?"РАЗВЕРНУТЬ КАТАЛОГ":"";
}
function enterImmersive(){
  root.classList.remove("xrmpe-maphub--collapsed");
  document.documentElement.classList.add(IMMERSIVE);
  document.body.classList.add(IMMERSIVE);
  updateCollapseControl(false);
}
function exitImmersive(){
  root.classList.add("xrmpe-maphub--collapsed");
  document.documentElement.classList.remove(IMMERSIVE);
  document.body.classList.remove(IMMERSIVE);
  updateCollapseControl(true);
  if(document.fullscreenElement && document.exitFullscreen){
    var exitRequest=document.exitFullscreen();
    if(exitRequest && typeof exitRequest.catch==="function") exitRequest.catch(function(){});
  }
}
root.addEventListener("click",function(event){
var action=event.target.closest("[data-maphub-action]");
if(!action||!root.contains(action)) return;
var name=action.getAttribute("data-maphub-action");
if(name==="scroll-left") cardsBox.scrollBy({left:-cardsBox.clientWidth*.8,behavior:"smooth"});
else if(name==="scroll-right") cardsBox.scrollBy({left:cardsBox.clientWidth*.8,behavior:"smooth"});
else if(name==="open"){var current=MAPS[selected];var url=current&&current.exists===true?current.href:null;if(url) window.open(url,"_blank","noopener,noreferrer");}
else if(name==="about"){
  var aboutMap=MAPS[detailsIndex];
  var aboutUrl=aboutMap&&ABOUT_PAGES[aboutMap.id];
  if(aboutUrl) window.open(aboutUrl,"_blank","noopener,noreferrer");
}
else if(name==="back") window.location.href="/ru/wiki/Заглавная_страница";
else if(name==="fullscreen"){
enterImmersive();
if(root.requestFullscreen){var req=root.requestFullscreen();if(req&&req.catch)req.catch(function(){});}
}
else if(name==="exit-fullscreen"||name==="collapse"){
  if(root.classList.contains("xrmpe-maphub--collapsed")) enterImmersive();
  else exitImmersive();
}
});
document.addEventListener("keydown",function(event){
if(event.key!=="Escape" || event.defaultPrevented) return;
var target=event.target;
if(target && (target.matches("input,textarea,select") || target.isContentEditable || target.closest("[contenteditable='true'],[role='dialog'],dialog"))) return;
if(root.classList.contains("xrmpe-maphub--collapsed")) return;
event.preventDefault();
exitImmersive();
});
root.addEventListener("keydown",function(event){
if((event.key==="Enter"||event.key===" ")&&event.target.closest("[data-maphub-action]")){
event.preventDefault();event.target.closest("[data-maphub-action]").click();
}
});
document.addEventListener("fullscreenchange",function(){
if(!document.fullscreenElement && !document.documentElement.classList.contains(IMMERSIVE)){
document.body.classList.remove(IMMERSIVE);
}
});
renderCards();
select(0);
updateRailArrows();
window.requestAnimationFrame(updateRailArrows);
checkPageAvailability();
/* Start in immersive CSS mode; browser-native fullscreen still needs a click. */
enterImmersive();
}
function boot(){
if(!isHubPage()) return;
var root=mountHub();
if(root){init(root);return;}
if(!document.documentElement) return;
var observer=new MutationObserver(function(){
var found=mountHub();
if(found){observer.disconnect();init(found);}
});
observer.observe(document.documentElement,{childList:true,subtree:true});
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot,{once:true});
else boot();
})();