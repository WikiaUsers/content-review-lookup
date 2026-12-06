/*
 * XRMPE — HYBRID COMMAND MAP EDITOR MODULE
 * Version: 1.2.7 — Notes embedded in map JSON
 * Current update:
 * - Edit note sender, recipient, portrait, date, time, location, attachment and text in the marker inspector.
 * - Save note records to JSON карты together with the map through the existing Wiki save action.
 */
(function(){
'use strict';
if(window.XRMPEHCMEditorModuleLoaded)return;
window.XRMPEHCMEditorModuleLoaded=true;
/* Load the renamed sound module directly as well, so editor sounds work even
   when MapEditor.js initializes before Map.js. Both modules share one loader guard. */
(function loadXrmpeEditorSoundEngine(){
  if(window.XRMPE_SoundEngine||window.__xrmpeSoundEngineLoading)return;
  var source='';
  try{
    if(window.mw&&mw.util&&typeof mw.util.getUrl==='function'){
      source=mw.util.getUrl('MediaWiki:SoundEngine.js',{action:'raw',ctype:'text/javascript'});
    }else{
      var wikiPath=window.location.pathname||'/wiki/';
      var wikiIndex=wikiPath.indexOf('/wiki/');
      var prefix=wikiIndex>=0?wikiPath.slice(0,wikiIndex+6):'/wiki/';
      source=window.location.origin+prefix+encodeURIComponent('MediaWiki:SoundEngine.js')+'?action=raw&ctype=text/javascript';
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
function xrmpeEditorSound(name){var engine=window.XRMPE_SoundEngine;if(engine&&typeof engine.play==='function')engine.play(name);}

var EDITOR_ROOT='.xrmpe-winter-map-v2';
var STYLE_ID='xrmpe-hcm-editor-module-styles';
function addStyles(){
  var style=document.getElementById(STYLE_ID);
  var isNewStyle=!style;
  if(!style){style=document.createElement('style');style.id=STYLE_ID;}
  var cssText=`

/* HCM EDITOR TOOLBAR PORTAL — opaque, stable layer above map/search */
body > .hcm-editor-panel{position:fixed!important;z-index:2147483646!important;display:flex!important;flex-wrap:wrap;align-items:center;gap:7px;width:max-content;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);padding:7px 8px;border:1px solid rgba(189,150,108,.62);border-radius:10px;background:linear-gradient(135deg,#242526 0%,#171819 100%)!important;box-shadow:0 14px 38px rgba(0,0,0,.82),inset 0 1px rgba(255,255,255,.08);color:#eee;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);opacity:1!important;isolation:isolate}
body > .hcm-editor-panel[hidden]{display:none!important}
body > .hcm-editor-panel .hcm-editor-head{display:none}
body > .hcm-editor-panel .hcm-editor-actions{display:contents}
body > .hcm-editor-panel .hcm-edit-btn{height:36px;min-height:36px;padding:0 13px;border:1px solid rgba(255,255,255,.14);border-radius:7px;background:#292a2b!important;color:#e8e5df!important;font-size:10px;font-weight:750;letter-spacing:.2px;opacity:1!important}
body > .hcm-editor-panel #hcm-editor-toggle{background:#bd966c!important;border-color:#d6a584;color:#171717!important;min-width:126px}
body > .hcm-editor-panel #hcm-editor-add{min-width:74px}
body > .hcm-editor-panel #hcm-editor-undo,body > .hcm-editor-panel #hcm-editor-redo{min-width:38px;width:38px;padding:0;font-size:17px}
body > .hcm-editor-panel #hcm-editor-save{min-width:138px}
body > .hcm-editor-panel #hcm-editor-categories,body > .hcm-editor-panel #hcm-editor-multiselect{min-width:92px}
body > .hcm-editor-panel .hcm-edit-status{color:#ddd!important}
body > .hcm-bulk-tools{position:fixed!important;z-index:2147483644!important;display:none;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;max-width:calc(100vw - 24px);padding:8px 10px;border:1px solid rgba(189,150,108,.62);border-radius:9px;background:linear-gradient(135deg,#242526 0%,#171819 100%)!important;box-shadow:0 12px 32px rgba(0,0,0,.82),inset 0 1px rgba(255,255,255,.07);color:#eee;opacity:1!important;isolation:isolate;backdrop-filter:none!important}
body > .hcm-bulk-tools.is-visible{display:flex!important}
body > .hcm-bulk-tools .hcm-edit-btn{height:34px;min-height:34px;padding:0 12px;border:1px solid rgba(255,255,255,.15);border-radius:7px;background:#292a2b!important;color:#e8e5df!important;font-size:10px;font-weight:750;opacity:1!important}
body > .hcm-bulk-tools select{background:#101112!important;color:#eee!important}
body > .hcm-marker-inspector{z-index:2147483645!important}
body > .hcm-category-manager,body > .hcm-icon-picker,body > .hcm-area-inspector{z-index:2147483645!important}
.xrmpe-winter-map-v2 .hcm-search-wrap{z-index:1000!important;background:linear-gradient(135deg,#222425,#171819)!important;opacity:1!important;isolation:isolate!important;backdrop-filter:none!important}
.xrmpe-winter-map-v2 .hcm-search-wrap:before,.xrmpe-winter-map-v2 .hcm-search-wrap:after{z-index:2}
.xrmpe-winter-map-v2 .hcm-search-wrap>*{position:relative;z-index:3}
.xrmpe-winter-map-v2 .hcm-marker-inspector{z-index:2147483645!important}
@media(max-width:760px){body > .hcm-editor-panel{left:8px!important;right:8px!important;width:auto!important;max-width:none!important;justify-content:center;gap:5px;padding:7px;max-height:42dvh;overflow-y:auto}body > .hcm-editor-panel .hcm-edit-btn{flex:1 1 auto;min-width:0!important;padding:0 8px}}


.xrmpe-winter-map-v2 .hcm-area-inspector{position:absolute;z-index:2147483002;right:14px;bottom:14px;width:min(310px,calc(100% - 28px));padding:13px;border:1px solid rgba(189,150,108,.5);border-radius:11px;background:linear-gradient(145deg,rgba(32,33,34,.98),rgba(17,18,19,.98));box-shadow:0 14px 40px #000c;color:#eee}
.xrmpe-winter-map-v2 .hcm-area-inspector[hidden]{display:none!important}
.xrmpe-winter-map-v2 .hcm-area-inspector-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;color:#d6a584;font-size:11px;font-weight:750;letter-spacing:.6px}
.xrmpe-winter-map-v2 .hcm-area-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:55vh;overflow:auto;padding-right:3px}
.xrmpe-winter-map-v2 .hcm-area-fields label{display:grid;gap:4px;color:#aaa;font-size:9px}
.xrmpe-winter-map-v2 .hcm-area-fields input,.xrmpe-winter-map-v2 .hcm-area-fields select{width:100%;min-width:0;height:32px;box-sizing:border-box;border:1px solid #ffffff22;border-radius:6px;background:#101112;color:#eee;padding:5px 7px}.xrmpe-winter-map-v2 .hcm-area-fields input[type=color]{padding:3px}
.xrmpe-winter-map-v2 .hcm-area-actions{display:flex;gap:7px;margin-top:10px}
.xrmpe-winter-map-v2 .hcm-area-actions button{flex:1}
.xrmpe-winter-map-v2 .hcm-editor-panel #hcm-editor-area{min-width:92px}.xrmpe-winter-map-v2 .hcm-editor-panel #hcm-editor-circle,.xrmpe-winter-map-v2 .hcm-editor-panel #hcm-editor-camp-bg{min-width:92px}
.xrmpe-winter-map-v2 .hcm-editor-panel #hcm-editor-area-finish,.xrmpe-winter-map-v2 .hcm-editor-panel #hcm-editor-area-cancel{min-width:110px}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-area-inspector{right:8px;bottom:8px;width:calc(100% - 16px)}}
.xrmpe-winter-map-v2 .hcm-edit-btn{min-height:32px;padding:0 11px;border:1px solid rgba(255,255,255,.12);border-radius:7px;background:rgba(255,255,255,.045);color:#ddd;font-size:10px;font-weight:650;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-edit-btn:hover{border-color:#bd966c;color:#e4bd98}
.xrmpe-winter-map-v2 .hcm-edit-btn.is-active{background:#bd966c;color:#171717;border-color:#d6a584}
.xrmpe-winter-map-v2 .hcm-edit-btn:disabled{opacity:.35;cursor:not-allowed}
.xrmpe-winter-map-v2 .hcm-edit-status{max-width:220px;padding:0 5px;color:#c7c4ba;font-size:10px}
.xrmpe-winter-map-v2 .hcm-editor-launcher{display:grid!important;place-items:center!important;width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;padding:0!important;font-size:19px!important;font-weight:700!important;color:#d6a584!important;border:1px solid rgba(189,150,108,.62)!important;border-radius:9px!important;background:rgba(24,25,27,.94)!important;box-shadow:0 5px 18px rgba(0,0,0,.38)!important;z-index:999000!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;cursor:pointer!important}
.xrmpe-winter-map-v2 .hcm-editor-launcher:hover{background:rgba(189,150,108,.18)!important;color:#f0c39d!important}
.xrmpe-winter-map-v2 .hcm-editor-head-tools{display:flex;align-items:center;gap:8px;min-width:0}
.xrmpe-winter-map-v2 .hcm-editor-status{max-width:190px;overflow:hidden;color:#9fa09c;font-size:9px;text-overflow:ellipsis;white-space:nowrap}
.xrmpe-winter-map-v2.hcm-edit-mode .hcm-viewport{cursor:crosshair!important}
.xrmpe-winter-map-v2.hcm-edit-mode .hcm-pin{cursor:move!important;outline:1px dashed rgba(214,165,132,0)}
.xrmpe-winter-map-v2.hcm-edit-mode .hcm-pin:hover{outline-color:rgba(214,165,132,.8)}
.xrmpe-winter-map-v2.hcm-edit-mode .hcm-pin{transition:transform .075s linear,left .075s linear,top .075s linear;will-change:transform}

/* Toolbar layout is owned exclusively by the body-level portal rules above. */
.xrmpe-winter-map-v2 .hcm-category-manager{position:absolute;z-index:2147482999;inset:12% 8%;max-height:76%;overflow:auto;pointer-events:auto!important;padding:18px;border:1px solid rgba(189,150,108,.55);border-radius:13px;background:linear-gradient(145deg,rgba(32,33,34,.99),rgba(17,18,19,.99));box-shadow:0 18px 55px #000d;color:#eee;backdrop-filter:blur(18px)}
.xrmpe-winter-map-v2 .hcm-category-manager[hidden]{display:none!important}
.xrmpe-winter-map-v2 .hcm-category-manager-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid #ffffff20}
.xrmpe-winter-map-v2 .hcm-category-manager-head strong{color:#d6a584;letter-spacing:.7px}
.xrmpe-winter-map-v2 .hcm-category-row{display:grid;grid-template-columns:34px minmax(76px,.75fr) minmax(110px,1fr) minmax(140px,1.35fr) 76px auto auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #ffffff12}
.xrmpe-winter-map-v2 .hcm-category-row input{position:relative;z-index:2;pointer-events:auto!important;min-width:0;width:100%;height:33px;padding:6px 8px;border:1px solid #ffffff20;border-radius:6px;background:#101112;color:#eee;box-sizing:border-box}.xrmpe-winter-map-v2 .hcm-category-row .hcm-category-size{font-variant-numeric:tabular-nums;text-align:center}
.xrmpe-winter-map-v2 .hcm-category-icon-preview{display:block;width:30px;height:30px;object-fit:contain;padding:2px;border:1px solid #ffffff1c;border-radius:6px;background:#101112;pointer-events:none}.xrmpe-winter-map-v2 .hcm-category-icon-preview.is-empty{opacity:.22}.xrmpe-winter-map-v2 .hcm-category-manager input,.xrmpe-winter-map-v2 .hcm-category-manager button{pointer-events:auto!important;cursor:text}.xrmpe-winter-map-v2 .hcm-category-manager input:focus{outline:1px solid #bd966c!important;border-color:#bd966c!important;box-shadow:0 0 0 2px rgba(189,150,108,.14)!important}.xrmpe-winter-map-v2 .hcm-category-manager{touch-action:pan-y}.xrmpe-winter-map-v2 .hcm-category-manager input,.xrmpe-winter-map-v2 .hcm-category-manager button{touch-action:manipulation}.xrmpe-winter-map-v2 .hcm-category-manager button{cursor:pointer}.xrmpe-winter-map-v2 .hcm-category-manager-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.xrmpe-winter-map-v2 .hcm-bulk-tools{display:none;align-items:center;gap:7px;flex-wrap:wrap;margin-top:8px;padding:8px;border:1px solid rgba(189,150,108,.35);border-radius:8px;background:#171819}
.xrmpe-winter-map-v2 .hcm-bulk-tools.is-visible{display:flex}
.xrmpe-winter-map-v2 .hcm-pin.is-editor-selected{outline:2px solid #e5b17e!important;outline-offset:3px;filter:drop-shadow(0 0 5px #d49a72)!important}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-category-manager{inset:5% 4%;max-height:88%}.xrmpe-winter-map-v2 .hcm-category-row{grid-template-columns:30px 1fr 1fr}.xrmpe-winter-map-v2 .hcm-category-row .hcm-category-icon-tools{grid-column:2/-1}.xrmpe-winter-map-v2 .hcm-category-row input{grid-column:auto}}
.xrmpe-winter-map-v2 .hcm-editor-status{max-width:180px;padding:0 7px;color:#c8c4bb;font-size:10px;white-space:nowrap}
.xrmpe-winter-map-v2 .hcm-marker-inspector{position:absolute;z-index:125;width:min(680px,calc(100% - 24px));max-height:min(88%,820px);overflow:auto;padding:14px;border:1px solid rgba(189,150,108,.48);border-radius:12px;background:linear-gradient(145deg,rgba(32,33,34,.98),rgba(17,18,19,.98));box-shadow:0 16px 44px #000c,inset 0 1px rgba(255,255,255,.05);color:#eee;backdrop-filter:blur(18px)}
.xrmpe-winter-map-v2 .hcm-marker-inspector[hidden]{display:none!important}
.xrmpe-winter-map-v2 .hcm-inspector-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:-1px -1px 12px;padding:2px 1px 10px;border-bottom:1px solid #ffffff1c;cursor:move;touch-action:none;user-select:none}
.xrmpe-winter-map-v2 .hcm-inspector-head strong{font-size:12px;letter-spacing:.5px;color:#d6a584}
.xrmpe-winter-map-v2 .hcm-inspector-close{width:27px;height:27px;border:1px solid #ffffff25;border-radius:6px;background:#ffffff09;color:#ddd;font-size:17px;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-marker-inspector{z-index:2147483000!important;pointer-events:auto!important;isolation:isolate!important;contain:layout paint;}
.xrmpe-winter-map-v2 .hcm-marker-inspector *{pointer-events:auto!important}
.xrmpe-winter-map-v2 .hcm-marker-inspector input,.xrmpe-winter-map-v2 .hcm-marker-inspector select,.xrmpe-winter-map-v2 .hcm-marker-inspector textarea{pointer-events:auto!important;user-select:text!important;-webkit-user-select:text!important;cursor:text!important;position:relative;z-index:1}
.xrmpe-winter-map-v2 .hcm-marker-inspector button{pointer-events:auto!important;cursor:pointer!important}
.xrmpe-winter-map-v2 .hcm-inspector-close{transition:color .22s ease,border-color .22s ease,background .22s ease,box-shadow .22s ease,transform .22s ease!important}
.xrmpe-winter-map-v2 .hcm-inspector-close:hover{color:#fff!important;border-color:rgba(226,74,74,.9)!important;background:rgba(132,29,29,.88)!important;box-shadow:0 0 0 1px rgba(226,74,74,.22),0 0 13px rgba(220,55,55,.42),inset 0 0 9px rgba(255,70,70,.12)!important;transform:scale(1.07)!important}
.xrmpe-winter-map-v2 .hcm-inspector-close:active{transform:scale(.94)!important}
@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-inspector-close{transition:none!important}}

.xrmpe-winter-map-v2 .hcm-trader-editor{grid-column:1/-1;padding:10px;border:1px solid rgba(189,150,108,.35);border-radius:8px;background:rgba(8,10,11,.55)}
.xrmpe-winter-map-v2 .hcm-trader-editor-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;color:#d6a584;font-size:10px;font-weight:800;letter-spacing:.8px}
.xrmpe-winter-map-v2 .hcm-trader-tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;margin-bottom:8px}
.xrmpe-winter-map-v2 .hcm-trader-tools input,.xrmpe-winter-map-v2 .hcm-trader-tools select{min-width:0;height:34px;padding:6px 8px;border:1px solid #ffffff20;border-radius:6px;background:#101112;color:#eee}
.xrmpe-winter-map-v2 .hcm-trader-catalog{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;max-height:220px;overflow:auto;margin:7px 0;padding:3px}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item{min-width:0;min-height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;border:1px solid #ffffff18;border-radius:6px;background:#ffffff06;color:#ddd;cursor:pointer;text-align:center}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item:hover{border-color:#bd966c;background:#bd966c14}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item img{width:42px;height:42px;object-fit:contain;filter:drop-shadow(0 2px 3px #000)}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item strong{max-width:100%;font-size:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item small{font-size:9px;color:#aeb6b1}
.xrmpe-winter-map-v2 .hcm-trader-list{display:flex;flex-direction:column;gap:5px;max-height:230px;overflow:auto}
.xrmpe-winter-map-v2 .hcm-trader-row{display:grid;grid-template-columns:34px minmax(0,1fr) 66px 66px 66px 28px;gap:6px;align-items:center;padding:5px;border:1px solid #ffffff16;border-radius:6px;background:#ffffff05}
.xrmpe-winter-map-v2 .hcm-trader-row img{width:32px;height:32px;object-fit:contain}
.xrmpe-winter-map-v2 .hcm-trader-row strong{min-width:0;font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.xrmpe-winter-map-v2 .hcm-trader-row input{width:100%;min-width:0;height:30px;padding:4px;border:1px solid #ffffff20;border-radius:5px;background:#101112;color:#eee;font-size:10px}
.xrmpe-winter-map-v2 .hcm-trader-row button{height:28px;border:1px solid #ffffff20;border-radius:5px;background:#251919;color:#e7aaa0;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-trader-hint{margin:7px 0;color:#929b96;font-size:9px;line-height:1.45}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-trader-row{grid-template-columns:28px minmax(0,1fr) 54px 54px 54px 26px;gap:4px}.xrmpe-winter-map-v2 .hcm-trader-row img{width:26px;height:26px}}

.xrmpe-winter-map-v2 .hcm-editor-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.xrmpe-winter-map-v2 .hcm-editor-fields>.hcm-editor-field{min-width:0;margin:0}
.xrmpe-winter-map-v2 .hcm-editor-fields>.hcm-editor-field:nth-child(3),.xrmpe-winter-map-v2 .hcm-editor-fields>.hcm-editor-field:nth-child(4),.xrmpe-winter-map-v2 .hcm-editor-fields>.hcm-editor-field:nth-child(5){grid-column:1/-1}
.xrmpe-winter-map-v2 .hcm-editor-fields textarea{height:90px;min-height:90px;resize:vertical}
.xrmpe-winter-map-v2 .hcm-editor-field{display:grid;gap:5px;margin:0 0 10px}
.xrmpe-winter-map-v2 .hcm-editor-field label{color:#aaa;font-size:9px;font-weight:700;letter-spacing:.7px;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-editor-field input,.xrmpe-winter-map-v2 .hcm-editor-field select,.xrmpe-winter-map-v2 .hcm-editor-field textarea{width:100%;min-height:34px;padding:8px 9px;border:1px solid rgba(255,255,255,.13);border-radius:6px;background:#101112;color:#eee;font:11px/1.45 Arial,sans-serif;box-sizing:border-box}
.xrmpe-winter-map-v2 .hcm-editor-coords{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.xrmpe-winter-map-v2 .hcm-inspector-actions{display:flex;gap:8px;margin-top:12px}
.xrmpe-winter-map-v2 .hcm-inspector-actions .hcm-edit-btn{flex:1}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-marker-inspector{width:calc(100% - 20px)}}
.xrmpe-winter-map-v2 .hcm-inspector-section{margin:0 0 12px;padding:10px;border:1px solid #ffffff13;border-radius:8px;background:#ffffff04}
.xrmpe-winter-map-v2 .hcm-inspector-section-title{margin:0 0 9px;color:#d6a584;font-size:9px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-inspector-meta{display:flex;align-items:center;gap:8px;margin-bottom:10px;color:#9b9b96;font-size:10px}
.xrmpe-winter-map-v2 .hcm-inspector-icon{width:38px;height:38px;object-fit:contain;padding:4px;border:1px solid #ffffff18;border-radius:7px;background:#0e0f10}
.xrmpe-winter-map-v2 .hcm-icon-picker{position:absolute;z-index:2147483001!important;pointer-events:auto!important;isolation:isolate!important;inset:8% 7%;display:flex;flex-direction:column;gap:10px;max-height:84%;padding:16px;border:1px solid rgba(189,150,108,.58);border-radius:13px;background:linear-gradient(145deg,rgba(32,33,34,.99),rgba(15,16,17,.99));box-shadow:0 18px 55px #000d;color:#eee}
.xrmpe-winter-map-v2 .hcm-icon-picker[hidden]{display:none!important}.xrmpe-winter-map-v2 .hcm-icon-picker *{pointer-events:auto!important}.xrmpe-winter-map-v2 .hcm-icon-picker input{position:relative;z-index:2;user-select:text!important;-webkit-user-select:text!important;cursor:text!important}
.xrmpe-winter-map-v2 .hcm-icon-picker-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:9px;border-bottom:1px solid #ffffff1c}
.xrmpe-winter-map-v2 .hcm-icon-picker-head strong{color:#d6a584;font-size:12px;letter-spacing:.7px}
.xrmpe-winter-map-v2 .hcm-icon-picker-search{display:flex;gap:7px}
.xrmpe-winter-map-v2 .hcm-icon-picker-search input{flex:1;min-width:0;height:36px;padding:0 10px;border:1px solid #ffffff20;border-radius:7px;background:#101112;color:#eee}
.xrmpe-winter-map-v2 .hcm-icon-picker-results{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;overflow:auto;min-height:100px;padding:2px}
.xrmpe-winter-map-v2 .hcm-icon-option{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;padding:9px 6px;border:1px solid #ffffff18;border-radius:8px;background:#ffffff05;color:#ccc;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-icon-option:hover{border-color:#bd966c;background:#bd966c12}
.xrmpe-winter-map-v2 .hcm-icon-option img{display:block;width:48px;height:48px;min-width:48px;min-height:48px;object-fit:contain;background:rgba(255,255,255,.04);border-radius:5px}
.xrmpe-winter-map-v2 .hcm-icon-option span{width:100%;overflow:hidden;font-size:9px;text-align:center;text-overflow:ellipsis;white-space:nowrap}
.xrmpe-winter-map-v2 .hcm-category-icon-tools{display:flex;gap:5px;align-items:center}
.xrmpe-winter-map-v2 .hcm-category-icon-tools input{flex:1;min-width:0}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-icon-picker{inset:4% 3%;max-height:92%}}
.xrmpe-winter-map-v2 .hcm-preset-select{width:100%;min-height:36px;padding:7px 9px;border:1px solid rgba(255,255,255,.16);border-radius:7px;background:#101112;color:#eee}
.xrmpe-winter-map-v2 .hcm-faction-picker{grid-column:1/-1;position:relative}
.xrmpe-winter-map-v2 .hcm-faction-trigger{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:7px 11px;border:1px solid rgba(189,150,108,.35);border-radius:8px;background:#111314;color:#eee;text-align:left;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-faction-trigger img{width:34px;height:34px;object-fit:contain}
.xrmpe-winter-map-v2 .hcm-faction-grid{position:absolute;z-index:2147483001;top:calc(100% + 6px);left:0;right:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:10px;border:1px solid rgba(189,150,108,.55);border-radius:10px;background:linear-gradient(145deg,#242627,#111314);box-shadow:0 15px 35px #000d}
.xrmpe-winter-map-v2 .hcm-faction-grid[hidden]{display:none}
.xrmpe-winter-map-v2 .hcm-faction-option{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:82px;padding:8px 5px;border:1px solid #ffffff18;border-radius:7px;background:#ffffff06;color:#ddd;font-size:10px;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-faction-option img{width:42px;height:42px;object-fit:contain}
.xrmpe-winter-map-v2 .hcm-faction-option.is-selected{border-color:#d6a584;background:#bd966c20;color:#f2c6a4}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-faction-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}

.xrmpe-winter-map-v2 .hcm-quest-editor{grid-column:1/-1;padding:12px;border:1px solid rgba(189,150,108,.35);border-radius:9px;background:rgba(8,10,11,.55)}
.xrmpe-winter-map-v2 .hcm-quest-editor-head,.xrmpe-winter-map-v2 .hcm-quest-edit-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.xrmpe-winter-map-v2 .hcm-quest-editor-head strong,.xrmpe-winter-map-v2 .hcm-quest-edit-top strong{color:#d6a584;font-size:10px;letter-spacing:.8px}
.xrmpe-winter-map-v2 .hcm-quest-list{display:grid;gap:9px}
.xrmpe-winter-map-v2 .hcm-quest-edit-card{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;border:1px solid #ffffff18;border-radius:8px;background:#101112}
.xrmpe-winter-map-v2 .hcm-quest-edit-top{grid-column:1/-1;margin:0}
.xrmpe-winter-map-v2 .hcm-quest-edit-field{display:grid;gap:5px;color:#aaa;font-size:9px;font-weight:700;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-quest-edit-field:nth-of-type(2),.xrmpe-winter-map-v2 .hcm-quest-edit-field:nth-of-type(3){grid-column:1/-1}
.xrmpe-winter-map-v2 .hcm-quest-edit-field input,.xrmpe-winter-map-v2 .hcm-quest-edit-field textarea,.xrmpe-winter-map-v2 .hcm-quest-edit-field select{width:100%;box-sizing:border-box;min-height:34px;padding:7px 8px;border:1px solid #ffffff20;border-radius:6px;background:#0b0c0d;color:#eee}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-quest-edit-card{grid-template-columns:1fr}}


/* XRMPE ICON PICKER — body-level modal styles (picker is appended to document.body) */
body > .hcm-icon-picker{position:fixed!important;z-index:2147483647!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(1280px,calc(100vw - 48px))!important;height:min(88vh,940px)!important;max-height:88vh!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;gap:12px!important;padding:18px!important;border:1px solid rgba(189,150,108,.68)!important;border-radius:14px!important;background:linear-gradient(145deg,#202223,#101213)!important;box-shadow:0 28px 90px #000e!important;color:#eee!important;isolation:isolate!important;pointer-events:auto!important}
body > .hcm-icon-picker[hidden]{display:none!important}
body > .hcm-icon-picker *{box-sizing:border-box;pointer-events:auto!important}
body > .hcm-icon-picker .hcm-icon-picker-head{display:flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;padding-bottom:11px!important;border-bottom:1px solid #ffffff20!important}
body > .hcm-icon-picker .hcm-icon-picker-head strong{color:#d6a584!important;font-size:13px!important;letter-spacing:.8px!important}
body > .hcm-icon-picker .hcm-icon-picker-search{display:flex!important;flex:0 0 auto!important;align-items:center!important;gap:8px!important;width:100%!important}
body > .hcm-icon-picker .hcm-icon-picker-search input{display:block!important;flex:1 1 auto!important;width:100%!important;min-width:0!important;height:40px!important;padding:0 12px!important;border:1px solid #ffffff24!important;border-radius:7px!important;background:#101213!important;color:#eee!important;font-size:13px!important}
body > .hcm-icon-picker .hcm-icon-picker-search button{flex:0 0 110px!important;min-width:110px!important;height:40px!important}
body > .hcm-icon-picker .hcm-icon-picker-results{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(112px,1fr))!important;align-content:start!important;align-items:stretch!important;justify-items:stretch!important;gap:9px!important;flex:1 1 auto!important;width:100%!important;min-height:0!important;overflow:auto!important;padding:4px!important}
body > .hcm-icon-picker .hcm-icon-option{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:100%!important;min-width:0!important;min-height:112px!important;padding:10px 7px!important;border:1px solid #ffffff20!important;border-radius:9px!important;background:#ffffff06!important;color:#ddd!important;cursor:pointer!important}
body > .hcm-icon-picker .hcm-icon-option:hover{border-color:#d6a584!important;background:#bd966c18!important}
body > .hcm-icon-picker .hcm-icon-option img{display:block!important;width:64px!important;height:64px!important;min-width:64px!important;min-height:64px!important;object-fit:contain!important;border-radius:6px!important;background:#ffffff08!important}
body > .hcm-icon-picker .hcm-icon-option span{display:block!important;width:100%!important;overflow:hidden!important;font-size:10px!important;text-align:center!important;text-overflow:ellipsis!important;white-space:nowrap!important}
body > .hcm-icon-picker>div:last-child{flex:0 0 auto!important;color:#999!important;font-size:10px!important;line-height:1.4!important}
@media(max-width:650px){body > .hcm-icon-picker{width:calc(100vw - 16px)!important;height:calc(100dvh - 16px)!important;max-height:none!important;padding:10px!important}body > .hcm-icon-picker .hcm-icon-picker-results{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))!important}body > .hcm-icon-picker .hcm-icon-option{min-height:96px!important}body > .hcm-icon-picker .hcm-icon-option img{width:52px!important;height:52px!important;min-width:52px!important;min-height:52px!important}}
/* XRMPE NPC INSPECTOR — ordered two-column identity layout */
.xrmpe-winter-map-v2 .hcm-npc-layout{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px;align-items:start}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field{min-width:0;margin:0;display:grid;gap:6px}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field:nth-child(8){grid-column:1/-1}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field:nth-child(9){grid-column:1/-1}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field textarea{min-height:94px!important;height:94px!important}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-character-manager-open{grid-column:1/-1;width:100%;min-height:46px;margin-top:2px}
.xrmpe-winter-map-v2 .hcm-character-manager-pane{display:none!important}
.xrmpe-winter-map-v2 .hcm-character-manager-pane.is-active{display:block!important}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-npc-layout{grid-template-columns:1fr}.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field:nth-child(8),.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field:nth-child(9),.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-character-manager-open{grid-column:1}}
/* XRMPE NPC INSPECTOR — use full available editor width */
.xrmpe-winter-map-v2 .hcm-marker-inspector{width:min(1240px,calc(100vw - 40px))!important;max-width:calc(100vw - 40px)!important}
.xrmpe-winter-map-v2 .hcm-npc-layout{display:grid!important;width:100%!important;max-width:none!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px 18px!important;box-sizing:border-box!important}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field{width:100%!important;max-width:none!important;min-width:0!important;box-sizing:border-box!important}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field input,.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field select,.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field textarea,.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field button{width:100%!important;max-width:none!important;box-sizing:border-box!important}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field:nth-child(8),.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field:nth-child(9),.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-character-manager-open{grid-column:1/-1!important}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-character-manager-open{display:block!important;min-height:48px!important}
@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-marker-inspector{width:calc(100vw - 16px)!important;max-width:calc(100vw - 16px)!important}.xrmpe-winter-map-v2 .hcm-npc-layout{grid-template-columns:1fr!important}.xrmpe-winter-map-v2 .hcm-npc-layout>*{grid-column:1/-1!important}}
/* XRMPE CHARACTER MANAGER — separate wide workspace */
body > .hcm-character-manager{position:fixed;z-index:2147483647;left:50%;top:50%;transform:translate(-50%,-50%);width:min(1180px,calc(100vw - 40px));height:min(88vh,900px);display:flex;flex-direction:column;box-sizing:border-box;padding:18px;border:1px solid rgba(193,151,111,.68);border-radius:15px;background:linear-gradient(145deg,#202223,#101213);box-shadow:0 30px 100px #000e;color:#eee}
body > .hcm-character-manager[hidden]{display:none!important}
body > .hcm-character-manager:before{content:"";position:fixed;inset:0;z-index:-1;background:rgba(0,0,0,.72);backdrop-filter:blur(5px)}
.hcm-character-manager-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 0 13px;border-bottom:1px solid rgba(214,165,132,.25);color:#d6a584;font-size:13px;letter-spacing:1px}
.hcm-character-manager-content{display:flex;flex:1;min-height:0;flex-direction:column}.hcm-character-manager-tabs{display:flex;gap:8px;padding:12px 0}
.hcm-character-manager-tabs button{min-height:38px;padding:0 16px;border:1px solid #ffffff20;border-radius:7px;background:#ffffff08;color:#bbb;font-size:10px;font-weight:800;letter-spacing:.5px;cursor:pointer}
.hcm-character-manager-tabs button.is-active{border-color:#d6a584;background:rgba(189,150,108,.2);color:#f0c29e}
.hcm-character-manager-pane{display:none;min-height:0;flex:1;overflow:auto;padding:2px 3px 6px}
.hcm-character-manager-pane.is-active{display:block}
.hcm-character-manager-pane>.hcm-trader-editor,.hcm-character-manager-pane>.hcm-quest-editor{display:block!important;width:100%;min-height:100%;box-sizing:border-box;margin:0}.hcm-character-manager-pane>.hcm-trader-editor[hidden],.hcm-character-manager-pane>.hcm-quest-editor[hidden]{display:none!important}
.hcm-character-manager-pane .hcm-trader-catalog{max-height:300px!important}
.hcm-character-manager-pane .hcm-quest-workspace{min-height:420px}
@media(max-width:700px){body > .hcm-character-manager{width:calc(100vw - 16px);height:calc(100dvh - 16px);padding:10px;border-radius:10px}.hcm-character-manager-tabs button{flex:1;padding:0 8px}.hcm-character-manager-pane .hcm-quest-workspace{grid-template-columns:1fr}}
/* XRMPE EDITOR 3.0 — modern tactical studio interface */
.xrmpe-winter-map-v2 .hcm-marker-inspector{
  width:min(860px,calc(100vw - 36px))!important;max-height:min(90vh,900px)!important;
  padding:20px!important;border:1px solid rgba(193,151,111,.62)!important;border-radius:15px!important;
  background:linear-gradient(145deg,rgba(29,31,32,.985),rgba(15,17,18,.99))!important;
  box-shadow:0 28px 90px rgba(0,0,0,.82),inset 0 1px rgba(255,255,255,.055)!important;
  backdrop-filter:blur(24px)!important;-webkit-backdrop-filter:blur(24px)!important;
}
.xrmpe-winter-map-v2 .hcm-inspector-head{margin:-2px -2px 15px!important;padding:2px 2px 13px!important;border-bottom:1px solid rgba(214,165,132,.25)!important}
.xrmpe-winter-map-v2 .hcm-inspector-head strong{font-size:13px!important;letter-spacing:1.1px!important;color:#e0ad86!important}
.xrmpe-winter-map-v2 .hcm-inspector-meta{padding:9px 11px;margin:0 0 15px!important;border:1px solid rgba(255,255,255,.08);border-radius:9px;background:rgba(255,255,255,.025);font-size:10px!important}
.xrmpe-winter-map-v2 .hcm-inspector-icon{width:42px!important;height:42px!important;border-radius:9px!important;background:#0b0d0e!important}
.xrmpe-winter-map-v2 .hcm-editor-fields{gap:14px!important}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-fields>.hcm-editor-field{align-self:start!important;}
.xrmpe-winter-map-v2 .hcm-editor-field{gap:7px!important}
.xrmpe-winter-map-v2 .hcm-editor-field label{color:#aaa9a3!important;font-size:9px!important;letter-spacing:.9px!important}
.xrmpe-winter-map-v2 .hcm-editor-field input,.xrmpe-winter-map-v2 .hcm-editor-field select,.xrmpe-winter-map-v2 .hcm-editor-field textarea{min-height:39px!important;padding:10px 12px!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:8px!important;background:#101213!important;color:#ece9e4!important;font:12px/1.45 Arial,sans-serif!important;transition:border-color .18s,box-shadow .18s,background .18s}
.xrmpe-winter-map-v2 .hcm-editor-field input:focus,.xrmpe-winter-map-v2 .hcm-editor-field select:focus,.xrmpe-winter-map-v2 .hcm-editor-field textarea:focus{outline:none!important;border-color:rgba(205,157,115,.78)!important;box-shadow:0 0 0 3px rgba(189,150,108,.12)!important;background:#141617!important}
.xrmpe-winter-map-v2 .hcm-editor-fields textarea{min-height:112px!important;height:112px!important}
.xrmpe-winter-map-v2 .hcm-trader-editor,.xrmpe-winter-map-v2 .hcm-quest-editor{padding:15px!important;border:1px solid rgba(189,150,108,.32)!important;border-radius:11px!important;background:linear-gradient(145deg,rgba(9,11,12,.82),rgba(20,21,22,.72))!important}
.xrmpe-winter-map-v2 .hcm-trader-editor-head,.xrmpe-winter-map-v2 .hcm-quest-editor-head{font-size:11px!important;letter-spacing:1px!important}
.xrmpe-winter-map-v2 .hcm-trader-catalog{grid-template-columns:repeat(auto-fill,minmax(108px,1fr))!important;gap:8px!important;max-height:260px!important;padding:5px!important}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item{min-height:106px!important;border-radius:9px!important;background:rgba(255,255,255,.035)!important}
.xrmpe-winter-map-v2 .hcm-trader-catalog-item:hover{transform:translateY(-1px);border-color:#c69a73!important;background:rgba(189,150,108,.1)!important}
.xrmpe-winter-map-v2 .hcm-inspector-actions{position:sticky;bottom:-20px;z-index:4;margin:18px -20px -20px!important;padding:13px 20px 17px!important;border-top:1px solid rgba(255,255,255,.09);background:rgba(17,19,20,.97);backdrop-filter:blur(14px)}
.xrmpe-winter-map-v2 .hcm-inspector-actions .hcm-edit-btn{min-height:40px!important;border-radius:8px!important;font-size:10px!important;letter-spacing:.45px!important}
.xrmpe-winter-map-v2 .hcm-inspector-actions .hcm-edit-btn.is-active{background:linear-gradient(135deg,#d0a17a,#b9825b)!important;border-color:#d7aa83!important;color:#171615!important}
.xrmpe-winter-map-v2 .hcm-edit-btn{min-height:36px;border-radius:8px;transition:background .16s,border-color .16s,color .16s,transform .16s}
.xrmpe-winter-map-v2 .hcm-edit-btn:hover{transform:translateY(-1px)}
.xrmpe-winter-map-v2 .hcm-editor-field[hidden],.xrmpe-winter-map-v2 .hcm-trader-editor[hidden],.xrmpe-winter-map-v2 .hcm-quest-editor[hidden]{display:none!important}
@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-marker-inspector{width:calc(100vw - 18px)!important;max-height:94vh!important;padding:14px!important}.xrmpe-winter-map-v2 .hcm-inspector-actions{bottom:-14px;margin:14px -14px -14px!important;padding:10px 14px 12px!important}.xrmpe-winter-map-v2 .hcm-editor-fields{grid-template-columns:1fr!important}.xrmpe-winter-map-v2 .hcm-editor-fields>*{grid-column:1/-1!important}}

/* Studio command bar */
body > .hcm-editor-panel{gap:8px!important;padding:9px 11px!important;border:1px solid rgba(198,154,115,.58)!important;border-radius:12px!important;background:linear-gradient(135deg,rgba(37,39,40,.985),rgba(18,20,21,.99))!important;box-shadow:0 18px 52px rgba(0,0,0,.78),inset 0 1px rgba(255,255,255,.07)!important}
body > .hcm-editor-panel .hcm-edit-btn{height:38px!important;min-height:38px!important;padding:0 14px!important;border-radius:8px!important;background:rgba(255,255,255,.045)!important;border-color:rgba(255,255,255,.12)!important;color:#dedbd5!important;font-size:10px!important;letter-spacing:.45px!important}
body > .hcm-editor-panel #hcm-editor-toggle{background:linear-gradient(135deg,#d0a17a,#b9825b)!important;border-color:#d8aa83!important;color:#191716!important}
body > .hcm-editor-panel #hcm-editor-save{background:rgba(189,150,108,.13)!important;border-color:rgba(189,150,108,.48)!important;color:#e5b994!important}
body > .hcm-editor-panel .hcm-edit-status{max-width:220px!important;color:#a9aaa6!important;font-size:10px!important}
.xrmpe-winter-map-v2 .hcm-inspector-section-title{grid-column:1/-1;margin:5px 0 0;padding:0 0 7px;border-bottom:1px solid rgba(189,150,108,.22);color:#d2a27c;font-size:9px;font-weight:800;letter-spacing:1.15px;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-inspector-section-title[hidden]{display:none!important}

.xrmpe-winter-map-v2 .hcm-quest-editor{padding:16px!important;border:1px solid rgba(198,154,115,.35)!important;border-radius:12px!important;background:linear-gradient(145deg,rgba(10,12,13,.96),rgba(23,25,26,.96))!important}
.xrmpe-winter-map-v2 .hcm-quest-editor-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 13px!important;padding:0 0 11px!important;border-bottom:1px solid rgba(198,154,115,.22)!important}
.xrmpe-winter-map-v2 .hcm-quest-editor-head strong{font-size:11px!important;letter-spacing:1.1px!important;color:#dfad86!important}
.xrmpe-winter-map-v2 .hcm-quest-workspace{display:grid;grid-template-columns:minmax(190px,.72fr) minmax(0,1.65fr);gap:12px;min-height:320px}
.xrmpe-winter-map-v2 .hcm-quest-nav{display:flex;flex-direction:column;gap:7px;max-height:560px;overflow:auto;padding:2px 4px 2px 0}
.xrmpe-winter-map-v2 .hcm-quest-nav-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;align-items:center;padding:10px;border:1px solid rgba(255,255,255,.09);border-radius:9px;background:#ffffff04;color:#e8e5df;text-align:left;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-quest-nav-item.is-active{border-color:rgba(210,162,124,.8);background:rgba(189,150,108,.12);box-shadow:inset 3px 0 #c99770}
.xrmpe-winter-map-v2 .hcm-quest-nav-item strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}
.xrmpe-winter-map-v2 .hcm-quest-nav-item small{display:block;margin-top:4px;color:#929792;font-size:9px}
.xrmpe-winter-map-v2 .hcm-quest-nav-item em{font-style:normal;color:#cba17d;font-size:9px;white-space:nowrap}
.xrmpe-winter-map-v2 .hcm-quest-nav-empty,.xrmpe-winter-map-v2 .hcm-quest-detail-empty{display:grid;place-items:center;min-height:180px;padding:18px;border:1px dashed #ffffff20;border-radius:9px;color:#858984;font-size:11px;text-align:center}
.xrmpe-winter-map-v2 .hcm-quest-detail{min-width:0;padding:13px;border:1px solid rgba(255,255,255,.09);border-radius:10px;background:rgba(255,255,255,.025)}
.xrmpe-winter-map-v2 .hcm-quest-detail-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.xrmpe-winter-map-v2 .hcm-quest-detail-head strong{color:#d8a77f;font-size:10px;letter-spacing:.8px}
.xrmpe-winter-map-v2 .hcm-quest-detail-tools{display:flex;gap:5px;flex-wrap:wrap}
.xrmpe-winter-map-v2 .hcm-quest-detail-tools button{min-height:28px;padding:0 8px;font-size:9px}
.xrmpe-winter-map-v2 .hcm-quest-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.xrmpe-winter-map-v2 .hcm-quest-form .hcm-quest-edit-field{min-width:0;margin:0;text-transform:none;font-size:9px;letter-spacing:.25px}
.xrmpe-winter-map-v2 .hcm-quest-form .hcm-quest-wide{grid-column:1/-1}
.xrmpe-winter-map-v2 .hcm-quest-form input,.xrmpe-winter-map-v2 .hcm-quest-form textarea,.xrmpe-winter-map-v2 .hcm-quest-form select{width:100%;min-width:0;box-sizing:border-box;min-height:36px;padding:8px 9px;border:1px solid rgba(255,255,255,.12);border-radius:7px;background:#0d0f10;color:#eee;font:11px/1.45 Arial,sans-serif}
.xrmpe-winter-map-v2 .hcm-quest-form textarea{min-height:78px;resize:vertical}
.xrmpe-winter-map-v2 .hcm-quest-icon-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}
.xrmpe-winter-map-v2 .hcm-quest-reward-panel{grid-column:1/-1;padding:10px;border:1px solid rgba(189,150,108,.22);border-radius:8px;background:#080a0b66}
.xrmpe-winter-map-v2 .hcm-quest-reward-panel>strong{display:block;margin-bottom:8px;color:#d5a27b;font-size:9px;letter-spacing:.8px}
.xrmpe-winter-map-v2 .hcm-quest-reward-controls{display:grid;grid-template-columns:minmax(0,1fr) 74px auto;gap:6px}
.xrmpe-winter-map-v2 .hcm-quest-reward-list{display:grid;gap:5px;margin-top:8px}
.xrmpe-winter-map-v2 .hcm-quest-reward-row{display:grid;grid-template-columns:34px minmax(0,1fr) 64px 30px;gap:7px;align-items:center;padding:5px;border:1px solid #ffffff12;border-radius:7px;background:#ffffff04;color:#ddd;font-size:10px}
.xrmpe-winter-map-v2 .hcm-quest-reward-row img{width:30px;height:30px;object-fit:contain}
.xrmpe-winter-map-v2 .hcm-quest-reward-row input{min-height:30px!important;padding:4px!important}
.xrmpe-winter-map-v2 .hcm-quest-reward-row button{min-height:28px!important;padding:0!important}
.xrmpe-winter-map-v2 .hcm-quest-money{margin-top:8px}

body > .hcm-icon-picker[hidden]{display:none!important}
body > .hcm-icon-picker .hcm-icon-picker-head{flex:0 0 auto}
body > .hcm-icon-picker .hcm-icon-picker-search{flex:0 0 auto}
body > .hcm-icon-picker .hcm-icon-picker-results{flex:1 1 auto;min-height:0;max-height:none!important;overflow:auto!important;grid-template-columns:repeat(auto-fill,minmax(112px,1fr))!important;align-content:start!important;padding:4px!important}
body > .hcm-icon-picker .hcm-icon-option{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:7px!important;min-width:0!important;min-height:92px!important;padding:9px 6px!important;border:1px solid rgba(255,255,255,.1)!important;background:rgba(255,255,255,.035)!important;border-radius:9px!important;color:#ddd!important;cursor:pointer!important}
body > .hcm-icon-picker .hcm-icon-option img{display:block!important;width:54px!important;height:54px!important;object-fit:contain!important;background:rgba(255,255,255,.04)!important;border-radius:6px!important}
body > .hcm-icon-picker .hcm-icon-option span{display:block!important;width:100%!important;overflow:hidden!important;font-size:10px!important;text-align:center!important;text-overflow:ellipsis!important;white-space:nowrap!important}
body > .hcm-icon-picker .hcm-icon-picker-head strong{font-size:13px!important}
body > .hcm-icon-picker .hcm-icon-picker-search input{min-height:40px!important}
body > .hcm-icon-picker .hcm-icon-picker-search button{min-height:40px!important}
@media(max-width:760px){.xrmpe-winter-map-v2 .hcm-quest-workspace{grid-template-columns:1fr}.xrmpe-winter-map-v2 .hcm-quest-nav{max-height:180px}.xrmpe-winter-map-v2 .hcm-quest-form{grid-template-columns:1fr}.xrmpe-winter-map-v2 .hcm-quest-form .hcm-quest-wide,.xrmpe-winter-map-v2 .hcm-quest-reward-panel{grid-column:1}.xrmpe-winter-map-v2 .hcm-quest-reward-controls{grid-template-columns:minmax(0,1fr) 62px auto}body > .hcm-icon-picker{inset:12px!important;max-height:calc(100dvh - 24px)!important;padding:12px!important}}
/* XRMPE ICON PICKER FIX 1.1.5 — one positioning model; no inset/transform conflict */
html body > .hcm-icon-picker{
  position:fixed!important;z-index:2147483647!important;
  left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;inset:auto!important;
  transform:translate(-50%,-50%)!important;
  display:flex!important;flex-direction:column!important;gap:12px!important;
  width:min(1280px,calc(100vw - 48px))!important;height:min(88vh,940px)!important;
  max-width:calc(100vw - 48px)!important;max-height:88vh!important;margin:0!important;
  box-sizing:border-box!important;overflow:hidden!important;padding:18px!important;
  border:1px solid rgba(189,150,108,.68)!important;border-radius:14px!important;
  background:linear-gradient(145deg,#202223,#101213)!important;
  box-shadow:0 0 0 100vmax rgba(0,0,0,.72),0 28px 90px #000e!important;
  isolation:isolate!important;pointer-events:auto!important;
}
html body > .hcm-icon-picker[hidden]{display:none!important}
@media(max-width:760px){
  html body > .hcm-icon-picker{
    left:8px!important;top:8px!important;right:8px!important;bottom:8px!important;inset:8px!important;
    transform:none!important;width:auto!important;height:auto!important;max-width:none!important;
    max-height:none!important;margin:0!important;padding:12px!important;
  }
}
/* FINAL CASCADE FIX v1.2.3 — authoritative rules after all legacy overrides */
.xrmpe-winter-map-v2 .hcm-marker-inspector{
  width:min(1240px,calc(100vw - 40px))!important;
  max-width:calc(100vw - 40px)!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-fields{
  display:grid!important;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;
  width:100%!important;
  max-width:none!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-fields>.hcm-npc-layout{
  grid-column:1/-1!important;
  width:100%!important;
  max-width:none!important;
  min-width:0!important;
  justify-self:stretch!important;
  box-sizing:border-box!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout{
  display:grid!important;
  grid-template-columns:repeat(2,minmax(0,1fr))!important;
  width:100%!important;
  max-width:none!important;
  min-width:0!important;
  box-sizing:border-box!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field{
  display:grid!important;
  grid-template-columns:minmax(0,1fr)!important;
  width:100%!important;
  max-width:none!important;
  min-width:0!important;
  box-sizing:border-box!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field input,
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field select,
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field textarea,
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field button{
  width:100%!important;
  max-width:none!important;
  min-width:0!important;
  box-sizing:border-box!important;
}
/* v1.2.12: NPC status follows the Wiki link and spans the full form width. */
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field:nth-child(8),
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field:nth-child(9),
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-character-manager-open{
  grid-column:1/-1!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-character-manager-open{
  display:block!important;
  width:100%!important;
  min-height:48px!important;
}
body>.hcm-character-manager{
  display:flex;
  position:fixed!important;
  z-index:2147483647!important;
  pointer-events:auto!important;
}
body>.hcm-character-manager[hidden]{display:none!important}
body>.hcm-character-manager:not([hidden]){display:flex!important}
body>.hcm-character-manager .hcm-character-manager-content{display:flex!important;flex:1 1 auto!important;min-height:0!important}
body>.hcm-character-manager .hcm-character-manager-pane{display:none!important;min-height:0!important}
body>.hcm-character-manager .hcm-character-manager-pane.is-active{display:block!important}
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-trader-editor,
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-quest-editor{width:100%!important;max-width:none!important}
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-trader-editor[hidden],
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-quest-editor[hidden]{display:none!important}
@media(max-width:650px){
  .xrmpe-winter-map-v2 .hcm-marker-inspector{width:calc(100vw - 16px)!important;max-width:calc(100vw - 16px)!important}
  .xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-fields{grid-template-columns:minmax(0,1fr)!important}
  .xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-fields>.hcm-npc-layout{grid-column:1/-1!important}
  .xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout{grid-template-columns:minmax(0,1fr)!important}
  .xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>*{grid-column:1/-1!important}
  .xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-npc-layout>.hcm-editor-field:nth-child(7){grid-column:1/-1!important}
}

/* v1.2.5 — fill the available height inside character-manager tabs */
body>.hcm-character-manager{
  display:flex!important;
  flex-direction:column!important;
}
body>.hcm-character-manager .hcm-character-manager-head{flex:0 0 auto!important}
body>.hcm-character-manager .hcm-character-manager-content{
  display:flex!important;
  flex:1 1 0!important;
  flex-direction:column!important;
  min-height:0!important;
  overflow:hidden!important;
}
body>.hcm-character-manager .hcm-character-manager-tabs{
  display:flex!important;
  flex:0 0 auto!important;
  min-height:38px!important;
}
body>.hcm-character-manager .hcm-character-manager-pane{
  flex:1 1 0!important;
  min-height:0!important;
  height:auto!important;
  overflow:hidden!important;
  padding:2px 3px 6px!important;
}
body>.hcm-character-manager .hcm-character-manager-pane.is-active{
  display:flex!important;
  flex-direction:column!important;
}
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-trader-editor,
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-quest-editor{
  display:flex!important;
  flex:1 1 0!important;
  flex-direction:column!important;
  min-height:0!important;
  height:100%!important;
  max-height:none!important;
  overflow:hidden!important;
}
body>.hcm-character-manager .hcm-trader-editor-head,
body>.hcm-character-manager .hcm-trader-tools,
body>.hcm-character-manager .hcm-trader-hint,
body>.hcm-character-manager .hcm-quest-editor-head{
  flex:0 0 auto!important;
}
body>.hcm-character-manager .hcm-trader-catalog{
  flex:1 1 0!important;
  min-height:180px!important;
  height:auto!important;
  max-height:none!important;
  overflow:auto!important;
  align-content:start!important;
}
body>.hcm-character-manager .hcm-trader-list{
  flex:0 1 28%!important;
  min-height:0!important;
  max-height:220px!important;
  overflow:auto!important;
}
body>.hcm-character-manager .hcm-quest-workspace{
  display:grid!important;
  flex:1 1 0!important;
  min-height:0!important;
  height:auto!important;
  max-height:none!important;
  overflow:hidden!important;
}
body>.hcm-character-manager .hcm-quest-nav,
body>.hcm-character-manager .hcm-quest-detail{
  min-height:0!important;
  max-height:none!important;
  overflow:auto!important;
}
body>.hcm-character-manager .hcm-quest-detail{
  display:flex!important;
  flex-direction:column!important;
}
body>.hcm-character-manager .hcm-quest-form{
  min-height:0!important;
}
@media(max-width:700px){
  body>.hcm-character-manager .hcm-character-manager-pane.is-active{display:flex!important}
  body>.hcm-character-manager .hcm-quest-workspace{
    grid-template-columns:minmax(0,1fr)!important;
    grid-template-rows:minmax(110px,28%) minmax(0,1fr)!important;
  }
}


/* v1.2.6 — trader selected-items panel + dead NPC corpse inventory */
body>.hcm-character-manager .hcm-character-manager-pane>.hcm-trader-editor:not(.hcm-marker-inventory-editor){
  display:grid!important;
  grid-template-rows:auto auto minmax(170px,1fr) auto minmax(132px,30%)!important;
  align-content:stretch!important;
  gap:7px!important;
  min-height:0!important;
  height:100%!important;
  overflow:hidden!important;
}
body>.hcm-character-manager .hcm-trader-catalog{
  min-height:170px!important;
  max-height:none!important;
  height:auto!important;
  overflow:auto!important;
}
body>.hcm-character-manager .hcm-trader-list{
  display:flex!important;
  flex:initial!important;
  min-height:132px!important;
  max-height:none!important;
  height:100%!important;
  overflow:auto!important;
  padding:2px!important;
}
body>.hcm-character-manager .hcm-trader-row{
  grid-template-columns:34px minmax(100px,1fr) repeat(4,minmax(58px,72px)) 28px!important;
  flex:0 0 auto!important;
}
body>.hcm-character-manager .hcm-trader-row input{
  min-width:0!important;
}
body>.hcm-character-manager .hcm-trader-hint{
  margin:0!important;
}
.xrmpe-winter-map-v2 .hcm-npc-layout>.hcm-editor-field.hcm-npc-status-field{
  grid-column:1/-1!important;
}
.xrmpe-winter-map-v2 .hcm-npc-status-field select{
  width:100%!important;
}
.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-marker-inventory-catalog{
  min-height:170px!important;
}
@media(max-width:700px){
  body>.hcm-character-manager .hcm-character-manager-pane>.hcm-trader-editor:not(.hcm-marker-inventory-editor){
    grid-template-rows:auto auto minmax(150px,1fr) auto minmax(145px,32%)!important;
  }
  body>.hcm-character-manager .hcm-trader-row{
    grid-template-columns:28px minmax(75px,1fr) repeat(4,minmax(46px,1fr)) 26px!important;
    gap:4px!important;
  }
}

/* v1.2.9 — authoritative trader 9x4 grid and selected-items panel */
body > .hcm-character-manager #hcm-trader-editor-workspace{
  display:grid!important;
  grid-template-columns:minmax(0,1fr)!important;
  grid-template-rows:auto auto 458px auto minmax(150px,1fr)!important;
  align-content:stretch!important;align-items:stretch!important;gap:7px!important;
  width:100%!important;min-width:0!important;min-height:0!important;
  height:100%!important;max-height:none!important;overflow:hidden!important;box-sizing:border-box!important;
}
body > .hcm-character-manager #hcm-trader-editor-catalog{
  display:grid!important;
  grid-template-columns:repeat(9,minmax(0,1fr))!important;
  grid-template-rows:repeat(4,106px)!important;
  grid-auto-rows:106px!important;grid-auto-flow:row!important;gap:8px!important;
  width:100%!important;min-width:0!important;min-height:0!important;
  height:458px!important;max-height:458px!important;box-sizing:border-box!important;
  overflow-y:auto!important;overflow-x:hidden!important;align-content:start!important;
  padding:5px!important;margin:0!important;
}
body > .hcm-character-manager #hcm-trader-editor-catalog .hcm-trader-catalog-item{
  display:flex!important;min-width:0!important;min-height:106px!important;
  width:auto!important;height:106px!important;max-height:106px!important;box-sizing:border-box!important;
}
body > .hcm-character-manager #hcm-trader-editor-selected{
  display:flex!important;flex-direction:column!important;gap:5px!important;
  width:100%!important;min-width:0!important;min-height:150px!important;
  height:100%!important;max-height:none!important;overflow-y:auto!important;
  overflow-x:hidden!important;box-sizing:border-box!important;padding:2px!important;margin:0!important;
}
body > .hcm-character-manager #hcm-trader-editor-selected .hcm-trader-row{
  display:grid!important;grid-template-columns:34px minmax(100px,1fr) repeat(4,minmax(58px,72px)) 28px!important;
  flex:0 0 auto!important;min-width:0!important;
}
body > .hcm-character-manager #hcm-trader-editor-selected .hcm-trader-row input{
  min-width:0!important;width:100%!important;box-sizing:border-box!important;
}
body > .hcm-character-manager #hcm-trader-editor-workspace > .hcm-trader-hint{
  display:block!important;min-height:0!important;margin:0!important;
}
@media(max-width:900px){
  body > .hcm-character-manager #hcm-trader-editor-workspace{grid-template-rows:auto auto minmax(0,1fr) auto minmax(145px,30%)!important}
  body > .hcm-character-manager #hcm-trader-editor-catalog{
    grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-template-rows:none!important;
    grid-auto-rows:106px!important;height:100%!important;max-height:none!important;
  }
}
@media(max-width:600px){
  body > .hcm-character-manager #hcm-trader-editor-catalog{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:100px!important}
  body > .hcm-character-manager #hcm-trader-editor-selected .hcm-trader-row{
    grid-template-columns:28px minmax(65px,1fr) repeat(4,minmax(38px,1fr)) 24px!important;gap:4px!important;
  }
}

/* v1.2.10 — quest manager: page-level scrolling and NPC status inside quests tab */
body>.hcm-character-manager .hcm-character-manager-pane.hcm-quest-pane{
  display:block!important;flex:1 1 0!important;min-height:0!important;height:auto!important;
  overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;
  padding:2px 3px 14px!important;box-sizing:border-box!important;
}
body>.hcm-character-manager .hcm-quest-pane>.hcm-npc-status-field{
  display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;
  width:100%!important;max-width:none!important;margin:0 0 14px!important;padding:12px 14px!important;
  border:1px solid rgba(198,154,115,.3)!important;border-radius:9px!important;
  background:rgba(189,150,108,.07)!important;box-sizing:border-box!important;
}
body>.hcm-character-manager .hcm-quest-pane>.hcm-npc-status-field label{
  color:#d6a584!important;font-size:10px!important;font-weight:800!important;letter-spacing:.65px!important;
}
body>.hcm-character-manager .hcm-quest-pane>.hcm-npc-status-field select{
  width:100%!important;min-height:38px!important;box-sizing:border-box!important;
}
body>.hcm-character-manager .hcm-quest-pane>.hcm-quest-editor{
  display:block!important;flex:none!important;width:100%!important;min-height:0!important;
  height:auto!important;max-height:none!important;overflow:visible!important;box-sizing:border-box!important;
}
body>.hcm-character-manager .hcm-quest-pane .hcm-quest-workspace{
  display:grid!important;flex:none!important;grid-template-rows:auto!important;
  min-height:420px!important;height:auto!important;max-height:none!important;
  overflow:visible!important;align-items:start!important;
}
body>.hcm-character-manager .hcm-quest-pane .hcm-quest-nav,
body>.hcm-character-manager .hcm-quest-pane .hcm-quest-detail{
  min-height:0!important;height:auto!important;max-height:none!important;overflow:visible!important;
}
body>.hcm-character-manager .hcm-quest-pane .hcm-quest-detail{display:block!important}
body>.hcm-character-manager .hcm-quest-pane .hcm-quest-form{min-height:0!important;overflow:visible!important}
@media(max-width:760px){
  body>.hcm-character-manager .hcm-quest-pane .hcm-quest-workspace{
    grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto!important;
  }
  body>.hcm-character-manager .hcm-quest-pane .hcm-quest-nav{max-height:220px!important;overflow-y:auto!important}
}

`;
  /* Idempotent: update only when CSS actually changed; never reinsert an existing style node. */
  cssText += `
/* XRMPE ICON PICKER 1.1.9 — isolated backdrop, no legacy body modal positioning collisions */
body>.hcm-icon-picker-backdrop{position:fixed!important;inset:0!important;z-index:2147483647!important;display:grid!important;place-items:center!important;padding:24px!important;box-sizing:border-box!important;background:rgba(4,6,7,.78)!important;backdrop-filter:blur(7px)!important;-webkit-backdrop-filter:blur(7px)!important}
body>.hcm-icon-picker-backdrop[hidden]{display:none!important}
body>.hcm-icon-picker-backdrop>.hcm-icon-picker{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;display:flex!important;flex-direction:column!important;gap:12px!important;width:min(1120px,calc(100vw - 48px))!important;height:min(78vh,760px)!important;max-width:calc(100vw - 48px)!important;max-height:calc(100dvh - 48px)!important;margin:0!important;padding:18px!important;box-sizing:border-box!important;overflow:hidden!important;border:1px solid rgba(189,150,108,.68)!important;border-radius:14px!important;background:linear-gradient(145deg,#202223,#101213)!important;box-shadow:0 28px 90px #000e!important;color:#eee!important;isolation:isolate!important}
body>.hcm-icon-picker-backdrop>.hcm-icon-picker[hidden]{display:none!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-head{display:flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;padding-bottom:11px!important;border-bottom:1px solid #ffffff20!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-head strong{color:#d6a584!important;font-size:13px!important;letter-spacing:.8px!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-search{display:flex!important;flex:0 0 auto!important;align-items:center!important;gap:8px!important;width:100%!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-search input{display:block!important;flex:1 1 auto!important;min-width:0!important;width:100%!important;height:40px!important;padding:0 12px!important;border:1px solid #ffffff24!important;border-radius:7px!important;background:#101213!important;color:#eee!important;font-size:13px!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-search button{flex:0 0 110px!important;min-width:110px!important;height:40px!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-results{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(112px,1fr))!important;align-content:start!important;align-items:stretch!important;gap:9px!important;flex:1 1 auto!important;width:100%!important;min-height:0!important;overflow:auto!important;padding:4px!important}
body>.hcm-icon-picker-backdrop .hcm-icon-option{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:100%!important;min-width:0!important;min-height:112px!important;padding:10px 7px!important;border:1px solid #ffffff20!important;border-radius:9px!important;background:#ffffff06!important;color:#ddd!important;cursor:pointer!important}
body>.hcm-icon-picker-backdrop .hcm-icon-option:hover{border-color:#d6a584!important;background:#bd966c18!important}
body>.hcm-icon-picker-backdrop .hcm-icon-option img{display:block!important;width:64px!important;height:64px!important;min-width:64px!important;min-height:64px!important;object-fit:contain!important;border-radius:0!important;background:#ffffff08!important}
body>.hcm-icon-picker-backdrop .hcm-icon-option span{display:block!important;width:100%!important;overflow:hidden!important;font-size:10px!important;text-align:center!important;text-overflow:ellipsis!important;white-space:nowrap!important}
body>.hcm-icon-picker-backdrop .hcm-icon-picker-hint{flex:0 0 auto!important;color:#999!important;font-size:10px!important;line-height:1.4!important}
@media(max-width:650px){body>.hcm-icon-picker-backdrop{padding:8px!important}body>.hcm-icon-picker-backdrop>.hcm-icon-picker{width:100%!important;height:calc(100dvh - 16px)!important;max-width:100%!important;max-height:calc(100dvh - 16px)!important;padding:10px!important}body>.hcm-icon-picker-backdrop .hcm-icon-picker-results{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))!important}body>.hcm-icon-picker-backdrop .hcm-icon-option{min-height:96px!important}body>.hcm-icon-picker-backdrop .hcm-icon-option img{width:52px!important;height:52px!important;min-width:52px!important;min-height:52px!important}}
`;
  if(style.textContent!==cssText)style.textContent=cssText;
  if(isNewStyle)(document.head||document.documentElement).appendChild(style);
}
function makeEl(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function getTargetPage(){
  /* The map and editor live on the same wiki page. Save to the current page by default. */
  var target='';
  if(window.mw&&mw.config&&typeof mw.config.get==='function')target=mw.config.get('wgPageName')||'';
  return target;
}
function attach(root){
  if(root.__hcmEditorAttached||!root.__hcmEditorContext)return;
  root.__hcmEditorAttached=true;
  var ctx=root.__hcmEditorContext,viewport=ctx.viewport,pinLayer=ctx.pinLayer;
  var state={enabled:false,dirty:false,dragging:null,history:[],redo:[],multiSelect:false,selectedIds:{}};
  var notesLoadingMarker=null;
  function isNoteCategory(id){var chosen=cats().find(function(c){return String(c.id)===String(id||'');}),name=String(chosen&&chosen.name||'');return /^(notes?|documents?)$/i.test(String(id||''))||/записк|документ/i.test(name);}
  function isSignalCategory(id){var chosen=cats().find(function(c){return String(c.id)===String(id||'');}),name=String(chosen&&chosen.name||'');return /signal/i.test(String(id||''))||/сигнал|радиопередач/i.test(name);}
  function notesList(){var mapData=data();if(!Array.isArray(mapData.notes))mapData.notes=[];return mapData.notes;}
  function findNoteById(id){var notes=notesList();for(var i=0;i<notes.length;i++)if(notes[i]&&String(notes[i].id)===String(id))return notes[i];return null;}
  function noteIdForMarker(marker){var existing=String(marker&&marker.popup&&marker.popup.noteId||'');if(existing)return existing;var pageKey=String(targetPage||'map').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60)||'map';var base=String(marker&&marker.id||'note').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60)||'note';return 'note_'+pageKey+'_'+base;}
  function setNoteFieldValues(marker){
    var id=String(marker&&marker.popup&&marker.popup.noteId||noteIdForMarker(marker)),note=findNoteById(id)||{},sender=note.sender&&typeof note.sender==='object'?note.sender:{};
    noteSenderField.control.value=String(sender.name||note.senderName||'');
    noteSenderImageField.control.value=String(sender.image||note.senderImage||'');
    noteRecipientField.control.value=String(note.recipient||'');
    noteDateField.control.value=String(note.date||'');
    noteTimeField.control.value=String(note.time||'');
    noteLocationField.control.value=String(note.location||'');
    noteImageField.control.value=String(note.image||note.attachment||'');
    noteTextField.control.value=String(note.text!==undefined?note.text:(marker.popup&&marker.popup.description)||'');
    noteStatus.textContent=findNoteById(id)?'Записка хранится в JSON этой карты':'Новая записка — будет добавлена в JSON карты';
  }
  function loadNoteFieldsForMarker(marker){
    if(!marker||!isNoteCategory(categoryField.control.value))return;
    notesLoadingMarker=marker;setNoteFieldValues(marker);notesLoadingMarker=null;apply.disabled=false;
  }
  var targetPage=getTargetPage();
  root.__hcmEditor=state;

  /* Keep the editor launcher as a visible sibling below the native control stack.
     This avoids inherited control-button rules hiding it on some Fandom skins. */
  var launcher=makeEl('button','hcm-control hcm-editor-launcher','✎');launcher.type='button';launcher.title='Открыть редактор карты';launcher.setAttribute('aria-label','Открыть редактор карты');launcher.textContent='✎';
  var controls=viewport.querySelector('.hcm-map-controls');
  viewport.appendChild(launcher);
  function positionLauncher(){
    var vr=viewport.getBoundingClientRect();
    launcher.style.position='absolute';
    launcher.style.left='auto';
    launcher.style.right='12px';
    launcher.style.top='12px';
    if(controls){
      var cr=controls.getBoundingClientRect();
      launcher.style.right=Math.max(8,vr.right-cr.right)+'px';
      launcher.style.top=Math.max(8,cr.bottom-vr.top+8)+'px';
    }
    launcher.style.zIndex='999000';
  }
  positionLauncher();
  if(window.ResizeObserver&&controls){var launcherRO=new ResizeObserver(positionLauncher);launcherRO.observe(controls);launcherRO.observe(viewport);}
  window.addEventListener('resize',function(){positionLauncher();if(panel&&!panel.hidden)placeToolbar('search');placeBulkTools();});window.addEventListener('scroll',function(){if(panel&&!panel.hidden)placeToolbar('search');placeBulkTools();},true);

  var panel=makeEl('section','hcm-editor-panel');panel.hidden=true;
  var head=makeEl('div','hcm-editor-head');head.appendChild(makeEl('strong','','XRMPE MAP EDITOR'));
  var headTools=makeEl('div','hcm-editor-head-tools');
  var status=makeEl('span','hcm-editor-status','Режим просмотра');
  var close=makeEl('button','hcm-editor-close','×');close.type='button';close.title='Закрыть панель';headTools.appendChild(status);headTools.appendChild(close);head.appendChild(headTools);
  panel.appendChild(head);
  var toggle=makeEl('button','hcm-edit-btn','РЕДАКТИРОВАТЬ');toggle.id='hcm-editor-toggle';toggle.type='button';
  var add=makeEl('button','hcm-edit-btn','+ МЕТКА');add.id='hcm-editor-add';add.type='button';add.disabled=true;
  var areaBtn=makeEl('button','hcm-edit-btn','+ КОНТУР');areaBtn.id='hcm-editor-area';areaBtn.type='button';areaBtn.disabled=true;
  var circleBtn=makeEl('button','hcm-edit-btn','+ КРУГ');circleBtn.id='hcm-editor-circle';circleBtn.type='button';circleBtn.disabled=true;circleBtn.title='Добавить круглую область одним щелчком';
  var campBgBtn=makeEl('button','hcm-edit-btn','+ ФОН ЛАГЕРЯ');campBgBtn.id='hcm-editor-camp-bg';campBgBtn.type='button';campBgBtn.disabled=true;campBgBtn.title='Нажми кнопку, затем выбери метку лагеря на карте';
  var areaFinish=makeEl('button','hcm-edit-btn is-active','ЗАВЕРШИТЬ КОНТУР');areaFinish.id='hcm-editor-area-finish';areaFinish.type='button';areaFinish.hidden=true;
  var areaCancel=makeEl('button','hcm-edit-btn','ОТМЕНИТЬ');areaCancel.id='hcm-editor-area-cancel';areaCancel.type='button';areaCancel.hidden=true;
  var undo=makeEl('button','hcm-edit-btn','↶');undo.id='hcm-editor-undo';undo.type='button';undo.title='Отменить (Ctrl+Z)';undo.disabled=true;
  var redo=makeEl('button','hcm-edit-btn','↷');redo.id='hcm-editor-redo';redo.type='button';redo.title='Повторить (Ctrl+Y)';redo.disabled=true;
  var save=makeEl('button','hcm-edit-btn','СОХРАНИТЬ НА WIKI');save.id='hcm-editor-save';save.type='button';save.disabled=true;
  var categoriesBtn=makeEl('button','hcm-edit-btn','КАТЕГОРИИ');categoriesBtn.id='hcm-editor-categories';categoriesBtn.type='button';categoriesBtn.disabled=true;
  var multiBtn=makeEl('button','hcm-edit-btn','ВЫБРАТЬ НЕСКОЛЬКО');multiBtn.id='hcm-editor-multiselect';multiBtn.type='button';multiBtn.disabled=true;
  var panelTools=makeEl('div','hcm-editor-actions');[toggle,add,areaBtn,circleBtn,campBgBtn,areaFinish,areaCancel,categoriesBtn,multiBtn,undo,redo,save,status,close].forEach(function(n){panelTools.appendChild(n);});panel.appendChild(panelTools);
  function field(label,kind,value){var wrap=makeEl('div','hcm-editor-field');wrap.appendChild(makeEl('label','',label));var input=document.createElement(kind==='textarea'?'textarea':kind==='select'?'select':'input');if(kind==='input')input.type='text';if(value!==undefined)input.value=value;wrap.appendChild(input);return {wrap:wrap,control:input};}
  var titleField=field('Название','input',''),categoryField=field('Категория','select',''),supplyProfileField=field('Профиль снабжения','select',''),descriptionField=field('Краткое описание (для Hover)','textarea',''),fullDescriptionField=field('Полное описание','textarea',''),questMetaField=field('Строка способа получения','input',''),taskIconField=field('Иконка задания (URL / Файл)','input',''),signalAudioField=field('Аудиозапись сигнала (имя файла)','input',''),codeField=field('Код замка / сейфа','input',''),imageField=field('Изображение карточки (URL / Файл)','input',''),linkField=field('Ссылка на Wiki / объект','input','');
  var noteSenderField=field('Отправитель','input',''),noteSenderImageField=field('Портрет отправителя (Файл / URL)','input',''),noteRecipientField=field('Получатель','input',''),noteDateField=field('Дата','input',''),noteTimeField=field('Время','input',''),noteLocationField=field('Место','input',''),noteImageField=field('Изображение записки (Файл / URL)','input',''),noteTextField=field('Текст записки','textarea','');
  noteDateField.control.type='date';noteTimeField.control.type='time';noteTextField.control.rows=7;noteTextField.wrap.classList.add('hcm-note-text-field');
  signalAudioField.control.placeholder='esc_ny_freedom_radio_1_pda.ogg';signalAudioField.control.setAttribute('aria-label','Имя аудиофайла сигнала');signalAudioField.wrap.style.display='none';
  noteSenderImageField.control.placeholder='Файл:Имя_персонажа.png или https://…';noteImageField.control.placeholder='Файл:Изображение.jpg или https://…';noteTextField.control.placeholder='Содержимое записки…';
  var supplyProfileOptions=typeof ctx.getSupplyProfiles==='function'?ctx.getSupplyProfiles():[];
  var mapSupplyProfileName=typeof ctx.getDefaultSupplyProfileName==='function'?ctx.getDefaultSupplyProfileName():'';
  var mapSupplyOption=document.createElement('option');mapSupplyOption.value='';mapSupplyOption.textContent=mapSupplyProfileName?'Профиль карты — '+mapSupplyProfileName+' (автоматически)':'Профиль карты (автоматически)';supplyProfileField.control.appendChild(mapSupplyOption);
  supplyProfileOptions.forEach(function(profile){var o=document.createElement('option');o.value=String(profile.id);o.textContent=String(profile.name||profile.id);supplyProfileField.control.appendChild(o);});
  descriptionField.control.placeholder='Короткая подсказка, которая показывается при наведении на метку';fullDescriptionField.control.placeholder='Подробное описание контейнера. Выводится под фотографией у инвентарных меток; в профиле NPC не отображается.';
  questMetaField.control.placeholder='Например: Задание активируется при посещении';questMetaField.control.setAttribute('aria-label','Подпись под названием задания');taskIconField.control.placeholder='Файл:Quest_icon.png или https://…';taskIconField.control.setAttribute('aria-label','Индивидуальная иконка задания');var taskIconBrowse=makeEl('button','hcm-edit-btn','ВЫБРАТЬ ИКОНКУ');taskIconBrowse.type='button';taskIconBrowse.addEventListener('click',function(){openIconPicker(taskIconField.control);});taskIconField.wrap.appendChild(taskIconBrowse);imageField.control.placeholder='Файл:Имя_персонажа.png или https://…';imageField.control.setAttribute('aria-label','Иконка персонажа');var imageIconBrowse=makeEl('button','hcm-edit-btn','ВЫБРАТЬ ИКОНКУ');imageIconBrowse.type='button';imageIconBrowse.addEventListener('click',function(){openIconPicker(imageField.control);});imageField.wrap.appendChild(imageIconBrowse);var noteSenderBrowse=makeEl('button','hcm-edit-btn','ВЫБРАТЬ ПОРТРЕТ');noteSenderBrowse.type='button';noteSenderBrowse.addEventListener('click',function(){openIconPicker(noteSenderImageField.control);});noteSenderImageField.wrap.appendChild(noteSenderBrowse);var noteImageBrowse=makeEl('button','hcm-edit-btn','ВЫБРАТЬ ИЗОБРАЖЕНИЕ');noteImageBrowse.type='button';noteImageBrowse.addEventListener('click',function(){openIconPicker(noteImageField.control);});noteImageField.wrap.appendChild(noteImageBrowse);codeField.control.placeholder='Например: 5578';codeField.control.setAttribute('maxlength','24');codeField.control.setAttribute('aria-label','Код замка или сейфа');linkField.control.placeholder='Название страницы Wiki или полный URL';linkField.control.setAttribute('aria-label','Ссылка на страницу Wiki');
  var npcRolesField=field('Роль NPC','input','');npcRolesField.control.placeholder='trader, quest_giver';
  var npcLocationField=field('Локация NPC','input','');
  var npcAffiliationField=field('Принадлежность','input','');
  var npcStatusWrap=makeEl('div','hcm-editor-field hcm-npc-status-field'),npcStatusLabel=makeEl('label','','Статус персонажа'),npcStatusSelect=document.createElement('select');
  [['alive','Жив'],['dead','Мёртв']].forEach(function(v){var o=document.createElement('option');o.value=v[0];o.textContent=v[1];npcStatusSelect.appendChild(o);});
  npcStatusWrap.appendChild(npcStatusLabel);npcStatusWrap.appendChild(npcStatusSelect);
  npcStatusSelect.addEventListener('change',function(){refreshInspectorSections(categoryField.control.value);});

  function presetSelect(label,values,hiddenField){var wrap=makeEl('div','hcm-editor-field'),lab=makeEl('label','',label),sel=document.createElement('select');sel.className='hcm-preset-select';var empty=document.createElement('option');empty.value='';empty.textContent='— Не выбрано —';sel.appendChild(empty);values.forEach(function(v){var o=document.createElement('option');o.value=v[0];o.textContent=v[1];sel.appendChild(o);});sel.addEventListener('change',function(){hiddenField.control.value=sel.value;});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap:wrap,control:sel,hidden:hiddenField.control};}
  var rolePreset=presetSelect('Роль персонажа',[['trader','Торговец'],['quest_giver','Квестодатель'],['medic','Медик'],['mechanic','Техник'],['guide','Проводник']],npcRolesField);
  var locationValues=[['Болота','Болота'],['Кордон','Кордон'],['Свалка','Свалка'],['НИИ «Агропром»','НИИ «Агропром»'],['Подземелье НИИ «Агропром»','Подземелье НИИ «Агропром»'],['Тёмная Долина','Тёмная Долина'],['Завод «Янтарь»','Завод «Янтарь»'],['Рыжий лес','Рыжий лес'],['Военные Склады','Военные Склады'],['Лиманск','Лиманск'],['Заброшенный госпиталь','Заброшенный госпиталь'],['ЧАЭС-2','ЧАЭС-2']];
  var locationPreset=presetSelect('Локация',locationValues,npcLocationField);
  var factionLogos={"bandit logo":"Файл:Bandit logo.png","clear sky logo":"Файл:Clear Sky logo.png","dolg logo":"Файл:Dolg logo.png","freedom logo":"Файл:Freedom logo.png","merc logo":"Файл:Merc logo.png","military logo":"Файл:Military logo.png","monolith logo":"Файл:Monolith logo.png","scientist logo":"Файл:Scientist logo.png","stalker logo":"Файл:Stalker-logo.png"};
  var factionValues=[['free_stalkers','Вольные сталкеры','stalker logo'],['bandit','Бандиты','bandit logo'],['dolg','Долг','dolg logo'],['freedom','Свобода','freedom logo'],['mercenary','Наёмники','merc logo'],['monolith','Монолит','monolith logo'],['ecologist','Учёные','scientist logo'],['clear_sky','Чистое небо','clear sky logo'],['military','Военные','military logo']];
  var factionWrap=makeEl('div','hcm-editor-field hcm-faction-picker');factionWrap.appendChild(makeEl('label','','Группировка'));
  var factionTrigger=makeEl('button','hcm-faction-trigger','Выбрать группировку');factionTrigger.type='button';
  var factionHidden=npcAffiliationField.control;factionHidden.style.display='none';
  var factionGrid=makeEl('div','hcm-faction-grid');factionGrid.hidden=true;
  var factionTriggerImg=document.createElement('img');factionTriggerImg.alt='';factionTrigger.appendChild(factionTriggerImg);
  var factionTriggerText=makeEl('strong','','Не выбрано');factionTrigger.appendChild(factionTriggerText);
  factionValues.forEach(function(v){var b=makeEl('button','hcm-faction-option');b.type='button';var im=document.createElement('img');im.alt='';im.src=iconFileUrl(factionLogos[v[2]]);b.appendChild(im);b.appendChild(makeEl('span','',v[1]));b.addEventListener('click',function(){factionHidden.value=v[0];factionTriggerImg.src=iconFileUrl(factionLogos[v[2]]);factionTriggerText.textContent=v[1];factionGrid.querySelectorAll('.hcm-faction-option').forEach(function(x){x.classList.remove('is-selected');});b.classList.add('is-selected');factionGrid.hidden=true;});factionGrid.appendChild(b);});
  factionTrigger.addEventListener('click',function(){factionGrid.hidden=!factionGrid.hidden;});
  factionWrap.appendChild(factionTrigger);factionWrap.appendChild(factionGrid);
  var affiliationPreset={wrap:factionWrap,control:{get value(){return factionHidden.value;},set value(v){var aliases={stalker:'free_stalkers',loner:'free_stalkers','вольные сталкеры':'free_stalkers'};v=aliases[String(v||'').toLowerCase()]||v;factionHidden.value=v;var found=factionValues.find(function(x){return x[0]===v;});factionTriggerText.textContent=found?found[1]:'Не выбрано';factionTriggerImg.src=found?iconFileUrl(factionLogos[found[2]]):'';factionGrid.querySelectorAll('.hcm-faction-option').forEach(function(x){x.classList.toggle('is-selected',x.textContent=== (found?found[1]:''));});}}};

  var npcInventoryField=field('Ассортимент NPC (JSON)','textarea','');
npcInventoryField.wrap.style.display='none';
  var traderEditor=makeEl('section','hcm-trader-editor');traderEditor.id='hcm-trader-editor-workspace';
  var traderHead=makeEl('div','hcm-trader-editor-head','ТОРГОВЫЙ АССОРТИМЕНТ');
  var traderCount=makeEl('span','','0 позиций');traderHead.appendChild(traderCount);traderEditor.appendChild(traderHead);
  var traderTools=makeEl('div','hcm-trader-tools');var traderSearch=document.createElement('input');traderSearch.type='search';traderSearch.placeholder='Найти предмет в базе…';var traderCategory=document.createElement('select');[['weapons','Оружие'],['ammunition','Боеприпасы'],['armour','Снаряжение'],['medical','Медицина'],['supplies','Провизия'],['detectors','Детекторы'],['artifacts','Артефакты'],['modules','Модули'],['other','Прочее']].forEach(function(x){var o=document.createElement('option');o.value=x[0];o.textContent=x[1];traderCategory.appendChild(o);});traderTools.appendChild(traderSearch);traderTools.appendChild(traderCategory);traderEditor.appendChild(traderTools);
  var traderCatalog=makeEl('div','hcm-trader-catalog');traderCatalog.id='hcm-trader-editor-catalog';traderEditor.appendChild(traderCatalog);
  var traderHint=makeEl('div','hcm-trader-hint','Выбери предмет из базы. Шанс появления задаётся от 0 до 1; наценка — множителями от базовой цены. Например 0.5 = 50%, 2 = цена ×2.');traderEditor.appendChild(traderHint);
  var traderList=makeEl('div','hcm-trader-list');traderList.id='hcm-trader-editor-selected';traderEditor.appendChild(traderList);
  var markerInventoryEditor=makeEl('section','hcm-trader-editor hcm-marker-inventory-editor');
  var markerInventoryHead=makeEl('div','hcm-trader-editor-head','ИНВЕНТАРЬ МЕТКИ');
  var markerInventoryCount=makeEl('span','','0 позиций');markerInventoryHead.appendChild(markerInventoryCount);markerInventoryEditor.appendChild(markerInventoryHead);
  var markerInventoryTools=makeEl('div','hcm-trader-tools');
  var markerInventorySearch=document.createElement('input');markerInventorySearch.type='search';markerInventorySearch.placeholder='Найти предмет в базе…';
  var markerInventoryCategory=document.createElement('select');markerInventoryCategory.setAttribute('aria-label','Категория предметов');[['WEAPON','Оружие'],['AMMO','Боеприпасы'],['OUTFIT','Костюмы'],['HELMET','Шлемы'],['ADDON','Оружейные модули'],['CONSUMABLE','Провизия'],['MEDICAL','Медицина'],['DETECTOR','Детекторы'],['ARTIFACT','Артефакты'],['GADGET','Устройства'],['QUEST_ITEM','Квестовые предметы'],['OTHER','Прочее']].forEach(function(x){var o=document.createElement('option');o.value=x[0];o.textContent=x[1];markerInventoryCategory.appendChild(o);});
  markerInventoryTools.appendChild(markerInventorySearch);markerInventoryTools.appendChild(markerInventoryCategory);markerInventoryEditor.appendChild(markerInventoryTools);
  var markerInventoryCatalog=makeEl('div','hcm-trader-catalog hcm-marker-inventory-catalog');markerInventoryEditor.appendChild(markerInventoryCatalog);
  var markerInventoryHint=makeEl('div','hcm-trader-hint','Выбери предмет из базы, чтобы добавить его в инвентарь. Количество можно изменить в списке ниже. Описание метки не изменяется.');markerInventoryEditor.appendChild(markerInventoryHint);
  var markerInventoryList=makeEl('div','hcm-trader-list');markerInventoryEditor.appendChild(markerInventoryList);
  var markerInventoryDraft=[];
  var markerInventoryCategoryIds=['loot_drop','loot_chest','storage_crate','gun','gun_unique','armour','weapon_attachments','artifact','blueprints','safes','pda','night_vision','anomaly','arch_anomalies'];
  var markerInventoryChanceEnabled=false;
  function isChanceInventoryCategory(id){return markerInventoryCategoryIds.indexOf(String(id||''))!==-1;}
  function isAnomalyInventoryCategory(id){return id==='anomaly'||id==='arch_anomalies';}
  function supportsExpandedInventoryDescription(id){id=String(id||'');if(['code_lock','blueprints','night_vision'].indexOf(id)!==-1)return false;return isChanceInventoryCategory(id)||isAnomalyInventoryCategory(id)||id==='supply_crate';}
  if(!document.getElementById('hcm-marker-inventory-editor-css')){var markerInvStyle=document.createElement('style');markerInvStyle.id='hcm-marker-inventory-editor-css';markerInvStyle.textContent='\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-tools{grid-template-columns:minmax(0,1fr) 126px;gap:8px;margin-bottom:8px}\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-tools input,.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-tools select{min-width:0;width:100%;height:38px;box-sizing:border-box}\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-marker-inventory-catalog{grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:8px;max-height:260px;padding:5px}\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-marker-inventory-catalog .hcm-trader-catalog-item{min-height:106px;border-radius:9px;background:rgba(255,255,255,.035)}\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-marker-inventory-catalog .hcm-trader-catalog-item:hover{transform:translateY(-1px);border-color:#c69a73;background:rgba(189,150,108,.1)}\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-marker-inventory-catalog .hcm-trader-catalog-item.is-added{border-color:#d6a584;background:linear-gradient(145deg,rgba(189,150,108,.25),rgba(189,150,108,.09));box-shadow:inset 0 0 0 1px rgba(214,165,132,.35),0 0 0 1px rgba(214,165,132,.12)}\n@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-tools{grid-template-columns:minmax(0,1fr) 112px}}\n';markerInvStyle.textContent += '\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-row.hcm-has-chance{grid-template-columns:34px minmax(0,1fr) 58px 72px 28px!important}\n.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-row.hcm-has-chance .hcm-marker-item-chance{width:100%;box-sizing:border-box;text-align:center}\n@media(max-width:650px){.xrmpe-winter-map-v2 .hcm-marker-inventory-editor .hcm-trader-row.hcm-has-chance{grid-template-columns:28px minmax(0,1fr) 48px 62px 26px!important}}\n.xrmpe-winter-map-v2 .hcm-trader-catalog-item.is-added{border-color:#d6a584!important;background:linear-gradient(145deg,rgba(189,150,108,.25),rgba(189,150,108,.09))!important;box-shadow:inset 0 0 0 1px rgba(214,165,132,.35),0 0 0 1px rgba(214,165,132,.12)!important}\n.xrmpe-winter-map-v2 .hcm-quest-reward-controls{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:8px;margin:10px 0}\n.xrmpe-winter-map-v2 .hcm-quest-reward-controls input,.xrmpe-winter-map-v2 .hcm-quest-reward-controls select{height:38px;min-width:0;box-sizing:border-box;padding:8px 10px;border:1px solid #ffffff20;border-radius:7px;background:#101213;color:#eee}\n.xrmpe-winter-map-v2 .hcm-quest-reward-catalog{grid-template-columns:repeat(auto-fill,minmax(105px,1fr));max-height:220px!important;margin:8px 0;padding:5px}\n';
  document.head.appendChild(markerInvStyle);}
  function normalizeMarkerItemName(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();}
  function resolveMarkerInventoryItem(entry){var id=String(entry&& (entry.itemId||entry.id)||'').trim(),name=String(entry&&entry.name||id).trim(),needles=[normalizeMarkerItemName(id),normalizeMarkerItemName(name)].filter(Boolean);return traderItems.find(function(it){return id&&String(it.id||'').toLowerCase()===id.toLowerCase();})||traderItems.find(function(it){var values=[it.id,it.name,it.link].concat(Array.isArray(it.aliases)?it.aliases:[]).map(normalizeMarkerItemName);return values.some(function(v){return needles.indexOf(v)!==-1;});})||null;}
  function compactItemReference(entry,mode){if(!entry||typeof entry!=='object')return null;var found=resolveMarkerInventoryItem(entry),itemId=String(found&&found.id||entry.itemId||entry.id||entry.name||'').trim();if(!itemId)return null;var out={itemId:itemId},quantity=entry.quantity!==undefined?entry.quantity:entry.count;if(quantity!==undefined)out.quantity=quantity;if(entry.spawnChance!==undefined)out.spawnChance=entry.spawnChance;if(entry.markupMin!==undefined)out.markupMin=entry.markupMin;if(entry.markupMax!==undefined)out.markupMax=entry.markupMax;if(mode==='trader'){if(out.spawnChance===undefined)out.spawnChance=1;if(out.markupMin===undefined)out.markupMin=1;if(out.markupMax===undefined)out.markupMax=out.markupMin;if(out.quantity===undefined)out.quantity=1;}return out;}
  function compactMarkerInventoryDraft(){return markerInventoryDraft.map(function(entry){return compactItemReference(entry,'marker');}).filter(Boolean);}
  function questPreviewImageValue(quest){var value=quest&&(quest.previewImage||quest.preview_image||quest.preview||quest.previewUrl||quest.preview_url);if(value&&typeof value==='object')value=value.url||value.src||value.image||value.file||value.title||'';return String(value||'').trim();}
  function compactQuestDraft(list){return (Array.isArray(list)?list:[]).map(function(quest){var copy=JSON.parse(JSON.stringify(quest||{})),preview=questPreviewImageValue(copy);if(preview)copy.previewImage=preview;else delete copy.previewImage;if(copy.reward&&typeof copy.reward==='object'&&Array.isArray(copy.reward.items))copy.reward.items=copy.reward.items.map(function(item){return compactItemReference(item,'reward');}).filter(Boolean);return copy;});}
  function parseLegacyNpcQuestTemplates(raw){
    var text=String(raw||''),re=/\{\{\s*Выдаваемые_квесты\s*\|\s*([^|{}]+?)\s*\|\s*([^|{}]+?)\s*\|\s*([^{}]+?)\s*\}\}/gi,quests=[],match;
    while((match=re.exec(text))){
      var iconToken=String(match[1]||'').trim(),iconMatch=iconToken.match(/^icon(\d+)$/i),icon=iconMatch?'quest_icon'+iconMatch[1]+'.png':iconToken;
      var questText=String(match[3]||'').trim();
      quests.push({title:String(match[2]||'').trim(),description:questText,condition:questText,status:'available',reward:{items:[],money:0},icon:icon});
    }
    return quests;
  }
  function removeLegacyNpcQuestTemplates(raw){
    return String(raw||'').replace(/(?:\r?\n\s*)*===\s*'''(?:Задания|Квесты)'''\s*===\s*(?:\r?\n\s*)?(?:\{\{\s*Выдаваемые_квесты\s*\|\s*[^{}]+?\}\}\s*(?:\r?\n\s*)?)*/gi,'\n\n').replace(/\n{3,}/g,'\n\n').trim();
  }

  function enrichMarkerInventoryDraft(){markerInventoryDraft=markerInventoryDraft.map(function(entry){return compactItemReference(entry,'marker');}).filter(Boolean);}
  function importLegacyMarkerInventoryDescription(raw){var source=String(raw||''),re=/\{\{\s*item\s*\|\s*([^}|]+)(?:\|\s*([^}|]+))?(?:\|\s*([^}]+))?\s*\}\}/gi,m,items=[];while((m=re.exec(source))){var first=String(m[1]||'').trim(),isWs=first.toLowerCase()==='ws',label=String(isWs?m[2]||'':first).trim(),qtyRaw=String(isWs?m[3]||'':m[2]||'').trim(),qty=Number(qtyRaw);if(!label)continue;if(!isFinite(qty)||qty<1)qty=1;qty=Math.floor(qty);var found=resolveMarkerInventoryItem({itemId:label,name:label}),itemId=found?found.id:label;items.push({itemId:itemId,quantity:qty});}return items;}
  function renderMarkerInventoryCatalog(){
    var q=normalizeMarkerItemName(markerInventorySearch.value),selectedCategory=String(markerInventoryCategory.value||'weapons');
    markerInventoryCatalog.innerHTML='';
    var list=traderItems.filter(function(it){
      var searchable=normalizeMarkerItemName([it.name,it.id,it.category,it.type].concat(Array.isArray(it.aliases)?it.aliases:[]).join(' '));
      return (!q?markerInventoryCategoryFor(it)===selectedCategory:true)&&(!q||searchable.indexOf(q)!==-1);
    }).slice(0,250);
    list.forEach(function(item){
      var b=makeEl('button','hcm-trader-catalog-item');b.type='button';
      var im=document.createElement('img');im.alt='';
      if(item.icon){im.src=iconFileUrl(item.icon);im.onerror=function(){im.style.visibility='hidden';};}else{im.style.visibility='hidden';}
      b.appendChild(im);b.appendChild(makeEl('strong','',item.name));
      b.appendChild(makeEl('small','',item.basePrice?item.basePrice.toLocaleString('ru-RU')+' RU':'Цена не задана'));
      var already=markerInventoryDraft.some(function(x){return String(x.itemId)===String(item.id);});
      if(already)b.classList.add('is-added');
      b.addEventListener('click',function(){toggleMarkerInventoryItem(item);});markerInventoryCatalog.appendChild(b);
    });
    if(!list.length)markerInventoryCatalog.appendChild(makeEl('div','hcm-npc-empty','Предметы не найдены.'));
  }
  function toggleMarkerInventoryItem(it){if(!it)return;var index=markerInventoryDraft.findIndex(function(x){return String(x.itemId||x.id)===String(it.id);});if(index!==-1)markerInventoryDraft.splice(index,1);else{var added={itemId:it.id,quantity:1};markerInventoryDraft.push(added);}renderMarkerInventoryList();renderMarkerInventoryCatalog();}
  function renderMarkerInventoryList(){
    markerInventoryList.innerHTML='';markerInventoryCount.textContent=markerInventoryDraft.length+' позиций';
    markerInventoryDraft.forEach(function(item,index){
      var row=makeEl('div','hcm-trader-row'),resolved=resolveMarkerInventoryItem(item),displayName=resolved&&resolved.name||item.name||item.itemId||'Предмет',image=resolved&&resolved.icon||item.image||'';
      var im=document.createElement('img');if(image){im.src=iconFileUrl(image);im.alt=displayName;im.onerror=function(){im.style.visibility='hidden';};}else im.style.visibility='hidden';row.appendChild(im);
      row.appendChild(makeEl('strong','',displayName));
      var qty=document.createElement('input');qty.type='number';qty.min='1';qty.step='1';qty.value=String(Math.max(1,Number(item.quantity)||1));qty.title='Количество';qty.setAttribute('aria-label','Количество');
      qty.addEventListener('change',function(){item.quantity=Math.max(1,Math.floor(Number(qty.value)||1));});row.appendChild(qty);
      if(markerInventoryChanceEnabled){
        row.classList.add('hcm-has-chance');
        var chanceWrap=makeEl('span','hcm-marker-item-chance-wrap');chanceWrap.style.cssText='position:relative;display:block;width:100%;min-width:0;';
        var chance=document.createElement('input');chance.type='number';chance.min='0';chance.max='100';chance.step='1';
        var hasChance=item.spawnChance!==undefined&&item.spawnChance!==null&&item.spawnChance!==''&&isFinite(Number(item.spawnChance));
        chance.value=hasChance?String(Math.round(Math.max(0,Math.min(1,Number(item.spawnChance)))*100)):'';
        chance.placeholder='—';chance.title='Шанс появления, %';chance.setAttribute('aria-label','Шанс появления, %');chance.className='hcm-marker-item-chance';chance.style.paddingRight='17px';
        chance.addEventListener('change',function(){
          var raw=String(chance.value||'').trim();
          if(raw===''){delete item.spawnChance;chance.value='';return;}
          var value=Number(raw);if(!isFinite(value))value=0;value=Math.max(0,Math.min(100,value));chance.value=String(value);item.spawnChance=value/100;
        });
        chanceWrap.appendChild(chance);
        var chanceUnit=makeEl('span','hcm-marker-item-chance-unit','%');chanceUnit.style.cssText='position:absolute;right:6px;top:50%;transform:translateY(-50%);color:#aaa;font-size:9px;pointer-events:none;';
        chanceWrap.appendChild(chanceUnit);row.appendChild(chanceWrap);
      }
      var rm=makeEl('button','','×');rm.type='button';rm.title='Удалить предмет';
      rm.addEventListener('click',function(){markerInventoryDraft.splice(index,1);renderMarkerInventoryList();renderMarkerInventoryCatalog();});
      row.appendChild(rm);markerInventoryList.appendChild(row);
    });
    if(!markerInventoryDraft.length)markerInventoryList.appendChild(makeEl('div','hcm-npc-empty','Инвентарь пока пуст.'));
  }
  markerInventorySearch.addEventListener('input',renderMarkerInventoryCatalog);markerInventoryCategory.addEventListener('change',renderMarkerInventoryCatalog);
  var traderItems=[],traderCatalogReady=false,traderInventory={};
  var traderCategoryNames={weapons:'weapons',ammunition:'ammunition',armour:'armour',medical:'medical',supplies:'supplies',detectors:'detectors',artifacts:'artifacts',modules:'modules',other:'other'};
  function traderImage(item){var v=item.icon||item.image||'';return v?iconFileUrl(v):'';}
  function parseLuaCatalog(source){
    var out=[],re=/data\[['"]([^'"]+)['"]\]\s*=\s*\{/g,m;
    while((m=re.exec(source))){
      var start=re.lastIndex,depth=1,quote='',esc=false,lineComment=false,i=start;
      for(;i<source.length&&depth;i++){
        var ch=source[i],next=source[i+1];
        if(lineComment){if(ch==='\n')lineComment=false;continue;}
        if(quote){if(esc)esc=false;else if(ch==='\\')esc=true;else if(ch===quote)quote='';continue;}
        if(ch==='-'&&next==='-'){lineComment=true;i++;continue;}
        if(ch==='\''||ch==='"'){quote=ch;continue;}
        if(ch==='{')depth++;else if(ch==='}')depth--;
      }
      var block=source.slice(start,i-1),fields={},level=0,q='',escape=false,comment=false,lines=block.split('\n');
      lines.forEach(function(line){
        if(level===0&&!q){var fm=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);if(fm){var vm=/^[\'"]([^\'"]*)[\'"]/.exec(fm[2]);if(vm)fields[fm[1]]=vm[1];else{var nm=/^(\d+(?:\.\d+)?)/.exec(fm[2]);if(nm)fields[fm[1]]=Number(nm[1]);}}}
        for(var j=0;j<line.length;j++){var c=line[j],n=line[j+1];if(comment)break;if(q){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===q)q='';continue;}if(c==='-'&&n==='-')break;if(c==='\''||c==='"')q=c;else if(c==='{')level++;else if(c==='}')level--;}
      });
      var nm=fields.name||'',cat=String(fields.category||'').trim().toUpperCase();
      if(nm&&cat){var aliasBlock=/\baliases\s*=\s*\{([\s\S]*?)\}/.exec(block),aliases=aliasBlock?(aliasBlock[1].match(/[\"']((?:\\.|[^\"'])*)[\"']/g)||[]).map(function(v){return v.slice(1,-1);}):[];out.push({id:m[1],name:nm,link:fields.link||'',aliases:aliases,icon:fields.icon_file||fields.icon||'',description:fields.description||'',basePrice:Number(fields.base_price)||0,category:cat,type:fields.type||''});}
      re.lastIndex=i;
    }
    return out;
  }
  function loadTraderCatalog(){if(traderCatalogReady)return Promise.resolve(traderItems);if(!window.mw||!mw.Api)return Promise.resolve([]);var api=new mw.Api();return api.get({action:'query',prop:'revisions',titles:'Module:Item/data',rvprop:'content',rvslots:'main',format:'json',formatversion:2}).then(function(r){var pg=r.query&&r.query.pages&&r.query.pages[0],rv=pg&&pg.revisions&&pg.revisions[0],src=rv&&(rv.slots&&rv.slots.main&&(rv.slots.main.content||rv.slots.main['*'])||rv.content||rv['*']);if(typeof src!=='string')throw new Error('Не удалось прочитать Module:Item/data');traderItems=parseLuaCatalog(src);traderCatalogReady=true;traderInventory=normalizeTraderInventory(traderInventory);syncTraderInventory();renderTraderList();renderTraderCatalog();renderQuestEditor();return traderItems;}).catch(function(e){traderHint.textContent='Не удалось загрузить базу предметов: '+(e.message||e)+'. Можно сохранить позиции вручную через JSON.';return [];});}
  function traderCategoryFor(item){
    var c=String(item.category||'').trim().toUpperCase().replace(/[\s-]+/g,'_');
    var t=String(item.type||'').trim().toUpperCase().replace(/[\s-]+/g,'_');
    var values=[c,t];
    if(values.indexOf('MEDICAL')!==-1||values.indexOf('MEDICINE')!==-1)return 'medical';
    if(values.indexOf('WEAPON')!==-1||values.indexOf('WEAPONS')!==-1||values.indexOf('GUN')!==-1)return 'weapons';
    if(values.indexOf('AMMO')!==-1||values.indexOf('AMMUNITION')!==-1)return 'ammunition';
    if(values.indexOf('OUTFIT')!==-1||values.indexOf('OUTFITS')!==-1||values.indexOf('HELMET')!==-1||values.indexOf('ARMOUR')!==-1||values.indexOf('ARMOR')!==-1)return 'armour';
    if(values.indexOf('DETECTOR')!==-1)return 'detectors';
    if(values.indexOf('ARTIFACT')!==-1||values.indexOf('ARTIFACTS')!==-1||values.indexOf('ARTEFACT')!==-1||values.indexOf('ARTEFACTS')!==-1)return 'artifacts';
    if(values.indexOf('ADDON')!==-1||values.indexOf('MODULE')!==-1||values.indexOf('ATTACHMENT')!==-1)return 'modules';
    if(values.indexOf('CONSUMABLE')!==-1||values.indexOf('CONSUMABLES')!==-1||values.indexOf('SUPPLY')!==-1||values.indexOf('SUPPLIES')!==-1)return 'supplies';
    if(values.indexOf('QUEST_ITEM')!==-1||values.indexOf('OTHER')!==-1||values.indexOf('GADGET')!==-1)return 'other';
    return 'other';
  }

  function markerInventoryCategoryFor(item){return String(item&&item.category||'').trim().toUpperCase();}

  function renderTraderCatalog(){
    var q=normalizeMarkerItemName(traderSearch.value),selectedCategory=String(traderCategory.value||'other');traderCatalog.innerHTML='';
    var found=traderItems.filter(function(x){
      var searchable=normalizeMarkerItemName([x.name,x.id,x.category,x.type].concat(Array.isArray(x.aliases)?x.aliases:[]).join(' '));
      return (!q?traderCategoryFor(x)===selectedCategory:true)&&(!q||searchable.indexOf(q)!==-1);
    }).slice(0,100);
    found.forEach(function(item){
      var b=makeEl('button','hcm-trader-catalog-item');b.type='button';var im=document.createElement('img');im.alt='';
      if(item.icon){im.src=iconFileUrl(item.icon);im.onerror=function(){im.style.visibility='hidden';};}else{im.style.visibility='hidden';}
      b.appendChild(im);b.appendChild(makeEl('strong','',item.name));b.appendChild(makeEl('small','',item.basePrice?item.basePrice.toLocaleString('ru-RU')+' RU':'Цена не задана'));
      var isAdded=Object.keys(traderInventory).some(function(key){return (traderInventory[key]||[]).some(function(entry){return String(entry.itemId||entry.id)===String(item.id);});});
      if(isAdded)b.classList.add('is-added');b.addEventListener('click',function(){toggleTraderItem(item);});traderCatalog.appendChild(b);
    });
    if(!found.length)traderCatalog.appendChild(makeEl('div','hcm-npc-empty','Предметы не найдены.'));
  }
  function findTraderCatalogItem(entry){return resolveMarkerInventoryItem(entry);}
  function normalizeTraderInventory(inv){
    var keys=['weapons','ammunition','armour','medical','supplies','detectors','artifacts','modules','other'];
    var out={};keys.forEach(function(k){out[k]=[];});
    Object.keys(inv||{}).forEach(function(k){
      if(!Array.isArray(inv[k]))return;
      inv[k].forEach(function(it){
        if(!it||typeof it!=='object')return;
        var found=findTraderCatalogItem(it),target=found?traderCategoryFor(found):(out[k]?k:'other');
        if(!out[target])target='other';
        var compact=compactItemReference(it,'trader');if(!compact)return;
        if(found)compact.itemId=found.id;
        out[target].push(compact);
      });
    });
    return out;
  }
  function toggleTraderItem(item){if(!item)return;var key=traderCategoryFor(item),list=traderInventory[key]||(traderInventory[key]=[]),index=list.findIndex(function(x){return String(x.itemId||x.id)===String(item.id);});if(index!==-1)list.splice(index,1);else list.push({itemId:item.id,spawnChance:1,quantity:1,markupMin:1,markupMax:1});renderTraderList();renderTraderCatalog();}
  function renderTraderList(){traderList.innerHTML='';var total=0;Object.keys(traderInventory).forEach(function(key){(traderInventory[key]||[]).forEach(function(item,index){total++;var resolved=findTraderCatalogItem(item),displayName=resolved&&resolved.name||item.name||item.itemId||'Предмет',image=resolved&&resolved.icon||item.image||'';var row=makeEl('div','hcm-trader-row');var im=document.createElement('img');if(image)im.src=iconFileUrl(image);row.appendChild(im);row.appendChild(makeEl('strong','',displayName));function numberInput(v,title,step,cb){var x=document.createElement('input');x.type='number';x.value=String(v);x.step=step;x.title=title;x.setAttribute('aria-label',title);x.addEventListener('change',function(){cb(Number(x.value));});row.appendChild(x);}numberInput(item.spawnChance,'Шанс 0–1','0.05',function(v){item.spawnChance=Math.max(0,Math.min(1,isFinite(v)?v:1));});numberInput(item.markupMin,'Наценка мин.','0.05',function(v){item.markupMin=Math.max(0,isFinite(v)?v:1);if(item.markupMax<item.markupMin)item.markupMax=item.markupMin;renderTraderList();});numberInput(item.markupMax,'Наценка макс.','0.05',function(v){item.markupMax=Math.max(item.markupMin,isFinite(v)?v:item.markupMin);});numberInput(item.quantity,'Количество','1',function(v){item.quantity=Math.max(1,Math.floor(isFinite(v)?v:1));});var rm=makeEl('button','','×');rm.type='button';rm.title='Удалить предмет';rm.addEventListener('click',function(){traderInventory[key].splice(index,1);renderTraderList();renderTraderCatalog();});row.appendChild(rm);traderList.appendChild(row);});});traderCount.textContent=total+' позиций';}
  function syncTraderInventory(){traderInventory=normalizeTraderInventory(traderInventory);npcInventoryField.control.value=JSON.stringify(traderInventory,null,2);}
  traderSearch.addEventListener('input',renderTraderCatalog);traderCategory.addEventListener('change',renderTraderCatalog);
  npcInventoryField.control.placeholder='{"weapons":[],"medical":[],"supplies":[]}';
  var npcQuestsField=field('Задания NPC (JSON)','textarea','');npcQuestsField.control.placeholder='[]';npcQuestsField.wrap.style.display='none';
  var questEditor=makeEl('section','hcm-quest-editor');
  var questHead=makeEl('div','hcm-quest-editor-head');
  questHead.appendChild(makeEl('strong','','МЕНЕДЖЕР ЗАДАНИЙ ПЕРСОНАЖА'));
  var questAdd=makeEl('button','hcm-edit-btn is-active','+ СОЗДАТЬ ЗАДАНИЕ');questAdd.type='button';questHead.appendChild(questAdd);questEditor.appendChild(questHead);
  var questWorkspace=makeEl('div','hcm-quest-workspace');
  var questNav=makeEl('div','hcm-quest-nav');var questDetail=makeEl('div','hcm-quest-detail');
  questWorkspace.appendChild(questNav);questWorkspace.appendChild(questDetail);questEditor.appendChild(questWorkspace);
  var questDraft=[],selectedQuestIndex=-1;
  function questStatusLabel(status){return ({available:'Доступно',active:'Активно',completed:'Выполнено',locked:'Заблокировано','Доступно':'Доступно','Активно':'Активно','Выполнено':'Выполнено','Заблокировано':'Заблокировано'})[status]||String(status||'Доступно');}
  function renderQuestEditor(){
    if(selectedQuestIndex>=questDraft.length)selectedQuestIndex=questDraft.length-1;
    questNav.innerHTML='';questDetail.innerHTML='';
    if(!questDraft.length){selectedQuestIndex=-1;questNav.appendChild(makeEl('div','hcm-quest-nav-empty','У персонажа пока нет заданий. Создай первое задание кнопкой выше.'));questDetail.appendChild(makeEl('div','hcm-quest-detail-empty','Выбери задание слева или создай новое.'));npcQuestsField.control.value='[]';return;}
    if(selectedQuestIndex<0)selectedQuestIndex=0;
    questDraft.forEach(function(q,i){
      var item=makeEl('button','hcm-quest-nav-item'+(i===selectedQuestIndex?' is-active':''));item.type='button';
      var copy=makeEl('span');copy.appendChild(makeEl('strong','',q.title||('Задание '+(i+1))));copy.appendChild(makeEl('small','',String(q.description||'').replace(/\s+/g,' ').slice(0,68)||'Описание не заполнено'));
      item.appendChild(copy);item.appendChild(makeEl('em','',questStatusLabel(q.status)));item.addEventListener('click',function(){selectedQuestIndex=i;renderQuestEditor();});questNav.appendChild(item);
    });
    var q=questDraft[selectedQuestIndex];if(!q||typeof q!=='object')return;
    var top=makeEl('div','hcm-quest-detail-head');top.appendChild(makeEl('strong','','РЕДАКТИРОВАНИЕ · '+(selectedQuestIndex+1)));
    var tools=makeEl('div','hcm-quest-detail-tools');
    function tool(label,title,fn,disabled){var b=makeEl('button','hcm-edit-btn',label);b.type='button';b.title=title;b.disabled=!!disabled;b.addEventListener('click',fn);tools.appendChild(b);}
    tool('↑','Переместить выше',function(){if(selectedQuestIndex>0){var a=questDraft[selectedQuestIndex-1];questDraft[selectedQuestIndex-1]=questDraft[selectedQuestIndex];questDraft[selectedQuestIndex]=a;selectedQuestIndex--;renderQuestEditor();}},selectedQuestIndex===0);
    tool('↓','Переместить ниже',function(){if(selectedQuestIndex<questDraft.length-1){var a=questDraft[selectedQuestIndex+1];questDraft[selectedQuestIndex+1]=questDraft[selectedQuestIndex];questDraft[selectedQuestIndex]=a;selectedQuestIndex++;renderQuestEditor();}},selectedQuestIndex===questDraft.length-1);
    tool('КОПИЯ','Дублировать задание',function(){var copy=JSON.parse(JSON.stringify(q));copy.title=(copy.title||'Задание')+' — копия';questDraft.splice(selectedQuestIndex+1,0,copy);selectedQuestIndex++;renderQuestEditor();});
    tool('УДАЛИТЬ','Удалить задание',function(){if(!window.confirm('Удалить задание «'+(q.title||'Без названия')+'»?'))return;questDraft.splice(selectedQuestIndex,1);if(selectedQuestIndex>=questDraft.length)selectedQuestIndex=questDraft.length-1;renderQuestEditor();});
    top.appendChild(tools);questDetail.appendChild(top);
    var form=makeEl('div','hcm-quest-form');
    function qfield(key,label,value,tag,wide){var w=makeEl('label','hcm-quest-edit-field'+(wide?' hcm-quest-wide':''),label),elx=document.createElement(tag||'input');if(tag==='textarea')elx.rows=3;elx.value=value==null?'':value;elx.addEventListener('input',function(){q[key]=elx.value;if(key==='title'){var navItem=questNav.children[selectedQuestIndex];var strong=navItem&&navItem.querySelector('strong');if(strong)strong.textContent=elx.value||('Задание '+(selectedQuestIndex+1));}});w.appendChild(elx);form.appendChild(w);return elx;}
    qfield('title','НАЗВАНИЕ ЗАДАНИЯ',q.title,'input',true);
    qfield('description','ОПИСАНИЕ',q.description,'textarea',true);
    qfield('condition','УСЛОВИЯ / СПОСОБ ПОЛУЧЕНИЯ',q.condition,'textarea',true);
    var statusWrap=makeEl('label','hcm-quest-edit-field','СТАТУС'),statusSelect=document.createElement('select');
    [['available','Доступно'],['active','Активно'],['completed','Выполнено'],['locked','Заблокировано']].forEach(function(v){var o=document.createElement('option');o.value=v[0];o.textContent=v[1];statusSelect.appendChild(o);});
    var savedStatus=String(q.status||'available');if(!Array.prototype.some.call(statusSelect.options,function(o){return o.value===savedStatus;})){var legacyStatus=document.createElement('option');legacyStatus.value=savedStatus;legacyStatus.textContent=questStatusLabel(savedStatus);statusSelect.appendChild(legacyStatus);}statusSelect.value=savedStatus;statusSelect.addEventListener('change',function(){q.status=statusSelect.value;var navItem=questNav.children[selectedQuestIndex],em=navItem&&navItem.querySelector('em');if(em)em.textContent=questStatusLabel(q.status);});statusWrap.appendChild(statusSelect);form.appendChild(statusWrap);
    var iconWrap=makeEl('label','hcm-quest-edit-field','ИКОНКА ЗАДАНИЯ'),iconRow=makeEl('div','hcm-quest-icon-row'),iconInput=document.createElement('input');iconInput.type='text';iconInput.placeholder='Файл:Quest.png или URL';iconInput.value=q.icon||q.image||'';iconInput.addEventListener('input',function(){q.icon=iconInput.value;});
    var iconBrowse=makeEl('button','hcm-edit-btn','БИБЛИОТЕКА');iconBrowse.type='button';iconBrowse.addEventListener('click',function(){openIconPicker({get value(){return iconInput.value;},set value(v){iconInput.value=v;q.icon=v;}});});iconRow.appendChild(iconInput);iconRow.appendChild(iconBrowse);iconWrap.appendChild(iconRow);form.appendChild(iconWrap);
    var previewWrap=makeEl('label','hcm-quest-edit-field hcm-quest-wide','ПРЕВЬЮ ИЗОБРАЖЕНИЕ'),previewRow=makeEl('div','hcm-quest-icon-row'),previewInput=document.createElement('input');previewInput.type='text';previewInput.placeholder='Файл:Quest_preview.jpg или URL';previewInput.value=questPreviewImageValue(q);function syncQuestPreviewInput(){q.previewImage=String(previewInput.value||'').trim();npcQuestsField.control.value=JSON.stringify(compactQuestDraft(questDraft),null,2);}previewInput.addEventListener('input',syncQuestPreviewInput);previewInput.addEventListener('change',syncQuestPreviewInput);var previewBrowse=makeEl('button','hcm-edit-btn','БИБЛИОТЕКА');previewBrowse.type='button';previewBrowse.addEventListener('click',function(){openIconPicker({get value(){return previewInput.value;},set value(v){previewInput.value=v;syncQuestPreviewInput();},dispatchEvent:function(event){return previewInput.dispatchEvent(event);}});});previewRow.appendChild(previewInput);previewRow.appendChild(previewBrowse);previewWrap.appendChild(previewRow);form.appendChild(previewWrap);
    var rewardWrap=makeEl('div','hcm-quest-reward-panel');rewardWrap.appendChild(makeEl('strong','','НАГРАДА ЗА ЗАДАНИЕ'));
    if(!q.reward||typeof q.reward!=='object'||Array.isArray(q.reward))q.reward={items:[],money:0};if(!Array.isArray(q.reward.items))q.reward.items=[];
    var rewardControls=makeEl('div','hcm-quest-reward-controls'),rewardSearch=document.createElement('input'),rewardCategory=document.createElement('select');rewardSearch.type='search';rewardSearch.placeholder='Найти предмет в базе…';[['weapons','Оружие'],['ammunition','Боеприпасы'],['armour','Костюмы'],['medical','Медицина'],['supplies','Провизия'],['detectors','Детекторы'],['artifacts','Артефакты'],['modules','Оружейные модули'],['other','Прочее']].forEach(function(v){var o=document.createElement('option');o.value=v[0];o.textContent=v[1];rewardCategory.appendChild(o);});rewardControls.appendChild(rewardSearch);rewardControls.appendChild(rewardCategory);rewardWrap.appendChild(rewardControls);var rewardCatalog=makeEl('div','hcm-trader-catalog hcm-quest-reward-catalog');rewardWrap.appendChild(rewardCatalog);
    var rewardList=makeEl('div','hcm-quest-reward-list');q.reward.items.forEach(function(ri,riIndex){var resolvedReward=resolveMarkerInventoryItem(ri),row=makeEl('div','hcm-quest-reward-row'),im=document.createElement('img');im.alt='';var rewardImage=resolvedReward&&resolvedReward.icon||ri.image||'';if(rewardImage)im.src=iconFileUrl(rewardImage);row.appendChild(im);row.appendChild(makeEl('span','',resolvedReward&&resolvedReward.name||ri.name||ri.itemId||'Предмет'));var qty=document.createElement('input');qty.type='number';qty.min='1';qty.value=String(ri.quantity||1);qty.title='Количество';qty.addEventListener('change',function(){ri.quantity=Math.max(1,Number(qty.value)||1);});row.appendChild(qty);var rm=makeEl('button','hcm-edit-btn','×');rm.type='button';rm.title='Убрать награду';rm.addEventListener('click',function(){q.reward.items.splice(riIndex,1);renderQuestEditor();});row.appendChild(rm);rewardList.appendChild(row);});rewardWrap.appendChild(rewardList);
    function renderQuestRewardCatalog(){
      var query=normalizeMarkerItemName(rewardSearch.value),category=String(rewardCategory.value||'weapons');rewardCatalog.innerHTML='';
      var found=traderItems.filter(function(it){
        var searchable=normalizeMarkerItemName([it.name,it.id,it.category,it.type].concat(Array.isArray(it.aliases)?it.aliases:[]).join(' '));
        return (!query?traderCategoryFor(it)===category:true)&&(!query||searchable.indexOf(query)!==-1);
      }).slice(0,250);
      found.forEach(function(it){
        var card=makeEl('button','hcm-trader-catalog-item');card.type='button';var image=document.createElement('img');image.alt='';
        if(it.icon){image.src=iconFileUrl(it.icon);image.onerror=function(){image.style.visibility='hidden';};}else image.style.visibility='hidden';
        card.appendChild(image);card.appendChild(makeEl('strong','',it.name));card.appendChild(makeEl('small','',it.basePrice?it.basePrice.toLocaleString('ru-RU')+' RU':'Цена не задана'));
        var selected=q.reward.items.some(function(x){return String(x.itemId||x.id)===String(it.id);});if(selected)card.classList.add('is-added');
        card.addEventListener('click',function(){var index=q.reward.items.findIndex(function(x){return String(x.itemId||x.id)===String(it.id);});if(index!==-1)q.reward.items.splice(index,1);else q.reward.items.push({itemId:it.id,quantity:1});renderQuestEditor();});
        rewardCatalog.appendChild(card);
      });
      if(!found.length)rewardCatalog.appendChild(makeEl('div','hcm-npc-empty','Предметы не найдены.'));
    }
    rewardSearch.addEventListener('input',renderQuestRewardCatalog);rewardCategory.addEventListener('change',renderQuestRewardCatalog);renderQuestRewardCatalog();
    var money=document.createElement('input');money.type='number';money.min='0';money.placeholder='Денежная награда, RU';money.value=String(q.reward.money||0);money.className='hcm-quest-money';money.addEventListener('change',function(){q.reward.money=Math.max(0,Number(money.value)||0);});rewardWrap.appendChild(money);form.appendChild(rewardWrap);
    questDetail.appendChild(form);npcQuestsField.control.value=JSON.stringify(compactQuestDraft(questDraft),null,2);
  }
  questAdd.addEventListener('click',function(){questDraft.push({title:'Новое задание',description:'',condition:'',status:'available',reward:{items:[],money:0}});selectedQuestIndex=questDraft.length-1;renderQuestEditor();});

  var coords=makeEl('div','hcm-editor-coords'),xField=field('Координата X','input',''),yField=field('Координата Y','input','');
  var inspector=makeEl('section','hcm-marker-inspector');inspector.hidden=true;var inspectorHead=makeEl('div','hcm-inspector-head');inspectorHead.appendChild(makeEl('strong','','СВОЙСТВА МЕТКИ'));var inspectorClose=makeEl('button','hcm-inspector-close','×');inspectorClose.type='button';inspectorHead.appendChild(inspectorClose);inspector.appendChild(inspectorHead);
  var fieldsRow=makeEl('div','hcm-editor-fields');[titleField,categoryField,supplyProfileField,descriptionField,fullDescriptionField,questMetaField,taskIconField,signalAudioField,codeField,linkField,imageField,rolePreset,locationPreset,affiliationPreset,npcInventoryField,npcQuestsField].forEach(function(f){fieldsRow.appendChild(f.wrap);});var notesSection=makeEl('div','hcm-inspector-section-title hcm-notes-section-title','ДАННЫЕ ЗАПИСКИ');notesSection.hidden=true;fieldsRow.appendChild(notesSection);[noteSenderField,noteSenderImageField,noteRecipientField,noteDateField,noteTimeField,noteLocationField,noteImageField,noteTextField].forEach(function(f){f.wrap.style.display='none';fieldsRow.appendChild(f.wrap);});var noteStatus=makeEl('div','hcm-editor-note-status','');noteStatus.hidden=true;fieldsRow.appendChild(noteStatus);npcRolesField.wrap.style.display='none';npcLocationField.wrap.style.display='none';npcAffiliationField.wrap.style.display='none';supplyProfileField.wrap.style.display='none';fieldsRow.insertBefore(markerInventoryEditor,npcInventoryField.wrap.nextSibling);coords.appendChild(xField.wrap);coords.appendChild(yField.wrap);var generalSection=makeEl('div','hcm-inspector-section-title','ОБЩИЕ ДАННЫЕ');fieldsRow.insertBefore(generalSection,titleField.wrap);var npcSection=makeEl('div','hcm-inspector-section-title hcm-npc-section-title','ПАРАМЕТРЫ ПЕРСОНАЖА');fieldsRow.insertBefore(npcSection,rolePreset.wrap);var locationSection=makeEl('div','hcm-inspector-section-title','РАСПОЛОЖЕНИЕ НА КАРТЕ');fieldsRow.appendChild(locationSection);fieldsRow.appendChild(coords);inspector.appendChild(fieldsRow);
  function dedupeGeneralDataHeadings(){var seen=false;Array.prototype.slice.call(inspector.querySelectorAll('.hcm-inspector-section-title')).forEach(function(node){if(String(node.textContent||'').trim().toLocaleUpperCase('ru-RU')!=='ОБЩИЕ ДАННЫЕ')return;if(seen)node.remove();else seen=true;});}
  dedupeGeneralDataHeadings();
  if(!document.getElementById('xrmpe-editor-notes-fields-styles')){var notesEditorStyle=document.createElement('style');notesEditorStyle.id='xrmpe-editor-notes-fields-styles';notesEditorStyle.textContent=`
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-notes-section-title{grid-column:1/-1!important;margin-top:8px!important}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-note-status{grid-column:1/-1!important;color:#a8b1aa;font-size:10px;line-height:1.45;padding:4px 0}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-note-text-field{grid-column:1/-1!important}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-field textarea{min-height:96px;resize:vertical}
.xrmpe-winter-map-v2 .hcm-marker-inspector .hcm-editor-field button.hcm-edit-btn{margin-top:5px}
`; (document.head||document.documentElement).appendChild(notesEditorStyle);}
  var characterManagerButton=makeEl('button','hcm-edit-btn is-active hcm-character-manager-open','НАСТРОЙКА АССОРТИМЕНТА И ЗАДАНИЙ');characterManagerButton.type='button';characterManagerButton.hidden=true;fieldsRow.insertBefore(characterManagerButton,npcSection.nextSibling);
  var characterManager=makeEl('section','hcm-character-manager');characterManager.hidden=true;characterManager.style.display='none';
  var characterManagerHead=makeEl('div','hcm-character-manager-head');characterManagerHead.appendChild(makeEl('strong','','НАСТРОЙКА АССОРТИМЕНТА И ЗАДАНИЙ'));var characterManagerClose=makeEl('button','hcm-inspector-close','×');characterManagerClose.type='button';characterManagerHead.appendChild(characterManagerClose);characterManager.appendChild(characterManagerHead);
  var characterManagerContent=makeEl('div','xrmpe-winter-map-v2 hcm-character-manager-content');var characterManagerTabs=makeEl('div','hcm-character-manager-tabs'),traderTab=makeEl('button','is-active','ТОРГОВЫЙ АССОРТИМЕНТ'),questTab=makeEl('button','','ЗАДАНИЯ ПЕРСОНАЖА');traderTab.type=questTab.type='button';characterManagerTabs.appendChild(traderTab);characterManagerTabs.appendChild(questTab);characterManagerContent.appendChild(characterManagerTabs);
  var traderPane=makeEl('div','hcm-character-manager-pane is-active'),questPane=makeEl('div','hcm-character-manager-pane hcm-quest-pane');questPane.hidden=true;questPane.style.display='none';traderPane.appendChild(traderEditor);questPane.appendChild(questEditor);characterManagerContent.appendChild(traderPane);characterManagerContent.appendChild(questPane);characterManager.appendChild(characterManagerContent);document.body.appendChild(characterManager);
  var characterManagerOpen=false;
  var characterManagerActiveTab='trader';
  function setCharacterManagerTab(which){
    characterManagerActiveTab=which==='quests'?'quests':'trader';
    var isTrader=characterManagerActiveTab==='trader';
    characterManagerTabs.hidden=false;characterManagerTabs.style.setProperty('display','flex','important');
    traderPane.hidden=!isTrader;questPane.hidden=isTrader;
    traderPane.style.setProperty('display',isTrader?'block':'none','important');
    questPane.style.setProperty('display',isTrader?'none':'block','important');
    traderEditor.hidden=false;questEditor.hidden=false;
    traderEditor.style.setProperty('display','block','important');
    questEditor.style.setProperty('display','block','important');
    traderTab.classList.toggle('is-active',isTrader);questTab.classList.toggle('is-active',!isTrader);
    traderPane.classList.toggle('is-active',isTrader);questPane.classList.toggle('is-active',!isTrader);
  }
  function openCharacterManager(e){
    if(e){e.preventDefault();e.stopPropagation();}
    if(characterManagerButton.hidden||!fieldsRow.contains(characterManagerButton))return;
    characterManagerOpen=true;
    characterManager.hidden=false;characterManager.removeAttribute('hidden');
    characterManager.style.setProperty('display','flex','important');
    characterManagerContent.hidden=false;characterManagerContent.style.setProperty('display','flex','important');
    setCharacterManagerTab(characterManagerActiveTab);
    characterManager.setAttribute('aria-modal','true');characterManager.setAttribute('role','dialog');
  }
  function closeCharacterManager(){
    characterManagerOpen=false;
    characterManager.hidden=true;characterManager.setAttribute('hidden','');
    characterManager.style.setProperty('display','none','important');
  }
  /* Capture the button click before map/inspector handlers can intercept it. */
  document.addEventListener('click',function(e){
    var target=e.target&&e.target.closest?e.target.closest('.hcm-character-manager-open'):null;
    if(target===characterManagerButton){openCharacterManager(e);}
  },true);
  characterManagerClose.addEventListener('click',closeCharacterManager);traderTab.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setCharacterManagerTab('trader');});questTab.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setCharacterManagerTab('quests');});
  var npcLayout=makeEl('div','hcm-npc-layout');var npcLayoutActive=false;
  function setNpcLayout(active){
    if(active===npcLayoutActive)return;npcLayoutActive=active;
    if(active){
      generalSection.hidden=true;fullDescriptionField.wrap.style.display='none';
      [titleField.wrap,rolePreset.wrap,categoryField.wrap,locationPreset.wrap,imageField.wrap,linkField.wrap,npcStatusWrap,descriptionField.wrap,fullDescriptionField.wrap,affiliationPreset.wrap,characterManagerButton].forEach(function(node){npcLayout.appendChild(node);});
      fieldsRow.insertBefore(npcLayout,fieldsRow.querySelector('.hcm-npc-section-title').nextSibling);
      var titleLabel=titleField.wrap.querySelector('label'),categoryLabel=categoryField.wrap.querySelector('label'),imageLabel=imageField.wrap.querySelector('label'),groupLabel=affiliationPreset.wrap.querySelector('label');
      if(titleLabel)titleLabel.textContent='Имя персонажа';
      if(categoryLabel)categoryLabel.textContent='Категория метки';
      if(imageLabel)imageLabel.textContent='Иконка персонажа (URL / Файл)';
      if(groupLabel)groupLabel.textContent='Группировка';
    }else{
      generalSection.hidden=false;
      [titleField.wrap,categoryField.wrap,descriptionField.wrap,fullDescriptionField.wrap,taskIconField.wrap,codeField.wrap,linkField.wrap,imageField.wrap,rolePreset.wrap,locationPreset.wrap,affiliationPreset.wrap].forEach(function(node){fieldsRow.insertBefore(node,coords);});
      fieldsRow.insertBefore(linkField.wrap,codeField.wrap.nextSibling);
      fieldsRow.insertBefore(characterManagerButton,coords);
      npcLayout.remove();
      var titleLabel=titleField.wrap.querySelector('label'),categoryLabel=categoryField.wrap.querySelector('label'),imageLabel=imageField.wrap.querySelector('label'),groupLabel=affiliationPreset.wrap.querySelector('label');
      if(titleLabel)titleLabel.textContent='Название';
      if(categoryLabel)categoryLabel.textContent='Категория';
      if(imageLabel)imageLabel.textContent='Изображение карточки (URL / Файл)';
      if(groupLabel)groupLabel.textContent='Принадлежность';
    }
  }
  var markerMeta=makeEl('div','hcm-inspector-meta');var markerIdLabel=makeEl('span','','ID: —');var markerIconPreview=makeEl('img','hcm-inspector-icon');markerIconPreview.alt='Иконка категории';markerMeta.appendChild(markerIconPreview);markerMeta.appendChild(markerIdLabel);inspector.insertBefore(markerMeta,fieldsRow);
  var iconPickerBackdrop=makeEl('div','hcm-icon-picker-backdrop');iconPickerBackdrop.hidden=true;
  var iconPicker=makeEl('section','hcm-icon-picker');iconPicker.hidden=false;iconPicker.setAttribute('role','dialog');iconPicker.setAttribute('aria-modal','true');iconPicker.setAttribute('aria-label','Библиотека иконок Fandom');
  var iconHead=makeEl('div','hcm-icon-picker-head');iconHead.appendChild(makeEl('strong','','БИБЛИОТЕКА ИКОНОК FANDOM'));var iconClose=makeEl('button','hcm-inspector-close','×');iconClose.type='button';iconHead.appendChild(iconClose);iconPicker.appendChild(iconHead);
  var iconSearch=makeEl('div','hcm-icon-picker-search');var iconQuery=document.createElement('input');iconQuery.type='search';iconQuery.placeholder='Поиск изображений Wiki по имени файла, например Camp';var iconSearchBtn=makeEl('button','hcm-edit-btn is-active','НАЙТИ');iconSearchBtn.type='button';iconSearch.appendChild(iconQuery);iconSearch.appendChild(iconSearchBtn);iconPicker.appendChild(iconSearch);
  var iconResults=makeEl('div','hcm-icon-picker-results');iconPicker.appendChild(iconResults);
  var iconHint=makeEl('div','hcm-icon-picker-hint','Выбери файл из результатов. Будут показаны найденные файлы Fandom и иконки, уже используемые категориями.');iconPicker.appendChild(iconHint);
  iconPickerBackdrop.appendChild(iconPicker);document.body.appendChild(iconPickerBackdrop);
  var iconTargetInput=null,iconReturnToInspector=false,iconReturnToCategoryManager=false;
  function closeIconPicker(restoreOwner){
    iconPicker.hidden=true;iconPickerBackdrop.hidden=true;
    if(restoreOwner!==false){
      if(iconReturnToInspector)inspector.hidden=false;
      if(iconReturnToCategoryManager)categoryManager.hidden=false;
    }
    iconReturnToInspector=false;iconReturnToCategoryManager=false;
  }
  function showIconPicker(){iconPickerBackdrop.hidden=false;iconPicker.hidden=false;}
  iconPicker.addEventListener('pointerdown',function(e){e.stopPropagation();});
  iconPickerBackdrop.addEventListener('pointerdown',function(e){if(e.target===iconPickerBackdrop)closeIconPicker(true);});
  var categoryManager=makeEl('section','hcm-category-manager');categoryManager.hidden=true;var cmHead=makeEl('div','hcm-category-manager-head');cmHead.appendChild(makeEl('strong','','УПРАВЛЕНИЕ КАТЕГОРИЯМИ'));var cmClose=makeEl('button','hcm-inspector-close','×');cmClose.type='button';cmHead.appendChild(cmClose);categoryManager.appendChild(cmHead);var cmIntro=makeEl('p','','Изменения каталога применяются ко всем картам и сохраняются в MediaWiki:Map.js. Можно менять ID, название, иконку и размер (20–80 px).');cmIntro.style.cssText='color:#aaa;font-size:11px;line-height:1.5';categoryManager.appendChild(cmIntro);var cmList=makeEl('div','hcm-category-list');categoryManager.appendChild(cmList);var cmActions=makeEl('div','hcm-category-manager-actions');var cmAdd=makeEl('button','hcm-edit-btn is-active','+ ДОБАВИТЬ СТРОКУ');cmAdd.type='button';var cmApply=makeEl('button','hcm-edit-btn','ПРИМЕНИТЬ ИЗМЕНЕНИЯ');cmApply.type='button';cmActions.appendChild(cmAdd);cmActions.appendChild(cmApply);categoryManager.appendChild(cmActions);
  var bulk=makeEl('div','hcm-bulk-tools');var bulkCount=makeEl('span','','Выбрано: 0');bulkCount.style.cssText='color:#d6a584;font-size:11px;font-weight:700';var bulkCategory=document.createElement('select');bulkCategory.className='hcm-edit-btn';bulkCategory.setAttribute('aria-label','Перенести выбранные метки в категорию');var bulkMove=makeEl('button','hcm-edit-btn','ПЕРЕНЕСТИ В КАТЕГОРИЮ');bulkMove.type='button';var bulkDuplicate=makeEl('button','hcm-edit-btn','КЛОНИРОВАТЬ / ДУБЛИРОВАТЬ');bulkDuplicate.type='button';var bulkDelete=makeEl('button','hcm-edit-btn','УДАЛИТЬ ВЫБРАННЫЕ');bulkDelete.type='button';[bulkCount,bulkCategory,bulkMove,bulkDuplicate,bulkDelete].forEach(function(n){bulk.appendChild(n);});
  var actions=makeEl('div','hcm-inspector-actions'),apply=makeEl('button','hcm-edit-btn is-active','ПРИМЕНИТЬ'),cloneNpc=makeEl('button','hcm-edit-btn is-active','КЛОНИРОВАТЬ ПЕРСОНАЖА'),del=makeEl('button','hcm-edit-btn','УДАЛИТЬ МЕТКУ');apply.type=cloneNpc.type=del.type='button';cloneNpc.hidden=true;actions.appendChild(apply);actions.appendChild(cloneNpc);actions.appendChild(del);inspector.appendChild(actions);
  var areaInspector=makeEl('section','hcm-area-inspector');areaInspector.hidden=true;
  var areaInspectorHead=makeEl('div','hcm-area-inspector-head');areaInspectorHead.appendChild(makeEl('strong','','СВОЙСТВА ОБЛАСТИ'));
  var areaInspectorClose=makeEl('button','hcm-inspector-close','×');areaInspectorClose.type='button';areaInspectorHead.appendChild(areaInspectorClose);areaInspector.appendChild(areaInspectorHead);
  var areaFields=makeEl('div','hcm-area-fields');
  function areaField(label,type,value){var wrap=makeEl('label','',label),input=document.createElement('input');input.type=type;input.value=value;wrap.appendChild(input);areaFields.appendChild(wrap);return input;}
  function areaSelect(label,items,value){var wrap=makeEl('label','',label),select=document.createElement('select');items.forEach(function(item){var opt=document.createElement('option');opt.value=item[0];opt.textContent=item[1];select.appendChild(opt);});select.value=value;wrap.appendChild(select);areaFields.appendChild(wrap);return select;}
  var areaNameField=areaField('НАЗВАНИЕ','text','');
  var areaShapeField=areaSelect('ФОРМА',[['polygon','Многоугольник'],['circle','Круг'],['ellipse','Эллипс'],['rect','Прямоугольник']],'polygon');
  var areaStrokeField=areaField('ЦВЕТ ОБВОДКИ','color','#d6a584');
  var areaFillField=areaField('ЦВЕТ ЗАЛИВКИ','color','#bd966c');
  var areaOpacityField=areaField('ПРОЗРАЧНОСТЬ ЗАЛИВКИ','number','0.16');areaOpacityField.min='0';areaOpacityField.max='1';areaOpacityField.step='0.01';
  var areaStrokeOpacityField=areaField('ПРОЗРАЧНОСТЬ ОБВОДКИ','number','1');areaStrokeOpacityField.min='0';areaStrokeOpacityField.max='1';areaStrokeOpacityField.step='0.01';
  var areaStrokeStyleField=areaSelect('ТИП ОБВОДКИ',[['solid','Сплошная'],['dashed','Пунктирная'],['dotted','Точечная'],['dashdot','Штрихпунктирная']],'solid');
  var areaStrokeWidthField=areaField('ТОЛЩИНА ОБВОДКИ','number','2');areaStrokeWidthField.min='0.5';areaStrokeWidthField.max='12';areaStrokeWidthField.step='0.5';
  var areaRadiusField=areaField('РАДИУС','number','40');areaRadiusField.min='1';areaRadiusField.max='2000';
  var areaRadiusXField=areaField('РАДИУС X','number','40');areaRadiusXField.min='1';areaRadiusXField.max='2000';
  var areaRadiusYField=areaField('РАДИУС Y','number','25');areaRadiusYField.min='1';areaRadiusYField.max='2000';
  var areaWidthField=areaField('ШИРИНА','number','80');areaWidthField.min='2';areaWidthField.max='4000';
  var areaHeightField=areaField('ВЫСОТА','number','50');areaHeightField.min='2';areaHeightField.max='4000';
  areaInspector.appendChild(areaFields);
  var areaActions=makeEl('div','hcm-area-actions'),areaApply=makeEl('button','hcm-edit-btn is-active','ПРИМЕНИТЬ'),areaDelete=makeEl('button','hcm-edit-btn','УДАЛИТЬ');areaApply.type=areaDelete.type='button';areaActions.appendChild(areaApply);areaActions.appendChild(areaDelete);areaInspector.appendChild(areaActions);
  document.body.appendChild(panel);document.body.appendChild(bulk);viewport.appendChild(inspector);viewport.appendChild(categoryManager);viewport.appendChild(areaInspector);
  var editing=null,editingLinkWasObject=false,editingLinkLabel='';
  var panelDrag=null;var panelWasDragged=false;
  function placeToolbar(where){
    var search=viewport.querySelector('.hcm-search-wrap'),sr=search&&search.getBoundingClientRect();
    panel.style.position='fixed';panel.style.transform='none';
    panel.style.left='auto';panel.style.right='auto';panel.style.top='auto';panel.style.bottom='auto';
    if(where==='search'){
      var top=sr?Math.min(window.innerHeight-panel.offsetHeight-8,sr.bottom+10):64;
      panel.style.left=Math.max(8,(window.innerWidth-panel.offsetWidth)/2)+'px';
      panel.style.top=Math.max(8,top)+'px';
    }else{panel.style.right='14px';panel.style.bottom='14px';}
  }
  function placeBulkTools(){
    if(!bulk.classList.contains('is-visible'))return;
    var anchor=panel&&!panel.hidden?panel:viewport.querySelector('.hcm-search-wrap');
    var r=anchor&&anchor.getBoundingClientRect();
    var top=r?r.bottom+8:72;
    bulk.style.left='50%';bulk.style.right='auto';bulk.style.top=Math.max(8,Math.min(window.innerHeight-bulk.offsetHeight-8,top))+'px';bulk.style.bottom='auto';bulk.style.transform='translateX(-50%)';
  }
  function placeInspector(marker){
    var vr=viewport.getBoundingClientRect(),w=inspector.offsetWidth||680,h=inspector.offsetHeight||520;
    var left=Math.max(8,(vr.width-w)/2),top=Math.max(8,(vr.height-h)/2);
    inspector.style.left=left+'px';inspector.style.top=top+'px';inspector.style.right='auto';inspector.style.bottom='auto';
  }
  function data(){return ctx.getData();}
  function cats(){return ctx.getCategories();}
  function markers(){return ctx.getMarkers();}
  var categoryBaseline=JSON.stringify(cats());
  function refreshCategorySelect(){categoryField.control.innerHTML='';cats().forEach(function(c){var option=document.createElement('option');option.value=String(c.id);option.textContent=c.name||String(c.id);categoryField.control.appendChild(option);});updateLinkFieldLabel();}
  var NPC_CATEGORY_IDS=['trader','mechanic','medic','guide','quest_nps','character'];
  var TRADER_CATEGORY_IDS=['trader','mechanic','medic','quest_nps'];
  function npcRoleList(){return String(npcRolesField.control.value||'').split(',').map(function(x){return x.trim().toLowerCase();}).filter(Boolean);}
  function isNpcCategory(id){return NPC_CATEGORY_IDS.indexOf(String(id||''))!==-1;}
  function isTraderCategory(id){return TRADER_CATEGORY_IDS.indexOf(String(id||''))!==-1||rolePreset.control.value==='trader'||npcRoleList().indexOf('trader')!==-1;}
  function isQuestGiver(id){return String(id||'')==='quest_nps'||rolePreset.control.value==='quest_giver'||npcRoleList().indexOf('quest_giver')!==-1;}
    function updateLinkFieldLabel(){var chosen=cats().find(function(c){return String(c.id)===String(categoryField.control.value);}),name=String(chosen&&chosen.name||''),id=String(chosen&&chosen.id||''),npcCategory=isNpcCategory(id),noteCategory=isNoteCategory(id),anomalyCategory=isAnomalyInventoryCategory(id),isTask=!npcCategory&&(id==='quest'||id==='signal'||id==='event'||/задан|квест|сигнал|событи/i.test(name)),isSupplyCrate=id==='supply_crate',codeCategoryIds=['code_lock','safes','gun','gun_unique','weapon_attachments','armour','loot_drop','artifact','blueprints'],showCodeField=codeCategoryIds.indexOf(id)!==-1;var label=linkField.wrap.querySelector('label'),imageLabel=imageField.wrap.querySelector('label'),descriptionLabel=descriptionField.wrap.querySelector('label');if(label)label.textContent=isTask?'Страница задания на Wiki':'Ссылка на Wiki / объект';if(imageLabel)imageLabel.textContent=npcCategory?'Иконка персонажа (URL / Файл)':(anomalyCategory?'Скриншот аномалии (URL / Файл)':'Изображение карточки (URL / Файл)');if(descriptionLabel)descriptionLabel.textContent='Краткое описание (для Hover)';var fullDescriptionLabel=fullDescriptionField.wrap.querySelector('label');if(fullDescriptionLabel)fullDescriptionLabel.textContent='Полное описание (для контейнеров)';imageField.control.setAttribute('aria-label',npcCategory?'Иконка персонажа':(anomalyCategory?'Скриншот аномалии':'Изображение карточки метки'));imageField.control.placeholder=npcCategory?'Файл:Имя_персонажа.png или https://…':'https://… или Файл:Название.jpg';linkField.control.placeholder=isTask?'Название страницы задания или URL':'Название страницы Wiki или полный URL';questMetaField.wrap.style.display=isTask?'':'none';taskIconField.wrap.style.display=isTask?'':'none';codeField.wrap.style.display=showCodeField?'':'none';supplyProfileField.wrap.style.display=isSupplyCrate?'':'none';fullDescriptionField.wrap.style.display=supportsExpandedInventoryDescription(id)?'':'none';imageField.wrap.style.display=noteCategory?'none':'';linkField.wrap.style.display=noteCategory?'none':'';refreshInspectorSections(id);}

  function refreshInspectorSections(categoryId){var id=String(categoryId||categoryField.control.value||''),npc=isNpcCategory(id),noteCategory=isNoteCategory(id),signalCategory=isSignalCategory(id),dead=npc&&npcStatusSelect.value==='dead',anomalyInventory=isAnomalyInventoryCategory(id);signalAudioField.wrap.style.display=signalCategory?'':'none';notesSection.hidden=!noteCategory;notesSection.style.display=noteCategory?'':'none';[noteSenderField,noteSenderImageField,noteRecipientField,noteDateField,noteTimeField,noteLocationField,noteImageField,noteTextField].forEach(function(f){f.wrap.style.display=noteCategory?'':'none';});noteStatus.hidden=!noteCategory;noteStatus.style.display=noteCategory?'':'none';[rolePreset.wrap,locationPreset.wrap,affiliationPreset.wrap,npcStatusWrap].forEach(function(n){n.hidden=!npc;n.style.display=npc?'':'none';});var npcHeading=fieldsRow.querySelector('.hcm-npc-section-title');if(npcHeading){npcHeading.hidden=!npc;}setNpcLayout(npc);characterManagerButton.hidden=!npc;markerInventoryEditor.hidden=!(markerInventoryCategoryIds.indexOf(id)!==-1||dead);markerInventoryChanceEnabled=isChanceInventoryCategory(id);if(anomalyInventory)markerInventoryCategory.value='ARTIFACT';markerInventoryHead.firstChild.textContent=dead?'СОДЕРЖИМОЕ ТРУПА':(anomalyInventory?'АРТЕФАКТЫ АНОМАЛИИ':(markerInventoryChanceEnabled?'СОДЕРЖИМОЕ ТАЙНИКА':'ИНВЕНТАРЬ МЕТКИ'));markerInventoryHint.textContent=dead?'Выбери предметы, которые находятся в инвентаре мёртвого персонажа. Количество можно изменить ниже.':(anomalyInventory?'Добавь артефакты из базы и укажи для каждого шанс выпадения от 0 до 100%. Пустое значение означает, что шанс пока не установлен.':'Выбери предметы из базы. Для поддерживаемых категорий можно указать индивидуальный шанс от 0 до 100%. Пустое поле — шанс не задан.');renderMarkerInventoryList();if(anomalyInventory)renderMarkerInventoryCatalog();if(!characterManagerOpen){traderPane.hidden=true;questPane.hidden=true;traderEditor.hidden=false;questEditor.hidden=false;}}
  categoryField.control.addEventListener('change',updateLinkFieldLabel);
  categoryField.control.addEventListener('change',function(){if(!isNoteCategory(categoryField.control.value)){notesLoadingMarker=null;apply.disabled=false;}else if(editing)loadNoteFieldsForMarker(editing);});
  rolePreset.control.addEventListener('change',function(){refreshInspectorSections(categoryField.control.value);});
  function refreshBulkCategory(){bulkCategory.innerHTML='';cats().forEach(function(c){var o=document.createElement('option');o.value=String(c.id);o.textContent=c.name||String(c.id);bulkCategory.appendChild(o);});}
  function selectedMarkers(){return markers().filter(function(m){return !!state.selectedIds[String(m.id)];});}
  function paintSelection(){pinLayer.querySelectorAll('.hcm-pin').forEach(function(pin){pin.classList.toggle('is-editor-selected',!!state.selectedIds[String(pin.dataset.markerId)]);});var n=selectedMarkers().length;bulkCount.textContent='Выбрано: '+n;bulk.classList.toggle('is-visible',state.enabled&&state.multiSelect);placeBulkTools();bulkMove.disabled=bulkDuplicate.disabled=bulkDelete.disabled=n===0;}
  function iconFileUrl(value){
    var clean=String(value||'').replace(/^(Файл|File):/i,'').trim().replace(/ /g,'_');
    if(!clean)return '';
    try{if(window.mw&&mw.util&&mw.util.getUrl)return mw.util.getUrl('Special:FilePath/'+clean);}catch(e){}
    return '/wiki/Special:FilePath/'+encodeURIComponent(clean).replace(/%2F/gi,'/');
  }
  function renderIconOptions(items){
    iconResults.innerHTML='';
    if(!items.length){iconResults.appendChild(makeEl('div','','Ничего не найдено. Попробуй другое название файла.'));return;}
    items.forEach(function(item){
      var name=typeof item==='string'?item:item.name;
      var url=(typeof item==='string'?iconFileUrl(item):(item.url||iconFileUrl(name)));
      var option=makeEl('button','hcm-icon-option');option.type='button';
      var img=document.createElement('img');img.alt='';img.loading='lazy';img.src=url;
      img.onerror=function(){img.style.display='none';};
      var label=makeEl('span','',name);option.appendChild(img);option.appendChild(label);
      option.addEventListener('click',function(){if(iconTargetInput){iconTargetInput.value=/^(Файл:|File:)/i.test(name)?name:'Файл:'+name;try{iconTargetInput.dispatchEvent(new Event('input',{bubbles:true}));iconTargetInput.dispatchEvent(new Event('change',{bubbles:true}));}catch(ignore){}}closeIconPicker(true);});
      iconResults.appendChild(option);
    });
  }
  function openIconPicker(input){
    iconTargetInput=input;iconReturnToInspector=input===taskIconField.control||(!!(input&&input.nodeType)&&inspector.contains(input))||!!(editing&&(!input||!input.nodeType));iconReturnToCategoryManager=!!(input&&input.nodeType)&&categoryManager.contains(input);categoryManager.hidden=true;inspector.hidden=true;showIconPicker();
    var existing=[];cats().forEach(function(c){if(c.icon&&existing.indexOf(c.icon)===-1)existing.push(c.icon);});
    renderIconOptions(existing);
    iconHint.textContent=existing.length?'Показаны иконки, уже назначенные категориям. Введи часть имени файла для поиска непосредственно в библиотеке изображений Wiki.':'Введи часть имени файла и нажми «НАЙТИ», чтобы загрузить доступные изображения.';
    iconQuery.focus();
  }
  function searchFandomIcons(){
    var q=iconQuery.value.trim();
    if(!window.mw||!mw.Api){iconHint.textContent='MediaWiki API недоступен. Можно указать имя файла вручную.';return;}
    var api=new mw.Api();var params={action:'query',list:'allimages',ailimit:'max',aiprop:'url|size',format:'json'};
    if(q)params.aiprefix=q;
    iconHint.textContent='Поиск изображений в библиотеке Wiki…';iconSearchBtn.disabled=true;
    api.get(params).then(function(result){
      var files=result&&result.query&&result.query.allimages||[];
      var items=files.map(function(f){return {name:'Файл:'+f.name,url:f.url||iconFileUrl(f.name)};});
      renderIconOptions(items);
      iconHint.textContent='Найдено изображений Wiki: '+items.length+'. Нажми на изображение, чтобы назначить его метке.';
    }).catch(function(error){
      renderIconOptions([]);
      var message=error&&error.error&&error.error.info?error.error.info:(error&&error.message?error.message:'неизвестная ошибка');
      iconHint.textContent='Не удалось получить список файлов: '+message;
    }).finally(function(){iconSearchBtn.disabled=false;});
  }
  ['pointerdown','pointermove','pointerup','pointercancel','click','dblclick','wheel','touchstart','touchmove','touchend','mousedown','mouseup'].forEach(function(type){iconPicker.addEventListener(type,function(e){e.stopPropagation();},{passive:type==='touchmove'||type==='wheel'});});
  iconSearchBtn.addEventListener('click',searchFandomIcons);iconQuery.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();searchFandomIcons();}});iconClose.addEventListener('click',function(){closeIconPicker(true);});
  function renderCategoryManager(){cmList.innerHTML='';cats().forEach(function(c){var row=makeEl('div','hcm-category-row');var preview=document.createElement('img');preview.className='hcm-category-icon-preview';preview.alt='';preview.title='Иконка категории '+String(c.id);var updatePreview=function(){var src=iconFileUrl(icon.value);if(src){preview.src=src;preview.classList.remove('is-empty');preview.onerror=function(){preview.removeAttribute('src');preview.classList.add('is-empty');};}else{preview.removeAttribute('src');preview.classList.add('is-empty');}};var id=document.createElement('input');id.value=String(c.id);id.disabled=false;id.readOnly=false;id.tabIndex=0;id.setAttribute('aria-label','ID категории');var name=document.createElement('input');name.value=String(c.name||'');name.disabled=false;name.readOnly=false;name.tabIndex=0;name.setAttribute('aria-label','Название категории');var icon=document.createElement('input');icon.value=String(c.icon||'');icon.disabled=false;icon.readOnly=false;icon.tabIndex=0;icon.setAttribute('aria-label','Файл иконки');icon.addEventListener('input',updatePreview);updatePreview();var size=document.createElement('input');size.type='number';size.min='20';size.max='80';size.step='1';size.className='hcm-category-size';size.value=String(Number(c.iconSize)||35);size.setAttribute('aria-label','Размер иконки в пикселях');size.title='Размер иконки на карте, 20–80 px';var count=markers().filter(function(m){return String(m.categoryId)===String(c.id);}).length;var info=makeEl('span','',''+count+' меток');info.style.cssText='color:#aaa;font-size:10px;white-space:nowrap';var remove=makeEl('button','hcm-edit-btn','УДАЛИТЬ');remove.type='button';remove.addEventListener('click',function(){var current=cats().find(function(x){return x===c;});if(!current)return;if(cats().length<=1){window.alert('Нельзя удалить последнюю категорию.');return;}var used=markers().filter(function(m){return String(m.categoryId)===String(current.id);});var fallback=cats().find(function(x){return x!==current;});if(used.length){var target=window.prompt('В категории '+used.length+' меток. Введи ID категории, в которую их перенести:',String(fallback.id));if(target===null)return;var targetCat=cats().find(function(x){return String(x.id)===String(target.trim())&&x!==current;});if(!targetCat){window.alert('Категория назначения не найдена.');return;}if(!window.confirm('Перенести '+used.length+' меток в «'+targetCat.name+'» и удалить категорию «'+current.name+'»?'))return;snapshot();used.forEach(function(m){m.categoryId=targetCat.id;});}else{if(!window.confirm('Удалить категорию «'+current.name+'»?'))return;snapshot();}data().categories=data().categories.filter(function(x){return x!==current;});ctx.setData(data());renderCategoryManager();refreshCategorySelect();refreshBulkCategory();setDirty('Категория удалена');});var iconTools=makeEl('div','hcm-category-icon-tools');iconTools.appendChild(icon);var iconBrowse=makeEl('button','hcm-edit-btn','ИКОНКИ');iconBrowse.type='button';iconBrowse.addEventListener('click',function(){openIconPicker(icon);});iconTools.appendChild(iconBrowse);row.appendChild(preview);row.appendChild(id);row.appendChild(name);row.appendChild(iconTools);row.appendChild(size);row.appendChild(info);row.appendChild(remove);row._category=c;row._fields={id:id,name:name,icon:icon,size:size,preview:preview};cmList.appendChild(row);});}
  function toggleSelection(marker){var id=String(marker.id);if(state.selectedIds[id])delete state.selectedIds[id];else state.selectedIds[id]=true;paintSelection();}
  function clearSelection(){state.selectedIds={};paintSelection();}
  function setDirty(message){state.dirty=true;save.disabled=false;status.textContent=message||'Есть несохранённые изменения';}
  function snapshot(){try{state.history.push(JSON.stringify(data()));if(state.history.length>60)state.history.shift();state.redo=[];undo.disabled=false;redo.disabled=true;}catch(e){}}
  var selectedAreaId='',areaDrawing=false,areaDraft=[],areaDrag=null,selectedCampAreaId='',campAreaMode=false,circleMode=false,areaTarget='area';
  function areas(){if(!Array.isArray(data().areas))data().areas=[];return data().areas;}
  function campAreas(){if(!Array.isArray(data().campAreas))data().campAreas=[];return data().campAreas;}
  function syncCampAreaToMarker(marker){if(!marker||!Array.isArray(marker.position))return;campAreas().forEach(function(area){if(String(area.markerId)===String(marker.id)){var nx=Number(marker.position[0]),ny=Number(marker.position[1]),dx=nx-(Number(area.cx)||nx),dy=ny-(Number(area.cy)||ny);if(Array.isArray(area.points))area.points=area.points.map(function(pt){return [Number(pt[0])+dx,Number(pt[1])+dy];});area.cx=nx;area.cy=ny;}});if(ctx.renderCampAreas)ctx.renderCampAreas();}
  function refreshAreas(){ctx.renderAreas(selectedAreaId);}
  function refreshCampAreas(){if(ctx.renderCampAreas)ctx.renderCampAreas(selectedCampAreaId);}
  function stopAreaDrawing(){areaDrawing=false;circleMode=false;campAreaMode=false;root.classList.remove('hcm-area-drawing');areaDraft=[];ctx.setAreaDraft(null);areaFinish.hidden=true;areaCancel.hidden=true;areaBtn.classList.remove('is-active');circleBtn.classList.remove('is-active');campBgBtn.classList.remove('is-active');}
  function startAreaDrawing(){if(!state.enabled)return;inspector.hidden=true;categoryManager.hidden=true;areaInspector.hidden=true;stopAreaDrawing();areaDrawing=true;root.classList.add('hcm-area-drawing');areaDraft=[];ctx.setAreaDraft(areaDraft);areaFinish.hidden=false;areaCancel.hidden=false;areaBtn.classList.add('is-active');status.textContent='Ставь точки контура на карте';}
  function nextAreaId(){var max=areas().reduce(function(v,a){var n=Number(String(a.id).replace(/^area_/,''));return isFinite(n)?Math.max(v,n):v;},0);return 'area_'+(max+1);}
  function openAreaEditor(area){if(!area)return;areaTarget='area';selectedCampAreaId='';selectedAreaId=String(area.id);refreshCampAreas();areaNameField.value=String(area.name||'');areaShapeField.value=String(area.shape||'polygon');areaStrokeField.value=/^#[0-9a-f]{6}$/i.test(area.stroke||'')?area.stroke:'#d6a584';areaFillField.value=/^#[0-9a-f]{6}$/i.test(area.fill||'')?area.fill:'#bd966c';areaOpacityField.value=String(area.fillOpacity===undefined?.16:area.fillOpacity);areaStrokeOpacityField.value=String(area.strokeOpacity===undefined?1:area.strokeOpacity);areaStrokeStyleField.value=area.strokeStyle||'solid';areaStrokeWidthField.value=String(area.strokeWidth||2);areaRadiusField.value=String(area.radius||40);areaRadiusXField.value=String(area.radiusX||40);areaRadiusYField.value=String(area.radiusY||25);areaWidthField.value=String(area.width||80);areaHeightField.value=String(area.height||50);areaInspector.querySelector('.hcm-area-inspector-head strong').textContent='СВОЙСТВА ОБЛАСТИ';areaInspector.hidden=false;inspector.hidden=true;refreshAreas();}
  function openCampAreaEditor(area){if(!area)return;areaTarget='camp';selectedAreaId='';selectedCampAreaId=String(area.id);refreshAreas();areaNameField.value=String(area.name||'Фон лагеря');areaShapeField.value=String(area.shape||'circle');var yellow=String(area.type||'white')==='yellow';areaStrokeField.value=/^#[0-9a-f]{6}$/i.test(area.stroke||'')?area.stroke:(yellow?'#e7a425':'#f4f6ef');areaFillField.value=/^#[0-9a-f]{6}$/i.test(area.fill||'')?area.fill:(yellow?'#db971f':'#eef1eb');areaOpacityField.value=String(area.fillOpacity===undefined?(yellow?.24:.105):area.fillOpacity);areaStrokeOpacityField.value=String(area.strokeOpacity===undefined?(yellow?.94:.88):area.strokeOpacity);areaStrokeStyleField.value=area.strokeStyle||'solid';areaStrokeWidthField.value=String(area.strokeWidth||1.7);areaRadiusField.value=String(area.radius||34);areaRadiusXField.value=String(area.radiusX||area.radius||34);areaRadiusYField.value=String(area.radiusY||area.radius||34);areaWidthField.value=String(area.width||68);areaHeightField.value=String(area.height||68);areaInspector.querySelector('.hcm-area-inspector-head strong').textContent='ФОН ЛАГЕРЯ';areaInspector.hidden=false;inspector.hidden=true;refreshCampAreas();}
  function finishAreaDrawing(){if(!areaDrawing)return;if(areaDraft.length<3){window.alert('Для создания области нужно минимум три точки.');return;}snapshot();var area={id:nextAreaId(),name:'Новая область',shape:'polygon',points:areaDraft.map(function(pt){return [Math.round(pt[0]*100)/100,Math.round(pt[1]*100)/100];}),stroke:'#d6a584',fill:'#bd966c',fillOpacity:.16,strokeOpacity:1,strokeStyle:'solid',strokeWidth:2};areas().push(area);stopAreaDrawing();refreshAreas();openAreaEditor(area);setDirty('Область создана');}
  function createCircleAt(point){snapshot();var area={id:nextAreaId(),name:'Новая круглая область',shape:'circle',cx:point[0],cy:point[1],radius:40,stroke:'#d6a584',fill:'#bd966c',fillOpacity:.16,strokeOpacity:1,strokeStyle:'solid',strokeWidth:2};areas().push(area);circleMode=false;circleBtn.classList.remove('is-active');refreshAreas();openAreaEditor(area);setDirty('Круглая область создана');status.textContent='Круглая область создана';}
  function startCircleMode(){if(!state.enabled)return;stopAreaDrawing();circleMode=true;circleBtn.classList.add('is-active');status.textContent='Нажми на карту, чтобы разместить центр круга';}
  function startCampBackgroundMode(){if(!state.enabled)return;stopAreaDrawing();campAreaMode=true;campBgBtn.classList.add('is-active');status.textContent='Выбери метку лагеря на карте — под ней появится фон';}
  function createCampBackground(marker){if(!marker||!Array.isArray(marker.position))return;var max=campAreas().reduce(function(v,a){var n=Number(String(a.id).replace(/^camp_area_/,''));return isFinite(n)?Math.max(v,n):v;},0);var yellow=String(marker.id)==='1'||String(marker.id)==='5';var area={id:'camp_area_'+(max+1),markerId:String(marker.id),name:(marker.popup&&marker.popup.title)||marker.title||'Фон лагеря',type:yellow?'yellow':'white',shape:'circle',cx:Number(marker.position[0]),cy:Number(marker.position[1]),radius:34};snapshot();campAreas().push(area);stopAreaDrawing();refreshCampAreas();openCampAreaEditor(area);setDirty('Фон лагеря добавлен');}
  areaBtn.addEventListener('click',startAreaDrawing);circleBtn.addEventListener('click',startCircleMode);campBgBtn.addEventListener('click',startCampBackgroundMode);areaFinish.addEventListener('click',finishAreaDrawing);
  areaCancel.addEventListener('click',function(){stopAreaDrawing();status.textContent='Создание области отменено';});
  areaInspectorClose.addEventListener('click',function(){areaInspector.hidden=true;selectedAreaId='';selectedCampAreaId='';refreshAreas();refreshCampAreas();});
  areaApply.addEventListener('click',function(){
    var opacity=Number(areaOpacityField.value),strokeOpacity=Number(areaStrokeOpacityField.value),strokeWidth=Number(areaStrokeWidthField.value),shape=areaShapeField.value;
    if(!isFinite(opacity)||opacity<0||opacity>1||!isFinite(strokeOpacity)||strokeOpacity<0||strokeOpacity>1){window.alert('Прозрачность заливки и обводки должна быть от 0 до 1.');return;}
    if(!isFinite(strokeWidth)||strokeWidth<.5||strokeWidth>12){window.alert('Толщина обводки должна быть от 0.5 до 12 px.');return;}
    snapshot();
    if(areaTarget==='camp'){
      var camp=campAreas().find(function(a){return String(a.id)===selectedCampAreaId;});if(!camp)return;
      camp.name=areaNameField.value.trim()||'Фон лагеря';camp.shape=shape;camp.stroke=areaStrokeField.value;camp.fill=areaFillField.value;camp.fillOpacity=opacity;camp.strokeOpacity=strokeOpacity;camp.strokeStyle=areaStrokeStyleField.value;camp.strokeWidth=strokeWidth;
      camp.radius=Math.max(1,Number(areaRadiusField.value)||34);camp.radiusX=Math.max(1,Number(areaRadiusXField.value)||camp.radius);camp.radiusY=Math.max(1,Number(areaRadiusYField.value)||camp.radius);camp.width=Math.max(2,Number(areaWidthField.value)||camp.radius*2);camp.height=Math.max(2,Number(areaHeightField.value)||camp.radius*2);
      if(shape==='polygon'&&(!Array.isArray(camp.points)||camp.points.length<3)){var pcx=Number(camp.cx)||0,pcy=Number(camp.cy)||0,pr=Math.max(1,Number(camp.radius)||34);camp.points=[];for(var pi=0;pi<16;pi++){var pa=(Math.PI*2*pi/16);camp.points.push([pcx+Math.cos(pa)*pr,pcy+Math.sin(pa)*pr]);}}
      refreshCampAreas();setDirty('Фон лагеря обновлён');return;
    }
    var area=areas().find(function(a){return String(a.id)===selectedAreaId;});if(!area)return;
    if(shape!==area.shape){var pts=Array.isArray(area.points)?area.points:[];if(shape!=='polygon'){if(pts.length){area.cx=pts.reduce(function(v,pt){return v+Number(pt[0]);},0)/pts.length;area.cy=pts.reduce(function(v,pt){return v+Number(pt[1]);},0)/pts.length;}area.radius=Number(area.radius)||40;area.radiusX=Number(area.radiusX)||40;area.radiusY=Number(area.radiusY)||25;area.width=Number(area.width)||80;area.height=Number(area.height)||50;}else if(!Array.isArray(area.points)||area.points.length<3){var cx=Number(area.cx)||0,cy=Number(area.cy)||0,rx=Number(area.radiusX)||Number(area.radius)||40,ry=Number(area.radiusY)||Number(area.radius)||40;area.points=[[cx-rx,cy-ry],[cx+rx,cy-ry],[cx+rx,cy+ry],[cx-rx,cy+ry]];}}
    area.name=areaNameField.value.trim()||'Без названия';area.shape=shape;area.stroke=areaStrokeField.value;area.fill=areaFillField.value;area.fillOpacity=opacity;area.strokeOpacity=strokeOpacity;area.strokeStyle=areaStrokeStyleField.value;area.strokeWidth=strokeWidth;area.radius=Math.max(1,Number(areaRadiusField.value)||40);area.radiusX=Math.max(1,Number(areaRadiusXField.value)||40);area.radiusY=Math.max(1,Number(areaRadiusYField.value)||25);area.width=Math.max(2,Number(areaWidthField.value)||80);area.height=Math.max(2,Number(areaHeightField.value)||50);refreshAreas();setDirty('Параметры области обновлены');
  });
  areaDelete.addEventListener('click',function(){
    if(areaTarget==='camp'){var campId=selectedCampAreaId;if(!campId||!window.confirm('Удалить фон лагеря?'))return;snapshot();data().campAreas=campAreas().filter(function(a){return String(a.id)!==campId;});selectedCampAreaId='';areaInspector.hidden=true;refreshCampAreas();setDirty('Фон лагеря удалён');return;}
    var id=selectedAreaId;if(!id||!window.confirm('Удалить выбранную область?'))return;snapshot();data().areas=areas().filter(function(a){return String(a.id)!==id;});selectedAreaId='';areaInspector.hidden=true;refreshAreas();setDirty('Область удалена');
  });
  function beginAreaDrag(area,kind,ev,handle){
    ev.preventDefault();ev.stopPropagation();if(kind==='camp')openCampAreaEditor(area);else openAreaEditor(area);
    var point=ctx.mapPointFromClient(ev.clientX,ev.clientY),shape=String(area.shape||'polygon');
    areaDrag={area:area,kind:kind,mode:handle?'vertex':'move',index:handle?Number(handle.dataset.vertexIndex):-1,start:point,originalPoints:Array.isArray(area.points)?area.points.map(function(pt){return [Number(pt[0]),Number(pt[1])];}):null,originalCx:Number(area.cx)||0,originalCy:Number(area.cy)||0,pointerId:ev.pointerId,moved:false,snapshotted:false,shape:shape};
  }
  if(ctx.areaLayer){
    ctx.areaLayer.addEventListener('pointerdown',function(ev){if(!state.enabled||areaDrawing||circleMode||campAreaMode||ev.button!==0)return;var handle=ev.target.closest('.hcm-area-vertex'),node=ev.target.closest('.hcm-custom-area');if(!handle&&!node)return;var id=String((handle||node).dataset.areaId),area=areas().find(function(a){return String(a.id)===id;});if(area)beginAreaDrag(area,'area',ev,handle);});
    ctx.areaLayer.addEventListener('click',function(ev){if(!state.enabled||areaDrawing||circleMode||campAreaMode)return;var node=ev.target.closest('.hcm-custom-area');if(!node)return;ev.preventDefault();ev.stopPropagation();var area=areas().find(function(a){return String(a.id)===String(node.dataset.areaId);});if(area)openAreaEditor(area);});
  }
  if(ctx.campAreaLayer){
    ctx.campAreaLayer.addEventListener('pointerdown',function(ev){if(!state.enabled||areaDrawing||circleMode||campAreaMode||ev.button!==0)return;var handle=ev.target.closest('.hcm-camp-area-vertex'),node=ev.target.closest('.hcm-camp-area');if(!handle&&!node)return;var target=handle||node,area=campAreas().find(function(a){return String(a.id)===String(target.dataset.areaId);});if(area)beginAreaDrag(area,'camp',ev,handle);});
    ctx.campAreaLayer.addEventListener('click',function(ev){if(!state.enabled||areaDrawing||circleMode||campAreaMode)return;var node=ev.target.closest('.hcm-camp-area');if(!node)return;ev.preventDefault();ev.stopPropagation();var area=campAreas().find(function(a){return String(a.id)===String(node.dataset.areaId);});if(area)openCampAreaEditor(area);});
  }
  document.addEventListener('pointermove',function(ev){
    if(!areaDrag||ev.pointerId!==areaDrag.pointerId)return;var point=ctx.mapPointFromClient(ev.clientX,ev.clientY),dx=point[0]-areaDrag.start[0],dy=point[1]-areaDrag.start[1];if(Math.abs(dx)+Math.abs(dy)<.5)return;if(!areaDrag.snapshotted){snapshot();areaDrag.snapshotted=true;}areaDrag.moved=true;
    if(areaDrag.mode==='vertex'&&Array.isArray(areaDrag.area.points)){areaDrag.area.points[areaDrag.index]=[Math.max(0,Math.min(Number(data().mapBounds&&data().mapBounds[1]&&data().mapBounds[1][0])||1,areaDrag.originalPoints[areaDrag.index][0]+dx)),Math.max(0,Math.min(Number(data().mapBounds&&data().mapBounds[1]&&data().mapBounds[1][1])||1,areaDrag.originalPoints[areaDrag.index][1]+dy))];}
    else if(areaDrag.shape==='polygon'&&Array.isArray(areaDrag.originalPoints)){areaDrag.area.points=areaDrag.originalPoints.map(function(pt){return [Math.max(0,Math.min(Number(data().mapBounds&&data().mapBounds[1]&&data().mapBounds[1][0])||1,pt[0]+dx)),Math.max(0,Math.min(Number(data().mapBounds&&data().mapBounds[1]&&data().mapBounds[1][1])||1,pt[1]+dy))];});}
    else{areaDrag.area.cx=Math.max(0,Math.min(Number(data().mapBounds&&data().mapBounds[1]&&data().mapBounds[1][0])||1,areaDrag.originalCx+dx));areaDrag.area.cy=Math.max(0,Math.min(Number(data().mapBounds&&data().mapBounds[1]&&data().mapBounds[1][1])||1,areaDrag.originalCy+dy));}
    if(areaDrag.kind==='camp')refreshCampAreas();else refreshAreas();ev.preventDefault();
  },true);
  document.addEventListener('pointerup',function(ev){if(!areaDrag||ev.pointerId!==areaDrag.pointerId)return;var moved=areaDrag.moved,kind=areaDrag.kind;areaDrag=null;if(moved){setDirty(kind==='camp'?'Фон лагеря перемещён':'Область перемещена');if(kind==='camp')refreshCampAreas();else refreshAreas();}},true);
  document.addEventListener('pointercancel',function(ev){if(areaDrag&&ev.pointerId===areaDrag.pointerId){var kind=areaDrag.kind;areaDrag=null;if(kind==='camp')refreshCampAreas();else refreshAreas();}},true);
  function restore(snapshotText){var restored=JSON.parse(snapshotText);ctx.setData(restored);editing=null;selectedAreaId='';selectedCampAreaId='';areaTarget='area';areaInspector.hidden=true;ctx.renderAreas('');ctx.renderCampAreas();inspector.hidden=true;refreshCategorySelect();setDirty('Изменения восстановлены');}
  function undoAction(){if(!state.history.length)return;state.redo.push(JSON.stringify(data()));restore(state.history.pop());undo.disabled=!state.history.length;redo.disabled=false;}
  function redoAction(){if(!state.redo.length)return;state.history.push(JSON.stringify(data()));restore(state.redo.pop());undo.disabled=!state.history.length;redo.disabled=!state.redo.length;}
  function setMode(on){state.enabled=!!on;if(!state.enabled){resetPointerState();areaDrag=null;selectedAreaId='';selectedCampAreaId='';closeIconPicker(false);categoryManager.hidden=true;inspector.hidden=true;areaInspector.hidden=true;}root.classList.toggle('hcm-edit-mode',state.enabled);ctx.renderAreas(selectedAreaId);if(ctx.renderCampAreas)ctx.renderCampAreas(selectedCampAreaId);toggle.classList.toggle('is-active',state.enabled);toggle.textContent=state.enabled?'ЗАВЕРШИТЬ':'РЕДАКТИРОВАТЬ';add.disabled=!state.enabled;areaBtn.disabled=!state.enabled;circleBtn.disabled=!state.enabled;campBgBtn.disabled=!state.enabled;categoriesBtn.disabled=!state.enabled;multiBtn.disabled=!state.enabled;save.disabled=!state.dirty;status.textContent=state.enabled?'Редактирование включено':'Режим просмотра';if(!state.enabled){editing=null;stopAreaDrawing();areaInspector.hidden=true;viewport.classList.remove('hcm-add-marker-mode');}if(ctx.render)ctx.render();}
  function openMarkerEditor(marker){if(!state.enabled||!marker)return;closeCharacterManager();panel.hidden=false;placeToolbar('search');categoryManager.hidden=true;closeIconPicker(false);editing=marker;apply.disabled=false;notesLoadingMarker=null;titleField.control.value=(marker.popup&&marker.popup.title)||marker.title||'';refreshCategorySelect();categoryField.control.value=String(marker.categoryId);supplyProfileField.control.value=String(marker.popup&&marker.popup.supplyProfile||'');updateLinkFieldLabel();descriptionField.control.value=(marker.popup&&marker.popup.description)||'';fullDescriptionField.control.value=(marker.popup&&marker.popup.fullDescription)||'';
questMetaField.control.value=(marker.popup&&marker.popup.taskMeta)||'';taskIconField.control.value=(marker.popup&&marker.popup.taskIcon)||'';signalAudioField.control.value=String(marker.popup&&(marker.popup.audio||marker.popup.audioFile)||'');codeField.control.value=(marker.popup&&(marker.popup.code!==undefined?marker.popup.code:marker.popup.safeCode))||marker.code||'';imageField.control.value=(marker.popup&&marker.popup.image)||'';var markerLink=marker.popup&&marker.popup.link;editingLinkWasObject=!!(markerLink&&typeof markerLink==='object');editingLinkLabel=editingLinkWasObject?(markerLink.label||''):'';var linkValue=editingLinkWasObject?markerLink.url:markerLink;linkField.control.value=linkValue&&typeof linkValue==='object'?(linkValue.url||linkValue.href||linkValue.title||linkValue.page||''):String(linkValue||'');var npc=marker.popup&&marker.popup.npc||{};npcStatusSelect.value=npc.status==='dead'?'dead':'alive';npcRolesField.control.value=(npc.roles||[]).join(', ');rolePreset.control.value=(npc.roles||[])[0]||'';npcLocationField.control.value=npc.location||'';locationPreset.control.value=npc.location||'';npcAffiliationField.control.value=npc.affiliation||'';affiliationPreset.control.value=npc.affiliation||'';var npcInventorySource=npc.inventory||{};if(npc.status!=='dead'&&!Object.keys(npcInventorySource).some(function(k){return Array.isArray(npcInventorySource[k])&&npcInventorySource[k].length;}))npcInventorySource=(marker.popup&&marker.popup.inventory)||npcInventorySource;npcInventoryField.control.value=JSON.stringify(npcInventorySource,null,2);traderInventory=normalizeTraderInventory(npcInventorySource);renderTraderList();markerInventoryDraft=npc.status==='dead'&&Array.isArray(npc.corpseInventory)?JSON.parse(JSON.stringify(npc.corpseInventory)):(Array.isArray(marker.popup&&marker.popup.inventory)&&!isNpcCategory(marker.categoryId)?JSON.parse(JSON.stringify(marker.popup.inventory)):[]);renderMarkerInventoryList();loadTraderCatalog().then(function(){if(editing!==marker)return;if(isChanceInventoryCategory(marker.categoryId)&&!markerInventoryDraft.length){var legacyItems=importLegacyMarkerInventoryDescription(marker.popup&&marker.popup.description);if(legacyItems.length){markerInventoryDraft=legacyItems;}}enrichMarkerInventoryDraft();renderMarkerInventoryList();renderMarkerInventoryCatalog();});renderMarkerInventoryCatalog();var npcQuestSource=Array.isArray(npc.quests)&&npc.quests.length?npc.quests:(Array.isArray(marker.popup&&marker.popup.quests)&&marker.popup.quests.length?marker.popup.quests:[]);if(!npcQuestSource.length){var legacyNpcQuests=parseLegacyNpcQuestTemplates(marker.popup&&marker.popup.description||'');if(legacyNpcQuests.length){npcQuestSource=legacyNpcQuests;descriptionField.control.value=removeLegacyNpcQuestTemplates(descriptionField.control.value);}}questDraft=JSON.parse(JSON.stringify(npcQuestSource));renderQuestEditor();refreshInspectorSections(marker.categoryId);if(isNoteCategory(marker.categoryId)){noteSenderField.control.value='';noteSenderImageField.control.value='';noteRecipientField.control.value='';noteDateField.control.value='';noteTimeField.control.value='';noteLocationField.control.value='';noteImageField.control.value='';noteTextField.control.value='';loadNoteFieldsForMarker(marker);}dedupeGeneralDataHeadings();xField.control.value=String(Number(marker.position&&marker.position[0])||0);yField.control.value=String(Number(marker.position&&marker.position[1])||0);markerIdLabel.textContent='ID: '+String(marker.id)+' · Категория: '+String(marker.categoryId);var cat=cats().find(function(c){return String(c.id)===String(marker.categoryId);});if(cat&&cat.icon){markerIconPreview.src=iconFileUrl(cat.icon);markerIconPreview.hidden=false;}else{markerIconPreview.removeAttribute('src');markerIconPreview.hidden=true;}cloneNpc.hidden=!isNpcCategory(marker.categoryId);inspector.hidden=false;placeInspector(marker);placeBulkTools();}

  function releaseCapturedPointer(target,pointerId){if(!target||pointerId===undefined||pointerId===null)return;try{if(target.hasPointerCapture&&target.hasPointerCapture(pointerId))target.releasePointerCapture(pointerId);}catch(ignore){}}
  function resetPointerState(){var drag=state.dragging;if(drag)releaseCapturedPointer(drag.captureTarget,drag.pointerId);state.dragging=null;state.suppressNextPinClick=false;panelDrag=null;}
  function addMarkerAt(point){resetPointerState();var list=markers(),used={};list.forEach(function(m){used[String(m.id)]=true;});var next=1,id='hcm_marker_'+next;while(used[id]){next++;id='hcm_marker_'+next;}var chosen=cats().find(function(c){return String(c.id)===String(categoryField.control.value);});if(!chosen||isNpcCategory(chosen.id)){chosen=cats().find(function(c){return String(c.id)==='camp_2';})||cats().find(function(c){return String(c.id)==='camp_1';})||cats()[0];}var marker={id:id,categoryId:chosen?chosen.id:'',position:[Math.round(point[0]),Math.round(point[1])],popup:{title:'Новая метка',description:'',link:''}};snapshot();list.push(marker);setDirty('Добавлена новая метка');ctx.render();openMarkerEditor(marker);}
  function saveSharedCategoryDefinitions(api){
    var current=JSON.stringify(cats());
    if(current===categoryBaseline)return Promise.resolve(false);
    var target='MediaWiki:Map.js';
    return api.get({action:'query',prop:'revisions',titles:target,rvprop:'content|timestamp',rvslots:'main',format:'json',formatversion:2}).then(function(result){
      var page=result.query&&result.query.pages&&result.query.pages[0],rev=page&&page.revisions&&page.revisions[0],source=rev&&(rev.slots&&rev.slots.main&&(rev.slots.main.content||rev.slots.main['*'])||rev.content||rev['*']);
      if(typeof source!=='string')throw new Error('Не удалось получить MediaWiki:Map.js для обновления общего каталога категорий.');
      var pattern=/(var\s+XRMPE_SHARED_CATEGORY_DEFS\s*=\s*\/\*\s*XRMPE_CATEGORY_DEFS_BEGIN\s*\*\/)[\s\S]*?(\/\*\s*XRMPE_CATEGORY_DEFS_END\s*\*\/\s*;)/;
      if(!pattern.test(source))throw new Error('В MediaWiki:Map.js не найден блок общего каталога категорий.');
      var next=source.replace(pattern,function(_,prefix,suffix){return prefix+'\n'+JSON.stringify(cats(),null,2)+'\n'+suffix;});
      return api.postWithToken('csrf',{action:'edit',title:target,text:next,summary:'Обновление общего каталога категорий XRMPE',basetimestamp:rev.timestamp,format:'json'});
    }).then(function(response){if(!response||!response.edit||response.edit.result!=='Success')throw new Error('MediaWiki не подтвердила обновление общего каталога категорий.');categoryBaseline=current;return true;});
  }
  function stripEmbeddedAffiliationImages(node){
    if(!node||typeof node!=='object')return;
    if(Array.isArray(node)){node.forEach(stripEmbeddedAffiliationImages);return;}
    Object.keys(node).forEach(function(key){
      var value=node[key];
      if(key==='affiliationIcon'&&typeof value==='string'&&/^data:image\//i.test(value))delete node[key];
      else stripEmbeddedAffiliationImages(value);
    });
  }
  function saveToWiki(){
    if(!window.mw||!mw.Api){window.alert('MediaWiki API недоступен.');return;}
    if(!targetPage){window.alert('Не удалось определить текущую страницу карты.');return;}
    save.disabled=true;status.textContent='Проверка общего каталога категорий…';var api=new mw.Api();
    saveSharedCategoryDefinitions(api).then(function(){
      status.textContent='Получение актуальной версии страницы карты…';
      return api.get({action:'query',prop:'revisions',titles:targetPage,rvprop:'content|timestamp',rvslots:'main',format:'json',formatversion:2});
    }).then(function(result){
      var page=result.query&&result.query.pages&&result.query.pages[0],rev=page&&page.revisions&&page.revisions[0],source=rev&&(rev.slots&&rev.slots.main&&(rev.slots.main.content||rev.slots.main['*'])||rev.content||rev['*']);
      if(typeof source!=='string')throw new Error('Не удалось получить исходный Wikitext страницы «'+targetPage+'».');
      var pattern=/(<pre\s+class=["']xw-map-data["'][^>]*>\s*<nowiki>)[\s\S]*?(<\/nowiki>\s*<\/pre>)/i;
      if(!pattern.test(source))throw new Error('В целевой странице не найден блок xw-map-data.');
      var mapPayload=JSON.parse(JSON.stringify(data()));delete mapPayload.categories;stripEmbeddedAffiliationImages(mapPayload);
      var next=source.replace(pattern,function(_,a,b){return a+'\n'+JSON.stringify(mapPayload,null,2)+'\n'+b;});
      status.textContent='Публикация изменений карты…';return api.postWithToken('csrf',{action:'edit',title:targetPage,text:next,summary:'Обновление объектов интерактивной карты',basetimestamp:rev.timestamp,format:'json'});
    }).then(function(response){if(!response||!response.edit||response.edit.result!=='Success')throw new Error('MediaWiki не подтвердила сохранение карты.');state.dirty=false;save.disabled=true;status.textContent='Карта и записки сохранены в JSON карты';xrmpeEditorSound('success');}).catch(function(error){save.disabled=false;status.textContent='Ошибка сохранения';xrmpeEditorSound('error');window.alert('Не удалось сохранить карту: '+(error&&error.message||error)+'\nПроверь права редактирования и попробуй ещё раз.');});
  }
  launcher.addEventListener('click',function(){panel.hidden=!panel.hidden;if(!panel.hidden){panelWasDragged=false;placeToolbar('search');}});
  toggle.addEventListener('click',function(){xrmpeEditorSound('pda');setMode(!state.enabled);});
  add.addEventListener('click',function(){if(!state.enabled)return;xrmpeEditorSound('click');panel.hidden=false;placeToolbar('bottom');inspector.hidden=true;editing=null;status.textContent='Нажми на нужное место карты';viewport.classList.add('hcm-add-marker-mode');});
  undo.addEventListener('click',function(){xrmpeEditorSound('click');undoAction();});redo.addEventListener('click',function(){xrmpeEditorSound('click');redoAction();});
  close.addEventListener('click',function(){panel.hidden=true;panelWasDragged=false;});
  inspectorClose.addEventListener('click',function(){inspector.hidden=true;});
  inspectorHead.addEventListener('pointerdown',function(e){if(e.target.closest('button')||e.button!==0)return;var r=inspector.getBoundingClientRect();panelDrag={x:e.clientX-r.left,y:e.clientY-r.top,pointerId:e.pointerId};e.preventDefault();e.stopPropagation();});
  function movePanelDrag(e){if(!panelDrag||e.pointerId!==panelDrag.pointerId)return;var vr=viewport.getBoundingClientRect(),w=inspector.offsetWidth,h=inspector.offsetHeight;var l=Math.max(4,Math.min(vr.width-w-4,e.clientX-vr.left-panelDrag.x)),t=Math.max(4,Math.min(vr.height-h-4,e.clientY-vr.top-panelDrag.y));inspector.style.left=l+'px';inspector.style.top=t+'px';inspector.style.right='auto';panelWasDragged=true;e.preventDefault();e.stopPropagation();}
  function stopPanelDrag(e){if(panelDrag&&(!e||e.pointerId===undefined||e.pointerId===panelDrag.pointerId)){panelDrag=null;if(e)e.stopPropagation();}}
  document.addEventListener('pointermove',movePanelDrag,true);document.addEventListener('pointerup',stopPanelDrag,true);document.addEventListener('pointercancel',stopPanelDrag,true);window.addEventListener('blur',function(){stopPanelDrag();});document.addEventListener('visibilitychange',function(){if(document.hidden)stopPanelDrag();});
  /* Keep inspector interactions inside the editor: the map viewport must never
     interpret field clicks, text selection, wheel scrolling or button presses as map gestures. */
  ['pointerdown','pointermove','pointerup','pointercancel','click','dblclick','wheel','touchstart','touchmove','touchend','mousedown','mouseup'].forEach(function(type){areaInspector.addEventListener(type,function(e){e.stopPropagation();},{passive:type==='touchmove'||type==='wheel'});inspector.addEventListener(type,function(e){e.stopPropagation();},{passive:type==='touchmove'||type==='wheel'});characterManager.addEventListener(type,function(e){e.stopPropagation();},{passive:type==='touchmove'||type==='wheel'});});
  cloneNpc.addEventListener('click',function(){
    if(!editing)return;
    var source=editing,sourceId=String(source.cloneOf||source.id),list=markers();
    var max=list.reduce(function(v,m){var n=Number(m.id);return isFinite(n)?Math.max(v,n):v;},0);
    snapshot();
    var cp=JSON.parse(JSON.stringify(source));
    cp.id=String(max+1);
    cp.position=[Number(source.position&&source.position[0]||0)+8,Number(source.position&&source.position[1]||0)+8];
    cp.cloneOf=sourceId;cp.cloneMode='linked';cp.cloneGroupId=String(source.cloneGroupId||sourceId);
    cp.popup=cp.popup||{};cp.popup.npc=cp.popup.npc||{};
    cp.popup.npc.cloneOf=sourceId;cp.popup.npc.cloneMode='linked';cp.popup.npc.cloneGroupId=cp.cloneGroupId;
    /* Discovery is per physical map instance, not inherited from the source. */
    ['found','isFound','discovered','isDiscovered'].forEach(function(k){delete cp[k];delete cp.popup[k];delete cp.popup.npc[k];});
    list.push(cp);ctx.setData(data());ctx.render();setDirty('Создана копия персонажа · ID '+cp.id);
    state.selectedIds[String(cp.id)]=true;paintSelection();openMarkerEditor(cp);
  });
  apply.addEventListener('click',function(){if(!editing)return;var chosen=cats().find(function(c){return String(c.id)===String(categoryField.control.value);}),nextCategoryId=chosen?String(chosen.id):String(editing.categoryId||''),npcMarker=isNpcCategory(nextCategoryId),npcInventory={},npcQuests=[];if(npcMarker){try{syncTraderInventory();npcInventory=JSON.parse(npcInventoryField.control.value||'{}');npcQuests=compactQuestDraft(questDraft);if(!npcInventory||typeof npcInventory!=='object'||Array.isArray(npcInventory)||!Array.isArray(npcQuests))throw new Error('Проверь ассортимент и список заданий.');}catch(err){window.alert('Проверь данные персонажа: '+(err&&err.message||err));return;}}snapshot();editing.popup=editing.popup||{};editing.popup.title=titleField.control.value.trim()||'Без названия';editing.popup.description=descriptionField.control.value;var nextSignalAudio=String(signalAudioField.control.value||'').trim();if(isSignalCategory(nextCategoryId)){if(nextSignalAudio)editing.popup.audio=nextSignalAudio;else delete editing.popup.audio;delete editing.popup.audioFile;}else{delete editing.popup.audio;delete editing.popup.audioFile;}if(isNoteCategory(nextCategoryId)){var noteId=noteIdForMarker(editing),noteRecord={id:noteId,title:editing.popup.title,sender:{name:noteSenderField.control.value.trim(),image:noteSenderImageField.control.value.trim()},recipient:noteRecipientField.control.value.trim(),date:noteDateField.control.value,time:noteTimeField.control.value,location:noteLocationField.control.value.trim(),text:noteTextField.control.value,image:noteImageField.control.value.trim(),type:'handwritten'},mapNotes=notesList(),noteIndex=mapNotes.findIndex(function(n){return n&&String(n.id)===noteId;});if(noteIndex>=0)mapNotes[noteIndex]=noteRecord;else mapNotes.push(noteRecord);editing.popup.noteId=noteId;}else if(editing.popup.noteId){var previousNoteId=String(editing.popup.noteId),remainingNotes=notesList().filter(function(n){return n&&String(n.id)!==previousNoteId;});data().notes=remainingNotes;delete editing.popup.noteId;}var nextFullDescription=fullDescriptionField.control.value;if(supportsExpandedInventoryDescription(nextCategoryId)&&nextFullDescription.trim())editing.popup.fullDescription=nextFullDescription;else delete editing.popup.fullDescription;var nextTaskMeta=questMetaField.control.value.trim();if(nextTaskMeta)editing.popup.taskMeta=nextTaskMeta;else delete editing.popup.taskMeta;var nextTaskIcon=taskIconField.control.value.trim();if(nextTaskIcon)editing.popup.taskIcon=nextTaskIcon;else delete editing.popup.taskIcon;var nextCode=codeField.control.value.trim(),codeCategoryIds=['code_lock','safes','gun','gun_unique','weapon_attachments','armour','loot_drop','artifact','blueprints'];if(codeCategoryIds.indexOf(nextCategoryId)!==-1){if(nextCode)editing.popup.code=nextCode;else delete editing.popup.code;delete editing.popup.safeCode;}else{delete editing.popup.code;delete editing.popup.safeCode;}var nextImage=imageField.control.value.trim();if(nextImage)editing.popup.image=nextImage;else delete editing.popup.image;var nextLink=linkField.control.value.trim();editing.popup.link=editingLinkWasObject?{url:nextLink,label:editingLinkLabel}:nextLink;if(chosen)editing.categoryId=chosen.id;if(nextCategoryId==='supply_crate'){var nextSupplyProfile=String(supplyProfileField.control.value||'').trim();if(nextSupplyProfile)editing.popup.supplyProfile=nextSupplyProfile;else delete editing.popup.supplyProfile;}else{delete editing.popup.supplyProfile;}if(markerInventoryCategoryIds.indexOf(nextCategoryId)!==-1){
editing.popup.inventory=JSON.parse(JSON.stringify(compactMarkerInventoryDraft()));}if(npcMarker){editing.popup.npc=editing.popup.npc||{};editing.popup.npc.status=npcStatusSelect.value==='dead'?'dead':'alive';if(npcStatusSelect.value==='dead'){editing.popup.npc.corpseInventory=JSON.parse(JSON.stringify(compactMarkerInventoryDraft()));delete editing.popup.inventory;}else{delete editing.popup.npc.corpseInventory;}editing.popup.npc.roles=rolePreset.control.value?[rolePreset.control.value]:npcRolesField.control.value.split(',').map(function(x){return x.trim();}).filter(Boolean);editing.popup.npc.location=locationPreset.control.value||npcLocationField.control.value.trim();editing.popup.npc.affiliation=affiliationPreset.control.value||npcAffiliationField.control.value.trim();delete editing.popup.npc.affiliationIcon;var npcHasInventory=Object.keys(npcInventory||{}).some(function(k){return Array.isArray(npcInventory[k])&&npcInventory[k].length;});if(Array.isArray(editing.popup.npc.inventoryItems))editing.popup.npc.inventoryItems=editing.popup.npc.inventoryItems.map(function(item){return compactItemReference(item,'marker');}).filter(Boolean);if(isTraderCategory(nextCategoryId)||isQuestGiver(nextCategoryId)||npcHasInventory){editing.popup.npc.inventory=npcInventory;delete editing.popup.inventory;}else{delete editing.popup.npc.inventory;delete editing.popup.inventory;}if(isQuestGiver(nextCategoryId)||npcQuests.length){editing.popup.npc.quests=npcQuests;}else if(!npcQuests.length){delete editing.popup.npc.quests;}}else{delete editing.popup.npc;}var x=Number(xField.control.value),y=Number(yField.control.value),bounds=data().mapBounds||[[0,0],[1,1]];if(isFinite(x)&&isFinite(y))editing.position=[Math.max(0,Math.min(Number(bounds[1][0]),x)),Math.max(0,Math.min(Number(bounds[1][1]),y))];syncCampAreaToMarker(editing);setDirty('Изменения метки применены');ctx.render();editing=null;inspector.hidden=true;closeCharacterManager();});

  del.addEventListener('click',function(){if(!editing||!window.confirm('Удалить эту метку?'))return;resetPointerState();snapshot();var id=String(editing.id),noteId=String(editing.popup&&editing.popup.noteId||'');var next=data();next.markers=markers().filter(function(m){return String(m.id)!==id;});if(noteId&&Array.isArray(next.notes))next.notes=next.notes.filter(function(n){return n&&String(n.id)!==noteId;});if(Array.isArray(next.campAreas))next.campAreas=next.campAreas.filter(function(a){return String(a.markerId)!==id;});ctx.setData(next);editing=null;inspector.hidden=true;closeCharacterManager();setDirty('Метка удалена');});
  categoriesBtn.addEventListener('click',function(){if(!state.enabled)return;resetPointerState();inspector.hidden=true;closeIconPicker(false);renderCategoryManager();refreshBulkCategory();categoryManager.hidden=false;});
  cmClose.addEventListener('click',function(){categoryManager.hidden=true;});
  ['pointerdown','pointermove','pointerup','pointercancel','click','dblclick','wheel','touchstart','touchmove','touchend'].forEach(function(type){categoryManager.addEventListener(type,function(e){e.stopPropagation();},{passive:type==='touchmove'||type==='wheel'});});
  cmAdd.addEventListener('click',function(){var n=1,id='new_category_'+n;while(cats().some(function(c){return String(c.id)===id;})){n++;id='new_category_'+n;}snapshot();var draft={id:id,name:'',icon:'',iconSize:35};data().categories.push(draft);ctx.setData(data());renderCategoryManager();refreshCategorySelect();refreshBulkCategory();setDirty('Добавлена новая строка категории — заполни поля и нажми «Применить изменения»');var rows=cmList.querySelectorAll('.hcm-category-row'),last=rows[rows.length-1];if(last&&last._fields){last._fields.name.focus();last._fields.name.select();}});
  cmApply.addEventListener('click',function(){var rows=Array.prototype.slice.call(cmList.querySelectorAll('.hcm-category-row'));var changes=[];var seen={};for(var i=0;i<rows.length;i++){var f=rows[i]._fields,old=rows[i]._category,newId=f.id.value.trim();if(!newId||!/^[A-Za-z0-9_-]+$/.test(newId)||seen[newId]){window.alert('Проверь ID категорий: они должны быть уникальными и содержать латиницу, цифры, _ или -.');return;}seen[newId]=true;var iconSize=Number(f.size.value);if(!isFinite(iconSize)||iconSize<20||iconSize>80){window.alert('Размер иконки должен быть от 20 до 80 px.');f.size.focus();return;}changes.push({old:old,id:newId,name:f.name.value.trim()||newId,icon:f.icon.value.trim(),iconSize:Math.round(iconSize)});}snapshot();changes.forEach(function(ch){var oldId=String(ch.old.id);var c=cats().find(function(x){return String(x.id)===oldId;});if(!c)return;c.name=ch.name;c.icon=ch.icon;c.iconSize=ch.iconSize;if(oldId!==ch.id){c.id=ch.id;markers().forEach(function(m){if(String(m.categoryId)===oldId)m.categoryId=c.id;});}});ctx.setData(data());renderCategoryManager();refreshCategorySelect();refreshBulkCategory();setDirty('Категории обновлены');});
  multiBtn.addEventListener('click',function(){state.multiSelect=!state.multiSelect;multiBtn.classList.toggle('is-active',state.multiSelect);multiBtn.textContent=state.multiSelect?'ЗАВЕРШИТЬ ВЫДЕЛЕНИЕ':'ВЫБРАТЬ НЕСКОЛЬКО';if(!state.multiSelect)clearSelection();else{status.textContent='Выбирай метки нажатием';paintSelection();}});
  bulkMove.addEventListener('click',function(){var chosen=selectedMarkers();if(!chosen.length)return;snapshot();chosen.forEach(function(m){var c=cats().find(function(x){return String(x.id)===String(bulkCategory.value);});if(c)m.categoryId=c.id;});ctx.render();setDirty('Категория изменена у '+chosen.length+' меток');});
  bulkDuplicate.addEventListener('click',function(){var chosen=selectedMarkers();if(!chosen.length)return;snapshot();var list=markers(),max=list.reduce(function(v,m){var n=Number(m.id);return isFinite(n)?Math.max(v,n):v;},0),copies=[];chosen.forEach(function(m){var cp=JSON.parse(JSON.stringify(m));var isNpc=['trader','mechanic','medic','guide','quest_nps','quest_nps2'].indexOf(String(m.categoryId||''))!==-1||!!(m.popup&&m.popup.npc);var sourceId=String(m.cloneOf||m.id);cp.id=String(++max);cp.position=[Number(m.position[0])+8,Number(m.position[1])+8];if(isNpc){cp.cloneOf=sourceId;cp.cloneMode='linked';cp.cloneGroupId=String(m.cloneGroupId||sourceId);if(cp.popup){cp.popup.npc=cp.popup.npc||{};cp.popup.npc.cloneOf=sourceId;cp.popup.npc.cloneMode='linked';cp.popup.npc.cloneGroupId=cp.cloneGroupId;}}copies.push(cp);});Array.prototype.push.apply(list,copies);ctx.render();clearSelection();copies.forEach(function(m){state.selectedIds[String(m.id)]=true;});paintSelection();setDirty('Создано связанных копий: '+copies.length);});
  bulkDelete.addEventListener('click',function(){var chosen=selectedMarkers();if(!chosen.length||!window.confirm('Удалить выбранные метки ('+chosen.length+')?'))return;snapshot();var ids={};chosen.forEach(function(m){ids[String(m.id)]=true;});data().markers=markers().filter(function(m){return !ids[String(m.id)];});ctx.setData(data());clearSelection();setDirty('Удалено меток: '+chosen.length);});
  save.addEventListener('click',function(){if(state.dirty&&window.confirm('Опубликовать текущие изменения на странице «'+targetPage+'»?'))saveToWiki();});
  viewport.addEventListener('click',function(e){
    if(!state.enabled)return;
    if(circleMode){if(e.target.closest('.hcm-editor-panel,.hcm-area-inspector,button,input,textarea,select,a,.hcm-pin,.hcm-area-layer,.hcm-camp-areas'))return;var circlePoint=ctx.mapPointFromClient(e.clientX,e.clientY);e.preventDefault();e.stopPropagation();createCircleAt(circlePoint);return;}
    if(areaDrawing){
      if(e.target.closest('.hcm-editor-panel,.hcm-area-inspector,button,input,textarea,select,a'))return;
      var point=ctx.mapPointFromClient(e.clientX,e.clientY);areaDraft.push(point);ctx.setAreaDraft(areaDraft);status.textContent='Точек контура: '+areaDraft.length+' · нужно минимум 3';e.preventDefault();e.stopPropagation();return;
    }
    if(e.target.closest('.hcm-editor-panel,.hcm-marker-inspector,.hcm-area-inspector,.hcm-category-manager,.hcm-icon-picker-backdrop,.hcm-icon-picker,.hcm-map-controls,.hcm-editor-launcher,.hcm-pin,.hcm-area-layer,button,input,textarea,select,a'))return;
    if(viewport.classList.contains('hcm-add-marker-mode')){viewport.classList.remove('hcm-add-marker-mode');addMarkerAt(ctx.mapPointFromClient(e.clientX,e.clientY));return;}
    /* A blank map click must not move or reopen the editor toolbar. */
  });
  pinLayer.addEventListener('pointerdown',function(e){
    var pin=e.target.closest('.hcm-pin');
    if(!state.enabled||campAreaMode||!pin||e.button!==0||e.isPrimary===false)return;
    e.preventDefault();e.stopPropagation();
    var marker=pin.__hcmMarker||markers().find(function(m){return String(m.id)===String(pin.dataset.markerId);});
    if(!marker)return;
    if(state.multiSelect){toggleSelection(marker);return;}
    var group=state.selectedIds[String(marker.id)]?selectedMarkers():[marker];
    state.dragging={marker:marker,group:group.map(function(m){return {marker:m,x:Number(m.position[0]),y:Number(m.position[1])};}),start:ctx.mapPointFromClient(e.clientX,e.clientY),pointerId:e.pointerId,captureTarget:null,moved:false,snapshotted:false};
  });
  function moveMarkerDrag(e){
    if(!state.enabled||!state.dragging||state.dragging.pointerId!==e.pointerId)return;
    var point=ctx.mapPointFromClient(e.clientX,e.clientY),dx=point[0]-state.dragging.start[0],dy=point[1]-state.dragging.start[1],bounds=data().mapBounds||[[0,0],[1,1]],maxX=Number(bounds[1][0])||1,maxY=Number(bounds[1][1])||1;
    if(Math.abs(dx)>1||Math.abs(dy)>1){state.dragging.moved=true;if(!state.dragging.snapshotted){snapshot();state.dragging.snapshotted=true;}}
    state.dragging.group.forEach(function(item){var nx=Math.max(0,Math.min(maxX,item.x+dx)),ny=Math.max(0,Math.min(maxY,item.y+dy)),oldX=Number(item.marker.position[0]),oldY=Number(item.marker.position[1]),moveX=nx-oldX,moveY=ny-oldY;item.marker.position=[nx,ny];campAreas().forEach(function(a){if(String(a.markerId)===String(item.marker.id)){if(Array.isArray(a.points))a.points=a.points.map(function(pt){return [Number(pt[0])+moveX,Number(pt[1])+moveY];});a.cx=(Number(a.cx)||oldX)+moveX;a.cy=(Number(a.cy)||oldY)+moveY;}});var node=pinLayer.querySelector('.hcm-pin[data-marker-id="'+String(item.marker.id).replace(/"/g,'\\"')+'"]');if(node){node.dataset.mapX=String(nx);node.dataset.mapY=String(ny);}});
    ctx.updateMarkerPositions();if(ctx.renderCampAreas)ctx.renderCampAreas();
    xField.control.value=String(state.dragging.marker.position[0].toFixed(2));
    yField.control.value=String(state.dragging.marker.position[1].toFixed(2));
  }
  document.addEventListener('pointermove',moveMarkerDrag,true);
  /* Pointerdown is used for dragging and calls preventDefault(). In several browsers
     that suppresses the subsequent native click, so marker inspection must be opened
     from pointerup instead of relying on click alone. */
  pinLayer.addEventListener('click',function(e){
    var pin=e.target.closest('.hcm-pin');
    if(state.enabled&&campAreaMode&&pin){var targetMarker=pin.__hcmMarker||markers().find(function(m){return String(m.id)===String(pin.dataset.markerId);});if(targetMarker){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();createCampBackground(targetMarker);return;}}
    if(state.suppressNextPinClick){state.suppressNextPinClick=false;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return;}
    if(!state.enabled||!pin)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var marker=pin.__hcmMarker||markers().find(function(m){return String(m.id)===String(pin.dataset.markerId);});
    if(marker&&!state.multiSelect)openMarkerEditor(marker);
  },true);
  function finishDrag(e,cancelled){
    if(!state.dragging||e&&e.pointerId!==undefined&&state.dragging.pointerId!==e.pointerId)return;
    var drag=state.dragging,count=drag.group.length,moved=drag.moved;
    state.dragging=null;
    releaseCapturedPointer(drag.captureTarget,drag.pointerId);
    if(cancelled){if(moved){setDirty(count>1?'Перемещено меток: '+count:'Положение метки изменено');ctx.render();paintSelection();}return;}
    /* Consume the browser click generated after pointerup; open the inspector here
       for a simple tap/click, but never after an actual drag. */
    state.suppressNextPinClick=true;
    window.requestAnimationFrame(function(){state.suppressNextPinClick=false;});
    if(moved){setDirty(count>1?'Перемещено меток: '+count:'Положение метки изменено');ctx.render();paintSelection();}
    else if(!state.multiSelect){openMarkerEditor(drag.marker);}
  }
  document.addEventListener('pointerup',function(e){finishDrag(e,false);},true);
  document.addEventListener('pointercancel',function(e){finishDrag(e,true);},true);
  window.addEventListener('blur',function(){finishDrag(null,true);});
  document.addEventListener('visibilitychange',function(){if(document.hidden)finishDrag(null,true);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!characterManager.hidden){closeCharacterManager();return;}if(e.key==='Escape'&&!iconPickerBackdrop.hidden){closeIconPicker(true);return;}if(e.key==='Escape'&&(areaDrawing||circleMode||campAreaMode)){stopAreaDrawing();status.textContent='Создание области отменено';return;}if(!state.enabled||(e.target&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))))return;if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='z'){e.preventDefault();undoAction();}else if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='y'){e.preventDefault();redoAction();}else if((e.key==='Delete'||e.key==='Backspace')&&state.multiSelect&&selectedMarkers().length){e.preventDefault();bulkDelete.click();}});
  refreshCategorySelect();refreshBulkCategory();paintSelection();
  state.openMarkerEditor=openMarkerEditor;
  state.setMode=setMode;
  state.getDirty=function(){return state.dirty;};
  if(window.mw&&mw.config&&!mw.config.get('wgUserName')){
    [toggle,add,areaBtn,circleBtn,campBgBtn,categoriesBtn,multiBtn,undo,redo,save,apply,del].forEach(function(button){button.disabled=true;});
    launcher.disabled=true;launcher.title='Войди в аккаунт Fandom для редактирования';status.textContent='Войди в аккаунт Fandom';
  }else{
    status.textContent='Готов к работе · '+(targetPage||'страница не указана');
  }
}
function boot(){
  addStyles();
  var roots=document.querySelectorAll(EDITOR_ROOT);
  roots.forEach(function(root){
    if(!root.__hcmEditorContext||root.__hcmEditorAttached)return;
    try{attach(root);}catch(err){root.__hcmEditorAttached=false;if(window.console)console.error('XRMPE editor attach failed:',err);}
  });
}
/* Map.js and this module can arrive in either order on Fandom. Retry when the
   map publishes its context, and observe later wiki-content insertions. */
window.addEventListener('xrmpe:hcm-editor-context-ready',function(e){
  var root=e&&e.detail&&e.detail.root;
  if(root&&root.__hcmEditorContext&&!root.__hcmEditorAttached){try{attach(root);}catch(err){root.__hcmEditorAttached=false;if(window.console)console.error('XRMPE editor attach failed:',err);}}
  boot();
});
if(window.MutationObserver&&!window.__xrmpeEditorObserver){
  window.__xrmpeEditorObserver=new MutationObserver(function(){boot();});
  window.__xrmpeEditorObserver.observe(document.documentElement,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
if(window.mw&&mw.hook)mw.hook('wikipage.content').add(boot);
window.addEventListener('load',boot);
})();