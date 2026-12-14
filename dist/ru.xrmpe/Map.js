/*
 * XRMPE — HYBRID COMMAND MAP
 * Version: 1.5.40 — Duplicate Description Fix
 * Previous version: 1.5.38
 */

(function () {
'use strict';
/* XRMPE v1.4.88 — Favorites Dock geometry is loaded globally from InterMap.css. */
/* installFavoritesDockShellHeightFixV1488: static rules migrated to MediaWiki:InterMap.css. */
/* XRMPE v1.4.89 — Field Journal appearance is loaded globally from InterMap.css. */
/* installFieldJournalDockV1489: static rules migrated to MediaWiki:InterMap.css. */
(function(){var root=document.querySelector('.xrmpe-winter-map-v2');if(root){var heading=root.querySelector('.hcm-favorites-head .hcm-inspector-kicker');if(heading)heading.textContent='ПОЛЕВОЙ ЖУРНАЛ';}})();
/* XRMPE v1.4.90 — remove the 16–18px gutter between the map and Field Journal.
   On desktop the inspector was sized to 100%-16px inside its 320px grid track,
   leaving an exposed strip of the shell background. On narrow layouts its
   width cap and viewport subtraction reserved an extra 18px beyond the map rail.
   Expand the inspector into that unused space while keeping its right edge fixed. */
/* installFieldJournalNoGutterV1490: static rules migrated to MediaWiki:InterMap.css. */
/* XRMPE v1.4.92 — compact radio hover presentation is loaded from InterMap.css; full popup behavior is unchanged. */
/* installRadioSignalHoverTerminalV1492: static rules migrated to MediaWiki:InterMap.css. */

/* XRMPE v1.4.98   NPC divider alignment follows the rendered profile header.
   The left description divider is measured against the actual bottom edge of
   the right NPC portrait/header, not a guessed fixed height or the stock-list divider. */
/* installUnifiedNpcSectionHeaderV1499: static rules migrated to MediaWiki:InterMap.css. */

/* XRMPE v1.5.25 — Stage 8 popup presentation styles migrated to InterMap.css. */

if (window.XRMPEHybridCommandMapV1) return;
window.XRMPEHybridCommandMapV1 = true;
var ROOT = '.xrmpe-winter-map-v2';
/* Load the optional, separate XRMPE sound engine from the wiki page.
   The map remains fully functional when the sound module is unavailable. */
(function loadXrmpeSoundEngine(){
  if(window.XRMPE_SoundEngine||window.__xrmpeSoundEngineLoading)return;
  var source='';
  try{
    if(window.mw&&mw.util&&typeof mw.util.getUrl==='function'){
      source=mw.util.getUrl('MediaWiki:SoundEngine.js',{action:'raw',ctype:'text/javascript',xrmpe:'1.3.0'});
    }else{
      var wikiPath=window.location.pathname||'/wiki/';
      var wikiIndex=wikiPath.indexOf('/wiki/');
      var prefix=wikiIndex>=0?wikiPath.slice(0,wikiIndex+6):'/wiki/';
      source=window.location.origin+prefix+encodeURIComponent('MediaWiki:SoundEngine.js')+'?action=raw&ctype=text/javascript&xrmpe=1.3.0';
    }
  }catch(loadError){return;}
  if(!source)return;
  window.__xrmpeSoundEngineLoading=true;
  var script=document.createElement('script');
  script.src=source;script.async=true;
  script.onload=function(){window.__xrmpeSoundEngineLoading=false;try{window.dispatchEvent(new Event('xrmpe:sound-engine-ready'));}catch(soundReadyError){}};
  script.onerror=function(){window.__xrmpeSoundEngineLoading=false;};
  (document.head||document.documentElement).appendChild(script);
})();
function xrmpePlaySound(eventName){
  var engine=window.XRMPE_SoundEngine;
  if(engine&&typeof engine.play==='function')engine.play(eventName);
}
function xrmpePlayAudioFile(fileName){
  var engine=window.XRMPE_SoundEngine;
  if(engine&&typeof engine.playFile==='function')return engine.playFile(fileName);
  if(window.console&&console.warn)console.warn('[XRMPE] SoundEngine.playFile недоступен. Проверь обновление MediaWiki:SoundEngine.js.');
  return false;
}
/* Unified icon-action tooltip system — compact tactical presentation shared by marker popups and NPC profiles. */
var xrmpeMapActionTooltipState={host:null,tip:null,active:null};
function xrmpeMapActionFromTarget(node){
  if(!node)return null;
  if(node.nodeType!==1)node=node.parentElement;
  return node&&node.closest?node.closest('.xrmpe-map-action[data-xrmpe-tooltip]'):null;
}
function xrmpeActionTooltipMeta(anchor,text){
  var label=String(text||'').trim(),lower=label.toLowerCase(),kind='generic',icon='';
  if(/скопирована|скопировано|успешно скоп/.test(lower)){kind='success';icon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M7.5 12.3l3 3 6-6.2"></path></svg>';}
  else if(/копир|ссылк/.test(lower)){kind='copy';icon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg>';}
  else if(/найден|объект найден/.test(lower)){kind='found';icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"></path></svg>';}
  else if(/избран/.test(lower)){kind='favorite';icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"></path></svg>';}
  else if(/открыть страницу/.test(lower)){kind='wiki';icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7"></path><path d="M10 14L21 3"></path><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"></path></svg>';}
  else{icon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"></circle><path d="M12 8v8M8 12h8"></path></svg>';}
  var scope=anchor&&anchor.closest&&anchor.closest('.xrmpe-trader2')?'ПЕРСОНАЖ':'МЕТКА';
  return {kind:kind,icon:icon,scope:kind==='success'?'УСПЕШНО':scope};
}
function xrmpeEnsureMapActionTooltipPortal(){
  var state=xrmpeMapActionTooltipState;
  if(state.host&&state.host.isConnected)return state;
  var oldHosts=document.querySelectorAll('[data-xrmpe-map-action-tooltip-host="1"]');
  oldHosts.forEach(function(node){if(node!==state.host)node.remove();});
  var host=document.createElement('div');
  host.setAttribute('data-xrmpe-map-action-tooltip-host','1');
  host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;display:block!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;overflow:visible!important;transform:none!important;filter:none!important;contain:none!important;opacity:1!important;visibility:visible!important;pointer-events:none!important;z-index:2147483647!important;background:transparent!important;';
  var shadow=host.attachShadow({mode:'open'});
  var style=document.createElement('style');
  style.textContent=`
    :host{all:initial;position:fixed;inset:0;width:100vw;height:100vh;display:block;overflow:visible;contain:none;transform:none;filter:none;pointer-events:none;z-index:2147483647}
    .tip{all:initial;position:absolute;display:flex;align-items:center;gap:9px;box-sizing:border-box;width:max-content;min-width:0;max-width:min(270px,calc(100vw - 20px));min-height:43px;margin:0;padding:7px 12px 7px 7px;border:1px solid rgba(189,150,108,.48);border-radius:8px;background:linear-gradient(145deg,rgba(37,40,41,.985),rgba(19,22,23,.99));box-shadow:0 12px 30px rgba(0,0,0,.58),inset 0 1px rgba(255,255,255,.065);color:#e8e5de;font:600 11px/1.35 Arial,sans-serif;letter-spacing:.08px;text-align:left;white-space:normal;overflow:visible;overflow-wrap:anywhere;word-break:normal;text-overflow:clip;text-shadow:none;pointer-events:none;opacity:0;visibility:hidden;transform:translateY(4px) scale(.985);transform-origin:center;transition:opacity .14s ease,transform .14s ease,visibility .14s ease;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
    .tip.is-visible{opacity:1;visibility:visible;transform:translateY(0) scale(1)}
    .tip.is-above{transform:translateY(4px) scale(.985)}.tip.is-above.is-visible{transform:translateY(0) scale(1)}
    .tip.is-below{transform:translateY(-4px) scale(.985)}.tip.is-below.is-visible{transform:translateY(0) scale(1)}
    .tip:after{content:"";position:absolute;width:8px;height:8px;left:var(--xrmpe-pointer-x,50%);background:#202324;border-right:1px solid rgba(189,150,108,.48);border-bottom:1px solid rgba(189,150,108,.48);transform:translateX(-50%) rotate(45deg)}
    .tip.is-above:after{bottom:-5px}.tip.is-below:after{top:-5px;transform:translateX(-50%) rotate(225deg)}
    .tip-icon{display:grid;place-items:center;width:28px;height:28px;min-width:28px;min-height:28px;box-sizing:border-box;border:1px solid rgba(189,150,108,.30);border-radius:6px;background:linear-gradient(145deg,rgba(189,150,108,.14),rgba(189,150,108,.045));color:#d7ad86}
    .tip-icon svg{display:block;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
    .tip-copy{display:grid;gap:2px;min-width:0;max-width:215px}
    .tip-label{display:block;min-width:0;color:#e8e5de;font:650 11px/1.3 Arial,sans-serif;letter-spacing:.08px;overflow-wrap:anywhere}
    .tip-scope{display:block;color:#a89c8d;font:750 8px/1.15 Arial,sans-serif;letter-spacing:1px;text-transform:uppercase}
    .tip.is-success{border-color:rgba(143,178,101,.72);background:linear-gradient(145deg,rgba(37,51,35,.985),rgba(18,29,21,.99));box-shadow:0 12px 30px rgba(0,0,0,.58),0 0 14px rgba(130,170,82,.12),inset 0 1px rgba(220,255,195,.08)}
    .tip.is-success:after{background:#1d2b20;border-color:rgba(143,178,101,.72)}
    .tip.is-success .tip-icon{border-color:rgba(143,178,101,.46);background:rgba(117,157,72,.16);color:#b9d994}
    .tip.is-success .tip-label{color:#e2efcf}.tip.is-success .tip-scope{color:#9abd7d}
    @media(prefers-reduced-motion:reduce){.tip{transition:none}}
  `;
  shadow.appendChild(style);
  var tip=document.createElement('div');tip.className='tip';tip.setAttribute('role','tooltip');
  var iconNode=document.createElement('span');iconNode.className='tip-icon';
  var copyNode=document.createElement('span');copyNode.className='tip-copy';
  var labelNode=document.createElement('span');labelNode.className='tip-label';
  var scopeNode=document.createElement('span');scopeNode.className='tip-scope';
  copyNode.appendChild(labelNode);copyNode.appendChild(scopeNode);tip.appendChild(iconNode);tip.appendChild(copyNode);shadow.appendChild(tip);
  (document.documentElement||document.body).appendChild(host);
  state.host=host;state.tip=tip;state.iconNode=iconNode;state.labelNode=labelNode;state.scopeNode=scopeNode;
  return state;
}
function xrmpeHideMapActionTooltip(anchor){
  var state=xrmpeMapActionTooltipState;
  if(anchor&&state.active&&state.active!==anchor)return;
  if(state.tip)state.tip.classList.remove('is-visible');
  state.active=null;
}
function xrmpeShowMapActionTooltip(anchor){
  if(!anchor||!anchor.isConnected)return;
  var text=String(anchor.getAttribute('data-xrmpe-tooltip')||'').trim();
  if(!text){xrmpeHideMapActionTooltip(anchor);return;}
  var state=xrmpeEnsureMapActionTooltipPortal(),meta=xrmpeActionTooltipMeta(anchor,text);
  state.active=anchor;state.iconNode.innerHTML=meta.icon;state.labelNode.textContent=text;state.scopeNode.textContent=meta.scope;
  state.tip.classList.remove('is-success','is-above','is-below','is-visible');
  if(meta.kind==='success')state.tip.classList.add('is-success');
  var rect=anchor.getBoundingClientRect(),tipRect=state.tip.getBoundingClientRect();
  var vw=Math.max(document.documentElement.clientWidth||0,window.innerWidth||0);
  var vh=Math.max(document.documentElement.clientHeight||0,window.innerHeight||0);
  var left=rect.left+(rect.width-tipRect.width)/2;
  left=Math.max(10,Math.min(Math.max(10,vw-tipRect.width-10),left));
  var above=rect.top-tipRect.height-10;
  var below=rect.bottom+10;
  var placeAbove=above>=8 || (below+tipRect.height>vh-8 && rect.top>vh-rect.bottom);
  var top=placeAbove?above:below;
  top=Math.max(8,Math.min(Math.max(8,vh-tipRect.height-8),top));
  state.tip.classList.add(placeAbove?'is-above':'is-below');
  state.tip.style.left=Math.round(left)+'px';state.tip.style.top=Math.round(top)+'px';
  var pointerX=Math.max(15,Math.min(tipRect.width-15,rect.left+rect.width/2-left));
  state.tip.style.setProperty('--xrmpe-pointer-x',Math.round(pointerX)+'px');
  state.tip.classList.add('is-visible');
}
function xrmpeSetMapActionTooltip(button,text,preserveDefault){
  if(!button)return;
  var label=String(text||'').trim();
  button.removeAttribute('title');button.removeAttribute('data-tooltip');
  if(!preserveDefault)button.setAttribute('data-xrmpe-tooltip-default',label);
  if(label){button.setAttribute('data-xrmpe-tooltip',label);button.setAttribute('aria-label',label);}
  else{button.removeAttribute('data-xrmpe-tooltip');button.removeAttribute('aria-label');}
  if(xrmpeMapActionTooltipState.active===button)xrmpeShowMapActionTooltip(button);
}
function xrmpeSetMapActionCopied(button){
  if(!button)return;
  if(button.__xrmpeCopyResetTimer)window.clearTimeout(button.__xrmpeCopyResetTimer);
  button.classList.add('is-copied');
  xrmpeSetMapActionTooltip(button,'Ссылка скопирована',true);
  button.__xrmpeCopyResetTimer=window.setTimeout(function(){
    button.classList.remove('is-copied');
    var defaultLabel=button.getAttribute('data-xrmpe-tooltip-default')||'Копировать ссылку на метку';
    xrmpeSetMapActionTooltip(button,defaultLabel,true);
    button.__xrmpeCopyResetTimer=null;
  },1900);
}


document.addEventListener('pointerover',function(e){
  var action=xrmpeMapActionFromTarget(e.target);
  if(!action)return;
  if(e.relatedTarget&&action.contains(e.relatedTarget))return;
  xrmpeShowMapActionTooltip(action);
});
document.addEventListener('pointerout',function(e){
  var action=xrmpeMapActionFromTarget(e.target);
  if(!action)return;
  if(e.relatedTarget&&action.contains(e.relatedTarget))return;
  xrmpeHideMapActionTooltip(action);
});
document.addEventListener('focusin',function(e){var action=xrmpeMapActionFromTarget(e.target);if(action)xrmpeShowMapActionTooltip(action);});
document.addEventListener('focusout',function(e){var action=xrmpeMapActionFromTarget(e.target);if(action)xrmpeHideMapActionTooltip(action);});
window.addEventListener('resize',function(){xrmpeHideMapActionTooltip();});
window.addEventListener('scroll',function(){xrmpeHideMapActionTooltip();},true);
/* Shared marker-category catalog: the single source for every XRMPE map.
   The category editor updates this exact block in MediaWiki:Map.js. */
var XRMPE_SHARED_CATEGORY_DEFS = /* XRMPE_CATEGORY_DEFS_BEGIN */
[
  {
    "id": "camp_1",
    "listId": 1,
    "name": "Ключевой лагерь",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Camp.png",
    "iconSize": 40
  },
  {
    "id": "camp_2",
    "listId": 2,
    "name": "Второстепенный лагерь",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "LocationOrigin.png",
    "iconSize": 40
  },
  {
    "id": "trader",
    "listId": 3,
    "name": "Торговец",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Trader.png",
    "iconSize": 40
  },
  {
    "id": "mechanic",
    "listId": 4,
    "name": "Техник",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Mechanical.png",
    "iconSize": 40
  },
  {
    "id": "medic",
    "listId": 5,
    "name": "Медик",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Medecine.png",
    "iconSize": 40
  },
  {
    "id": "guide",
    "listId": 6,
    "name": "Проводник",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Guide.png",
    "iconSize": 40
  },
  {
    "id": "quest_nps",
    "listId": 7,
    "name": "Квестодатель",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "QuestGiver.png",
    "iconSize": 40
  },
  {
    "id": "storag",
    "listId": 8,
    "name": "Личный ящик",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Storag.png",
    "iconSize": 40
  },
  {
    "id": "bed",
    "listId": 9,
    "name": "Место для сна",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Bed.png",
    "iconSize": 40
  },
  {
    "id": "loot_drop",
    "listId": 10,
    "name": "Тайник",
    "color": "#fa005a",
    "symbol": "",
    "symbolColor": "",
    "icon": "Stahes.png",
    "iconSize": 40
  },
  {
    "id": "arch_anomalies",
    "name": "Архианомалия",
    "icon": "Archianomaly.png",
    "iconSize": 40
  },
  {
    "id": "anomaly",
    "name": "Аномалия",
    "icon": "Anomaly.png",
    "iconSize": 40
  },
  {
    "id": "signal",
    "name": "Сигнал",
    "icon": "Signal.png",
    "iconSize": 40
  },
  {
    "id": "code_lock",
    "name": "Кодовый замок",
    "icon": "Key-to-door.png",
    "iconSize": 35
  },
  {
    "id": "artifact",
    "name": "Артефакт",
    "icon": "Artifact.png",
    "iconSize": 35
  },
  {
    "id": "key",
    "name": "Ключ",
    "icon": "Key.png",
    "iconSize": 35
  },
  {
    "id": "mutants",
    "name": "Мутанты",
    "icon": "Mutants.png",
    "iconSize": 35
  },
  {
    "id": "blueprints",
    "name": "Флешки / Чертежи / Схемы",
    "icon": "Improvements.png",
    "iconSize": 35
  },
  {
    "id": "safes",
    "name": "Сейф",
    "icon": "Safe.png",
    "iconSize": 35
  },
  {
    "id": "gun",
    "name": "Оружие",
    "icon": "Gun.png",
    "iconSize": 35
  },
  {
    "id": "gun_unique",
    "name": "Уникальное оружие",
    "icon": "GunUnique.png",
    "iconSize": 35
  },
  {
    "id": "weapon_attachments",
    "name": "Оружейный модуль",
    "icon": "Attach.png",
    "iconSize": 35
  },
  {
    "id": "armour",
    "name": "Бронекостюм",
    "icon": "Armour.png",
    "iconSize": 35
  },
  {
    "id": "night_vision",
    "name": "Приборы ночного видения",
    "icon": "Nvg.png",
    "iconSize": 35
  },
  {
    "id": "pda",
    "name": "КПК",
    "icon": "PDAMap.png",
    "iconSize": 35
  },
  {
    "id": "notes",
    "name": "Записки",
    "icon": "Notes.png",
    "iconSize": 35
  },
  {
    "id": "location",
    "name": "Локация",
    "icon": "Location.png",
    "iconSize": 35
  },
  {
    "id": "region",
    "name": "Регион",
    "icon": "Region.png",
    "iconSize": 35
  },
  {
    "id": "danger",
    "name": "Опасность",
    "icon": "Danger.png",
    "iconSize": 35
  },
  {
    "id": "toxis",
    "name": "Токсичность",
    "icon": "Toxic.png",
    "iconSize": 35
  },
  {
    "id": "quest",
    "name": "Задание",
    "icon": "Quest.png",
    "iconSize": 40
  },
  {
    "id": "interesting_places",
    "name": "Интересное место",
    "icon": "Interesting-places.png",
    "iconSize": 35
  },
  {
    "id": "character",
    "name": "Персонаж",
    "icon": "Questgiver2.png",
    "iconSize": 35
  },
  {
    "id": "storage_crate",
    "name": "Ящик / Кейс",
    "icon": "Storage_crate.png",
    "iconSize": 35
  },
  {
    "id": "supply_crate",
    "name": "Ящик снабжения",
    "color": "#b98655",
    "symbol": "",
    "symbolColor": "",
    "icon": "Supply crate.png",
    "iconSize": 35
  }
]
/* XRMPE_CATEGORY_DEFS_END */;
window.XRMPE_MAP_CATEGORY_DEFS = XRMPE_SHARED_CATEGORY_DEFS;
/* Faction insignia: one shared mapping for every map. NPC JSON stores only
   the affiliation ID; image payloads are kept in separate MediaWiki files. */
var XRMPE_FACTION_ICON_FILES = {
  free_stalkers: 'Файл:Stalker-logo.png',
  stalker: 'Файл:Stalker-logo.png',
  loner: 'Файл:Stalker-logo.png',
  'вольные сталкеры': 'Файл:Stalker-logo.png',
  bandit: 'Файл:Bandit logo.png',
  dolg: 'Файл:Dolg logo.png',
  freedom: 'Файл:Freedom logo.png',
  mercenary: 'Файл:Merc logo.png',
  monolith: 'Файл:Monolith logo.png',
  ecologist: 'Файл:Scientist logo.png',
  scientist: 'Файл:Scientist logo.png',
  clear_sky: 'Файл:Clear Sky logo.png',
  military: 'Файл:Military logo.png'
};
window.XRMPE_FACTION_ICON_FILES = XRMPE_FACTION_ICON_FILES;
function xrmpeGetFactionIconRef(npc, popup) {
  npc = npc && typeof npc === 'object' ? npc : {};
  popup = popup && typeof popup === 'object' ? popup : {};
  var key = String(npc.affiliation || npc.faction || popup.affiliation || popup.faction || '').trim().toLowerCase();
  var custom = npc.affiliationIcon || popup.affiliationIcon || '';
  /* Prefer the canonical insignia for the selected faction. This also overrides
     old wrong custom/data-URI icons left in legacy map data. */
  if (XRMPE_FACTION_ICON_FILES[key]) return XRMPE_FACTION_ICON_FILES[key];
  return custom && !/^data:image\//i.test(String(custom)) ? String(custom) : '';
}


function installHybridStyles(){ /* moved to MediaWiki:InterMap.css */ }

function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
function createStashChanceBadge(value, placement, context, interactive) {
  var badge = el('span', 't2-item-chance', value);
  if (context) badge.setAttribute('data-xrmpe-chance-context', context);
  badge.removeAttribute('title');
  badge.classList.add(placement === 'bottom-left' ? 't2-item-chance--bottom-left' : 't2-item-chance--top-right');
  if (interactive) badge.classList.add('t2-item-chance--interactive');
  return badge;
}
function createArtifactDropChanceBadge(value) {
  var badge = el('span', 't2-item-chance', value);
  badge.classList.add('t2-item-chance--artifact');
  return badge;
}
function fileCandidates(name) {
  var raw=String(name||'').trim();
  if(/^https?:\/\//i.test(raw))return [raw];
  var clean = raw.replace(/^(Файл|File):/i, '').trim().replace(/ /g, '_');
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

function installGraphiteHoverStyles(){ /* static CSS moved to MediaWiki:InterMap.css */ }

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
/* Stage 10.7: bounded in-memory LRU caches for reusable map assets and Wiki data. */
function hcmCacheGet(cache,key){
  if(!cache||!Object.prototype.hasOwnProperty.call(cache,key))return undefined;
  var value=cache[key];delete cache[key];cache[key]=value;return value;
}
function hcmCacheSet(cache,key,value,maxEntries){
  if(!cache)return value;
  if(Object.prototype.hasOwnProperty.call(cache,key))delete cache[key];
  cache[key]=value;
  var limit=Math.max(1,Number(maxEntries)||64),keys=Object.keys(cache);
  while(keys.length>limit){delete cache[keys.shift()];}
  return value;
}
var HCM_CATEGORY_ICON_DATA_CACHE=Object.create(null);
var HCM_CATEGORY_ICON_DATA_CACHE_MAX=128;
function normalizeCategoryIcon(img) {
  if (!img || img.dataset.hcmNormalized === '1') return;
  img.addEventListener('load', function normalizeOnce() {
    if (img.dataset.hcmNormalized === '1') return;
    img.dataset.hcmNormalized = '1';
    try {
      var originalSrc=img.currentSrc||img.src||'';
      var cachedIcon=hcmCacheGet(HCM_CATEGORY_ICON_DATA_CACHE,originalSrc);
      if(cachedIcon){img.src=cachedIcon;return;}
      var w = img.naturalWidth || 0, h = img.naturalHeight || 0;
      if (!w || !h) return;
      var source = document.createElement('canvas');
      source.width = w; source.height = h;
      var sctx = source.getContext('2d', { willReadFrequently: true });
      sctx.drawImage(img, 0, 0, w, h);
      var pixels = sctx.getImageData(0, 0, w, h).data;
      var minX=w, minY=h, maxX=-1, maxY=-1;
      for (var y=0; y<h; y++) {
        for (var x=0; x<w; x++) {
          if (pixels[(y*w+x)*4+3] > 16) {
            if (x<minX) minX=x;
            if (x>maxX) maxX=x;
            if (y<minY) minY=y;
            if (y>maxY) maxY=y;
          }
        }
      }
      if (maxX < minX || maxY < minY) return;
      var cropW=maxX-minX+1, cropH=maxY-minY+1;
      var output=document.createElement('canvas');
      output.width=29; output.height=29;
      var ctx=output.getContext('2d');
      var scale=Math.min(25/cropW,25/cropH);
      var drawW=cropW*scale, drawH=cropH*scale;
      ctx.drawImage(img,minX,minY,cropW,cropH,(29-drawW)/2,(29-drawH)/2,drawW,drawH);
      var normalizedData=output.toDataURL('image/png');
      hcmCacheSet(HCM_CATEGORY_ICON_DATA_CACHE,originalSrc,normalizedData,HCM_CATEGORY_ICON_DATA_CACHE_MAX);
      img.src=normalizedData;
    } catch (e) {
      /* If the image cannot be canvas-processed, retain the original icon. */
    }
  }, { once: true });
}

function setFile(img, name, fallback) {
  var urls=fileCandidates(name), i=0;
  img.onerror=function(){i++;if(i<urls.length)img.src=urls[i];else{img.hidden=true;if(fallback)fallback();}};
  if(urls.length)img.src=urls[0];else{img.hidden=true;if(fallback)fallback();}
}
/* Photo-only resolver: resolve local Wiki files to their final image URL and preload
   off-DOM before revealing the target. This prevents broken-image flashes while the
   Wiki API / CDN request is pending. Item/category/faction icons still use setFile(). */
/* Shared Wiki API GET cache. Successful responses are cached briefly in memory;
   concurrent identical requests share one Promise. Failed requests are never cached. */
var HCM_API_RESPONSE_CACHE=Object.create(null);
var HCM_API_RESPONSE_PENDING=Object.create(null);
var HCM_API_RESPONSE_CACHE_MAX=80;
function hcmApiStableKey(params){
  var ordered={};Object.keys(params||{}).sort().forEach(function(key){ordered[key]=params[key];});
  return JSON.stringify(ordered);
}
function hcmApiGetCached(params,ttl){
  if(!window.mw||!mw.Api)return Promise.reject(new Error('MediaWiki API is unavailable'));
  var key=hcmApiStableKey(params),now=Date.now(),cached=HCM_API_RESPONSE_CACHE[key];
  if(cached&&cached.expiresAt>now)return Promise.resolve(cached.value);
  if(cached)delete HCM_API_RESPONSE_CACHE[key];
  if(HCM_API_RESPONSE_PENDING[key])return HCM_API_RESPONSE_PENDING[key];
  var duration=Number(ttl);
  if(!isFinite(duration)||duration<0){
    duration=params&&params.action==='parse'?120000:90000;
  }
  var request;
  try{request=new mw.Api().get(params);}catch(error){return Promise.reject(error);}
  HCM_API_RESPONSE_PENDING[key]=Promise.resolve(request).then(function(value){
    if(duration>0){
      HCM_API_RESPONSE_CACHE[key]={value:value,expiresAt:Date.now()+duration};
      var keys=Object.keys(HCM_API_RESPONSE_CACHE);
      if(keys.length>HCM_API_RESPONSE_CACHE_MAX){
        keys.sort(function(a,b){return HCM_API_RESPONSE_CACHE[a].expiresAt-HCM_API_RESPONSE_CACHE[b].expiresAt;});
        while(keys.length>HCM_API_RESPONSE_CACHE_MAX){delete HCM_API_RESPONSE_CACHE[keys.shift()];}
      }
    }
    return value;
  }).then(function(value){delete HCM_API_RESPONSE_PENDING[key];return value;},function(error){delete HCM_API_RESPONSE_PENDING[key];throw error;});
  return HCM_API_RESPONSE_PENDING[key];
}
var HCM_PHOTO_URL_CACHE=Object.create(null);
var HCM_PHOTO_URL_PENDING=Object.create(null);
function photoFileTitle(raw){return String(raw||'').replace(/^(Файл|File):/i,'').trim().replace(/_/g,' ');}
function resolvePhotoUrl(raw){
  raw=String(raw||'').trim();
  if(/^https?:\/\//i.test(raw))return Promise.resolve(raw);
  var title=photoFileTitle(raw);
  if(!title)return Promise.resolve('');
  var cachedPhotoUrl=hcmCacheGet(HCM_PHOTO_URL_CACHE,title);if(cachedPhotoUrl)return Promise.resolve(cachedPhotoUrl);
  if(HCM_PHOTO_URL_PENDING[title])return HCM_PHOTO_URL_PENDING[title];
  var request=Promise.resolve('');
  if(window.mw&&mw.Api){
    try{
      request=hcmApiGetCached({
        action:'query',titles:'File:'+title,prop:'imageinfo',iiprop:'url',format:'json',formatversion:2
      }).then(function(result){
        var pages=result&&result.query&&result.query.pages;
        var page=Array.isArray(pages)?pages[0]:(pages&&pages[Object.keys(pages)[0]]);
        var url=page&&page.imageinfo&&page.imageinfo[0]&&page.imageinfo[0].url;
        if(url)hcmCacheSet(HCM_PHOTO_URL_CACHE,title,url,256);
        return url||'';
      }).catch(function(){return '';});
    }catch(error){request=Promise.resolve('');}
  }
  HCM_PHOTO_URL_PENDING[title]=request.then(function(url){delete HCM_PHOTO_URL_PENDING[title];return url;});
  return HCM_PHOTO_URL_PENDING[title];
}
function setPhotoFile(img,name,fallback,onReady){
  var raw=String(name||'').trim();
  var token=(img.__hcmPhotoToken||0)+1;img.__hcmPhotoToken=token;
  img.classList.add('hcm-photo-loading');img.classList.remove('hcm-photo-loaded');
  img.hidden=true;
  img.style.setProperty('display','none','important');
  img.style.setProperty('visibility','hidden','important');
  img.style.setProperty('opacity','0','important');
  img.removeAttribute('src');
  if(!raw){
    img.classList.remove('hcm-photo-loading');
    if(fallback)fallback();
    return;
  }
  img.loading='eager';
  img.decoding='async';
  function reveal(){
    if(img.__hcmPhotoToken!==token)return;
    img.hidden=false;
    img.style.removeProperty('display');
    img.style.removeProperty('visibility');
    img.style.removeProperty('opacity');
    img.classList.remove('hcm-photo-loading');
    img.classList.add('hcm-photo-loaded');
    if(typeof onReady==='function')onReady(img);
  }
  function fail(){
    if(img.__hcmPhotoToken!==token)return;
    img.classList.remove('hcm-photo-loading','hcm-photo-loaded');
    img.removeAttribute('src');
    img.hidden=true;
    img.style.setProperty('display','none','important');
    img.style.setProperty('visibility','hidden','important');
    img.style.setProperty('opacity','0','important');
    if(fallback)fallback();
  }
  resolvePhotoUrl(raw).then(function(primary){
    if(img.__hcmPhotoToken!==token)return;
    var candidates=[];
    function push(url){if(url&&candidates.indexOf(url)===-1)candidates.push(url);}
    push(primary);fileCandidates(raw).forEach(push);
    var index=0;
    function tryCandidate(){
      if(img.__hcmPhotoToken!==token)return;
      if(index>=candidates.length){fail();return;}
      var url=candidates[index++],probe=new Image(),settled=false;
      probe.onload=function(){
        if(settled)return;settled=true;
        if(img.__hcmPhotoToken!==token)return;
        img.onload=reveal;
        img.onerror=tryCandidate;
        img.src=url;
        if(img.complete&&img.naturalWidth>0)reveal();
      };
      probe.onerror=function(){if(settled)return;settled=true;tryCandidate();};
      probe.src=url;
      if(probe.complete){if(probe.naturalWidth>0)probe.onload();else probe.onerror();}
    }
    tryCandidate();
  }).catch(fail);
}

function setStashPhotoPlaceholder(node,frame,visible){
  if(!node)return;
  var show=!!visible;
  node.hidden=!show;
  node.classList.toggle('is-visible',show);
  node.classList.toggle('is-hidden',!show);
  if(frame)frame.classList.toggle('hcm-stash-photo-frame--empty',show);
}

/* Keep stash tooltip category labels independent from init()'s local helpers.
   arrangeStashItems() is declared at module scope, so it cannot call the
   itemCategoryLabel() helper declared inside init(). */
function stashItemCategoryLabel(value){
  var key=String(value||'').trim().toUpperCase().replace(/[\s-]+/g,'_');
  var labels={
    OTHER:'Прочее',WEAPON:'Оружие',WEAPONS:'Оружие',GUN:'Оружие',
    AMMO:'Боеприпасы',AMMUNITION:'Боеприпасы',
    OUTFIT:'Броня',OUTFITS:'Броня',ARMOUR:'Броня',ARMOR:'Броня',
    HELMET:'Шлемы',HELMETS:'Шлемы',DETECTOR:'Детекторы',DETECTORS:'Детекторы',
    ARTIFACT:'Артефакты',ARTIFACTS:'Артефакты',ARTEFACT:'Артефакты',ARTEFACTS:'Артефакты',
    CONSUMABLE:'Расходники',CONSUMABLES:'Расходники',SUPPLY:'Провизия',SUPPLIES:'Провизия',
    MEDICAL:'Медикаменты',MEDICINE:'Медикаменты',MEDICAMENT:'Медикаменты',
    ADDON:'Модули',ADDONS:'Модули',MODULE:'Модули',MODULES:'Модули',ATTACHMENT:'Модули',ATTACHMENTS:'Модули',
    QUEST_ITEM:'Квестовые предметы',QUEST_ITEMS:'Квестовые предметы',
    GADGET:'Снаряжение',GADGETS:'Снаряжение',TOOL:'Инструменты',TOOLS:'Инструменты',INSTRUMENT:'Инструменты',INSTRUMENTS:'Инструменты'
  };
  return labels[key]||String(value||'').trim();
}

function arrangeStashItems(box,catalog){
  if(!box || box.dataset.hcmStashArranged==='1')return;
  /* Inventory content may be assembled before mounting. Resolve its hover host lazily. */
  function getStashHoverHost(){
    return (box.closest&&(
      box.closest('.hcm-stash-inventory')||
      box.closest('.hcm-popup-content--stash-inventory')||
      box.closest('.hcm-popup-content--anomaly-inventory')||
      box.closest('.hcm-supply-inventory')
    ))||box;
  }
  var content=box.querySelector('.mw-parser-output')||box;
  var items=Array.prototype.slice.call(content.querySelectorAll(':scope > .item'));
  if(!items.length){items=Array.prototype.slice.call(content.querySelectorAll('.item')).filter(function(item){return !item.parentElement.closest('.item');});}
  if(!items.length)return;
  catalog=catalog||{};
  var showChancePlaceholder=!!(box.closest&&box.closest('.hcm-popup-content--anomaly-inventory'));
  function parseObject(value){if(!value)return null;if(typeof value==='object')return value;try{return JSON.parse(value);}catch(e){return null;}}
  function readData(item,name){
    var nodes=[item,item.querySelector('.item__main'),item.querySelector('.item__body'),item.querySelector('a[title],a[aria-label],a')].filter(Boolean);
    var raw=null;
    for(var i=0;i<nodes.length&&!raw;i++){
      var n=nodes[i];raw=n.getAttribute('data-item-data')||n.getAttribute('data-data')||n.getAttribute('data-item-database');
      if(raw){var parsed=parseObject(raw);if(parsed&&typeof parsed==='object')return parsed;}
    }
    var ref='';
    nodes.forEach(function(n){if(!ref)ref=n.getAttribute('data-item-id')||n.getAttribute('data-id')||n.getAttribute('data-section')||n.getAttribute('data-item-name')||n.getAttribute('data-item')||'';});
    var keys=Object.keys(catalog||{});
    function norm(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();}
    var needles=[ref,name].map(norm).filter(Boolean);
    for(var ni=0;ni<needles.length;ni++){var needle=needles[ni];if(catalog[ref])return catalog[ref];if(catalog[needle])return catalog[needle];
      for(var k=0;k<keys.length;k++){var d=catalog[keys[k]]||{};var ids=[keys[k],d.id,d.itemId,d.item_id,d.section,d.name,d.title,d.displayName,d.link].concat(Array.isArray(d.aliases)?d.aliases:[]);if(ids.some(function(v){return norm(v)===needle;}))return d;}}
    return {};
  }
  var grid=el('div','hcm-stash-grid');
  grid.style.setProperty('--hcm-stash-slots',String(Math.max(15,items.length)));
  grid.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';grid.style.gridAutoRows='110px';grid.style.gridAutoFlow='row';
  items.forEach(function(item){
    var itemImage=item.querySelector('img'),itemLink=item.querySelector('a[title],a[aria-label],a');
    var itemName=(itemLink&&(itemLink.getAttribute('title')||itemLink.getAttribute('aria-label')))||(itemImage&&(itemImage.getAttribute('alt')||itemImage.getAttribute('title')))||item.getAttribute('data-name')||'';
    itemName=String(itemName||'').replace(/\s+/g,' ').trim();
    var data=readData(item,itemName);itemName=String(data.name||data.title||data.displayName||itemName||'Предмет').trim();
    var tile=el('div','hcm-stash-grid-item t2-item');tile.tabIndex=0;tile.setAttribute('role','button');tile.setAttribute('aria-label',itemName);tile.setAttribute('aria-pressed','false');
    tile.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();grid.querySelectorAll('.hcm-stash-grid-item.is-selected').forEach(function(active){active.classList.remove('is-selected');active.setAttribute('aria-pressed','false');});tile.classList.add('is-selected');tile.setAttribute('aria-pressed','true');});
    tile.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tile.click();}});
    var qtyNode=item.querySelector('.item__label,.item__superimposed');var qtyText=qtyNode?String(qtyNode.textContent||'').trim():'';
    if(qtyText){qtyText=qtyText.replace(/^x(?=\d)/i,'×');if(!/^×/.test(qtyText))qtyText='×'+qtyText;tile.appendChild(el('span','t2-item-qty',qtyText));}
    var chanceRaw=item.getAttribute('data-spawn-chance');
    if(chanceRaw!==null&&chanceRaw!==''){
      var chanceValue=Math.max(0,Math.min(1,Number(chanceRaw)));
      var chanceContext=box.closest&&box.closest('.hcm-popup-content--anomaly-inventory')?'Шанс появления в аномалии':(box.closest&&box.closest('.hcm-supply-inventory')?'Шанс появления в ящике снабжения':'Шанс появления в контейнере');
      tile.appendChild(createStashChanceBadge(Math.round(chanceValue*100)+'%','top-right',chanceContext,true));
    }else if(showChancePlaceholder){
      var unknownChance=el('span','t2-item-chance','—');
      unknownChance.title='Шанс выпадения не указан';
      unknownChance.classList.add('t2-item-chance--unknown');
      tile.appendChild(unknownChance);
    }
    var supplyParam=item.getAttribute('data-supply-param');if(supplyParam!==null&&supplyParam!==''){var supplyParamNumber=Number(supplyParam),supplyParamText=(isFinite(supplyParamNumber)&&supplyParamNumber>=0&&supplyParamNumber<=1)?(Math.round(supplyParamNumber*100)+'%'):String(supplyParam);var paramBadge=el('span','t2-item-chance',supplyParamText);paramBadge.setAttribute('data-xrmpe-chance-context','Шанс появления в ящике снабжения');paramBadge.removeAttribute('title');paramBadge.classList.add('t2-item-chance--supply-param');tile.appendChild(paramBadge);}
    item.parentNode.removeChild(item);tile.appendChild(item);
    tile.appendChild(el('span','t2-item-name',itemName));
    function showStashItemHover(){
      var shell=getStashHoverHost();if(!shell)return;
      /* Re-resolve at hover time: the wiki API catalog may finish loading after
         the popup was opened. Match display names, Module:Item/data aliases and IDs. */
      data=readData(item,itemName);
      if(!data||!Object.keys(data).length){var lookup=String(itemName||'').trim().toLowerCase();if(catalog[lookup])data=catalog[lookup];}
      itemName=String(data.name||data.title||data.displayName||itemName||'Предмет').trim();
      /* Render outside popup/inventory ancestors: several of them use overflow:hidden,
         which clips absolutely positioned descendants regardless of z-index. */
      var tip=document.getElementById('xrmpe-stash-item-tooltip');
      if(!tip){tip=el('div','hcm-stash-hover-tooltip t2-tooltip');tip.id='xrmpe-stash-item-tooltip';tip.setAttribute('aria-hidden','true');(document.body||document.documentElement).appendChild(tip);}
      tip.innerHTML='';
      var image=item.querySelector('img'),imageSrc=(data.image||data.icon_file||data.iconFile||data.icon||data.img||'');
      var hero=el('div','t2-tooltip-hero');if(image){var clone=el('img','t2-tooltip-image');clone.src=image.currentSrc||image.src;clone.alt='';hero.appendChild(clone);}else if(imageSrc){var clone2=el('img','t2-tooltip-image');clone2.alt='';setFile(clone2,imageSrc);hero.appendChild(clone2);}tip.appendChild(hero);
      var titleRow=el('div','t2-tooltip-title-row');titleRow.appendChild(el('div','t2-tooltip-name',itemName));
      var price=data.base_price!==undefined?data.base_price:(data.basePrice!==undefined?data.basePrice:(data.price!==undefined?data.price:null));
      if(price!==null&&price!==undefined&&price!=='')titleRow.appendChild(el('div','t2-tooltip-price',Number(price).toLocaleString('ru-RU')+' ₽'));tip.appendChild(titleRow);
      var categoryRef=data.itemId||data.item_id||data.id||data.section||item.getAttribute('data-item-id')||item.getAttribute('data-id')||itemName;
      var canonicalCategoryRecord=findCatalogRecord(categoryRef)||{};
      var itemCategory=String(data.category||data.itemCategory||canonicalCategoryRecord.category||canonicalCategoryRecord.itemCategory||'').toUpperCase();
      var itemType=String(data.type||data.item_type||canonicalCategoryRecord.type||canonicalCategoryRecord.itemType||'').toUpperCase();
      var typeLabel=stashItemCategoryLabel(itemCategory);if(!typeLabel||typeLabel===itemCategory)typeLabel=stashItemCategoryLabel(itemType);
      /* Resolve the category from the canonical item catalog when the wiki item
         wrapper contains only an ID/name; include the general weapon category. */
      if(typeLabel)tip.appendChild(el('div','t2-tooltip-type',typeLabel));
      function listValues(value){if(value===undefined||value===null||value==='')return [];if(Array.isArray(value))return value;if(typeof value==='string')return value.split(/[;,]+/).map(function(x){return x.trim();}).filter(Boolean);return [value];}
      function findCatalogRecord(ref){
        if(ref&&typeof ref==='object')return ref;
        var key=String(ref||'').trim();if(!key)return null;
        var direct=catalog[key]||catalog[key.toLowerCase()];if(direct)return direct;
        var needle=key.toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();
        var keys=Object.keys(catalog||{});
        for(var ci=0;ci<keys.length;ci++){
          var candidate=catalog[keys[ci]]||{};
          var ids=[keys[ci],candidate.id,candidate.itemId,candidate.item_id,candidate.section,candidate.name,candidate.title,candidate.link].concat(Array.isArray(candidate.aliases)?candidate.aliases:[]);
          if(ids.some(function(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”"']/g,'').replace(/[\s\u00a0]+/g,' ').trim()===needle;}))return candidate;
        }
        return null;
      }
      var desc=data.description||data.description_ru||data.descriptionRu||data.desc||data.text||'';if(desc)tip.appendChild(el('div','t2-tooltip-description',String(desc).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()));
      var ammoRefs=data.compatible_ammo||data.compatibleAmmo||data.compatible_ammunition||data.compatibleAmmunition||data.compatible_ammo_ids||data.compatibleAmmoIds||[];
      var ammoItems=[];
      listValues(ammoRefs).forEach(function(ref){var resolved=findCatalogRecord(ref);if(resolved&&(resolved.name||resolved.title))ammoItems.push(resolved);});
      /* Older records may only expose ammunition.type_and_caliber display names. */
      var ammunition=data.ammunition||data.ammo||{};
      var caliberNames=listValues(ammunition.type_and_caliber||ammunition.typeAndCaliber||data.ammo_caliber||data.ammoCaliber||data.caliber||data.calibre||data.cartridge||[]);
      if(!ammoItems.length&&caliberNames.length){caliberNames.forEach(function(name){var resolved=findCatalogRecord(name);ammoItems.push(resolved||{name:String(name)});});}
      var ammoSeen={};ammoItems=ammoItems.filter(function(a){var key=String(a.id||a.itemId||a.item_id||a.name||a.title||'').toLowerCase();if(!key||ammoSeen[key])return false;ammoSeen[key]=true;return true;});
      if(ammoItems.length){
        var ammoSec=el('div','t2-tooltip-section');
        ammoSec.appendChild(el('div','t2-tooltip-label','Используемые патроны'));
        var ammoList=el('div','t2-tooltip-ammo-list');
        ammoItems.forEach(function(a){var row=el('div','t2-tooltip-ammo');var icon=a.image||a.icon_file||a.iconFile||a.icon||a.img||'';if(icon){var ai=el('img','');ai.alt='';setFile(ai,icon);row.appendChild(ai);}row.appendChild(el('span','',a.name||a.title||'Патроны'));ammoList.appendChild(row);});
        ammoSec.appendChild(ammoList);tip.appendChild(ammoSec);
      }
      var meta=[];if(data.weight!==undefined&&data.weight!==null&&data.weight!=='')meta.push('Вес: '+String(data.weight));
      var addons=data.compatible_attachments||data.compatibleAttachments||data.compatible_addons||data.compatibleAddons||[];
      if(typeof addons==='string')addons=addons.split(/[;,]+/).map(function(x){return x.trim();}).filter(Boolean);
      if(Array.isArray(addons)&&addons.length){
        var sec=el('div','t2-tooltip-section t2-tooltip-module-section');
        sec.appendChild(el('div','t2-tooltip-label','Совместимые модули'));
        var moduleList=el('div','t2-tooltip-module-list');
        addons.forEach(function(v){
          var ref=typeof v==='string'?v:(v.id||v.item_id||v.itemId||v.section||v.name||v.title||'');
          var moduleData=(typeof v==='object'&&v)?v:(catalog[ref]||catalog[String(ref).toLowerCase()]||{});
          if(!moduleData.name&&!moduleData.title&&ref){
            var refLower=String(ref).toLowerCase();
            Object.keys(catalog||{}).some(function(key){var candidate=catalog[key]||{};var ids=[key,candidate.id,candidate.itemId,candidate.item_id,candidate.section,candidate.name,candidate.title];if(ids.some(function(x){return String(x||'').toLowerCase()===refLower;})){moduleData=candidate;return true;}return false;});
          }
          var row=el('div','t2-tooltip-module');
          var moduleIcon=moduleData.image||moduleData.icon_file||moduleData.iconFile||moduleData.icon||moduleData.img||'';
          if(moduleIcon){var moduleImg=el('img','');moduleImg.alt='';setFile(moduleImg,moduleIcon);row.appendChild(moduleImg);}
          row.appendChild(el('span','',moduleData.name||moduleData.title||(typeof v==='string'?v:ref)));
          moduleList.appendChild(row);
        });
        if(moduleList.childNodes.length){sec.appendChild(moduleList);tip.appendChild(sec);}
      }
      if(meta.length){var bottom=el('div','t2-tooltip-bottom');bottom.appendChild(el('span','',meta.join('  ·  ')));tip.appendChild(bottom);}
      var tr=tile.getBoundingClientRect(),vw=Math.max(document.documentElement.clientWidth,window.innerWidth||0),vh=Math.max(document.documentElement.clientHeight,window.innerHeight||0);
      tip.style.width=Math.max(220,Math.min(366,vw-24))+'px';tip.style.left='8px';tip.style.top='8px';tip.classList.add('is-visible');tip.setAttribute('aria-hidden','false');
      var tw=tip.offsetWidth,th=tip.offsetHeight,left=tr.right+12;if(left+tw>vw-8)left=tr.left-tw-12;left=Math.max(8,Math.min(vw-tw-8,left));
      var top=tr.top;if(top+th>vh-8)top=vh-th-8;top=Math.max(8,Math.min(vh-th-8,top));
      tip.style.left=Math.round(left)+'px';tip.style.top=Math.round(top)+'px';
    }
    function hideStashItemHover(){var tip=document.getElementById('xrmpe-stash-item-tooltip');if(tip){tip.classList.remove('is-visible');tip.setAttribute('aria-hidden','true');}}
    tile.addEventListener('mouseenter',function(){xrmpePlaySound('hover');showStashItemHover();});tile.addEventListener('mouseleave',hideStashItemHover);tile.addEventListener('focus',showStashItemHover);tile.addEventListener('blur',hideStashItemHover);tile.addEventListener('click',function(){xrmpePlaySound('select');});
    grid.appendChild(tile);
  });
  for(var i=items.length;i<15;i++)grid.appendChild(el('div','hcm-stash-grid-item t2-item hcm-stash-grid-item--empty'));
  var hr=content.querySelector('hr');if(hr){var anchor=hr;while(anchor.nextSibling&&anchor.nextSibling.nodeType===3&&!anchor.nextSibling.textContent.trim())anchor=anchor.nextSibling;if(anchor.parentNode)anchor.parentNode.insertBefore(grid,anchor.nextSibling);}else content.appendChild(grid);
  box.dataset.hcmStashArranged='1';box.dataset.hcmStashItemCount=String(items.length);
}

function installXrmpeChanceHover(root){
  if(!root || root.dataset.xrmpeChanceHoverInstalled==='1')return;
  root.dataset.xrmpeChanceHoverInstalled='1';
  var activeBadge=null;
  function tooltip(){
    var node=document.getElementById('xrmpe-global-chance-hover');
    if(!node){
      node=el('div','xrmpe-global-chance-hover');
      node.id='xrmpe-global-chance-hover';
      node.setAttribute('role','tooltip');
      node.setAttribute('aria-hidden','true');
      document.body.appendChild(node);
    }
    return node;
  }
  function hide(){
    var node=document.getElementById('xrmpe-global-chance-hover');
    if(node){node.classList.remove('is-visible');node.setAttribute('aria-hidden','true');}
    activeBadge=null;
  }
  function show(badge){
    if(!badge)return;
    activeBadge=badge;
    var node=tooltip();
    node.textContent='';
    var heading=el('div','',badge.getAttribute('data-xrmpe-chance-context')||'Шанс появления предмета');
    heading.className='xrmpe-global-chance-hover__heading';
    var detail=el('div','xrmpe-global-chance-hover__detail','Вероятность появления предмета: '+String(badge.textContent||'').trim());
    node.appendChild(heading);node.appendChild(detail);
    node.classList.add('is-visible');node.setAttribute('aria-hidden','false');
    var rect=badge.getBoundingClientRect(),width=node.offsetWidth,height=node.offsetHeight;
    var left=rect.right+10;if(left+width>window.innerWidth-10)left=rect.left-width-10;
    left=Math.max(10,Math.min(window.innerWidth-width-10,left));
    var top=rect.top+(rect.height-height)/2;
    top=Math.max(10,Math.min(window.innerHeight-height-10,top));
    node.style.left=Math.round(left)+'px';node.style.top=Math.round(top)+'px';
  }
  function findBadge(target){return target&&target.closest?target.closest('.t2-item-chance[data-xrmpe-chance-context]'):null;}
  root.addEventListener('pointerover',function(event){
    var badge=findBadge(event.target);
    if(!badge || (event.relatedTarget && badge.contains(event.relatedTarget)))return;
    show(badge);
  });
  root.addEventListener('pointerout',function(event){
    var badge=findBadge(event.target);
    if(!badge || (event.relatedTarget && badge.contains(event.relatedTarget)))return;
    hide();
  });
  root.addEventListener('focusin',function(event){var badge=findBadge(event.target);if(badge)show(badge);});
  root.addEventListener('focusout',function(event){var badge=findBadge(event.target);if(badge)hide();});
}

function ensureStashInventoryStyles(){ /* static CSS moved to MediaWiki:InterMap.css */ }

function ensureAnomalyInventoryStyles(){ /* static CSS moved to MediaWiki:InterMap.css */ }

/* Stage 11: release observers owned by transient popup/pin DOM before it is rebuilt or hidden. */
function disconnectXrmpeTransientObservers(node){
  if(!node||node.nodeType!==1)return;
  var observerProps=['__hcmQuestHeadingObserver','__hcmImageObserver','__hcmStashCountObserver','__hcmAxisObserver'];
  function disconnect(target){
    observerProps.forEach(function(prop){
      var observer=target[prop];
      if(observer&&typeof observer.disconnect==='function')observer.disconnect();
      if(observer)target[prop]=null;
    });
  }
  disconnect(node);
  if(node.querySelectorAll)node.querySelectorAll('*').forEach(disconnect);
}

function formatCharacterQuestHeadings(descriptionNode){
  if(!descriptionNode)return;
  var editSelector='.mw-editsection,.mw-editsection-like,.editsection,a[href*="action=edit"],a[title*="Редактировать"],a[title*="Edit"]';
  function cleanEditControls(scope){
    if(!scope||!scope.querySelectorAll)return;
    scope.querySelectorAll(editSelector).forEach(function(control){control.remove();});
  }
  function normalizedText(node){
    if(!node)return '';
    var headline=node.querySelector&&node.querySelector('.mw-headline');
    var text=headline?headline.textContent:node.textContent;
    return String(text||'').replace(/\[[^\]]*править[^\]]*\]/ig,'').replace(/\s+/g,' ').trim();
  }
  function apply(){
    var candidates=descriptionNode.querySelectorAll('.mw-heading,h1,h2,h3,h4,h5,h6,.mw-headline');
    candidates.forEach(function(candidate){
      var label=normalizedText(candidate);
      if(!/^задания$/i.test(label))return;
      var wrapper=candidate.closest&&candidate.closest('.mw-heading');
      var heading=candidate.matches&&candidate.matches('h1,h2,h3,h4,h5,h6')?candidate:(wrapper&&wrapper.querySelector('h1,h2,h3,h4,h5,h6'));
      if(!heading&&candidate.classList&&candidate.classList.contains('mw-headline'))heading=candidate.closest('h1,h2,h3,h4,h5,h6');
      if(!heading)return;
      heading.classList.add('hcm-character-quest-heading');
      if(wrapper)wrapper.classList.add('hcm-character-quest-heading-wrap');
      /* MediaWiki may place edit controls inside the heading or beside it in its wrapper. */
      cleanEditControls(heading);
      if(wrapper)cleanEditControls(wrapper);
      /* Older parser skins sometimes put the edit link next to the heading without .mw-heading. */
      if(!wrapper){
        [heading.previousElementSibling,heading.nextElementSibling].forEach(function(sibling){
          if(!sibling)return;
          if(sibling.matches&&sibling.matches(editSelector)){sibling.remove();return;}
          if(sibling.querySelectorAll)sibling.querySelectorAll(editSelector).forEach(function(control){control.remove();});
        });
      }
    });
  }
  apply();
  if(window.MutationObserver&&!descriptionNode.__hcmQuestHeadingObserver){
    var observer=new MutationObserver(apply);
    observer.observe(descriptionNode,{childList:true,subtree:true});
    descriptionNode.__hcmQuestHeadingObserver=observer;
  }
}

function parseDescription(raw, stashMode, catalog) {
  var box=el('div','hcm-description'+(stashMode?' hcm-description--stash':'')), text=String(raw||'');
  if (!text.trim()) return box;
  if (window.mw && mw.Api && /\{\{/.test(text)) {
    /* Build a useful local fallback immediately. The API parse may be slow or fail;
       stash inventory must not remain blank while waiting for the server. */
    var fallback=text.replace(/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,'$1 ×$2').replace(/\{\{[^}]+\}\}/g,'');
    if(stashMode){
      var localItems=[],itemRe=/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,itemMatch;
      while((itemMatch=itemRe.exec(text))){
        var itemId=String(itemMatch[1]||'').trim(),qty=String(itemMatch[2]||'').trim();
        if(!itemId)continue;
        var rec=(catalog&& (catalog[itemId]||catalog[itemId.toLowerCase()]))||{};
        var itemNode=el('div','item');itemNode.setAttribute('data-item-id',itemId);itemNode.setAttribute('data-id',itemId);
        var itemName=String(rec.name||rec.title||itemId);
        itemNode.setAttribute('data-name',itemName);
        var icon=rec.icon_file||rec.iconFile||rec.image||rec.icon||'';
        if(icon){var itemImg=el('img','');itemImg.alt=itemName;setFile(itemImg,icon);itemNode.appendChild(itemImg);}
        if(qty){var qtyNode=el('span','item__label','×'+qty);itemNode.appendChild(qtyNode);}
        localItems.push(itemNode);
      }
      if(localItems.length){
        var localWrap=el('div','mw-parser-output');
        localItems.forEach(function(node){localWrap.appendChild(node);});
        box.appendChild(localWrap);arrangeStashItems(box,catalog);
      }else box.textContent=fallback;
    }else box.textContent=fallback;
    var parseRequest=hcmApiGetCached({action:'parse',text:text,contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'});
    parseRequest.then(function(r){
      if(!r||!r.parse||!r.parse.text)return;
      var d=new DOMParser().parseFromString(r.parse.text,'text/html');
      d.querySelectorAll('script,iframe,object,embed,form').forEach(function(x){x.remove();});
      d.body.querySelectorAll('*').forEach(function(x){Array.prototype.slice.call(x.attributes).forEach(function(a){if(/^on/i.test(a.name)||((a.name==='href'||a.name==='src')&&/^javascript:/i.test(a.value)))x.removeAttribute(a.name);});});
      box.innerHTML=d.body.innerHTML;if(stashMode){arrangeStashItems(box,catalog);}
    }).catch(function(err){
      if(window.console&&console.warn)console.warn('[XRMPE] Stash description parse failed; local inventory fallback kept',err);
    });
  } else {
    var re=/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,last=0,m;
    while((m=re.exec(text))){if(m.index>last)box.appendChild(document.createTextNode(text.slice(last,m.index)));var chip=el('span','hcm-item-chip',m[1].trim());if(m[2])chip.appendChild(el('small','', ' ×'+m[2].trim()));box.appendChild(chip);last=re.lastIndex;}
    if(last<text.length)box.appendChild(document.createTextNode(text.slice(last)));
    if(stashMode)arrangeStashItems(box,catalog);
  }
  return box;

}
/* XRMPE page-refresh startup loader. Scoped to one uniquely named overlay so it cannot
   collide with marker, popup, inventory or editor styles. */
function ensureMapStartupLoaderStyles(){ /* static CSS moved to MediaWiki:InterMap.css */ }
function createMapStartupLoader(root){
  ensureMapStartupLoaderStyles();
  var overlay=document.createElement('div');
  overlay.className='xrmpe-map-startup-loader';
  overlay.setAttribute('role','status');
  overlay.setAttribute('aria-live','polite');
  overlay.setAttribute('aria-label','Загрузка интерактивной карты');
  var content=document.createElement('div');content.className='xrmpe-map-startup-loader__content';
  var mark=document.createElement('div');mark.className='xrmpe-map-startup-loader__mark';
  var cross=document.createElement('span');cross.className='xrmpe-map-startup-loader__cross';mark.appendChild(cross);
  var title=document.createElement('div');title.className='xrmpe-map-startup-loader__title';title.textContent='ЗАГРУЗКА КАРТЫ';
  var subtitle=document.createElement('div');subtitle.className='xrmpe-map-startup-loader__subtitle';subtitle.textContent='ПОДГОТОВКА ЛОКАЦИИ И ОБЪЕКТОВ';
  var track=document.createElement('div');track.className='xrmpe-map-startup-loader__track';
  var foot=document.createElement('div');foot.className='xrmpe-map-startup-loader__foot';foot.textContent='';
  content.appendChild(mark);content.appendChild(title);content.appendChild(subtitle);content.appendChild(track);content.appendChild(foot);overlay.appendChild(content);
  root.appendChild(overlay);
  var closed=false;
  return function(){
    if(closed)return;closed=true;
    overlay.classList.add('is-leaving');
    window.setTimeout(function(){if(overlay.parentNode)overlay.parentNode.removeChild(overlay);},320);
  };
}
function waitForStartupImages(app,finish){
  var images=Array.prototype.slice.call(app.querySelectorAll('img')).filter(function(img){return !!(img.getAttribute('src')||img.currentSrc);});
  if(!images.length){window.requestAnimationFrame(function(){window.requestAnimationFrame(finish);});return;}
  var remaining=images.length,completed=false;
  var hardStop=window.setTimeout(done,12000);
  function done(){
    if(completed)return;completed=true;window.clearTimeout(hardStop);
    window.requestAnimationFrame(function(){window.requestAnimationFrame(finish);});
  }
  function settled(){remaining--;if(remaining<=0)done();}
  function watch(img){
    var finished=false;
    function end(){if(finished)return;finished=true;settled();}
    function check(){
      if(finished)return;
      if(img.hidden||!img.getAttribute('src')){end();return;}
      if(img.complete){if(img.naturalWidth>0){end();return;}window.setTimeout(check,45);return;}
      img.addEventListener('load',end,{once:true});
      img.addEventListener('error',function(){window.setTimeout(check,0);},{once:true});
    }
    check();
  }
  images.forEach(watch);
}

function init(root) {
  if(root.dataset.hcmReady)return;
  installXrmpeChanceHover(root);
  var dataNode=root.querySelector('.xw-map-data');if(!dataNode)return;
  var data;try{data=readConfig(dataNode);dataNode.hidden=true;dataNode.setAttribute('aria-hidden','true');}catch(e){root.innerHTML='<div class="hcm-load-error">FIELD ATLAS: не удалось прочитать JSON конфигурацию карты.<br><small>Проверьте содержимое блока .xw-map-data.</small></div>';return;}
  /* Stage 10.5: keep page-level listeners and observers owned by this map instance. */
  var lifecycleCleanups=[];
  var lifecycleDisposed=false;
  var mapResizeObserver=null;
  var fitFrame=0;
  var linkedFocusFrame=0;
  function trackLifecycleCleanup(cleanup){if(typeof cleanup==='function')lifecycleCleanups.push(cleanup);return cleanup;}
  function listenLifecycle(target,type,handler,options){
    target.addEventListener(type,handler,options);
    trackLifecycleCleanup(function(){target.removeEventListener(type,handler,options);});
  }
  function disposeMapLifecycle(){
    if(lifecycleDisposed)return;
    lifecycleDisposed=true;
    if(fitFrame)window.cancelAnimationFrame(fitFrame);
    if(linkedFocusFrame)window.cancelAnimationFrame(linkedFocusFrame);
    if(typeof cancelZoomAnimation==='function')cancelZoomAnimation();
    if(dragFrame){window.cancelAnimationFrame(dragFrame);dragFrame=0;}
    drag=null;dragPoint=null;
    if(mapResizeObserver){mapResizeObserver.disconnect();mapResizeObserver=null;}
    for(var cleanupIndex=lifecycleCleanups.length-1;cleanupIndex>=0;cleanupIndex--){
      try{lifecycleCleanups[cleanupIndex]();}catch(cleanupError){}
    }
    lifecycleCleanups.length=0;
    if(root.__hcmDispose===disposeMapLifecycle)delete root.__hcmDispose;
    if(root.__hcmLifecycleObserver){root.__hcmLifecycleObserver.disconnect();delete root.__hcmLifecycleObserver;}
    if(root.__hcmEditorContext)delete root.__hcmEditorContext;
  }
  root.__hcmDispose=disposeMapLifecycle;
  if(window.MutationObserver&&document.documentElement){
    var rootLifecycleObserver=new MutationObserver(function(){if(!root.isConnected)disposeMapLifecycle();});
    root.__hcmLifecycleObserver=rootLifecycleObserver;
    rootLifecycleObserver.observe(document.documentElement,{childList:true,subtree:true});
  }
  var hideStartupLoader=createMapStartupLoader(root);
  var itemCatalog={};
  var itemCatalogNode=root.querySelector('#xrmpe-item-database');
  if(itemCatalogNode){try{itemCatalog=JSON.parse(itemCatalogNode.getAttribute('data-json')||'{}')||{};}catch(itemDbError){itemCatalog={};}}
  /* Shared display labels for canonical item categories and item types.
     Keep source values (for example OTHER) unchanged in Module:Item/data. */
  function itemCategoryLabel(value){
    var key=String(value||'').trim().toUpperCase().replace(/[\s-]+/g,'_');
    var labels={
      OTHER:'Прочее',WEAPON:'Оружие',WEAPONS:'Оружие',GUN:'Оружие',
      AMMO:'Боеприпасы',AMMUNITION:'Боеприпасы',
      OUTFIT:'Броня',OUTFITS:'Броня',ARMOUR:'Броня',ARMOR:'Броня',
      HELMET:'Шлемы',HELMETS:'Шлемы',DETECTOR:'Детекторы',DETECTORS:'Детекторы',
      ARTIFACT:'Артефакты',ARTIFACTS:'Артефакты',ARTEFACT:'Артефакты',ARTEFACTS:'Артефакты',
      CONSUMABLE:'Расходники',CONSUMABLES:'Расходники',SUPPLY:'Провизия',SUPPLIES:'Провизия',
      MEDICAL:'Медикаменты',MEDICINE:'Медикаменты',MEDICAMENT:'Медикаменты',
      ADDON:'Модули',ADDONS:'Модули',MODULE:'Модули',MODULES:'Модули',ATTACHMENT:'Модули',ATTACHMENTS:'Модули',
      QUEST_ITEM:'Квестовые предметы',QUEST_ITEMS:'Квестовые предметы',
      GADGET:'Снаряжение',GADGETS:'Снаряжение',TOOL:'Инструменты',TOOLS:'Инструменты',INSTRUMENT:'Инструменты',INSTRUMENTS:'Инструменты'
    };
    return labels[key]||String(value||'').trim();
  }
  /* Load the canonical wiki item database when it is not embedded in the map.
     The catalog object is mutated in place so already-created stash tiles can
     resolve their item records on the next hover without rebuilding the map. */
  function parseItemDataModule(source){
    var out={},re=/data\[['"]([^'"]+)['"]\]\s*=\s*\{/g,m;
    function unquote(v){return String(v||'').replace(/\\n/g,' ').replace(/\\'/g,"'").replace(/\\\"/g,'"').trim();}
    function stringField(block,key){var rx=new RegExp('(?:^|[,\\n])\\s*'+key+'\\s*=\\s*([\"\'])(.*?)\\1','s'),z=rx.exec(block);return z?unquote(z[2]):'';}
    function listField(block,key){var rx=new RegExp('(?:^|\\n)\\s*'+key+'\\s*=\\s*\\{([\\s\\S]*?)\\}','m'),z=rx.exec(block);if(!z)return [];var vals=[],itemRe=/['"]((?:\\.|[^'"\\])*)['"]/g,q;while((q=itemRe.exec(z[1])))vals.push(unquote(q[1]));return vals;}
    while((m=re.exec(source))){var start=re.lastIndex,depth=1,quote='',esc=false,i=start;for(;i<source.length&&depth;i++){var ch=source[i];if(quote){if(esc)esc=false;else if(ch==='\\')esc=true;else if(ch===quote)quote='';continue;}if(ch==="'"||ch==='"'){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}')depth--;}var b=source.slice(start,i-1),id=m[1];
      var rec={id:id,name:stringField(b,'name'),weight:stringField(b,'weight'),description:stringField(b,'description'),base_price:(/\bbase_price\s*=\s*(\d+(?:\.\d+)?)/.exec(b)||[])[1],icon_file:stringField(b,'icon_file')||stringField(b,'icon'),category:stringField(b,'category'),type:stringField(b,'type'),aliases:listField(b,'aliases'),link:stringField(b,'link'),compatible_attachments:listField(b,'compatible_attachments')};
      rec.compatible_ammo=listField(b,'compatible_ammo');
      var ammoBlock=/\bammunition\s*=\s*\{([\s\S]*?)\n\s*\}/.exec(b);if(ammoBlock){var calib=/type_and_caliber\s*=\s*\{([\s\S]*?)\}/.exec(ammoBlock[1]);if(calib){rec.ammo_caliber=(calib[1].match(/['"]((?:\\.|[^'"\\])*)['"]/g)||[]).map(function(x){return unquote(x.slice(1,-1));});}}
      if(rec.base_price!==undefined)rec.base_price=Number(rec.base_price);if(rec.ammo_caliber&&rec.ammo_caliber.length===1)rec.ammo_caliber=rec.ammo_caliber[0];
      out[id]=rec;[id,rec.name,rec.link].concat(rec.aliases).forEach(function(alias){if(alias)out[String(alias).trim().toLowerCase()]=rec;});re.lastIndex=i;
    }
    return out;
  }
  /* Resolve every item reference through the single canonical Module:Item/data catalog.
     References may be canonical IDs or legacy display names / aliases. */
  function findCanonicalItemRecord(ref){
    var key=String(ref||'').trim();if(!key)return {};
    var direct=itemCatalog[key]||itemCatalog[key.toLowerCase()];if(direct)return direct;
    function norm(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();}
    var needle=norm(key);if(!needle)return {};
    var keys=Object.keys(itemCatalog||{});
    for(var i=0;i<keys.length;i++){
      var record=itemCatalog[keys[i]]||{};
      var values=[keys[i],record.id,record.itemId,record.item_id,record.name,record.title,record.link].concat(Array.isArray(record.aliases)?record.aliases:[]);
      if(values.some(function(value){return norm(value)===needle;}))return record;
    }
    return {};
  }
  var itemCatalogLoadStarted=false,itemCatalogLoadPromise=null;
  function loadCanonicalItemCatalog(){
    if(itemCatalogLoadStarted)return itemCatalogLoadPromise||Promise.resolve(itemCatalog);
    if(!window.mw||!mw.Api)return Promise.resolve(itemCatalog);itemCatalogLoadStarted=true;
    itemCatalogLoadPromise=hcmApiGetCached({action:'query',prop:'revisions',titles:'Module:Item/data',rvprop:'content',rvslots:'main',format:'json',formatversion:2}).then(function(r){
      var page=r&&r.query&&r.query.pages&&r.query.pages[0],rev=page&&page.revisions&&page.revisions[0],src=rev&&(rev.slots&&rev.slots.main&&(rev.slots.main.content||rev.slots.main['*'])||rev.content||rev['*']);
      if(typeof src!=='string')throw new Error('Module:Item/data content is unavailable');
      var parsed=parseItemDataModule(src);Object.keys(parsed).forEach(function(k){itemCatalog[k]=parsed[k];});
      /* Resolve item images for stash grids that were rendered before Module:Item/data finished loading. */
      root.querySelectorAll('.hcm-popup-content--stash-inventory .hcm-stash-grid-item .item').forEach(function(node){if(node.querySelector('img'))return;var ref=node.getAttribute('data-item-id')||node.getAttribute('data-id')||'',name=node.getAttribute('data-name')||'';var rec=itemCatalog[ref]||itemCatalog[String(ref).toLowerCase()]||itemCatalog[String(name).toLowerCase()]||{};if(!Object.keys(rec).length){var needle=String(name||ref).toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();Object.keys(itemCatalog).some(function(key){var x=itemCatalog[key]||{},vals=[key,x.id,x.name,x.title,x.link].concat(Array.isArray(x.aliases)?x.aliases:[]);if(vals.some(function(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim()===needle;})){rec=x;return true;}return false;});}var icon=rec.icon_file||rec.iconFile||rec.image||rec.icon||rec.img||'';if(icon){var im=el('img','');im.alt=String(rec.name||name||ref);setFile(im,icon);node.insertBefore(im,node.firstChild);}});
      root.dataset.hcmItemCatalogLoaded=String(Object.keys(parsed).length);
      if(selected&&!popup.hidden){window.requestAnimationFrame(function(){if(selected&&!popup.hidden)openMarker(selected);});}
    }).catch(function(err){root.dataset.hcmItemCatalogError=String(err&&err.message||err);if(window.console&&console.warn)console.warn('[XRMPE] Item database could not be loaded',err);return itemCatalog;});
    return itemCatalogLoadPromise;
  }
  /* Canonical item data is intentionally lazy: ordinary map startup does not need
     the full Module:Item/data request. Inventory/supply views request it on demand. */
  if(!data||!Array.isArray(data.markers))return;
  /* Old map pages may still contain legacy category ids. Normalize them before rendering. */
  var CATEGORY_ID_ALIASES={item_box:'storage_crate',loot_chest:'storage_crate',storage_crate:'storage_crate'};
  data.markers.forEach(function(marker){var id=String(marker&&marker.categoryId||'').toLowerCase();if(CATEGORY_ID_ALIASES[id])marker.categoryId=CATEGORY_ID_ALIASES[id];});
  var cats=window.XRMPE_MAP_CATEGORY_DEFS;
  if(!Array.isArray(cats)){cats=XRMPE_SHARED_CATEGORY_DEFS;window.XRMPE_MAP_CATEGORY_DEFS=cats;}
  data.categories=cats;
  var SUPPLY_PROFILES=[
    {id:'df_catacomb',name:'Катакомбы',aliases:['катакомбы','catacomb','catacombs']},
    {id:'df_baryer',name:'Барьер',aliases:['барьер','baryer','barrier']},
    {id:'df_derevnya',name:'Деревня',aliases:['деревня','derevnya','village']},
    {id:'df_lesopilka',name:'Лесопилка',aliases:['лесопилка','lesopilka','sawmill']},
    {id:'df_polygon',name:'Полигон',aliases:['полигон','polygon']},
    {id:'df_prost_anom',name:'Пространственная аномалия',aliases:['пространственная аномалия','prost_anom','space anomaly','spatial anomaly']}
  ];
  function normSupplyIdentity(value){return String(value||'').toLowerCase().replace(/ё/g,'е').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();}
  function resolveMapSupplyProfile(){
    var explicit=String(data.supplyProfile||'').trim();
    if(explicit&&SUPPLY_PROFILES.some(function(p){return p.id===explicit;}))return explicit;
    var candidates=[data.title,data.introPage,data.mapImage,window.mw&&mw.config&&mw.config.get('wgPageName')].map(normSupplyIdentity).filter(Boolean);
    for(var pi=0;pi<SUPPLY_PROFILES.length;pi++){
      var profile=SUPPLY_PROFILES[pi],aliases=[profile.id,profile.name].concat(profile.aliases).map(normSupplyIdentity);
      for(var ci=0;ci<candidates.length;ci++){
        if(aliases.some(function(alias){return candidates[ci]===alias||candidates[ci].indexOf(alias)>=0;}))return profile.id;
      }
    }
    return '';
  }
  var knownCategoryIds=cats.map(function(c){return String(c.id);});
  data.markers.forEach(function(marker){
    if(marker.categoryId===undefined||marker.categoryId===null)return;
    if(knownCategoryIds.indexOf(String(marker.categoryId))>=0)return;
    var inferredName=marker.categoryName||marker.category||String(marker.categoryId);
    cats.push({id:marker.categoryId,name:String(inferredName),icon:marker.categoryIcon||''});
    knownCategoryIds.push(String(marker.categoryId));
  });
  data.categories=cats;
  window.XRMPE_MAP_CATEGORY_DEFS=cats;
  root.dataset.hcmReady='1';
  trackLifecycleCleanup(function(){delete root.dataset.hcmReady;});
  /* Move the map root out of Fandom's article/header stacking contexts.
     A high z-index alone cannot escape a transformed/isolated parent. */
  var originalParent=root.parentNode, originalNext=root.nextSibling, placeholder=document.createComment('XRMPE map position');
  if(originalParent) originalParent.insertBefore(placeholder,root);
  if (root.parentNode !== document.body) document.body.appendChild(root);
  root.classList.add('hcm-map-root-portal');
  var markers=data.markers, mapId=(data.mapImage||'map').replace(/[^\w-]/g,'_');
  var requestedMarkerId='';try{requestedMarkerId=new URL(window.location.href).searchParams.get('marker')||'';}catch(markerUrlError){}
  var linkedMarker=null;
  if(requestedMarkerId){
    var linkedMatches=markers.filter(function(m){return m&&m.id!==undefined&&m.id!==null&&String(m.id)===String(requestedMarkerId);});
    if(linkedMatches.length===1)linkedMarker=linkedMatches[0];
    else if(linkedMatches.length>1&&window.console&&console.warn)console.warn('[XRMPE] Marker link ID is ambiguous:',requestedMarkerId);
  }
  var storeKey='xrmpe-mapgenie-progress-'+mapId, favKey='xrmpe-mapgenie-favorites-'+mapId;
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){return {};}}
  var found=read(storeKey), favorites=read(favKey), active={}, collapsedGroups={}, query='', scale=0.56, tx=0, ty=0, drag=null, dragFrame=0, dragPoint=null, selected=null, hasInitialFit=false, focusedMarker=null, isExpanded=true, pinNodes=[], zoomFrame=0, zoomTarget=null;
  var viewKey='xrmpe-mapgenie-view-'+mapId, panelKey='xrmpe-hybrid-panels-'+mapId;
  var savedPanels={};try{savedPanels=JSON.parse(localStorage.getItem(panelKey)||'{}')||{};}catch(e){}
  scale=0.62;tx=0;ty=0;
  function saveView(){try{localStorage.setItem(viewKey,JSON.stringify({scale:scale,tx:tx,ty:ty}));}catch(e){}}
  cats.forEach(function(c){active[String(c.id)]=true;});
  try{var savedActive=JSON.parse(localStorage.getItem('xrmpe-mapgenie-filters-'+mapId)||'null');if(savedActive)cats.forEach(function(c){if(typeof savedActive[c.id]==='boolean')active[c.id]=savedActive[c.id];});}catch(e){}
  /* A direct marker link must make its own category visible, without hiding other markers. */
  if(linkedMarker)active[String(linkedMarker.categoryId)]=true;
  function saveFilters(){try{localStorage.setItem('xrmpe-mapgenie-filters-'+mapId,JSON.stringify(active));}catch(e){}}

  var app=el('div','hcm-shell');
  var toggleList=el('button','hcm-control','☷');toggleList.type='button';toggleList.title='Скрыть навигацию';

  var sidebar=el('aside','hcm-sidebar');
  var panel=el('div','hcm-panel');
  var topBrand=el('div','hcm-topbar-brand');
  var topLogoLink=el('div','hcm-topbar-logo-wrap'+((data.logo||data.mapLogo||data.addonLogo||data.brandLogo)?' hcm-topbar-logo-wrap--banner':''));
  var defaultHcmLogo='https://static.wikia.nocookie.net/xrmpe/images/e/e6/Site-logo.png/revision/latest?cb=20250624211228&path-prefix=ru';
  var configuredLogo=data.logo||data.mapLogo||data.addonLogo||data.brandLogo||'';
  function resolveMapLogo(value){var raw=String(value||'').trim();if(!raw)return defaultHcmLogo;if(/^https?:\/\//i.test(raw)||/^data:image\//i.test(raw)||raw.charAt(0)==='/')return raw;var fileName=raw.replace(/^(?:Файл|File|Image|Изображение):/i,'').replace(/ /g,'_');if(window.mw&&mw.util&&mw.util.getUrl)return mw.util.getUrl('Special:FilePath/'+fileName);return '/wiki/Special:FilePath/'+encodeURIComponent(fileName);}
  var topLogo=el('img','hcm-topbar-logo'+(configuredLogo?' hcm-topbar-logo--banner':''));topLogo.src=resolveMapLogo(configuredLogo);topLogo.alt=configuredLogo?(data.logoAlt||data.title||'Логотип карты'):'xrMPE';topLogo.onerror=function(){if(topLogo.src!==defaultHcmLogo){topLogo.onerror=null;topLogo.classList.remove('hcm-topbar-logo--banner');topLogoLink.classList.remove('hcm-topbar-logo-wrap--banner');topLogo.src=defaultHcmLogo;}};topLogoLink.appendChild(topLogo);
  var introPage=data.introPage||data.infoPage||data.readMorePage||data.introUrl||'';
  if(introPage){var introButton=el('a','hcm-map-intro-button');introButton.href=/^https?:\/\//i.test(introPage)?introPage:((window.mw&&mw.util&&mw.util.getUrl)?mw.util.getUrl(introPage):('/wiki/'+encodeURIComponent(String(introPage).replace(/ /g,'_'))));introButton.target='_self';introButton.setAttribute('aria-label','Открыть материал ознакомления');introButton.appendChild(el('span','hcm-map-intro-button-label','ОЗНАКОМИТЬСЯ'));introButton.appendChild(el('span','hcm-map-intro-button-arrow','↗'));topLogoLink.appendChild(introButton);}
  topBrand.appendChild(topLogoLink);
  var topTitles=el('div','hcm-topbar-titles');topTitles.appendChild(el('div','hcm-topbar-caption','ИНТЕРАКТИВНАЯ КАРТА'));topTitles.appendChild(el('div','hcm-topbar-location',(data.title||data.location||'НАЗВАНИЕ ЛОКАЦИИ')));topLogoLink.appendChild(topTitles);
  // Map selector: the active title comes from the current map; defense pages are checked via MediaWiki API.
  var mapNav=el('div','hcm-map-nav');
  var currentMapName=String(data.title||data.location||data.mapName||'Интерактивная карта').trim();
  var mapNavToggle=el('button','hcm-map-nav-toggle');mapNavToggle.type='button';mapNavToggle.setAttribute('aria-expanded','false');
  mapNavToggle.appendChild(el('span','hcm-map-nav-toggle-label','ВЫБРАТЬ КАРТУ'));
  mapNavToggle.appendChild(el('strong','hcm-map-nav-current',currentMapName));
  mapNavToggle.appendChild(el('span','hcm-map-nav-chevron','⌄'));
  var mapNavMenu=el('div','hcm-map-nav-menu');mapNavMenu.hidden=true;
  var mapAddonItems=[
    {name:'Зимние истории',page:'Интерактивная карта: Зимние истории',mark:'❄︎'}
  ];
  var mapNavItems=[
    {name:'Деревня новичков',page:'Интерактивная карта: Деревня новичков'},
    {name:'Застава',page:'Интерактивная карта: Застава'},
    {name:'Барьер',page:'Интерактивная карта: Барьер'},
    {name:'Полигон',page:'Интерактивная карта: Полигон'},
    {name:'Пространственная аномалия',page:'Интерактивная карта: Пространственная аномалия'},
    {name:'Путепровод',page:'Интерактивная карта: Путепровод'},
    {name:'Лесопилка',page:'Интерактивная карта: Лесопилка'}
  ];
  function normMapTitle(value){return String(value||'').replace(/_/g,' ').replace(/\s+/g,' ').trim().toLowerCase();}
  var currentWikiPage=window.mw&&mw.config&&mw.config.get?String(mw.config.get('wgPageName')||'').replace(/_/g,' '):'';
  function isCurrentMapPage(item){var shortTitle=normMapTitle(currentMapName),shortName=normMapTitle(item.name),wikiTitle=normMapTitle(currentWikiPage),fullTitle=normMapTitle(item.page);return shortTitle===shortName||wikiTitle===fullTitle;}
  var currentDefenseItem=mapNavItems.find(isCurrentMapPage)||null;
  var currentAddonItem=mapAddonItems.find(isCurrentMapPage)||null;
  function renderMapNav(pageState){
    mapNavMenu.innerHTML='';
    var addonEntries=mapAddonItems.map(function(item){
      return {name:item.name,page:item.page,mark:item.mark,current:item===currentAddonItem,enabled:!!(pageState&&pageState[normMapTitle(item.page)])};
    });
    if(!currentDefenseItem&&!currentAddonItem)addonEntries.unshift({name:currentMapName,current:true});
    mapNavMenu.appendChild(mapNavGroup('АДДОНЫ',addonEntries));
    var defenseEntries=mapNavItems.map(function(item){
      return {name:item.name,page:item.page,current:item===currentDefenseItem,enabled:!!(pageState&&pageState[normMapTitle(item.page)])};
    });
    mapNavMenu.appendChild(mapNavGroup('ОБОРОНА',defenseEntries));
  }
  function mapNavGroup(label,items){
    var group=el('section','hcm-map-nav-group');group.appendChild(el('div','hcm-map-nav-group-title',label));
    var grid=el('div','hcm-map-nav-grid');
    items.forEach(function(item){var card,mark=String(item.mark||'⌖');
      if(item.current){card=el('div','hcm-map-nav-card is-current');card.appendChild(el('span','hcm-map-nav-card-mark',mark));card.appendChild(el('span','hcm-map-nav-card-name',item.name));card.appendChild(el('span','hcm-map-nav-card-state','ТЕКУЩАЯ'));}
      else if(item.enabled){card=el('a','hcm-map-nav-card');card.href=(window.mw&&mw.util&&mw.util.getUrl)?mw.util.getUrl(item.page):('/wiki/'+encodeURIComponent(item.page.replace(/ /g,'_')));card.appendChild(el('span','hcm-map-nav-card-mark',mark));card.appendChild(el('span','hcm-map-nav-card-name',item.name));}
      else{card=el('div','hcm-map-nav-card is-pending');card.setAttribute('aria-disabled','true');card.appendChild(el('span','hcm-map-nav-card-mark',mark));card.appendChild(el('span','hcm-map-nav-card-name',item.name));card.appendChild(el('span','hcm-map-nav-card-state','СКОРО'));}
      grid.appendChild(card);
    });
    group.appendChild(grid);return group;
  }
  renderMapNav(null);
  if(window.mw&&mw.Api){
    var navTitles=mapAddonItems.concat(mapNavItems).map(function(item){return item.page;});
    hcmApiGetCached({action:'query',titles:navTitles.join('|'),format:'json',formatversion:2}).then(function(result){
      var pages=result&&result.query&&result.query.pages||[],pageState={};
      pages.forEach(function(page){var exists=page&&page.missing===undefined;pageState[normMapTitle(page&&page.title)]=exists;});
      mapAddonItems.concat(mapNavItems).forEach(function(item){if(isCurrentMapPage(item))pageState[normMapTitle(item.page)]=true;});
      renderMapNav(pageState);
    }).catch(function(){renderMapNav({});});
  }
  mapNav.appendChild(mapNavToggle);mapNav.appendChild(mapNavMenu);topLogoLink.appendChild(mapNav);panel.appendChild(topBrand);
  mapNavToggle.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var open=mapNavMenu.hidden;mapNavMenu.hidden=!open;mapNav.classList.toggle('is-open',open);mapNavToggle.setAttribute('aria-expanded',open?'true':'false');});
  mapNavMenu.addEventListener('click',function(e){var link=e.target.closest('a.hcm-map-nav-card');if(link){mapNavMenu.hidden=true;mapNav.classList.remove('is-open');mapNavToggle.setAttribute('aria-expanded','false');}});
  listenLifecycle(document,'click',function(e){if(!mapNav.contains(e.target)){mapNavMenu.hidden=true;mapNav.classList.remove('is-open');mapNavToggle.setAttribute('aria-expanded','false');}});
  var tools=el('div','hcm-panel-tools');
  var showAll=el('button','hcm-tool-button','Включить все');showAll.type='button';
  var hideAll=el('button','hcm-tool-button','Отключить все');hideAll.type='button';
  tools.appendChild(showAll);tools.appendChild(hideAll);panel.appendChild(tools);
  var searchWrap=el('div','hcm-search-wrap');
  var search=el('input','hcm-search');search.type='search';search.placeholder='Поиск объектов…';search.setAttribute('aria-label','Поиск объектов');
  var searchBtn=el('button','hcm-search-btn','⌕');searchBtn.type='button';
  searchWrap.appendChild(search);searchWrap.appendChild(searchBtn);
  var categories=el('div','hcm-categories');panel.appendChild(categories);
  var research=el('section','hcm-progress');
  var researchHead=el('div','hcm-progress-head');researchHead.appendChild(el('span','','ИССЛЕДОВАНО'));var researchPct=el('strong','hcm-progress-percent','0%');researchHead.appendChild(researchPct);research.appendChild(researchHead);
  var researchTrack=el('div','hcm-progress-track');var researchFill=el('span','hcm-progress-fill');researchTrack.appendChild(researchFill);research.appendChild(researchTrack);
  var researchStats=el('div','hcm-progress-stats');var researchDone=el('span','','0 найдено');var researchTotal=el('span','',String(markers.length)+' объектов');researchStats.appendChild(researchDone);researchStats.appendChild(researchTotal);research.appendChild(researchStats);
  var close=el('button','hcm-sidebar-close','‹');close.type='button';close.setAttribute('aria-label','Свернуть навигацию');
  sidebar.appendChild(close);sidebar.appendChild(panel);

  var map=el('main','hcm-map');
  var viewport=el('div','hcm-viewport');viewport.appendChild(searchWrap);var sidebarToggle=el('button','hcm-sidebar-toggle','‹');sidebarToggle.type='button';sidebarToggle.title='Скрыть левую панель';sidebarToggle.setAttribute('aria-label','Скрыть левую панель');viewport.appendChild(sidebarToggle);var world=el('div','hcm-world');var image=el('img','hcm-map-image');image.alt='Карта локации';image.draggable=false;
  function syncMapBackdrop(){
    if(!image||!image.src)return;
    viewport.style.setProperty('--hcm-map-background','url("'+image.src.replace(/["\\]/g,'\\$&')+'")');
  }
  image.addEventListener('load',syncMapBackdrop);
  setFile(image,data.mapImage,function(){viewport.classList.add('hcm-image-error');});
  if(image.complete&&image.naturalWidth)syncMapBackdrop();
  world.appendChild(image);
  // Camp territories are rendered as circular zones, matching the S.T.A.L.K.E.R. 2 map style.
  // Centers are taken directly from each camp marker; radii are map-coordinate values.
  var campAreas=Array.isArray(data.campAreas)?data.campAreas.slice():[];
  var boundsW=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
  var boundsH=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
  var campAreaColors=data.campAreaColors&&typeof data.campAreaColors==='object'?data.campAreaColors:{};
  var campAreaRadii={
    '1':70,'2':37,'3':39,'5':70,'6':36,'7':35,'8':32,'9':31,
    '10':34,'11':33,'12':34,'13':34,'14':32,'15':33,'16':30,'17':30
  };
  if(!campAreas.length){
    (Array.isArray(markers)?markers:[]).forEach(function(m){
      if(!m||!/^camp_[12]$/.test(String(m.categoryId||''))||!Array.isArray(m.position)||m.position.length<2)return;
      var x=Number(m.position[0]),y=Number(m.position[1]);
      if(!isFinite(x)||!isFinite(y))return;
      var type=String(campAreaColors[String(m.id)]||((String(m.id)==='1'||String(m.id)==='5')?'yellow':'white')).toLowerCase()==='yellow'?'yellow':'white';
      var markerTitle=(m.popup&&m.popup.title)||m.title||'Зона лагеря';
      campAreas.push({id:'camp_area_'+String(m.id),markerId:String(m.id),name:markerTitle,type:type,shape:'circle',cx:x,cy:y,radius:Number(campAreaRadii[String(m.id)])||34});
    });
  }
  data.campAreas=campAreas;
  var campAreaSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  campAreaSvg.setAttribute('class','hcm-camp-areas');
  campAreaSvg.setAttribute('viewBox','0 0 '+boundsW+' '+boundsH);
  campAreaSvg.setAttribute('preserveAspectRatio','none');
  campAreaSvg.setAttribute('aria-label','Фоны лагерей');
  var campAreaNodes=[],activeCampAreaId='';
  function areaDash(style){return style==='dashed'?'8 5':style==='dotted'?'2 5':style==='dashdot'?'8 4 2 4':'';}
  function renderCampAreas(){
    while(campAreaSvg.firstChild)campAreaSvg.removeChild(campAreaSvg.firstChild);
    campAreaNodes=[];
    var editing=root.classList.contains('hcm-edit-mode');
    (Array.isArray(data.campAreas)?data.campAreas:[]).forEach(function(area){
      if(!area||!area.id)return;
      var shape=String(area.shape||'circle'),node;
      if(shape==='polygon'&&Array.isArray(area.points)&&area.points.length>=3){
        node=document.createElementNS('http://www.w3.org/2000/svg','polygon');
        node.setAttribute('points',area.points.map(function(pt){return Number(pt[0])+','+(boundsH-Number(pt[1]));}).join(' '));
      }else if(shape==='rect'){
        node=document.createElementNS('http://www.w3.org/2000/svg','rect');
        var w=Math.max(2,Number(area.width)||Number(area.radius)*2||68),h=Math.max(2,Number(area.height)||Number(area.radius)*2||68);
        node.setAttribute('x',(Number(area.cx)||0)-w/2);node.setAttribute('y',boundsH-(Number(area.cy)||0)-h/2);node.setAttribute('width',w);node.setAttribute('height',h);node.setAttribute('rx',Math.max(0,Number(area.cornerRadius)||0));
      }else if(shape==='ellipse'){
        node=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
        node.setAttribute('cx',Number(area.cx)||0);node.setAttribute('cy',boundsH-(Number(area.cy)||0));
        node.setAttribute('rx',Math.max(1,Number(area.radiusX)||Number(area.radius)||34));node.setAttribute('ry',Math.max(1,Number(area.radiusY)||Number(area.radius)||34));
      }else{
        shape='circle';node=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
        node.setAttribute('cx',Number(area.cx)||0);node.setAttribute('cy',boundsH-(Number(area.cy)||0));
        var r=Math.max(1,Number(area.radius)||34);node.setAttribute('data-radius',r);node.setAttribute('ry',r);
      }
      node.setAttribute('class','hcm-camp-area hcm-camp-area--'+(String(area.type).toLowerCase()==='yellow'?'yellow':'white'));
      node.dataset.markerId=String(area.markerId||'');node.dataset.areaId=String(area.id);var linkedMarker=(Array.isArray(markers)?markers:[]).find(function(m){return String(m.id)===String(area.markerId||'');});var displayName=area.name||(linkedMarker&&((linkedMarker.popup&&linkedMarker.popup.title)||linkedMarker.title))||'Зона лагеря';node.setAttribute('aria-label',String(displayName));
      var title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=String(displayName);node.appendChild(title);
      var fill=area.fill||(String(area.type).toLowerCase()==='yellow'?'rgba(219,151,31,.24)':'rgba(238,241,235,.105)');
      var stroke=area.stroke||(String(area.type).toLowerCase()==='yellow'?'rgba(231,164,37,.88)':'rgba(244,246,239,.68)');
      node.style.setProperty('fill',fill,'important');node.style.setProperty('stroke',stroke,'important');
      node.style.setProperty('fill-opacity',String(area.fillOpacity===undefined?1:Math.max(0,Math.min(1,Number(area.fillOpacity)||0))),'important');
      node.style.setProperty('stroke-opacity',String(area.strokeOpacity===undefined?1:Math.max(0,Math.min(1,Number(area.strokeOpacity)||0))),'important');
      node.style.setProperty('stroke-width',String(Math.max(.5,Math.min(12,Number(area.strokeWidth)||1.7))),'important');
      var dash=areaDash(area.strokeStyle);if(dash)node.style.setProperty('stroke-dasharray',dash,'important');
      node.style.pointerEvents='visiblePainted';
      campAreaSvg.appendChild(node);campAreaNodes.push(node);
      if(editing&&String(area.id)===activeCampAreaId&&shape==='polygon'&&Array.isArray(area.points)){area.points.forEach(function(pt,index){var handle=document.createElementNS('http://www.w3.org/2000/svg','circle');handle.setAttribute('cx',Number(pt[0]));handle.setAttribute('cy',boundsH-Number(pt[1]));handle.setAttribute('r','7');handle.setAttribute('class','hcm-camp-area-vertex');handle.setAttribute('data-area-id',String(area.id));handle.setAttribute('data-vertex-index',String(index));handle.style.pointerEvents='all';campAreaSvg.appendChild(handle);});}
    });
    syncCampAreaGeometry();
  }
  world.appendChild(campAreaSvg);
  /* Custom shapes are stored in data.areas and rendered in map coordinates. */
  if(!Array.isArray(data.areas))data.areas=[];
  var areaSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  areaSvg.setAttribute('class','hcm-area-layer');
  areaSvg.setAttribute('viewBox','0 0 '+boundsW+' '+boundsH);
  areaSvg.setAttribute('preserveAspectRatio','none');
  areaSvg.setAttribute('aria-label','Пользовательские области карты');
  world.appendChild(areaSvg);
  var activeAreaId='',areaDraft=null;
  var signalAreaHint=el('div','hcm-signal-area-hint');signalAreaHint.hidden=true;signalAreaHint.setAttribute('role','tooltip');signalAreaHint.setAttribute('aria-live','polite');
  var signalAreaHintTimer=0;
  function hideSignalAreaHint(){
    if(signalAreaHintTimer){window.clearTimeout(signalAreaHintTimer);signalAreaHintTimer=0;}
    signalAreaHint.classList.remove('is-visible');signalAreaHint.hidden=true;
  }
  function showSignalAreaHint(text,event,autoHide){
    if(!text||root.classList.contains('hcm-edit-mode'))return;
    signalAreaHint.textContent=text;signalAreaHint.hidden=false;signalAreaHint.classList.add('is-visible');
    var vr=viewport.getBoundingClientRect(),x=event&&isFinite(event.clientX)?event.clientX-vr.left:vr.width/2,y=event&&isFinite(event.clientY)?event.clientY-vr.top:vr.height/2;
    signalAreaHint.style.left='0px';signalAreaHint.style.top='0px';
    var w=signalAreaHint.offsetWidth,h=signalAreaHint.offsetHeight;
    var left=Math.max(10,Math.min(vr.width-w-10,x+14));
    var top=y+16;
    if(top+h>vr.height-10)top=y-h-14;
    top=Math.max(10,Math.min(vr.height-h-10,top));
    signalAreaHint.style.left=left+'px';signalAreaHint.style.top=top+'px';
    if(autoHide){if(signalAreaHintTimer)window.clearTimeout(signalAreaHintTimer);signalAreaHintTimer=window.setTimeout(hideSignalAreaHint,3600);}
  }
  function bindSignalAreaHint(node,area){
    var areaLabel=String(area&&(area.name||area.label||area.title||area.caption)||'').trim();
    var hintSource=area&&(area.hint||area.tooltip||area.description||area.helpText)||'';
    var signalIdentity=[area&&area.id,area&&area.name,area&&area.label,area&&area.title,area&&area.caption,area&&area.type,hintSource].join(' ');
    var isSignalArea=/сигнал|radio|signal/i.test(signalIdentity);
    if(!isSignalArea){var regularTitle=document.createElementNS('http://www.w3.org/2000/svg','title');regularTitle.textContent=areaLabel||'Область карты';node.appendChild(regularTitle);return;}
    var hintText=String(hintSource||areaLabel||'Область сигнала').trim();
    /* Signal areas use only the custom graphite hint, never a native SVG/browser title. */
    node.querySelectorAll('title').forEach(function(titleNode){titleNode.remove();});node.removeAttribute('title');
    node.classList.add('hcm-custom-area--signal');node.setAttribute('aria-label',hintText);node.setAttribute('tabindex','0');node.setAttribute('focusable','true');
    node.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch')showSignalAreaHint(hintText,e,false);});
    node.addEventListener('pointermove',function(e){if(e.pointerType!=='touch'&&!signalAreaHint.hidden)showSignalAreaHint(hintText,e,false);});
    node.addEventListener('pointerleave',hideSignalAreaHint);
    node.addEventListener('touchstart',function(e){var t=e.touches&&e.touches[0];if(t)showSignalAreaHint(hintText,{clientX:t.clientX,clientY:t.clientY},true);},{passive:true});
    node.addEventListener('focus',function(){var r=node.getBoundingClientRect();showSignalAreaHint(hintText,{clientX:r.left+r.width/2,clientY:r.top+r.height/2},false);});
    node.addEventListener('blur',hideSignalAreaHint);
  }
  function safeAreaColor(value,fallback){
    var color=String(value||'').trim();
    return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(color)?color:fallback;
  }
  function renderAreas(){
    while(areaSvg.firstChild)areaSvg.removeChild(areaSvg.firstChild);
    areaSvg.style.setProperty('pointer-events','none','important');
    var editingAreas=root.classList.contains('hcm-edit-mode');
    (Array.isArray(data.areas)?data.areas:[]).forEach(function(area){
      if(!area||!area.id)return;
      var shape=String(area.shape||'polygon'),node;
      if(shape==='circle'){
        node=document.createElementNS('http://www.w3.org/2000/svg','ellipse');node.setAttribute('cx',Number(area.cx)||0);node.setAttribute('cy',boundsH-(Number(area.cy)||0));var cr=Math.max(1,Number(area.radius)||40);node.setAttribute('data-radius',cr);node.setAttribute('ry',cr);
      }else if(shape==='ellipse'){
        node=document.createElementNS('http://www.w3.org/2000/svg','ellipse');node.setAttribute('cx',Number(area.cx)||0);node.setAttribute('cy',boundsH-(Number(area.cy)||0));node.setAttribute('rx',Math.max(1,Number(area.radiusX)||40));node.setAttribute('ry',Math.max(1,Number(area.radiusY)||25));
      }else if(shape==='rect'){
        node=document.createElementNS('http://www.w3.org/2000/svg','rect');var rw=Math.max(2,Number(area.width)||80),rh=Math.max(2,Number(area.height)||50);node.setAttribute('x',(Number(area.cx)||0)-rw/2);node.setAttribute('y',boundsH-(Number(area.cy)||0)-rh/2);node.setAttribute('width',rw);node.setAttribute('height',rh);node.setAttribute('rx',Math.max(0,Number(area.cornerRadius)||0));
      }else{
        if(!Array.isArray(area.points)||area.points.length<3)return;
        node=document.createElementNS('http://www.w3.org/2000/svg','polygon');node.setAttribute('points',area.points.map(function(pt){return Number(pt[0])+','+(boundsH-Number(pt[1]));}).join(' '));
      }
      node.setAttribute('class','hcm-custom-area'+(String(area.id)===activeAreaId?' is-selected':''));
      node.setAttribute('data-area-id',String(area.id));node.setAttribute('aria-label',String(area.name||'Область карты'));
      bindSignalAreaHint(node,area);
      node.style.setProperty('fill',safeAreaColor(area.fill,'#bd966c'),'important');
      node.style.setProperty('fill-opacity',String(area.fillOpacity===0?0:Math.max(0,Math.min(1,area.fillOpacity===undefined?.16:Number(area.fillOpacity)||0))),'important');
      node.style.setProperty('stroke',safeAreaColor(area.stroke,'#d6a584'),'important');
      node.style.setProperty('stroke-width',String(Math.max(1,Math.min(12,Number(area.strokeWidth)||2))),'important');
      node.style.setProperty('stroke-opacity',String(area.strokeOpacity===undefined?1:Math.max(0,Math.min(1,Number(area.strokeOpacity)||0))),'important');
      var dash=areaDash(area.strokeStyle);if(dash)node.style.setProperty('stroke-dasharray',dash,'important');
      node.style.setProperty('stroke-linejoin','round','important');node.style.pointerEvents='visiblePainted';
      areaSvg.appendChild(node);
      if(editingAreas&&String(area.id)===activeAreaId&&shape==='polygon'){
        area.points.forEach(function(point,index){var handle=document.createElementNS('http://www.w3.org/2000/svg','circle');handle.setAttribute('cx',Number(point[0]));handle.setAttribute('cy',boundsH-Number(point[1]));handle.setAttribute('r','7');handle.setAttribute('class','hcm-area-vertex');handle.style.pointerEvents='all';handle.setAttribute('data-area-id',String(area.id));handle.setAttribute('data-vertex-index',String(index));areaSvg.appendChild(handle);});
      }
    });
    var imageWidth=image.naturalWidth||boundsW,imageHeight=image.naturalHeight||boundsH,areaXComp=((imageHeight/boundsH)/(imageWidth/boundsW))||1;areaSvg.querySelectorAll('.hcm-custom-area[data-radius]').forEach(function(circleNode){var circleRadius=Number(circleNode.getAttribute('data-radius'))||0;circleNode.setAttribute('rx',circleRadius*areaXComp);});
    if(areaDraft&&areaDraft.length){var draft=document.createElementNS('http://www.w3.org/2000/svg',areaDraft.length>2?'polygon':'polyline');draft.setAttribute('points',areaDraft.map(function(pt){return Number(pt[0])+','+(boundsH-Number(pt[1]));}).join(' '));draft.setAttribute('class','hcm-area-draft');areaSvg.appendChild(draft);areaDraft.forEach(function(point){var dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('cx',Number(point[0]));dot.setAttribute('cy',boundsH-Number(point[1]));dot.setAttribute('r','4');dot.setAttribute('class','hcm-area-draft-point');areaSvg.appendChild(dot);});}
  }
  /* v1.5.29 — custom-area styles moved to InterMap.css (Stage 9.3). */
  renderAreas();
  /* Keep legacy circular camp backgrounds perfectly round despite map aspect ratio. */
  function syncCampAreaGeometry(){
    var iw=image.naturalWidth||boundsW,ih=image.naturalHeight||boundsH;
    var xComp=((ih/boundsH)/(iw/boundsW))||1;
    campAreaNodes.forEach(function(node){
      var r=Number(node.getAttribute('data-radius'))||0;
      if(r&&node.tagName.toLowerCase()==='ellipse')node.setAttribute('rx',r*xComp);
    });
  }
  image.addEventListener('load',syncCampAreaGeometry);
  function updateCampAreaSelection(marker){var markerId=marker?String(marker.id):'';campAreaNodes.forEach(function(node){node.classList.toggle('is-active',!!markerId&&node.dataset.markerId===markerId);});}
  renderCampAreas();
  var pinLayer=el('div','hcm-pin-layer');var teleportSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');teleportSvg.setAttribute('class','hcm-teleport-routes');teleportSvg.setAttribute('aria-hidden','true');pinLayer.appendChild(teleportSvg);viewport.appendChild(world);viewport.appendChild(pinLayer);viewport.appendChild(signalAreaHint);
  var controls=el('div','hcm-map-controls');[['+','Увеличить'],['−','Уменьшить'],['⌖','Сбросить масштаб']].forEach(function(a,i){var b=el('button','hcm-control',a[0]);b.type='button';b.title=a[1];b.dataset.action=String(i);controls.appendChild(b);});
  var soundToggle=el('button','hcm-control','♪');soundToggle.type='button';soundToggle.setAttribute('aria-label','Звуки интерфейса');soundToggle.title='Звуки интерфейса: включены';
  function readSoundEnabled(){try{return localStorage.getItem('xrmpe.sound.enabled')!=='0';}catch(soundStorageError){return true;}}
  function updateSoundToggle(){var engine=window.XRMPE_SoundEngine,enabled=engine&&typeof engine.isEnabled==='function'?engine.isEnabled():readSoundEnabled();soundToggle.textContent=enabled?'♪':'×';soundToggle.title=enabled?'Звуки интерфейса: включены':'Звуки интерфейса: выключены';soundToggle.setAttribute('aria-pressed',enabled?'true':'false');}
  soundToggle.addEventListener('click',function(event){event.preventDefault();event.stopPropagation();var engine=window.XRMPE_SoundEngine,enabled=engine&&typeof engine.isEnabled==='function'?engine.isEnabled():readSoundEnabled();if(engine&&typeof engine.setEnabled==='function'){engine.setEnabled(!enabled);}else{try{localStorage.setItem('xrmpe.sound.enabled',enabled?'0':'1');}catch(soundStorageError){}}updateSoundToggle();if(!enabled)xrmpePlaySound('click');});
  controls.appendChild(soundToggle);updateSoundToggle();
  listenLifecycle(window,'xrmpe:sound-engine-ready',updateSoundToggle);
  window.setTimeout(updateSoundToggle,250);
  viewport.appendChild(controls);
  controls.appendChild(toggleList);var zoomReadout=el('div','hcm-zoom-readout','100%');zoomReadout.setAttribute('aria-live','polite');viewport.appendChild(zoomReadout);
  var mapExpand=el('button','hcm-map-expand','Свернуть карту');mapExpand.type='button';viewport.appendChild(mapExpand);
  map.appendChild(viewport);

  var inspector=el('aside','hcm-inspector');
  var favoritesBox=el('section','hcm-favorites');var favoritesHead=el('div','hcm-inspector-head hcm-favorites-head');favoritesHead.appendChild(el('span','hcm-inspector-kicker','ПОЛЕВОЙ ЖУРНАЛ'));var favoritesCount=el('strong','hcm-checklist-count hcm-favorites-count','0');favoritesCount.setAttribute('aria-live','polite');favoritesHead.appendChild(favoritesCount);favoritesBox.appendChild(favoritesHead);favoritesBox.appendChild(research);var favoritesListHead=el('div','hcm-favorite-list-head');favoritesListHead.appendChild(el('span','','СОХРАНЁННЫЕ ОБЪЕКТЫ'));favoritesBox.appendChild(favoritesListHead);var favoritesList=el('div','hcm-favorite-list');favoritesBox.appendChild(favoritesList);inspector.appendChild(favoritesBox);

  var popup=el('div','hcm-popup');popup.hidden=true;var popupCard=el('div','hcm-popup-card');var popupClose=el('button','hcm-popup-close','×');popupClose.type='button';popupCard.appendChild(popupClose);var popupContent=el('div','hcm-popup-content');popupCard.appendChild(popupContent);popup.appendChild(popupCard);
  var itemModal=el('div','hcm-item-modal');itemModal.hidden=true;
  var itemModalCard=el('div','hcm-item-modal-card');
  var itemModalClose=el('button','hcm-item-modal-close','×');itemModalClose.type='button';itemModalClose.setAttribute('aria-label','Закрыть описание предмета');
  var itemModalBody=el('div','hcm-item-modal-body');
  itemModalCard.appendChild(itemModalClose);itemModalCard.appendChild(itemModalBody);itemModal.appendChild(itemModalCard);
  var itemModalRequest=0;
  var imageLightbox=el('div','xrmpe-hcm-image-lightbox');imageLightbox.hidden=true;imageLightbox.setAttribute('role','dialog');imageLightbox.setAttribute('aria-modal','true');imageLightbox.setAttribute('aria-label','Просмотр изображения');
  var imageLightboxFrame=el('div','xrmpe-hcm-image-lightbox-frame');
  var imageLightboxImage=el('img');imageLightboxImage.alt='';imageLightboxFrame.appendChild(imageLightboxImage);
  var imageLightboxClose=el('button','','×');imageLightboxClose.type='button';imageLightboxClose.setAttribute('aria-label','Закрыть изображение');imageLightbox.appendChild(imageLightboxFrame);imageLightbox.appendChild(imageLightboxClose);
  function closeImageLightbox(){
    if(imageLightbox.hidden)return;
    var closeToken=(imageLightboxImage.__hcmPhotoToken||0)+1;imageLightboxImage.__hcmPhotoToken=closeToken;
    imageLightbox.classList.remove('is-open','is-plain-photo');
    imageLightboxImage.hidden=true;imageLightboxImage.style.setProperty('display','none','important');
    window.setTimeout(function(){if(imageLightboxImage.__hcmPhotoToken!==closeToken)return;imageLightbox.hidden=true;imageLightboxImage.removeAttribute('src');},240);
  }
  function openImageLightbox(source,plainPhoto){
    if(!source)return;
    imageLightbox.classList.toggle('is-plain-photo',!!plainPhoto);
    imageLightbox.hidden=false;imageLightbox.classList.remove('is-open');
    setPhotoFile(imageLightboxImage,source,function(){imageLightboxImage.hidden=true;});
    window.requestAnimationFrame(function(){imageLightbox.classList.add('is-open');});
  }
  imageLightboxClose.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closeImageLightbox();});imageLightbox.addEventListener('click',function(e){if(e.target===imageLightbox)closeImageLightbox();});imageLightboxImage.addEventListener('click',function(e){e.stopPropagation();});
  function closeItemModal(){itemModal.hidden=true;itemModalBody.innerHTML='';popup.classList.remove('hcm-popup--with-item');}
  itemModalClose.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closeItemModal();});
  itemModal.addEventListener('click',function(e){if(e.target===itemModal)closeItemModal();});
  itemModalCard.addEventListener('click',function(e){e.stopPropagation();});

  // Drag floating information panels by their header; keep them inside the viewport.
  function enablePanelDrag(handle,panel,storageName){
    if(!handle||!panel||handle.getAttribute('data-drag-ready')==='1')return;
    handle.setAttribute('data-drag-ready','1');
    handle.classList.add('hcm-panel-drag-handle');
    var activeDrag=null;
    handle.addEventListener('pointerdown',function(e){
      if(e.button!==undefined&&e.button!==0)return;
      if(e.target.closest('button,a,input,textarea,select'))return;
      var rect=panel.getBoundingClientRect();
      activeDrag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,left:rect.left,top:rect.top};
      panel.style.setProperty('position','fixed','important');
      panel.style.setProperty('left',rect.left+'px','important');
      panel.style.setProperty('top',rect.top+'px','important');
      panel.style.setProperty('right','auto','important');
      panel.style.setProperty('bottom','auto','important');
      panel.style.setProperty('transform','none','important');
      panel.style.setProperty('margin','0','important');
      panel.style.setProperty('z-index','1000020','important');
      if(handle.setPointerCapture){try{handle.setPointerCapture(e.pointerId);}catch(ignore){}}
      panel.classList.add('is-panel-dragging');
      e.preventDefault();
    });
    handle.addEventListener('pointermove',function(e){
      if(!activeDrag||activeDrag.pointerId!==e.pointerId)return;
      var maxLeft=Math.max(0,window.innerWidth-panel.offsetWidth);
      var maxTop=Math.max(0,window.innerHeight-panel.offsetHeight);
      var nextLeft=Math.max(0,Math.min(maxLeft,activeDrag.left+e.clientX-activeDrag.startX));
      var nextTop=Math.max(0,Math.min(maxTop,activeDrag.top+e.clientY-activeDrag.startY));
      panel.style.setProperty('left',nextLeft+'px','important');
      panel.style.setProperty('top',nextTop+'px','important');
    });
    function finish(e){
      if(!activeDrag||e&&e.pointerId!==undefined&&activeDrag.pointerId!==e.pointerId)return;
      activeDrag=null;panel.classList.remove('is-panel-dragging');
    }
    handle.addEventListener('pointerup',finish);
    handle.addEventListener('pointercancel',finish);
    handle.addEventListener('lostpointercapture',finish);
  }
  enablePanelDrag(itemModalCard.querySelector('.hcm-item-modal-heading'),itemModalCard,'item-database');
  listenLifecycle(document,'keydown',function(e){if(e.key==='Escape'&&!itemModal.hidden)closeItemModal();});
  function itemPageTitle(anchor){
    var t=anchor.getAttribute('title')||anchor.getAttribute('data-page-title')||'';
    if(!t&&anchor.href){try{var u=new URL(anchor.href,window.location.href);t=u.pathname.split('/').pop();t=decodeURIComponent(t).replace(/_/g,' ');}catch(err){}}
    return String(t||'').replace(/_/g,' ').trim();
  }
  function itemIcon(kind){
    var paths={
      weight:'<path d="M12 3v3m-5 0h10l2 14H5L7 6Z"/><path d="M9 10h6"/>',
      price:'<path d="M12 2v20m5-16H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6"/>',
      ammo:'<path d="M8 3h8v18H8z"/><path d="M8 7h8m-8 10h8"/>',
      damage:'<path d="m13 2-3 8h6l-7 12 2-9H6l7-11Z"/>',
      handling:'<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="16" r="2"/>',
      accuracy:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
      rate:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
      range:'<path d="M3 12h18m-6-6 6 6-6 6"/><path d="M3 6v12"/>',
      spec:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-4-4h8"/>'
    };
    var wrap=el('span','hcm-item-icon');
    wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(paths[kind]||paths.spec)+'</svg>';
    return wrap;
  }

  function openItemDetail(anchor){
    var pageTitle=itemPageTitle(anchor);if(!pageTitle)return;
    var request=++itemModalRequest;
    itemModalBody.innerHTML='';
    var itemNode=anchor.closest('.item__main')||anchor.closest('.item');
    var database=null;
    if(itemNode){
      var databaseRaw=itemNode.getAttribute('data-item-database');
      if(databaseRaw){try{database=JSON.parse(databaseRaw);}catch(parseError){database=null;}}
    }
    var head=el('div','hcm-item-modal-heading');
    head.appendChild(el('div','hcm-item-modal-eyebrow',database&&database.category?itemCategoryLabel(database.category):'ITEM DATABASE'));
    head.appendChild(el('h2','hcm-item-modal-title',pageTitle));
    itemModalBody.appendChild(head);
    enablePanelDrag(head,itemModalCard,'item-database');
    var summary=el('div','hcm-item-modal-summary');
    var imageWrap=el('div','hcm-item-modal-image-wrap');
    var sourceImage=anchor.querySelector('img');
    if(sourceImage){var imageClone=el('img','hcm-item-modal-image');imageClone.src=sourceImage.currentSrc||sourceImage.src;imageClone.alt=pageTitle;imageWrap.appendChild(imageClone);}
    else imageWrap.appendChild(el('div','hcm-item-modal-image-placeholder','NO IMAGE'));
    var description=el('div','hcm-item-modal-description',database&&database.description?database.description:'Загрузка описания предмета…');
    summary.appendChild(imageWrap);summary.appendChild(description);itemModalBody.appendChild(summary);

    if(database){
      var meta=el('div','hcm-item-modal-meta');
      var metaItems=[];
      if(database.weight)metaItems.push({icon:'weight',value:String(database.weight).replace(/кг/ig,'КГ').toUpperCase()});
      if(database.price!==undefined&&database.price!==null)metaItems.push({icon:'price',value:Number(database.price).toLocaleString('ru-RU')+' ₽'});
      if(Array.isArray(database.ammunition)&&database.ammunition.length)metaItems.push({icon:'ammo',value:database.ammunition.join(', ').toUpperCase()});
      metaItems.forEach(function(item,index){
        if(index)meta.appendChild(el('span','hcm-item-modal-meta-separator','│'));
        var entry=el('span','hcm-item-modal-meta-item');
        entry.appendChild(itemIcon(item.icon));
        entry.appendChild(el('span','',item.value));
        meta.appendChild(entry);
      });
      if(metaItems.length)itemModalBody.appendChild(meta);

      var specs=el('section','hcm-item-modal-specs');
      specs.appendChild(el('h3','','FIGURES'));
      if(Array.isArray(database.figures)&&database.figures.length){
        var visualStats=el('div','hcm-item-modal-stat-list');
        var detailStats=el('div','hcm-item-modal-detail-grid');
        var statConfig={
          'Урон':{icon:'damage',visual:true},
          'Удобство':{icon:'handling',visual:true},
          'Точность':{icon:'accuracy',visual:true},
          'Скорострельность':{icon:'rate',visual:false},
          'Дальность':{icon:'range',visual:false}
        };
        database.figures.forEach(function(pair){
          if(!pair||!pair.label||pair.value===undefined)return;
          var cfg=statConfig[pair.label]||{icon:'spec',visual:false};
          var numeric=parseFloat(String(pair.value).replace(',','.'));
          if(cfg.visual){
            var row=el('div','hcm-item-modal-stat');
            var top=el('div','hcm-item-modal-stat-top');
            var name=el('span','hcm-item-modal-stat-name');
            name.appendChild(itemIcon(cfg.icon));
            name.appendChild(el('span','',pair.label.toUpperCase()));
            top.appendChild(name);
            top.appendChild(el('strong','hcm-item-modal-stat-value',String(pair.value)));
            row.appendChild(top);
            var track=el('div','hcm-item-modal-stat-track');
            var fill=el('span','hcm-item-modal-stat-fill');
            // A compact five-step visual meter; the printed source value remains authoritative.
            if(isFinite(numeric))fill.style.width=(Math.max(0,Math.min(5,numeric))/5*100)+'%';
            track.appendChild(fill);row.appendChild(track);visualStats.appendChild(row);
          }else{
            var cell=el('div','hcm-item-modal-detail');
            cell.appendChild(itemIcon(cfg.icon));
            var copy=el('div','hcm-item-modal-detail-copy');
            copy.appendChild(el('span','hcm-item-modal-spec-label',pair.label.toUpperCase()));
            copy.appendChild(el('strong','hcm-item-modal-spec-value',String(pair.value)));
            cell.appendChild(copy);detailStats.appendChild(cell);
          }
        });
        if(visualStats.childNodes.length)specs.appendChild(visualStats);
        if(detailStats.childNodes.length)specs.appendChild(detailStats);
      }else specs.appendChild(el('p','hcm-item-modal-no-specs','Характеристики пока не добавлены.'));
      itemModalBody.appendChild(specs);

      if(Array.isArray(database.attachments)&&database.attachments.length){
        var attachments=el('section','hcm-item-modal-attachments');
        attachments.appendChild(el('h3','','ATTACHMENTS'));
        var attachmentList=el('div','hcm-item-modal-attachment-list');
        database.attachments.forEach(function(item){
          if(!item||!item.name)return;
          var entry=item.link?el('a','hcm-item-modal-attachment',item.name):el('span','hcm-item-modal-attachment',item.name);
          if(item.link){entry.href=item.link;entry.target='_blank';entry.rel='noopener noreferrer';}
          attachmentList.appendChild(entry);
        });
        attachments.appendChild(attachmentList);itemModalBody.appendChild(attachments);
      }
    }else{
      var specs=el('section','hcm-item-modal-specs');specs.appendChild(el('h3','','FIGURES'));itemModalBody.appendChild(specs);
    }

    var pageLink=el('a','hcm-item-modal-page-link','Открыть страницу предмета');
    pageLink.href=anchor.href||((window.mw&&mw.util&&mw.util.getUrl)?mw.util.getUrl(pageTitle):'/ru/wiki/'+encodeURIComponent(pageTitle.replace(/ /g,'_')));
    pageLink.target='_blank';pageLink.rel='noopener';itemModalBody.appendChild(pageLink);
    itemModal.hidden=false;popup.classList.add('hcm-popup--with-item');

    // A structured Database entry is complete and needs no page API request.
    if(database)return;

    var api=window.mw&&mw.Api?new mw.Api():null;
    if(!api){description.textContent='Не удалось получить статью через API вики.';return;}
    hcmApiGetCached({action:'parse',page:pageTitle,prop:'text',format:'json',formatversion:2}).then(function(result){
      if(request!==itemModalRequest||itemModal.hidden)return;
      if(!result||!result.parse||!result.parse.text){description.textContent='Страница предмета не содержит доступного описания.';return;}
      var doc=new DOMParser().parseFromString(result.parse.text,'text/html');
      doc.querySelectorAll('script,iframe,object,embed,form,.reference,.references,.navbox,.toc').forEach(function(node){node.remove();});
      var parser=doc.querySelector('.mw-parser-output')||doc.body;
      var intro=Array.prototype.slice.call(parser.querySelectorAll('p')).map(function(p){return p.textContent.trim();}).filter(function(t){return t.length>25;})[0];
      description.textContent=intro||'Описание для этого предмета пока не заполнено.';
      if(!sourceImage){
        var articleImage=parser.querySelector('.portable-infobox img,.infobox img,figure img,.mw-file-element');
        if(articleImage){var modalImg=el('img','hcm-item-modal-image');modalImg.src=articleImage.getAttribute('src')||articleImage.getAttribute('data-src')||'';modalImg.alt=pageTitle;imageWrap.innerHTML='';imageWrap.appendChild(modalImg);}
      }
      var rows=[];
      parser.querySelectorAll('.portable-infobox .pi-data,.infobox tr,.item-specs tr,.xrmpe-item-specs tr').forEach(function(row){
        var label=row.querySelector('.pi-data-label,th,td:first-child');
        var value=row.querySelector('.pi-data-value,td:last-child');
        if(!label||!value||label===value)return;
        var key=label.textContent.trim().replace(/\s+/g,' '),val=value.textContent.trim().replace(/\s+/g,' ');
        if(key&&val&&key!==val&&rows.length<18)rows.push([key,val]);
      });
      if(!rows.length){
        parser.querySelectorAll('table').forEach(function(table){
          Array.prototype.slice.call(table.querySelectorAll('tr')).forEach(function(row){
            var cells=row.querySelectorAll('th,td');
            if(cells.length>=2&&rows.length<18){var key=cells[0].textContent.trim(),val=cells[1].textContent.trim();if(key&&val&&key!==val)rows.push([key,val]);}
          });
        });
      }
      if(rows.length){
        var grid=el('div','hcm-item-modal-spec-grid');
        rows.forEach(function(pair){var cell=el('div','hcm-item-modal-spec');cell.appendChild(el('span','hcm-item-modal-spec-label',pair[0]));cell.appendChild(el('strong','hcm-item-modal-spec-value',pair[1]));grid.appendChild(cell);});
        specs.appendChild(grid);
      }else specs.appendChild(el('p','hcm-item-modal-no-specs','Характеристики пока не найдены в статье предмета.'));
    }).catch(function(){
      if(request===itemModalRequest)description.textContent='Не удалось загрузить статью предмета. Можно открыть её по ссылке ниже.';
    });
  }

  function closePopup(silent){
    /* Stop an active signal recording whenever the marker popup closes. */
    var soundEngine=window.XRMPE_SoundEngine;
    if(soundEngine&&typeof soundEngine.stopFile==='function')soundEngine.stopFile();
    if(!silent&&!popup.hidden)xrmpePlaySound('close');
    if(!itemModal.hidden)closeItemModal();
    /* The popup is rebuilt on the next marker open; observers on its old content are no longer useful. */
    disconnectXrmpeTransientObservers(popupContent);
    popup.hidden=true;
    popup.style.removeProperty('display');
    popup.style.removeProperty('left');
    popup.style.removeProperty('top');
    popup.style.removeProperty('width');
    popup.style.removeProperty('height');
    popup.style.removeProperty('position');
    popup.style.removeProperty('inset');
    selected=null;
    updateCampAreaSelection(null);
    pinLayer.querySelectorAll('.hcm-pin.is-selected').forEach(function(pin){pin.classList.remove('is-selected');});
  }
  popupClose.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();closePopup();},true);
  popupCard.addEventListener('click',function(e){e.stopPropagation();});
  popup.addEventListener('click',function(e){if(e.target===popup)closePopup();});
  listenLifecycle(document,'keydown',function(e){if(e.key==='Escape'){if(!imageLightbox.hidden){closeImageLightbox();return;}if(itemModal.hidden&&!popup.hidden)closePopup();}});

  app.appendChild(sidebar);app.appendChild(map);app.appendChild(inspector);viewport.appendChild(popup);root.appendChild(app);(document.body||document.documentElement).appendChild(imageLightbox);

  /* Editor is a separate module. Expose only the map operations it needs. */
  root.__hcmEditorContext = {
    root: root,
    viewport: viewport,
    pinLayer: pinLayer,
    areaLayer: areaSvg,
    getData: function(){ return data; },
    setData: function(next){
      data = next;
      cats = Array.isArray(data.categories) ? data.categories : (window.XRMPE_MAP_CATEGORY_DEFS||XRMPE_SHARED_CATEGORY_DEFS);
      data.categories = cats;
      window.XRMPE_MAP_CATEGORY_DEFS = cats;
      XRMPE_SHARED_CATEGORY_DEFS = cats;
      markers = Array.isArray(data.markers) ? data.markers : [];
      campAreas = Array.isArray(data.campAreas) ? data.campAreas : [];
      activeCampAreaId='';
      if(!Array.isArray(data.campAreas))data.campAreas=campAreas;
      if(!Array.isArray(data.areas))data.areas=[];
      renderCampAreas();
      renderAreas();
      renderCategories();
      render();
    },
    getCategories: function(){ return cats; },
    getMarkers: function(){ return markers; },
    getSupplyProfiles: function(){return SUPPLY_PROFILES.map(function(p){return {id:p.id,name:p.name};});},
    getDefaultSupplyProfile: function(){return resolveMapSupplyProfile();},
    getDefaultSupplyProfileName: function(){var id=resolveMapSupplyProfile(),p=SUPPLY_PROFILES.find(function(x){return x.id===id;});return p?p.name:'';},
    mapPointFromClient: function(clientX,clientY){
      var rect=world.getBoundingClientRect();
      var boundsX=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
      var boundsY=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
      var width=Math.max(1,rect.width),height=Math.max(1,rect.height);
      return [Math.max(0,Math.min(boundsX,((clientX-rect.left)/width)*boundsX)),Math.max(0,Math.min(boundsY,(1-(clientY-rect.top)/height)*boundsY))];
    },
    updateMarkerPositions: updateMarkerPositions,
    getAreas: function(){return Array.isArray(data.areas)?data.areas:[];},
    getCampAreas: function(){return Array.isArray(data.campAreas)?data.campAreas:[];},
    renderCampAreas: function(selectedId){if(selectedId!==undefined)activeCampAreaId=String(selectedId||'');renderCampAreas();},
    campAreaLayer: campAreaSvg,
    renderAreas: function(selectedId){if(selectedId!==undefined)activeAreaId=String(selectedId||'');renderAreas();},
    setAreaDraft: function(points){areaDraft=Array.isArray(points)?points:null;renderAreas();},
    render: render,
    renderCategories: renderCategories
  };
  /* Editor launcher is lightweight; the editor module itself is loaded on demand. */
  loadEditorModuleIfRequested(root,viewport,trackLifecycleCleanup);



  /* Legacy item Database modal is intentionally not mounted; stash cards use inline item-data hover. */
  listenLifecycle(document,'pointerdown',function(e){
    if(itemModal.hidden)return;
    if(itemModalCard.contains(e.target))return;
    closeItemModal();
  },true);

  /* Stash item details are shown by the inline hover tooltip; no separate Database modal is opened. */

  function title(m){return (m.popup&&m.popup.title)||m.title||'Без названия';}
  function category(m){return cats.find(function(c){return String(c.id)===String(m&&m.categoryId);});}
  function matches(m){var c=category(m);var haystack=title(m)+' '+((m.popup&&m.popup.description)||'')+' '+(c&&c.name||'')+' '+(c&&c.id||'');return (active[String(m.categoryId)]!==false)&&(!focusedMarker||String(m.id)===String(focusedMarker))&&(!query||haystack.toLowerCase().indexOf(query)>=0);}
  function applySearch(){
    query=String(search.value||'').trim().toLowerCase();
    focusedMarker=null;
    renderCategories();
    render();
  }
  search.addEventListener('input',applySearch);
  search.addEventListener('search',applySearch);
  search.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();applySearch();}});
  searchBtn.addEventListener('click',function(e){e.preventDefault();applySearch();search.focus();});
  function cancelZoomAnimation(){if(zoomFrame){window.cancelAnimationFrame(zoomFrame);zoomFrame=0;}zoomTarget=null;}
  function fit(){
    cancelZoomAnimation();
    if(!viewport||!world||!image)return;
    var vw=viewport.clientWidth||0,vh=viewport.clientHeight||0;
    if(!vw||!vh)return;
    var iw=image.naturalWidth||data.mapBounds[1][0]||1458;
    var ih=image.naturalHeight||data.mapBounds[1][1]||1572;
    world.style.width=iw+'px';
    world.style.height=ih+'px';
    if(!hasInitialFit){
      var initialScale=Math.min(vw/iw,vh/ih);
      if(!isFinite(initialScale)||initialScale<=0)initialScale=1;
      scale=0.62;
      tx=0;ty=0;
      hasInitialFit=true;
    }
    applyTransform();
  }
  function markerSizeForScale(value){
    /* Constant screen-space marker size: independent from map zoom. */
    return 32;
  }
  var lastMarkerScaleKey='',lastZoomReadout='',lastPinRevealAll=null;
  function updateMarkerScale(){
    if(!pinLayer)return;
    var screenSize=markerSizeForScale(scale);
    var tier=scale<0.8?'overview':(scale<1.6?'medium':'close');
    var sizeValue=screenSize.toFixed(2)+'px';
    var imageSizeValue=Math.max(17,screenSize-4).toFixed(2)+'px';
    var key=sizeValue+'|'+imageSizeValue+'|'+tier;
    if(key===lastMarkerScaleKey)return;
    /* Marker layer is outside the transformed map world, so sizes are true CSS pixels. */
    if(pinLayer.style.getPropertyValue('--hcm-marker-size')!==sizeValue)pinLayer.style.setProperty('--hcm-marker-size',sizeValue);
    if(pinLayer.style.getPropertyValue('--hcm-marker-image-size')!==imageSizeValue)pinLayer.style.setProperty('--hcm-marker-image-size',imageSizeValue);
    if(pinLayer.dataset.zoomTier!==tier)pinLayer.dataset.zoomTier=tier;
    lastMarkerScaleKey=key;
  }
  function mapPointToViewport(x,y){
    var vw=viewport.clientWidth||0,vh=viewport.clientHeight||0;
    var iw=Number(world.style.width.replace('px',''))||image.naturalWidth||Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
    var ih=Number(world.style.height.replace('px',''))||image.naturalHeight||Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
    var bw=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
    var bh=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
    return [(vw-iw*scale)/2+tx+(Number(x)/bw)*iw*scale,(vh-ih*scale)/2+ty+(1-Number(y)/bh)*ih*scale];
  }
  function updateMarkerPositions(){
    if(!pinLayer||!world||!viewport)return;
    var boundsW=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
    var boundsH=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
    var vw=viewport.clientWidth||0,vh=viewport.clientHeight||0;
    var iw=Number(world.style.width.replace('px',''))||image.naturalWidth||boundsW;
    var ih=Number(world.style.height.replace('px',''))||image.naturalHeight||boundsH;
    var renderedW=iw*scale,renderedH=ih*scale;
    var originX=(vw-renderedW)/2+tx,originY=(vh-renderedH)/2+ty;
    var editorMode=!!(root.__hcmEditor&&root.__hcmEditor.enabled);
    var revealAll=editorMode||!!query||!!focusedMarker||scale>0.85;
    var visibilityChanged=revealAll!==lastPinRevealAll;
    for(var i=0;i<pinNodes.length;i++){
      var pin=pinNodes[i];
      /* Visibility only changes when crossing the overview/reveal threshold or
         when filters/editor focus change. Do not rewrite display on every frame. */
      if(visibilityChanged){
        var display=(revealAll||pin.__hcmVisibilityRank<1)?'':'none';
        if(pin.style.display!==display)pin.style.display=display;
      }
      if(!pin.__hcmMapPositionValid)continue;
      var x=(originX+pin.__hcmMapXRatio*renderedW).toFixed(2)+'px';
      var y=(originY+(1-pin.__hcmMapYRatio)*renderedH).toFixed(2)+'px';
      if(pin.style.getPropertyValue('--hcm-pin-x')!==x)pin.style.setProperty('--hcm-pin-x',x);
      if(pin.style.getPropertyValue('--hcm-pin-y')!==y)pin.style.setProperty('--hcm-pin-y',y);
    }
    if(visibilityChanged)lastPinRevealAll=revealAll;
    var hoveredTeleport=pinLayer.querySelector('.hcm-pin.is-hover-active');if(hoveredTeleport&&isTeleportMarker(hoveredTeleport.__hcmMarker))drawTeleportRoutes(hoveredTeleport.__hcmMarker);
  }
  function applyTransform(skipSave){
    world.style.transform='translate3d(calc(-50% + '+tx+'px),calc(-50% + '+ty+'px),0) scale('+scale+')';
    if(zoomReadout){var readout=Math.round(scale*100)+'%';if(readout!==lastZoomReadout){zoomReadout.textContent=readout;lastZoomReadout=readout;}}
    updateMarkerScale();updateMarkerPositions();if(!skipSave)saveView();
  }
  function zoomAt(nextScale,clientX,clientY){
    cancelZoomAnimation();
    var rect=viewport.getBoundingClientRect();
    var oldScale=scale;
    nextScale=Math.max(.08,Math.min(8,nextScale));
    var px=(clientX===undefined?rect.left+rect.width/2:clientX)-rect.left-rect.width/2;
    var py=(clientY===undefined?rect.top+rect.height/2:clientY)-rect.top-rect.height/2;
    tx=px-(px-tx)*(nextScale/oldScale);
    ty=py-(py-ty)*(nextScale/oldScale);
    scale=nextScale;applyTransform();
  }
  controls.addEventListener('click',function(e){
    var button=e.target.closest('.hcm-control[data-action]');if(!button)return;
    xrmpePlaySound('click');
    var action=button.dataset.action;
    if(action==='0')zoomAt(scale*1.25);
    else if(action==='1')zoomAt(scale/1.25);
    else if(action==='2'){var vw=viewport.clientWidth||1,vh=viewport.clientHeight||1,iw=image.naturalWidth||data.mapBounds[1][0]||1458,ih=image.naturalHeight||data.mapBounds[1][1]||1572;scale=Math.min(vw/iw,vh/ih);tx=0;ty=0;hasInitialFit=true;applyTransform();}
  });
  viewport.addEventListener('click',function(e){if(!popup.hidden&&!e.target.closest('.hcm-popup-card,.hcm-pin'))closePopup();});
  function smoothWheelZoom(deltaY,clientX,clientY){
    var rect=viewport.getBoundingClientRect();
    if(!zoomTarget)zoomTarget={scale:scale,tx:tx,ty:ty};
    var nextScale=Math.max(.08,Math.min(8,zoomTarget.scale*Math.exp(-deltaY*.00135)));
    var px=clientX-rect.left-rect.width/2,py=clientY-rect.top-rect.height/2;
    var ratio=nextScale/zoomTarget.scale;
    zoomTarget.tx=px-(px-zoomTarget.tx)*ratio;
    zoomTarget.ty=py-(py-zoomTarget.ty)*ratio;
    zoomTarget.scale=nextScale;
    if(!zoomFrame)zoomFrame=window.requestAnimationFrame(function stepZoom(){
      if(!zoomTarget){zoomFrame=0;return;}
      var ds=zoomTarget.scale-scale,dx=zoomTarget.tx-tx,dy=zoomTarget.ty-ty;
      if(Math.abs(ds)<.0008&&Math.abs(dx)<.08&&Math.abs(dy)<.08){scale=zoomTarget.scale;tx=zoomTarget.tx;ty=zoomTarget.ty;zoomTarget=null;zoomFrame=0;applyTransform();return;}
      scale+=ds*.24;tx+=dx*.24;ty+=dy*.24;applyTransform(true);
      zoomFrame=window.requestAnimationFrame(stepZoom);
    });
  }
  viewport.addEventListener('wheel',function(e){
    if(e.target.closest('.hcm-sidebar,.hcm-inspector,.hcm-popup,.hcm-map-controls,.hcm-editor-panel,.hcm-marker-inspector,.hcm-category-manager,.hcm-icon-picker,.hcm-editor-launcher'))return;
    e.preventDefault();smoothWheelZoom(e.deltaY,e.clientX,e.clientY);
  },{passive:false});
  /* Left-button map panning only. Keep form controls and interactive UI selectable. */
  viewport.addEventListener('contextmenu',function(e){e.preventDefault();});
  viewport.addEventListener('dragstart',function(e){
    if(!e.target.closest('input,textarea,select,[contenteditable="true"],a,button'))e.preventDefault();
  });
  viewport.addEventListener('pointerdown',function(e){
    if(e.button!==0||e.isPrimary===false||root.classList.contains('hcm-area-drawing'))return;
    /* Never capture the pointer on the viewport: that can retain input routing
       while editor dialogs are opened. Document-level tracking keeps panning
       outside the map without taking capture away from form controls. */
    if(e.target.closest('input,textarea,select,[contenteditable="true"],.hcm-popup,.hcm-map-controls,.hcm-editor-panel,.hcm-marker-inspector,.hcm-category-manager,.hcm-icon-picker,.hcm-editor-launcher,.hcm-pin,button,a'))return;
    if(root.classList.contains('hcm-edit-mode')&&e.target.closest('.hcm-area-layer,.hcm-camp-areas'))return;
    e.preventDefault();
    drag={x:e.clientX,y:e.clientY,tx:tx,ty:ty,pointerId:e.pointerId};
    dragPoint={x:e.clientX,y:e.clientY};
    viewport.classList.add('is-dragging');
  });
  function moveMapDrag(e){
    if(!drag||drag.pointerId!==e.pointerId)return;
    dragPoint={x:e.clientX,y:e.clientY};
    if(!dragFrame)dragFrame=window.requestAnimationFrame(function(){
      dragFrame=0;
      if(!drag||!dragPoint)return;
      tx=drag.tx+(dragPoint.x-drag.x);ty=drag.ty+(dragPoint.y-drag.y);
      applyTransform(true);
    });
  }
  function stopDrag(e){
    if(!drag)return;
    if(e&&e.pointerId!==undefined&&drag.pointerId!==e.pointerId)return;
    if(dragFrame){window.cancelAnimationFrame(dragFrame);dragFrame=0;}
    if(drag&&dragPoint){tx=drag.tx+(dragPoint.x-drag.x);ty=drag.ty+(dragPoint.y-drag.y);applyTransform();}
    drag=null;dragPoint=null;viewport.classList.remove('is-dragging');
  }
  listenLifecycle(document,'pointermove',moveMapDrag,true);
  listenLifecycle(document,'pointerup',stopDrag,true);
  listenLifecycle(document,'pointercancel',stopDrag,true);
  listenLifecycle(window,'blur',function(){stopDrag();});
  listenLifecycle(document,'visibilitychange',function(){if(document.hidden)stopDrag();});
  function updateProgress(){var total=markers.length,done=markers.filter(function(m){return !!found[m.id];}).length,pct=total?Math.round(done/total*100):0,key=total+':'+done;if(key===lastProgressRenderKey)return;lastProgressRenderKey=key;researchPct.textContent=pct+'%';researchFill.style.width=pct+'%';researchDone.textContent=done+' найдено';researchTotal.textContent=total+' объектов';}
  function isSupplyCrate(m){var c=category(m);return String(m&&m.categoryId||c&&c.id||'').toLowerCase()==='supply_crate';}
  function isStash(m){var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase();return !!(c&&id!=='code_lock'&&id!=='supply_crate'&&(['loot_drop','loot_chest','storage_crate','item_box','safes','gun','gun_unique','weapon_attachments','armour','artifact','blueprints','pda','night_vision'].indexOf(id)!==-1||/тайник|ящик|контейнер|схрон|сейф|кейс/i.test(c.name||'')));}
  function isHoverStashInventory(m){
    var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase();
    var contentCategories=['loot_drop','loot_chest','storage_crate','item_box','safes','gun','gun_unique','weapon_attachments','armour','night_vision','blueprints','artifact'];
    return !!(c&&(contentCategories.indexOf(id)!==-1||/тайник|ящик|контейнер|схрон|сейф|кейс/i.test(c.name||'')));
  }
  function isAnomaly(m){var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase();return id==='anomaly'||id==='arch_anomalies';}
  function isInventoryPopup(m){return isStash(m)||isAnomaly(m);}
  function isCharacter(m){
    var c=category(m),id=String(m&&m.categoryId!=null?m.categoryId:(c&&c.id)||'').toLowerCase(),name=String(c&&c.name||'').trim().toLowerCase();
    return id==='character'||id==='characters'||id==='quest_nps'||id==='quest_np'||id==='quest_nps2'||['персонаж','торговец','торговцы','техник','техники','медик','медики','проводник','проводники','квестодатель','квестодатели'].indexOf(name)!==-1||/^(trader|mechanic|technician|medic|guide|npc)$/.test(id);
  }
  function isSignal(m){var c=category(m),name=String(c&&c.name||''),id=String(c&&c.id||''),type=String(m&&m.popup&&(m.popup.type||m.popup.entityType)||m&&m.type||'');return /signal/i.test(id+' '+type)||/сигнал|радиопередач/i.test(name+' '+type);}
  function usesWikiImagePlaceholder(m){var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase();return id==='key'||id==='bed';}
  function isNote(m){var c=category(m),name=String(c&&c.name||''),id=String(c&&c.id||''),type=String(m&&m.popup&&(m.popup.type||m.popup.entityType)||m&&m.type||'');return /^(notes?|documents?)$/i.test(id)||/записк|документ/i.test(name+' '+type);}
  function isTask(m){var c=category(m);if(!c)return false;var name=String(c.name||''),id=String(c.id||'');return /^(quest|signal|event|quest_)/i.test(id)||/задан|квест|сигнал|событи/i.test(name);}
  function isQuestTooltip(m){return isTask(m)&&!isSignal(m)&&!isCharacter(m);}
  function buildRadioSignalPanel(raw,large){
    var panel=el('section','hcm-radio-signal'+(large?' hcm-radio-signal--large':' hcm-radio-signal--compact'));
    var top=el('div','hcm-radio-signal-top');
    top.appendChild(el('span','hcm-radio-signal-kicker','ВХОДЯЩАЯ ПЕРЕДАЧА'));
    top.appendChild(el('span','hcm-radio-signal-live','LIVE'));
    panel.appendChild(top);
    var visual=el('div','hcm-radio-visual');
    var orbit=el('span','hcm-radio-orbit');
    var orbitInner=el('span','hcm-radio-orbit-inner');
    var core=el('span','hcm-radio-core','●');
    orbit.appendChild(orbitInner);orbit.appendChild(core);
    visual.appendChild(orbit);
    var wave=el('div','hcm-radio-waveform');
    for(var wi=0;wi<9;wi++)wave.appendChild(el('i','hcm-radio-bar radio-bar-'+wi));
    visual.appendChild(wave);
    panel.appendChild(visual);
    var message=el('div','hcm-radio-message-text');
    message.appendChild(el('div','hcm-radio-message-label',large?'СООБЩЕНИЕ ЭФИРА':'ТЕКСТ СИГНАЛА'));
    message.appendChild(parseDescription(raw||''));
    panel.appendChild(message);
    return panel;
  }
  var hcmTooltipItemImageCache=Object.create(null);
  function tooltipItemGrid(raw,inventoryMode,probabilityMode,marker){
    var text=String(raw||''),items=[],match,previousEnd=0;
    var itemRe=inventoryMode
      ? /\{\{\s*item\s*\|\s*(?:(ws)\s*\|\s*)?([^}|]+?)(?:\s*\|\s*([^}]+?))?\s*\}\}/gi
      : /\{\{\s*item\s*\|\s*ws\s*\|\s*([^}|]+)(?:\|([^}]+))?\}\}/gi;
    while((match=itemRe.exec(text))){
      var before=text.slice(previousEnd,match.index);
      var chanceMatch=inventoryMode?before.match(/(\d{1,3}(?:[.,]\d+)?)\s*%\s*(?:[:—–-]\s*)?$/):null;
      var itemName=inventoryMode?(match[1]?match[2]:match[2]):match[1];
      var itemCount=inventoryMode?(match[3]||'1').trim():(match[2]||'1').trim();
      items.push({name:String(itemName||'').trim(),count:itemCount,chance:chanceMatch?chanceMatch[1].replace(',','.')+'%':'',markup:match[0]});
      previousEnd=itemRe.lastIndex;
    }
    if(inventoryMode&&marker&&marker.popup){
      var popup=marker.popup,inventorySources=[popup.inventory,popup.inventoryItems,popup.items],inventory=[];
      /* Inventory may be a flat array or a grouped object (weapons, ammunition, armour, etc.).
         Flatten every supported source instead of stopping at the first non-empty array. */
      inventorySources.forEach(function(source){
        if(Array.isArray(source)){inventory=inventory.concat(source);return;}
        if(source&&typeof source==='object')Object.keys(source).forEach(function(group){
          if(Array.isArray(source[group]))inventory=inventory.concat(source[group]);
        });
      });
      function normalizeTooltipItemRef(value){return String(value||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();}
      function canonicalTooltipItemId(value){
        var record=findCanonicalItemRecord(value)||{};
        return normalizeTooltipItemRef(record.id||record.itemId||record.item_id||value);
      }
      if(inventory.length){inventory.forEach(function(entry){
        if(entry===null||entry===undefined)return;
        var entryObject=typeof entry==='object'?entry:{name:String(entry)};
        var ref=String(entryObject.itemId||entryObject.item_id||entryObject.id||entryObject.itemName||entryObject.name||entryObject.title||'').trim();
        if(!ref)return;
        var qty=entryObject.quantity!==undefined?entryObject.quantity:(entryObject.count!==undefined?entryObject.count:(entryObject.amount!==undefined?entryObject.amount:1));
        var chance=entryObject.spawnChance!==undefined?entryObject.spawnChance:(entryObject.chance!==undefined?entryObject.chance:(entryObject.spawn_chance!==undefined?entryObject.spawn_chance:entryObject.probability));
        var chanceText='';
        if(chance!==undefined&&chance!==null&&chance!==''){
          var chanceNumber=Number(chance);
          chanceText=isFinite(chanceNumber)?(Math.round((chanceNumber>=0&&chanceNumber<=1?chanceNumber*100:chanceNumber)*100)/100)+'%':String(chance);
        }
        var refKey=normalizeTooltipItemRef(ref),canonicalId=canonicalTooltipItemId(ref);
        var existing=items.find(function(item){
          var itemKey=normalizeTooltipItemRef(item.name);
          return itemKey===refKey||(canonicalId&&canonicalTooltipItemId(item.name)===canonicalId);
        });
        if(existing){
          /* The JSON inventory is authoritative for quantity; keep the wikitext markup
             so manually authored {{item}} entries retain their existing icon resolution. */
          existing.count=String(qty===undefined||qty===null?'1':qty);
          if(probabilityMode&&!existing.chance)existing.chance=chanceText;
          return;
        }
        /* Always append missing inventory entries, even when description items already exist. */
        items.push({name:ref,count:String(qty===undefined||qty===null?'1':qty),chance:probabilityMode?chanceText:'',markup:'{{item|ws|'+ref+'}}'});
      });}
    }
    if(!items.length)return null;
    var grid=el('div','hcm-tooltip-item-grid'+(inventoryMode?' hcm-tooltip-item-grid--inventory':''));
    function addIcon(item,image,tile){
      var record=findCanonicalItemRecord(item.name)||{};
      var icon=record.icon_file||record.iconFile||record.image||record.icon||record.img||'';
      if(icon){var localImage=el('img','');localImage.alt='';localImage.title='';setFile(localImage,icon);image.appendChild(localImage);return;}
      if(!window.mw||!mw.Api){tile.remove();return;}
      var cacheKey=item.markup||item.name;
      var cached=hcmTooltipItemImageCache[cacheKey];
      if(!cached){
        cached=hcmApiGetCached({action:'parse',text:item.markup||('{{item|ws|'+item.name.replace(/[{}|]/g,'')+'}}'),contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'}).then(function(result){
          if(!result||!result.parse||!result.parse.text)return '';
          var doc=new DOMParser().parseFromString(result.parse.text,'text/html'),source=doc.querySelector('.item img, img');
          return source&&(source.getAttribute('src')||source.getAttribute('data-src'))||'';
        }).catch(function(){return '';});
        hcmTooltipItemImageCache[cacheKey]=cached;
      }
      cached.then(function(src){
        if(!src){tile.remove();return;}
        var img=document.createElement('img');img.alt='';img.title='';img.src=src;image.appendChild(img);
      });
    }
    items.forEach(function(item){
      var tile=el('div','hcm-tooltip-item-tile'+(inventoryMode?' hcm-tooltip-item-tile--inventory':''));
      var image=el('span','hcm-tooltip-item-image');
      var count=el('small','hcm-tooltip-item-count','×'+item.count);
      tile.title=item.name;
      if(inventoryMode&&item.chance){
        /* Chance typography copied only from v1.5.1 loot-hover badge; anchored bottom-left. */
        tile.appendChild(createArtifactDropChanceBadge(item.chance));
      }
      tile.appendChild(image);
      if(item.count!=='1'&&item.count!=='')tile.appendChild(count);
      grid.appendChild(tile);
      addIcon(item,image,tile);
    });
    return grid;
  }
  function appendHoverInventorySection(target,marker,raw){
    var anomaly=isAnomaly(marker),stash=isHoverStashInventory(marker);
    if(!anomaly&&!stash)return false;
    if(anomaly||stash){
      /* Stash hover description is plain informational text only. Item templates
         are deliberately excluded here; the JSON inventory is the sole source
         for the container grid. */
      var descriptionSource=String(raw||'');
      if(stash)descriptionSource=descriptionSource.replace(/\{\{\s*item\s*\|[^}]*\}\}/gi,'');
      else descriptionSource=descriptionSource.replace(/\{\{item\|(?:ws\|)?[^}]+\}\}/gi,'');
      var descriptionText=stash?plainMarkerDescription(descriptionSource):descriptionSource.trim();
      if(descriptionText){
        var descriptionNode=parseDescription(descriptionText,false,itemCatalog);
        if(descriptionNode&&descriptionNode.textContent.trim())target.appendChild(descriptionNode);
      }
    }
    var grid=tooltipItemGrid(stash?'':raw,true,anomaly,marker);
    /* The description may already have been appended above. Report the section
       as handled even when there are no inventory items, so the caller does not
       append the same raw description again as a fallback. */
    if(!grid)return !!target.childNodes.length;
    target.appendChild(el('div','hcm-tooltip-inventory-heading'+(anomaly?' hcm-tooltip-inventory-heading--anomaly':''),anomaly?'Возможные артефакты':'Содержимое контейнера'));
    target.appendChild(grid);
    return true;
  }
  function isCodeLock(m){var c=category(m),name=String(c&&c.name||''),id=String(c&&c.id||''),type=String(m&&m.popup&&m.popup.type||m&&m.type||''),codeCategoryIds=['code_lock','safes','gun','gun_unique','weapon_attachments','armour','loot_drop','artifact','blueprints'];return codeCategoryIds.indexOf(id)!==-1||/code[-_ ]?lock|код.{0,12}зам|зам.{0,12}код/i.test(name+' '+id+' '+type)||type==='code-lock';}
  function codeLockValue(m){return String(m&&m.popup&&(m.popup.code!==undefined?m.popup.code:m.popup.safeCode)||m&&m.code||'').trim();}
  /* Resolve every supported marker Wiki-link representation through one path. */
  function xrmpeWikiLinkValue(link){
    if(typeof link==='string')return link.trim();
    if(!link||typeof link!=='object')return '';
    var keys=['url','href','page','title','wikiPage','wiki_page','pageTitle','page_title'];
    for(var i=0;i<keys.length;i++){
      var value=link[keys[i]];
      if(typeof value==='string'||typeof value==='number'){
        var candidate=String(value).trim();
        if(candidate&&candidate!=='[object Object]')return candidate;
      }
    }
    return '';
  }
  function xrmpeResolveWikiLink(link){
    var raw=xrmpeWikiLinkValue(link);
    if(!raw||raw==='[object Object]')return '';
    if(/^https?:\/\//i.test(raw))return raw;
    if(/^\/\//.test(raw))return (window.location.protocol||'https:')+raw;
    if(/^(?:\/|#)/.test(raw))return raw;
    if(/^(?:mailto|tel):/i.test(raw))return raw;
    if(window.mw&&mw.util&&typeof mw.util.getUrl==='function'){
      try{return mw.util.getUrl(raw);}catch(wikiUrlError){}
    }
    return '/ru/wiki/'+encodeURIComponent(raw.replace(/ /g,'_'));
  }
  function makePlainAccessCodeBadge(code){
    var badge=el('div','hcm-stash-code hcm-stash-code--inline');
    var labelGroup=el('span','hcm-stash-code-label-group');
    var lockIcon=el('img','hcm-stash-code-lock-icon');
    lockIcon.alt='';lockIcon.setAttribute('aria-hidden','true');
    setFile(lockIcon,'Marker 1 3.png');
    var label=el('span','hcm-stash-code-label','КОД ДОСТУПА');
    var value=el('strong','hcm-stash-code-value',String(code||''));
    labelGroup.appendChild(lockIcon);labelGroup.appendChild(label);
    badge.appendChild(labelGroup);badge.appendChild(value);
    return badge;
  }
  function createInventoryPhotoPlaceholder(){return el('span','hcm-stash-photo-empty is-hidden','ИЗОБРАЖЕНИЕ НЕ ДОСТУПНО');}
  function markerHasInventory(m){
    if(!m)return false;
    if(isSupplyCrate(m)||isInventoryPopup(m))return true;
    var p=m.popup||{},n=p.npc||{};
    if(Array.isArray(p.inventory)&&p.inventory.length)return true;
    if(Array.isArray(p.inventoryItems)&&p.inventoryItems.length)return true;
    if(Array.isArray(n.inventoryItems)&&n.inventoryItems.length)return true;
    if(Array.isArray(n.corpseInventory)&&n.corpseInventory.length)return true;
    var sources=[p.inventory,n.inventory];
    return sources.some(function(source){
      return source&&typeof source==='object'&&Object.keys(source).some(function(key){return Array.isArray(source[key])&&source[key].length>0;});
    });
  }
  function isInventoryDescriptionCategory(m){if(!m)return false;var id=String(m.categoryId||((category(m)||{}).id)||'').toLowerCase();if(['code_lock','blueprints','night_vision'].indexOf(id)!==-1)return false;return isSupplyCrate(m)||isInventoryPopup(m);}
  function isInventoryPhotoCategory(m){return !!m&&!isCharacter(m)&&(isSupplyCrate(m)||isInventoryPopup(m)||isCodeLock(m));}
  function containerKind(m){
    var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase();
    var names={
      anomaly:'АНОМАЛИИ',arch_anomalies:'АРХИАНОМАЛИИ',code_lock:'КОДОВОГО ЗАМКА',loot_drop:'ТАЙНИКА',
      loot_chest:'ЯЩИКА',storage_crate:'ЯЩИКА',safes:'СЕЙФА',supply_crate:'ЯЩИКА СНАБЖЕНИЯ',
      gun:'ОРУЖИЯ',gun_unique:'ОРУЖИЯ',weapon_attachments:'МОДУЛЯ',armour:'БРОНИ',
      artifact:'АРТЕФАКТА',blueprints:'ЧЕРТЕЖА',pda:'КПК',night_vision:'ПРИБОРА НОЧНОГО ВИДЕНИЯ'
    };
    if(names[id])return names[id];
    return String(c&&c.name||'ОБЪЕКТА').trim().toLocaleUpperCase('ru-RU');
  }
  function containerPhotoCaption(m){return 'ИЗОБРАЖЕНИЕ '+containerKind(m);}
  function containerDescriptionCaption(m){return 'ОПИСАНИЕ '+containerKind(m);}
  function isDedicatedCodeLockMarker(m){
    var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase(),type=String(m&&m.popup&&(m.popup.type||m.popup.entityType)||m&&m.type||'').toLowerCase();
    return id==='code_lock'||type==='code-lock';
  }
  function ensureRegularMarkerPhotoStyles(){/* Static styles are loaded from MediaWiki:InterMap.css. */}
  function plainMarkerDescription(raw){
    var text=String(raw||'');
    if(!text.trim())return '';
    function itemName(ref){
      var key=String(ref||'').trim();
      if(!key)return '';
      var record=findCanonicalItemRecord(key)||{};
      return String(record.name||record.title||record.displayName||key).trim();
    }
    text=text.replace(/\{\{\s*item\s*\|\s*ws\s*\|\s*([^}|]+)(?:\|([^}]+))?\s*\}\}/gi,function(all,id,qty){
      var name=itemName(id),count=String(qty||'').trim();
      return name+(count&&count!=='1'?' ×'+count:'');
    });
    text=text.replace(/\{\{\s*item\s*\|\s*([^}|]+)(?:\|([^}]+))?\s*\}\}/gi,function(all,name,qty){
      var label=itemName(name),count=String(qty||'').trim();
      return label+(count&&count!=='1'?' ×'+count:'');
    });
    text=text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1');
    text=text.replace(/<\s*br\s*\/?\s*>/gi,'\n').replace(/<\s*\/p\s*>/gi,'\n\n').replace(/<\s*p\b[^>]*>/gi,'');
    text=text.replace(/<[^>]*>/g,'');
    text=text.replace(/\{\{[^{}]*\}\}/g,'');
    text=text.replace(/'{2,3}/g,'').replace(/&nbsp;/gi,' ');
    var decoder=document.createElement('textarea');decoder.innerHTML=text;text=decoder.value;
    text=text.replace(/[\t ]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
    /* Collapse identical adjacent paragraphs found in legacy marker descriptions. */
    var paragraphs=text.split(/\n\s*\n/),uniqueParagraphs=[];
    function normalizeDescription(value){return String(value||'').replace(/[\s\u00a0]+/g,' ').trim().toLowerCase();}
    paragraphs.forEach(function(paragraph){
      var value=String(paragraph||'').trim();
      if(!value)return;
      var previous=uniqueParagraphs.length?uniqueParagraphs[uniqueParagraphs.length-1]:'';
      if(!previous||normalizeDescription(previous)!==normalizeDescription(value))uniqueParagraphs.push(value);
    });
    text=uniqueParagraphs.join('\n\n');
    /* Detect a full description block accidentally concatenated with itself,
       including duplicates separated by single line breaks rather than blank lines. */
    var tokenMatches=Array.from(text.matchAll(/\S+/g));
    var tokenCount=tokenMatches.length;
    for(var period=1;period<=Math.floor(tokenCount/2);period++){
      if(tokenCount%period!==0)continue;
      var repeats=true;
      for(var ti=period;ti<tokenCount;ti++){
        if(tokenMatches[ti][0]!==tokenMatches[ti%period][0]){repeats=false;break;}
      }
      if(repeats){
        var firstBlockEnd=tokenMatches[period-1].index+tokenMatches[period-1][0].length;
        text=text.slice(0,firstBlockEnd).trim();
        break;
      }
    }
    return text;
  }
  function shouldShowFullDescription(m){
    return !!m&&!!m.popup&&!isCharacter(m)&&!(m.popup.npc)&&isInventoryDescriptionCategory(m);
  }
  function buildFullDescriptionPanel(m,regular){
    if(!shouldShowFullDescription(m)||!m.popup)return null;
    if(regular)ensureRegularMarkerPhotoStyles();
    var text=plainMarkerDescription(m.popup.fullDescription||'');
    if(!text)return null;
    /* Suppress the expanded panel when it repeats the short hover description. */
    var shortText=plainMarkerDescription(m.popup.description||'');
    var normalizedShort=String(shortText||'').replace(/[\s\u00a0]+/g,' ').trim().toLowerCase();
    var normalizedFull=String(text||'').replace(/[\s\u00a0]+/g,' ').trim().toLowerCase();
    if(normalizedShort&&normalizedShort===normalizedFull)return null;
    var panel=el('section','hcm-container-description'+(regular?' hcm-container-description--regular':''));
    panel.appendChild(el('div','hcm-container-description-label',containerDescriptionCaption(m)));
    var body=el('div','hcm-container-description-text');body.textContent=text;panel.appendChild(body);
    return panel;
  }
  function positionTraderPopup(){
    if(popup.hidden||!popupContent.classList.contains('xrmpe-trader2'))return;
    /* Center the trader workspace in the map viewport; never anchor it to a pin. */
    popup.style.setProperty('position','absolute','important');
    popup.style.setProperty('inset','0','important');
    popup.style.setProperty('display','grid','important');
    popup.style.setProperty('place-items','center','important');
    popup.style.setProperty('width','100%','important');
    popup.style.setProperty('height','100%','important');
    popup.style.setProperty('padding','16px','important');
    popup.style.setProperty('margin','0','important');
    popup.style.setProperty('left','0','important');
    popup.style.setProperty('top','0','important');
    popup.style.setProperty('right','0','important');
    popup.style.setProperty('bottom','0','important');
    popup.style.setProperty('pointer-events','none','important');
    popup.style.setProperty('z-index','1000002','important');
    popupCard.style.setProperty('position','relative','important');
    popupCard.style.setProperty('width','min(1080px,100%)','important');
    popupCard.style.setProperty('max-width','100%','important');
    popupCard.style.setProperty('height','min(860px,100%)','important');
    popupCard.style.setProperty('max-height','min(860px,100%)','important');
    popupCard.style.setProperty('min-height','0','important');
    popupCard.style.setProperty('overflow','visible','important');
    popupCard.style.setProperty('box-sizing','border-box','important');
    popupCard.style.setProperty('border-radius','2px','important');
    popupCard.style.setProperty('background','transparent','important');
    popupCard.style.setProperty('border','0','important');
    popupCard.style.setProperty('box-shadow','none','important');
    popupCard.style.setProperty('pointer-events','auto','important');
    popupClose.style.setProperty('top','-42px','important');
    popupClose.style.setProperty('right','0','important');
    popupClose.style.setProperty('width','34px','important');
    popupClose.style.setProperty('height','34px','important');
    popupClose.style.setProperty('border-radius','2px','important');
    popupClose.style.setProperty('background','#171a1b','important');
    popupClose.style.setProperty('border','1px solid rgba(196,157,99,.42)','important');
    popupClose.style.setProperty('color','#c9b28e','important');
    popupContent.style.setProperty('display','flex','important');
    popupContent.style.setProperty('flex-direction','column','important');
    popupContent.style.setProperty('width','100%','important');
    popupContent.style.setProperty('height','100%','important');
    popupContent.style.setProperty('min-height','0','important');
    popupContent.style.setProperty('padding','0','important');
    popupContent.style.setProperty('overflow','hidden','important');
    popupContent.style.setProperty('box-sizing','border-box','important');
    var traderShell=popupContent.querySelector('.t2-shell');
    if(traderShell){
      traderShell.style.setProperty('width','100%','important');
      traderShell.style.setProperty('height','100%','important');
      traderShell.style.setProperty('min-height','0','important');
      traderShell.style.setProperty('margin','0','important');
      traderShell.style.setProperty('box-sizing','border-box','important');
    }
  }
  function positionMarkerPopup(m){
    if(!m||popup.hidden)return;
    var pin=pinLayer.querySelector('.hcm-pin[data-marker-id="'+String(m.id).replace(/["\\]/g,'')+'"]');
    if(!pin)return;
    var vr=viewport.getBoundingClientRect(),pr=pin.getBoundingClientRect();
    var x=pr.left+pr.width/2-vr.left,y=pr.top+pr.height/2-vr.top;

    var notePopup=isNote(m),stashPopup=isInventoryPopup(m)||isSupplyCrate(m)||notePopup;
    var cw=Math.min(stashPopup?1320:430,vr.width-32);
    popup.style.setProperty('position','absolute','important');
    popup.style.setProperty('inset',stashPopup?'0':'auto','important');
    popup.style.setProperty('display',stashPopup?'grid':'block','important');
    popup.style.setProperty('place-items',stashPopup?'center':'initial','important');
    popup.style.setProperty('padding',stashPopup?'16px':'0','important');
    popup.style.setProperty('margin','0','important');
    popup.style.setProperty('width',stashPopup?'100%':cw+'px','important');
    popup.style.setProperty('height',stashPopup?'100%':'auto','important');
    popup.style.setProperty('left','0px','important');
    popup.style.setProperty('top','0px','important');
    popup.style.setProperty('right',stashPopup?'0':'auto','important');
    popup.style.setProperty('bottom',stashPopup?'0':'auto','important');
    popup.style.setProperty('pointer-events','none','important');
    popupCard.style.setProperty('pointer-events','auto','important');
    popup.style.setProperty('z-index','1000002','important');
    popupCard.style.setProperty('position','relative','important');
    popupCard.style.setProperty('width',notePopup?'min(760px,calc(100vw - 32px))':'100%','important');
    popupCard.style.setProperty('max-width',notePopup?'760px':'100%','important');
    popupCard.style.setProperty('max-height',stashPopup?(notePopup?'calc(100vh - 36px)':'calc(100vh - 48px)'):'none','important');
    popupCard.style.setProperty('height',notePopup?'auto':(stashPopup?'min(850px,calc(100vh - 48px))':'auto'),'important');
    popupCard.style.setProperty('overflow',stashPopup?'hidden':'visible','important');
    popupCard.style.setProperty('overflow-y',stashPopup?'hidden':'visible','important');
    popupCard.style.setProperty('overflow-x',stashPopup?'hidden':'visible','important');
    popupCard.style.setProperty('box-sizing','border-box','important');

    var hero=popupCard.querySelector('.hcm-popup-hero');
    if(hero){
    }
    var heroTitle=popupCard.querySelector('.hcm-popup-hero-title');
    if(heroTitle){
    }
    var badge=popupCard.querySelector('.hcm-popup-category-badge');
    if(badge){
    }

    /* Measure after compact dimensions have been applied; place above the pin. */
    var ch=popupCard.offsetHeight||240;
    var left=Math.max(12,Math.min(vr.width-cw-12,x-cw/2));
    var top=y-ch-17,below=false;
    if(stashPopup){left=0;top=0;}
    else if(isSignal(m)){
      /* The signal card is taller than regular cards. Keep it anchored above its marker
         instead of flipping the whole panel below the pin when the upper space is tight. */
      top=Math.max(10,Math.min(vr.height-ch-10,top));
      below=false;
    }else{if(top<10){top=y+22;below=true;}top=Math.max(10,Math.min(vr.height-ch-10,top));}
    popup.style.setProperty('left',left+'px','important');
    popup.style.setProperty('top',top+'px','important');
    popup.classList.toggle('hcm-popup--below',below);
    popup.style.setProperty('--hcm-arrow-x',Math.max(18,Math.min(cw-18,x-left))+'px');
  }
  function parseLegacyNpcQuestTemplates(raw){
    var text=String(raw||''),re=/\{\{\s*Выдаваемые_квесты\s*\|\s*([^|{}]+?)\s*\|\s*([^|{}]+?)\s*\|\s*([^{}]+?)\s*\}\}/gi,quests=[],match;
    while((match=re.exec(text))){
      var iconToken=String(match[1]||'').trim(),iconMatch=iconToken.match(/^icon(\d+)$/i),icon=iconMatch?'quest_icon'+iconMatch[1]+'.png':iconToken;
      var questText=String(match[3]||'').trim();
      quests.push({title:String(match[2]||'').trim(),description:questText,condition:questText,status:'available',reward:{items:[],money:0},icon:icon});
    }
    return quests;
  }
  function npcQuestSource(n,p){
    if(Array.isArray(n&&n.quests)&&n.quests.length)return n.quests;
    if(Array.isArray(p&&p.quests)&&p.quests.length)return p.quests;
    return parseLegacyNpcQuestTemplates(p&&p.description||'');
  }
  var HCM_QUEST_CARD_CONDITIONS_CACHE=Object.create(null);
  var HCM_QUEST_CARD_CONDITIONS_CACHE_MAX=128;
  var HCM_QUEST_CARD_CONDITIONS_PENDING=Object.create(null);
  function npcQuestPageTitle(quest){
    return String(quest&&(quest.pageTitle||quest.page||quest.wikiPage||quest.wiki_page||quest.link||quest.title)||'').replace(/_/g,' ').trim();
  }
  function parseQuestCardConditionValue(wikitext,label){
    var source=String(wikitext||'');
    var re=new RegExp('\\|\\s*'+label+'\\s*=\\s*([\\s\\S]*?)(?=\\n\\s*\\|\\s*[^|\\n]+?\\s*=|\\n\\s*\\}\\})','i');
    var match=source.match(re);if(!match)return '';
    return String(match[1]||'').replace(/\s*\n\s*$/,'').replace(/^\s+|\s+$/g,'').replace(/<nowiki>([\s\S]*?)<\/nowiki>/gi,'$1');
  }
  var HCM_NPC_DIALOGUE_CACHE=Object.create(null);
  var HCM_NPC_DIALOGUE_CACHE_MAX=96;
  var HCM_NPC_DIALOGUE_PENDING=Object.create(null);
  var HCM_NPC_DIALOGUE_NAMES_CACHE=Object.create(null);
  var HCM_NPC_DIALOGUE_NAMES_CACHE_MAX=128;
  var HCM_NPC_DIALOGUE_NAMES_PENDING=Object.create(null);
  var HCM_DIALOGUE_EVENT_IMAGE_CACHE=Object.create(null);
  var HCM_DIALOGUE_EVENT_IMAGE_CACHE_MAX=128;
  var HCM_DIALOGUE_EVENT_IMAGE_PENDING=Object.create(null);
  function hcmDialogueEventImage(markup){
    var source=String(markup||'').trim();if(!source||!window.mw||!mw.Api)return Promise.resolve('');
    var cachedEventImage=hcmCacheGet(HCM_DIALOGUE_EVENT_IMAGE_CACHE,source);if(cachedEventImage)return Promise.resolve(cachedEventImage);
    if(HCM_DIALOGUE_EVENT_IMAGE_PENDING[source])return HCM_DIALOGUE_EVENT_IMAGE_PENDING[source];
    var request=hcmApiGetCached({action:'parse',text:source,contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'}).then(function(result){
      var html=result&&result.parse&&result.parse.text;if(!html)return '';
      var doc=new DOMParser().parseFromString(String(html),'text/html');
      var image=doc.querySelector('img');if(!image)return '';
      var url=image.getAttribute('src')||image.getAttribute('data-src')||image.getAttribute('data-original')||'';
      if(url&&url.indexOf('//')===0)url=(window.location.protocol||'https:')+url;
      else if(url&&url.charAt(0)==='/')url=(window.location.origin||'')+url;
      if(url)hcmCacheSet(HCM_DIALOGUE_EVENT_IMAGE_CACHE,source,url,HCM_DIALOGUE_EVENT_IMAGE_CACHE_MAX);
      return url;
    }).catch(function(error){if(window.console&&console.warn)console.warn('[XRMPE] Не удалось получить иконку события диалога.',error);return '';});
    HCM_DIALOGUE_EVENT_IMAGE_PENDING[source]=request.then(function(url){delete HCM_DIALOGUE_EVENT_IMAGE_PENDING[source];return url;});
    return HCM_DIALOGUE_EVENT_IMAGE_PENDING[source];
  }
  function hcmDialoguePageTitle(href){
    if(!href)return '';
    try{
      var url=new URL(href,window.location.href),title=url.searchParams.get('title');
      if(!title){var match=url.pathname.match(/\/wiki\/([^?#]+)/i);if(match)title=decodeURIComponent(match[1]);}
      return String(title||'').replace(/_/g,' ').replace(/^:/,'').trim();
    }catch(error){return '';}
  }
  function hcmDialogueApiPage(title){
    if(!title||!window.mw||!mw.Api)return Promise.resolve('');
    return hcmApiGetCached({action:'query',prop:'revisions',titles:title,rvprop:'content',rvslots:'main',format:'json',formatversion:2}).then(function(result){
      var pages=result&&result.query&&result.query.pages,page=Array.isArray(pages)?pages[0]:null;
      if(!page||page.missing)return '';
      var revision=page.revisions&&page.revisions[0],slot=revision&&revision.slots&&revision.slots.main;
      var content=slot&&(slot.content!==undefined?slot.content:slot['*']);
      if(content===undefined||content===null)content=revision&&(revision.content!==undefined?revision.content:revision['*']);
      return String(content||'');
    });
  }
  function hcmDialogueTemplateNames(wikitext){
    var source=String(wikitext||'').replace(/<!--([\s\S]*?)-->/g,' '),section='',heading=/(^|\n)\s*(={2,6})\s*([^=\n]+?)\s*\2\s*(?=\n|$)/g,match,dialogSection=false,last=0;
    while((match=heading.exec(source))){
      if(dialogSection&&match[2].length===2){section+=source.slice(last,match.index);break;}
      if(!dialogSection&&match[2].length===2&&/^диалоги\s*$/i.test(match[3].trim())){dialogSection=true;last=heading.lastIndex;}
    }
    if(dialogSection&&!section)section=source.slice(last);
    if(!dialogSection)return [];
    var names=[],seen=Object.create(null),re=/\{\{\s*(?:Шаблон\s*:\s*)?(Диалоги\s*\/[^|{}\n]+?)\s*(?:\|[^{}]*?)?\}\}/gi;
    while((match=re.exec(section))){var name=String(match[1]||'').trim().replace(/_/g,' '),key=name.toLowerCase();if(name&&!seen[key]){seen[key]=true;names.push(name);}}
    return names;
  }
  function hcmDialogueSplitParams(source){
    var parts=[],current='',depth=0;
    for(var i=0;i<source.length;i++){
      var pair=source.slice(i,i+2);
      if(pair==='{{'){depth++;current+=pair;i++;continue;}
      if(pair==='}}'){depth=Math.max(0,depth-1);current+=pair;i++;continue;}
      if(source[i]==='|'&&depth===0){parts.push(current);current='';continue;}
      current+=source[i];
    }
    parts.push(current);return parts;
  }
  function hcmDialoguePlain(value){
    return String(value||'')
      .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi,'')
      .replace(/<ref\b[^>]*\s*\/>/gi,'')
      .replace(/<nowiki>([\s\S]*?)<\/nowiki>/gi,'$1')
      .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,'$2')
      .replace(/\[\[([^\]]+)\]\]/g,'$1')
      .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g,'$1')
      .replace(/\[https?:\/\/[^\]]+\]/g,'')
      .replace(/<br\s*\/?\s*>/gi,' ')
      .replace(/<[^>]+>/g,' ')
      .replace(/'''|''/g,'')
      .replace(/&nbsp;/gi,' ')
      .replace(/&quot;/gi,'"')
      .replace(/&#39;/g,"'")
      .replace(/&amp;/gi,'&')
      .replace(/\s{2,}/g,' ').trim();
  }
  function hcmDialogueParseTemplate(wikitext,title){
    var source=String(wikitext||'').replace(/<!--([\s\S]*?)-->/g,' '),rows=[],section='',current=null,stack=[],lineRe=/^\s*(.*?)\s*$/gm,match;
    function flush(){if(current){rows.push(current);current=null;}}
    while((match=lineRe.exec(source))){
      var line=match[1];if(!line)continue;
      var heading=line.match(/^(={3,6})\s*(.*?)\s*\1\s*$/);
      if(heading){flush();section=hcmDialoguePlain(heading[2]);rows.push({kind:'heading',text:section});stack=[];continue;}
      var list=line.match(/^([*#]+)\s*(.*)$/);
      if(list){
        flush();var content=list[2],templates=[],tplRe=/\{\{\s*([^{}|]+?)\s*\|([\s\S]*?)\}\}/g,tpl;
        while((tpl=tplRe.exec(content))){templates.push({name:tpl[1].trim(),params:hcmDialogueSplitParams(tpl[2])});}
        var speech=null,events=[];
        templates.forEach(function(item){var key=item.name.toLowerCase().replace(/_/g,' '),args=item.params.map(function(v){return hcmDialoguePlain(v);});
          if(key==='диалог'){speech={speaker:args[0]||'Собеседник',text:args.slice(1).join(' | ')};}
          else if(key==='задания зи диалог'){
            var type=String(args[0]||'').trim(),value=args.slice(1).join(' | ').trim();
            if(/^(получен предмет|потерян предмет|новое задание|задание выполнено)$/i.test(type))events.push({type:type,value:value,markup:'{{'+item.name+'|'+item.params.join('|')+'}}'});
          }
        });
        if(speech){current={kind:'speech',speaker:speech.speaker,text:speech.text,depth:list[1].length,section:section};rows.push(current);current=null;}
        events.forEach(function(event){rows.push({kind:'event',eventType:event.type,value:event.value,markup:event.markup,depth:list[1].length,section:section});});
        continue;
      }
      if(/^<\/?(?:div|hr|br|nowiki)\b/i.test(line)||/^\|\}/.test(line))continue;
      if(current&&line.trim())current.text+=' '+hcmDialoguePlain(line);
    }
    flush();
    return {title:title,rows:rows};
  }
  function hcmLoadNpcDialogueNames(href){
    var page=hcmDialoguePageTitle(href),key=page.toLowerCase();
    if(!page||!window.mw||!mw.Api)return Promise.resolve([]);
    var cachedDialogueNames=hcmCacheGet(HCM_NPC_DIALOGUE_NAMES_CACHE,key);if(cachedDialogueNames)return Promise.resolve(cachedDialogueNames);
    if(HCM_NPC_DIALOGUE_NAMES_PENDING[key])return HCM_NPC_DIALOGUE_NAMES_PENDING[key];
    HCM_NPC_DIALOGUE_NAMES_PENDING[key]=hcmDialogueApiPage(page).then(function(raw){
      var names=hcmDialogueTemplateNames(raw);hcmCacheSet(HCM_NPC_DIALOGUE_NAMES_CACHE,key,names,HCM_NPC_DIALOGUE_NAMES_CACHE_MAX);return names;
    }).catch(function(error){
      if(window.console&&console.warn)console.warn('[XRMPE] Не удалось получить счётчик диалогов NPC «'+page+'».',error);
      return [];
    }).then(function(names){delete HCM_NPC_DIALOGUE_NAMES_PENDING[key];return names;});
    return HCM_NPC_DIALOGUE_NAMES_PENDING[key];
  }
  function hcmLoadNpcDialogues(href){
    var page=hcmDialoguePageTitle(href),key=page.toLowerCase();
    if(!page||!window.mw||!mw.Api)return Promise.resolve({dialogs:[],error:'Страница NPC не найдена.'});
    var cachedNpcDialogues=hcmCacheGet(HCM_NPC_DIALOGUE_CACHE,key);if(cachedNpcDialogues)return Promise.resolve(cachedNpcDialogues);
    if(HCM_NPC_DIALOGUE_PENDING[key])return HCM_NPC_DIALOGUE_PENDING[key];
    var request=hcmLoadNpcDialogueNames(href).then(function(names){
      if(!names.length)return {dialogs:[],error:''};
      return Promise.all(names.map(function(name){
        var templateTitle=/^Шаблон\s*:/i.test(name)?name:'Шаблон:'+name;
        return hcmDialogueApiPage(templateTitle).then(function(template){
          if(!template)throw new Error('Пустой ответ Wiki API для шаблона: '+templateTitle);
          return hcmDialogueParseTemplate(template,name);
        });
      })).then(function(dialogs){return {dialogs:dialogs,error:''};});
    }).catch(function(error){
      if(window.console&&console.warn)console.warn('[XRMPE] Не удалось загрузить диалоги NPC «'+page+'».',error);
      return {dialogs:[],error:'Не удалось загрузить диалоги из Wiki. Повторите открытие вкладки позже.'};
    }).then(function(result){if(!result.error)hcmCacheSet(HCM_NPC_DIALOGUE_CACHE,key,result,HCM_NPC_DIALOGUE_CACHE_MAX);return result;});
    HCM_NPC_DIALOGUE_PENDING[key]=request.then(function(result){delete HCM_NPC_DIALOGUE_PENDING[key];return result;});
    return HCM_NPC_DIALOGUE_PENDING[key];
  }
  function loadQuestCardConditions(quest){
    var page=npcQuestPageTitle(quest);if(!page)return Promise.resolve(null);
    var key=page.toLowerCase(),cachedQuestConditions=hcmCacheGet(HCM_QUEST_CARD_CONDITIONS_CACHE,key);if(cachedQuestConditions)return Promise.resolve(cachedQuestConditions);
    if(HCM_QUEST_CARD_CONDITIONS_PENDING[key])return HCM_QUEST_CARD_CONDITIONS_PENDING[key];
    if(!window.mw||!mw.Api)return Promise.resolve(null);
    var request=hcmApiGetCached({action:'query',prop:'revisions',titles:page,rvprop:'content',rvslots:'main',format:'json',formatversion:2}).then(function(result){
      var pages=result&&result.query&&result.query.pages,pageData=Array.isArray(pages)?pages[0]:null;
      var content=pageData&&pageData.revisions&&pageData.revisions[0]&&pageData.revisions[0].slots&&pageData.revisions[0].slots.main&&pageData.revisions[0].slots.main.content;
      if(!content)return null;
      var data={acquisition:parseQuestCardConditionValue(content,'Условия получения'),completion:parseQuestCardConditionValue(content,'Условия выполнения')};
      hcmCacheSet(HCM_QUEST_CARD_CONDITIONS_CACHE,key,data,HCM_QUEST_CARD_CONDITIONS_CACHE_MAX);return data;
    }).catch(function(error){if(window.console&&console.warn)console.warn('[XRMPE] Не удалось загрузить условия задания «'+page+'».',error);return null;});
    HCM_QUEST_CARD_CONDITIONS_PENDING[key]=request.then(function(value){delete HCM_QUEST_CARD_CONDITIONS_PENDING[key];return value;});
    return HCM_QUEST_CARD_CONDITIONS_PENDING[key];
  }
  function npcQuestPreviewImage(quest){
    var value=quest&&(quest.previewImage||quest.preview_image||quest.preview||quest.previewUrl||quest.preview_url||quest.image);
    if(value&&typeof value==='object')value=value.url||value.src||value.image||value.file||value.title||'';
    return String(value||'').trim();
  }
  function hcmNpcProfileData(m){
    var c=category(m);if(!isCharacter(m)||!c)return null;
    var p=m&&m.popup||{},n=p.npc||{};
    var cloneSourceId=String(m&&m.cloneOf||n.cloneOf||'');
    if(cloneSourceId&&Array.isArray(markers)){
      var cloneSource=markers.find(function(candidate){return candidate&&String(candidate.id)===cloneSourceId;});
      if(cloneSource&&cloneSource.popup){
        p=cloneSource.popup;
        n=p.npc||{};
      }
    }
    var roles=Array.isArray(n.roles)&&n.roles.length?n.roles:(Array.isArray(p.roles)?p.roles:[]);
    var status=String(n.status||'alive').toLowerCase()==='dead'?'dead':'alive';
    var inventory=n.inventory||{};
    var hasNpcInventory=Object.keys(inventory).some(function(k){return Array.isArray(inventory[k])&&inventory[k].length;});
    if(!hasNpcInventory&&p.inventory&&typeof p.inventory==='object')inventory=p.inventory;
    var quests=npcQuestSource(n,p);
    var hasInventory=Object.keys(inventory).some(function(k){return Array.isArray(inventory[k])&&inventory[k].length;});
    /* Dead NPCs have one canonical personal-loot source: npc.corpseInventory.
       Living NPC inventory/trade data keeps its existing structure. */
    var inventoryItems=status==='dead'?(Array.isArray(n.corpseInventory)?n.corpseInventory:[]):(Array.isArray(n.inventoryItems)?n.inventoryItems:(Array.isArray(p.inventoryItems)?p.inventoryItems:(Array.isArray(n.inventory&&n.inventory.items)?n.inventory.items:[])));
    if(status!=='dead'&&!inventoryItems.length&&inventory&&typeof inventory==='object'){
      ['weapons','ammunition','armour','medical','supplies','detectors','modules','other'].forEach(function(group){
        if(!Array.isArray(inventory[group]))return;
        inventory[group].forEach(function(entry){if(entry&&typeof entry==='object')inventoryItems.push(entry);});
      });
    }
    return {popup:p,npc:n,roles:roles,inventory:inventory,quests:quests,status:status,inventoryItems:inventoryItems,hasInventory:hasInventory};
  }

  function hcmNpcPreviewPlainText(value){
    return String(value||'').replace(/\{\{[\s\S]*?\}\}/g,' ').replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/<br\s*\/?\s*>/gi,' ').replace(/<\/?(?:div|p|span|small|b|strong|i|em|nowiki)[^>]*>/gi,' ').replace(/<[^>]*>/g,' ').replace(/'''?/g,'').replace(/&nbsp;/gi,' ').replace(/&quot;/gi,'"').replace(/&#39;/g,"'").replace(/&amp;/gi,'&').replace(/={2,}/g,' ').replace(/\s{2,}/g,' ').trim();
  }
  function hcmNpcPreviewQuestState(quest){
    var raw=quest&&(quest.status||quest.state||quest.availability||quest.availabilityStatus||quest.availability_status);
    if(raw===undefined||raw===null||raw===''){
      if(typeof (quest&&quest.available)==='boolean')raw=quest.available?'available':'unavailable';
      else if(typeof (quest&&quest.isAvailable)==='boolean')raw=quest.isAvailable?'available':'unavailable';
      else if(typeof (quest&&quest.is_available)==='boolean')raw=quest.is_available?'available':'unavailable';
    }
    var value=String(raw===undefined||raw===null?'':raw).trim().toLowerCase();
    if(/^(available|доступно|доступен|доступна|доступны|open)$/.test(value))return {key:'available',icon:'✓',label:'ДОСТУПНО'};
    if(/^(unavailable|недоступно|недоступен|недоступна|locked|заблокировано)$/.test(value))return {key:'unavailable',icon:'×',label:'НЕДОСТУПНО'};
    if(/^(completed|complete|done|выполнено|завершено|пройдено)$/.test(value))return {key:'completed',icon:'✓',label:'ВЫПОЛНЕНО'};
    if(/^(active|in_progress|started|в процессе|активно|начато)$/.test(value))return {key:'active',icon:'•',label:'АКТИВНО'};
    return {key:'unknown',icon:'•',label:''};
  }
  function hcmBuildNpcHoverPreview(m,tooltip){
    var d=hcmNpcProfileData(m);if(!d)return false;
    var c=category(m),p=d.popup||{},n=d.npc||{},quests=Array.isArray(d.quests)?d.quests:[];
    tooltip.classList.add('hcm-pin-tooltip--npc-preview');tooltip.innerHTML='';
    var head=el('div','hcm-npc-preview-head');
    var portraitWrap=el('div','hcm-npc-preview-portrait-wrap');
    var noImage=el('span','hcm-npc-preview-no-image','NO IMAGE');
    var portrait=el('img','hcm-npc-preview-portrait');portrait.alt='';portrait.hidden=true;
    portraitWrap.appendChild(noImage);portraitWrap.appendChild(portrait);
    setPhotoFile(portrait,p.image,function(){portrait.hidden=true;noImage.hidden=false;},function(){noImage.hidden=true;portrait.hidden=false;});
    head.appendChild(portraitWrap);
    var identity=el('div','hcm-npc-preview-identity');
    identity.appendChild(el('small','hcm-npc-preview-kicker',String(c&&c.name||'ПЕРСОНАЖ').toUpperCase()));
    identity.appendChild(el('strong','hcm-npc-preview-name',String(p.callsign||n.callsign||title(m)).trim()));
    var affiliationRaw=String(n.affiliation||n.faction||p.affiliation||p.faction||'').trim();
    var factionNames={dolg:'Долг',freedom:'Свобода',loner:'Вольные сталкеры',stalker:'Вольные сталкеры',free_stalkers:'Вольные сталкеры','вольные сталкеры':'Вольные сталкеры',bandit:'Бандиты',mercenary:'Наёмники',military:'Военные',ecologist:'Учёные',scientist:'Учёные',clear_sky:'Чистое небо',monolith:'Монолит'};
    var affiliation=factionNames[affiliationRaw.toLowerCase()]||affiliationRaw;
    if(affiliation){
      var factionRow=el('div','hcm-npc-preview-faction');
      factionRow.appendChild(el('span','hcm-npc-preview-faction-label','Группировка:'));
      var factionIconRef=xrmpeGetFactionIconRef(n,p);
      if(factionIconRef){
        var factionIcon=el('img','hcm-npc-preview-faction-icon');factionIcon.alt='';factionIcon.setAttribute('aria-hidden','true');
        factionIcon.onerror=function(){if(factionIcon.parentNode)factionIcon.parentNode.removeChild(factionIcon);};
        if(/^data:image\//i.test(String(factionIconRef))||/^https?:\/\//i.test(String(factionIconRef)))factionIcon.src=factionIconRef;
        else setFile(factionIcon,factionIconRef,function(){if(factionIcon.parentNode)factionIcon.parentNode.removeChild(factionIcon);});
        factionRow.appendChild(factionIcon);
      }
      factionRow.appendChild(el('span','hcm-npc-preview-faction-value',affiliation));
      identity.appendChild(factionRow);
    }
    if(d.status==='dead')identity.appendChild(el('span','hcm-npc-preview-status','ПОГИБШИЙ'));
    head.appendChild(identity);tooltip.appendChild(head);
    var description=hcmNpcPreviewPlainText(p.shortDescription||p.summary||p.description||n.description||m.description||p.text||'');
    if(description){if(description.length>230)description=description.slice(0,227).replace(/\s+\S*$/,'')+'…';tooltip.appendChild(el('div','hcm-npc-preview-description',description));}
    if(quests.length){
      var questSection=el('div','hcm-npc-preview-quests'),questHead=el('div','hcm-npc-preview-quests-head');
      questHead.appendChild(el('span','','ЗАДАНИЯ'));
      var questCountMod10=quests.length%10,questCountMod100=quests.length%100;
      var questWord=questCountMod10===1&&questCountMod100!==11?'задание':(questCountMod10>=2&&questCountMod10<=4&&(questCountMod100<12||questCountMod100>14)?'задания':'заданий');
      questHead.appendChild(el('span','hcm-npc-preview-quests-count',quests.length+' '+questWord));
      questSection.appendChild(questHead);
      quests.slice(0,2).forEach(function(quest){
        var state=hcmNpcPreviewQuestState(quest),row=el('div','hcm-npc-preview-quest hcm-npc-preview-quest--'+state.key);
        row.appendChild(el('span','hcm-npc-preview-quest-icon',state.icon));
        row.appendChild(el('span','hcm-npc-preview-quest-title',String(quest&&quest.title||'Задание')));
        row.appendChild(el('span','hcm-npc-preview-quest-state',state.label));
        questSection.appendChild(row);
      });
      if(quests.length>2)questSection.appendChild(el('div','hcm-npc-preview-more','Ещё '+(quests.length-2)+' заданий'));
      tooltip.appendChild(questSection);
    }
    tooltip.appendChild(el('div','hcm-npc-preview-footer','НАЖМИТЕ НА МАРКЕР — ПОЛНЫЙ ПРОФИЛЬ'));
    return true;
  }

  function hcmRenderNpcProfile(m){
    var d=hcmNpcProfileData(m);if(!d)return false;
    var c=category(m),p=d.popup,n=d.npc,inv=d.inventory,roles=d.roles,quests=d.quests,status=d.status,inventoryItems=d.inventoryItems;
    popup.classList.remove('hcm-popup--stash-inventory');
    popupContent.className='hcm-popup-content xrmpe-trader2';
    popupClose.style.setProperty('display','none','important');
    popup.style.setProperty('background','rgba(0,0,0,.82)','important');
    popup.style.setProperty('backdrop-filter','blur(7px)','important');
    popup.style.setProperty('-webkit-backdrop-filter','blur(7px)','important');
    popupCard.style.setProperty('width','100%','important');
    popupCard.style.setProperty('max-width','100%','important');
    popupCard.style.setProperty('height','100%','important');
    popupCard.style.setProperty('max-height','100%','important');
    popupCard.style.setProperty('min-height','0','important');
    popupCard.style.setProperty('overflow','hidden','important');
    popupCard.style.setProperty('background','transparent','important');
    popupCard.style.setProperty('border','0','important');
    popupCard.style.setProperty('border-radius','2px','important');
    popupCard.style.setProperty('box-shadow','none','important');
    popupContent.style.cssText='height:100%;width:100%;padding:0!important;background:transparent!important;display:flex!important;flex-direction:column!important;box-sizing:border-box;overflow:hidden!important';
    /* Trader/NPC interface presentation is supplied by MediaWiki:InterMap.css. */
    /* Stage 8: static NPC personal-inventory CSS is loaded from MediaWiki:InterMap.css. */
    popupContent.innerHTML='';
    var shell=el('div','t2-shell');shell.setAttribute('aria-label','Инвентарь торговца');
    var left=el('aside','t2-profile');
    var profileHead=el('div','t2-profile-head');
    var portraitWrap=el('div','t2-portrait-wrap');
    /* Keep a transparent, framed surface visible while the portrait resolves. */
    var portraitHasInventory=!!(d.hasInventory||(Array.isArray(inventoryItems)&&inventoryItems.length));
    var portraitFrame=el('div','t2-portrait-frame'+(portraitHasInventory?' t2-portrait-frame--inventory':''));
    portraitFrame.classList.add('is-loading');
    var portraitEmpty=el('span','t2-portrait-empty','NO IMAGE');portraitEmpty.hidden=true;
    var portrait=el('img','t2-portrait');portrait.alt='';
    function setPortraitPlaceholder(show){
      var visible=!!show;
      portraitFrame.classList.toggle('is-loading',!visible&&!portrait.classList.contains('hcm-photo-loaded'));
      portraitFrame.classList.toggle('is-empty',visible);
      portraitEmpty.hidden=!visible;
    }
    portraitFrame.appendChild(portraitEmpty);
    portraitFrame.appendChild(portrait);
    setPhotoFile(portrait,p.image,function(){setPortraitPlaceholder(true);},function(){setPortraitPlaceholder(false);});
    var profileActions=el('div','t2-profile-actions');
    function makeProfileAction(kind,label,active){
      var button=el('button','t2-profile-action xrmpe-map-action'+(kind==='wiki'?' t2-profile-action--wiki':'')+(active?' is-active':''));
      button.type='button';xrmpeSetMapActionTooltip(button,label);
      if(kind==='copy')button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg>';
      else if(kind==='found')button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"></path></svg>';
      else if(kind==='favorite')button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"></path></svg>';
      else button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7"></path><path d="M10 14L21 3"></path><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"></path></svg>';
      return button;
    }
    var profileCopy=makeProfileAction('copy','Копировать ссылку на метку',false);
    profileCopy.addEventListener('click',function(e){
      e.preventDefault();e.stopPropagation();
      var url=new URL(window.location.href);url.searchParams.set('marker',m.id);var value=url.toString();
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(value).then(function(){xrmpeSetMapActionCopied(profileCopy);}).catch(function(){window.prompt('Скопируйте ссылку на метку:',value);});
      }else window.prompt('Скопируйте ссылку на метку:',value);
    });
    profileActions.appendChild(profileCopy);
    var profileDone=makeProfileAction('found',found[m.id]?'Снять отметку «Найдено»':'Объект найден',!!found[m.id]);
    profileDone.setAttribute('aria-pressed',found[m.id]?'true':'false');
    profileDone.addEventListener('click',function(e){
      e.preventDefault();e.stopPropagation();found[m.id]=!found[m.id];
      try{localStorage.setItem(storeKey,JSON.stringify(found));}catch(err){}
      profileDone.classList.toggle('is-active',!!found[m.id]);profileDone.setAttribute('aria-pressed',found[m.id]?'true':'false');
      xrmpeSetMapActionTooltip(profileDone,found[m.id]?'Снять отметку «Найдено»':'Объект найден');renderPins();updateProgress();
    });
    profileActions.appendChild(profileDone);
    var profileFavorite=makeProfileAction('favorite',favorites[m.id]?'Убрать из избранного':'Добавить в избранное',!!favorites[m.id]);
    profileFavorite.setAttribute('aria-pressed',favorites[m.id]?'true':'false');
    profileFavorite.addEventListener('click',function(e){
      e.preventDefault();e.stopPropagation();favorites[m.id]=!favorites[m.id];
      try{localStorage.setItem(favKey,JSON.stringify(favorites));}catch(err){}
      profileFavorite.classList.toggle('is-active',!!favorites[m.id]);profileFavorite.setAttribute('aria-pressed',favorites[m.id]?'true':'false');
      xrmpeSetMapActionTooltip(profileFavorite,favorites[m.id]?'Убрать из избранного':'Добавить в избранное');renderFavorites();
    });
    profileActions.appendChild(profileFavorite);
    var resolvedNpcWikiHref=xrmpeResolveWikiLink(d.popup&&d.popup.link)||xrmpeResolveWikiLink(m.popup&&m.popup.link)||xrmpeResolveWikiLink(n.wikiPage||n.wiki_page||n.pageTitle||n.page_title||n.page||'');
    if(resolvedNpcWikiHref){
      var profileWiki=makeProfileAction('wiki','Открыть страницу',false);
      xrmpeSetMapActionTooltip(profileWiki,'Открыть страницу');
      profileWiki.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();xrmpeHideMapActionTooltip(profileWiki);window.open(resolvedNpcWikiHref,'_blank','noopener');});
      profileActions.appendChild(profileWiki);
    }
    portraitWrap.appendChild(profileActions);
    portraitWrap.appendChild(portraitFrame);profileHead.appendChild(portraitWrap);
    var identity=el('div','t2-identity');
    var callsign=String(p.callsign||n.callsign||title(m)).trim();identity.appendChild(el('div','t2-name',callsign));if(status==='dead'){var deadBadge=el('div','t2-status-dead');deadBadge.appendChild(el('span','t2-status-dead-icon','✕'));deadBadge.appendChild(el('span','','ПОГИБШИЙ'));identity.appendChild(deadBadge);}
    var roleNames={trader:'Торговец',medic:'Медик',mechanic:'Техник',technician:'Техник',quest_giver:'Квестодатель',guide:'Проводник',scientist:'Учёный'};
    var meta=el('div','t2-meta');
    var roleText=roles.map(function(r){return roleNames[r]||r;}).filter(Boolean).join(' · ')||String(p.role||n.role||c.name||'Персонаж');meta.appendChild(el('div','t2-role',roleText));
    var factionNames={'dolg':'Долг','freedom':'Свобода','loner':'Вольные сталкеры','stalker':'Вольные сталкеры','free_stalkers':'Вольные сталкеры','вольные сталкеры':'Вольные сталкеры','bandit':'Бандиты','mercenary':'Наёмники','military':'Военные','ecologist':'Учёные','clear_sky':'Чистое небо','monolith':'Монолит'};
    var affiliationRaw=String(n.affiliation||n.faction||p.affiliation||p.faction||'').trim();
    var affiliation=factionNames[affiliationRaw.toLowerCase()]||affiliationRaw;
    if(affiliation){var faction=el('div','t2-faction');var factionIcon=xrmpeGetFactionIconRef(n,p);if(factionIcon){var fi=el('img','');if(/^data:image\//i.test(String(factionIcon))||/^https?:\/\//i.test(String(factionIcon)))fi.src=factionIcon;else setFile(fi,factionIcon);faction.appendChild(fi);}faction.appendChild(el('span','',affiliation));meta.appendChild(faction);}
    identity.appendChild(meta);
    profileHead.appendChild(identity);
    function traderPlainText(value){return String(value||'').replace(/\{\{[\s\S]*?\}\}/g,' ').replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/?(?:div|p|span|small|b|strong|i|em)[^>]*>/gi,' ').replace(/&nbsp;/gi,' ').replace(/&quot;/gi,'"').replace(/&#39;/g,"'").replace(/&amp;/gi,'&').replace(/={2,}[^\n]*={2,}/g,' ').replace(/\s{2,}/g,' ').trim();}
    var npcDescription=traderPlainText(p.description||n.description||m.description||p.text||'');var descriptionBox=el('div','t2-description'+(!npcDescription?' t2-description--empty':''));descriptionBox.appendChild(el('div','t2-description-content',npcDescription));left.appendChild(descriptionBox);
    var leftNav=el('nav','t2-left-nav');
    var navButtons=[];
    var serviceCandidates=[p.services,n.services,p.serviceList,n.serviceList];
    var npcServices=p.services||n.services||{};
    var npcRoutes=p.routes||n.routes||npcServices.routes||{};
    var configuredRouteItems=Array.isArray(npcRoutes)?npcRoutes:(Array.isArray(npcRoutes.items)?npcRoutes.items:[]);
    function serviceFlagAllows(value){
      if(value===undefined||value===null)return true;
      if(typeof value==='boolean')return value;
      if(typeof value==='number')return value>0;
      var text=String(value).trim().toLowerCase();
      return !!text&&['0','false','off','no','none','disabled','нет','выкл','inactive','unavailable'].indexOf(text)===-1;
    }
    function serviceEntryIsActive(value){
      if(value===null||value===undefined||value===false)return false;
      if(typeof value==='boolean')return false;
      if(typeof value==='number')return isFinite(value)&&value>0;
      if(typeof value==='string')return !!value.trim()&&['0','false','off','no','none','disabled','нет','выкл'].indexOf(value.trim().toLowerCase())===-1;
      if(Array.isArray(value))return value.some(serviceEntryIsActive);
      if(typeof value!=='object')return false;
      var keys=Object.keys(value);if(!keys.length)return false;
      var flags=['enabled','active','available','isEnabled','isActive','isAvailable','visible'];
      for(var fi=0;fi<flags.length;fi++)if(Object.prototype.hasOwnProperty.call(value,flags[fi])&&!serviceFlagAllows(value[flags[fi]]))return false;
      var actionKeys=['action','callback','handler','command','effect','serviceId','service_id','method','script','function','url','serviceType','service_type'];
      var hasAction=actionKeys.some(function(key){return Object.prototype.hasOwnProperty.call(value,key)&&serviceFlagAllows(value[key]);});
      if(hasAction)return true;
      var hasEnabledFlag=flags.some(function(key){return Object.prototype.hasOwnProperty.call(value,key)&&serviceFlagAllows(value[key]);});
      var hasIdentity=['id','name','title','label','service','type'].some(function(key){return Object.prototype.hasOwnProperty.call(value,key)&&String(value[key]||'').trim();});
      var price=Number(value.price!==undefined?value.price:(value.cost!==undefined?value.cost:value.amount));
      /* A named free-text description is not necessarily a usable NPC service.
         Require an action, an explicit enabled service, or a priced offering. */
      if(hasEnabledFlag&&hasIdentity)return true;
      return hasIdentity&&isFinite(price)&&price>0;
    }
    function countConfiguredServices(value){
      if(value===null||value===undefined)return 0;
      if(Array.isArray(value))return value.filter(serviceEntryIsActive).length;
      if(typeof value==='object'){
        var keys=Object.keys(value);if(!keys.length)return 0;
        var recordKeys=['id','name','title','label','service','description','type','cost','price','amount','action','callback','handler','command','effect','serviceId','service_id','method','script','function','url','serviceType','service_type','enabled','active','available','isEnabled','isActive','isAvailable','visible'];
        var looksLikeRecord=keys.some(function(key){return recordKeys.indexOf(key)!==-1;});
        if(looksLikeRecord)return serviceEntryIsActive(value)?1:0;
        return keys.reduce(function(total,key){var entry=value[key];if(typeof entry==='boolean')return total+(entry?1:0);return total+countConfiguredServices(entry);},0);
      }
      return serviceEntryIsActive(value)?1:0;
    }
    var serviceCount=serviceCandidates.reduce(function(max,value){return Math.max(max,countConfiguredServices(value));},0);
    var dialogEntries=p.dialogue||p.dialog||n.dialogue||n.dialog||[];
    var dialogCount=Array.isArray(dialogEntries)?dialogEntries.length:(dialogEntries&&typeof dialogEntries==='object'?Object.keys(dialogEntries).length:0);
    // A quest giver is the same character type as a quest NPC (category quest_nps).
    // Quest NPCs may also trade, but their primary workspace must always be Quests.
    var roleKeys=roles.map(function(r){return String(r).toLowerCase();});
    var isQuestGiverCategory=String(m&&m.categoryId||'').toLowerCase()==='quest_nps';
    var isQuestGiver=isQuestGiverCategory||roleKeys.indexOf('quest_giver')!==-1;
    var hasTradeRole=roleKeys.some(function(r){return ['trader','medic','mechanic','technician'].indexOf(r)!==-1;});
    var isGuide=String(m&&m.categoryId||'').toLowerCase()==='guide'||roleKeys.indexOf('guide')!==-1;
    var isMedic=String(m&&m.categoryId||'').toLowerCase()==='medic'||roleKeys.indexOf('medic')!==-1;
    var isTechnician=['mechanic','technician'].indexOf(String(m&&m.categoryId||'').toLowerCase())!==-1||roleKeys.some(function(role){return ['mechanic','technician'].indexOf(role)!==-1;});
    if(isMedic&&npcServices.enabled!==false){var medicItems=Array.isArray(npcServices)?npcServices:(Array.isArray(npcServices.items)?npcServices.items:[]);serviceCount=Math.max(serviceCount,medicItems.length||4);}
    if(isGuide&&npcRoutes.enabled!==false)serviceCount=Math.max(serviceCount,configuredRouteItems.length||2);
    var hasPersonalInventory=status==='dead'||isQuestGiver||!hasTradeRole;
    var t2MenuSvgPaths={
      trade:'<path d="M3 7h18v13H3z"/><path d="M7 7V4h10v3M7 12h10M7 16h6"/>',
      quests:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z"/><path d="M9.7 9a2.4 2.4 0 1 1 4.1 1.7c-1.1 1-1.8 1.3-1.8 2.8M12 16.8v.1"/>',
      services:'<path d="M9 4.5 4.5 9l10.5 10.5L19.5 15z"/><path d="m14.5 5 4.5 4.5M4 20l5-5M15 4l5 5"/>',
      dialog:'<path d="M4 5.5h16v12H9l-5 3z"/><path d="M8 10h8M8 13.5h5"/>',
      inventory:'<path d="M4 7h16v14H4z"/><path d="M8 7V4h8v3M4 11h16M10 14h4"/>',
      all:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
      weapons:'<path d="m3 17 10-10 2 2L5 19H3z"/><path d="m13 7 2-2 4 4-2 2M8 12l4 4M16 14l4 4"/>',
      ammunition:'<path d="M7 4h10v16H7z"/><path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h6"/>',
      outfits:'<path d="m8 4 4-2 4 2 4 3-2 5-2-1v9H8v-9l-2 1-2-5z"/><path d="M12 2v5M9 11h6"/>',
      helmets:'<path d="M4 14a8 8 0 0 1 16 0v3H4z"/><path d="M3 17h18M8 14h8"/>',
      detectors:'<circle cx="12" cy="12" r="8"/><path d="M12 12 16.5 8M12 4v2M20 12h-2M12 20v-2M4 12h2"/>',
      artifacts:'<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
      medical:'<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
      supplies:'<path d="M4 7h16v13H4z"/><path d="M4 10h16M8 4h8v3M8 14h8"/>',
      equipment:'<path d="M5 5h14v14H5z"/><path d="M9 9h6v6H9z"/>',
      tools:'<path d="m14 6 4-3 3 3-3 4-3-1-8 8-3-3 8-8z"/><path d="m5 17 2 2"/>',
      modules:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
      consumables:'<path d="M7 3h10v3l2 2v12H5V8l2-2z"/><path d="M7 6h10M9 12h6"/>',
      questitems:'<path d="m12 3 8 5v8l-8 5-8-5V8z"/><path d="m9 12 2 2 4-4"/>',
      other:'<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>'
    };
    function t2MenuIcon(key,className){
      var node=el('span','t2-menu-svg'+(className?' '+className:''));
      node.setAttribute('aria-hidden','true');
      node.innerHTML='<svg viewBox="0 0 24 24" focusable="false" xmlns="http://www.w3.org/2000/svg">'+(t2MenuSvgPaths[key]||t2MenuSvgPaths.other)+'</svg>';
      return node;
    }
    var navEntries;
    if(isQuestGiver){
      navEntries=[{key:'quests',icon:'ⓘ',label:'Задания',count:quests.length},{key:'inventory',icon:'▣',label:'Снаряжение',count:inventoryItems.length},{key:'services',icon:'⚒',label:'Услуги',count:serviceCount},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }else if(isGuide){
      var guidePrimary=quests.length>=serviceCount?'quests':'services';
      var guideQuestEntry={key:'quests',icon:'ⓘ',label:'Задания',count:quests.length};
      var guideServiceEntry={key:'services',icon:'⚒',label:'Услуги',count:serviceCount};
      navEntries=guidePrimary==='quests'?[guideQuestEntry,guideServiceEntry,{key:'inventory',icon:'▣',label:'Инвентарь',count:inventoryItems.length},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}]:[guideServiceEntry,guideQuestEntry,{key:'inventory',icon:'▣',label:'Инвентарь',count:inventoryItems.length},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }else if(hasPersonalInventory){
      navEntries=[{key:'inventory',icon:'▣',label:'Инвентарь',count:inventoryItems.length},{key:'quests',icon:'ⓘ',label:'Задания',count:quests.length},{key:'services',icon:'⚒',label:'Услуги',count:serviceCount},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }else{
      navEntries=[{key:'trade',icon:'▱',label:'Торговля',count:0},{key:'quests',icon:'ⓘ',label:'Задания',count:quests.length},{key:'services',icon:'⚒',label:'Услуги',count:serviceCount},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }
    var npcNavPngFiles={
      inventory:'XRMPE_Character_Inventory.png',
      quests:'XRMPE_Character_Quests.png',
      trade:'XRMPE_Character_Trade.png',
      services:'XRMPE_Character_Services.png',
      dialog:'XRMPE_Character_Dialogue.png'
    };
    navEntries.forEach(function(entry,index){
      var b=el('button','t2-nav-button'+(index===0?' is-active':''));b.type='button';b.setAttribute('data-section',entry.key);
      var iconWrap=t2MenuIcon(entry.key,'t2-nav-icon');
      b.appendChild(iconWrap);b.appendChild(el('span','',entry.label));b.appendChild(el('span','t2-nav-count',String(entry.count)));navButtons.push(b);leftNav.appendChild(b);
    });
    left.appendChild(leftNav);

    var center=el('section','t2-catalog');center.appendChild(profileHead);
    var categoryDefs=[
      {key:'all',label:'Все товары',icon:'all'},
      {key:'weapons',label:'Оружие',icon:'weapons'},
      {key:'ammunition',label:'Боеприпасы',icon:'ammunition'},
      {key:'outfits',label:'Броня',icon:'outfits'},
      {key:'helmets',label:'Шлемы',icon:'helmets'},
      {key:'detectors',label:'Детекторы',icon:'detectors'},
      {key:'artifacts',label:'Артефакты',icon:'artifacts'},
      {key:'medical',label:'Медикаменты',icon:'medical'},
      {key:'supplies',label:'Провизия',icon:'supplies'},
      {key:'equipment',label:'Снаряжение',icon:'equipment'},
      {key:'tools',label:'Инструменты',icon:'tools'},
      {key:'modules',label:'Модули',icon:'modules'},
      {key:'consumables',label:'Расходники',icon:'consumables'},
      {key:'questitems',label:'Квестовые',icon:'questitems'},
      {key:'other',label:'Разное',icon:'other'}
    ];
    var allTradeItems=[];
    Object.keys(inv).forEach(function(invKey){if(!Array.isArray(inv[invKey]))return;inv[invKey].forEach(function(entry){
      if(!entry||typeof entry!=='object')return;
      var itemId=String(entry.itemId||entry.id||'').trim();if(!itemId)return;
      var master=findCanonicalItemRecord(itemId),copy=Object.assign({},entry,master);
      copy.id=master.id||itemId;copy.itemId=itemId;
      copy.image=master.icon_file||master.iconFile||master.image||master.icon||master.img||entry.image||'';
      copy.name=master.name||master.title||master.displayName||entry.name||itemId||'Предмет';
      copy.description=master.description||master.description_ru||master.descriptionRu||master.desc||entry.description||'';
      var rawCategory=String(master.category||master.itemCategory||'').toUpperCase(),rawType=String(master.type||master.itemType||'').toUpperCase();
      var base=Number(master.basePrice!==undefined?master.basePrice:(master.base_price!==undefined?master.base_price:master.price));
      var min=Number(entry.markupMin!==undefined?entry.markupMin:1),max=Number(entry.markupMax!==undefined?entry.markupMax:min);
      if(!isFinite(min)||min<0)min=1;if(!isFinite(max)||max<0)max=min;
      if(isFinite(base)&&base>=0)copy._tradePrice=Math.round(base*((Math.min(min,max)+Math.max(min,max))/2));
      else delete copy._tradePrice;
      copy._tradeCategory=rawCategory;copy._tradeType=rawType;copy._inventoryGroup=invKey;
      allTradeItems.push(copy);
    });});
    var tradeNavButton=leftNav.querySelector('.t2-nav-button[data-section="trade"]');if(tradeNavButton){var tradeCount=tradeNavButton.querySelector('.t2-nav-count');if(tradeCount)tradeCount.textContent=String(allTradeItems.length);}
    var equipmentItems=isQuestGiver?allTradeItems:inventoryItems;
    var navCountValues={trade:allTradeItems.length,quests:quests.length,services:serviceCount,dialog:dialogCount,inventory:equipmentItems.length};
    navButtons.forEach(function(button){var key=button.getAttribute('data-section'),countNode=button.querySelector('.t2-nav-count');if(countNode&&Object.prototype.hasOwnProperty.call(navCountValues,key))countNode.textContent=String(navCountValues[key]);});
    /* Sort the source entries before the initial section is selected. Stable ties retain the role's original priority. */
    var navOriginalOrder=new Map();
    navEntries.forEach(function(entry,index){navOriginalOrder.set(entry.key,index);});
    navEntries.forEach(function(entry){if(Object.prototype.hasOwnProperty.call(navCountValues,entry.key))entry.count=Number(navCountValues[entry.key])||0;});
    navEntries.sort(function(a,b){
      var aCount=Math.max(0,Number(a.count)||0),bCount=Math.max(0,Number(b.count)||0);
      var aHasContent=aCount>0?1:0,bHasContent=bCount>0?1:0;
      if(aHasContent!==bHasContent)return bHasContent-aHasContent;
      if(aCount!==bCount)return bCount-aCount;
      return navOriginalOrder.get(a.key)-navOriginalOrder.get(b.key);
    });
    var navButtonByKey=Object.create(null);
    navButtons.forEach(function(button){navButtonByKey[button.getAttribute('data-section')]=button;});
    navButtons=[];
    var sortedNavButtons=[];
    navEntries.forEach(function(entry,index){
      var button=navButtonByKey[entry.key];
      if(!button)return;
      button.classList.toggle('is-active',index===0);
      var countNode=button.querySelector('.t2-nav-count');
      if(countNode)countNode.textContent=String(Math.max(0,Number(entry.count)||0));
      button.style.setProperty('order',String(index),'important');
      sortedNavButtons.push(button);
    });
    /* Rebuild the navigation in the computed order; do not rely on CSS order alone. */
    sortedNavButtons.forEach(function(button){leftNav.appendChild(button);navButtons.push(button);});
    leftNav.style.setProperty('display','flex','important');
    leftNav.style.setProperty('flex-direction','column','important');
    leftNav.style.setProperty('align-items','stretch','important');
    leftNav.style.setProperty('grid-auto-flow','unset','important');
    function categoryForItem(item){
      var values=[String(item._tradeCategory||'').toUpperCase(),String(item._tradeType||'').toUpperCase()];
      if(values.indexOf('MEDICAL')!==-1||values.indexOf('MEDICINE')!==-1||values.indexOf('MEDICAMENT')!==-1)return 'medical';
      if(values.indexOf('WEAPON')!==-1||values.indexOf('WEAPONS')!==-1||values.indexOf('GUN')!==-1)return 'weapons';
      if(values.indexOf('AMMO')!==-1||values.indexOf('AMMUNITION')!==-1)return 'ammunition';
      if(values.indexOf('OUTFIT')!==-1||values.indexOf('OUTFITS')!==-1||values.indexOf('ARMOUR')!==-1||values.indexOf('ARMOR')!==-1)return 'outfits';
      if(values.indexOf('HELMET')!==-1)return 'helmets';
      if(values.indexOf('DETECTOR')!==-1)return 'detectors';
      if(values.indexOf('ARTIFACT')!==-1||values.indexOf('ARTIFACTS')!==-1||values.indexOf('ARTEFACT')!==-1||values.indexOf('ARTEFACTS')!==-1)return 'artifacts';
      if(values.indexOf('ADDON')!==-1||values.indexOf('MODULE')!==-1||values.indexOf('ATTACHMENT')!==-1)return 'modules';
      if(values.indexOf('CONSUMABLE')!==-1||values.indexOf('CONSUMABLES')!==-1||values.indexOf('SUPPLY')!==-1||values.indexOf('SUPPLIES')!==-1)return 'consumables';
      if(values.indexOf('GADGET')!==-1)return 'equipment';
      if(values.indexOf('TOOL')!==-1||values.indexOf('INSTRUMENT')!==-1)return 'tools';
      if(values.indexOf('QUEST_ITEM')!==-1)return 'questitems';
      return 'other';
    }
    var categories=categoryDefs.map(function(def){var items=def.key==='all'?allTradeItems:allTradeItems.filter(function(item){return categoryForItem(item)===def.key;});return {key:def.key,label:def.label,icon:def.icon,items:items};}).filter(function(category){return category.key==='all'||category.items.length>0;});
    var tabs=el('nav','t2-tabs');tabs.setAttribute('aria-label','Категории товаров');
    var stockHead=el('div','t2-stock-head');var stockLabel=el('span','','Все товары');var stockCount=el('span','t2-stock-count','');stockHead.appendChild(stockLabel);stockHead.appendChild(stockCount);center.appendChild(stockHead);
    var gridWrap=el('div','t2-grid-wrap');var grid=el('div','t2-grid');gridWrap.appendChild(grid);center.appendChild(gridWrap);
    var hoverTip=el('div','t2-tooltip');hoverTip.setAttribute('aria-hidden','true');shell.appendChild(hoverTip);
    function tooltipSection(label,values){if(!values||!values.length)return;var sec=el('div','t2-tooltip-section');sec.appendChild(el('div','t2-tooltip-label',label));sec.appendChild(el('div','t2-tooltip-values',values.join(' · ')));hoverTip.appendChild(sec);}
    function showItemTooltip(item,cell,hidePrice){
      hoverTip.innerHTML='';
      var imageWrap=el('div','t2-tooltip-hero');
      if(item.image){var im=el('img','t2-tooltip-image');im.alt='';setFile(im,item.image);imageWrap.appendChild(im);}
      hoverTip.appendChild(imageWrap);
      var titleRow=el('div','t2-tooltip-title-row');
      titleRow.appendChild(el('div','t2-tooltip-name',item.name||item.title||'Предмет'));
      var price=item._tradePrice!==undefined?item._tradePrice:item.price;
      if(!hidePrice&&price!==undefined&&price!==null)titleRow.appendChild(el('div','t2-tooltip-price',Number(price).toLocaleString('ru-RU')+' RU'));
      hoverTip.appendChild(titleRow);
      /* Dead NPC personal loot shares this tooltip, but its trader category list
         is built from the NPC's trade inventory and can be empty. Resolve the
         visible label from the canonical Module:Item category instead. */
      var canonicalTooltipRecord=findCanonicalItemRecord(item.itemId||item.item_id||item.id||item.section||item.name||item.title||'');
      var tooltipCategory=item._tradeCategory||item.category||item.itemCategory||
        canonicalTooltipRecord.category||canonicalTooltipRecord.itemCategory||'';
      var tooltipType=item._tradeType||item.type||item.itemType||canonicalTooltipRecord.type||canonicalTooltipRecord.itemType||'';
      var typeName=itemCategoryLabel(tooltipCategory);
      if(!typeName)typeName=itemCategoryLabel(tooltipType);
      if(!typeName){
        var fallbackCategory=categories.find(function(c){return c.key===categoryForItem(item);});
        typeName=fallbackCategory&&fallbackCategory.label||'';
      }
      /* Do not suppress the general weapon category: it is the category label,
         not a duplicate of the weapon's model/name or ammunition details. */
      if(typeName)hoverTip.appendChild(el('div','t2-tooltip-type',typeName));
      var desc=traderPlainText(item.description||item.desc||item.text||'');
      if(desc)hoverTip.appendChild(el('div','t2-tooltip-description',desc));
      function itemCaliber(x){return String(x&&(x.caliber||x.calibre||x.type_and_caliber||x.typeAndCaliber||x.ammo_type||x.ammoType||x.ammo_caliber||x.ammoCaliber||x.cartridge||x.cartridge_type||x.cartridgeType)||'').toLowerCase().replace(/\s+/g,'').replace(/[^a-zа-я0-9×x.]/gi,'');}
      function listValues(value){if(value===undefined||value===null||value==='')return [];if(Array.isArray(value))return value;if(typeof value==='string')return value.split(/[;,\s]+/).filter(Boolean);return [value];}
      function findCatalogItem(ref){var key=String(ref||'').trim();if(!key)return null;var found=itemCatalog[key]||itemCatalog[key.toLowerCase()];if(found)return found;var needle=key.toLowerCase();for(var ci=0;ci<allTradeItems.length;ci++){var candidate=allTradeItems[ci];var ids=[candidate.id,candidate.itemId,candidate.item_id,candidate.section,candidate.name,candidate.title];if(ids.some(function(v){return String(v||'').toLowerCase()===needle;}))return candidate;}return null;}
      var ammoRefs=item.compatible_ammo||item.compatibleAmmo||item.compatible_ammunition||item.compatibleAmmunition||item.compatible_ammo_ids||item.compatibleAmmoIds||item.ammo_types||item.ammoTypes||item.ammo_class||item.ammoClass||item.ammo_classes||item.ammoClasses||item.ammunition||[];
      var ammoItems=[];var ammoRefList=listValues(ammoRefs);
      if(ammoRefList.length){
        ammoRefList.forEach(function(v){var ref=typeof v==='string'?v:(v.id||v.itemId||v.item_id||v.section||v.name||v.title||'');var data=(typeof v==='object'&&v)?v:findCatalogItem(ref);if(data&&(data.name||data.title))ammoItems.push(data);else if(ref){var resolved=findCatalogItem(ref);if(resolved)ammoItems.push(resolved);}});
      }
      if(!ammoItems.length){
        var caliber=itemCaliber(item);
        if(caliber)ammoItems=allTradeItems.filter(function(candidate){return categoryForItem(candidate)==='ammunition'&&itemCaliber(candidate)===caliber;});
      }
      var ammoSeen={};ammoItems=ammoItems.filter(function(a){var key=String(a.id||a.itemId||a.item_id||a.name||a.title||'').toLowerCase();if(!key||ammoSeen[key])return false;ammoSeen[key]=true;return true;});
      if(ammoItems.length){
        var ammoSec=el('div','t2-tooltip-section');
        ammoSec.appendChild(el('div','t2-tooltip-label','Совместимые патроны'));
        var ammoList=el('div','t2-tooltip-ammo-list');
        ammoItems.forEach(function(a){if(!a)return;var row=el('div','t2-tooltip-ammo');var icon=a.image||a.icon_file||a.iconFile||a.icon||a.img||'';if(icon){var ai=el('img','');ai.alt='';setFile(ai,icon);row.appendChild(ai);}row.appendChild(el('span','',a.name||a.title||String(a)));ammoList.appendChild(row);});
        if(ammoList.childNodes.length){ammoSec.appendChild(ammoList);hoverTip.appendChild(ammoSec);}
      }
      var addons=item.compatible_attachments||item.compatibleAttachments||item.compatible_addons||item.compatibleAddons||[];
      if(typeof addons==='string')addons=[addons];
      if(Array.isArray(addons)&&addons.length){
        var sec=el('div','t2-tooltip-section t2-tooltip-module-section');
        sec.appendChild(el('div','t2-tooltip-label','Совместимые модули'));
        var moduleList=el('div','t2-tooltip-module-list');
        addons.forEach(function(v){
          var ref=typeof v==='string'?v:(v.id||v.item_id||v.name||v.title||'');
          var data=(typeof v==='object'&&v)?v:(itemCatalog[ref]||itemCatalog[String(ref).toLowerCase()]||{});
          var row=el('div','t2-tooltip-module');
          var moduleIcon=data.image||data.icon_file||data.iconFile||data.icon||data.img||'';
          if(moduleIcon){var moduleImg=el('img','');moduleImg.alt='';setFile(moduleImg,moduleIcon);row.appendChild(moduleImg);}
          row.appendChild(el('span','',data.name||data.title||(typeof v==='string'?v:'')));
          moduleList.appendChild(row);
        });
        if(moduleList.childNodes.length){sec.appendChild(moduleList);hoverTip.appendChild(sec);}
      }
      var bottom=el('div','t2-tooltip-bottom');
      var weight=item.weight!==undefined&&item.weight!==null?'Вес: '+String(item.weight).replace(/(?:\s*кг)+\s*$/i,'').trim()+' кг':'';
      var chance=item.chance!==undefined&&item.chance!==null?'Шанс: '+item.chance+'%':(item.spawn_chance!==undefined&&item.spawn_chance!==null?'Шанс: '+item.spawn_chance+'%':'');
      var quantity=item.quantity!==undefined&&item.quantity!==null?'Количество: '+item.quantity:'';
      bottom.appendChild(el('span','',weight||quantity||''));
      bottom.appendChild(el('span','',chance));
      if(weight||chance||quantity)hoverTip.appendChild(bottom);
      var shellRect=shell.getBoundingClientRect(),r=cell.getBoundingClientRect();
      var maxW=Math.max(220,Math.min(366,shellRect.width-16));
      hoverTip.style.width=maxW+'px';
      hoverTip.style.left='0px';hoverTip.style.top='0px';
      hoverTip.classList.add('is-visible');hoverTip.setAttribute('aria-hidden','false');
      var tipW=hoverTip.offsetWidth,tipH=hoverTip.offsetHeight;
      var relLeft=r.right-shellRect.left+12;
      if(relLeft+tipW>shellRect.width-8)relLeft=r.left-shellRect.left-tipW-12;
      if(relLeft<8)relLeft=Math.max(8,Math.min(shellRect.width-tipW-8,r.left-shellRect.left));
      var relTop=r.top-shellRect.top;
      relTop=Math.max(8,Math.min(relTop,shellRect.height-tipH-8));
      hoverTip.style.left=relLeft+'px';hoverTip.style.top=relTop+'px';
    }
    function hideItemTooltip(){hoverTip.classList.remove('is-visible');hoverTip.setAttribute('aria-hidden','true');}
    var questPanel=el('section','t2-quest-panel');questPanel.appendChild(el('div','t2-section-title t2-section-title--main','Задания и события'));
    quests.forEach(function(q){
      var card=el('article','t2-quest');card.tabIndex=0;
      var questPreview=npcQuestPreviewImage(q);if(questPreview){var qi=el('img','');qi.alt='';setPhotoFile(qi,questPreview,function(){qi.hidden=true;});card.appendChild(qi);}else card.appendChild(el('div','t2-quest-icon','◇'));
      var qc=el('div','');qc.appendChild(el('div','t2-quest-name',q.title||'Задание'));var qdesc=q.description||q.condition||'';if(qdesc)qc.appendChild(el('div','t2-quest-desc',qdesc));card.appendChild(qc);
      var conditionTip=el('div','t2-quest-condition-tip');conditionTip.setAttribute('aria-live','polite');conditionTip.textContent='Загрузка условий задания…';card.appendChild(conditionTip);
      var conditionsLoaded=false;
      function showQuestConditions(){
        if(conditionsLoaded)return;conditionsLoaded=true;
        loadQuestCardConditions(q).then(function(conditions){
          if(!card.isConnected)return;conditionTip.innerHTML='';
          if(!conditions){conditionTip.textContent='Не удалось загрузить данные страницы задания.';return;}
          var rows=[{label:'Условия получения',value:conditions.acquisition},{label:'Условия выполнения',value:conditions.completion}],hasRows=false;
          rows.forEach(function(row){if(!String(row.value||'').trim())return;hasRows=true;var line=el('div','t2-quest-condition-row');line.appendChild(el('span','t2-quest-condition-label',row.label));var value=el('div','t2-quest-condition-value');value.appendChild(parseDescription(row.value,false));line.appendChild(value);conditionTip.appendChild(line);});
          if(!hasRows)conditionTip.textContent='Условия в шаблоне Quest Card не заполнены.';
        });
      }
      card.addEventListener('mouseenter',showQuestConditions);card.addEventListener('focusin',showQuestConditions);
      questPanel.appendChild(card);
    });
    if(!quests.length)questPanel.appendChild(el('div','t2-main-message','Активных заданий нет.'));
    var servicesPanel=el('section','t2-services'+(isMedic?' t2-services--medic':(isGuide?' t2-services--guide':'')));
    var servicesHead=el('div','t2-services-head');
    servicesHead.appendChild(el('div','t2-services-title',isMedic?'МЕДИЦИНСКАЯ ПОМОЩЬ':(isGuide?'НАПРАВЛЕНИЯ':'УСЛУГИ')));
    function addNpcService(icon,name,description,container,priceRecord,priceFallback){
      var row=el('div','t2-service-row');
      row.appendChild(el('span','t2-service-icon',icon||'◇'));
      var copy=el('div','t2-service-copy');
      var top=el('div','t2-service-topline');
      top.appendChild(el('div','t2-service-name',name||'Услуга'));
      top.appendChild(el('span','t2-service-price',servicePrice(priceRecord,priceFallback)));
      copy.appendChild(top);
      if(description)copy.appendChild(el('div','t2-service-description',description));
      row.appendChild(copy);container.appendChild(row);
    }
    function servicePrice(record,fallback){
      var source=record||{};
      var hasOwnPrice=source.free!==undefined||source.price!==undefined||source.cost!==undefined;
      if(!hasOwnPrice&&fallback)source=fallback;
      if(source.free===true)return 'БЕСПЛАТНО';
      var raw=source.price!==undefined?source.price:source.cost;
      if(raw===0||raw==='0')return 'БЕСПЛАТНО';
      var amount=Number(raw);
      return isFinite(amount)&&amount>0?amount.toLocaleString('ru-RU')+' RU':'БЕСПЛАТНО';
    }
    if(isMedic){
      var medicItems=Array.isArray(npcServices)?npcServices:(Array.isArray(npcServices.items)?npcServices.items:[]);
      servicesPanel.appendChild(servicesHead);
      if(npcServices.enabled===false){servicesPanel.appendChild(el('div','t2-services-empty','Услуги отключены.'));}else{
      var medicGrid=el('div','t2-service-grid');
      medicItems.forEach(function(item){if(!item||item.enabled===false||item.active===false)return;addNpcService(item.icon,item.title||item.name,item.description,medicGrid,item,npcServices);});
      if(!medicItems.length){[['✚','Восстановление здоровья','Восстанавливает здоровье персонажа.'],['ϟ','Восстановление сил','Восстанавливает силы персонажа.'],['☢','Выведение радиации','Устраняет радиоактивное заражение.'],['✣','Остановка кровотечения','Устраняет кровотечение.']].forEach(function(v){addNpcService(v[0],v[1],v[2],medicGrid,{free:true});});}
      servicesPanel.appendChild(medicGrid);}
    }else if(isGuide){
      servicesPanel.appendChild(servicesHead);
      var routeList=el('div','t2-route-list');
      if(npcRoutes.enabled!==false)configuredRouteItems.forEach(function(route,index){if(!route||route.enabled===false||route.active===false)return;var row=el('div','t2-route-row'),top=el('div','t2-route-top');top.appendChild(el('div','t2-route-label','МАРШРУТ '+(routeList.children.length+1)));top.appendChild(el('span','t2-route-price',servicePrice(route)));row.appendChild(top);var timeline=el('div','t2-route-timeline');var from=el('div','t2-route-stop');from.appendChild(el('div','t2-route-stop-name',route.start||route.from||'—'));from.appendChild(el('div','t2-route-stop-caption','Отправление'));var track=el('div','t2-route-track');track.appendChild(el('div','t2-route-track-line',''));track.appendChild(el('div','t2-route-track-caption','Переход'));var to=el('div','t2-route-stop');to.appendChild(el('div','t2-route-stop-name',route.end||route.to||'—'));to.appendChild(el('div','t2-route-stop-caption','Прибытие'));timeline.appendChild(from);timeline.appendChild(track);timeline.appendChild(to);row.appendChild(timeline);var condition=String(route.conditionText||route.conditionDescription||'').trim();if(condition)row.appendChild(el('div','t2-route-condition',condition));routeList.appendChild(row);});
      if(!routeList.children.length)routeList.appendChild(el('div','t2-services-empty','Маршруты пока не настроены.'));
      servicesPanel.appendChild(routeList);
    }else{
      servicesPanel.appendChild(servicesHead);
      if(isTechnician)servicesPanel.appendChild(el('div','t2-services-empty','Услуги техника пока не указаны.'));
      else servicesPanel.appendChild(el('div','t2-services-empty','Услуги пока не настроены.'));
    }
    var dialoguePanel=el('section','t2-dialogue-panel');
    var dialogueContent=el('div','t2-dialogue-content');dialoguePanel.appendChild(dialogueContent);
    var dialogueLoaded=false,dialogueLoading=false;
    function renderNpcDialogues(){
      if(dialogueLoaded||dialogueLoading)return;dialogueLoading=true;
      dialogueContent.innerHTML='';dialogueContent.appendChild(el('div','t2-dialogue-status','Подключение к архиву переговоров…'));
      hcmLoadNpcDialogues(resolvedNpcWikiHref).then(function(result){
        if(!dialoguePanel.isConnected)return;dialogueLoading=false;dialogueLoaded=true;dialogueContent.innerHTML='';
        if(result.error){dialogueContent.appendChild(el('div','t2-dialogue-status',result.error));return;}
        dialogCount=result.dialogs.length;
        navButtons.forEach(function(button){if(button.getAttribute('data-section')==='dialog'){var countNode=button.querySelector('.t2-nav-count');if(countNode)countNode.textContent=String(dialogCount);}});
        if(navButtons.some(function(button){return button.getAttribute('data-section')==='dialog'&&button.classList.contains('is-active');}))stockCount.textContent=String(dialogCount);
        if(!result.dialogs.length){dialogueContent.appendChild(el('div','t2-dialogue-status','В Wiki для этого персонажа пока нет раздела «Диалоги».'));return;}
        result.dialogs.forEach(function(dialog,index){
          var group=el('details','t2-dialogue-group');group.open=index===0;
          var summary=el('summary','t2-dialogue-summary');summary.appendChild(el('span','t2-dialogue-index',String(index+1)));summary.appendChild(el('span','t2-dialogue-title',dialog.title.replace(/^Диалоги\s*\/\s*/i,'')));summary.appendChild(el('span','t2-dialogue-chevron','⌄'));group.appendChild(summary);
          var body=el('div','t2-dialogue-body');
          if(dialog.error)body.appendChild(el('div','t2-dialogue-status','Не удалось загрузить этот шаблон диалога.'));
          (dialog.rows||[]).forEach(function(row){
            if(row.kind==='heading'){var section=el('div','t2-dialogue-section');section.appendChild(el('span','',row.text));body.appendChild(section);return;}
            if(row.kind==='event'){
              var event=el('div','t2-dialogue-event');
              event.style.setProperty('--dialogue-depth',String(Math.max(0,Math.min(8,(row.depth||1)-1))));
              var eventImage=el('img','t2-dialogue-event-image');eventImage.alt='';eventImage.loading='lazy';eventImage.src='';
              var eventCopy=el('div','t2-dialogue-event-copy');
              var eventLabel=({ 'Получен предмет':'Получен предмет:','Потерян предмет':'Потерян предмет:','Новое задание':'Новое задание:','Задание выполнено':'Задание выполнено:'})[row.eventType]||row.eventType;
              eventCopy.appendChild(el('span','t2-dialogue-event-label',eventLabel));eventCopy.appendChild(el('span','t2-dialogue-event-value',row.value));event.appendChild(eventImage);event.appendChild(eventCopy);body.appendChild(event);
              // Иконка события берётся из исходного шаблона «Задания ЗИ Диалог».
              // Каталог предметов здесь намеренно не используется: он может подменить
              // специальную сюжетную иллюстрацию шаблона обычной иконкой предмета.
              setFile(eventImage,'Файл:No_image.png');
              hcmDialogueEventImage(row.markup).then(function(url){if(url){eventImage.src=url;}else{setFile(eventImage,'Файл:No_image.png');}});
              return;
            }
            var message=el('article','t2-dialogue-message'+(/^(игрок)$/i.test(row.speaker)?' t2-dialogue-message--player':' t2-dialogue-message--npc'));
            message.style.setProperty('--dialogue-depth',String(Math.max(0,Math.min(8,(row.depth||1)-1))));
            message.appendChild(el('div','t2-dialogue-speaker',row.speaker));message.appendChild(el('div','t2-dialogue-text',row.text));body.appendChild(message);
          });
          if(!body.children.length)body.appendChild(el('div','t2-dialogue-status','В шаблоне пока нет распознанных реплик.'));
          group.appendChild(body);dialogueContent.appendChild(group);
        });
      });
    }
    /* Resolve the Wiki dialogue count as soon as the NPC profile is created.
       Only the NPC page is requested here; full dialogue templates remain lazy
       and are loaded when the user opens the Dialogue tab. */
    if(resolvedNpcWikiHref){
      hcmLoadNpcDialogueNames(resolvedNpcWikiHref).then(function(names){
        if(!leftNav.isConnected)return;
        dialogCount=names.length;
        navButtons.forEach(function(button){
          if(button.getAttribute('data-section')!=='dialog')return;
          var countNode=button.querySelector('.t2-nav-count');if(countNode)countNode.textContent=String(dialogCount);
        });
        if(navButtons.some(function(button){return button.getAttribute('data-section')==='dialog'&&button.classList.contains('is-active');}))stockCount.textContent=String(dialogCount);
      });
    }
    var infoPanel=el('div','t2-main-message');infoPanel.style.display='none';center.appendChild(questPanel);center.appendChild(servicesPanel);center.appendChild(dialoguePanel);center.appendChild(infoPanel);
    var deadInventoryPanel=el('section','t2-dead-inventory');
    if(hasPersonalInventory){
      deadInventoryPanel.appendChild(el('div','t2-section-title t2-section-title--main',isQuestGiver?'СНАРЯЖЕНИЕ':'ЛИЧНЫЕ ВЕЩИ'));
      var inventoryGridWrap=el('div','t2-grid-wrap'),inventoryGrid=el('div','t2-grid');inventoryGridWrap.appendChild(inventoryGrid);deadInventoryPanel.appendChild(inventoryGridWrap);
      var validInventoryItems=[];
      equipmentItems.forEach(function(entry){var itemId=String(entry&& (entry.itemId||entry.id)||'').trim();if(!itemId)return;var master=findCanonicalItemRecord(itemId);var item=Object.assign({},entry,master);item.id=master.id||itemId;item.itemId=itemId;item.name=master.name||master.title||entry.name||itemId;item.image=master.icon_file||master.iconFile||master.icon||master.image||entry.image||'';item.description=master.description||entry.description||'';item._tradeCategory=String(master.category||master.itemCategory||'').toUpperCase();if(master.base_price!==undefined)item._tradePrice=Number(master.base_price);validInventoryItems.push(item);});
      validInventoryItems.forEach(function(item){
        var cell=el('button','t2-item');cell.type='button';cell.setAttribute('aria-pressed','false');cell.setAttribute('aria-label',String(item.name));
        if(item.image){var im=el('img','');im.alt=String(item.name);setFile(im,item.image);cell.appendChild(im);}else cell.appendChild(el('span','','◇'));
        var qty=item.quantity!==undefined?item.quantity:(item.count!==undefined?item.count:null);if(qty!==null&&Number(qty)>1)cell.appendChild(el('span','t2-item-qty','×'+qty));
        cell.appendChild(el('span','t2-item-name',item.name));
        cell.addEventListener('mousedown',function(e){
          if(typeof cell.focus==='function'){
            try{cell.focus({preventScroll:true});}catch(focusError){cell.focus();}
            e.preventDefault();
          }
        });
        cell.addEventListener('mouseenter',function(){xrmpePlaySound('hover');showItemTooltip(item,cell,true);});cell.addEventListener('mouseleave',hideItemTooltip);
        cell.addEventListener('focus',function(){showItemTooltip(item,cell,true);});cell.addEventListener('blur',hideItemTooltip);
        cell.addEventListener('click',function(e){
          e.preventDefault();
          xrmpePlaySound('select');
          Array.prototype.forEach.call(inventoryGrid.children,function(other){
            if(!other.classList||!other.classList.contains('t2-item')||other.classList.contains('t2-item--empty'))return;
            other.classList.remove('is-selected');other.setAttribute('aria-pressed','false');
          });
          cell.classList.add('is-selected');cell.setAttribute('aria-pressed','true');
          showItemTooltip(item,cell,true);
        });
        inventoryGrid.appendChild(cell);
      });
      for(var slotIndex=validInventoryItems.length;slotIndex<9;slotIndex++){var emptySlot=el('div','t2-item t2-item--empty');emptySlot.setAttribute('aria-hidden','true');inventoryGrid.appendChild(emptySlot);}
    }
    center.appendChild(deadInventoryPanel);
    function showNavSection(sectionKey){
      navButtons.forEach(function(button){button.classList.toggle('is-active',button.getAttribute('data-section')===sectionKey);});
      var trading=sectionKey==='trade',deadInventory=sectionKey==='inventory',tasking=sectionKey==='quests',servicing=sectionKey==='services';
      var sectionTitles={services:isMedic?'МЕДИЦИНСКАЯ ПОМОЩЬ':(isGuide?'НАПРАВЛЕНИЯ':'УСЛУГИ'),quests:'ЗАДАНИЯ И СОБЫТИЯ',inventory:isQuestGiver?'СНАРЯЖЕНИЕ':'ЛИЧНЫЕ ВЕЩИ',dialog:'ДИАЛОГ'};
      var sectionCounts={services:serviceCount,quests:quests.length,inventory:inventoryItems.length,dialog:dialogCount};
      if(trading){
        var activeTradeTab=tabs.querySelector('.t2-tab.is-active');
        var activeTradeKey=activeTradeTab&&activeTradeTab.getAttribute('data-category');
        var activeTradeCategory=categories.find(function(category){return category.key===activeTradeKey;})||categories[0];
        stockLabel.textContent=activeTradeCategory?activeTradeCategory.label:'Все товары';
        stockCount.textContent=activeTradeCategory?activeTradeCategory.items.length+' предметов':allTradeItems.length+' предметов';
      }else{
        stockLabel.textContent=sectionTitles[sectionKey]||'ИНФОРМАЦИЯ';
        stockCount.textContent=String(Math.max(0,Number(sectionCounts[sectionKey])||0));
      }
      tabs.style.display=trading?'grid':'none';stockHead.style.display=(trading||window.innerWidth>640)?'flex':'none';stockLabel.style.visibility='visible';stockCount.style.visibility='visible';gridWrap.style.display=trading?'block':'none';
      deadInventoryPanel.classList.toggle('is-visible',deadInventory);
      questPanel.classList.toggle('is-visible',tasking);
      servicesPanel.classList.toggle('is-visible',servicing);
      var dialoging=sectionKey==='dialog';
      dialoguePanel.classList.toggle('is-visible',dialoging);
      if(dialoging)renderNpcDialogues();
      infoPanel.style.display='none';
    }
    navButtons.forEach(function(button){button.addEventListener('click',function(){var section=button.getAttribute('data-section');xrmpePlaySound(section==='inventory'?'inventory':'tab');showNavSection(section);});});
    function renderCategory(category){
      hideItemTooltip();gridWrap.scrollTop=0;stockLabel.textContent=category.label;stockCount.textContent=category.items.length+' предметов';grid.innerHTML='';
      category.items.forEach(function(item,index){var cell=el('button','t2-item');cell.type='button';cell.setAttribute('aria-pressed','false');var itemName=String(item.name||item.title||'Предмет');cell.setAttribute('aria-label',itemName+' — '+String(item._tradePrice!==undefined?item._tradePrice:item.price||'')+' рублей');if(item.image){var im=el('img','');im.alt=itemName;setFile(im,item.image);cell.appendChild(im);}else cell.appendChild(el('span','','◇'));if(item.quantity!==undefined)cell.appendChild(el('span','t2-item-qty','×'+item.quantity));cell.appendChild(el('span','t2-item-name',itemName));var price=item._tradePrice!==undefined?item._tradePrice:item.price;if(price!==undefined&&price!==null)cell.appendChild(el('span','t2-item-price',Number(price).toLocaleString('ru-RU')+' ₽'));
        cell.addEventListener('mouseenter',function(){xrmpePlaySound('hover');showItemTooltip(item,cell);});cell.addEventListener('mouseleave',hideItemTooltip);cell.addEventListener('focus',function(){showItemTooltip(item,cell);});cell.addEventListener('blur',hideItemTooltip);
        cell.addEventListener('click',function(e){e.preventDefault();xrmpePlaySound('select');Array.prototype.forEach.call(grid.children,function(other){other.classList.remove('is-selected');other.setAttribute('aria-pressed','false');});cell.classList.add('is-selected');cell.setAttribute('aria-pressed','true');});grid.appendChild(cell);});
      if(!category.items.length)grid.appendChild(el('div','t2-empty','В этой категории пока нет предметов.'));Array.prototype.forEach.call(tabs.children,function(tab){tab.classList.toggle('is-active',tab.getAttribute('data-category')===category.key);});
    }
    categories.forEach(function(category){var tab=el('button','t2-tab'+(!category.items.length?' is-empty':''));tab.type='button';tab.setAttribute('data-category',category.key);tab.appendChild(t2MenuIcon(category.icon,'t2-tab-icon'));tab.appendChild(el('span','',category.label));tab.appendChild(el('span','t2-tab-count',String(category.items.length)));tab.addEventListener('click',function(){xrmpePlaySound('tab');renderCategory(category);});tabs.appendChild(tab);});
    left.appendChild(tabs);shell.appendChild(left);shell.appendChild(center);
    var footer=el('footer','t2-footer');
    var balance=p.balance!==undefined?p.balance:(n.balance!==undefined?n.balance:(p.money!==undefined?p.money:(n.money!==undefined?n.money:null)));
    var weight=p.playerWeight!==undefined?p.playerWeight:(n.playerWeight!==undefined?n.playerWeight:(p.currentWeight!==undefined?p.currentWeight:(n.currentWeight!==undefined?n.currentWeight:null)));
    var maxWeight=p.maxWeight!==undefined?p.maxWeight:(n.maxWeight!==undefined?n.maxWeight:null);
    var moneyGroup=el('div','t2-footer-group');moneyGroup.appendChild(el('span','t2-footer-icon','♙'));moneyGroup.appendChild(el('strong','',balance===null?'—':Number(balance).toLocaleString('ru-RU')+' ₽'));footer.appendChild(moneyGroup);
    if(weight!==null){var weightGroup=el('div','t2-footer-group');weightGroup.appendChild(el('span','t2-footer-icon','♧'));weightGroup.appendChild(el('strong','',String(weight)+(maxWeight!==null?' / '+String(maxWeight):'')+' кг'));footer.appendChild(weightGroup);}
    var spacer=el('span','t2-footer-spacer','');footer.appendChild(spacer);
    var relation=p.relationship!==undefined?p.relationship:(n.relationship!==undefined?n.relationship:(p.reputation!==undefined?p.reputation:(n.reputation!==undefined?n.reputation:null)));
    if(relation!==null){var relationGroup=el('div','t2-footer-group');relationGroup.appendChild(el('span','','Отношение'));relationGroup.appendChild(el('strong','',String(relation)));footer.appendChild(relationGroup);}
    var exit=el('button','t2-exit');exit.type='button';exit.appendChild(el('span','','Выход'));exit.addEventListener('click',function(){closePopup();});footer.appendChild(exit);shell.appendChild(footer);
    popupContent.appendChild(shell);renderCategory(categories[0]);showNavSection(navEntries[0].key);
    /* Measure the real rendered right header and sync the left divider to its bottom edge.
       This avoids assumptions about popup offsets, font metrics or role-specific content. */
    (function syncNpcDescriptionDivider(){
      var description=left.querySelector('.t2-description');
      if(!description||!profileHead)return;
      var frame=0;
      function measure(){
        frame=0;if(!shell.isConnected||window.innerWidth<=640)return;
        var descriptionRect=description.getBoundingClientRect();
        var headerRect=profileHead.getBoundingClientRect();
        var targetHeight=Math.max(0,headerRect.bottom-descriptionRect.top);
        description.style.setProperty('height',targetHeight+'px','important');
        description.style.setProperty('min-height',targetHeight+'px','important');
        description.style.setProperty('max-height',targetHeight+'px','important');
        description.style.setProperty('flex-basis',targetHeight+'px','important');
      }
      function schedule(){if(frame)return;frame=requestAnimationFrame(measure);}
      schedule();requestAnimationFrame(schedule);
      if(typeof ResizeObserver==='function'){
        var axisObserver=new ResizeObserver(schedule);
        shell.__hcmAxisObserver=axisObserver;
        axisObserver.observe(shell);axisObserver.observe(profileHead);axisObserver.observe(description);
      }
    })();
    return true;
  }

  /* Notes are stored inside the current map JSON (data.notes), next to markers.
     A marker keeps only popup.noteId; no separate wiki page or network request is used. */
  var xrmpeNotePopupToken=0;
  function xrmpeFindNoteRecord(m){
    var noteId=String(m&&m.popup&&m.popup.noteId||''),notes=Array.isArray(data.notes)?data.notes:[];
    if(!noteId)return null;
    for(var i=0;i<notes.length;i++)if(notes[i]&&String(notes[i].id)===noteId)return notes[i];
    return null;
  }
  function ensureSimpleNoteStyles(){/* Static styles are loaded from MediaWiki:InterMap.css. */}
  function openSimpleNotePopup(m){
    ensureStashInventoryStyles();ensureSimpleNoteStyles();
    var token=++xrmpeNotePopupToken;
    popupClose.style.setProperty('display','none','important');
    popup.classList.add('hcm-popup--stash-inventory','hcm-popup--note-simple');
    popupContent.className='hcm-popup-content hcm-popup-content--note-simple';
    popup.style.setProperty('background','rgba(0,0,0,.82)','important');
    popup.style.setProperty('backdrop-filter','blur(7px)','important');
    popup.style.setProperty('-webkit-backdrop-filter','blur(7px)','important');
    var shell=el('section','xrmpe-note-simple');
    var heading=el('h2','xrmpe-note-simple-title',title(m));shell.appendChild(heading);
    shell.appendChild(el('div','xrmpe-note-simple-divider'));
    var meta=el('div','xrmpe-note-simple-meta');meta.hidden=true;
    var senderImage=el('img','xrmpe-note-simple-sender-image');senderImage.alt='';senderImage.hidden=true;
    var metaLines=el('div','xrmpe-note-simple-meta-lines');meta.appendChild(senderImage);meta.appendChild(metaLines);shell.appendChild(meta);
    var attachment=el('div','xrmpe-note-simple-attachment');attachment.hidden=true;
    var attachmentImage=el('img','');attachmentImage.alt='Изображение из записки';attachmentImage.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(attachmentImage.src)openImageLightbox(attachmentImage.currentSrc||attachmentImage.src,false);});attachment.appendChild(attachmentImage);shell.appendChild(attachment);
    var noteText=el('div','xrmpe-note-simple-text','Загрузка записки…');shell.appendChild(noteText);
    var footer=el('div','xrmpe-note-simple-footer');var ok=el('button','xrmpe-note-simple-ok');ok.type='button';var key=el('kbd','', 'E');ok.appendChild(key);ok.appendChild(document.createTextNode('OK'));ok.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closePopup();});footer.appendChild(ok);shell.appendChild(footer);
    popupContent.appendChild(shell);popup.hidden=false;popup.classList.remove('hcm-popup--below');
    window.requestAnimationFrame(function(){positionMarkerPopup(m);});
    function addMeta(label,value){value=String(value||'').trim();if(!value)return;var line=el('div','xrmpe-note-simple-meta-line');var strong=el('strong','',label+': ');line.appendChild(strong);line.appendChild(document.createTextNode(value));metaLines.appendChild(line);meta.hidden=false;}
    function showRecord(note){
      if(token!==xrmpeNotePopupToken||selected!==m||popup.hidden)return;
      note=note||{};
      heading.textContent=String(note.title||title(m)||'Записка');
      var sender=note.sender&&typeof note.sender==='object'?note.sender:{};
      var senderName=String(sender.name||note.senderName||'').trim();
      var senderImg=String(sender.image||note.senderImage||'').trim();
      if(senderName)addMeta('Отправитель',senderName);
      if(note.recipient)addMeta('Кому',note.recipient);
      var noteDate=String(note.date||'');if(/^\d{4}-\d{2}-\d{2}$/.test(noteDate))noteDate=noteDate.slice(8,10)+'.'+noteDate.slice(5,7)+'.'+noteDate.slice(0,4);var dateTime=[noteDate,note.time].filter(Boolean).join(' · ');if(dateTime)addMeta('Дата',dateTime);
      if(note.location)addMeta('Место',note.location);
      if(senderImg){meta.hidden=false;setPhotoFile(senderImage,senderImg,function(){senderImage.hidden=true;},function(){senderImage.hidden=false;});}
      var imageValue=String(note.image||note.attachment||'').trim();
      if(imageValue){setPhotoFile(attachmentImage,imageValue,function(){attachment.hidden=true;},function(){attachment.hidden=false;attachment.style.display='flex';});attachment.hidden=false;}
      noteText.textContent=String(note.text!==undefined?note.text:(m.popup&&m.popup.description)||'');
      if(!noteText.textContent.trim())noteText.textContent='Содержимое записки не заполнено.';
    }
    showRecord(xrmpeFindNoteRecord(m)||{title:title(m),text:m.popup&&m.popup.description||''});
  }

  function signalAudioFile(m){return String(m&&m.popup&&(m.popup.audio||m.popup.audioFile)||'').trim();}
  function activateMarker(m){
    var audioFile=isSignal(m)?signalAudioFile(m):'';
    /* Always open the ordinary marker popup first. For signals this contains the
       configured title and description; the audio is an additional click action. */
    openMarker(m);
    if(audioFile){
      var playback=xrmpePlayAudioFile(audioFile);
      if(playback&&typeof playback.catch==='function')playback.catch(function(error){if(window.console&&console.warn)console.warn('[XRMPE] Не удалось воспроизвести запись сигнала «'+title(m)+'».',error);});
      return true;
    }
    return false;
  }
  function openMarker(m){
    /* A signal with its own recording should play that recording instead of the
       short synthesized radio UI cue. Direct popup refreshes must stay silent. */
    if(!(isSignal(m)&&signalAudioFile(m)))xrmpePlaySound(isSignal(m)?'radio':(isAnomaly(m)?'scan':(isInventoryPopup(m)||isSupplyCrate(m)?'mechanical':(isNote(m)?'paper':(isCharacter(m)||isQuestTooltip(m)?'pda':'open')))));
    popupClose.style.removeProperty('display');
    selected=m;
    /* Load the canonical item catalog only when an item-bearing marker is opened.
       The loader mutates itemCatalog in place and refreshes the active popup when ready. */
    if(markerHasInventory(m)||isStash(m)||isSupplyCrate(m))loadCanonicalItemCatalog();
    updateCampAreaSelection(m);pinNodes.forEach(function(pin){pin.classList.toggle('is-selected',String(pin.dataset.markerId)===String(m.id));});popup.classList.remove('hcm-popup--stash-inventory','hcm-popup--anomaly-inventory','hcm-popup--note-simple');popupContent.classList.remove('hcm-popup-content--stash-inventory','hcm-popup-content--anomaly-inventory');disconnectXrmpeTransientObservers(popupContent);popupContent.innerHTML='';
    var npcProfileRendered=false,npcProfileError=null;
    try{npcProfileRendered=hcmRenderNpcProfile(m)===true;}catch(profileError){npcProfileError=profileError;try{console.error('[XRMPE] NPC profile render failed for marker '+String(m&&m.id||''),profileError);}catch(logError){}}
    if(npcProfileRendered){popup.hidden=false;window.requestAnimationFrame(positionTraderPopup);return;}
    /* Reset the special full-screen trader profile styles before rendering any regular marker.
       This prevents transparent/incorrect lower sections when switching popup types. */
    popupContent.className='hcm-popup-content';
    popupContent.removeAttribute('style');
    popupClose.style.cssText='';
    ['position','inset','display','place-items','width','height','padding','margin','left','top','right','bottom','background','backdrop-filter','-webkit-backdrop-filter','pointer-events','z-index'].forEach(function(prop){popup.style.removeProperty(prop);});
    ['position','width','max-width','height','max-height','min-height','overflow','overflow-y','overflow-x','box-sizing','border-radius','background','border','box-shadow','pointer-events'].forEach(function(prop){popupCard.style.removeProperty(prop);});
    if(isNote(m)){openSimpleNotePopup(m);return;}
    if(npcProfileError&&window.console&&console.warn)console.warn('[XRMPE] NPC profile failed; regular marker card fallback used',npcProfileError);
    popupContent.classList.toggle('hcm-popup-content--quest',isQuestTooltip(m));
    popupContent.classList.toggle('hcm-popup-content--note',isNote(m));
    popupContent.classList.toggle('hcm-popup-content--signal',isSignal(m));
    var c=category(m),inventoryPhoto=markerHasInventory(m)&&!isQuestTooltip(m),hero=el('div','hcm-popup-hero'+(isQuestTooltip(m)?' hcm-popup-hero--task':'' )+(inventoryPhoto?' hcm-popup-hero--inventory-photo':''));
    var markerHeader=el('div','hcm-marker-header');
    var markerIcon=el('img','hcm-marker-header-icon');markerIcon.alt='';
    /* Quest popup uses the individual icon assigned to this task, not the category icon. */
    var headerIcon=isQuestTooltip(m)?String((m.popup&&m.popup.taskIcon)||'').trim():(c&&c.icon?c.icon:'');
    if(headerIcon){setFile(markerIcon,headerIcon,function(){markerIcon.hidden=true;});}else markerIcon.hidden=true;
    markerHeader.appendChild(markerIcon);
    var markerTitles=el('div','hcm-marker-header-titles');
    markerTitles.appendChild(el('div','hcm-marker-header-category',c?c.name:'Объект'));
    var markerTitle=el('div','hcm-marker-header-title',title(m));
    var stashTitleRow=null;
    if(isInventoryPopup(m)){
      stashTitleRow=el('div','hcm-stash-title-row');
      stashTitleRow.appendChild(markerTitle);
    }else markerTitles.appendChild(markerTitle);
    if(isQuestTooltip(m)){var popupTaskMeta=String((m.popup&&m.popup.taskMeta)||'').trim();if(popupTaskMeta)markerTitles.appendChild(el('div','hcm-marker-header-task-meta',popupTaskMeta));}
    markerHeader.appendChild(markerTitles);
    enablePanelDrag(markerHeader,popup,'marker-description');
    var useWikiImagePlaceholder=usesWikiImagePlaceholder(m);
    if((m.popup&&m.popup.image)||useWikiImagePlaceholder){
      var im=el('img','hcm-popup-image');im.alt='';
      if(m.popup&&m.popup.image){
        hero.classList.add('hcm-photo-pending');
        im.addEventListener('load',function(){hero.classList.remove('hcm-photo-pending','hcm-popup-hero--empty');});
        setPhotoFile(im,m.popup.image,function(){
          hero.classList.remove('hcm-photo-pending','hcm-popup-hero--empty');
          if(useWikiImagePlaceholder)setPhotoFile(im,'Файл:No_image.png',function(){im.remove();});
          else hero.classList.add('hcm-popup-hero--empty');
        });
      }else{
        hero.classList.remove('hcm-popup-hero--empty');
        setPhotoFile(im,'Файл:No_image.png',function(){im.remove();});
      }
      im.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openImageLightbox(im.currentSrc||im.src,!inventoryPhoto);});
      hero.appendChild(im);
    }else hero.classList.add('hcm-popup-hero--empty');
    var toolbar=el('div','hcm-popup-toolbar');
    var copy=el('button','hcm-copy-icon hcm-popup-icon-action xrmpe-map-action');copy.type='button';xrmpeSetMapActionTooltip(copy,'Копировать ссылку на метку');copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg>';
    copy.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var u=new URL(window.location.href);u.searchParams.set('marker',m.id);var value=u.toString();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(value).then(function(){xrmpeSetMapActionCopied(copy);}).catch(function(){window.prompt('Скопируйте ссылку на метку:',value);});}else{window.prompt('Скопируйте ссылку на метку:',value);}});
    toolbar.appendChild(copy);
    function makeIconButton(kind,label,active){
      var b=el('button','hcm-popup-icon-action xrmpe-map-action'+(active?' is-active':''));
      b.type='button';xrmpeSetMapActionTooltip(b,label);b.setAttribute('aria-pressed',active?'true':'false');
      var paths={found:'<path d="M5 12.5l4.2 4.2L19 7"></path>',favorite:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"></path>'};
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[kind]+'</svg>';return b;
    }
    var done=makeIconButton('found',found[m.id]?'Снять отметку «Найдено»':'Объект найден',!!found[m.id]);
    done.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();found[m.id]=!found[m.id];try{localStorage.setItem(storeKey,JSON.stringify(found));}catch(err){}done.classList.toggle('is-active',!!found[m.id]);done.setAttribute('aria-pressed',found[m.id]?'true':'false');xrmpeSetMapActionTooltip(done,found[m.id]?'Снять отметку «Найдено»':'Объект найден');renderPins();updateProgress();});
    toolbar.appendChild(done);
    var fav=makeIconButton('favorite',favorites[m.id]?'Убрать из избранного':'Добавить в избранное',!!favorites[m.id]);
    fav.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();favorites[m.id]=!favorites[m.id];try{localStorage.setItem(favKey,JSON.stringify(favorites));}catch(err){}fav.classList.toggle('is-active',!!favorites[m.id]);fav.setAttribute('aria-pressed',favorites[m.id]?'true':'false');xrmpeSetMapActionTooltip(fav,favorites[m.id]?'Убрать из избранного':'Добавить в избранное');renderFavorites();});
    toolbar.appendChild(fav);
    var objectUrl=xrmpeResolveWikiLink(m.popup&&m.popup.link)||xrmpeResolveWikiLink(m.wikiPage||m.wiki_page||m.pageTitle||m.page_title||m.page||'');
    if(objectUrl){
      var openLink=el('a','hcm-popup-icon-action hcm-popup-icon-action--wiki xrmpe-map-action');openLink.href=objectUrl;openLink.target='_blank';openLink.rel='noopener noreferrer';xrmpeSetMapActionTooltip(openLink,'Открыть страницу');
      openLink.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7"></path><path d="M10 14L21 3"></path><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"></path></svg>';
      toolbar.appendChild(openLink);
    }
    if(stashTitleRow){
      stashTitleRow.appendChild(toolbar);
      markerTitles.appendChild(stashTitleRow);
    }
    if(isSupplyCrate(m)){
      popupClose.style.setProperty('display','none','important');
      ensureStashInventoryStyles();
      popup.classList.add('hcm-popup--stash-inventory');
      popupContent.classList.add('hcm-popup-content--stash-inventory');
      popup.querySelectorAll('.hcm-popup-hero,.hcm-popup-image,.hcm-stash-photo,.hcm-stash-photo-frame,.hcm-popup-image-wrap,.hcm-marker-photo').forEach(function(node){if(!node.closest('.hcm-stash-inventory'))node.remove();});
      popupContent.querySelectorAll('.hcm-popup-hero,.hcm-popup-image,.hcm-stash-photo,.hcm-stash-photo-frame,.hcm-popup-image-wrap,.hcm-marker-photo').forEach(function(node){node.remove();});
      popupContent.appendChild(buildSupplyCrateInventory(m,c,toolbar));
      popup.hidden=false;popup.classList.remove('hcm-popup--below');window.requestAnimationFrame(function(){positionMarkerPopup(m);});return;
    }
    if(isInventoryPopup(m)){
      var anomalyPopup=isAnomaly(m);
      popupClose.style.setProperty('display','none','important');
      ensureStashInventoryStyles();
      if(anomalyPopup)ensureAnomalyInventoryStyles();
      popup.classList.add('hcm-popup--stash-inventory');
      popupContent.classList.add('hcm-popup-content--stash-inventory');
      if(anomalyPopup){popup.classList.add('hcm-popup--anomaly-inventory');popupContent.classList.add('hcm-popup-content--anomaly-inventory');}
      popup.querySelectorAll('.hcm-popup-hero,.hcm-popup-image,.hcm-stash-photo,.hcm-stash-photo-frame,.hcm-popup-image-wrap,.hcm-marker-photo').forEach(function(node){if(!node.closest('.hcm-stash-inventory'))node.remove();});
      popupContent.querySelectorAll('.hcm-popup-hero,.hcm-popup-image,.hcm-stash-photo,.hcm-stash-photo-frame,.hcm-popup-image-wrap,.hcm-marker-photo').forEach(function(node){node.remove();});
      var stashShell=el('section','hcm-stash-inventory');
      var photoColumn=el('div','hcm-stash-photo-column');
      var stashCode=codeLockValue(m);
      var photoTopline=el('div','hcm-stash-photo-topline');
      if(!isDedicatedCodeLockMarker(m))photoTopline.appendChild(el('div','hcm-stash-photo-label',containerPhotoCaption(m)));
      if(stashCode){photoTopline.appendChild(makePlainAccessCodeBadge(stashCode));}
      if(photoTopline.childNodes.length)photoColumn.appendChild(photoTopline);
      var hasStashPhoto=!!(m.popup&&m.popup.image);
      var photoFrame=el('div','hcm-stash-photo-frame hcm-stash-photo-frame--inventory'+(hasStashPhoto?' hcm-stash-photo-frame--loading':' hcm-stash-photo-frame--empty'));
      var photoClip=el('div','hcm-stash-photo-clip');
      var stashPhotoEmpty=createInventoryPhotoPlaceholder();
      if(hasStashPhoto){
        setStashPhotoPlaceholder(stashPhotoEmpty,photoFrame,false);
        var stashPhoto=el('img','hcm-stash-photo');stashPhoto.alt='';
        setPhotoFile(stashPhoto,m.popup.image,function(){photoFrame.classList.remove('hcm-stash-photo-frame--loading');setStashPhotoPlaceholder(stashPhotoEmpty,photoFrame,true);},function(){photoFrame.classList.remove('hcm-stash-photo-frame--loading');setStashPhotoPlaceholder(stashPhotoEmpty,photoFrame,false);});
        stashPhoto.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openImageLightbox(stashPhoto.currentSrc||stashPhoto.src,false);});
        photoClip.appendChild(stashPhotoEmpty);photoClip.appendChild(stashPhoto);
      }else{
        setStashPhotoPlaceholder(stashPhotoEmpty,photoFrame,true);
        photoClip.appendChild(stashPhotoEmpty);
      }
      photoFrame.appendChild(photoClip);photoColumn.appendChild(photoFrame);
      /* Full description is independent from the short hover text and lives below the photo. */
      var fullDescriptionPanel=buildFullDescriptionPanel(m);
      if(fullDescriptionPanel)photoColumn.appendChild(fullDescriptionPanel);
      var inventoryColumn=el('div','hcm-stash-inventory-column');
      var inventoryHead=el('div','hcm-stash-inventory-head');
      var categoryIconBox=el('div','hcm-stash-category-icon');
      if(c&&c.icon){var stashCatIcon=el('img','');stashCatIcon.alt='';setFile(stashCatIcon,c.icon);categoryIconBox.appendChild(stashCatIcon);}
      inventoryHead.appendChild(categoryIconBox);
      var stashTitles=el('div','hcm-stash-titles');
      stashTitles.appendChild(el('div','hcm-stash-category-name',c?c.name:'Тайник'));
      var titleLine=el('div','hcm-stash-title-line');
      titleLine.appendChild(el('div','hcm-stash-title',title(m)));
      titleLine.appendChild(toolbar);
      stashTitles.appendChild(titleLine);inventoryHead.appendChild(stashTitles);
      inventoryColumn.appendChild(inventoryHead);
      var stashContentsLabel=el('div','hcm-stash-inventory-label');
      stashContentsLabel.appendChild(el('span','',anomalyPopup?'Возможные артефакты':'Содержимое контейнера'));
      var stashItemsCount=el('span','hcm-stash-items-count','0 ПРЕДМЕТОВ');stashContentsLabel.appendChild(stashItemsCount);
      inventoryColumn.appendChild(stashContentsLabel);
      var itemsViewport=el('div','hcm-stash-items-viewport');
      var markerInventory=null;
      if(m.popup){var markerInventorySources=[m.popup.inventory,m.popup.inventoryItems,m.popup.items];for(var inventorySourceIndex=0;inventorySourceIndex<markerInventorySources.length;inventorySourceIndex++){if(Array.isArray(markerInventorySources[inventorySourceIndex])&&markerInventorySources[inventorySourceIndex].length){markerInventory=markerInventorySources[inventorySourceIndex];break;}}}
      var stashDescription;
      if(markerInventory&&markerInventory.length){
        stashDescription=el('div','hcm-description hcm-description--stash');
        var inventorySource=el('div','mw-parser-output');
        markerInventory.forEach(function(entry){if(!entry||typeof entry!=='object')return;var ref=String(entry.itemId||entry.id||entry.name||'').trim();if(!ref)return;var master=findCanonicalItemRecord(ref);var node=el('div','item');node.setAttribute('data-item-id',ref);node.setAttribute('data-id',ref);node.setAttribute('data-name',String(master.name||entry.name||ref));var spawnChance=entry.spawnChance;if(spawnChance!==undefined&&spawnChance!==null&&spawnChance!==''&&isFinite(Number(spawnChance)))node.setAttribute('data-spawn-chance',String(Math.max(0,Math.min(1,Number(spawnChance)))));var image=master.icon_file||master.iconFile||master.image||master.icon||master.img||entry.image||entry.icon||'';if(image){var img=el('img','');img.alt=String(master.name||entry.name||ref);setFile(img,image);node.appendChild(img);}var qty=Number(entry.quantity!==undefined?entry.quantity:(entry.count!==undefined?entry.count:1));if(qty>1)node.appendChild(el('span','item__label','×'+qty));inventorySource.appendChild(node);});
        stashDescription.appendChild(inventorySource);arrangeStashItems(stashDescription,itemCatalog);
      }else{
        var legacyInventoryText=String(m.popup&&m.popup.description||'');
        if(/\{\{\s*item(?:\s*\|)[^}]+\}\}/i.test(legacyInventoryText)){
          /* Old map records may still store inventory items as {{item}} markup in description. */
          stashDescription=parseDescription(legacyInventoryText,true,itemCatalog);
        }else{
          /* Plain popup.description is short hover text, never an inventory-body fallback. */
          stashDescription=el('div','hcm-description hcm-description--stash');
          var emptyInventoryGrid=el('div','hcm-stash-grid');
          for(var emptyInventoryIndex=0;emptyInventoryIndex<15;emptyInventoryIndex++)emptyInventoryGrid.appendChild(el('div','hcm-stash-grid-item t2-item hcm-stash-grid-item--empty'));
          stashDescription.appendChild(emptyInventoryGrid);
        }
      }
      itemsViewport.appendChild(stashDescription);
      function updateStashCount(){var grid=stashDescription.querySelector('.hcm-stash-grid');if(grid){var count=grid.querySelectorAll('.hcm-stash-grid-item:not(.hcm-stash-grid-item--empty)').length;if(anomalyPopup){var suffix=count%10===1&&count%100!==11?'АРТЕФАКТ':(count%10>=2&&count%10<=4&&(count%100<12||count%100>14)?'АРТЕФАКТА':'АРТЕФАКТОВ');stashItemsCount.textContent=count+' '+suffix;}else stashItemsCount.textContent=count+' ПРЕДМЕТОВ';return true;}return false;}
      if(!updateStashCount()&&window.MutationObserver){var stashCountObserver=new MutationObserver(function(){if(updateStashCount()){stashCountObserver.disconnect();stashDescription.__hcmStashCountObserver=null;}});stashDescription.__hcmStashCountObserver=stashCountObserver;stashCountObserver.observe(stashDescription,{childList:true,subtree:true});}
      inventoryColumn.appendChild(itemsViewport);
      stashShell.appendChild(photoColumn);stashShell.appendChild(inventoryColumn);
      var stashFooter=el('div','hcm-stash-footer');
      var stashExit=el('button','hcm-stash-exit','ВЫХОД');stashExit.type='button';stashExit.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closePopup();});stashFooter.appendChild(stashExit);stashShell.appendChild(stashFooter);
      popupContent.appendChild(stashShell);
      popup.hidden=false;popup.classList.remove('hcm-popup--below');window.requestAnimationFrame(function(){positionMarkerPopup(m);});return;
    }
    popupContent.appendChild(markerHeader);
    var stashBody=el('div','hcm-stash-body');
    var lockCode=codeLockValue(m);
    if(m.popup&&m.popup.image&&isInventoryPhotoCategory(m)&&!isDedicatedCodeLockMarker(m)){
      ensureRegularMarkerPhotoStyles();
      var regularPhotoTopline=el('div','hcm-stash-photo-topline hcm-stash-photo-topline--regular');
      regularPhotoTopline.appendChild(el('div','hcm-stash-photo-label',containerPhotoCaption(m)));
      popupContent.appendChild(regularPhotoTopline);
    }
    if(!stashTitleRow){var markerActions=el('div','hcm-marker-actions');markerActions.appendChild(toolbar);hero.appendChild(markerActions);}
    popupContent.appendChild(hero);
    var markerShortDescription=plainMarkerDescription(m.popup&&m.popup.description||'');
    if(markerShortDescription&&!isSignal(m)&&!isNote(m)){
      var markerDescriptionBody=el('div','hcm-quest-popup-body');
      markerDescriptionBody.appendChild(parseDescription(markerShortDescription,false,itemCatalog));
      popupContent.appendChild(markerDescriptionBody);
    }
    /* Camp controlling faction is shown in the hover tooltip, not the click popup. */
    var regularFullDescription=buildFullDescriptionPanel(m,true);
    if(regularFullDescription)popupContent.appendChild(regularFullDescription);
    if(isCodeLock(m)&&lockCode){
      var codePanel=el('section','hcm-code-lock-panel');
      var codeTop=el('div','hcm-code-lock-top');
      codeTop.appendChild(el('span','hcm-code-lock-kicker','SECURITY ACCESS'));
      codeTop.appendChild(el('span','hcm-code-lock-status','CODE LOCK'));
      codePanel.appendChild(codeTop);
      codePanel.appendChild(el('div','hcm-code-lock-label','CODE'));
      var codeDigits=el('div','hcm-code-lock-digits');
      Array.from(lockCode).forEach(function(ch){if(/\s/.test(ch))return;codeDigits.appendChild(el('span','hcm-code-lock-digit',ch));});
      codePanel.appendChild(codeDigits);
      var codeBottom=el('div','hcm-code-lock-bottom');
      codeBottom.appendChild(el('span','hcm-code-lock-hint','КОД ДЛЯ ДОСТУПА'));
      var codeCopy=el('button','hcm-code-lock-copy','КОПИРОВАТЬ КОД');codeCopy.type='button';
      codeCopy.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var done=function(){codeCopy.textContent='СКОПИРОВАНО';codeCopy.classList.add('is-copied');};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(lockCode).then(done).catch(function(){window.prompt('Скопируй код:',lockCode);});}else{window.prompt('Скопируй код:',lockCode);}});
      codeBottom.appendChild(codeCopy);codePanel.appendChild(codeBottom);popupContent.appendChild(codePanel);
    }
    if(isSignal(m)){
      popupContent.appendChild(buildRadioSignalPanel(String(m.popup&&m.popup.description||''),true));
    }else if(isStash(m)){
      stashBody.appendChild(el('div','hcm-stash-heading','Содержимое тайника:'));
      stashBody.appendChild(parseDescription(m.popup&&m.popup.fullDescription||'',true));
      popupContent.appendChild(stashBody);
    }
    if(isQuestTooltip(m)){
      var taskLink=m.popup&&m.popup.link,taskHref=taskLink&&typeof taskLink==='object'?taskLink.url:taskLink;
      if(taskHref){
        taskHref=String(taskHref).trim();
        var taskUrl=/^https?:\/\//i.test(taskHref)?taskHref:(window.mw&&mw.util?mw.util.getUrl(taskHref):'/ru/wiki/'+encodeURIComponent(taskHref.replace(/ /g,'_')));
        var taskCta=el('a','hcm-quest-wiki-link');taskCta.href=taskUrl;taskCta.target='_blank';taskCta.rel='noopener';
        taskCta.appendChild(el('span','hcm-quest-wiki-link-kicker','ЖУРНАЛ ЗАДАНИЙ'));
        taskCta.appendChild(el('span','hcm-quest-wiki-link-label','ОТКРЫТЬ ЗАДАНИЕ НА WIKI'));
        taskCta.appendChild(el('span','hcm-quest-wiki-link-arrow','↗'));
        popupContent.appendChild(taskCta);
      }
    }
    popup.hidden=false;popup.classList.remove('hcm-popup--below');window.requestAnimationFrame(function(){positionMarkerPopup(m);});
  }
  function ensureSupplyLoader(){
    if(window.XRMPE_SupplyLoader&&window.XRMPE_SupplyLoader.load)return Promise.resolve(window.XRMPE_SupplyLoader);
    if(window.__xrmpeSupplyLoaderPromise)return window.__xrmpeSupplyLoaderPromise;
    if(!window.mw||!mw.util||!mw.util.getUrl)return Promise.reject(new Error('MediaWiki не смог определить адрес SupplyLoader.js'));
    var url=mw.util.getUrl('MediaWiki:SupplyLoader.js',{action:'raw',ctype:'text/javascript'});
    window.__xrmpeSupplyLoaderPromise=new Promise(function(resolve,reject){
      var script=document.createElement('script');script.src=url;script.async=true;
      script.onload=function(){if(window.XRMPE_SupplyLoader&&window.XRMPE_SupplyLoader.load)resolve(window.XRMPE_SupplyLoader);else reject(new Error('SupplyLoader.js загружен, но API XRMPE_SupplyLoader не найден'));};
      script.onerror=function(){window.__xrmpeSupplyLoaderPromise=null;reject(new Error('Не удалось загрузить MediaWiki:SupplyLoader.js'));};
      (document.head||document.documentElement).appendChild(script);
    });
    return window.__xrmpeSupplyLoaderPromise;
  }
  function supplyItemRecord(id){
    var key=String(id||'').trim(),lower=key.toLowerCase(),record=itemCatalog[key]||itemCatalog[lower]||null;
    var baseAliases={
      'ammo_12x70_buck':'ammo_12х70_buck',
      'ammo_9x18_pbp':'ammo_9х18_pbp',
      'ammo_9x18_pmm':'ammo_9х18_pmm'
    };
    if(!record&&baseAliases[lower])record=itemCatalog[baseAliases[lower]]||itemCatalog[baseAliases[lower].toLowerCase()]||null;
    if(!record&&/^mp_/i.test(key)){
      var stripped=key.replace(/^mp_/i,'');
      record=itemCatalog[stripped]||itemCatalog[stripped.toLowerCase()]||null;
      if(!record&&baseAliases[stripped.toLowerCase()])record=itemCatalog[baseAliases[stripped.toLowerCase()]]||null;
    }
    if(!record){
      var needle=lower.replace(/^mp_/,'');
      Object.keys(itemCatalog).some(function(k){
        var r=itemCatalog[k]||{},ids=[k,r.id,r.itemId,r.item_id,r.section,r.name,r.title,r.link].concat(Array.isArray(r.aliases)?r.aliases:[]);
        if(ids.some(function(v){var value=String(v||'').toLowerCase();return value===lower||value===needle||value.replace(/х/g,'x')===lower.replace(/х/g,'x')||value.replace(/х/g,'x')===needle.replace(/х/g,'x');})){record=r;return true;}
        return false;
      });
    }
    return record||{};
  }
  function parseSupplyEntry(sourceEntry){
    if(sourceEntry&&typeof sourceEntry==='object')return sourceEntry;
    var raw=String(sourceEntry||''),parts=raw.split(':');
    var entry={id:parts.shift()||raw,raw:raw};
    if(parts.length>=2){entry.count=parts.shift();entry.parameterRaw=parts.join(':');}
    else if(parts.length===1&&/^\d+$/.test(parts[0]))entry.count=parts[0];
    else if(parts.length===1)entry.valueRaw=parts[0];
    return entry;
  }
  function buildSupplyCrateInventory(marker,categoryData,toolbar){
    var shell=el('section','hcm-stash-inventory hcm-supply-inventory');
    var photoColumn=el('div','hcm-stash-photo-column');
    var photoTopline=el('div','hcm-stash-photo-topline');
    photoTopline.appendChild(el('div','hcm-stash-photo-label',containerPhotoCaption(marker)));
    var supplyCode=codeLockValue(marker);
    if(supplyCode){photoTopline.appendChild(makePlainAccessCodeBadge(supplyCode));}
    photoColumn.appendChild(photoTopline);
    var hasSupplyPhoto=!!(marker.popup&&marker.popup.image);
    var photoFrame=el('div','hcm-stash-photo-frame hcm-stash-photo-frame--inventory'+(hasSupplyPhoto?' hcm-stash-photo-frame--loading':' hcm-stash-photo-frame--empty'));
    var photoClip=el('div','hcm-stash-photo-clip');
    var supplyPhotoEmpty=createInventoryPhotoPlaceholder();
    if(hasSupplyPhoto){
      setStashPhotoPlaceholder(supplyPhotoEmpty,photoFrame,false);
      var photo=el('img','hcm-stash-photo');photo.alt='';
      setPhotoFile(photo,marker.popup.image,function(){photoFrame.classList.remove('hcm-stash-photo-frame--loading');setStashPhotoPlaceholder(supplyPhotoEmpty,photoFrame,true);},function(){photoFrame.classList.remove('hcm-stash-photo-frame--loading');setStashPhotoPlaceholder(supplyPhotoEmpty,photoFrame,false);});
      photo.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openImageLightbox(photo.currentSrc||photo.src,false);});
      photoClip.appendChild(supplyPhotoEmpty);photoClip.appendChild(photo);
    }else{
      setStashPhotoPlaceholder(supplyPhotoEmpty,photoFrame,true);
      photoClip.appendChild(supplyPhotoEmpty);
    }
    photoFrame.appendChild(photoClip);photoColumn.appendChild(photoFrame);
    var supplyFullDescription=buildFullDescriptionPanel(marker);
    if(supplyFullDescription)photoColumn.appendChild(supplyFullDescription);

    var inventoryColumn=el('div','hcm-stash-inventory-column');
    var inventoryHead=el('div','hcm-stash-inventory-head');
    var categoryIconBox=el('div','hcm-stash-category-icon');
    if(categoryData&&categoryData.icon){var categoryIcon=el('img','');categoryIcon.alt='';setFile(categoryIcon,categoryData.icon);categoryIconBox.appendChild(categoryIcon);}
    inventoryHead.appendChild(categoryIconBox);
    var titles=el('div','hcm-stash-titles');
    titles.appendChild(el('div','hcm-stash-category-name',categoryData?categoryData.name:'Ящик снабжения'));
    var titleLine=el('div','hcm-stash-title-line');
    titleLine.appendChild(el('div','hcm-stash-title',title(marker)));
    titleLine.appendChild(toolbar);
    titles.appendChild(titleLine);inventoryHead.appendChild(titles);inventoryColumn.appendChild(inventoryHead);

    var contentsLabel=el('div','hcm-stash-inventory-label');
    contentsLabel.appendChild(el('span','','КОМПЛЕКТЫ ПО ВОЛНАМ'));
    var positionsCount=el('span','hcm-stash-items-count','0 ПОЗИЦИЙ');contentsLabel.appendChild(positionsCount);
    inventoryColumn.appendChild(contentsLabel);

    var selectors=el('div','hcm-stash-content hcm-supply-controls');
    selectors.appendChild(el('div','hcm-stash-inventory-label hcm-supply-section-label','ВОЛНА'));
    var waveList=el('div','hcm-supply-wave-buttons');selectors.appendChild(waveList);
    selectors.appendChild(el('div','hcm-stash-inventory-label hcm-supply-section-label','ВАРИАНТ КОМПЛЕКТА'));
    var variantList=el('div','hcm-supply-variant-buttons');selectors.appendChild(variantList);
    var variantMeta=el('div','hcm-supply-variant-meta','');selectors.appendChild(variantMeta);
    inventoryColumn.appendChild(selectors);

    var itemsViewport=el('div','hcm-stash-items-viewport hcm-supply-items-viewport');
    var loading=el('div','hcm-stash-inventory-label','ЗАГРУЗКА КОМПЛЕКТАЦИИ…');itemsViewport.appendChild(loading);
    inventoryColumn.appendChild(itemsViewport);
    shell.appendChild(photoColumn);shell.appendChild(inventoryColumn);

    var footer=el('div','hcm-stash-footer');
    var exit=el('button','hcm-stash-exit','ВЫХОД');exit.type='button';
    exit.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closePopup();});
    footer.appendChild(exit);shell.appendChild(footer);

    var profileId=String(marker.popup&&marker.popup.supplyProfile||resolveMapSupplyProfile()||'').trim();
    if(!profileId){loading.className='hcm-stash-inventory-label';loading.textContent='Для этой карты не определён профиль снабжения. Выбери профиль в редакторе метки или задай профиль карты.';return shell;}

    function showItems(items){
      itemsViewport.innerHTML='';
      if(!Array.isArray(items)||!items.length){
        itemsViewport.appendChild(el('div','hcm-stash-inventory-label','В выбранном варианте нет предметов.'));
        positionsCount.textContent='0 ПОЗИЦИЙ';return;
      }
      var description=el('div','hcm-description hcm-description--stash');
      var source=el('div','mw-parser-output');
      items.forEach(function(sourceEntry){
        var entry=parseSupplyEntry(sourceEntry);if(!entry||typeof entry!=='object')return;
        var rawId=String(entry.id||entry.itemId||'').trim();if(!rawId)return;
        var itemId=rawId;
        var aliases={
          mp_ammo_12x70_buck:'ammo_12x70_buck',
          mp_ammo_9x18_pbp:'ammo_9x18_pbp',
          mp_ammo_9x18_pmm:'ammo_9x18_pmm'
        };
        itemId=aliases[itemId]||itemId;
        if(itemId==='svoboda_svoboda_scientific_outfit'||itemId==='wpn_addon_silencer_pbs1'||itemId==='mp_wpn_addon_silencer_pbs1')return;
        var record=supplyItemRecord(itemId),name=String(record.name||record.title||record.displayName||itemId).trim();
        var node=el('div','item');node.setAttribute('data-item-id',itemId);node.setAttribute('data-id',itemId);node.setAttribute('data-name',name);
        var icon=record.icon_file||record.iconFile||record.image||record.icon||record.img||'';
        if(icon){var image=el('img','');image.alt=name;setFile(image,icon);node.appendChild(image);}
        var count=entry.count!==undefined?entry.count:(entry.quantity!==undefined?entry.quantity:null);
        if(count!==null&&count!==undefined&&Number(count)>1)node.appendChild(el('span','item__label','×'+String(count)));
        var param=entry.parameter!==undefined?entry.parameter:(entry.parameterRaw!==undefined?entry.parameterRaw:(entry.param!==undefined?entry.param:null));
        if(param!==null&&param!==undefined&&String(param)!==''){
          var chance=Number(param);
          if(isFinite(chance)&&chance>=0&&chance<=1)node.setAttribute('data-spawn-chance',String(chance));
          else node.setAttribute('data-supply-param',String(param));
        }
        source.appendChild(node);
      });
      description.appendChild(source);
      if(!source.querySelector('.item')){
        itemsViewport.appendChild(el('div','hcm-stash-inventory-label','В выбранном варианте нет отображаемых предметов.'));
        positionsCount.textContent='0 ПОЗИЦИЙ';return;
      }
      var count=source.querySelectorAll('.item').length;
      arrangeStashItems(description,itemCatalog);
      itemsViewport.appendChild(description);
      positionsCount.textContent=count+' ПОЗИЦИЙ';
    }

    function renderVariant(profile,waveIndex,variantIndex){
      var wave=profile.waves[waveIndex];variantList.innerHTML='';itemsViewport.innerHTML='';
      if(!wave||!Array.isArray(wave.variants)||!wave.variants.length){
        variantMeta.textContent='В этой волне нет вариантов комплектации.';
        itemsViewport.appendChild(el('div','hcm-stash-inventory-label','В этой волне нет подключённых вариантов.'));
        positionsCount.textContent='0 ПОЗИЦИЙ';return;
      }
      variantIndex=Math.max(0,Math.min(variantIndex,wave.variants.length-1));
      wave.variants.forEach(function(variant,index){
        var button=el('button','hcm-supply-choice'+(index===variantIndex?' is-active':''),String(index+1));
        button.type='button';button.title=variant.id||variant.label||('Вариант '+(index+1));
        button.setAttribute('aria-pressed',index===variantIndex?'true':'false');
        button.addEventListener('click',function(){renderVariant(profile,waveIndex,index);});
        variantList.appendChild(button);
      });
      var variant=wave.variants[variantIndex]||wave.variants[0];
      var variantItems=variant&&Array.isArray(variant.items)?variant.items:[];
      variantMeta.textContent=(variant&&variant.label)||('Вариант '+(variantIndex+1));
      if(variant&&variant.id)variantMeta.textContent+=' · '+variant.id;
      variantMeta.textContent+=' · '+variantItems.length+' позиций';
      showItems(variantItems);
    }
    function renderProfile(profile){
      if(selected!==marker||popup.hidden||!shell.isConnected)return;
      if(!profile||!Array.isArray(profile.waves)){loading.className='hcm-stash-inventory-label';loading.textContent='Профиль снабжения имеет неверный формат.';return;}
      waveList.innerHTML='';
      profile.waves.forEach(function(wave,index){
        var button=el('button','hcm-supply-choice'+(index===0?' is-active':''),String(wave.label||wave.number||index+1));
        button.type='button';button.title=wave.label||('Волна '+(index+1));
        button.setAttribute('aria-pressed',index===0?'true':'false');
        button.addEventListener('click',function(){
          Array.prototype.forEach.call(waveList.children,function(child){child.classList.remove('is-active');child.setAttribute('aria-pressed','false');});
          button.classList.add('is-active');button.setAttribute('aria-pressed','true');renderVariant(profile,index,0);
        });
        waveList.appendChild(button);
      });
      renderVariant(profile,0,0);
    }
    Promise.all([ensureSupplyLoader(),loadCanonicalItemCatalog()])
      .then(function(values){return values[0].load(profileId);})
      .then(renderProfile)
      .catch(function(error){if(!shell.isConnected)return;itemsViewport.innerHTML='';itemsViewport.appendChild(el('div','hcm-stash-inventory-label','Не удалось загрузить пресет: '+String(error&&error.message||error))); if(window.console&&console.warn)console.warn('[XRMPE] Supply profile load failed',error);});
    return shell;
  }

  function classifyCategory(c){
    var id=String(c.id||''), n=String(c.name||'').toLowerCase();
    if(['trader','mechanic','medic','guide','quest_nps','quest_nps2','quest_giver','questgiver','quest_npc','character'].indexOf(id)>=0||/торгов|техник|медик|проводник|квестодатель|нпс|персонаж/.test(n))return {group:'ПЕРСОНАЖИ'};
    if(id==='quest'||id==='signal'||/задан|квест|сигнал|событи/.test(n))return {group:'ЗАДАНИЯ И СОБЫТИЯ'};
    if(['camp_1','camp_2','location','region'].indexOf(id)>=0||/лагер|локац|регион/.test(n))return {group:'ЛАГЕРЯ'};
    if(['supply_crate','loot_drop','loot_chest','storage_crate','safes','gun','gun_unique','weapon_attachments','armour','night_vision'].indexOf(id)>=0||/тайник|сундук|ящик|сейф|оруж|брон|снаряж|модул|ночн.*виден/.test(n))return {group:'ТАЙНИКИ И СНАРЯЖЕНИЕ'};
    if(['arch_anomalies','anomaly','mutants','danger','toxis'].indexOf(id)>=0||/аномал|мутант|опасност|токсич/.test(n))return {group:'АНОМАЛИИ И ОПАСНОСТИ'};
    if(['artifact','key','blueprints','pda','notes'].indexOf(id)>=0||/артефакт|ключ|чертеж|схем|флеш|кпк|записк/.test(n))return {group:'ПРЕДМЕТЫ И ИНФОРМАЦИЯ'};
    return {group:'ОРИЕНТИРЫ И ОБЪЕКТЫ'};
  }
  var lastCategoryRenderKey=null,lastFavoritesRenderKey=null,lastProgressRenderKey=null;
  function renderCategories(){
    var groups={}, order=['ЗАДАНИЯ И СОБЫТИЯ','ЛАГЕРЯ','ПЕРСОНАЖИ','ТАЙНИКИ И СНАРЯЖЕНИЕ','АНОМАЛИИ И ОПАСНОСТИ','ПРЕДМЕТЫ И ИНФОРМАЦИЯ','ОРИЕНТИРЫ И ОБЪЕКТЫ'];
    var groupDescriptions={'ЗАДАНИЯ И СОБЫТИЯ':'Задания, сигналы и события локации','ЛАГЕРЯ':'Ключевые и второстепенные лагеря','ПЕРСОНАЖИ':'Торговцы, специалисты и другие НПС','ТАЙНИКИ И СНАРЯЖЕНИЕ':'Тайники, контейнеры и экипировка','АНОМАЛИИ И ОПАСНОСТИ':'Аномальные зоны и угрозы Зоны','ПРЕДМЕТЫ И ИНФОРМАЦИЯ':'Предметы, документы и сведения','ОРИЕНТИРЫ И ОБЪЕКТЫ':'Географические и интерактивные объекты'};
    /* Build category counts and search-match flags in one marker pass.
       The previous implementation repeatedly filtered/scanned the full marker
       list for every category and again while rendering each group. */
    var categoryStats=Object.create(null),searchQuery=String(query||'').toLowerCase(),markerSearchKey=[];
    markers.forEach(function(m){
      var id=String(m.categoryId),stat=categoryStats[id];
      if(!stat)stat=categoryStats[id]={count:0,hasMatches:false};
      stat.count++;
      if(searchQuery){
        var searchable=(title(m)+' '+((m.popup&&m.popup.description)||'')).toLowerCase();
        markerSearchKey.push([String(m.id),id,searchable]);
        if(searchable.indexOf(searchQuery)>=0)stat.hasMatches=true;
      }
    });
    var categoryRenderKey,categoryCountsKey=Object.keys(categoryStats).sort().map(function(id){return [id,categoryStats[id].count,categoryStats[id].hasMatches];});
    try{categoryRenderKey=JSON.stringify([searchQuery,markerSearchKey,categoryCountsKey,markers.length,cats.map(function(c){var id=String(c.id);return [id,c.name,c.label,c.icon,c.iconSize,c.minZoom,c.maxZoom,c.zoomMin,c.zoomMax,active[id]!==false,!!collapsedGroups[classifyCategory(c).group]];})]);}catch(categoryKeyError){categoryRenderKey=null;}
    if(categoryRenderKey!==null&&categoryRenderKey===lastCategoryRenderKey)return;
    lastCategoryRenderKey=categoryRenderKey;
    categories.innerHTML='';
    cats.forEach(function(c){
      var id=String(c.id),stat=categoryStats[id],mapCount=stat?stat.count:0;
      if(!mapCount)return;
      var hasMatches=!!(stat&&stat.hasMatches);
      if(!searchQuery||hasMatches||String(c.name||'').toLowerCase().indexOf(searchQuery)>=0)
        (groups[classifyCategory(c).group]||(groups[classifyCategory(c).group]=[])).push({category:c,order:0,count:mapCount});
    });
    Object.keys(groups).forEach(function(g){if(order.indexOf(g)<0)order.push(g);});
    order.forEach(function(groupName){var items=groups[groupName];if(!items||!items.length)return;
      items.sort(function(a,b){
        function categoryRank(item){
          var name=String(item.label||item.category.name||'').trim().toLowerCase().replace(/ё/g,'е').replace(/\\s+/g,' ');
          var id=String(item.category.id||'').trim().toLowerCase();
          if(/сигнал/.test(name)||id==='signal'||/^signals?$/.test(id))return 1;
          if(/задан/.test(name)||id==='quest'||/^quests?$/.test(id))return 0;
          return 100;
        }
        var rankA=categoryRank(a),rankB=categoryRank(b);
        if(rankA!==rankB)return rankA-rankB;
        return a.order-b.order;
      });
      var section=el('section','hcm-category-group'+(collapsedGroups[groupName]?' is-collapsed':''));
      var bar=el('div','hcm-category-group-bar');
      var head=el('button','hcm-category-group-head');head.type='button';head.setAttribute('aria-expanded',collapsedGroups[groupName]?'false':'true');
      head.appendChild(el('span','hcm-category-group-name',groupName));
      var total=items.reduce(function(sum,item){return sum+(item.count||0);},0);
      head.appendChild(el('span','hcm-category-group-count',String(total)));
      head.addEventListener('click',function(){collapsedGroups[groupName]=!collapsedGroups[groupName];renderCategories();});
      var groupOn=items.some(function(item){return active[String(item.category.id)]!==false;});
      var groupToggle=el('button','hcm-category-group-toggle'+(groupOn?' is-on':' is-off'),groupOn?'HIDE ALL':'SHOW ALL');groupToggle.type='button';groupToggle.setAttribute('aria-label',groupOn?'Скрыть категорию группы '+groupName:'Показать категорию группы '+groupName);
      groupToggle.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var turnOn=!groupOn;items.forEach(function(item){active[String(item.category.id)]=turnOn;});saveFilters();renderCategories();render();});
      bar.appendChild(head);bar.appendChild(groupToggle);section.appendChild(bar);
      if(groupDescriptions[groupName])section.appendChild(el('div','hcm-category-group-description',groupDescriptions[groupName]));
      var grid=el('div','hcm-category-grid');
      items.forEach(function(item){var c=item.category,count=item.count||0;
        var isOn=active[String(c.id)]!==false;
        var row=el('button','hcm-category'+(isOn?' is-on':' is-off'));row.type='button';row.dataset.cat=String(c.id);row.setAttribute('aria-pressed',isOn?'true':'false');
        row.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var id=String(c.id);active[id]=active[id]===false;saveFilters();renderCategories();render();});
        var icon=el('img','hcm-category-icon');icon.alt='';normalizeCategoryIcon(icon);setFile(icon,c.icon,function(){icon.hidden=true;});row.appendChild(icon);
        var copy=el('span','hcm-category-copy');copy.appendChild(el('span','hcm-category-title',item.label||c.name));
        var minZoom=c.minZoom!==undefined?c.minZoom:(c.zoomMin!==undefined?c.zoomMin:null);
        var maxZoom=c.maxZoom!==undefined?c.maxZoom:(c.zoomMax!==undefined?c.zoomMax:null);
        if(minZoom!==null||maxZoom!==null){var zoomText='ZOOM '+(minZoom!==null?minZoom:'—')+'–'+(maxZoom!==null?maxZoom:'—');copy.appendChild(el('small','hcm-category-zoom',zoomText));}
        row.appendChild(copy);row.appendChild(el('span','hcm-category-count',String(count)));
        var switcher=el('span','hcm-category-switch'+(isOn?' is-on':' is-off'));switcher.setAttribute('aria-hidden','true');row.appendChild(switcher);
        grid.appendChild(row);
      });section.appendChild(grid);categories.appendChild(section);
    });
  }
  /* v1.5.29 — marker renderer styles moved to InterMap.css (Stage 9.3). */

  function markerPriority(m){
    var c=category(m),meta=c?classifyCategory(c):{group:'ДРУГОЕ'};
    var priorities={'ЛАГЕРЯ':90,'ПЕРСОНАЖИ':80,'КВЕСТЫ':70,'ПЕРЕМЕЩЕНИЕ':60,'ЛИЧНЫЕ ОБЪЕКТЫ':50,'ТАЙНИКИ И КОНТЕЙНЕРЫ':40,'ДРУГОЕ':20};
    var value=priorities[meta.group]||20;
    if(found[m.id])value+=2;
    if(selected&&String(selected.id)===String(m.id))value=200;
    return value;
  }
  function freezeTooltipImages(container){
    if(!container)return;
    function freeze(img){
      if(!img||img.dataset.hcmFrozenFrame==='1')return;
      img.dataset.hcmFrozenFrame='1';
      function capture(){
        if(!img.naturalWidth||!img.naturalHeight)return;
        try{
          var canvas=document.createElement('canvas');
          canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
          var ctx=canvas.getContext('2d');
          ctx.drawImage(img,0,0,canvas.width,canvas.height);
          img.src=canvas.toDataURL('image/png');
        }catch(err){
          /* CSS animation is still disabled if a remote image cannot be rasterized. */
        }
      }
      if(img.complete)capture();
      else img.addEventListener('load',capture,{once:true});
    }
    container.querySelectorAll('img').forEach(freeze);
  }
  function markerInsideCampArea(marker,area){
    if(!marker||!Array.isArray(marker.position)||!area)return false;
    var px=Number(marker.position[0]),py=Number(marker.position[1]);
    if(!isFinite(px)||!isFinite(py))return false;
    var shape=String(area.shape||'circle').toLowerCase();
    if(shape==='polygon'&&Array.isArray(area.points)&&area.points.length>=3){
      var inside=false,points=area.points;
      for(var i=0,j=points.length-1;i<points.length;j=i++){
        var xi=Number(points[i][0]),yi=Number(points[i][1]),xj=Number(points[j][0]),yj=Number(points[j][1]);
        if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/((yj-yi)||0.000001)+xi))inside=!inside;
      }
      return inside;
    }
    var cx=Number(area.cx)||0,cy=Number(area.cy)||0;
    if(shape==='rect'){
      var w=Math.max(2,Number(area.width)||Number(area.radius)*2||68),h=Math.max(2,Number(area.height)||Number(area.radius)*2||68);
      return Math.abs(px-cx)<=w/2&&Math.abs(py-cy)<=h/2;
    }
    if(shape==='ellipse'){
      var rx=Math.max(1,Number(area.radiusX)||Number(area.radius)||34),ry=Math.max(1,Number(area.radiusY)||Number(area.radius)||34);
      return Math.pow((px-cx)/rx,2)+Math.pow((py-cy)/ry,2)<=1;
    }
    var radius=Math.max(1,Number(area.radius)||34),dx=px-cx,dy=py-cy;
    return dx*dx+dy*dy<=radius*radius;
  }
  function campAreaSize(area){
    var shape=String(area&&area.shape||'circle').toLowerCase();
    if(shape==='rect')return Math.max(1,Number(area.width)||68)*Math.max(1,Number(area.height)||68);
    if(shape==='ellipse')return Math.PI*Math.max(1,Number(area.radiusX)||Number(area.radius)||34)*Math.max(1,Number(area.radiusY)||Number(area.radius)||34);
    if(shape==='polygon'&&Array.isArray(area.points)&&area.points.length>=3){
      var sum=0;for(var i=0,j=area.points.length-1;i<area.points.length;j=i++)sum+=Number(area.points[j][0])*Number(area.points[i][1])-Number(area.points[i][0])*Number(area.points[j][1]);
      return Math.abs(sum/2)||Infinity;
    }
    var r=Math.max(1,Number(area&&area.radius)||34);return Math.PI*r*r;
  }
  function markerVisibilityRoles(m){
    var p=m&&m.popup||{},n=p.npc||{},roles=[];
    [p.roles,n.roles].forEach(function(source){
      if(Array.isArray(source))source.forEach(function(role){roles.push(String(role||'').toLowerCase());});
      else if(source)roles.push(String(source).toLowerCase());
    });
    return roles;
  }
  function markerVisibilityServiceNpc(m){
    var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase(),name=String(c&&c.name||'').toLowerCase(),roles=markerVisibilityRoles(m);
    return ['trader','mechanic','technician','medic'].indexOf(id)!==-1||/торгов|техник|медик/.test(name)||roles.some(function(role){return ['trader','mechanic','technician','medic'].indexOf(role)!==-1;});
  }
  function markerVisibilityBucket(m){
    var c=category(m),id=String(m&&m.categoryId||c&&c.id||'').toLowerCase(),name=String(c&&c.name||'').toLowerCase(),roles=markerVisibilityRoles(m);
    if(['quest_nps','quest_np','quest_nps2','quest_giver','questgiver','quest_npc'].indexOf(id)!==-1||/квестодатель|квестов.*персонаж/.test(name)||roles.indexOf('quest_giver')!==-1)return 'QUEST_NPCS';
    if(['character','characters','npc'].indexOf(id)!==-1||/^персонаж(и)?$/.test(name)||roles.indexOf('ordinary_npc')!==-1)return 'ORDINARY_NPCS';
    if(id==='quest'||id==='signal'||/^quest[_-]/.test(id)||/задан|квест|сигнал|событи/.test(name))return 'QUESTS';
    if(['camp_1','camp_2','location','region'].indexOf(id)!==-1||/лагер|локац|регион/.test(name))return 'CAMPS';
    if(['armour','armor','outfit','suit'].indexOf(id)!==-1||/брон|костюм|экипировк/.test(name))return 'ARMOUR';
    if(['weapon_attachments','addon','addons','attachment'].indexOf(id)!==-1||/аттач|обвес|модул|прицел|глушител/.test(name))return 'ATTACHMENTS';
    if(['supply_crate','loot_drop','loot_chest','storage_crate','safes','stash','container'].indexOf(id)!==-1||/тайник|сундук|ящик|сейф|контейнер/.test(name))return 'STASHES';
    if(id==='weapon'||id==='gun'||id==='gun_unique'||/оруж/.test(name))return 'WEAPONS';
    return 'CATEGORY:'+id;
  }
  function buildMarkerVisibilityPlan(list){
    var plan={};
    /* Always calculate the real group ranks. Zoom, search and editor mode only
       control how many of those ranked markers updateMarkerPositions() reveals.
       Never replace ranks with total:1 here: renderPins() may run while zoomed in,
       searching or editing, and that would permanently erase the original grouping. */
    var areas=Array.isArray(data.campAreas)?data.campAreas:[],groups={},outside=[];
    /* Cache each territory's area once. The previous filter()+sort() allocated and
       sorted a temporary array for every marker, even when only one area matched. */
    var areaEntries=areas.map(function(area,index){return {area:area,index:index,size:campAreaSize(area)};});
    list.forEach(function(m,index){
      /* Service NPCs are never suppressed by camp-area representatives. */
      if(markerVisibilityServiceNpc(m)){plan[String(m.id)]={rank:0,total:1};return;}
      /* Select the same winner as the former stable sort: own territory first,
         otherwise the smallest containing territory; original order breaks ties. */
      var mid=String(m.id),chosen=null,chosenOwn=false,chosenSize=Infinity;
      for(var ai=0;ai<areaEntries.length;ai++){
        var entry=areaEntries[ai],area=entry.area;
        if(!markerInsideCampArea(m,area))continue;
        var own=String(area.markerId||'')===mid;
        if(!chosen||(own&&!chosenOwn)||((own===chosenOwn)&&entry.size<chosenSize)){
          chosen=area;chosenOwn=own;chosenSize=entry.size;
        }
      }
      if(!chosen){outside.push(m);return;}
      var key=String(chosen.id||chosen.markerId||'camp')+'|'+markerVisibilityBucket(m);
      (groups[key]||(groups[key]=[])).push({marker:m,index:index});
    });
    /* Objects outside every camp territory are independent points and are never hidden. */
    outside.forEach(function(m){plan[String(m.id)]={rank:0,total:1};});
    Object.keys(groups).forEach(function(key){
      var members=groups[key];
      members.sort(function(a,b){
        var aSelected=selected&&String(selected.id)===String(a.marker.id)?1:0;
        var bSelected=selected&&String(selected.id)===String(b.marker.id)?1:0;
        if(aSelected!==bSelected)return bSelected-aSelected;
        var aFound=found[a.marker.id]?1:0,bFound=found[b.marker.id]?1:0;
        if(aFound!==bFound)return bFound-aFound;
        var priorityDiff=markerPriority(b.marker)-markerPriority(a.marker);
        return priorityDiff||a.index-b.index;
      });
      members.forEach(function(entry,rank){plan[String(entry.marker.id)]={rank:rank,total:members.length};});
    });
    return plan;
  }
  function isTeleportMarker(m){return !!m&&String(m.type||'')==='teleport';}
  function clearTeleportRoutes(){if(teleportSvg)teleportSvg.innerHTML='';pinNodes.forEach(function(n){n.classList.remove('is-teleport-route-source','is-teleport-route-target');});}
  function drawTeleportRoutes(active){
    if(!teleportSvg||!active||!isTeleportMarker(active))return;
    teleportSvg.innerHTML='';pinNodes.forEach(function(n){n.classList.remove('is-teleport-route-source','is-teleport-route-target');});
    var destinations=Array.isArray(active.teleport&&active.teleport.destinations)?active.teleport.destinations:[];
    var incoming=[];markers.forEach(function(m){if(!isTeleportMarker(m)||!Array.isArray(m.teleport&&m.teleport.destinations))return;m.teleport.destinations.forEach(function(d){if(d&&typeof d==='object'&&String(d.markerId||'')===String(active.id))incoming.push({from:m,to:{x:Number(d.x),y:Number(d.y),markerId:String(active.id)}});});});
    var routes=[];destinations.forEach(function(d){if(typeof d==='string'){var legacy=markers.find(function(m){return String(m.id)===d;});if(legacy)routes.push({from:active,to:{x:Number(legacy.position[0]),y:Number(legacy.position[1]),markerId:String(legacy.id)}});}else if(d&&typeof d==='object'&&isFinite(Number(d.x))&&isFinite(Number(d.y)))routes.push({from:active,to:d});});
    incoming.forEach(function(r){routes.push(r);});
    var sourcePin=pinLayer.querySelector('.hcm-pin[data-marker-id="'+String(active.id).replace(/"/g,'\\"')+'"]');if(sourcePin)sourcePin.classList.add('is-teleport-route-source');
    if(!routes.length)return;
    var xy=function(m){var point=mapPointToViewport(m.position?m.position[0]:m.x,m.position?m.position[1]:m.y);return point;};
    routes.forEach(function(route,index){var a=xy(route.from),b=xy(route.to),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.max(1,Math.sqrt(dx*dx+dy*dy)),bend=(index%2?1:-1)*(24+Math.floor(index/2)*13),nx=-dy/len,ny=dx/len,cx=(a[0]+b[0])/2+nx*bend,cy=(a[1]+b[1])/2+ny*bend;
      var routeD='M '+a[0]+' '+a[1]+' Q '+cx+' '+cy+' '+b[0]+' '+b[1];
      function appendRoutePath(className){var path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('class',className);path.setAttribute('d',routeD);teleportSvg.appendChild(path);return path;}
      appendRoutePath('hcm-teleport-route hcm-teleport-route-glow');
      appendRoutePath('hcm-teleport-route hcm-teleport-route-shadow');
      appendRoutePath('hcm-teleport-route hcm-teleport-route-core');
      appendRoutePath('hcm-teleport-route hcm-teleport-route-flow');
      var targetPin=route.to.markerId?pinLayer.querySelector('.hcm-pin[data-marker-id="'+String(route.to.markerId).replace(/"/g,'\\"')+'"]'):null;
      var angle=Math.atan2(b[1]-cy,b[0]-cx),size=8,arrowOffset=targetPin?24:0,arrowTip=[b[0]-arrowOffset*Math.cos(angle),b[1]-arrowOffset*Math.sin(angle)],p1=[arrowTip[0]-size*Math.cos(angle-.48),arrowTip[1]-size*Math.sin(angle-.48)],p2=[arrowTip[0]-size*Math.cos(angle+.48),arrowTip[1]-size*Math.sin(angle+.48)],arrow=document.createElementNS('http://www.w3.org/2000/svg','path');arrow.setAttribute('class','hcm-teleport-route-arrow');arrow.setAttribute('d','M '+arrowTip[0]+' '+arrowTip[1]+' L '+p1[0]+' '+p1[1]+' L '+p2[0]+' '+p2[1]+' Z');teleportSvg.appendChild(arrow);
      var sourceNode=document.createElementNS('http://www.w3.org/2000/svg','circle');sourceNode.setAttribute('class','hcm-teleport-route-source-node');sourceNode.setAttribute('cx',a[0]);sourceNode.setAttribute('cy',a[1]);sourceNode.setAttribute('r','19.5');teleportSvg.appendChild(sourceNode);
      var node=document.createElementNS('http://www.w3.org/2000/svg','circle');node.setAttribute('class','hcm-teleport-route-node');node.setAttribute('cx',b[0]);node.setAttribute('cy',b[1]);node.setAttribute('r',targetPin?'19.5':'9.5');teleportSvg.appendChild(node);
      var nodeCore=document.createElementNS('http://www.w3.org/2000/svg','circle');nodeCore.setAttribute('class','hcm-teleport-route-node-core');nodeCore.setAttribute('cx',b[0]);nodeCore.setAttribute('cy',b[1]);nodeCore.setAttribute('r','2.1');teleportSvg.appendChild(nodeCore);
      if(targetPin)targetPin.classList.add('is-teleport-route-target');
    });
  }
  function markerPinRenderSignature(m,c,priority){
    /* Marker data is plain JSON from the map/editor. A stable signature lets us
       retain a pin only while every field captured by its tooltip and icon remains unchanged. */
    try{return JSON.stringify([m,c&&c.id,c&&c.name,c&&c.icon,c&&c.iconSize,priority]);}
    catch(signatureError){return null;}
  }
  function renderPins(){
    teleportSvg.innerHTML='';
    var oldPins=Object.create(null);
    Array.prototype.slice.call(pinLayer.querySelectorAll('.hcm-pin')).forEach(function(node){
      var oldId=String(node.dataset.markerId||'');
      if(oldId)oldPins[oldId]=node;
    });
    pinNodes=[];
    /* A fresh pin batch must receive its initial overview visibility even when
       the current zoom/filter state matches the previous render. */
    lastPinRevealAll=null;
    var visibleMarkers=markers.filter(matches).slice().sort(function(a,b){return markerPriority(a)-markerPriority(b);});
    var visibilityPlan=buildMarkerVisibilityPlan(visibleMarkers);
    var mapBoundsWidth=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
    var mapBoundsHeight=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
    var pinFragment=document.createDocumentFragment();
    visibleMarkers.forEach(function(m){
      var c=category(m),priority=markerPriority(m),markerId=String(m.id);
      var visibility=visibilityPlan[markerId]||{rank:0,total:1};
      var signature=markerPinRenderSignature(m,c,priority),pin=oldPins[markerId];
      if(pin&&pin.__hcmMarker===m&&signature!==null&&pin.__hcmRenderSignature===signature){
        delete oldPins[markerId];
        pin.__hcmMarker=m;
        pin.classList.toggle('is-found',!!found[m.id]);
        pin.classList.toggle('is-selected',!!(selected&&String(selected.id)===markerId));
        pin.classList.remove('is-teleport-route-source','is-teleport-route-target');
        pin.dataset.priority=String(priority);pin.style.zIndex=String(priority);
        pin.dataset.hcmVisibilityRank=String(visibility.rank);pin.dataset.hcmVisibilityTotal=String(visibility.total);
        pin.__hcmVisibilityRank=Math.max(0,Number(visibility.rank)||0);
        var retainedX=Number(m.position&&m.position[0]),retainedY=Number(m.position&&m.position[1]);
        pin.dataset.mapX=String(retainedX);pin.dataset.mapY=String(retainedY);
        pin.__hcmMapPositionValid=isFinite(retainedX)&&isFinite(retainedY);
        pin.__hcmMapXRatio=pin.__hcmMapPositionValid?retainedX/mapBoundsWidth:0;
        pin.__hcmMapYRatio=pin.__hcmMapPositionValid?retainedY/mapBoundsHeight:0;
        pinFragment.appendChild(pin);pinNodes.push(pin);
      }else{
        if(pin){disconnectXrmpeTransientObservers(pin);pin.remove();delete oldPins[markerId];}
      var pin=el('button','hcm-pin'+(found[m.id]?' is-found':'')+(selected&&String(selected.id)===String(m.id)?' is-selected':''));pin.type='button';pin.dataset.markerId=String(m.id);pin.__hcmMarker=m;pin.dataset.priority=String(priority);pin.style.zIndex=String(priority);pin.setAttribute('aria-label',title(m));
      var pinTooltip=el('span','hcm-pin-tooltip hcm-pin-tooltip--graphite',title(m));pin.appendChild(pinTooltip);pin.style.overflow='visible';
      var hoverLoaded=false;
      if(isQuestTooltip(m))pinTooltip.classList.add('hcm-pin-tooltip--quest');
      if(isStash(m))pinTooltip.classList.add('hcm-pin-tooltip--stash');
      if(isCharacter(m))pinTooltip.classList.add('hcm-pin-tooltip--character');
      if(isCharacter(m))pinTooltip.classList.add('hcm-pin-tooltip--npc-preview');
      if(isSignal(m))pinTooltip.classList.add('hcm-pin-tooltip--signal');
      if(isCodeLock(m))pinTooltip.classList.add('hcm-pin-tooltip--code-lock');
      pin.__hcmPointerEnter=function(){
        xrmpePlaySound('radar');
        if(hoverLoaded)return;hoverLoaded=true;
        pinTooltip.innerHTML='';
        if(isCharacter(m)&&hcmBuildNpcHoverPreview(m,pinTooltip)){freezeTooltipImages(pinTooltip);return;}
        var tooltipHead=el('div','hcm-tooltip-head');
        var tooltipIconSource=String((c&&c.icon)||'').trim();
        if(tooltipIconSource){
          var tooltipIconFrame=el('span','hcm-tooltip-icon-frame');
          var tooltipIcon=el('img',isQuestTooltip(m)?'hcm-quest-tooltip-icon':'hcm-tooltip-icon');
          tooltipIcon.alt='';
          setFile(tooltipIcon,tooltipIconSource,function(){tooltipIconFrame.hidden=true;});
          tooltipIconFrame.appendChild(tooltipIcon);
          tooltipHead.appendChild(tooltipIconFrame);
        }else{
          tooltipHead.classList.add('hcm-tooltip-head--no-icon');
        }
        var tooltipTitles=el('div','hcm-tooltip-titles');
        var tooltipKicker=isSignal(m)?'РАДИОСИГНАЛ':(isQuestTooltip(m)?'ЗАДАНИЕ':String((c&&c.name)||'ОБЪЕКТ').trim());
        tooltipTitles.appendChild(el('small','hcm-tooltip-kicker',tooltipKicker));
        tooltipTitles.appendChild(el('strong',isQuestTooltip(m)?'hcm-quest-tooltip-title':'hcm-pin-tooltip-title',title(m)));
        if(isQuestTooltip(m)){var taskMetaText=String((m.popup&&m.popup.taskMeta)||'Задание получено автоматически').trim();if(taskMetaText)tooltipTitles.appendChild(el('small','hcm-quest-tooltip-meta',taskMetaText));}
        tooltipHead.appendChild(tooltipTitles);pinTooltip.appendChild(tooltipHead);
        var rawDescription=String(m.popup&&m.popup.description||'');
        var hoverBody=el('div',isQuestTooltip(m)?'hcm-quest-tooltip-description':'hcm-pin-tooltip-body');
        if(isSignal(m)){
          hoverBody.classList.add('hcm-radio-hover-body');
          hoverBody.appendChild(buildRadioSignalPanel(rawDescription,false));
        }else if(isCodeLock(m)){
          var codeLockHasInventory=appendHoverInventorySection(hoverBody,m,rawDescription);
          if(codeLockHasInventory)pinTooltip.classList.add('hcm-pin-tooltip--inventory');
          if(!codeLockHasInventory&&rawDescription)hoverBody.appendChild(parseDescription(rawDescription,false));
          var lockCode=codeLockValue(m);
          if(lockCode){
            var codePanel=el('div','hcm-tooltip-lock-code');
            codePanel.appendChild(el('small','hcm-tooltip-lock-label','КОД ДОСТУПА'));
            var codeDigits=el('div','hcm-tooltip-lock-digits');
            lockCode.split('').forEach(function(digit){codeDigits.appendChild(el('span','hcm-tooltip-lock-digit',digit));});
            codePanel.appendChild(codeDigits);hoverBody.appendChild(codePanel);
          }
        }else{
          var inventoryHover=appendHoverInventorySection(hoverBody,m,rawDescription);
          if(inventoryHover)pinTooltip.classList.add('hcm-pin-tooltip--inventory');
          if(!inventoryHover){
            var itemGrid=tooltipItemGrid(rawDescription,false,false,m);
            if(itemGrid){hoverBody.appendChild(itemGrid);}
            else{
              var descText=rawDescription;
              if(isCharacter(m)){descText=String(m.popup&&(m.popup.shortDescription||m.popup.summary)||rawDescription).replace(/\{\{(?:quest|задание)[^}]*\}\}/gi,'');}
              var parsedDescription=parseDescription(descText,isStash(m),itemCatalog);if(isCharacter(m))formatCharacterQuestHeadings(parsedDescription);hoverBody.appendChild(parsedDescription);
            }
          }
        }
        pinTooltip.appendChild(hoverBody);
        var campFactionId=String(m.popup&&m.popup.controllingFaction||'').trim().toLowerCase();
        if((String(m.categoryId)==='camp_1'||String(m.categoryId)==='camp_2')&&campFactionId){
          var campFactionNames={free_stalkers:'Вольные сталкеры',stalker:'Вольные сталкеры',loner:'Вольные сталкеры',bandit:'Бандиты',dolg:'Долг',freedom:'Свобода',mercenary:'Наёмники',monolith:'Монолит',ecologist:'Учёные',scientist:'Учёные',clear_sky:'Чистое небо',military:'Военные'};
          var campFactionName=campFactionNames[campFactionId]||'';
          var campFactionLogoFile=XRMPE_FACTION_ICON_FILES[campFactionId]||'';
          if(campFactionName){
            var campFactionRow=el('div','hcm-camp-faction-hover');
            var campFactionLogo=el('img','hcm-camp-faction-hover-logo');campFactionLogo.alt='';campFactionLogo.setAttribute('aria-hidden','true');
            if(campFactionLogoFile)setFile(campFactionLogo,campFactionLogoFile);
            campFactionRow.appendChild(campFactionLogo);
            var campFactionCopy=el('div','hcm-camp-faction-hover-copy');
            campFactionCopy.appendChild(el('small','hcm-camp-faction-hover-label','КОНТРОЛИРУЮЩАЯ ГРУППИРОВКА'));
            campFactionCopy.appendChild(el('strong','',campFactionName));
            campFactionRow.appendChild(campFactionCopy);
            hoverBody.appendChild(campFactionRow);
          }
        }
        freezeTooltipImages(pinTooltip);
        if(window.MutationObserver){
          var tooltipImageObserver=new MutationObserver(function(){freezeTooltipImages(pinTooltip);});
          tooltipImageObserver.observe(pinTooltip,{childList:true,subtree:true});
          pinTooltip.__hcmImageObserver=tooltipImageObserver;
        }
      };
      /* Explicit state avoids depending on legacy :hover display rules after pin rebuilds. */
      pin.__hcmPointerLeave=function(){pin.classList.remove('is-hover-active');if(isTeleportMarker(m))clearTeleportRoutes();};
      var markerPointerEnter=pin.__hcmPointerEnter;
      pin.__hcmPointerEnter=function(){pin.classList.add('is-hover-active');if(markerHasInventory(m)||isStash(m))loadCanonicalItemCatalog();if(isTeleportMarker(m))drawTeleportRoutes(m);markerPointerEnter();};
      var categoryIconSize=c&&Number(c.iconSize);if(!isFinite(categoryIconSize)||categoryIconSize<20||categoryIconSize>80)categoryIconSize=35;categoryIconSize=Math.round(categoryIconSize);pin.style.setProperty('--hcm-pin-size',categoryIconSize+'px');pin.style.setProperty('width',categoryIconSize+'px','important');pin.style.setProperty('height',categoryIconSize+'px','important');
      var markerMapX=Number(m.position[0]),markerMapY=Number(m.position[1]);
      pin.dataset.mapX=String(markerMapX);pin.dataset.mapY=String(markerMapY);
      /* Cache normalized map coordinates once. The animation-frame path can
         then avoid repeated dataset parsing and bounds division for every pin. */
      pin.__hcmMapPositionValid=isFinite(markerMapX)&&isFinite(markerMapY);
      pin.__hcmMapXRatio=pin.__hcmMapPositionValid?markerMapX/mapBoundsWidth:0;
      pin.__hcmMapYRatio=pin.__hcmMapPositionValid?markerMapY/mapBoundsHeight:0;
      pin.dataset.hcmVisibilityRank=String(visibility.rank);pin.dataset.hcmVisibilityTotal=String(visibility.total);
      pin.__hcmVisibilityRank=Math.max(0,Number(visibility.rank)||0);
      if(c&&c.icon){var im=el('img','');im.alt='';im.style.setProperty('width',Math.max(1,categoryIconSize-4)+'px','important');im.style.setProperty('height',Math.max(1,categoryIconSize-4)+'px','important');im.style.setProperty('max-width','none','important');im.style.setProperty('max-height','none','important');im.style.setProperty('object-fit','contain','important');setFile(im,c.icon,function(){pin.classList.add('hcm-pin-fallback');pin.textContent=(c.name||'?').slice(0,1);});pin.appendChild(im);}else{pin.classList.add('hcm-pin-fallback');pin.textContent='?';}
      pin.__hcmRenderSignature=signature;
      pin.style.left='0';pin.style.top='0';pinFragment.appendChild(pin);pinNodes.push(pin);
      }
    });

    Object.keys(oldPins).forEach(function(id){
      var stalePin=oldPins[id];
      if(stalePin){disconnectXrmpeTransientObservers(stalePin);stalePin.remove();}
    });
    pinLayer.appendChild(pinFragment);
    updateMarkerScale();updateMarkerPositions();
  }
  /* Marker interactions are delegated to the stable layer, so rebuilt pins do not
     create fresh DOM event listeners on every render. */
  pinLayer.addEventListener('pointerover',function(e){
    if(e.pointerType==='touch')return;
    var pin=e.target&&e.target.closest?e.target.closest('.hcm-pin'):null;
    if(!pin||!pinLayer.contains(pin)||pin.contains(e.relatedTarget))return;
    if(typeof pin.__hcmPointerEnter==='function')pin.__hcmPointerEnter();
  });
  pinLayer.addEventListener('pointerout',function(e){
    if(e.pointerType==='touch')return;
    var pin=e.target&&e.target.closest?e.target.closest('.hcm-pin'):null;
    if(!pin||!pinLayer.contains(pin)||pin.contains(e.relatedTarget))return;
    if(typeof pin.__hcmPointerLeave==='function')pin.__hcmPointerLeave();
  });
  pinLayer.addEventListener('click',function(e){
    var pin=e.target&&e.target.closest?e.target.closest('.hcm-pin'):null;
    if(!pin||!pinLayer.contains(pin))return;
    var marker=pin.__hcmMarker;
    if(!marker)return;
    e.stopPropagation();
    if(root.__hcmEditor&&root.__hcmEditor.enabled){xrmpePlaySound('click');root.__hcmEditor.openMarkerEditor(marker);return;}
    activateMarker(marker);
  });
  function center(m){
    if(!m||!Array.isArray(m.position)||!viewport||!world)return;
    cancelZoomAnimation();
    var boundsW=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
    var boundsH=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
    var mapX=Number(m.position[0]),mapY=Number(m.position[1]);
    if(!isFinite(mapX)||!isFinite(mapY))return;
    var targetScale=Math.max(scale,1.6);
    var worldW=Number(image.naturalWidth)||boundsW;
    var worldH=Number(image.naturalHeight)||boundsH;
    var px=(mapX/boundsW-.5)*worldW;
    var py=(.5-mapY/boundsH)*worldH;
    scale=targetScale;
    tx=-px*scale;
    ty=-py*scale;
    applyTransform();
  }
  function renderFavorites(){
    var items=markers.filter(function(m){
      var c=category(m);
      var haystack=title(m)+' '+((m.popup&&m.popup.description)||'')+' '+(c&&c.name||'')+' '+(c&&c.id||'');
      return !!favorites[m.id]&&(!query||haystack.toLowerCase().indexOf(query)>=0);
    });
    var favoritesRenderKey;
    try{favoritesRenderKey=JSON.stringify([String(query||''),items.map(function(m){var c=category(m);return [String(m.id),title(m),c&&c.name||'',c&&c.icon||''];})]);}catch(favoritesKeyError){favoritesRenderKey=null;}
    if(favoritesRenderKey!==null&&favoritesRenderKey===lastFavoritesRenderKey)return;
    lastFavoritesRenderKey=favoritesRenderKey;
    favoritesList.innerHTML='';
    favoritesCount.textContent=String(items.length);
    if(!items.length){
      var empty=el('div','hcm-favorite-empty');
      empty.appendChild(el('span','hcm-favorite-empty-mark','☆'));
      var emptyCopy=el('span','hcm-favorite-empty-copy');
      emptyCopy.appendChild(el('strong','','Избранное пока пусто'));
      emptyCopy.appendChild(el('small','','Добавляй важные объекты, чтобы быстро находить их на карте.'));
      empty.appendChild(emptyCopy);
      favoritesList.appendChild(empty);
      return;
    }
    items.forEach(function(m){
      var c=category(m);
      var b=el('button','hcm-check-item hcm-favorite-item');
      b.type='button';
      var mark=el('span','hcm-favorite-item-mark');
      if(c&&c.icon){
        var categoryIcon=el('img','hcm-favorite-category-icon');
        categoryIcon.setAttribute('width','22');categoryIcon.setAttribute('height','22');
          categoryIcon.alt='';
        categoryIcon.setAttribute('aria-hidden','true');
        normalizeCategoryIcon(categoryIcon);
        setFile(categoryIcon,c.icon,function(){mark.textContent='⌖';});
        mark.appendChild(categoryIcon);
      }else{
        mark.textContent='⌖';
      }
      b.appendChild(mark);
      var info=el('span','hcm-check-info');
      info.appendChild(el('strong','',title(m)));
      info.appendChild(el('small','',c?c.name:''));
      b.appendChild(info);
      b.addEventListener('click',function(){focusedMarker=null;activateMarker(m);center(m);});
      favoritesList.appendChild(b);
    });
  }
  function render(){data.markers=markers;renderPins();renderFavorites();updateProgress();}
  showAll.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    cats.forEach(function(c){active[String(c.id)]=true;});
    saveFilters();renderCategories();render();
  });
  hideAll.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    cats.forEach(function(c){active[String(c.id)]=false;});
    saveFilters();renderCategories();render();
  });
  function setSidebarCollapsed(collapsed){
    app.classList.toggle('hcm-sidebar-collapsed',!!collapsed);
    sidebarToggle.textContent=collapsed?'›':'‹';
    sidebarToggle.title=collapsed?'Показать левую панель':'Скрыть левую панель';
    sidebarToggle.setAttribute('aria-label',sidebarToggle.title);
    sidebarToggle.setAttribute('aria-expanded',collapsed?'false':'true');
    toggleList.title=collapsed?'Показать навигацию':'Скрыть навигацию';
    try{savedPanels.leftCollapsed=!!collapsed;localStorage.setItem(panelKey,JSON.stringify(savedPanels));}catch(e){}
    window.setTimeout(fit,180);
  }
  function toggleSidebar(){setSidebarCollapsed(!app.classList.contains('hcm-sidebar-collapsed'));}
  function expandMap(){if(isExpanded)return;isExpanded=true;document.body.appendChild(root);root.classList.remove('hcm-map-inline');root.classList.add('hcm-map-root-portal');mapExpand.textContent='Свернуть карту';window.setTimeout(function(){fit();},120);}
  function collapseMap(){if(!isExpanded)return;isExpanded=false;closePopup();root.classList.remove('hcm-map-root-portal');root.classList.add('hcm-map-inline');if(placeholder.parentNode)placeholder.parentNode.insertBefore(root,placeholder.nextSibling);else if(originalParent)originalParent.insertBefore(root,originalNext);mapExpand.textContent='Развернуть карту';window.setTimeout(function(){fit();},180);}
  function toggleMap(){if(isExpanded)collapseMap();else expandMap();}
  mapExpand.addEventListener('click',toggleMap);
  sidebarToggle.addEventListener('click',toggleSidebar);
  close.addEventListener('click',toggleSidebar);
  toggleList.addEventListener('click',toggleSidebar);
  listenLifecycle(document,'keydown',function(e){
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
    var target=e.target;
    if(target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))return;
    if(e.key==='Escape'){
      if(!popup.hidden){e.preventDefault();closePopup();return;}
      if(isExpanded){e.preventDefault();collapseMap();return;}
    }
    if((e.key==='e'||e.key==='E')&&!popup.hidden&&popupContent.classList.contains('hcm-popup-content--note-simple')){e.preventDefault();closePopup();return;}
    if(e.key==='f'||e.key==='F'){e.preventDefault();toggleMap();}
    if(e.key==='l'||e.key==='L'){e.preventDefault();toggleSidebar();}
  });
  /* A valid ?marker=ID link centers and highlights the marker without opening its popup. */
  image.addEventListener('load',fit);image.addEventListener('error',function(){viewport.classList.add('hcm-image-error');fit();});
  function scheduleFit(){if(fitFrame)return;fitFrame=window.requestAnimationFrame(function(){fitFrame=0;fit();if(selected&&!popup.hidden){if(popupContent.classList.contains('xrmpe-trader2'))positionTraderPopup();else positionMarkerPopup(selected);}});}
  listenLifecycle(window,'resize',scheduleFit);if(window.ResizeObserver){mapResizeObserver=new ResizeObserver(scheduleFit);mapResizeObserver.observe(viewport);}fit();
  sidebarToggle.textContent='‹';sidebarToggle.setAttribute('aria-expanded','true');
  if(savedPanels.leftCollapsed)setSidebarCollapsed(true);
  renderCategories();render();applyTransform();
  /* Direct links navigate to a marker without isolating it or opening its popup.
     Set the visual selection after the first pin render, then center the map. */
  if(linkedMarker){
    var applyLinkedMarkerFocus=function(){
      linkedFocusFrame=0;
      if(lifecycleDisposed)return;
      if(!root.isConnected||!viewport.clientWidth||!viewport.clientHeight){linkedFocusFrame=window.requestAnimationFrame(applyLinkedMarkerFocus);return;}
      selected=linkedMarker;
      renderPins();
      center(linkedMarker);
      applyTransform();
    };
    linkedFocusFrame=window.requestAnimationFrame(applyLinkedMarkerFocus);
  }
  /* Keep the startup screen until the map image and initial UI images have settled. */
  waitForStartupImages(app,function(){hideStartupLoader();try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive)xrmpePlaySound('ready');}catch(readySoundError){}});
}
/* Stage 10.7: the editor is requested only after the user presses its launcher. */
function loadEditorModuleIfRequested(root,viewport,trackCleanup){
  if(!root||!viewport)return;
  if(root.__hcmEditorLauncherReady)return;
  root.__hcmEditorLauncherReady=true;
  var launcher=document.createElement('button');
  launcher.type='button';launcher.className='hcm-control hcm-editor-launcher';
  launcher.textContent='✎';launcher.title='Открыть редактор карты';
  launcher.setAttribute('aria-label','Открыть редактор карты');
  launcher.style.position='absolute';launcher.style.zIndex='999000';
  viewport.appendChild(launcher);

  /* Place the launcher beside the map controls from the first paint.
     The field journal overlays the right side of the viewport, so the launcher
     must follow the controls' responsive offset instead of the viewport edge. */
  var controls=viewport.querySelector('.hcm-map-controls');
  function positionLauncher(){
    if(!launcher.isConnected||!viewport.isConnected)return;
    var vr=viewport.getBoundingClientRect();
    if(controls&&controls.isConnected){
      var cr=controls.getBoundingClientRect();
      launcher.style.left='auto';
      launcher.style.right=Math.max(8,vr.right-cr.right)+'px';
      launcher.style.top=Math.max(8,cr.bottom-vr.top+8)+'px';
    }else{
      launcher.style.left='auto';
      launcher.style.right='12px';
      launcher.style.top='12px';
    }
  }
  positionLauncher();
  var launcherPositionObserver=null;
  if(window.ResizeObserver){
    launcherPositionObserver=new ResizeObserver(positionLauncher);
    launcherPositionObserver.observe(viewport);
    if(controls)launcherPositionObserver.observe(controls);
    if(typeof trackCleanup==='function')trackCleanup(function(){
      if(launcherPositionObserver){launcherPositionObserver.disconnect();launcherPositionObserver=null;}
    });
  }
  var lazyEditorClickHandler=function(e){
    e.preventDefault();e.stopPropagation();
    if(window.XRMPEHCMEditorModuleLoaded){if(!root.__hcmEditorAttached)window.dispatchEvent(new CustomEvent('xrmpe:hcm-editor-context-ready',{detail:{root:root}}));launcher.removeEventListener('click',lazyEditorClickHandler);if(root.__hcmEditorAttached)launcher.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));return;}
    if(root.__hcmEditorLoadPromise)return;
    launcher.disabled=true;launcher.setAttribute('aria-busy','true');
    window.XRMPEHCMEditorModuleRequested=true;
    function rawUrl(title,type){
      if(window.mw&&mw.util&&typeof mw.util.getUrl==='function')return mw.util.getUrl(title,{action:'raw',ctype:type,xrmpe:'1.2.23'});
      return '/ru/index.php?title='+encodeURIComponent(title)+'&action=raw&ctype='+encodeURIComponent(type);
    }
    function ensureCss(){
      var id='xrmpe-map-editor-css';if(document.getElementById(id))return Promise.resolve();
      return new Promise(function(resolve,reject){var link=document.createElement('link');link.id=id;link.rel='stylesheet';link.href=rawUrl('MediaWiki:MapEditor.css','text/css');link.onload=resolve;link.onerror=function(){link.remove();reject(new Error('Не удалось загрузить MapEditor.css'));};document.head.appendChild(link);});
    }
    function ensureScript(){
      return new Promise(function(resolve,reject){var script=document.createElement('script');script.async=true;script.src=rawUrl('MediaWiki:MapEditor.js','text/javascript');script.onload=resolve;script.onerror=function(){script.remove();reject(new Error('Не удалось загрузить MapEditor.js'));};document.head.appendChild(script);});
    }
    root.__hcmEditorLoadPromise=ensureCss().then(ensureScript).then(function(){
      if(!window.XRMPEHCMEditorModuleLoaded)throw new Error('Модуль редактора не инициализировался');
      /* Lazy loading disables the launcher while scripts are fetched. Re-enable it
         before handing control to MapEditor; otherwise the native button remains
         disabled after the first successful activation and cannot be clicked again. */
      launcher.disabled=false;launcher.removeAttribute('aria-busy');
      launcher.removeEventListener('click',lazyEditorClickHandler);
      if(!root.__hcmEditorAttached)window.dispatchEvent(new CustomEvent('xrmpe:hcm-editor-context-ready',{detail:{root:root}}));
      if(root.__hcmEditorAttached)launcher.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
      return true;
    }).catch(function(error){
      root.__hcmEditorLoadPromise=null;window.XRMPEHCMEditorModuleRequested=false;launcher.disabled=false;launcher.removeAttribute('aria-busy');
      if(window.console&&console.error)console.error('[XRMPE] Не удалось открыть редактор карты:',error);
      return false;
    });
  };
  launcher.addEventListener('click',lazyEditorClickHandler);
}
function ensureSharedPhotoFrameStyles(){ /* static CSS moved to MediaWiki:InterMap.css */ }

function installXRMPEv120Styles(){ /* static CSS moved to MediaWiki:InterMap.css */ }

function boot(){
  installHybridStyles();
  installGraphiteHoverStyles();
  ensureSharedPhotoFrameStyles();
  document.querySelectorAll(ROOT).forEach(function(root){try{init(root);}catch(err){if(typeof root.__hcmDispose==='function')root.__hcmDispose();if(window.console)console.error('XRMPE HYBRID COMMAND MAP:',err);root.innerHTML='<div class="hcm-load-error">Не удалось запустить интерактивную карту.<br><small>'+String(err&&err.message||err)+'</small></div>';}});
  installXRMPEv120Styles();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
if(window.mw&&mw.hook)mw.hook('wikipage.content').add(boot);
})();