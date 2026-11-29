/*
 * XRMPE — HYBRID COMMAND MAP
 * File: XRMPE_Map_JS_v1.0.2_Hover_NoScroll.js
 * Version: 1.0.2
 * Change: Disabled vertical scrolling only in stash/crate/safe hover tooltips.
 * CSS: Embedded hover CSS, revision v1.0.2_Hover_NoScroll.
 * Date: 2026-11-29
 */
(function () {
'use strict';
if (window.XRMPEHybridCommandMapV1) return;
window.XRMPEHybridCommandMapV1 = true;
var ROOT = '.xrmpe-winter-map-v2';

function installHybridStyles(){
  if(document.getElementById('xrmpe-hybrid-command-map-styles'))return;
  var style=document.createElement('style');
  style.id='xrmpe-hybrid-command-map-styles';
  style.textContent=""+
'.xrmpe-winter-map-v2{--hcm-bg:#141414;--hcm-panel:rgba(24,25,27,.94);--hcm-panel-2:rgba(255,255,255,.035);--hcm-line:rgba(255,255,255,.09);--hcm-text:#ededeb;--hcm-muted:#898b90;--hcm-copper:#bd966c;--hcm-copper-bright:#d6a584;color:var(--hcm-text)!important}\n'+
'.xrmpe-winter-map-v2.hcm-map-root-portal{position:fixed!important;inset:0!important;z-index:999999!important;width:100vw!important;height:100dvh!important;margin:0!important;padding:0!important;background:#141414!important;overflow:hidden!important}\n'+
'.xrmpe-winter-map-v2.hcm-map-inline{position:relative!important;display:block!important;width:100%!important;height:min(78vh,900px)!important;min-height:520px!important;margin:18px 0!important;background:#141414!important;overflow:hidden!important;border:1px solid rgba(255,255,255,.10)!important;border-radius:14px!important;box-shadow:0 14px 45px rgba(0,0,0,.18)!important}\n'+
'.xrmpe-winter-map-v2:not(.hcm-map-root-portal):not(.hcm-map-inline){display:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-shell{position:relative;display:grid;grid-template-columns:340px minmax(0,1fr) 320px;grid-template-rows:minmax(0,1fr);width:100%;height:100%;min-height:0;background:var(--hcm-bg);color:var(--hcm-text);font-family:Inter,Arial,sans-serif;overflow:hidden}\n'+
'.xrmpe-winter-map-v2 .hcm-topbar{display:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-sidebar,.xrmpe-winter-map-v2 .hcm-inspector{grid-row:1;min-height:0;background:rgba(24,25,27,.88);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);overflow:hidden}\n'+
'.xrmpe-winter-map-v2 .hcm-sidebar{grid-column:1;border-right:1px solid var(--hcm-line);position:relative}\n'+
'.xrmpe-winter-map-v2 .hcm-panel{height:100%;overflow-y:auto;padding:22px 20px 24px;scrollbar-width:thin;scrollbar-color:rgba(189,150,108,.35) transparent}\n'+
'.xrmpe-winter-map-v2 .hcm-brand{display:flex;align-items:center;gap:14px;min-height:54px;padding-bottom:18px;border-bottom:1px solid var(--hcm-line)}\n'+
'.xrmpe-winter-map-v2 .hcm-brand-logo{display:block;width:54px;height:48px;object-fit:contain}\n'+
'.xrmpe-winter-map-v2 .hcm-brand-caption{font-size:17px;letter-spacing:-.35px;color:#ededeb;font-weight:650}\n'+
'.xrmpe-winter-map-v2 .hcm-location-title{margin:5px 0 0;color:#898b90;font-size:12px;line-height:1.4;font-weight:450;letter-spacing:0}\n'+
'.xrmpe-winter-map-v2 .hcm-search-wrap{display:flex;height:43px;margin:20px 0 18px}\n'+
'.xrmpe-winter-map-v2 .hcm-search{min-width:0;flex:1;height:43px!important;padding:0 13px!important;border:1px solid rgba(255,255,255,.08)!important;border-right:0!important;border-radius:9px 0 0 9px!important;background:rgba(255,255,255,.035)!important;color:var(--hcm-text)!important;font-size:12px!important;box-shadow:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-search::placeholder{color:#85868a}\n'+
'.xrmpe-winter-map-v2 .hcm-search-btn{width:44px;border:1px solid rgba(255,255,255,.08);border-radius:0 9px 9px 0;background:rgba(255,255,255,.055);color:var(--hcm-copper-bright);font-size:21px;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-categories{padding-bottom:18px}\n'+
'.xrmpe-winter-map-v2 .hcm-category-group{margin:0 0 13px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.07)}\n'+
'.xrmpe-winter-map-v2 .hcm-category-group-head{display:flex;align-items:center;width:100%;min-height:34px;padding:4px 2px;border:0;background:transparent;color:#e7e7e6;text-align:left;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-category-group-name{flex:1;font-size:10px;font-weight:650;letter-spacing:.7px}\n'+
'.xrmpe-winter-map-v2 .hcm-category-group-count{margin-right:10px;color:var(--hcm-copper-bright);font-size:11px;font-variant-numeric:tabular-nums}\n'+
'.xrmpe-winter-map-v2 .hcm-category-group-chevron{color:var(--hcm-muted);font-size:14px}\n'+
'.xrmpe-winter-map-v2 .hcm-category-group-description{padding:0 2px 8px;color:#85868a;font-size:10px;line-height:1.45}\n'+
'.xrmpe-winter-map-v2 .hcm-category-grid{display:grid;grid-template-columns:1fr;gap:5px;padding:0}\n'+
'.xrmpe-winter-map-v2 .hcm-category{display:flex;align-items:center;gap:9px;min-width:0;min-height:36px;padding:6px 9px;border:1px solid rgba(255,255,255,.035);border-radius:8px;background:rgba(255,255,255,.025);color:#c9c9c7;text-align:left;font-size:11px;cursor:pointer;transition:background .18s,border-color .18s}\n'+
'.xrmpe-winter-map-v2 .hcm-category:hover{background:rgba(255,255,255,.065);border-color:rgba(255,255,255,.10)}\n'+
'.xrmpe-winter-map-v2 .hcm-category.is-off{opacity:.34}\n'+
'.xrmpe-winter-map-v2 .hcm-category-icon{width:19px;height:19px;flex:0 0 19px;object-fit:contain}\n'+
'.xrmpe-winter-map-v2 .hcm-category-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n'+
'.xrmpe-winter-map-v2 .hcm-category-count{color:#898b90;font-size:10px;font-variant-numeric:tabular-nums}\n'+
'.xrmpe-winter-map-v2 .hcm-panel-tools{display:flex;gap:7px;margin:10px 0}\n'+
'.xrmpe-winter-map-v2 .hcm-tool-button{flex:1;padding:8px 7px;border:1px solid rgba(255,255,255,.08);border-radius:8px;background:rgba(255,255,255,.035);color:#c9c9c7;font-size:10px;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-progress{padding:12px;margin:10px 0 12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.025)}\n'+
'.xrmpe-winter-map-v2 .hcm-progress-head,.xrmpe-winter-map-v2 .hcm-progress-stats{display:flex;justify-content:space-between;align-items:center;gap:8px}\n'+
'.xrmpe-winter-map-v2 .hcm-progress-head{font-size:9px;font-weight:700;letter-spacing:.8px;color:#a7a7a4}\n'+
'.xrmpe-winter-map-v2 .hcm-progress-percent{font-size:18px;color:var(--hcm-copper-bright);font-variant-numeric:tabular-nums}\n'+
'.xrmpe-winter-map-v2 .hcm-progress-track{height:3px;margin:9px 0;background:rgba(255,255,255,.10);border-radius:5px;overflow:hidden}\n'+
'.xrmpe-winter-map-v2 .hcm-progress-fill{display:block;width:0;height:100%;background:linear-gradient(90deg,#986747,#d6a584);transition:width .2s}\n'+
'.xrmpe-winter-map-v2 .hcm-progress-stats{font-size:9px;color:#898b90}\n'+
'.xrmpe-winter-map-v2 .hcm-sidebar-close{position:absolute;z-index:4;right:-1px;top:14px;width:25px;height:38px;border:1px solid var(--hcm-line);border-right:0;border-radius:7px 0 0 7px;background:#202124;color:#d5d5d2;font-size:20px;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-map{grid-column:2;grid-row:1;position:relative;min-width:0;min-height:0;background:#141414}\n'+
'.xrmpe-winter-map-v2 .hcm-viewport{position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:grab;background:#1a1b1d}\n'+
'.xrmpe-winter-map-v2 .hcm-viewport:before{content:"";position:absolute;inset:-35px;background-image:var(--hcm-map-background);background-size:cover;background-position:center;filter:blur(24px) brightness(.35) saturate(.65);transform:scale(1.08)}\n'+
'.xrmpe-winter-map-v2 .hcm-viewport.is-dragging{cursor:grabbing}\n'+
'.xrmpe-winter-map-v2 .hcm-world{position:absolute;left:50%;top:50%;transform-origin:center center;will-change:transform;box-shadow:0 12px 45px rgba(0,0,0,.30)}\n'+
'.xrmpe-winter-map-v2 .hcm-map-image{display:block;width:100%;height:100%;object-fit:fill;user-select:none;pointer-events:none}\n'+
'.xrmpe-winter-map-v2 .hcm-pin-layer{position:absolute;inset:0}\n'+
'.xrmpe-winter-map-v2 .hcm-pin{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;width:31px;height:31px;padding:2px;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;transform:translate(-50%,-50%);cursor:pointer;transition:transform .15s}\n'+
'.xrmpe-winter-map-v2 .hcm-pin img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.65))}\n'+
'.xrmpe-winter-map-v2 .hcm-pin:hover{z-index:10;transform:translate(-50%,-50%) scale(1.2);border:0!important;box-shadow:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-pin.is-found{filter:drop-shadow(0 0 5px rgba(168,184,117,.9))}\n'+
'.xrmpe-winter-map-v2 .hcm-pin-tooltip{position:absolute;left:50%;bottom:calc(100% + 8px);display:none;white-space:nowrap;padding:6px 8px;border:1px solid rgba(255,255,255,.10);border-radius:6px;background:rgba(20,20,20,.94);color:#ededeb;font-size:10px;box-shadow:0 5px 18px #0008;transform:translateX(-50%);pointer-events:none}\n'+
'.xrmpe-winter-map-v2 .hcm-pin:hover .hcm-pin-tooltip{display:block}\n'+
'.xrmpe-winter-map-v2 .hcm-map-controls{position:absolute;top:14px;right:14px;display:flex;flex-direction:column;gap:6px;z-index:4}\n'+
'.xrmpe-winter-map-v2 .hcm-control{width:38px;height:38px;border:1px solid rgba(255,255,255,.12);border-radius:9px;background:rgba(24,25,27,.78);color:#e6e6e3;font-size:19px;cursor:pointer;backdrop-filter:blur(12px)}\n'+
'.xrmpe-winter-map-v2 .hcm-control:hover{border-color:rgba(189,150,108,.45);color:var(--hcm-copper-bright)}\n'+
'.xrmpe-winter-map-v2 .hcm-map-hint{position:absolute;left:14px;bottom:14px;padding:8px 10px;border:1px solid rgba(255,255,255,.10);border-radius:8px;background:rgba(20,20,20,.68);color:#c1c1bd;font-size:10px;backdrop-filter:blur(10px)}\n'+
'.xrmpe-winter-map-v2 .hcm-inspector{grid-column:3;grid-row:1;border-left:1px solid var(--hcm-line);display:flex;flex-direction:column}\n'+
'.xrmpe-winter-map-v2 .hcm-inspector-head{padding:22px 18px 14px;border-bottom:1px solid var(--hcm-line)}\n'+
'.xrmpe-winter-map-v2 .hcm-inspector-kicker{display:block;margin-bottom:7px;color:var(--hcm-copper);font-size:9px;font-weight:700;letter-spacing:.8px}\n'+
'.xrmpe-winter-map-v2 .hcm-inspector-title{font-size:18px;color:#ededeb}\n'+
'.xrmpe-winter-map-v2 .hcm-inspector-stats{display:flex;align-items:baseline;gap:7px;padding:14px 18px;color:var(--hcm-muted);font-size:11px}\n'+
'.xrmpe-winter-map-v2 .hcm-checklist-count{font-size:20px;color:var(--hcm-copper-bright);font-variant-numeric:tabular-nums}\n'+
'.xrmpe-winter-map-v2 .hcm-checklist-list{min-height:0;overflow:auto;padding:0 12px 18px;scrollbar-width:thin;scrollbar-color:rgba(189,150,108,.35) transparent}\n'+
'.xrmpe-winter-map-v2 .hcm-check-item{display:flex;align-items:center;gap:10px;width:100%;padding:11px 8px;border:0;border-bottom:1px solid rgba(255,255,255,.055);border-radius:7px;background:transparent;color:#d6d6d2;text-align:left;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-check-item:hover{background:rgba(255,255,255,.045)}\n'+
'.xrmpe-winter-map-v2 .hcm-check-box{display:grid;place-items:center;width:16px;height:16px;flex:0 0 16px;border:1px solid #73746f;border-radius:5px;color:#c6d49a;font-size:10px}\n'+
'.xrmpe-winter-map-v2 .hcm-check-item.is-found .hcm-check-box{border-color:#899c53;background:rgba(89,101,44,.28)}\n'+
'.xrmpe-winter-map-v2 .hcm-check-info{display:block;min-width:0}\n'+
'.xrmpe-winter-map-v2 .hcm-check-info strong{display:block;overflow:hidden;color:#e1e1de;font-size:11px;font-weight:550;text-overflow:ellipsis;white-space:nowrap}\n'+
'.xrmpe-winter-map-v2 .hcm-check-info small{display:none}\n'+
'.xrmpe-winter-map-v2 .hcm-popup{position:fixed;inset:0;z-index:1000002;display:grid;place-items:center;padding:24px;background:rgba(5,5,5,.68);backdrop-filter:blur(9px)}\n'+
'.xrmpe-winter-map-v2 .hcm-popup[hidden]{display:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-card{position:relative;width:min(680px,94vw);max-height:88vh;overflow:auto;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:#191a1c;box-shadow:0 25px 90px #000a}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-close{position:absolute;z-index:5;top:12px;right:12px;width:34px;height:34px;border:1px solid #ffffff22;border-radius:9px;background:#141414bb;color:white;font-size:23px;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-content{color:#dbe3e6}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-hero{position:relative;height:270px;background:#101113;overflow:hidden}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-image{display:block;width:100%;height:100%;object-fit:cover}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-hero:after{content:"";position:absolute;inset:30% 0 0;background:linear-gradient(transparent,rgba(8,8,8,.86));pointer-events:none}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-hero-title{position:absolute;z-index:2;left:22px;bottom:18px;color:#fff;font-size:23px;font-weight:700;text-shadow:0 2px 12px #000}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-category-badge{position:absolute;z-index:3;left:16px;top:16px;padding:7px 10px;border:1px solid rgba(255,255,255,.22);border-radius:7px;background:rgba(20,20,20,.70);color:#f0d6c1;font-size:10px;font-weight:650;backdrop-filter:blur(10px)}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-details{padding:0}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-title,.xrmpe-winter-map-v2 .hcm-popup-category{display:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-description{padding:20px 22px 18px;color:#c4c4c0;font-size:15px;line-height:1.75}\n'+
'.xrmpe-winter-map-v2 .hcm-description img{max-width:100%;height:auto}\n'+
'.xrmpe-winter-map-v2 .hcm-item-chip{display:inline-block;margin:2px;padding:3px 7px;border:1px solid var(--hcm-line);border-radius:5px;color:var(--hcm-copper-bright)}\n'+
'.xrmpe-winter-map-v2 .hcm-stash-table{width:100%;border-collapse:separate;border-spacing:0;margin:4px 0 0;border:1px solid rgba(255,255,255,.08);border-radius:9px;overflow:hidden;font-size:12px}\n'+
'.xrmpe-winter-map-v2 .hcm-stash-table th,.xrmpe-winter-map-v2 .hcm-stash-table td{padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.06);text-align:left}\n'+
'.xrmpe-winter-map-v2 .hcm-stash-table th{background:rgba(255,255,255,.045);color:#a9a9a4;font-size:10px;font-weight:650}\n'+
'.xrmpe-winter-map-v2 .hcm-stash-table tr:last-child td{border-bottom:0}\n'+
'.xrmpe-winter-map-v2 .hcm-stash-table td:last-child,.hcm-stash-table th:last-child{text-align:right;width:100px;color:var(--hcm-copper-bright)}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:0 22px 20px}\n'+
'.xrmpe-winter-map-v2 .hcm-action-button,.xrmpe-winter-map-v2 .hcm-popup-link{display:flex;align-items:center;justify-content:center;min-height:44px;padding:10px 12px;border:1px solid rgba(255,255,255,.10);border-radius:9px;background:rgba(255,255,255,.035);color:#e5e5e1;font-size:11px;font-weight:600;text-decoration:none;cursor:pointer;transition:background .18s,border-color .18s}\n'+
'.xrmpe-winter-map-v2 .hcm-action-button.is-active{border-color:rgba(137,156,83,.55);background:rgba(89,101,44,.20);color:#d7e3b4}\n'+
'.xrmpe-winter-map-v2 .hcm-popup-link{margin:0 22px 22px}\n'+
'.xrmpe-winter-map-v2 .hcm-map-launcher{display:none!important}\n'+
'.xrmpe-winter-map-v2 .hcm-focus-reset{width:100%;margin:0 0 10px;padding:9px;border:1px solid rgba(189,150,108,.25);border-radius:8px;background:rgba(189,150,108,.07);color:#e8e8e3;text-align:left;font-size:10px;cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-sidebar-collapsed{grid-template-columns:0 minmax(0,1fr) 320px}\n'+
'.xrmpe-winter-map-v2 .hcm-sidebar-collapsed .hcm-sidebar{visibility:hidden}\n'+
'.xrmpe-winter-map-v2 .hcm-inspector-open{grid-template-columns:340px minmax(0,1fr) 320px}\n'+
'@media(max-width:1100px){.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:300px minmax(0,1fr)}.xrmpe-winter-map-v2 .hcm-inspector{display:none;position:absolute;right:0;top:0;bottom:0;width:320px;z-index:8}.xrmpe-winter-map-v2 .hcm-inspector-open .hcm-inspector{display:flex}.xrmpe-winter-map-v2 .hcm-map{grid-column:2}.xrmpe-winter-map-v2 .hcm-sidebar-collapsed{grid-template-columns:0 minmax(0,1fr)}}\n'+
'@media(max-width:680px){.xrmpe-winter-map-v2.hcm-map-inline{height:78vh!important;min-height:480px!important}.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:minmax(0,1fr)}.xrmpe-winter-map-v2 .hcm-sidebar{position:absolute;z-index:7;left:0;top:0;bottom:0;width:min(340px,88vw);box-shadow:12px 0 40px #0008}.xrmpe-winter-map-v2 .hcm-map{grid-column:1;grid-row:1}.xrmpe-winter-map-v2 .hcm-inspector{top:0}.xrmpe-winter-map-v2 .hcm-sidebar-collapsed .hcm-sidebar{display:none}.xrmpe-winter-map-v2 .hcm-panel{padding:18px 16px}.xrmpe-winter-map-v2 .hcm-popup{padding:10px}.xrmpe-winter-map-v2 .hcm-popup-hero{height:190px}.xrmpe-winter-map-v2 .hcm-popup-hero-title{font-size:18px}.xrmpe-winter-map-v2 .hcm-popup-actions{padding-left:14px;padding-right:14px}.xrmpe-winter-map-v2 .hcm-description{padding-left:14px;padding-right:14px}}\n'+
'.xrmpe-winter-map-v2 .hcm-map-expand{position:absolute;left:14px;top:14px;z-index:5;min-height:38px;padding:0 13px;border:1px solid rgba(255,255,255,.13);border-radius:9px;background:rgba(24,25,27,.78);color:#e8e8e4;font-size:10px;font-weight:650;backdrop-filter:blur(12px);cursor:pointer}\n'+
'.xrmpe-winter-map-v2 .hcm-map-expand:hover{border-color:rgba(189,150,108,.48);color:#d6a584}\n'+
'.xrmpe-winter-map-v2 .xw-map-data{display:none!important;visibility:hidden!important;height:0!important;max-height:0!important;overflow:hidden!important}\n';
  style.textContent += '.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:340px minmax(0,1fr)!important;grid-template-rows:154px minmax(0,1fr)!important}'+
'.xrmpe-winter-map-v2 .hcm-topbar{grid-column:1/-1;grid-row:1;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:9px 20px;border-bottom:1px solid var(--hcm-line);background:rgba(20,20,20,.96);min-width:0}'+
'.xrmpe-winter-map-v2 .hcm-topbar-brand{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;text-align:center}'+
'.xrmpe-winter-map-v2 .hcm-topbar-logo{width:39px;height:39px;object-fit:contain;flex:0 0 39px}'+
'.xrmpe-winter-map-v2 .hcm-topbar-caption{font-family:Impact,\"Arial Narrow\",sans-serif;font-size:21px;line-height:1.05;letter-spacing:1.8px;text-transform:uppercase;color:#e8e5df}'+
'.xrmpe-winter-map-v2 .hcm-topbar-location{margin-top:6px;font-family:Impact,\"Arial Narrow\",sans-serif;font-size:15px;letter-spacing:1.2px;text-transform:uppercase;color:var(--hcm-copper-bright)}'+
'.xrmpe-winter-map-v2 .hcm-topbar-tools{display:flex;gap:8px;flex:0 0 auto;width:min(360px,100%)}'+
'.xrmpe-winter-map-v2 .hcm-sidebar{grid-column:1;grid-row:2;min-height:0}'+
'.xrmpe-winter-map-v2 .hcm-map{grid-column:2;grid-row:2}'+
'.xrmpe-winter-map-v2 .hcm-inspector{display:flex!important;flex-direction:column;margin:16px 0 18px;padding:14px 0 0;border-top:1px solid var(--hcm-line)}'+
'.xrmpe-winter-map-v2 .hcm-favorites{margin:0 0 18px;padding:0 0 16px;border-bottom:1px solid var(--hcm-line)}'+
'.xrmpe-winter-map-v2 .hcm-section-label{display:block;margin:0 0 10px;color:var(--hcm-copper);font-size:9px;font-weight:750;letter-spacing:1.1px}'+
'.xrmpe-winter-map-v2 .hcm-favorite-list{display:grid;gap:4px}'+
'.xrmpe-winter-map-v2 .hcm-favorite-empty{color:var(--hcm-muted);font-size:11px;line-height:1.5}'+
'.xrmpe-winter-map-v2 .hcm-sidebar-collapsed{grid-template-columns:0 minmax(0,1fr)!important}'+
'@media(max-width:1100px){.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:290px minmax(0,1fr)!important}}'+
'@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(480px,1fr)!important}.xrmpe-winter-map-v2 .hcm-topbar{grid-row:1;align-items:flex-start;flex-direction:column;padding:12px 15px;gap:10px}.xrmpe-winter-map-v2 .hcm-topbar-logo{width:46px;height:46px;flex-basis:46px}.xrmpe-winter-map-v2 .hcm-topbar-caption{font-size:16px}.xrmpe-winter-map-v2 .hcm-topbar-tools{width:100%}.xrmpe-winter-map-v2 .hcm-sidebar{grid-column:1;grid-row:2;position:absolute;z-index:7;left:0;top:0;bottom:0;width:min(340px,88vw)}.xrmpe-winter-map-v2 .hcm-map{grid-column:1;grid-row:2}}'+
'.xrmpe-winter-map-v2 .hcm-stash-item-cell{display:flex;align-items:center;gap:9px}.xrmpe-winter-map-v2 .hcm-stash-item-icon{display:inline-grid;place-items:center;width:30px;height:30px;flex:0 0 30px}.xrmpe-winter-map-v2 .hcm-stash-item-icon img{max-width:28px;max-height:28px;object-fit:contain}.xrmpe-winter-map-v2 .hcm-copy-link{grid-column:1/-1}'+
'.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:340px minmax(0,1fr) 320px!important;grid-template-rows:minmax(0,1fr)!important}'+
'.xrmpe-winter-map-v2 .hcm-topbar{display:none!important}'+
'.xrmpe-winter-map-v2 .hcm-sidebar{grid-column:1!important;grid-row:1!important;border-right:1px solid var(--hcm-line)}'+
'.xrmpe-winter-map-v2 .hcm-map{grid-column:2!important;grid-row:1!important}'+
'.xrmpe-winter-map-v2 .hcm-inspector{grid-column:3!important;grid-row:1!important;display:flex!important;flex-direction:column;min-width:0;margin:0!important;padding:20px 16px!important;border-top:0!important;border-left:1px solid var(--hcm-line);overflow-y:auto}'+
'.xrmpe-winter-map-v2 .hcm-inspector-section{display:flex;flex-direction:column;min-height:0;flex:1}'+
'.xrmpe-winter-map-v2 .hcm-inspector-head{padding:14px 4px;border-bottom:1px solid var(--hcm-line)}'+
'.xrmpe-winter-map-v2 .hcm-checklist-list{flex:1;min-height:0;overflow:auto;padding:8px 0 18px}'+
'.xrmpe-winter-map-v2 .hcm-topbar-brand{display:flex;flex-direction:column;align-items:flex-start;gap:9px;padding:2px 0 18px;border-bottom:1px solid var(--hcm-line);text-align:left}'+
'.xrmpe-winter-map-v2 .hcm-topbar-logo{width:62px;height:48px;object-fit:contain;object-position:left center}'+
'.xrmpe-winter-map-v2 .hcm-topbar-caption,.xrmpe-winter-map-v2 .hcm-topbar-location{font-family:Impact,"Arial Narrow",sans-serif;text-transform:uppercase;letter-spacing:1.4px}'+
'.xrmpe-winter-map-v2 .hcm-topbar-caption{font-size:21px;line-height:1.1;color:#e8e5df}'+
'.xrmpe-winter-map-v2 .hcm-topbar-location{margin-top:5px;font-size:15px;color:var(--hcm-copper-bright)}'+
'.xrmpe-winter-map-v2 .hcm-panel-tools{margin:14px 0 18px}'+
'.xrmpe-winter-map-v2 .hcm-popup-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px 12px}'+
'.xrmpe-winter-map-v2 .hcm-popup-heading-title{margin:0;color:#ededeb;font-size:19px;font-weight:650;line-height:1.25}'+
'.xrmpe-winter-map-v2 .hcm-copy-icon{display:grid;place-items:center;width:36px;height:36px;flex:0 0 36px;padding:0;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(255,255,255,.035);color:#d6a584;cursor:pointer}'+
'.xrmpe-winter-map-v2 .hcm-copy-icon svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
'.xrmpe-winter-map-v2 .hcm-copy-icon.is-copied{border-color:rgba(137,156,83,.65);color:#c6d49a}'+
'.xrmpe-winter-map-v2 .hcm-stash-item-icon{width:58px;height:58px;flex:0 0 58px}'+
'.xrmpe-winter-map-v2 .hcm-stash-item-icon img{display:block;width:54px!important;height:54px!important;max-width:54px!important;max-height:54px!important;object-fit:contain}'+
'@media(max-width:1100px){.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:290px minmax(0,1fr)!important}.xrmpe-winter-map-v2 .hcm-inspector{display:none!important;position:absolute;right:0;top:0;bottom:0;width:320px;z-index:8}.xrmpe-winter-map-v2 .hcm-inspector-open .hcm-inspector{display:flex!important}}'+
'@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-shell{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important}.xrmpe-winter-map-v2 .hcm-sidebar{position:absolute;z-index:7;left:0;top:0;bottom:0;width:min(340px,88vw)}.xrmpe-winter-map-v2 .hcm-map{grid-column:1!important;grid-row:1!important}.xrmpe-winter-map-v2 .hcm-inspector{width:min(320px,88vw);padding:14px!important}}';
  style.textContent += '.xrmpe-winter-map-v2 .hcm-brand-caption,.xrmpe-winter-map-v2 .hcm-location-title,.xrmpe-winter-map-v2 .hcm-category-group-name,.xrmpe-winter-map-v2 .hcm-inspector-kicker,.xrmpe-winter-map-v2 .hcm-inspector-title,.xrmpe-winter-map-v2 .hcm-section-label,.xrmpe-winter-map-v2 .hcm-popup-hero-title,.xrmpe-winter-map-v2 .hcm-popup-category-badge{font-family:var(--sidebar-subtitle-font-family,var(--body-font-family)),sans-serif!important}'+
  '.xrmpe-winter-map-v2 .hcm-brand-caption{color:#c9c9c5!important;font-size:14px!important;font-weight:600!important;letter-spacing:.45px!important}'+
  '.xrmpe-winter-map-v2 .hcm-location-title{color:#9b9c9e!important;font-size:11px!important;font-weight:450!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero-title{display:flex;align-items:center;gap:9px;max-width:calc(100% - 44px);color:#e5e5e1!important;font-size:21px!important;font-weight:650!important;line-height:1.2;text-shadow:0 2px 10px #000!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero-title-text{min-width:0}'+
  '.xrmpe-winter-map-v2 .hcm-copy-icon{display:inline-grid;place-items:center;width:28px;height:28px;flex:0 0 28px;padding:0;border:0!important;border-radius:5px;background:transparent!important;color:rgba(235,235,230,.72)!important;cursor:pointer;opacity:.78;transition:color .15s,opacity .15s,background .15s}'+
  '.xrmpe-winter-map-v2 .hcm-copy-icon:hover{color:#fff!important;opacity:1;background:rgba(255,255,255,.10)!important}'+
  '.xrmpe-winter-map-v2 .hcm-copy-icon svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
  '.xrmpe-winter-map-v2 .hcm-copy-icon.is-copied{color:#c6d49a!important;opacity:1}';
  style.textContent += '\n/* HCM FINAL UI REFINEMENT — typography, filters and stable sidebar control */\n.xrmpe-winter-map-v2 .hcm-shell,.xrmpe-winter-map-v2 .hcm-sidebar,.xrmpe-winter-map-v2 .hcm-inspector,.xrmpe-winter-map-v2 .hcm-panel,.xrmpe-winter-map-v2 .hcm-category,.xrmpe-winter-map-v2 .hcm-tool-button,.xrmpe-winter-map-v2 .hcm-search,.xrmpe-winter-map-v2 .hcm-check-item,.xrmpe-winter-map-v2 .hcm-description,.xrmpe-winter-map-v2 .hcm-inspector-stats{font-family:var(--body-font-family,\'NHGRegular\'),sans-serif!important}\n.xrmpe-winter-map-v2 .hcm-inspector-title,.xrmpe-winter-map-v2 .hcm-brand-caption,.xrmpe-winter-map-v2 .hcm-topbar-caption,.xrmpe-winter-map-v2 .hcm-topbar-location,.xrmpe-winter-map-v2 .hcm-popup-hero-title{font-family:var(--title-font-family,\'NHGLight\'),sans-serif!important}\n.xrmpe-winter-map-v2 .hcm-topbar-caption{display:block;font-size:13px!important;font-weight:400!important;line-height:1.25;letter-spacing:2.1px!important;color:#aeb1b2!important;text-transform:uppercase}\n.xrmpe-winter-map-v2 .hcm-topbar-location{display:block;margin-top:5px;font-size:23px!important;font-weight:400!important;line-height:1.15;letter-spacing:.45px!important;color:#d0d1ce!important;text-transform:uppercase}\n.xrmpe-winter-map-v2 .hcm-topbar-titles{position:relative;padding-left:11px}\n.xrmpe-winter-map-v2 .hcm-topbar-titles:before{content:"";position:absolute;left:0;top:2px;bottom:2px;width:2px;background:rgba(189,150,108,.48)}\n.xrmpe-winter-map-v2 .hcm-category-group.is-collapsed .hcm-category-grid,.xrmpe-winter-map-v2 .hcm-category-group.is-collapsed .hcm-category-group-description{display:none!important}\n.xrmpe-winter-map-v2 .hcm-category.is-off{opacity:.38!important;background:rgba(0,0,0,.16)!important;border-color:rgba(255,255,255,.025)!important;text-decoration:line-through;text-decoration-color:rgba(210,210,205,.35)}\n.xrmpe-winter-map-v2 .hcm-search{outline:none!important;box-shadow:none!important;caret-color:#bd966c!important;transition:border-color .16s,background .16s!important}\n.xrmpe-winter-map-v2 .hcm-search:focus,.xrmpe-winter-map-v2 .hcm-search:focus-visible{outline:none!important;box-shadow:0 0 0 2px rgba(189,150,108,.12)!important;border-color:rgba(189,150,108,.42)!important;background:rgba(189,150,108,.055)!important;color:#deded9!important}\n.xrmpe-winter-map-v2 .hcm-search::-webkit-search-cancel-button{filter:grayscale(1) opacity(.45)}\n.xrmpe-winter-map-v2 .hcm-description p{margin:0 0 9px}\n.xrmpe-winter-map-v2 .hcm-description p + ul,.xrmpe-winter-map-v2 .hcm-description p + ol,.xrmpe-winter-map-v2 .hcm-description p + table,.xrmpe-winter-map-v2 .hcm-description p + h2,.xrmpe-winter-map-v2 .hcm-description p + h3,.xrmpe-winter-map-v2 .hcm-description p + h4{margin-top:13px!important}\n.xrmpe-winter-map-v2 .hcm-description ul,.xrmpe-winter-map-v2 .hcm-description ol{margin-bottom:10px}\n.xrmpe-winter-map-v2 .hcm-sidebar-close{display:none!important}\n.xrmpe-winter-map-v2 .hcm-sidebar-toggle{position:absolute;z-index:20;left:12px;top:12px;display:grid;place-items:center;width:36px;height:36px;padding:0;border:1px solid rgba(255,255,255,.13);border-radius:8px;background:rgba(20,21,22,.88);color:#d1d2ce;font:22px/1 var(--body-font-family,\'NHGRegular\'),sans-serif;cursor:pointer;backdrop-filter:blur(12px);box-shadow:0 4px 14px rgba(0,0,0,.22);transition:background .16s,border-color .16s,color .16s}\n.xrmpe-winter-map-v2 .hcm-sidebar-toggle:hover{background:rgba(43,44,45,.96);border-color:rgba(189,150,108,.42);color:#e4e3dd}\n.xrmpe-winter-map-v2 .hcm-sidebar-collapsed{grid-template-columns:0 minmax(0,1fr) 320px!important}\n.xrmpe-winter-map-v2 .hcm-sidebar-collapsed .hcm-sidebar{visibility:hidden!important;pointer-events:none!important}\n@media(max-width:1100px){.xrmpe-winter-map-v2 .hcm-sidebar-collapsed{grid-template-columns:0 minmax(0,1fr)!important}}\n';
  style.textContent += '\n/* HCM FAVORITES PANEL + RELIABLE SIDEBAR TOGGLE */\n.xrmpe-winter-map-v2 .hcm-favorites{margin:0 0 18px!important;padding:0 0 16px!important;border-bottom:1px solid rgba(255,255,255,.09)!important;background:transparent!important;box-shadow:none!important}\n.xrmpe-winter-map-v2 .hcm-favorites-head{padding:14px 4px 10px!important;border-bottom:0!important}\n.xrmpe-winter-map-v2 .hcm-favorites-head .hcm-inspector-kicker{color:var(--hcm-copper)!important;font-size:9px!important;letter-spacing:.8px!important;font-weight:700!important}\n.xrmpe-winter-map-v2 .hcm-favorites-head .hcm-inspector-title{color:#ededeb!important;font-size:18px!important;font-weight:600!important;letter-spacing:0!important}\n.xrmpe-winter-map-v2 .hcm-favorites-stats{display:flex!important;align-items:center;gap:7px;padding:0 4px 10px!important;color:#85898c!important;font-size:10px!important}\n.xrmpe-winter-map-v2 .hcm-favorites-stats .hcm-checklist-count{color:#c4c6c2!important;font-size:13px!important;font-weight:500!important}\n.xrmpe-winter-map-v2 .hcm-favorite-list{display:grid;gap:4px;padding:0 2px}\n.xrmpe-winter-map-v2 .hcm-favorite-item{width:100%;min-height:43px;padding:7px 9px!important;border:1px solid rgba(255,255,255,.055)!important;border-radius:6px!important;background:rgba(255,255,255,.018)!important;box-shadow:none!important;color:#c8cac7!important;text-align:left!important;transition:background .16s,border-color .16s!important}\n.xrmpe-winter-map-v2 .hcm-favorite-item:hover{background:rgba(255,255,255,.045)!important;border-color:rgba(255,255,255,.11)!important;box-shadow:none!important;color:#e0e1dc!important}\n.xrmpe-winter-map-v2 .hcm-favorite-item .hcm-check-info strong{font-size:11px!important;font-weight:500!important}\n.xrmpe-winter-map-v2 .hcm-favorite-item .hcm-check-info small{color:#85898c!important;font-size:9px!important}\n.xrmpe-winter-map-v2 .hcm-favorite-empty{padding:10px 9px!important;border-left:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.018)!important;color:#85898c!important;font-size:10px!important}\n.xrmpe-winter-map-v2 .hcm-sidebar-toggle{touch-action:manipulation;pointer-events:auto!important;z-index:50!important}\n.xrmpe-winter-map-v2 .hcm-sidebar-collapsed .hcm-sidebar{visibility:hidden!important;pointer-events:none!important}\n@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-sidebar-collapsed .hcm-sidebar{display:none!important}}\n';
  style.textContent += '\n/* HCM CONTROL SEPARATION + ESC COLLAPSE */\n.xrmpe-winter-map-v2 .hcm-map-expand{left:14px!important;right:auto!important;top:auto!important;bottom:54px!important;z-index:6!important;min-height:34px!important;padding:0 11px!important;font-size:10px!important;box-shadow:0 4px 16px rgba(0,0,0,.22)!important}\n.xrmpe-winter-map-v2 .hcm-sidebar-toggle{left:12px!important;top:12px!important;z-index:60!important}\n@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-map-expand{bottom:48px!important;left:12px!important}.xrmpe-winter-map-v2 .hcm-map-hint{bottom:10px!important;left:12px!important}}\n';
  style.textContent += "\n/* HCM NAV / ITEM PREVIEW / RESPONSIVE CONTROLS */\n.xrmpe-winter-map-v2 .hcm-topbar-brand{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:12px!important;width:100%!important;min-width:0!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo{display:block!important;width:100%!important;max-width:100%!important;height:auto!important;max-height:112px!important;flex:0 0 auto!important;object-fit:contain!important;object-position:center!important}\n.xrmpe-winter-map-v2 .hcm-topbar-titles{width:100%!important}\n.xrmpe-winter-map-v2 .hcm-shell{transition:grid-template-columns .24s ease}\n.xrmpe-winter-map-v2 .hcm-sidebar,.xrmpe-winter-map-v2 .hcm-inspector{transition:opacity .2s ease,transform .24s ease}\n.xrmpe-winter-map-v2 .hcm-map-controls{display:flex;align-items:center;gap:6px}\n.xrmpe-winter-map-v2 .hcm-zoom-readout{position:absolute;z-index:8;right:14px;bottom:14px;min-width:48px;padding:7px 9px;border:1px solid rgba(255,255,255,.12);border-radius:7px;background:rgba(20,21,22,.82);color:#d2d3ce;text-align:center;font:10px/1.2 var(--body-font-family,'NHGRegular'),sans-serif;font-variant-numeric:tabular-nums;backdrop-filter:blur(10px);pointer-events:none}\n.xrmpe-winter-map-v2 .hcm-stash-item-cell{overflow:visible!important}\n.xrmpe-winter-map-v2 .hcm-stash-item-icon{position:relative;display:inline-grid;place-items:center;width:68px!important;height:68px!important;flex:0 0 68px!important;overflow:visible!important;border-radius:7px;text-decoration:none!important}\n.xrmpe-winter-map-v2 .hcm-stash-item-icon img{display:block;width:64px!important;height:64px!important;max-width:64px!important;max-height:64px!important;object-fit:contain;transition:transform .16s ease,filter .16s ease}\n.xrmpe-winter-map-v2 .hcm-stash-item-icon:hover img,.xrmpe-winter-map-v2 .hcm-stash-item-icon:focus-visible img{transform:scale(1.07);filter:drop-shadow(0 4px 8px rgba(0,0,0,.35))}\n.xrmpe-winter-map-v2 .hcm-item-preview{position:absolute;left:50%;bottom:calc(100% + 7px);z-index:100;display:block;width:max-content;max-width:190px;padding:8px 10px;border:1px solid rgba(255,255,255,.13);border-radius:7px;background:rgba(19,20,21,.97);box-shadow:0 8px 22px rgba(0,0,0,.38);color:#e5e5e1;text-align:left;opacity:0;visibility:hidden;transform:translate(-50%,4px);transition:opacity .14s ease,transform .14s ease,visibility .14s;pointer-events:none}\n.xrmpe-winter-map-v2 .hcm-item-preview strong,.xrmpe-winter-map-v2 .hcm-item-preview small{display:block;white-space:normal}\n.xrmpe-winter-map-v2 .hcm-item-preview strong{font-size:10px;font-weight:600;line-height:1.3}\n.xrmpe-winter-map-v2 .hcm-item-preview small{margin-top:3px;color:#a3a5a2;font-size:9px;line-height:1.3}\n.xrmpe-winter-map-v2 .hcm-stash-item-icon:hover .hcm-item-preview,.xrmpe-winter-map-v2 .hcm-stash-item-icon:focus-visible .hcm-item-preview{opacity:1;visibility:visible;transform:translate(-50%,0)}\n.xrmpe-winter-map-v2 .hcm-stash-item-name{color:#d8d9d4;text-decoration:none!important;transition:color .15s}\n.xrmpe-winter-map-v2 .hcm-stash-item-name:hover{color:var(--hcm-copper-bright)!important}\n.xrmpe-winter-map-v2 .hcm-map-controls .hcm-inspector-toggle{display:none}\n.xrmpe-winter-map-v2 .hcm-popup:not([hidden]) .hcm-popup-card{animation:hcmPopupIn .18s ease both}\n@keyframes hcmPopupIn{from{opacity:0;transform:translateY(7px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}\n@media(max-width:1100px){.xrmpe-winter-map-v2 .hcm-map-controls .hcm-inspector-toggle{display:grid}.xrmpe-winter-map-v2 .hcm-inspector-open .hcm-inspector{display:flex!important;opacity:1;transform:translateX(0)}.xrmpe-winter-map-v2 .hcm-inspector{transform:translateX(12px)}}\n@media(max-width:820px){.xrmpe-winter-map-v2 .hcm-shell{font-size:12px}.xrmpe-winter-map-v2 .hcm-panel{padding:16px 13px 20px}.xrmpe-winter-map-v2 .hcm-topbar-logo{max-height:86px!important}.xrmpe-winter-map-v2 .hcm-category{min-height:34px;padding:5px 7px}.xrmpe-winter-map-v2 .hcm-zoom-readout{right:10px;bottom:10px}}\n@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-topbar-brand{gap:8px!important;padding-bottom:12px!important}.xrmpe-winter-map-v2 .hcm-topbar-logo{max-height:70px!important;object-position:left center!important}.xrmpe-winter-map-v2 .hcm-map-controls{gap:4px}.xrmpe-winter-map-v2 .hcm-map-controls .hcm-control{width:34px;height:34px}.xrmpe-winter-map-v2 .hcm-zoom-readout{bottom:9px;right:9px}.xrmpe-winter-map-v2 .hcm-stash-item-icon{width:58px!important;height:58px!important;flex-basis:58px!important}.xrmpe-winter-map-v2 .hcm-stash-item-icon img{width:54px!important;height:54px!important;max-width:54px!important;max-height:54px!important}}\n";
  style.textContent += `
/* HCM INTERACTION FEEDBACK — red close hover and selected marker pulse */
.xrmpe-winter-map-v2 .hcm-popup-close,.xrmpe-winter-map-v2 .hcm-item-modal-close{transition:color .22s ease,border-color .22s ease,background .22s ease,box-shadow .22s ease,transform .22s ease!important}
.xrmpe-winter-map-v2 .hcm-popup-close:hover,.xrmpe-winter-map-v2 .hcm-item-modal-close:hover{color:#fff!important;border-color:rgba(226,74,74,.9)!important;background:rgba(132,29,29,.88)!important;box-shadow:0 0 0 1px rgba(226,74,74,.22),0 0 13px rgba(220,55,55,.42),inset 0 0 9px rgba(255,70,70,.12)!important;transform:scale(1.07)!important}
.xrmpe-winter-map-v2 .hcm-popup-close:active,.xrmpe-winter-map-v2 .hcm-item-modal-close:active{transform:scale(.94)!important}
.xrmpe-winter-map-v2 .hcm-pin.is-selected{z-index:15!important;animation:hcm-selected-marker-pulse 1.55s ease-in-out infinite!important}
.xrmpe-winter-map-v2 .hcm-pin.is-selected img{filter:drop-shadow(0 0 3px rgba(210,214,211,.48)) drop-shadow(0 0 7px rgba(210,214,211,.22))!important}
@keyframes hcm-selected-marker-pulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.16)}}
@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-pin.is-selected{animation:none!important}.xrmpe-winter-map-v2 .hcm-popup-close,.xrmpe-winter-map-v2 .hcm-item-modal-close{transition:none!important}}
`;
  style.textContent += '\n/* HCM POPUP TOOLBAR — copy and object actions grouped together */\n.xrmpe-winter-map-v2 .hcm-popup-toolbar{display:inline-flex;align-items:center;gap:3px;margin-left:7px;flex:0 0 auto;position:relative;z-index:8}.xrmpe-winter-map-v2 .hcm-popup-hero-title{right:10px!important;max-width:calc(100% - 20px)!important}.xrmpe-winter-map-v2 .hcm-popup-icon-action{display:inline-grid!important;place-items:center;width:29px!important;height:29px!important;min-width:29px!important;min-height:29px!important;flex:0 0 29px!important;padding:0!important;margin:0!important;border:0!important;border-radius:5px!important;background:transparent!important;color:rgba(235,235,230,.76)!important;text-decoration:none!important;opacity:.84;cursor:pointer;pointer-events:auto!important;transition:color .15s,opacity .15s,background .15s}.xrmpe-winter-map-v2 .hcm-popup-icon-action:hover{color:#fff!important;opacity:1;background:rgba(255,255,255,.11)!important}.xrmpe-winter-map-v2 .hcm-popup-icon-action svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.xrmpe-winter-map-v2 .hcm-popup-close{z-index:30!important;pointer-events:auto!important;cursor:pointer!important}.xrmpe-winter-map-v2 .hcm-popup-hero{height:158px!important}.xrmpe-winter-map-v2 .hcm-popup-image{object-fit:cover!important}';
  style.textContent += "/* HCM POPUP INTERACTION + COPY-STYLE ICON ACTIONS */\n.xrmpe-winter-map-v2 .hcm-popup{pointer-events:none!important}\n.xrmpe-winter-map-v2 .hcm-popup-card{pointer-events:auto!important}\n.xrmpe-winter-map-v2 .hcm-popup-actions{display:flex!important;align-items:center;justify-content:flex-end;gap:7px;padding:10px 14px 13px!important;border-top:1px solid rgba(255,255,255,.07)}\n.xrmpe-winter-map-v2 .hcm-popup-icon-action{display:inline-grid!important;place-items:center;width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;flex:0 0 32px!important;padding:0!important;margin:0!important;border:0!important;border-radius:6px!important;background:transparent!important;color:rgba(235,235,230,.72)!important;text-decoration:none!important;opacity:.82;cursor:pointer;transition:color .15s,opacity .15s,background .15s}\n.xrmpe-winter-map-v2 .hcm-popup-icon-action:hover{color:#fff!important;opacity:1;background:rgba(255,255,255,.10)!important}\n.xrmpe-winter-map-v2 .hcm-popup-icon-action svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n.xrmpe-winter-map-v2 .hcm-popup-icon-action.is-active{color:#c6d49a!important;opacity:1}\n";
  style.textContent += '\n/* HCM SIDEBAR FINISH — unified favorites heading and map hint removed */\n.xrmpe-winter-map-v2 .hcm-favorites-head{padding:14px 4px!important;border-bottom:1px solid var(--hcm-line)!important}\n.xrmpe-winter-map-v2 .hcm-favorites-head .hcm-inspector-kicker{color:var(--hcm-copper)!important}\n.xrmpe-winter-map-v2 .hcm-favorites-head .hcm-inspector-title{color:#ededeb!important}\n.xrmpe-winter-map-v2 .hcm-map-hint{display:none!important}\n';
  style.textContent += "\n/* HCM MAP SCALE / ICONS / STASH CONTENT UPDATE */\n"+
  ".xrmpe-winter-map-v2 .hcm-pin{width:31px!important;height:31px!important}\n"+
  ".xrmpe-winter-map-v2 .hcm-category-icon{width:19px!important;height:19px!important;flex-basis:19px!important}\n"+
  ".xrmpe-winter-map-v2 .hcm-popup-hero{height:210px!important;min-height:210px!important;max-height:210px!important}\n"+
  ".xrmpe-winter-map-v2 .hcm-popup-card{width:min(430px,94vw)!important}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-heading{margin:0 0 12px;color:#d6a584;font-size:12px;font-weight:650;letter-spacing:.2px}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-items{display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:0 20px 20px}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-item{display:flex;align-items:center;gap:6px;min-height:62px;padding:5px 8px;border:1px solid rgba(255,255,255,.09);border-radius:9px;background:rgba(255,255,255,.025)}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-item-icon{position:relative;display:grid;place-items:center;width:58px;height:58px;flex:0 0 58px}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-item-icon img{display:block;width:54px;height:54px;max-width:54px;max-height:54px;object-fit:contain}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-item-count{display:grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border:1px solid rgba(189,150,108,.24);border-radius:6px;background:rgba(189,150,108,.10);color:#d6a584;font-size:11px;font-weight:650;font-variant-numeric:tabular-nums}\n"+
  ".xrmpe-winter-map-v2 .hcm-stash-content{padding-top:16px}\n";

  style.textContent += '\n/* HCM STASH POPUP CONTAINMENT + SEARCH + MAP PIN REFINEMENT */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;padding:12px 18px 18px 22px!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-stash-heading{display:block!important;margin:0 0 12px 3px!important;padding:0!important;color:#d6a584!important;font-size:13px!important;font-weight:700!important;line-height:1.5!important;letter-spacing:.2px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description{display:block!important;position:relative!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;padding:0!important;overflow:hidden!important;overflow-wrap:anywhere!important;color:#e5e4df!important;font-size:13px!important;line-height:1.55!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description *{box-sizing:border-box!important;max-width:100%!important;min-width:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description img{display:inline-block!important;position:static!important;float:none!important;width:auto!important;height:auto!important;max-width:min(76px,100%)!important;max-height:76px!important;object-fit:contain!important;vertical-align:middle!important;margin:3px 7px 3px 0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description table{display:block!important;width:100%!important;max-width:100%!important;table-layout:fixed!important;overflow:hidden!important;border-collapse:collapse!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description tr{max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description td,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description th{max-width:100%!important;padding:3px 4px!important;overflow-wrap:anywhere!important;vertical-align:middle!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description a,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description span,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description div{max-width:100%!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content{max-width:100%!important;min-width:0!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:286px!important;max-width:min(286px,72vw)!important;max-height:230px!important;overflow:hidden!important;white-space:normal!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{font-size:14px!important;font-weight:700!important;line-height:1.38!important;margin:0!important;padding:0 0 8px!important;border-bottom:1px solid rgba(255,255,255,.12)!important;color:#f2f1ed!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body{display:block!important;width:100%!important;max-width:100%!important;max-height:150px!important;margin-top:8px!important;overflow:auto!important;overflow-x:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description{display:block!important;width:100%!important;max-width:100%!important;max-height:140px!important;margin:0!important;padding:0!important;overflow:auto!important;overflow-x:hidden!important;overflow-wrap:anywhere!important;white-space:normal!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description *{box-sizing:border-box!important;max-width:100%!important;min-width:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description img{display:inline-block!important;position:static!important;float:none!important;width:auto!important;height:auto!important;max-width:38px!important;max-height:38px!important;object-fit:contain!important;vertical-align:middle!important;margin:2px 4px 2px 0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description table{display:block!important;width:100%!important;max-width:100%!important;table-layout:fixed!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description td,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description th{padding:2px 3px!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin{width:35px!important;height:35px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin>img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:contain!important}\n';

  style.textContent += '\n/* HCM DYNAMIC STASH GRID + CLEAR SKY TOOLTIP */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body{padding:13px 18px 20px!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-stash-heading{margin:7px 0 14px 8px!important;padding:0!important;font-size:13px!important;line-height:1.5!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash{width:100%!important;max-width:100%!important;min-width:0!important;overflow:visible!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description--stash hr{display:block!important;width:100%!important;margin:8px 0 13px!important;border:0!important;border-top:1px solid rgba(255,255,255,.13)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid{display:grid!important;gap:12px!important;align-items:center!important;justify-items:stretch!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:12px 0 0!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid-item{display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important;max-width:100%!important;overflow:hidden!important;padding:5px!important;border:1px solid rgba(255,255,255,.07)!important;border-radius:8px!important;background:rgba(255,255,255,.025)!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid-item table{display:table!important;width:auto!important;max-width:100%!important;margin:0 auto!important;table-layout:auto!important;border:0!important;background:transparent!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid-item td,.xrmpe-winter-map-v2 .hcm-stash-grid-item th{padding:2px!important;border:0!important;background:transparent!important;vertical-align:middle!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid-item img{display:block!important;float:none!important;position:static!important;width:auto!important;height:auto!important;max-width:clamp(78px,18vw,132px)!important;max-height:126px!important;object-fit:contain!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid-item a{display:inline-flex!important;align-items:center!important;justify-content:center!important;max-width:100%!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-grid-item span{max-width:100%!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip{width:320px!important;max-width:min(320px,76vw)!important;max-height:260px!important;overflow:auto!important;overflow-x:hidden!important;white-space:normal!important;text-align:left!important;padding:10px 11px!important;border:1px solid rgba(210,210,210,.48)!important;border-radius:0!important;background:rgba(13,15,18,.94)!important;color:#f0f0ec!important;box-shadow:0 5px 18px rgba(0,0,0,.72)!important;backdrop-filter:blur(4px)!important;text-shadow:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-title{display:block!important;margin:0 0 5px!important;padding:0!important;border:0!important;color:#e6a323!important;font-size:15px!important;font-weight:600!important;line-height:1.35!important;letter-spacing:.15px!important;white-space:normal!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body{display:block!important;width:100%!important;max-width:100%!important;max-height:190px!important;margin:0!important;overflow:auto!important;overflow-x:hidden!important;color:#f0f0ec!important;font-size:13px!important;line-height:1.42!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body .hcm-description{display:block!important;max-width:100%!important;margin:0!important;padding:0!important;color:#f0f0ec!important;font-size:13px!important;line-height:1.42!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body .hcm-description p{margin:0 0 5px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-link{display:block!important;margin-top:7px!important;color:#16d6df!important;font-size:13px!important;text-decoration:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-link:hover{text-decoration:underline!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{gap:5px!important;margin-top:3px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{padding:2px!important;border:0!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{max-width:clamp(40px,9vw,66px)!important;max-height:66px!important}\n';

  style.textContent += '\n/* HCM STASH GRID OVERRIDES — higher specificity than legacy item rules */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description .hcm-stash-grid{display:grid!important;width:100%!important;max-width:100%!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description .hcm-stash-grid .hcm-stash-grid-item table{display:table!important;width:auto!important;max-width:100%!important;table-layout:auto!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description .hcm-stash-grid .hcm-stash-grid-item img{max-width:clamp(78px,18vw,132px)!important;max-height:126px!important;width:auto!important;height:auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description .hcm-stash-grid .hcm-stash-grid-item img{max-width:clamp(52px,10vw,76px)!important;max-height:76px!important}\n';

  style.textContent += '\n/* HCM STASH TOOLTIP — CONTENT-FIT WIDTH, CENTERED LARGE ITEMS */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-heading,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{color:#e6a323!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:max-content!important;min-width:260px!important;max-width:84vw!important;max-height:330px!important;overflow:auto!important;overflow-x:hidden!important;white-space:normal!important;text-align:left!important;padding:12px 14px!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{font-size:15px!important;font-weight:700!important;line-height:1.4!important;margin:0 0 10px!important;padding:0 0 9px!important;border-bottom:1px solid rgba(255,255,255,.14)!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body{display:block!important;width:100%!important;max-width:none!important;max-height:none!important;min-width:0!important;margin:0!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description--stash{display:block!important;width:100%!important;max-width:none!important;min-width:0!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{display:grid!important;grid-template-columns:repeat(var(--hcm-stash-columns,3),minmax(125px,1fr))!important;gap:10px!important;align-items:center!important;justify-items:stretch!important;width:100%!important;max-width:none!important;min-width:0!important;margin:8px 0 0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-width:0!important;min-height:118px!important;padding:5px!important;overflow:hidden!important;box-sizing:border-box!important;background:rgba(255,255,255,.025)!important;border:1px solid rgba(255,255,255,.07)!important;border-radius:7px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item table{display:table!important;width:auto!important;max-width:100%!important;margin:0 auto!important;table-layout:auto!important;border:0!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item td,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item th{padding:2px!important;border:0!important;background:transparent!important;vertical-align:middle!important;text-align:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{display:block!important;float:none!important;position:static!important;width:auto!important;height:auto!important;max-width:132px!important;max-height:108px!important;object-fit:contain!important;object-position:center center!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;overflow:visible!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid{display:grid!important;grid-template-columns:repeat(var(--hcm-stash-columns,3),minmax(0,1fr))!important;gap:12px!important;width:100%!important;max-width:100%!important;margin:12px 0 0!important;justify-items:stretch!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item{display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important;min-height:150px!important;padding:6px!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item img{display:block!important;width:auto!important;height:auto!important;max-width:160px!important;max-height:138px!important;object-fit:contain!important;object-position:center center!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item a{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-width:0!important}\n';


  style.textContent += '\n/* HCM STASH ITEMS — REAL MEDIAWIKI .item GRID */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{display:grid!important;grid-template-columns:repeat(var(--hcm-stash-columns,3),minmax(0,1fr))!important;gap:10px!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:12px 0 0!important;padding:0!important;align-items:stretch!important;justify-items:stretch!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important;min-height:112px!important;max-width:100%!important;padding:6px!important;overflow:hidden!important;box-sizing:border-box!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:7px!important;background:rgba(255,255,255,.025)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__main{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:96px!important;margin:0!important;padding:0!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__body{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__body>a,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__body>span{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{display:block!important;position:static!important;float:none!important;width:100%!important;height:100px!important;max-width:100%!important;max-height:100px!important;object-fit:contain!important;object-position:center center!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__superimposed{position:absolute!important;z-index:2!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;pointer-events:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__label{padding:2px 5px!important;border-radius:4px!important;background:rgba(10,12,13,.88)!important;color:#f0d6a0!important;font-size:10px!important;line-height:1.2!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__main.sw-popup{height:auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{color:#e6a323!important;font-size:15px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{max-width:84vw!important;max-height:340px!important;overflow:auto!important;overflow-x:hidden!important}\n';


  style.textContent += '\n/* HCM STASH TOOLTIP COMPACT PATCH — FINAL OVERRIDES */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:320px!important;min-width:0!important;max-width:min(320px,82vw)!important;max-height:270px!important;padding:10px 11px!important;overflow-y:auto!important;overflow-x:hidden!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{display:grid!important;grid-template-columns:repeat(var(--hcm-stash-columns,3),minmax(0,1fr))!important;gap:6px!important;width:100%!important;max-width:100%!important;margin:7px auto 0!important;justify-content:center!important;align-items:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid:has(> .hcm-stash-grid-item:only-child){width:124px!important;grid-template-columns:minmax(0,1fr)!important;margin-left:auto!important;margin-right:auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{min-height:68px!important;height:68px!important;padding:3px!important;border-radius:6px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__main{min-height:60px!important;height:60px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{width:auto!important;height:auto!important;max-width:82px!important;max-height:62px!important;object-fit:contain!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__superimposed.item__label{position:absolute!important;left:50%!important;right:auto!important;top:0!important;bottom:auto!important;transform:translateX(-50%)!important;z-index:5!important;margin:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__label{white-space:nowrap!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin.is-found,.xrmpe-winter-map-v2 .hcm-pin.is-found:hover,.xrmpe-winter-map-v2 .hcm-pin.is-found:focus{filter:none!important;-webkit-filter:none!important;box-shadow:none!important;text-shadow:none!important;opacity:.48!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin.is-found img,.xrmpe-winter-map-v2 .hcm-pin.is-found svg{filter:none!important;-webkit-filter:none!important;box-shadow:none!important}\n';


  style.textContent += '\n/* HCM LATEST CORRECTION — NO SCROLL + COMPACT ITEMS + QUEST LAYOUT */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:286px!important;max-width:min(286px,78vw)!important;max-height:none!important;height:auto!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .mw-parser-output{max-height:none!important;height:auto!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{gap:5px!important;margin-top:6px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{height:62px!important;min-height:62px!important;padding:2px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__main{height:56px!important;min-height:56px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{max-width:76px!important;max-height:52px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__superimposed.item__label{font-size:9px!important;padding:1px 4px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-card{max-height:none!important;height:auto!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content{max-height:none!important;height:auto!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body{height:auto!important;max-height:none!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important;padding:0 16px 16px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .mw-parser-output{height:auto!important;max-height:none!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid{gap:8px!important;margin-top:8px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item{height:104px!important;min-height:104px!important;padding:5px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__main{height:92px!important;min-height:92px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item img{max-width:112px!important;max-height:88px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__superimposed.item__label{font-size:10px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash){width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;max-height:none!important;overflow:visible!important;overflow-wrap:normal!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) table{display:table!important;width:100%!important;max-width:100%!important;table-layout:auto!important;border-collapse:separate!important;border-spacing:0 7px!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) tbody{display:table-row-group!important;width:auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) tr{display:table-row!important;width:auto!important;max-width:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) td,.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) th{display:table-cell!important;max-width:none!important;min-width:0!important;vertical-align:middle!important;overflow-wrap:normal!important;padding:4px 7px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) img{display:block!important;float:none!important;width:auto!important;height:auto!important;max-width:112px!important;max-height:76px!important;object-fit:contain!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) ul,.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) ol{margin:6px 0!important;padding-left:22px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) li{display:list-item!important;margin:5px 0!important;overflow-wrap:normal!important}\n';

  style.textContent += '\n/* HCM STASH ICON ALIGNMENT — PRESERVE NATIVE IMAGE SIZE */\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__main,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__body,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .mw-default-size,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__body > a,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__body > span {\n  display:flex!important;\n  align-items:center!important;\n  justify-content:center!important;\n  text-align:center!important;\n  float:none!important;\n  min-width:0!important;\n  max-width:100%!important;\n  box-sizing:border-box!important;\n}\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__main,\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__body {\n  width:100%!important;\n  margin-left:auto!important;\n  margin-right:auto!important;\n}\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .mw-default-size {\n  width:auto!important;\n  margin:0 auto!important;\n}\n.xrmpe-winter-map-v2 .hcm-stash-grid-item img {\n  display:block!important;\n  position:static!important;\n  float:none!important;\n  width:auto!important;\n  height:auto!important;\n  max-width:100%!important;\n  max-height:100%!important;\n  object-fit:contain!important;\n  object-position:center!important;\n  margin:0 auto!important;\n}\n.xrmpe-winter-map-v2 .hcm-stash-grid-item .item__superimposed.item__label {\n  left:50%!important;\n  right:auto!important;\n  transform:translateX(-50%)!important;\n}\n';


  style.textContent += '\n/* HCM FULL STASH — COMPACT CELLS, TRUE VERTICAL/HORIZONTAL CENTER, NATIVE ICON SIZE */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;align-items:stretch!important;justify-items:stretch!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item{display:flex!important;align-items:center!important;justify-content:center!important;height:112px!important;min-height:112px!important;max-height:112px!important;padding:5px!important;box-sizing:border-box!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item>.item{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-width:0!important;margin:0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__main.sw-popup{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-height:0!important;max-height:100%!important;margin:0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__body{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-width:0!important;margin:0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .mw-default-size,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__body>a,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__body>span{display:flex!important;align-items:center!important;justify-content:center!important;float:none!important;width:auto!important;height:auto!important;max-width:100%!important;max-height:100%!important;margin:0 auto!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item img{display:block!important;position:static!important;float:none!important;width:auto!important;height:auto!important;max-width:100%!important;max-height:96px!important;object-fit:contain!important;object-position:center!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__superimposed.item__label{position:absolute!important;left:50%!important;right:auto!important;top:2px!important;bottom:auto!important;transform:translateX(-50%)!important;z-index:5!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__label{white-space:nowrap!important}\n';


  style.textContent += '\n/* HCM QUEST DESCRIPTION — FIXED TWO-COLUMN ROWS + FULL TOOLTIP */\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash){display:block!important;width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important;overflow-x:visible!important;overflow-y:visible!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) table{display:table!important;width:100%!important;max-width:100%!important;min-width:0!important;table-layout:fixed!important;border-collapse:separate!important;border-spacing:0 10px!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) tr{display:table-row!important;width:100%!important;max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) td:first-child,.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) th:first-child{width:112px!important;min-width:112px!important;max-width:112px!important;padding:2px 8px 2px 2px!important;text-align:center!important;vertical-align:middle!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) td:nth-child(2),.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) th:nth-child(2){width:auto!important;min-width:0!important;padding:2px 4px 2px 8px!important;text-align:left!important;vertical-align:middle!important;overflow-wrap:break-word!important;word-break:normal!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) td img,.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) th img{display:block!important;float:none!important;width:auto!important;height:auto!important;max-width:100px!important;max-height:68px!important;object-fit:contain!important;margin:0 auto!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) td p,.xrmpe-winter-map-v2 .hcm-description:not(.hcm-description--stash) td div{margin:0!important;text-align:inherit!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash){height:auto!important;max-height:none!important;overflow:visible!important;overflow-x:visible!important;overflow-y:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-pin-tooltip-body{height:auto!important;max-height:none!important;overflow:visible!important;overflow-x:visible!important;overflow-y:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description{height:auto!important;max-height:none!important;overflow:visible!important;overflow-x:visible!important;overflow-y:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description table{table-layout:fixed!important;width:100%!important;border-spacing:0 6px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description td:first-child,.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description th:first-child{width:94px!important;min-width:94px!important;max-width:94px!important;padding-right:6px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description td:nth-child(2),.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description th:nth-child(2){padding-left:6px!important;text-align:left!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:not(.hcm-pin-tooltip--stash) .hcm-description img{max-width:82px!important;max-height:56px!important}\n';


  style.textContent += '\n/* MARKER PANEL HEADER — CATEGORY ICON + CATEGORY + TITLE */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-card{width:min(680px,94vw)!important;max-height:90vh!important;overflow:auto!important;border-radius:2px!important;background:#111211!important;border:1px solid rgba(255,255,255,.12)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header{position:relative;display:flex!important;align-items:center!important;gap:14px!important;min-height:78px!important;padding:12px 62px 12px 18px!important;box-sizing:border-box!important;background:#101110!important;border-bottom:1px solid rgba(255,255,255,.12)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-icon{display:block!important;flex:0 0 42px!important;width:42px!important;height:42px!important;max-width:42px!important;max-height:42px!important;object-fit:contain!important;object-position:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-titles{display:flex!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;gap:3px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-category{color:#e4a10a!important;font-size:10px!important;font-weight:750!important;line-height:1.1!important;letter-spacing:2px!important;text-transform:uppercase!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-title{color:#deddd5!important;font-size:22px!important;font-weight:700!important;line-height:1.12!important;letter-spacing:-.2px!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-close{top:14px!important;right:14px!important;width:32px!important;height:32px!important;border:1px solid rgba(255,255,255,.18)!important;border-radius:0!important;background:#111!important;color:#8f8d83!important;font-size:21px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero{height:205px!important;min-height:205px!important;max-height:205px!important;border:0!important;border-radius:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero:after{display:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;min-height:42px!important;padding:4px 14px!important;border-bottom:1px solid rgba(255,255,255,.1)!important;background:#111211!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-toolbar{display:flex!important;align-items:center!important;gap:10px!important;margin:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action{width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;flex-basis:32px!important;color:#aaa99f!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action:hover,.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action.is-active{color:#e9a30c!important}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-marker-header{min-height:70px!important;padding-left:14px!important;gap:11px!important}.xrmpe-winter-map-v2 .hcm-marker-header-icon{width:36px!important;height:36px!important;flex-basis:36px!important}.xrmpe-winter-map-v2 .hcm-marker-header-title{font-size:19px!important}.xrmpe-winter-map-v2 .hcm-popup-hero{height:180px!important;min-height:180px!important;max-height:180px!important}}\n';


  style.textContent += '\n/* REFINED MARKER PANEL HEADER — REFERENCE MATCH */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup{background:rgba(4,5,6,.68)!important;backdrop-filter:blur(5px)!important;-webkit-backdrop-filter:blur(5px)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-card{width:min(430px,94vw)!important;max-height:88vh!important;overflow:hidden!important;border:1px solid rgba(215,205,180,.18)!important;border-radius:2px!important;background:#111211!important;box-shadow:0 18px 55px rgba(0,0,0,.58)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content{display:flex!important;flex-direction:column!important;color:#d8d6cd!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header{display:flex!important;align-items:center!important;gap:14px!important;min-height:70px!important;padding:10px 56px 10px 18px!important;box-sizing:border-box!important;background:#101110!important;border-bottom:1px solid rgba(255,255,255,.11)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-icon{display:block!important;flex:0 0 42px!important;width:42px!important;height:42px!important;max-width:42px!important;max-height:42px!important;object-fit:contain!important;object-position:center!important;opacity:.95!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-titles{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;justify-content:center!important;gap:2px!important;min-width:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-category{margin:0!important;color:#e4a20b!important;font-family:inherit!important;font-size:9px!important;font-weight:750!important;line-height:1.2!important;letter-spacing:2px!important;text-transform:uppercase!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-title{margin:0!important;color:#deddd5!important;font-family:inherit!important;font-size:21px!important;font-weight:720!important;line-height:1.13!important;letter-spacing:-.25px!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-close{top:13px!important;right:13px!important;width:31px!important;height:31px!important;padding:0!important;border:1px solid rgba(220,210,185,.22)!important;border-radius:0!important;background:#111!important;color:#89877e!important;font-size:21px!important;line-height:28px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero{position:relative!important;height:205px!important;min-height:205px!important;max-height:205px!important;margin:0!important;overflow:hidden!important;background:#0b0c0b!important;border:0!important;border-radius:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-image{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero:after{display:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;min-height:43px!important;padding:4px 13px!important;box-sizing:border-box!important;background:#111211!important;border-top:1px solid rgba(255,255,255,.08)!important;border-bottom:1px solid rgba(255,255,255,.1)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-toolbar{display:flex!important;align-items:center!important;gap:9px!important;margin:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action{display:grid!important;place-items:center!important;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;flex:0 0 30px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:#aaa99f!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action svg{width:18px!important;height:18px!important;stroke:currentColor!important;fill:none!important;stroke-width:1.7!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action:hover,.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action.is-active{color:#e7a20c!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-description{padding:16px 18px 18px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup--below .hcm-popup-card{border-radius:2px!important}\n'+
  '/* SIDE-BY-SIDE ITEM DETAILS: KEEP THE MARKER PANEL VISIBLE */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--with-item{left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;display:grid!important;place-items:center start!important;padding:18px 0 18px max(16px,calc(50% - 550px))!important;box-sizing:border-box!important;background:rgba(4,5,6,.68)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--with-item .hcm-popup-card{width:430px!important;max-width:calc(50vw - 28px)!important;max-height:88vh!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-item-modal{position:fixed!important;inset:0!important;z-index:1000010!important;display:block!important;padding:0!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;pointer-events:none!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-item-modal[hidden]{display:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-item-modal-card{position:fixed!important;left:calc(50% - 550px + 446px)!important;top:50%!important;transform:translateY(-50%)!important;width:654px!important;max-width:calc(50vw - 28px)!important;max-height:88vh!important;overflow:auto!important;padding:28px 30px 24px!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:2px!important;background:#101110!important;box-shadow:0 18px 55px rgba(0,0,0,.58)!important;pointer-events:auto!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-item-modal-close{top:12px!important;right:12px!important;width:32px!important;height:32px!important;border:1px solid rgba(255,255,255,.2)!important;border-radius:0!important;background:#111!important;color:#96948a!important}\n'+
  '@media(max-width:1120px){.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--with-item{place-items:center!important;padding:12px!important}.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--with-item .hcm-popup-card{display:none!important}.xrmpe-winter-map-v2 .hcm-item-modal{position:fixed!important;inset:0!important;display:grid!important;place-items:center!important;padding:12px!important;background:rgba(4,5,6,.78)!important;pointer-events:auto!important}.xrmpe-winter-map-v2 .hcm-item-modal-card{position:relative!important;left:auto!important;top:auto!important;transform:none!important;width:min(760px,96vw)!important;max-width:96vw!important;max-height:90vh!important}}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-marker-header{min-height:66px!important;padding-left:14px!important;gap:11px!important}.xrmpe-winter-map-v2 .hcm-marker-header-icon{width:36px!important;height:36px!important;flex-basis:36px!important}.xrmpe-winter-map-v2 .hcm-marker-header-title{font-size:19px!important}.xrmpe-winter-map-v2 .hcm-popup-hero{height:178px!important;min-height:178px!important;max-height:178px!important}}\n';


  style.textContent += '\n/* MARKER HEADER REFINEMENT — COMPACT TYPOGRAPHY + FLOATING ACTIONS */\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header{min-height:78px!important;height:86px!important;padding:10px 58px 10px 18px!important;gap:12px!important;background:#101110!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-icon{width:38px!important;height:38px!important;max-width:38px!important;max-height:38px!important;flex:0 0 38px!important;object-fit:contain!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-titles{gap:2px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-category{font-size:9px!important;line-height:1.15!important;letter-spacing:1.65px!important;font-weight:700!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-title{font-size:20px!important;line-height:1.12!important;font-weight:680!important;letter-spacing:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero{position:relative!important;height:230px!important;min-height:230px!important;max-height:230px!important;margin:0!important;padding:0 0 42px!important;box-sizing:border-box!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-image{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions{position:absolute!important;left:0!important;right:0!important;bottom:0!important;z-index:5!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;height:42px!important;min-height:42px!important;padding:0 14px!important;box-sizing:border-box!important;background:rgba(12,13,12,.94)!important;border-top:1px solid rgba(255,255,255,.1)!important;border-bottom:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-toolbar{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;margin:0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action{display:grid!important;place-items:center!important;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;flex:0 0 30px!important;padding:0!important;margin:0!important;background:transparent!important;color:#aaa99f!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action svg,.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action .hcm-icon{width:17px!important;height:17px!important;stroke-width:1.65!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action:hover,.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action.is-active{color:#e6a20a!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-description{padding:16px 18px 18px!important}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-marker-header{height:78px!important;min-height:78px!important;padding-left:14px!important;gap:10px!important}.xrmpe-winter-map-v2 .hcm-marker-header-icon{width:34px!important;height:34px!important;flex-basis:34px!important}.xrmpe-winter-map-v2 .hcm-marker-header-category{font-size:8px!important;letter-spacing:1.4px!important}.xrmpe-winter-map-v2 .hcm-marker-header-title{font-size:18px!important}.xrmpe-winter-map-v2 .hcm-popup-hero{height:205px!important;min-height:205px!important;max-height:205px!important}}\n';


  style.textContent += '\n/* MARKER PHOTO ACTIONS — OVERLAY WITHOUT EMPTY STRIP */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero{position:relative!important;height:230px!important;min-height:230px!important;max-height:230px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-image{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions{position:absolute!important;left:auto!important;right:12px!important;bottom:7px!important;z-index:8!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;width:auto!important;height:34px!important;min-height:34px!important;padding:0!important;margin:0!important;box-sizing:border-box!important;background:transparent!important;border:0!important;box-shadow:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-toolbar{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:7px!important;width:auto!important;height:34px!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action{display:grid!important;place-items:center!important;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;flex:0 0 30px!important;margin:0!important;padding:0!important;border:0!important;background:rgba(10,11,10,.16)!important;color:#d0cec5!important;box-shadow:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action svg,.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action .hcm-icon{width:17px!important;height:17px!important;stroke-width:1.65!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action:hover,.xrmpe-winter-map-v2 .hcm-marker-actions .hcm-popup-icon-action.is-active{color:#f0b21c!important;background:rgba(10,11,10,.5)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero:after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;height:62px!important;background:linear-gradient(transparent,rgba(0,0,0,.5))!important;pointer-events:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-actions{isolation:isolate!important}\n';


  style.textContent += '\n/* HCM MAP TOP SEARCH — relocated from sidebar */\n'+
  '.xrmpe-winter-map-v2 .hcm-search-wrap{position:absolute;z-index:2147483000!important;isolation:isolate;top:14px;left:50%;transform:translateX(-50%);display:flex;align-items:center;width:min(560px,calc(100% - 150px));height:42px;margin:0;padding:4px;border:1px solid rgba(214,165,132,.42);border-radius:9px;background:linear-gradient(135deg,#242526 0%,#171819 100%)!important;opacity:1!important;box-shadow:0 10px 30px rgba(0,0,0,.82),inset 0 1px rgba(255,255,255,.06);backdrop-filter:none!important;-webkit-backdrop-filter:none!important;transition:border-color .18s,background .18s,box-shadow .18s}'+
  '.xrmpe-winter-map-v2 .hcm-search-wrap:focus-within{border-color:rgba(214,165,132,.62);background:rgba(17,18,17,.94);box-shadow:0 0 0 2px rgba(189,150,108,.10),0 10px 30px rgba(0,0,0,.38)}'+
  '.xrmpe-winter-map-v2 .hcm-search-wrap>*{position:relative;z-index:2}'+
  '.xrmpe-winter-map-v2 .hcm-search{height:32px!important;padding:0 12px 0 34px!important;border:0!important;border-radius:5px!important;background:transparent!important;font-size:11px!important;letter-spacing:.35px;color:#e7e4dc!important}'+
  '.xrmpe-winter-map-v2 .hcm-search-wrap:before{content:"";position:absolute;left:17px;top:14px;width:10px;height:10px;border:1.5px solid #bd966c;border-radius:50%;pointer-events:none;opacity:.9}'+
  '.xrmpe-winter-map-v2 .hcm-search-wrap:after{content:"";position:absolute;left:27px;top:25px;width:5px;height:1.5px;background:#bd966c;transform:rotate(45deg);transform-origin:left center;pointer-events:none;opacity:.9}'+
  '.xrmpe-winter-map-v2 .hcm-search::placeholder{color:#85877f;letter-spacing:.75px;text-transform:uppercase;font-size:9px}'+
  '.xrmpe-winter-map-v2 .hcm-search-btn{width:32px;height:30px;flex:0 0 32px;border:0!important;border-left:1px solid rgba(255,255,255,.08)!important;border-radius:0 5px 5px 0!important;background:transparent!important;color:#d6a584!important;font-size:16px!important;transition:color .16s,background .16s}'+
  '.xrmpe-winter-map-v2 .hcm-search-btn:hover{color:#f0c49e!important;background:rgba(189,150,108,.10)!important}'+
  '.xrmpe-winter-map-v2 .hcm-sidebar .hcm-search-wrap{display:none!important}'+
  '@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-search-wrap{top:10px;left:58px;right:10px;transform:none;width:auto;height:38px}.xrmpe-winter-map-v2 .hcm-search{height:28px!important}.xrmpe-winter-map-v2 .hcm-search-wrap:before{top:12px}.xrmpe-winter-map-v2 .hcm-search-wrap:after{top:23px}}\n';

  style.textContent += '\n/* HCM COMPACT MAP SELECTOR — TWO-COLUMN LOCATION GRID */\n'+
  '.xrmpe-winter-map-v2 .hcm-map-nav{position:relative;width:100%;margin-top:12px;z-index:35}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-toggle{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;align-items:center;gap:3px 10px;width:100%;padding:9px 11px;border:1px solid rgba(189,150,108,.25);border-radius:7px;background:linear-gradient(135deg,rgba(189,150,108,.09),rgba(255,255,255,.025));color:#e5e1d8;text-align:left;cursor:pointer;transition:border-color .18s,background .18s,box-shadow .18s}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-toggle:hover,.xrmpe-winter-map-v2 .hcm-map-nav.is-open .hcm-map-nav-toggle{border-color:rgba(214,165,132,.58);background:rgba(189,150,108,.10);box-shadow:0 0 0 2px rgba(189,150,108,.06)}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-toggle-label{grid-column:1;font-size:8px;letter-spacing:1.25px;color:#99978e;font-weight:700}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-current{grid-column:1;font-size:12px;letter-spacing:.25px;color:#e4d7c7;font-weight:600}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-chevron{grid-column:2;grid-row:1/3;color:#bd966c;font-size:19px;transition:transform .18s}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav.is-open .hcm-map-nav-chevron{transform:rotate(180deg)}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-menu{position:absolute;left:0;right:0;top:calc(100% + 7px);max-height:min(62vh,520px);overflow:auto;padding:12px;border:1px solid rgba(214,165,132,.24);border-radius:9px;background:rgba(20,21,21,.97);box-shadow:0 16px 38px rgba(0,0,0,.48);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-menu[hidden]{display:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-group+.hcm-map-nav-group{margin-top:13px;padding-top:11px;border-top:1px solid rgba(255,255,255,.09)}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-group-title{margin:0 0 8px;color:#bd966c;font-size:8px;font-weight:700;letter-spacing:1.35px}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card{display:grid;grid-template-columns:18px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;gap:2px 6px;min-width:0;min-height:43px;padding:7px;border:1px solid rgba(255,255,255,.075);border-radius:6px;background:rgba(255,255,255,.025);color:#d9d8d1;text-decoration:none!important;box-sizing:border-box;transition:border-color .16s,background .16s,transform .16s}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card:hover{border-color:rgba(189,150,108,.48);background:rgba(189,150,108,.09);transform:translateY(-1px)}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card-mark{grid-column:1;grid-row:1/3;display:grid;place-items:center;color:#bd966c;font-size:14px}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card-name{grid-column:2;min-width:0;font-size:10px;line-height:1.25;font-weight:600;overflow-wrap:anywhere}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card-state{grid-column:2;font-size:7px;letter-spacing:.8px;color:#a1a198}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card.is-current{border-color:rgba(189,150,108,.5);background:rgba(189,150,108,.11)}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card.is-current .hcm-map-nav-card-state{color:#d6a584}'+
  '.xrmpe-winter-map-v2 .hcm-map-nav-card.is-pending{opacity:.48;cursor:not-allowed;background:rgba(255,255,255,.012)}'+
  '@media(max-width:420px){.xrmpe-winter-map-v2 .hcm-map-nav-menu{padding:9px}.xrmpe-winter-map-v2 .hcm-map-nav-grid{gap:5px}.xrmpe-winter-map-v2 .hcm-map-nav-card{padding:6px;min-height:40px}.xrmpe-winter-map-v2 .hcm-map-nav-card-name{font-size:9px}}\n';

  style.textContent += '\n/* STALKER 2 MAP — CATEGORY PANEL PASS 1 */\n.xrmpe-winter-map-v2 .hcm-categories{padding:2px 0 22px!important}\n.xrmpe-winter-map-v2 .hcm-category-group{margin:0 0 13px!important;padding:0 0 12px!important;border:0!important}\n.xrmpe-winter-map-v2 .hcm-category-group-bar{display:flex;align-items:center;gap:9px;min-height:30px;margin:0 0 5px}\n.xrmpe-winter-map-v2 .hcm-category-group-head{position:relative;display:flex;align-items:center;gap:8px;flex:1;min-width:0;min-height:29px;padding:0 0 0 30px!important;border:0!important;background:transparent!important;color:#e7e2d4!important}\n.xrmpe-winter-map-v2 .hcm-category-group-head:before{content:"";position:absolute;left:0;top:13px;width:23px;height:2px;background:#d5d0bd}\n.xrmpe-winter-map-v2 .hcm-category-group-name{color:#bfbdb8!important;font-size:13px!important;font-weight:750!important;letter-spacing:.15px!important;white-space:nowrap}\n.xrmpe-winter-map-v2 .hcm-category-group-count,.xrmpe-winter-map-v2 .hcm-category-group-chevron{display:none!important}\n.xrmpe-winter-map-v2 .hcm-category-group-toggle{flex:0 0 auto;padding:3px 0!important;border:0!important;background:transparent!important;color:#77766e!important;font-size:9px!important;line-height:1!important;text-decoration:underline;text-decoration-color:rgba(160,157,144,.35);text-underline-offset:2px;cursor:pointer}\n.xrmpe-winter-map-v2 .hcm-category-group-toggle:hover{color:#d6a584!important}\n.xrmpe-winter-map-v2 .hcm-category-group-toggle.is-off{color:#d6a584!important}\n.xrmpe-winter-map-v2 .hcm-category-group-description{display:none!important}\n.xrmpe-winter-map-v2 .hcm-category-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:1px!important;padding:0!important}\n.xrmpe-winter-map-v2 .hcm-category{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-height:43px!important;padding:4px 1px!important;border:0!important;border-radius:0!important;background:transparent!important;color:#aaa99d!important;text-align:left!important;transition:color .14s,opacity .14s!important}\n.xrmpe-winter-map-v2 .hcm-category:hover{border:0!important;background:rgba(255,255,255,.035)!important;color:#e6e2d6!important}\n.xrmpe-winter-map-v2 .hcm-category.is-off{opacity:.38!important;text-decoration:none!important}\n.xrmpe-winter-map-v2 .hcm-category-icon{width:26px!important;height:26px!important;flex:0 0 26px!important;object-fit:contain!important;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}\n.xrmpe-winter-map-v2 .hcm-category-copy{display:flex!important;flex:1 1 auto!important;min-width:0!important;flex-direction:column!important;justify-content:center!important;gap:2px!important}\n.xrmpe-winter-map-v2 .hcm-category-title{display:block!important;min-width:0!important;color:inherit!important;font-size:12px!important;font-weight:600!important;line-height:1.12!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\n.xrmpe-winter-map-v2 .hcm-category-zoom{display:block!important;color:#77776f!important;font-size:8px!important;font-weight:500!important;line-height:1.1!important;letter-spacing:.35px!important}\n.xrmpe-winter-map-v2 .hcm-category-count{display:grid!important;place-items:center!important;min-width:22px!important;height:18px!important;padding:0 5px!important;border-radius:3px!important;background:rgba(255,255,255,.055)!important;color:#a8a69b!important;font-size:10px!important;font-variant-numeric:tabular-nums!important}\n.xrmpe-winter-map-v2 .hcm-category-switch{position:relative!important;display:block!important;width:36px!important;height:18px!important;flex:0 0 36px!important;border:1px solid #535353!important;background:rgba(0,0,0,.25)!important;box-sizing:border-box!important}\n.xrmpe-winter-map-v2 .hcm-category-switch:after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;background:#8b8b8a;transition:transform .16s ease}\n.xrmpe-winter-map-v2 .hcm-category-switch.is-on:after{transform:translateX(18px)}\n.xrmpe-winter-map-v2 .hcm-category.is-off .hcm-category-switch{border-color:#77766e!important}\n.xrmpe-winter-map-v2 .hcm-category.is-off .hcm-category-switch:after{background:#8b8b8a!important}\n.xrmpe-winter-map-v2 .hcm-category-group.is-collapsed .hcm-category-grid{display:none!important}\n@media(max-width:820px){.xrmpe-winter-map-v2 .hcm-category-icon{width:24px!important;height:24px!important;flex-basis:24px!important}.xrmpe-winter-map-v2 .hcm-category-title{font-size:11px!important}}\n';

  style.textContent += '\n/* XRMPE CATEGORY-SPECIFIC MARKER SIZE */\n.xrmpe-winter-map-v2 .hcm-pin{width:var(--hcm-pin-size,35px)!important;height:var(--hcm-pin-size,35px)!important;padding:2px!important;box-sizing:border-box!important}.xrmpe-winter-map-v2 .hcm-pin>img{width:calc(var(--hcm-pin-size,35px) - 4px)!important;height:calc(var(--hcm-pin-size,35px) - 4px)!important;max-width:none!important;max-height:none!important;object-fit:contain!important}\n';

  style.textContent += '\n/* HCM USER REQUESTED CATEGORY / MARKER / LOGO FINISH */\n.xrmpe-winter-map-v2 .hcm-category-group-name{color:#bfbdb8!important;font-size:13px!important;font-weight:750!important;letter-spacing:.15px!important;white-space:nowrap!important}\n.xrmpe-winter-map-v2 .hcm-pin.is-selected{animation:none!important;box-shadow:none!important;filter:none!important}\n.xrmpe-winter-map-v2 .hcm-pin.is-selected img{filter:drop-shadow(0 0 3px rgba(210,214,211,.42))!important;animation:hcm-selected-icon-pulse 1.55s ease-in-out infinite!important;transform-origin:center}\n@keyframes hcm-selected-icon-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.16)}}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap{position:relative;display:block;width:100%;min-width:0}\n.xrmpe-winter-map-v2 .hcm-map-intro-button{position:absolute;right:8px;bottom:8px;display:inline-flex;align-items:center;justify-content:center;min-height:27px;padding:0 10px;border:1px solid rgba(191,189,184,.42);border-radius:4px;background:rgba(20,21,22,.78);color:#d5d4ce!important;font-size:8px;font-weight:700;letter-spacing:1px;text-decoration:none!important;backdrop-filter:blur(8px);animation:hcmIntroButtonFloat 2.8s ease-in-out infinite;transition:background .18s,border-color .18s,color .18s}\n.xrmpe-winter-map-v2 .hcm-map-intro-button:hover{background:rgba(191,189,184,.18);border-color:rgba(191,189,184,.75);color:#fff!important}\n@keyframes hcmIntroButtonFloat{0%,100%{transform:translateY(0);box-shadow:0 0 0 rgba(191,189,184,0)}50%{transform:translateY(-2px);box-shadow:0 3px 12px rgba(191,189,184,.16)}}\n@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-map-intro-button{animation:none!important}}\n.xrmpe-winter-map-v2 .hcm-map-intro-button{right:7px!important;bottom:7px!important;gap:12px!important;min-height:34px!important;padding:0 12px!important;border:1px solid rgba(150,190,210,.42)!important;border-radius:3px!important;background:linear-gradient(180deg,rgba(54,83,101,.97),rgba(31,51,65,.97))!important;color:#e4edf2!important;font-size:9px!important;font-weight:750!important;letter-spacing:1.15px!important;box-shadow:0 2px 8px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.12)!important;text-shadow:0 1px 2px rgba(0,0,0,.5)!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button-label{white-space:nowrap}\n.xrmpe-winter-map-v2 .hcm-map-intro-button-arrow{display:grid;place-items:center;width:18px;height:18px;border-left:1px solid rgba(210,230,240,.25);padding-left:8px;font-size:14px;line-height:1;color:#b9d7e5}\n.xrmpe-winter-map-v2 .hcm-map-intro-button:hover{background:linear-gradient(180deg,rgba(75,112,134,.99),rgba(40,68,85,.99))!important;border-color:rgba(174,215,235,.72)!important;color:#fff!important;box-shadow:0 4px 14px rgba(0,0,0,.46),0 0 12px rgba(112,170,198,.18),inset 0 1px 0 rgba(255,255,255,.18)!important;transform:translateY(-1px)}\n.xrmpe-winter-map-v2 .hcm-map-intro-button:active{transform:translateY(0);box-shadow:0 1px 4px rgba(0,0,0,.4),inset 0 2px 5px rgba(0,0,0,.24)!important}\n';
  style.textContent += '\n/* UI PASS 1.4 — right inspector icons, addon banner and restrained round intro control */\n.xrmpe-winter-map-v2 .hcm-inspector .hcm-marker-header-icon,.xrmpe-winter-map-v2 .hcm-inspector .hcm-category-icon,.xrmpe-winter-map-v2 .hcm-inspector .hcm-icon{display:block!important;width:25px!important;height:25px!important;min-width:25px!important;min-height:25px!important;max-width:25px!important;max-height:25px!important;flex:0 0 25px!important;object-fit:contain!important;object-position:center!important}\n.xrmpe-winter-map-v2 .hcm-popup-hero{width:min(374px,100%)!important;height:242px!important;min-height:242px!important;max-height:242px!important;box-sizing:border-box!important;overflow:hidden!important}\n.xrmpe-winter-map-v2 .hcm-popup-hero .hcm-popup-image{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:cover!important;object-position:center!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button{position:absolute!important;right:9px!important;bottom:9px!important;display:grid!important;place-items:center!important;width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;padding:0!important;border:1px solid rgba(189,150,108,.58)!important;border-radius:50%!important;background:linear-gradient(145deg,rgba(43,44,44,.96),rgba(19,20,21,.98))!important;color:#d6a584!important;box-shadow:0 3px 12px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.09)!important;text-decoration:none!important;backdrop-filter:blur(10px)!important;animation:none!important;transition:transform .2s ease,border-color .2s ease,background .2s ease,color .2s ease,box-shadow .2s ease!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button-label{display:none!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button-arrow{display:grid!important;place-items:center!important;width:auto!important;height:auto!important;padding:0!important;border:0!important;color:inherit!important;font-size:19px!important;line-height:1!important;transform:translateY(-1px);transition:transform .2s ease!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button:hover,.xrmpe-winter-map-v2 .hcm-map-intro-button:focus-visible{background:linear-gradient(145deg,rgba(66,55,45,.98),rgba(30,28,26,.99))!important;border-color:rgba(214,165,132,.9)!important;color:#f0c6a6!important;box-shadow:0 5px 17px rgba(0,0,0,.45),0 0 0 3px rgba(189,150,108,.10),inset 0 1px 0 rgba(255,255,255,.12)!important;transform:translateY(-2px) scale(1.045)!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button:hover .hcm-map-intro-button-arrow,.xrmpe-winter-map-v2 .hcm-map-intro-button:focus-visible .hcm-map-intro-button-arrow{transform:translate(1px,-2px)!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button:active{transform:scale(.97)!important}\n@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-popup-hero{width:100%!important;height:242px!important;min-height:242px!important;max-height:242px!important}}\n@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-map-intro-button,.xrmpe-winter-map-v2 .hcm-map-intro-button-arrow{transition:none!important}}\n';
  style.textContent += '\n/* UI PASS 1.4.1 — actual addon/map banner sizing */\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner{display:block!important;width:calc(100% + 48px)!important;height:242px!important;min-width:0!important;max-width:none!important;margin:-24px -24px 0!important;overflow:hidden!important;flex:0 0 242px!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo--banner{display:block!important;width:100%!important;height:242px!important;min-width:100%!important;min-height:242px!important;max-width:none!important;max-height:none!important;flex:0 0 242px!important;object-fit:cover!important;object-position:center!important}\n@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner{width:calc(100% + 26px)!important;margin:-13px -13px 0!important;height:242px!important;flex-basis:242px!important}}\n';
  style.textContent += "\n/* UI PASS 1.4.2 — full hero artwork with overlay title and map selector */\n.xrmpe-winter-map-v2 .hcm-topbar-brand{display:block!important;width:100%!important;margin:0!important;padding:0!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner{position:relative!important;display:flex!important;flex-direction:column!important;justify-content:flex-end!important;isolation:isolate!important;width:calc(100% + 40px)!important;height:410px!important;min-height:410px!important;max-width:none!important;margin:-22px -20px 22px!important;padding:0 20px 18px!important;box-sizing:border-box!important;overflow:hidden!important;flex:0 0 410px!important;gap:0!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner:before{content:\"\"!important;position:absolute!important;inset:-5px!important;z-index:-2!important;background:rgba(16,18,19,.18)!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner:after{content:\"\"!important;position:absolute!important;inset:0!important;z-index:-1!important;background:linear-gradient(180deg,rgba(10,12,14,.08) 0%,rgba(10,12,14,.12) 38%,rgba(13,14,15,.72) 68%,rgba(17,18,19,.98) 100%)!important;pointer-events:none!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo--banner{position:absolute!important;inset:-3px!important;z-index:-2!important;display:block!important;width:calc(100% + 6px)!important;height:calc(100% + 6px)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;flex:none!important;object-fit:cover!important;object-position:center 34%!important;filter:blur(1.15px) brightness(.78) saturate(.88)!important;transform:scale(1.025)!important}\n.xrmpe-winter-map-v2 .hcm-topbar-titles{position:relative!important;z-index:1!important;display:block!important;width:100%!important;margin:0 0 16px!important;padding:0 0 0 12px!important;border-left:2px solid rgba(189,150,108,.72)!important;box-sizing:border-box!important}\n.xrmpe-winter-map-v2 .hcm-topbar-caption{margin:0 0 5px!important;color:rgba(225,224,218,.78)!important;font-size:12px!important;font-weight:500!important;line-height:1.2!important;letter-spacing:2.1px!important}\n.xrmpe-winter-map-v2 .hcm-topbar-location{margin:0!important;color:#f0eee8!important;font-size:23px!important;font-weight:720!important;line-height:1.12!important;letter-spacing:-.35px!important;text-transform:uppercase!important;text-shadow:0 2px 12px rgba(0,0,0,.48)!important}\n.xrmpe-winter-map-v2 .hcm-map-nav{position:relative!important;z-index:2!important;width:100%!important;margin:0!important}\n.xrmpe-winter-map-v2 .hcm-map-nav-toggle{width:100%!important;min-height:51px!important;padding:8px 12px!important;border:1px solid rgba(189,150,108,.36)!important;border-radius:8px!important;background:rgba(22,23,24,.82)!important;backdrop-filter:blur(12px)!important;box-shadow:0 5px 18px rgba(0,0,0,.2)!important}\n.xrmpe-winter-map-v2 .hcm-map-nav-toggle-label{color:#aaa69e!important;font-size:8px!important;letter-spacing:1.5px!important}\n.xrmpe-winter-map-v2 .hcm-map-nav-current{color:#e7e3da!important;font-size:13px!important;font-weight:700!important}\n.xrmpe-winter-map-v2 .hcm-map-nav-chevron{color:#c69b72!important}\n.xrmpe-winter-map-v2 .hcm-map-nav-menu{z-index:20!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap:not(.hcm-topbar-logo-wrap--banner){width:100%!important;min-height:68px!important;margin:0 0 14px!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap:not(.hcm-topbar-logo-wrap--banner) .hcm-topbar-logo{width:100%!important;height:68px!important;max-height:68px!important;object-fit:contain!important;object-position:left center!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap:not(.hcm-topbar-logo-wrap--banner) .hcm-topbar-titles{margin:10px 0!important}\n@media(max-width:680px){.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner{width:calc(100% + 26px)!important;height:410px!important;min-height:410px!important;margin:-13px -13px 18px!important;padding:0 13px 16px!important;flex-basis:410px!important}.xrmpe-winter-map-v2 .hcm-topbar-location{font-size:22px!important}.xrmpe-winter-map-v2 .hcm-topbar-logo--banner{object-position:center 32%!important}}\n@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-topbar-logo--banner{filter:brightness(.82) saturate(.9)!important}}\n";
  style.textContent += "\n/* UI PASS 1.4.2 FIX — dropdown stacking, intro control placement, popup image width */\n.xrmpe-winter-map-v2 .hcm-topbar-brand{position:relative!important;z-index:100!important;overflow:visible!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner{position:relative!important;z-index:100!important;overflow:visible!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner:before,.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner:after{pointer-events:none!important}\n.xrmpe-winter-map-v2 .hcm-map-nav{position:relative!important;z-index:1000!important}\n.xrmpe-winter-map-v2 .hcm-map-nav-menu{position:absolute!important;z-index:10000!important;top:calc(100% + 7px)!important;left:0!important;right:0!important;max-height:min(62vh,520px)!important;overflow-y:auto!important;overflow-x:hidden!important}\n.xrmpe-winter-map-v2 .hcm-map-intro-button{top:16px!important;left:16px!important;right:auto!important;bottom:auto!important;z-index:20!important}\n.xrmpe-winter-map-v2 .hcm-popup-hero{display:block!important;width:100%!important;max-width:100%!important;height:210px!important;min-height:210px!important;max-height:210px!important;box-sizing:border-box!important;overflow:hidden!important}\n.xrmpe-winter-map-v2 .hcm-popup-hero .hcm-popup-image{display:block!important;width:100%!important;max-width:100%!important;height:100%!important;max-height:100%!important;object-fit:cover!important;object-position:center!important}\n@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-popup-hero{width:100%!important;height:205px!important;min-height:205px!important;max-height:205px!important}}\n";
  style.textContent += "\n/* UI 1.4.2 FADE READABILITY + NAV ICON SIZE */\n.xrmpe-winter-map-v2 .hcm-topbar-titles{isolation:isolate!important;padding:9px 12px 9px 12px!important;margin-left:-8px!important;border-radius:0 8px 8px 0!important}\n.xrmpe-winter-map-v2 .hcm-topbar-titles:after{content:\"\"!important;position:absolute!important;z-index:-1!important;left:-8px!important;right:-28px!important;top:-10px!important;bottom:-10px!important;border-radius:0!important;background:linear-gradient(90deg,rgba(15,17,18,.94) 0%,rgba(15,17,18,.88) 72%,rgba(15,17,18,.76) 100%)!important;backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important;pointer-events:none!important}\n.xrmpe-winter-map-v2 .hcm-category-icon{display:block!important;width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important;max-width:28px!important;max-height:28px!important;flex:0 0 28px!important;object-fit:contain!important}\n.xrmpe-winter-map-v2 .hcm-category-title{font-size:13px!important}\n.xrmpe-winter-map-v2 .hcm-category-group-name{color:#bfbdb8!important;font-size:13px!important;font-weight:750!important;letter-spacing:.15px!important;white-space:nowrap!important}\n";
  style.textContent += "\n/* UI 1.4.2 FADE — blend banner artwork into panel background without dark overlay */\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner:before{background:transparent!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo-wrap--banner:after{background:transparent!important}\n.xrmpe-winter-map-v2 .hcm-topbar-logo--banner{-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 70%,rgba(0,0,0,.88) 80%,rgba(0,0,0,.48) 91%,transparent 100%)!important;mask-image:linear-gradient(to bottom,#000 0%,#000 70%,rgba(0,0,0,.88) 80%,rgba(0,0,0,.48) 91%,transparent 100%)!important;filter:blur(1.15px) brightness(.9) saturate(.9)!important}\n@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-topbar-logo--banner{filter:brightness(.9) saturate(.9)!important}}\n";

  style.textContent += '\n/* CATEGORY PANEL ICONS — NORMALIZED VISIBLE CONTENT, 29x29 */\n.xrmpe-winter-map-v2 .hcm-category-icon{display:block!important;width:29px!important;height:29px!important;min-width:29px!important;min-height:29px!important;max-width:29px!important;max-height:29px!important;flex:0 0 29px!important;object-fit:fill!important;object-position:center!important;box-sizing:border-box!important;padding:0!important;margin:0!important}\n';
  style.textContent += '\n/* CODE LOCK — TACTICAL ACCESS PANEL */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero--empty{height:auto!important;min-height:0!important;max-height:none!important;background:#111211!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero--empty:after{display:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-panel{position:relative;margin:0;padding:13px 18px 14px;border:0;border-top:1px solid rgba(255,255,255,.09);border-bottom:1px solid rgba(255,255,255,.09);border-radius:0;background:#111211;box-shadow:none;overflow:hidden}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-panel:before{display:none}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 13px}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-kicker{color:#c59a63;font-size:9px;font-weight:700;letter-spacing:1.5px}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-status{color:#85847b;font-size:9px;font-weight:700;letter-spacing:1.3px}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-label{margin-bottom:7px;color:#858780;font-size:9px;font-weight:650;letter-spacing:1.35px}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-digits{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 12px}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-digit{display:grid;place-items:center;min-width:31px;height:39px;padding:0 4px;border:1px solid rgba(189,150,108,.2);background:rgba(255,255,255,.018);color:#d9ad62;font-family:monospace;font-size:23px;font-weight:650;line-height:1;text-shadow:0 0 9px rgba(189,150,108,.1);box-shadow:none}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-bottom{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:11px;border-top:1px solid rgba(255,255,255,.08)}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-hint{color:#77766e;font-size:8px;font-weight:700;letter-spacing:1.1px}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-copy{padding:6px 9px;border:1px solid rgba(189,150,108,.25);border-radius:2px;background:rgba(189,150,108,.045);color:#c5a477;font-size:8px;font-weight:700;letter-spacing:.55px;cursor:pointer}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-copy:hover,.xrmpe-winter-map-v2 .hcm-code-lock-copy.is-copied{background:rgba(189,150,108,.16);border-color:rgba(189,150,108,.48);color:#e1c49a}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-code-lock-panel{margin-left:12px;margin-right:12px;padding:15px 14px}.xrmpe-winter-map-v2 .hcm-code-lock-digit{min-width:31px;height:43px;font-size:24px}}\n';
  style.textContent += '\n/* CODE LOCK — UNIFIED LOWER PANEL FINISH */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-card{border-radius:0!important;background:#111211!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content{background:#111211!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-code-lock-panel{margin:0!important;border-radius:0!important;background:#111211!important;box-shadow:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-description{background:#111211!important;border-radius:0!important}\n';
  style.textContent += '\n/* QUEST MARKERS — GRAPHITE HOVER PREVIEW + WIKI TASK CARD */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest{display:none;box-sizing:border-box;width:320px;max-width:min(320px,78vw);padding:11px 13px!important;white-space:normal!important;text-align:left!important;background:rgba(25,27,28,.88)!important;border:1px solid rgba(220,220,210,.22)!important;border-radius:2px!important;box-shadow:0 10px 28px rgba(0,0,0,.42)!important;backdrop-filter:blur(13px)!important;-webkit-backdrop-filter:blur(13px)!important;color:#e1e1dc!important;text-shadow:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin:hover .hcm-pin-tooltip--quest{display:block!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-head{display:flex;align-items:flex-start;gap:10px;min-width:0}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-icon{display:block;width:43px!important;height:43px!important;min-width:43px!important;max-width:43px!important;object-fit:contain!important;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-titles{display:flex;flex-direction:column;gap:4px;min-width:0;padding-top:1px}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-title{display:block;color:#e5e4df!important;font-size:14px!important;font-weight:600!important;line-height:1.3!important;letter-spacing:.25px;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-meta{display:block;color:#92948f!important;font-size:9px!important;font-weight:400!important;line-height:1.35!important;letter-spacing:.45px}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-description{margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.10);color:#d1d2cd!important;font-size:11px!important;line-height:1.5!important;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-description .hcm-description{margin:0!important;padding:0!important;color:inherit!important;font-size:inherit!important;line-height:inherit!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-description .hcm-description p{margin:0 0 4px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-wiki-link{position:relative;display:flex;align-items:center;gap:10px;min-height:48px;margin:14px 16px 16px;padding:9px 12px;border:1px solid rgba(189,150,108,.28);border-radius:2px;background:rgba(189,150,108,.045);color:#d8c5a7!important;text-decoration:none!important;transition:background .16s,border-color .16s,color .16s}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-wiki-link:hover{background:rgba(189,150,108,.11);border-color:rgba(189,150,108,.55);color:#f0d4ad!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-wiki-link-kicker{display:block;margin-right:auto;color:#85847d;font-size:8px;font-weight:700;letter-spacing:1.1px}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-wiki-link-label{font-size:9px;font-weight:750;letter-spacing:.65px}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-wiki-link-arrow{font-size:17px;line-height:1;color:#c69a64}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest{width:286px;max-width:78vw;padding:10px!important}.xrmpe-winter-map-v2 .hcm-quest-tooltip-title{font-size:13px!important}.xrmpe-winter-map-v2 .hcm-quest-wiki-link{margin:12px 12px 14px}}\n';

  style.textContent += '\n/* HCM GRAPHITE TOOLTIP SYSTEM + QUEST DETAIL CARD */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--graphite{display:none;box-sizing:border-box;width:320px;max-width:min(320px,78vw);padding:12px 14px!important;white-space:normal!important;text-align:left!important;background:rgba(28,30,31,.91)!important;border:1px solid rgba(220,220,210,.22)!important;border-radius:2px!important;box-shadow:0 10px 28px rgba(0,0,0,.44)!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important;color:#e1e1dc!important;text-shadow:none!important;z-index:1000!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin:hover .hcm-pin-tooltip--graphite{display:block!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-tooltip-head{display:flex;align-items:flex-start;gap:12px;min-width:0}\n'+
  '.xrmpe-winter-map-v2 .hcm-tooltip-icon{display:block;width:48px!important;height:44px!important;min-width:48px!important;max-width:48px!important;object-fit:contain!important;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}\n'+
  '.xrmpe-winter-map-v2 .hcm-tooltip-titles{display:flex;flex-direction:column;gap:4px;min-width:0;padding-top:1px}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-title{display:block;margin:0!important;color:#e5e4df!important;font-size:14px!important;font-weight:650!important;line-height:1.3!important;letter-spacing:.2px;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body{display:block;max-width:100%;margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.10);color:#d1d2cd!important;font-size:11px!important;line-height:1.5!important;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body .hcm-description{margin:0!important;padding:0!important;color:inherit!important;font-size:inherit!important;line-height:inherit!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body .hcm-description p{margin:0 0 4px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{border-color:rgba(220,220,210,.22)!important;border-radius:2px!important;background:rgba(28,30,31,.91)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{padding:0!important;border:0!important;color:#e5e4df!important;font-size:14px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body{max-height:150px!important;overflow:auto!important;overflow-x:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest{width:340px;max-width:min(340px,80vw);padding:12px 14px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-icon{display:block;width:58px!important;height:46px!important;min-width:58px!important;max-width:58px!important;object-fit:contain!important;filter:drop-shadow(0 2px 4px rgba(0,0,0,.48))}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-title{display:block;color:#e5e4df!important;font-size:15px!important;font-weight:650!important;line-height:1.3!important;letter-spacing:.2px;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-meta{display:block;color:#92948f!important;font-size:10px!important;font-weight:400!important;line-height:1.35!important;letter-spacing:.35px}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-description{margin-top:11px;padding-top:9px;border-top:1px solid rgba(255,255,255,.10);color:#d1d2cd!important;font-size:12px!important;line-height:1.5!important;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-description .hcm-description{margin:0!important;padding:0!important;color:inherit!important;font-size:inherit!important;line-height:inherit!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-description .hcm-description p{margin:0 0 4px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest{background:#17191a!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header{min-height:98px!important;padding:15px 58px 15px 20px!important;gap:15px!important;background:linear-gradient(110deg,rgba(39,41,42,.98),rgba(20,22,23,.98))!important;border-bottom:1px solid rgba(189,150,108,.22)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header-icon{width:64px!important;height:56px!important;max-width:64px!important;max-height:56px!important;flex:0 0 64px!important;object-fit:contain!important;filter:drop-shadow(0 3px 5px rgba(0,0,0,.42))}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header-category{color:#c99b66!important;font-size:9px!important;letter-spacing:1.8px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header-title{font-size:22px!important;line-height:1.16!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-header-task-meta{margin-top:4px!important;color:#92948f!important;font-size:10px!important;line-height:1.35!important;letter-spacing:.3px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-popup-hero{width:100%!important;height:190px!important;min-height:190px!important;max-height:190px!important;background:#17191a!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-popup-hero--empty{display:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-popup-body{padding:18px 20px 8px!important;background:#17191a!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-popup-section-label{margin:0 0 8px!important;color:#c99b66!important;font-size:9px!important;font-weight:750!important;letter-spacing:1.6px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-popup-body>.hcm-description{margin:0!important;padding:0 0 12px!important;color:#d1d2cd!important;font-size:14px!important;line-height:1.65!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-quest-wiki-link{margin:12px 20px 20px!important;min-height:54px!important;background:linear-gradient(105deg,rgba(189,150,108,.10),rgba(189,150,108,.035))!important;border-color:rgba(189,150,108,.32)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-quest-wiki-link-kicker{color:#9a9b95!important}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-pin-tooltip--graphite{width:286px;max-width:78vw;padding:10px!important}.xrmpe-winter-map-v2 .hcm-quest-tooltip-icon{width:52px!important;height:44px!important;min-width:52px!important;max-width:52px!important}.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header{min-height:88px!important;padding-left:14px!important;gap:11px!important}.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header-title{font-size:18px!important}.xrmpe-winter-map-v2 .hcm-quest-popup-body{padding-left:14px!important;padding-right:14px!important}.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-quest-wiki-link{margin-left:14px!important;margin-right:14px!important}}\n';

  style.textContent += '\n/* HCM REQUESTED FINISH 1.3.5 — QUEST ICON / STATIC TOOLTIP CONTENT */\n'+
  '.xrmpe-winter-map-v2 .hcm-tooltip-head{align-items:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-quest-tooltip-icon,.xrmpe-winter-map-v2 .hcm-tooltip-icon{align-self:center!important;animation:none!important;transition:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip,.xrmpe-winter-map-v2 .hcm-pin-tooltip *,.xrmpe-winter-map-v2 .hcm-pin-tooltip *:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip *:after{animation:none!important;animation-play-state:paused!important;transition:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header-icon{width:64px!important;height:56px!important;max-width:64px!important;max-height:56px!important;flex:0 0 64px!important;object-fit:contain!important;object-position:center!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{display:flex!important;align-items:center!important}\\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-icon,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon{align-self:center!important;animation:none!important;transition:none!important}\\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip,.xrmpe-winter-map-v2 .hcm-pin-tooltip *,.xrmpe-winter-map-v2 .hcm-pin-tooltip *:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip *:after{animation:none!important;animation-play-state:paused!important;transition:none!important}\\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header-icon{width:60px!important;height:52px!important;max-width:60px!important;max-height:52px!important;flex-basis:60px!important}}\n';

  style.textContent += '\\n/* HCM TOOLTIP HEADER — CENTER ICON AND MULTILINE TITLE AS ONE GROUP */\\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{display:flex!important;align-items:center!important;justify-content:flex-start!important;min-height:70px!important;position:relative!important;top:0!important;transform:none!important;box-sizing:border-box!important}\\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head .hcm-tooltip-icon,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head .hcm-quest-tooltip-icon{align-self:center!important;flex:0 0 48px!important;margin:0!important}\\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-titles{display:flex!important;flex:1 1 auto!important;align-self:stretch!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;min-height:70px!important;padding:0!important;box-sizing:border-box!important}\\n';

  style.textContent += '\n/* HCM STATUS OVERLAY — RUSSIAN, VISIBLE, NON-SELECTABLE */\n.xrmpe-winter-map-v2 .hcm-popup-hero{position:relative!important}\n.xrmpe-winter-map-v2 .hcm-marker-tech-footer{display:block!important;position:absolute!important;left:0!important;right:auto!important;bottom:0!important;z-index:12!important;width:max-content!important;max-width:calc(100% - 18px)!important;box-sizing:border-box!important;min-height:0!important;margin:0!important;padding:8px 12px 7px!important;border:1px solid rgba(255,255,255,.18)!important;border-left:0!important;border-bottom:0!important;border-radius:0 3px 0 0!important;background:rgba(10,12,13,.88)!important;color:#f0f0eb!important;font-family:var(--body-font-family,\'NHGRegular\'),sans-serif!important;font-size:11px!important;font-weight:650!important;line-height:1.35!important;letter-spacing:.65px!important;text-transform:none!important;white-space:normal!important;overflow-wrap:anywhere!important;user-select:none!important;-webkit-user-select:none!important;pointer-events:none!important}\n.xrmpe-winter-map-v2 .hcm-marker-tech-footer:before{content:\'СТАТУС: \' attr(data-status) \'   /   ЛАГЕРЬ: \' attr(data-camp)!important;display:block!important;color:#f0f0eb!important;font:inherit!important;letter-spacing:inherit!important;text-transform:uppercase!important;user-select:none!important;-webkit-user-select:none!important}\n@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-marker-tech-footer{max-width:calc(100% - 12px)!important;padding:7px 9px 6px!important;font-size:9px!important;letter-spacing:.35px!important}}';
  style.textContent += '\n/* STASH HEADER ACTIONS — inline transparent controls beside the title */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row{display:flex!important;align-items:center!important;justify-content:flex-start!important;flex-wrap:wrap!important;gap:7px!important;min-width:0!important;max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-marker-header-title{flex:0 1 auto!important;min-width:0!important;margin:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-toolbar{display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;gap:2px!important;flex:0 0 auto!important;margin:0 0 0 2px!important;padding:0!important;background:transparent!important;border:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-icon-action{display:inline-grid!important;place-items:center!important;width:25px!important;height:25px!important;min-width:25px!important;min-height:25px!important;flex:0 0 25px!important;margin:0!important;padding:0!important;border:0!important;border-radius:4px!important;background:transparent!important;color:rgba(218,218,210,.68)!important;box-shadow:none!important;opacity:.86!important;cursor:pointer!important;touch-action:manipulation!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-icon-action svg{display:block!important;width:15px!important;height:15px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important;stroke-linecap:round!important;stroke-linejoin:round!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-icon-action:hover,.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-icon-action.is-active{color:#e0b17d!important;background:rgba(255,255,255,.055)!important;opacity:1!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-icon-action:focus-visible{outline:1px solid rgba(214,165,132,.65)!important;outline-offset:1px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-title-row .hcm-popup-icon-action{user-select:none!important;-webkit-user-select:none!important}\n';
  style.textContent += `

/* XRMPE shared inventory section heading — Sidorovich stock header reference */
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-stock-head,
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-section-title--main,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-label{
  position:relative!important;align-items:center!important;justify-content:space-between!important;
  gap:10px!important;color:#aaa393!important;font-family:inherit!important;font-size:10px!important;
  font-weight:750!important;letter-spacing:.12em!important;line-height:1.2!important;text-transform:uppercase!important;
  border-top:0!important;border-bottom:0!important;
}
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-stock-head:after,
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-section-title--main:after,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-label:after{
  content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;
  height:1px!important;background:#343631!important;display:block!important;
}
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-stock-count,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-count{
  color:#aaa393!important;font-family:inherit!important;font-size:10px!important;font-weight:750!important;
  letter-spacing:.12em!important;line-height:1.2!important;text-transform:uppercase!important;white-space:nowrap!important;
}

`;
  style.textContent += '\n/* XRMPE FIX 1.0.2 — independent NPC counters, portrait frame, stash hover scrollbar and pointer */\n.xrmpe-trader2 .t2-portrait{box-sizing:border-box!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{overflow-x:hidden!important;scrollbar-width:none!important;-ms-overflow-style:none!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash::-webkit-scrollbar,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash *::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description{scrollbar-width:none!important;-ms-overflow-style:none!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body::-webkit-scrollbar,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip{overflow:visible!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip:after{content:""!important;display:block!important;position:absolute!important;left:calc(50% - 7px)!important;bottom:-8px!important;width:14px!important;height:14px!important;z-index:5!important;background:rgba(22,23,25,.98)!important;border-right:1px solid rgba(173,181,181,.32)!important;border-bottom:1px solid rgba(173,181,181,.32)!important;transform:rotate(45deg)!important;pointer-events:none!important}\n';
  (document.head||document.documentElement).appendChild(style);
  /* HCM: remove the status/camp overlay from marker cards entirely. */
  style.textContent += '\n.xrmpe-winter-map-v2 .hcm-marker-tech-footer{display:none!important}';
}

function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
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

  style.textContent += '\n/* HCM STASH HOVER PREVIEW + READABLE DESCRIPTION */\n.xrmpe-winter-map-v2 .hcm-description{font-size:15px!important;line-height:1.75!important}\n.xrmpe-winter-map-v2 .hcm-stash-heading{padding:14px 22px 0!important;margin:0 0 8px!important;color:#d6a584;font-size:13px;font-weight:650;letter-spacing:.2px}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:270px;max-width:min(270px,70vw);white-space:normal!important;text-align:left;padding:10px 12px!important;z-index:30}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-label{display:block}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{font-size:12px;font-weight:650;color:#ededeb;line-height:1.35}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-label{margin-top:6px;color:#d6a584;font-size:10px;font-weight:650}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description{padding:5px 0 0!important;color:#d2d2ce;font-size:11px!important;line-height:1.45!important}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description p{margin:0 0 4px}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description img{max-width:44px!important;max-height:44px!important;object-fit:contain;vertical-align:middle}\n.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{white-space:normal}\n';

  style.textContent += '\n/* HCM STASH PRESENTATION REFINEMENT */\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body{padding:0 18px 18px;overflow:hidden}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-stash-heading{padding:0!important;margin:0 0 12px!important;color:#d6a584;font-size:13px;font-weight:700;line-height:1.45;letter-spacing:.15px}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description{display:block;max-width:100%;min-width:0;padding:0!important;margin:0!important;color:#e1e1dd;font-size:13px;line-height:1.55;overflow:hidden;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description *{box-sizing:border-box;max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description img{display:inline-block!important;float:none!important;width:auto!important;height:auto!important;max-width:88px!important;max-height:88px!important;object-fit:contain;vertical-align:middle;margin:3px 8px 3px 0}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description table{width:auto!important;max-width:100%!important;border-collapse:collapse}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description td,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description th{padding:3px 5px!important;vertical-align:middle}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description p{margin:0 0 7px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{display:block;width:286px!important;max-width:min(286px,72vw)!important;max-height:250px;overflow:hidden;white-space:normal!important;padding:11px 13px!important;background:rgba(15,17,19,.97)!important;border:1px solid rgba(189,150,108,.36)!important;border-radius:9px!important;box-shadow:0 12px 30px rgba(0,0,0,.62)!important;color:#e8e8e4!important;text-shadow:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{display:block!important;width:100%;margin:0 0 9px!important;padding:0 0 8px!important;border-bottom:1px solid rgba(255,255,255,.12);color:#f1f0ec!important;font-size:12px!important;font-weight:700!important;line-height:1.4!important;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip-body{display:block;width:100%;max-width:100%;min-width:0;overflow:hidden}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-label{display:block!important;margin:0 0 7px!important;color:#d6a584!important;font-size:10px!important;font-weight:700!important;line-height:1.35!important;letter-spacing:.15px}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description{display:block!important;width:100%;max-width:100%;max-height:150px;margin:0!important;padding:0!important;overflow:auto!important;overflow-x:hidden!important;color:#e1e1dd!important;font-size:11px!important;line-height:1.45!important;white-space:normal!important;overflow-wrap:anywhere}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description *{box-sizing:border-box;max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description img{display:inline-block!important;float:none!important;width:auto!important;height:auto!important;max-width:42px!important;max-height:42px!important;object-fit:contain;vertical-align:middle;margin:2px 5px 2px 0}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description table{width:auto!important;max-width:100%!important;border-collapse:collapse}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description td,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description th{padding:2px 3px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description p{margin:0 0 4px!important}\n';


  style.textContent += '\n/* HCM ACTION ICONS + FOUND STATE + STASH ITEM VISIBILITY */\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-toolbar .hcm-popup-icon-action{width:35px!important;height:35px!important;min-width:35px!important;min-height:35px!important;flex-basis:35px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-toolbar .hcm-popup-icon-action svg{width:18px!important;height:18px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin.is-found{opacity:.46!important;filter:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin.is-found:hover{opacity:.78!important;filter:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-title{color:#e6a323!important;font-size:15px!important;font-weight:650!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;width:100%!important;max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{min-width:0!important;min-height:76px!important;padding:3px!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{width:auto!important;height:auto!important;max-width:92px!important;max-height:88px!important;object-fit:contain!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important;width:100%!important;max-width:100%!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item{min-width:0!important;min-height:112px!important;padding:6px!important;overflow:hidden!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item img{width:auto!important;height:auto!important;max-width:clamp(90px,20vw,148px)!important;max-height:138px!important;object-fit:contain!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-link{display:none!important}\n';

  style.textContent += '\n/* HCM FINAL STASH LAYOUT — NO SCROLLBARS / CONTENT-FIT */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:330px!important;max-width:min(330px,86vw)!important;min-width:0!important;height:auto!important;max-height:none!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important;padding:11px 12px!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .mw-parser-output{height:auto!important;max-height:none!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important;margin-top:8px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{height:82px!important;min-height:82px!important;padding:4px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__main{height:74px!important;min-height:74px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item img{max-width:104px!important;max-height:76px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item .item__superimposed.item__label{left:50%!important;top:1px!important;transform:translateX(-50%)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body{overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash,.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .mw-parser-output{height:auto!important;max-height:none!important;overflow:visible!important;overflow-y:visible!important;overflow-x:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item{height:142px!important;min-height:142px!important;padding:8px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__main{height:124px!important;min-height:124px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item img{max-width:clamp(100px,22vw,160px)!important;max-height:124px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-stash-body>.hcm-description--stash .hcm-stash-grid-item .item__superimposed.item__label{left:50%!important;top:2px!important;transform:translateX(-50%)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-toolbar .hcm-popup-icon-action{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;flex-basis:44px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-toolbar .hcm-popup-icon-action svg{width:23px!important;height:23px!important;stroke-width:1.9!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-toolbar .hcm-popup-icon-action .hcm-icon{width:23px!important;height:23px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin.is-found,.xrmpe-winter-map-v2 .hcm-pin.is-found:hover,.xrmpe-winter-map-v2 .hcm-pin.is-found:focus{filter:none!important;-webkit-filter:none!important;box-shadow:none!important;text-shadow:none!important;opacity:.48!important}\n';
  style.textContent += '\n/* HCM FINAL TOOLTIP HEADER ALIGNMENT + CAMP-ONLY FOOTER + IMAGE LIGHTBOX */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important;min-height:0!important;height:auto!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head .hcm-tooltip-icon,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head .hcm-quest-tooltip-icon{display:block!important;align-self:center!important;flex:0 0 48px!important;width:48px!important;height:48px!important;max-width:48px!important;max-height:48px!important;min-width:48px!important;min-height:48px!important;object-fit:contain!important;object-position:center!important;margin:0!important;padding:0!important;transform:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-titles{display:flex!important;flex:1 1 0!important;align-self:center!important;justify-content:center!important;flex-direction:column!important;min-width:0!important;min-height:48px!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-title,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-title{display:block!important;margin:0!important;padding:0!important;line-height:1.28!important;white-space:normal!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content .hcm-marker-header{display:flex!important;align-items:center!important;min-height:78px!important;height:auto!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content .hcm-marker-header-icon{display:block!important;align-self:center!important;flex:0 0 48px!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;max-width:48px!important;max-height:48px!important;object-fit:contain!important;object-position:center!important;margin:0!important;transform:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-content .hcm-marker-header-titles{display:flex!important;align-self:center!important;justify-content:center!important;flex-direction:column!important;min-width:0!important;min-height:48px!important;margin:0!important;padding:0!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-hero{position:relative!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-tech-footer{display:block!important;position:absolute!important;left:0!important;right:auto!important;bottom:0!important;z-index:12!important;width:max-content!important;max-width:calc(100% - 18px)!important;box-sizing:border-box!important;margin:0!important;padding:8px 12px 7px!important;border:1px solid rgba(255,255,255,.2)!important;border-left:0!important;border-bottom:0!important;border-radius:0 3px 0 0!important;background:rgba(8,10,11,.9)!important;color:#f4f3ee!important;font:650 11px/1.35 var(--body-font-family,\'NHGRegular\'),sans-serif!important;letter-spacing:.7px!important;text-transform:uppercase!important;white-space:normal!important;overflow-wrap:anywhere!important;user-select:none!important;-webkit-user-select:none!important;pointer-events:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-tech-footer:before{content:\'ЛАГЕРЬ: \' attr(data-camp)!important;display:block!important;color:#f4f3ee!important;font:inherit!important;letter-spacing:inherit!important;text-transform:uppercase!important;user-select:none!important;-webkit-user-select:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-popup-image{cursor:zoom-in!important;transition:filter .2s ease!important}\n'+
  '.xrmpe-hcm-image-lightbox[hidden]{display:none!important}\n'+
  '.xrmpe-hcm-image-lightbox{position:fixed!important;inset:0!important;z-index:2147483000!important;display:grid!important;place-items:center!important;padding:42px!important;background:rgba(5,7,9,.88)!important;backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transition:opacity .24s ease,visibility .24s ease!important;cursor:zoom-out!important}\n'+
  '.xrmpe-hcm-image-lightbox.is-open{opacity:1!important;visibility:visible!important;pointer-events:auto!important}\n'+
  '.xrmpe-hcm-image-lightbox img{display:block!important;width:auto!important;height:auto!important;max-width:min(94vw,1800px)!important;max-height:calc(100dvh - 84px)!important;object-fit:contain!important;box-shadow:0 18px 70px rgba(0,0,0,.72)!important;border:1px solid rgba(255,255,255,.22)!important;background:#101214!important;border-radius:3px!important;transform:scale(.94)!important;opacity:0!important;transition:transform .24s cubic-bezier(.2,.75,.25,1),opacity .24s ease!important;cursor:default!important}\n'+
  '.xrmpe-hcm-image-lightbox.is-open img{transform:scale(1)!important;opacity:1!important}\n'+
  '.xrmpe-hcm-image-lightbox button{position:absolute!important;top:18px!important;right:20px!important;width:42px!important;height:42px!important;border:1px solid rgba(255,255,255,.28)!important;background:rgba(18,20,22,.86)!important;color:#eee!important;font:26px/1 Arial,sans-serif!important;cursor:pointer!important}\n'+
  '@media(max-width:600px){.xrmpe-hcm-image-lightbox{padding:18px!important}.xrmpe-hcm-image-lightbox img{max-width:96vw!important;max-height:calc(100dvh - 36px)!important}.xrmpe-hcm-image-lightbox button{top:9px!important;right:9px!important}}';

  /* HCM TACTICAL HUD TOOLTIP SYSTEM — unified fixed grid for every category */
  style.textContent += '\n/* HCM TACTICAL HUD TOOLTIP SYSTEM */\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--graphite,.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest{box-sizing:border-box!important;width:340px!important;max-width:min(340px,82vw)!important;padding:12px 14px 13px!important;border:1px solid rgba(190,151,108,.34)!important;border-radius:5px!important;background:linear-gradient(145deg,rgba(31,34,35,.97),rgba(19,22,23,.97))!important;box-shadow:0 14px 38px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.045)!important;backdrop-filter:blur(16px)!important;-webkit-backdrop-filter:blur(16px)!important;color:#e8e8e2!important;white-space:normal!important;overflow:visible!important;text-align:left!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--graphite:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest:before{content:""!important;display:block!important;height:2px!important;margin:-12px -14px 11px!important;background:linear-gradient(90deg,rgba(190,151,108,.9),rgba(190,151,108,.16) 68%,transparent)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{display:grid!important;grid-template-columns:58px minmax(0,1fr)!important;align-items:center!important;justify-content:initial!important;column-gap:13px!important;row-gap:0!important;width:100%!important;min-width:0!important;min-height:68px!important;height:auto!important;margin:0!important;padding:0 0 10px!important;border-bottom:1px solid rgba(255,255,255,.105)!important;box-sizing:border-box!important;position:relative!important;top:auto!important;transform:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame{display:grid!important;place-items:center!important;align-self:center!important;width:58px!important;height:58px!important;min-width:58px!important;min-height:58px!important;box-sizing:border-box!important;border:1px solid rgba(190,151,108,.27)!important;border-radius:5px!important;background:linear-gradient(145deg,rgba(255,255,255,.065),rgba(255,255,255,.018))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.055),0 4px 12px rgba(0,0,0,.18)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame[hidden]{display:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame img{display:block!important;position:static!important;float:none!important;width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;max-width:46px!important;max-height:46px!important;margin:0!important;padding:0!important;object-fit:contain!important;object-position:center!important;align-self:center!important;justify-self:center!important;transform:none!important;filter:drop-shadow(0 2px 4px rgba(0,0,0,.42))!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-titles{display:flex!important;flex:initial!important;flex-direction:column!important;align-self:stretch!important;justify-content:center!important;align-items:flex-start!important;gap:3px!important;min-width:0!important;min-height:58px!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-kicker{display:block!important;max-width:100%!important;margin:0!important;padding:0!important;color:#c99b68!important;font:700 9px/1.25 Inter,Arial,sans-serif!important;letter-spacing:1.35px!important;text-transform:uppercase!important;white-space:normal!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-title,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-title{display:block!important;width:100%!important;max-width:100%!important;margin:0!important;padding:0!important;color:#f0f0eb!important;font:700 16px/1.28 Inter,Arial,sans-serif!important;letter-spacing:.05px!important;text-align:left!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:normal!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-meta{display:block!important;margin:2px 0 0!important;padding:0!important;color:#9da09d!important;font:400 10px/1.35 Inter,Arial,sans-serif!important;letter-spacing:.15px!important;white-space:normal!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-body,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-description{display:block!important;width:100%!important;max-width:100%!important;margin:10px 0 0!important;padding:0!important;border:0!important;color:#d4d5d0!important;font:400 12px/1.5 Inter,Arial,sans-serif!important;white-space:normal!important;overflow-wrap:anywhere!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-body .hcm-description,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-description .hcm-description{margin:0!important;padding:0!important;color:inherit!important;font:inherit!important;background:transparent!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head--no-icon{grid-template-columns:minmax(0,1fr)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body{margin-top:10px!important;padding-top:10px!important;border-top:1px solid rgba(255,255,255,.09)!important;max-height:none!important;overflow:visible!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid{margin-top:0!important;gap:8px!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-stash-grid-item{border:1px solid rgba(255,255,255,.095)!important;border-radius:5px!important;background:linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.018))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.035)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-description{margin-top:10px!important;padding-top:10px!important;border-top:1px solid rgba(255,255,255,.09)!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip,.xrmpe-winter-map-v2 .hcm-pin-tooltip *,.xrmpe-winter-map-v2 .hcm-pin-tooltip *:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip *:after{animation:none!important;animation-play-state:paused!important;transition:none!important}\n'+
  '.xrmpe-winter-map-v2 .hcm-marker-tech-footer{display:none!important}\n'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-pin-tooltip--graphite,.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest{width:300px!important;max-width:82vw!important;padding:10px 11px 11px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip--graphite:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip--quest:before{margin:-10px -11px 9px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{grid-template-columns:52px minmax(0,1fr)!important;column-gap:10px!important;min-height:62px!important;padding-bottom:8px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame{width:52px!important;height:52px!important;min-width:52px!important;min-height:52px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame img{width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important;max-width:42px!important;max-height:42px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-titles{min-height:52px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-title,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-title{font-size:14px!important}}';




}

function installGraphiteHoverStyles(){
  if(document.getElementById('xrmpe-graphite-hover-tooltip-styles'))return;
  var s=document.createElement('style');
  s.id='xrmpe-graphite-hover-tooltip-styles';
  s.textContent=
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip{box-sizing:border-box!important;width:304px!important;max-width:min(304px,78vw)!important;min-width:0!important;padding:11px 13px 12px 14px!important;white-space:normal!important;text-align:left!important;overflow:visible!important;pointer-events:none!important;border:1px solid rgba(173,181,181,.28)!important;border-radius:4px!important;background:linear-gradient(145deg,rgba(24,25,27,.97),rgba(20,21,23,.97))!important;color:#e5e7e4!important;box-shadow:0 10px 28px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.055)!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;opacity:0!important;visibility:hidden!important;transform:translateX(-50%) translateY(5px)!important;transition:opacity .16s ease,transform .16s ease,visibility .16s ease!important;z-index:1000!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin:hover .hcm-pin-tooltip{display:block!important;opacity:1!important;visibility:visible!important;transform:translateX(-50%) translateY(0)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:before{content:\"\"!important;position:absolute!important;left:0!important;top:12px!important;bottom:12px!important;width:2px!important;height:auto!important;margin:0!important;background:linear-gradient(180deg,rgba(191,151,108,.88),rgba(191,151,108,.22))!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip:after{content:\"\"!important;position:absolute!important;left:calc(50% - 7px)!important;bottom:-8px!important;width:14px!important;height:14px!important;background:rgba(22,23,25,.98)!important;border-right:1px solid rgba(173,181,181,.32)!important;border-bottom:1px solid rgba(173,181,181,.32)!important;transform:rotate(45deg)!important;box-shadow:3px 3px 6px rgba(0,0,0,.18)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{display:grid!important;grid-template-columns:50px minmax(0,1fr)!important;align-items:center!important;gap:10px!important;width:100%!important;min-width:0!important;min-height:50px!important;padding:0 0 7px!important;border-bottom:1px solid rgba(220,225,224,.09)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head--no-icon{grid-template-columns:minmax(0,1fr)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame{display:flex!important;align-items:center!important;justify-content:center!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;border:1px solid rgba(171,181,181,.24)!important;border-radius:4px!important;background:linear-gradient(145deg,rgba(255,255,255,.055),rgba(255,255,255,.012))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.045)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame img{display:block!important;width:39px!important;height:39px!important;max-width:39px!important;max-height:39px!important;object-fit:contain!important;filter:grayscale(.25) drop-shadow(0 2px 3px rgba(0,0,0,.5))!important;animation:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-kicker{display:block!important;margin:0 0 3px!important;color:#b99470!important;font-size:9px!important;font-weight:600!important;letter-spacing:1px!important;line-height:1.2!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-titles{display:flex!important;flex-direction:column!important;justify-content:center!important;gap:2px!important;min-width:0!important;padding:0!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-title,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-title{display:block!important;margin:0!important;padding:0!important;color:#e5e7e4!important;font-size:14px!important;font-weight:650!important;line-height:1.3!important;overflow-wrap:anywhere!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-meta{display:block!important;color:#a3aaa8!important;font-size:10px!important;line-height:1.35!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-body,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-description{display:block!important;margin:7px 0 0!important;padding:0!important;border:0!important;color:#b8bfbd!important;font-size:11px!important;line-height:1.42!important;overflow-wrap:anywhere!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin:hover{z-index:100!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin:hover>img{filter:drop-shadow(0 0 3px rgba(190,151,108,.82)) drop-shadow(0 0 8px rgba(190,151,108,.38))!important;transition:filter .18s ease!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{max-height:210px!important}'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-pin-tooltip{width:270px!important;max-width:78vw!important;padding:9px 10px 10px 11px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-head{grid-template-columns:43px minmax(0,1fr)!important;gap:8px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame{width:41px!important;height:41px!important;min-width:41px!important;min-height:41px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame img{width:34px!important;height:34px!important;max-width:34px!important;max-height:34px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-pin-tooltip-title,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-quest-tooltip-title{font-size:13px!important}}';
  s.textContent +=
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame{border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-icon-frame img{filter:grayscale(.18) drop-shadow(0 2px 4px rgba(0,0,0,.62))!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:10px 0 0!important;box-sizing:border-box!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-tile{position:relative!important;display:grid!important;place-items:center!important;min-width:0!important;min-height:66px!important;padding:5px!important;border:1px solid rgba(255,255,255,.09)!important;border-radius:7px!important;background:rgba(255,255,255,.025)!important;box-sizing:border-box!important;overflow:hidden!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-image{display:grid!important;place-items:center!important;width:100%!important;height:56px!important;min-width:0!important;overflow:hidden!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-image img{display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-count{position:absolute!important;top:3px!important;right:4px!important;min-width:17px!important;padding:2px 4px!important;border:1px solid rgba(190,151,108,.4)!important;border-radius:3px!important;background:rgba(15,16,17,.92)!important;color:#e0c18f!important;font:600 9px/1.1 monospace!important;text-align:center!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{width:304px!important;max-height:min(330px,65vh)!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;scrollbar-color:rgba(190,151,108,.4) transparent!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body{width:100%!important;max-width:100%!important;min-width:0!important;overflow:visible!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--signal .hcm-radio-message{display:grid!important;grid-template-columns:24px minmax(0,1fr)!important;gap:9px!important;align-items:start!important;margin-top:9px!important;padding:10px 11px!important;border-left:2px solid rgba(190,151,108,.72)!important;background:rgba(8,10,11,.42)!important;box-sizing:border-box!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--signal .hcm-radio-pulse{position:relative!important;display:grid!important;place-items:center!important;width:22px!important;height:22px!important;color:#c39b70!important;font-size:18px!important;animation:hcmRadioPulse 1.8s ease-out infinite!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--signal .hcm-radio-label{display:block!important;margin:0 0 4px!important;color:#b99470!important;font-size:8px!important;font-weight:700!important;letter-spacing:1.2px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--signal .hcm-description{color:#c2c7c4!important;font-size:11px!important;line-height:1.5!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--character .hcm-pin-tooltip-body{padding-top:2px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--code-lock .hcm-tooltip-lock-code{margin-top:9px!important;padding:9px 10px!important;border:1px solid rgba(190,151,108,.16)!important;border-radius:5px!important;background:rgba(8,10,11,.42)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-label{display:block!important;margin:0 0 7px!important;color:#aeb5b2!important;font-size:8px!important;font-weight:700!important;letter-spacing:1.25px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-digits{display:flex!important;gap:5px!important;flex-wrap:wrap!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-digit{display:grid!important;place-items:center!important;min-width:25px!important;height:30px!important;padding:0 5px!important;border:1px solid rgba(190,151,108,.28)!important;border-radius:3px!important;background:rgba(255,255,255,.035)!important;color:#d9b58b!important;font:600 17px/1 monospace!important}'+
  '@keyframes hcmRadioPulse{0%,100%{opacity:.65;transform:scale(.92)}50%{opacity:1;transform:scale(1.12);text-shadow:0 0 9px rgba(190,151,108,.55)}}'+
  '@media(max-width:520px){.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash{max-width:82vw!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-tile{min-height:56px!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-item-image{height:46px!important}}';

  s.textContent +=
  '.xrmpe-winter-map-v2 .hcm-radio-signal{position:relative;display:grid;grid-template-columns:74px minmax(0,1fr);gap:12px;align-items:center;margin:8px 0 0;padding:10px 11px;border:1px solid rgba(174,184,184,.15);border-radius:5px;background:linear-gradient(135deg,rgba(37,41,42,.78),rgba(16,19,20,.88));box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 5px 16px rgba(0,0,0,.18);overflow:hidden}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal:before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:2px;background:linear-gradient(180deg,#c69a70,rgba(198,154,112,.12))}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal-top{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 -2px;padding-left:3px;color:#bd9874;font-size:8px;font-weight:750;letter-spacing:1.35px}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal-live{display:inline-flex;align-items:center;gap:5px;color:#9ba7a2;font-size:8px;letter-spacing:1px}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal-live:before{content:"";width:5px;height:5px;border-radius:50%;background:#c49a70;box-shadow:0 0 7px rgba(196,154,112,.75);animation:hcmRadioLive 1.8s ease-in-out infinite}'+
  '.xrmpe-winter-map-v2 .hcm-radio-visual{position:relative;display:grid;place-items:center;min-height:70px;border-right:1px solid rgba(255,255,255,.07)}'+
  '.xrmpe-winter-map-v2 .hcm-radio-orbit{position:relative;display:grid;place-items:center;width:46px;height:46px;border:1px solid rgba(190,151,108,.42);border-radius:50%;box-shadow:0 0 16px rgba(190,151,108,.09),inset 0 0 12px rgba(190,151,108,.06)}'+
  '.xrmpe-winter-map-v2 .hcm-radio-orbit:before,.xrmpe-winter-map-v2 .hcm-radio-orbit:after,.xrmpe-winter-map-v2 .hcm-radio-orbit-inner{content:"";position:absolute;inset:-7px;border:1px solid rgba(190,151,108,.35);border-radius:50%;animation:hcmRadioWave 2.8s ease-out infinite}'+
  '.xrmpe-winter-map-v2 .hcm-radio-orbit:after{animation-delay:.95s}.xrmpe-winter-map-v2 .hcm-radio-orbit-inner{inset:-14px;animation-delay:1.9s}'+
  '.xrmpe-winter-map-v2 .hcm-radio-core{color:#d2ad86;font-size:17px;text-shadow:0 0 9px rgba(210,173,134,.65);animation:hcmRadioCore 1.7s ease-in-out infinite}'+
  '.xrmpe-winter-map-v2 .hcm-radio-waveform{position:absolute;left:50%;bottom:1px;display:flex;align-items:center;justify-content:center;gap:3px;height:13px;transform:translateX(-50%)}'+
  '.xrmpe-winter-map-v2 .hcm-radio-bar{display:block;width:2px;height:4px;border-radius:2px;background:#b99570;opacity:.85;animation:hcmRadioBars .85s ease-in-out infinite alternate}'+
  '.xrmpe-winter-map-v2 .hcm-radio-bar:nth-child(2n){animation-delay:.12s}.xrmpe-winter-map-v2 .hcm-radio-bar:nth-child(3n){animation-delay:.27s}.xrmpe-winter-map-v2 .hcm-radio-bar:nth-child(4n){animation-delay:.4s}'+
  '.xrmpe-winter-map-v2 .hcm-radio-message-text{min-width:0;color:#c5cbc8;font-size:12px;line-height:1.55;overflow-wrap:anywhere}'+
  '.xrmpe-winter-map-v2 .hcm-radio-message-text .hcm-description{margin:0!important;padding:0!important;background:transparent!important;color:inherit!important;font:inherit!important}'+
  '.xrmpe-winter-map-v2 .hcm-radio-message-text p{margin:0 0 5px}.xrmpe-winter-map-v2 .hcm-radio-message-label{margin:0 0 5px;color:#858f8d;font-size:8px;font-weight:700;letter-spacing:1px}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal--compact{grid-template-columns:58px minmax(0,1fr);gap:9px;margin-top:8px;padding:8px 9px}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal--compact .hcm-radio-signal-top{font-size:7px}.xrmpe-winter-map-v2 .hcm-radio-signal--compact .hcm-radio-visual{min-height:58px}.xrmpe-winter-map-v2 .hcm-radio-signal--compact .hcm-radio-orbit{width:36px;height:36px}.xrmpe-winter-map-v2 .hcm-radio-signal--compact .hcm-radio-core{font-size:14px}.xrmpe-winter-map-v2 .hcm-radio-signal--compact .hcm-radio-message-text{font-size:11px;line-height:1.45}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal--large{grid-template-columns:104px minmax(0,1fr);gap:18px;margin:0;padding:18px 20px;border-left:0;border-right:0;border-radius:0;background:linear-gradient(110deg,rgba(35,39,40,.96),rgba(19,22,23,.98))}'+
  '.xrmpe-winter-map-v2 .hcm-radio-signal--large .hcm-radio-signal-top{font-size:9px;margin-bottom:1px}.xrmpe-winter-map-v2 .hcm-radio-signal--large .hcm-radio-visual{min-height:116px}.xrmpe-winter-map-v2 .hcm-radio-signal--large .hcm-radio-orbit{width:64px;height:64px}.xrmpe-winter-map-v2 .hcm-radio-signal--large .hcm-radio-core{font-size:22px}.xrmpe-winter-map-v2 .hcm-radio-signal--large .hcm-radio-message-text{font-size:14px;line-height:1.7}.xrmpe-winter-map-v2 .hcm-radio-signal--large .hcm-radio-message-label{font-size:9px;margin-bottom:8px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal{background:#17191a!important}.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-marker-header{background:linear-gradient(110deg,rgba(39,41,42,.98),rgba(20,22,23,.98))!important;border-bottom:1px solid rgba(189,150,108,.2)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-hero--empty{display:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-signal,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-signal *,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-signal *:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-signal *:after{animation-duration:inherit!important;animation-play-state:running!important}'+
  '@keyframes hcmRadioWave{0%{transform:scale(.72);opacity:.7}75%,100%{transform:scale(1.55);opacity:0}}'+
  '@keyframes hcmRadioCore{0%,100%{opacity:.72;transform:scale(.92)}50%{opacity:1;transform:scale(1.12)}}'+
  '@keyframes hcmRadioBars{from{height:3px;opacity:.45}to{height:12px;opacity:1}}'+
  '@keyframes hcmRadioLive{0%,100%{opacity:.45;box-shadow:0 0 2px rgba(196,154,112,.25)}50%{opacity:1;box-shadow:0 0 9px rgba(196,154,112,.9)}}'+
  '@media(prefers-reduced-motion:reduce){.xrmpe-winter-map-v2 .hcm-radio-signal *{animation:none!important}}';
  s.textContent +=
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-orbit:before,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-orbit:after,.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-orbit-inner{animation:hcmRadioWave 2.8s ease-out infinite!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-orbit:after{animation-delay:.95s!important}.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-orbit-inner{animation-delay:1.9s!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-core{animation:hcmRadioCore 1.7s ease-in-out infinite!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-bar{animation:hcmRadioBars .85s ease-in-out infinite alternate!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-radio-signal-live:before{animation:hcmRadioLive 1.8s ease-in-out infinite!important}';

  s.textContent +=
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-code{position:relative;margin:12px 0 0;padding:9px 10px 10px;border:1px solid rgba(174,181,179,.13);border-left:2px solid rgba(189,150,108,.72);border-radius:3px;background:linear-gradient(110deg,rgba(8,10,11,.62),rgba(25,27,28,.5));box-shadow:inset 0 1px rgba(255,255,255,.025)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-label{display:flex!important;align-items:center;gap:7px;margin:0 0 8px!important;color:#9da5a2!important;font-size:8px!important;font-weight:750!important;letter-spacing:1.45px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-label:before{content:"";width:5px;height:5px;border-radius:50%;background:#bd966c;box-shadow:0 0 7px rgba(189,150,108,.55)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-digits{display:flex!important;gap:5px!important;flex-wrap:wrap!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip .hcm-tooltip-lock-digit{display:grid!important;place-items:center!important;min-width:27px!important;height:32px!important;padding:0 5px!important;border:1px solid rgba(189,150,108,.22)!important;border-bottom-color:rgba(189,150,108,.48)!important;border-radius:3px!important;background:linear-gradient(180deg,rgba(45,43,39,.72),rgba(18,19,19,.94))!important;color:#d8b38e!important;font:600 18px/1 "Consolas",monospace!important;text-shadow:0 0 10px rgba(189,150,108,.22)!important;box-shadow:inset 0 1px rgba(255,255,255,.055),0 2px 5px rgba(0,0,0,.2)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note{width:330px!important;max-width:min(330px,80vw)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet{position:relative;margin-top:10px;padding:10px 11px 11px 13px;border-left:2px solid rgba(189,150,108,.7);background:linear-gradient(110deg,rgba(8,10,11,.55),rgba(29,30,29,.48));box-shadow:inset 0 1px rgba(255,255,255,.025)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-stamp{display:block;margin:0 0 7px;color:#a98a6b;font:700 8px/1.3 "Consolas",monospace;letter-spacing:1.25px;text-transform:uppercase}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-rule{height:1px;margin-bottom:8px;background:linear-gradient(90deg,rgba(189,150,108,.38),rgba(255,255,255,.04),transparent)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-description{max-height:150px;overflow:auto;padding:0!important;color:#c1c4c1!important;font-size:12px!important;line-height:1.55!important;scrollbar-width:thin;scrollbar-color:rgba(189,150,108,.35) transparent}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup{position:relative;margin:0;padding:20px 24px 16px;border-top:1px solid rgba(189,150,108,.2);border-bottom:1px solid rgba(189,150,108,.2);background:linear-gradient(145deg,rgba(28,30,30,.98),rgba(16,18,19,.98));color:#d0d2ce;overflow:hidden}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,rgba(189,150,108,.8),rgba(189,150,108,.12))}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08)}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-kicker{color:#bd966c;font-size:9px;font-weight:750;letter-spacing:1.5px}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-id{color:#747d7a;font:700 8px/1.2 "Consolas",monospace;letter-spacing:1px}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-heading{margin:13px 0 9px;color:#8f9995;font-size:9px;font-weight:750;letter-spacing:1.35px}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text{position:relative;padding:15px 17px;border:1px solid rgba(255,255,255,.07);border-radius:3px;background:linear-gradient(135deg,rgba(8,10,11,.5),rgba(35,36,34,.38));color:#d0d2ce;font-family:Georgia,"Times New Roman",serif;font-size:16px;line-height:1.75;overflow-wrap:anywhere}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text .hcm-description{padding:0!important;color:inherit!important;font:inherit!important;line-height:inherit!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-footer{margin-top:12px;color:#69716e;font:700 8px/1.3 "Consolas",monospace;letter-spacing:1.35px;text-align:right}'+
  '@media(max-width:640px){.xrmpe-winter-map-v2 .hcm-note-popup{padding:16px 14px 13px}.xrmpe-winter-map-v2 .hcm-note-popup-text{padding:12px;font-size:14px;line-height:1.65}.xrmpe-winter-map-v2 .hcm-pin-tooltip--note{max-width:82vw!important}}';

  s.textContent +=
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-tooltip-head{padding-bottom:9px!important;border-bottom:1px solid rgba(189,150,108,.18)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet{margin-top:9px!important;padding:11px 13px 12px 15px!important;border:1px solid rgba(184,167,143,.13)!important;border-left:2px solid rgba(190,151,108,.82)!important;border-radius:2px!important;background:linear-gradient(115deg,rgba(38,39,37,.72),rgba(17,19,19,.82))!important;box-shadow:inset 0 1px rgba(255,255,255,.035),0 4px 12px rgba(0,0,0,.16)!important;overflow:hidden}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet:after{content:\"\";position:absolute;right:0;top:0;width:24px;height:24px;background:linear-gradient(225deg,rgba(189,150,108,.18) 0 49%,transparent 51%);opacity:.75}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-stamp{display:flex!important;align-items:center;gap:7px;margin:0 0 8px!important;color:#bd9b78!important;font:700 8px/1.2 \"Consolas\",monospace!important;letter-spacing:1.55px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-stamp:before{content:\"\";width:5px;height:5px;border:1px solid #bd966c;border-radius:50%;box-shadow:0 0 7px rgba(189,150,108,.32)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-rule{height:1px!important;margin:0 0 9px!important;background:linear-gradient(90deg,rgba(189,150,108,.38),rgba(255,255,255,.08),transparent)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-description{max-height:154px!important;overflow:auto!important;padding:0 2px 0 0!important;color:#d0d0ca!important;font-family:Georgia,\"Times New Roman\",serif!important;font-size:12px!important;line-height:1.62!important;letter-spacing:.04px!important;scrollbar-width:thin;scrollbar-color:rgba(189,150,108,.32) transparent}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup{margin:0!important;padding:19px 23px 16px 25px!important;border:1px solid rgba(174,181,179,.13)!important;border-top:1px solid rgba(189,150,108,.28)!important;border-bottom:1px solid rgba(189,150,108,.2)!important;border-radius:3px!important;background:radial-gradient(ellipse at 12% 0%,rgba(189,150,108,.075),transparent 42%),linear-gradient(145deg,rgba(31,33,33,.99),rgba(17,19,20,.99))!important;box-shadow:0 10px 28px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.035)!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup:before{width:2px!important;background:linear-gradient(180deg,#bd966c,rgba(189,150,108,.08))!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup:after{content:\"\";position:absolute;right:0;top:0;width:38px;height:38px;background:linear-gradient(225deg,rgba(189,150,108,.13) 0 49%,transparent 51%);pointer-events:none}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-top{position:relative;align-items:center!important;padding-bottom:12px!important;border-bottom:1px solid rgba(255,255,255,.09)!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-kicker{display:flex;align-items:center;gap:8px;color:#c29a72!important;font-size:9px!important;letter-spacing:1.7px!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-kicker:before{content:\"\";width:6px;height:6px;border-radius:50%;background:#bd966c;box-shadow:0 0 8px rgba(189,150,108,.5)}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-id{padding:4px 6px;border:1px solid rgba(255,255,255,.08);border-radius:2px;background:rgba(0,0,0,.18);color:#87908c!important;font-size:8px!important;letter-spacing:1.1px!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-heading{display:flex;align-items:center;gap:9px;margin:14px 0 9px!important;color:#9aa29e!important;font-size:8px!important;letter-spacing:1.8px!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-heading:after{content:\"\";height:1px;flex:1;background:linear-gradient(90deg,rgba(189,150,108,.22),transparent)}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text{position:relative!important;padding:17px 19px 18px 21px!important;border:1px solid rgba(189,150,108,.13)!important;border-radius:2px!important;background:repeating-linear-gradient(180deg,rgba(255,255,255,.018) 0,rgba(255,255,255,.018) 1px,transparent 1px,transparent 29px),linear-gradient(135deg,rgba(10,12,12,.68),rgba(29,31,30,.62))!important;color:#d5d5ce!important;font-family:Georgia,\"Times New Roman\",serif!important;font-size:16px!important;line-height:1.82!important;letter-spacing:.08px!important;overflow-wrap:anywhere!important;box-shadow:inset 0 1px rgba(255,255,255,.025),0 5px 15px rgba(0,0,0,.13)!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text:before{content:\"“\";position:absolute;left:7px;top:-9px;color:rgba(189,150,108,.34);font:italic 42px/1 Georgia,serif;pointer-events:none}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text .hcm-description{padding:0!important;color:inherit!important;font:inherit!important;line-height:inherit!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:12px!important;color:#78817d!important;font:700 8px/1.3 \"Consolas\",monospace!important;letter-spacing:1.45px!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-footer:before{content:\"\";width:22px;height:1px;background:rgba(189,150,108,.42)}'+
  '@media(max-width:640px){.xrmpe-winter-map-v2 .hcm-note-popup{padding:15px 13px 13px 16px!important}.xrmpe-winter-map-v2 .hcm-note-popup-text{padding:14px 13px 15px 16px!important;font-size:14px!important;line-height:1.72!important}}';

  s.textContent +=
  /* Notes: field archive / recovered document treatment, integrated with graphite HUD. */
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note{width:342px!important;max-width:min(342px,82vw)!important;padding:12px 14px 13px 15px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-tooltip-head{position:relative;padding-bottom:10px!important;border-bottom:1px solid rgba(189,150,108,.2)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet{position:relative;margin-top:10px!important;padding:12px 13px 12px 16px!important;border:1px solid rgba(175,181,177,.12)!important;border-left:2px solid rgba(189,150,108,.78)!important;border-radius:3px!important;background:linear-gradient(135deg,rgba(40,42,41,.78),rgba(17,19,20,.88))!important;box-shadow:inset 0 1px rgba(255,255,255,.035),0 5px 15px rgba(0,0,0,.2)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet:before{content:\"RECOVERED\";position:absolute;right:9px;top:9px;color:rgba(189,150,108,.48);font:700 7px/1 \"Consolas\",monospace;letter-spacing:1.3px}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-stamp{margin:0 75px 9px 0!important;color:#c09a73!important;font:700 8px/1.2 \"Consolas\",monospace!important;letter-spacing:1.55px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-rule{margin-bottom:9px!important;background:linear-gradient(90deg,rgba(189,150,108,.4),rgba(255,255,255,.1),transparent)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-description{max-height:146px!important;padding:0 2px 0 0!important;color:#d0d2ce!important;font:12px/1.62 Georgia,\"Times New Roman\",serif!important;scrollbar-width:thin;scrollbar-color:rgba(189,150,108,.3) transparent}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup{position:relative!important;margin:0!important;padding:0 22px 17px 23px!important;border:1px solid rgba(173,181,181,.13)!important;border-top:2px solid rgba(189,150,108,.52)!important;border-radius:3px!important;background:radial-gradient(ellipse at 15% 0,rgba(189,150,108,.09),transparent 48%),linear-gradient(145deg,rgba(30,32,32,.99),rgba(15,17,18,.99))!important;box-shadow:0 12px 30px rgba(0,0,0,.25),inset 0 1px rgba(255,255,255,.035)!important;overflow:hidden}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup:before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(180deg,rgba(189,150,108,.75),rgba(189,150,108,.05))!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup:after{content:\"FIELD ARCHIVE\";position:absolute;right:12px;top:13px;color:rgba(157,166,160,.32);font:700 7px/1 \"Consolas\",monospace;letter-spacing:1.3px;pointer-events:none}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-top{padding:15px 94px 12px 0!important;border-bottom:1px solid rgba(255,255,255,.09)!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-kicker{color:#c29a72!important;font-size:9px!important;letter-spacing:1.7px!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-id{border:1px solid rgba(255,255,255,.08);padding:4px 6px;border-radius:2px;background:rgba(0,0,0,.2);color:#89918d!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-heading{margin:14px 0 9px!important;color:#9ba39f!important;font-size:8px!important;letter-spacing:1.8px!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text{position:relative!important;padding:19px 20px 20px 22px!important;border:1px solid rgba(190,174,151,.13)!important;border-radius:2px!important;background:repeating-linear-gradient(180deg,rgba(255,255,255,.018) 0,rgba(255,255,255,.018) 1px,transparent 1px,transparent 31px),linear-gradient(135deg,rgba(10,12,12,.72),rgba(28,30,29,.65))!important;color:#d7d7d0!important;font:16px/1.86 Georgia,\"Times New Roman\",serif!important;letter-spacing:.08px!important;box-shadow:inset 0 1px rgba(255,255,255,.03),0 6px 18px rgba(0,0,0,.16)!important;overflow-wrap:anywhere!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text:before{content:\"“\";position:absolute;left:8px;top:-7px;color:rgba(189,150,108,.32);font:italic 46px/1 Georgia,serif;pointer-events:none}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-text .hcm-description{padding:0!important;color:inherit!important;font:inherit!important;line-height:inherit!important}'+
  '.xrmpe-winter-map-v2 .hcm-note-popup-footer{margin-top:13px!important;color:#7c8580!important;font:700 8px/1.3 \"Consolas\",monospace!important;letter-spacing:1.5px!important}'+
  /* Keep signal action strip visible even when no screenshot is attached. */
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-hero--empty{display:flex!important;min-height:42px!important;align-items:center!important;justify-content:flex-end!important;padding:4px 18px 8px!important;background:linear-gradient(90deg,rgba(29,32,32,.75),rgba(15,17,18,.95))!important;border-bottom:1px solid rgba(189,150,108,.16)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-hero:not(.hcm-popup-hero--empty){display:block!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-marker-actions{position:relative!important;display:flex!important;justify-content:flex-end!important;margin:0!important;padding:0!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-toolbar{display:flex!important;align-items:center!important;gap:12px!important}'+
  '@media(max-width:640px){.xrmpe-winter-map-v2 .hcm-note-popup{padding:0 13px 13px 15px!important}.xrmpe-winter-map-v2 .hcm-note-popup-text{padding:15px 13px 16px 16px!important;font-size:14px!important;line-height:1.72!important}.xrmpe-winter-map-v2 .hcm-note-popup-top{padding-right:76px!important}}';

  s.textContent +=
  /* DEAD DROP ARCHIVE — note-only presentation */
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note{width:350px!important;max-width:min(350px,84vw)!important;border:1px solid rgba(189,150,108,.48)!important;border-radius:4px!important;background:linear-gradient(145deg,rgba(25,27,27,.98),rgba(13,15,15,.99))!important;box-shadow:0 12px 30px rgba(0,0,0,.48),inset 0 1px rgba(255,255,255,.035)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet{position:relative!important;margin-top:9px!important;padding:0!important;border:1px solid rgba(189,150,108,.24)!important;border-radius:3px!important;background:linear-gradient(135deg,rgba(37,37,34,.98),rgba(19,21,21,.98))!important;overflow:hidden!important;box-shadow:inset 0 1px rgba(255,255,255,.035),0 5px 15px rgba(0,0,0,.22)!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet:before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#d39a50,rgba(211,154,80,.12))}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-sheet-top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px 8px 15px;border-bottom:1px solid rgba(255,255,255,.09);background:rgba(0,0,0,.16)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-stamp{color:#d5a15e!important;font:800 8px/1.2 \"Consolas\",monospace!important;letter-spacing:1.45px!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-record{color:#737b77;font:700 8px/1.2 \"Consolas\",monospace;letter-spacing:1px}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-excerpt{position:relative;margin:0;padding:12px 14px 13px 17px;background:linear-gradient(90deg,rgba(189,150,108,.045),transparent 35%)}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-excerpt:before{content:\"“\";position:absolute;left:5px;top:3px;color:rgba(210,165,105,.28);font:italic 29px/1 Georgia,serif}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-excerpt .hcm-description{position:relative;max-height:106px;overflow:hidden;padding:0!important;color:#d0d0c9!important;font:12px/1.58 Georgia,\"Times New Roman\",serif!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--note .hcm-note-hover-footer{padding:6px 12px 7px 15px;border-top:1px solid rgba(255,255,255,.06);color:#737b77;font:700 7px/1.2 \"Consolas\",monospace;letter-spacing:1.5px;text-align:right}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note{background:#101211!important;color:#d6d8d3!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-marker-header{background:linear-gradient(110deg,#1c1e1d,#101211)!important;border-bottom:1px solid rgba(189,150,108,.24)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-marker-header-category{color:#d59b50!important;letter-spacing:1.8px!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-marker-header-title{color:#f0f0eb!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-hero{height:170px!important;min-height:170px!important;max-height:170px!important;background:#0b0d0c!important;border-bottom:1px solid rgba(189,150,108,.22)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-hero:after{display:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-image{object-fit:cover!important;filter:saturate(.72) sepia(.12) contrast(1.08)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-hero--empty{display:flex!important;align-items:center!important;justify-content:center!important;background:repeating-linear-gradient(135deg,rgba(255,255,255,.018) 0 1px,transparent 1px 5px),radial-gradient(ellipse at center,rgba(189,150,108,.08),transparent 55%),#0b0d0c!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-marker-actions{position:relative!important;display:flex!important;justify-content:flex-end!important;min-height:38px!important;padding:2px 13px!important;background:#111312!important;border-bottom:1px solid rgba(255,255,255,.09)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-toolbar{display:flex!important;gap:9px!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-icon-action{color:#aeb1aa!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-icon-action:hover,.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-popup-icon-action.is-active{color:#d9a45f!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-popup{display:grid!important;grid-template-columns:148px minmax(0,1fr)!important;gap:0!important;margin:0!important;padding:0!important;border:0!important;background:linear-gradient(135deg,#1a1c1b,#111312)!important;min-height:280px!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-rail{position:relative;display:flex;flex-direction:column;align-items:flex-start;padding:19px 15px 17px 20px;border-right:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,rgba(255,255,255,.025),rgba(0,0,0,.12))}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-label{color:#d7a15e;font:800 9px/1.2 \"Consolas\",monospace;letter-spacing:1.5px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-glyph{display:grid;place-items:center;width:68px;height:76px;margin:16px 0 21px;border:1px solid rgba(189,150,108,.2);background:linear-gradient(145deg,rgba(189,150,108,.08),rgba(0,0,0,.15));color:#b8bcb5}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-glyph svg{width:39px;height:39px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-meta-label{margin-top:5px;color:#777f7a;font:700 8px/1.3 \"Consolas\",monospace;letter-spacing:1.2px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-meta-value{margin-top:3px;color:#c9ccc5;font:12px/1.35 \"Consolas\",monospace;overflow-wrap:anywhere}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-divider{width:100%;height:1px;margin:11px 0 7px;background:rgba(255,255,255,.1)}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-barcode{width:100%;height:22px;margin-top:auto;opacity:.38;background:repeating-linear-gradient(90deg,#a9a99f 0 1px,transparent 1px 3px,#a9a99f 3px 5px,transparent 5px 7px)}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-document{min-width:0;padding:17px 18px 18px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-document-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-document-type{color:#cbd0c9;font:700 8px/1.2 \"Consolas\",monospace;letter-spacing:1.35px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-document-mark{color:#8c765e;font:700 7px/1.2 \"Consolas\",monospace;letter-spacing:1px}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-paper{position:relative;min-height:220px;padding:18px 19px 15px;background:linear-gradient(135deg,#b5a184,#88775f);color:#211e18;box-shadow:0 8px 18px rgba(0,0,0,.28);transform:rotate(-.35deg);clip-path:polygon(0 1%,2% 0,98% 1%,100% 3%,99.5% 98%,97% 100%,1% 99%,0 96%)}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-paper:before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(45,35,24,.035) 0 1px,transparent 1px 4px),linear-gradient(110deg,rgba(255,255,255,.1),transparent 40%,rgba(34,25,16,.08));pointer-events:none}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-paper-title{position:relative;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(42,32,22,.34);color:#211e18;font:700 18px/1.2 Georgia,\"Times New Roman\",serif}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-popup-text{position:relative;padding:0!important;border:0!important;background:transparent!important;color:#211e18!important;font:14px/1.65 Georgia,\"Times New Roman\",serif!important;overflow-wrap:anywhere!important;box-shadow:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-popup-text .hcm-description{padding:0!important;color:inherit!important;font:inherit!important;line-height:inherit!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-paper-signature{position:relative;margin-top:17px;padding-top:8px;border-top:1px solid rgba(42,32,22,.22);color:rgba(42,32,22,.62);font:700 7px/1.2 \"Consolas\",monospace;letter-spacing:1.1px;text-align:right}'+
  '@media(max-width:560px){.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-popup{grid-template-columns:92px minmax(0,1fr)!important}.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-rail{padding:14px 9px 12px 12px}.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-archive-glyph{width:54px;height:60px;margin:13px 0}.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-document{padding:12px 10px}.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-paper{padding:14px 12px;min-height:180px}.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-paper-title{font-size:15px}.xrmpe-winter-map-v2 .hcm-popup-content--note .hcm-note-popup-text{font-size:12px!important;line-height:1.55!important}}';

  s.textContent +=
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-radio-signal--large{background:linear-gradient(110deg,rgba(39,41,42,.98),rgba(20,22,23,.98))!important}';

  s.textContent +=
  /* MATCH SIGNAL + QUEST PANELS TO THE EXISTING GRAPHITE CODE-LOCK / STASH SURFACES */
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-radio-signal--large{background:#17191a!important;background-image:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-marker-header{background:#17191a!important;background-image:none!important;border-bottom:1px solid rgba(255,255,255,.09)!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--quest .hcm-quest-popup-body{background:#17191a!important;background-image:none!important}';

  s.textContent +=
  /* Unified graphite tone for every full marker-description window. */
  '.xrmpe-winter-map-v2 .hcm-popup-content .hcm-marker-header{background:#17191a!important;background-image:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-code-lock-panel,.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-radio-signal--large,.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-note-popup,.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-quest-popup-body,.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-stash-body,.xrmpe-winter-map-v2 .hcm-popup-content>.hcm-description{background:#17191a!important;background-image:none!important}';

  s.textContent +=
  /* Item Database: use the same graphite tone across the full modal surface. */
  '.xrmpe-winter-map-v2 .hcm-item-modal-card{background:#17191a!important}'+
  '.xrmpe-winter-map-v2 .hcm-item-modal-body,.xrmpe-winter-map-v2 .hcm-item-modal-heading,.xrmpe-winter-map-v2 .hcm-item-modal-summary,.xrmpe-winter-map-v2 .hcm-item-modal-description,.xrmpe-winter-map-v2 .hcm-item-modal-meta,.xrmpe-winter-map-v2 .hcm-item-modal-attachments,.xrmpe-winter-map-v2 .hcm-item-modal-attachment-list,.xrmpe-winter-map-v2 .hcm-item-modal-specs,.xrmpe-winter-map-v2 .hcm-item-modal-spec-grid,.xrmpe-winter-map-v2 .hcm-item-modal-detail-grid,.xrmpe-winter-map-v2 .hcm-item-modal-stat-list,.xrmpe-winter-map-v2 .hcm-item-modal-no-specs{background-color:#17191a!important}'+
  /* Signal: keep the image/placeholder hero and its standard action toolbar visible. */
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-hero{display:block!important;visibility:visible!important;position:relative!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-hero--empty{display:block!important;visibility:visible!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-marker-actions{display:flex!important;visibility:visible!important;position:absolute!important;right:12px!important;bottom:7px!important;z-index:8!important;min-height:30px!important;padding:0!important;background:transparent!important;border:0!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-toolbar{display:flex!important;visibility:visible!important;align-items:center!important;gap:10px!important}'+
  '.xrmpe-winter-map-v2 .hcm-popup-content--signal .hcm-popup-icon-action{display:grid!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}'+
  /* v1.0.2 Hover NoScroll: disable vertical scrolling only; preserve all sizing and appearance rules. */
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description{overflow-y:hidden!important;scrollbar-width:none!important;-ms-overflow-style:none!important}'+
  '.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash::-webkit-scrollbar,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-pin-tooltip-body::-webkit-scrollbar,.xrmpe-winter-map-v2 .hcm-pin-tooltip--stash .hcm-description::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}';
  (document.head||document.documentElement).appendChild(s);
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
function normalizeCategoryIcon(img) {
  if (!img || img.dataset.hcmNormalized === '1') return;
  img.addEventListener('load', function normalizeOnce() {
    if (img.dataset.hcmNormalized === '1') return;
    img.dataset.hcmNormalized = '1';
    try {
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
      img.src=output.toDataURL('image/png');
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
function arrangeStashItems(box,catalog){
  if(!box || box.dataset.hcmStashArranged==='1')return;
  var content=box.querySelector('.mw-parser-output')||box;
  var items=Array.prototype.slice.call(content.querySelectorAll(':scope > .item'));
  if(!items.length){items=Array.prototype.slice.call(content.querySelectorAll('.item')).filter(function(item){return !item.parentElement.closest('.item');});}
  if(!items.length)return;
  catalog=catalog||{};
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
    item.parentNode.removeChild(item);tile.appendChild(item);
    tile.appendChild(el('span','t2-item-name',itemName));
    function showStashItemHover(){
      var shell=box.closest('.hcm-stash-inventory');if(!shell)return;
      /* Re-resolve at hover time: the wiki API catalog may finish loading after
         the popup was opened. Match display names, Module:Item/data aliases and IDs. */
      data=readData(item,itemName);
      if(!data||!Object.keys(data).length){var lookup=String(itemName||'').trim().toLowerCase();if(catalog[lookup])data=catalog[lookup];}
      itemName=String(data.name||data.title||data.displayName||itemName||'Предмет').trim();
      var shellTip=shell.querySelector('.hcm-stash-hover-tooltip');if(!shellTip){shellTip=el('div','hcm-stash-hover-tooltip t2-tooltip');shellTip.setAttribute('aria-hidden','true');shell.appendChild(shellTip);}var tip=shellTip;tip.innerHTML='';
      var image=item.querySelector('img'),imageSrc=(data.image||data.icon_file||data.iconFile||data.icon||data.img||'');
      var hero=el('div','t2-tooltip-hero');if(image){var clone=el('img','t2-tooltip-image');clone.src=image.currentSrc||image.src;clone.alt='';hero.appendChild(clone);}else if(imageSrc){var clone2=el('img','t2-tooltip-image');clone2.alt='';setFile(clone2,imageSrc);hero.appendChild(clone2);}tip.appendChild(hero);
      var titleRow=el('div','t2-tooltip-title-row');titleRow.appendChild(el('div','t2-tooltip-name',itemName));
      var price=data.base_price!==undefined?data.base_price:(data.basePrice!==undefined?data.basePrice:(data.price!==undefined?data.price:null));
      if(price!==null&&price!==undefined&&price!=='')titleRow.appendChild(el('div','t2-tooltip-price',Number(price).toLocaleString('ru-RU')+' ₽'));tip.appendChild(titleRow);
      var itemCategory=String(data.category||data.itemCategory||'').toUpperCase(),itemType=String(data.type||data.item_type||'').toUpperCase();
      var type=itemType||itemCategory;
      var typeLabels={WEAPON:'Оружие',WEAPONS:'Оружие',AMMO:'Боеприпасы',AMMUNITION:'Боеприпасы',OUTFIT:'Броня',OUTFITS:'Броня',ARMOUR:'Броня',ARMOR:'Броня',HELMET:'Шлемы',ARTIFACT:'Артефакты',ARTIFACTS:'Артефакты',CONSUMABLE:'Расходники',CONSUMABLES:'Расходники',MEDICAL:'Медицина',MEDICINE:'Медицина',MEDICAMENT:'Медицина',DETECTOR:'Детекторы',ADDON:'Модули',MODULE:'Модули',QUEST_ITEM:'Квестовые предметы',GADGET:'Снаряжение'};
      if(type)tip.appendChild(el('div','t2-tooltip-type',typeLabels[type]||type));
      var ammo=data.ammo_caliber||data.ammoCaliber||data.caliber||data.calibre||data.cartridge||'';if(Array.isArray(ammo))ammo=ammo.join(', ');if(ammo)tip.appendChild(el('div','t2-tooltip-type','КАЛИБР: '+String(ammo)));
      var ammoCompat=data.compatible_ammo||data.compatibleAmmo||data.compatible_ammunition||data.compatibleAmmunition||[];if(typeof ammoCompat==='string')ammoCompat=ammoCompat.split(/[;,]+/).map(function(x){return x.trim();}).filter(Boolean);if(Array.isArray(ammoCompat)&&ammoCompat.length){var ammoSec=el('div','t2-tooltip-section');ammoSec.appendChild(el('div','t2-tooltip-label','Совместимые патроны'));var ammoVals=el('div','t2-tooltip-values');ammoVals.textContent=ammoCompat.map(function(a){return typeof a==='object'?(a.name||a.title||a.id||''):String(a);}).join(' · ');ammoSec.appendChild(ammoVals);tip.appendChild(ammoSec);}
      var desc=data.description||data.description_ru||data.descriptionRu||data.desc||data.text||'';if(desc)tip.appendChild(el('div','t2-tooltip-description',String(desc).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()));
      var meta=[];if(data.weight!==undefined&&data.weight!==null&&data.weight!=='')meta.push('Вес: '+String(data.weight));
      var caliber=data.ammo_caliber||data.ammoCaliber||data.caliber||data.calibre||'';if(caliber)meta.push('Калибр: '+caliber);
      var addons=data.compatible_attachments||data.compatibleAttachments||data.compatible_addons||data.compatibleAddons||[];
      if(typeof addons==='string')addons=addons.split(/[;,]+/).map(function(x){return x.trim();}).filter(Boolean);
      if(Array.isArray(addons)&&addons.length){
        var sec=el('div','t2-tooltip-section');
        sec.appendChild(el('div','t2-tooltip-label','Совместимые модули'));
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
          sec.appendChild(row);
        });
        tip.appendChild(sec);
      }
      if(meta.length){var bottom=el('div','t2-tooltip-bottom');bottom.appendChild(el('span','',meta.join('  ·  ')));tip.appendChild(bottom);}
      var sr=shell.getBoundingClientRect(),tr=tile.getBoundingClientRect();tip.style.width=Math.max(220,Math.min(366,sr.width-16))+'px';tip.style.left='0px';tip.style.top='0px';tip.classList.add('is-visible');tip.setAttribute('aria-hidden','false');
      var tw=tip.offsetWidth,th=tip.offsetHeight,left=tr.right-sr.left+12;if(left+tw>sr.width-8)left=tr.left-sr.left-tw-12;left=Math.max(8,Math.min(sr.width-tw-8,left));var top=Math.max(8,Math.min(sr.height-th-8,tr.top-sr.top));tip.style.left=left+'px';tip.style.top=top+'px';
    }
    function hideStashItemHover(){var shell=box.closest('.hcm-stash-inventory'),tip=shell&&shell.querySelector('.hcm-stash-hover-tooltip');if(tip){tip.classList.remove('is-visible');tip.setAttribute('aria-hidden','true');}}
    tile.addEventListener('mouseenter',showStashItemHover);tile.addEventListener('mouseleave',hideStashItemHover);tile.addEventListener('focus',showStashItemHover);tile.addEventListener('blur',hideStashItemHover);
    grid.appendChild(tile);
  });
  for(var i=items.length;i<15;i++)grid.appendChild(el('div','hcm-stash-grid-item t2-item hcm-stash-grid-item--empty'));
  var hr=content.querySelector('hr');if(hr){var anchor=hr;while(anchor.nextSibling&&anchor.nextSibling.nodeType===3&&!anchor.nextSibling.textContent.trim())anchor=anchor.nextSibling;if(anchor.parentNode)anchor.parentNode.insertBefore(grid,anchor.nextSibling);}else content.appendChild(grid);
  box.dataset.hcmStashArranged='1';box.dataset.hcmStashItemCount=String(items.length);
}
function ensureStashInventoryStyles(){
  if(document.getElementById('xrmpe-stash-inventory-styles'))return;
  var style=document.createElement('style');style.id='xrmpe-stash-inventory-styles';
  style.textContent=`
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory{width:100%!important;min-width:0!important;padding:0!important;color:#e5e6e2!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{position:relative;display:grid;grid-template-columns:minmax(480px,.92fr) minmax(0,1.08fr);grid-template-rows:minmax(0,1fr) auto;gap:18px;padding:18px;min-height:0;height:100%;box-sizing:border-box;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-column{display:flex;flex-direction:column;gap:9px;min-width:0;min-height:0}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-code{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:35px;padding:6px 10px;border:0;border-top:1px solid rgba(220,225,220,.16);border-radius:0;background:linear-gradient(90deg,rgba(255,255,255,.035),rgba(255,255,255,.012) 65%,transparent);color:#bfc4bf;font-size:10px;letter-spacing:.6px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-code strong{color:#e2c18e;font:600 14px/1.2 Consolas,monospace;letter-spacing:2px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame{position:relative;display:flex;align-items:center;justify-content:center;flex:1;min-height:0;height:100%;overflow:hidden;border:1px solid rgba(214,220,216,.16);border-radius:9px;background:linear-gradient(145deg,rgba(255,255,255,.035),rgba(0,0,0,.10));box-shadow:0 10px 28px rgba(0,0,0,.16),inset 0 1px rgba(255,255,255,.045)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,rgba(7,10,10,.08),transparent 24%,transparent 72%,rgba(7,10,10,.24));box-shadow:inset 0 0 24px rgba(0,0,0,.16)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{display:block;width:100%;height:100%;min-height:0;max-height:100%;object-fit:contain;object-position:center;border-radius:8px;opacity:.91;filter:saturate(.88) contrast(1.035);cursor:zoom-in;transition:opacity .18s,filter .18s}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:hover .hcm-stash-photo{opacity:1;filter:saturate(1) contrast(1.04)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:focus-within{outline:1px solid rgba(189,150,108,.42);outline-offset:2px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-empty{color:#777f7b;font-size:10px;letter-spacing:1px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-column{display:flex;flex-direction:column;min-width:0;min-height:0}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-head{display:grid;grid-template-columns:54px minmax(0,1fr);align-items:center;gap:11px;min-height:72px;padding:0 36px 11px 0;border-bottom:1px solid rgba(255,255,255,.13)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-category-icon{display:grid;place-items:center;width:52px;height:52px;border:1px solid rgba(255,255,255,.14);border-radius:4px;background:rgba(255,255,255,.035)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-category-icon img{display:block;width:42px;height:42px;object-fit:contain}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-category-name{color:#c39b72;font-size:9px;font-weight:750;letter-spacing:1.15px;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-title-line{display:flex;align-items:center;flex-wrap:wrap;gap:5px 9px;min-width:0;margin-top:4px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-title{min-width:0;color:#f0f0eb;font-size:17px;font-weight:650;line-height:1.25;overflow-wrap:anywhere}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-title-line .hcm-popup-toolbar{display:inline-flex;align-items:center;gap:2px;margin:0 0 0 3px;flex:0 0 auto}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-popup-icon-action{width:27px!important;height:27px!important;min-width:27px!important;min-height:27px!important;flex-basis:27px!important;color:rgba(232,235,229,.72)!important;background:transparent!important;border:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-popup-icon-action:hover{background:rgba(255,255,255,.09)!important;color:#fff!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-popup-icon-action.is-active{color:#d5c18e!important;opacity:1}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-label{margin:12px 0 8px;color:#a9b0ab;font-size:9px;font-weight:750;letter-spacing:1.2px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;padding:2px 2px 9px;scrollbar-width:thin;scrollbar-color:#666 transparent}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-description--stash{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important;padding:0!important;color:#e5e5df!important;font-size:11px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-description--stash> b:first-child{display:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:110px!important;grid-auto-flow:row!important;gap:7px!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;align-content:start!important;align-items:stretch!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:110px!important;min-width:0!important;min-height:0!important;padding:7px!important;box-sizing:border-box!important;overflow:hidden!important;border:1px solid #424541!important;border-radius:2px!important;background:rgba(20,25,26,.48)!important;color:#e0d8c8!important;transition:background .18s,border-color .18s,box-shadow .18s!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item--empty{background:rgba(20,25,26,.48)!important;border:1px solid #424541!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0!important;background:transparent!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__main{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-height:78px!important;margin:0!important;padding:0!important;background:transparent!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__body{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;margin:0!important;padding:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__body>a,.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__body>span{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item img{display:block!important;position:static!important;float:none!important;width:auto!important;height:auto!important;max-width:calc(100% - 18px)!important;max-height:76px!important;object-fit:contain!important;margin:0 auto!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.72))!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__superimposed{position:absolute!important;z-index:2!important;left:2px!important;top:2px!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__label{position:absolute!important;top:5px!important;left:6px!important;right:auto!important;bottom:auto!important;z-index:3!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:#e7e1d4!important;font-size:10px!important;font-weight:750!important;line-height:1.15!important;text-shadow:0 1px 3px #000!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__superimposed{position:absolute!important;top:0!important;left:0!important;right:auto!important;bottom:auto!important;width:100%!important;height:100%!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip{position:absolute;z-index:1000012;width:366px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);overflow:auto;padding:14px 16px;border:1px solid rgba(142,151,148,.42);border-radius:5px;background:linear-gradient(155deg,rgba(15,20,21,.985),rgba(8,12,13,.99));box-shadow:0 12px 34px rgba(0,0,0,.62);color:#d8d3c7;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s,visibility .12s}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip.is-visible{opacity:1;visibility:visible}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip-hero{display:flex;justify-content:center;align-items:center;min-height:94px;padding:2px 0 8px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip-hero img{display:block;width:auto;height:auto;max-width:100%;max-height:112px;object-fit:contain;filter:drop-shadow(0 3px 6px #000)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip-title{font-size:14px;font-weight:750;color:#eee3cf}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip-type{margin-top:5px;color:#b9c0be;font-size:10px;font-weight:700;letter-spacing:.10em;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip-description{padding:10px 0;color:#c0c5c2;font-size:12px;line-height:1.5}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip-meta{padding-top:9px;border-top:1px solid rgba(255,255,255,.12);color:#c1c5c0;font-size:11px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{grid-column:1/-1;display:flex;justify-content:flex-end;align-items:center;padding-top:10px;border-top:1px solid rgba(255,255,255,.12)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit{min-width:112px;height:34px;padding:0 16px;border:1px solid rgba(255,255,255,.18);border-radius:3px;background:rgba(255,255,255,.035);color:#d7d9d4;font-size:10px;font-weight:700;letter-spacing:1px;cursor:pointer}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit:hover{border-color:rgba(205,171,128,.65);background:rgba(255,255,255,.08);color:#fff}
.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-card{width:min(1400px,calc(100vw - 48px))!important;max-width:calc(100vw - 48px)!important;height:min(850px,calc(100vh - 48px))!important;max-height:calc(100vh - 48px)!important;overflow:hidden!important;border:0!important;border-radius:2px!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important}
.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-close{top:8px!important;right:8px!important;width:34px!important;height:34px!important;border-radius:2px!important;background:#171a1b!important;border:1px solid rgba(196,157,99,.42)!important;color:#c9b28e!important}
@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(220px,40vh) minmax(0,1fr) auto;gap:11px;padding:11px;height:100%;max-height:calc(100dvh - 48px);overflow:auto}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame{min-height:220px;max-height:360px}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{min-height:0;max-height:100%;object-fit:contain}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-column{min-height:0}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{min-height:0}.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-card{width:calc(100vw - 20px)!important;max-width:calc(100vw - 20px)!important;max-height:calc(100dvh - 24px)!important}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:110px!important}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item{width:100%!important;min-width:0!important}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{position:sticky;bottom:0;background:transparent}}
`;
  style.textContent += `
/* STASH V15 — trader card parity, fully transparent shell, clean photo and controls */
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory{background:transparent!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{background:transparent!important;border:0!important;box-shadow:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-code{border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;padding-left:0!important;padding-right:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame{border:0!important;border-radius:9px!important;background:transparent!important;box-shadow:none!important;overflow:hidden!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{border:0!important;border-radius:9px!important;object-fit:contain!important;clip-path:inset(0 round 9px)!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-category-icon{border:0!important;background:transparent!important;box-shadow:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-head{padding-right:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:110px!important;gap:7px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;height:110px!important;min-height:110px!important;padding:7px!important;border:1px solid #424541!important;border-radius:2px!important;background:rgba(20,25,26,.48)!important;color:#e0d8c8!important;overflow:hidden!important;isolation:isolate!important;transition:background .18s,border-color .18s,box-shadow .18s!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:before{content:"";position:absolute;inset:1px;border:1px solid rgba(255,255,255,.035);pointer-events:none;z-index:0}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:hover{z-index:2;background:linear-gradient(145deg,#353535,#242424)!important;border-color:#999!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.10),0 5px 14px rgba(0,0,0,.32)!important;transform:translateY(-2px)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item{position:static!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-width:0!important;margin:0!important;padding:0!important;background:transparent!important;overflow:visible!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__main{position:static!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0!important;background:transparent!important;overflow:visible!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__body{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__body>a,.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__body>span{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item img{position:absolute!important;left:50%!important;top:calc(50% - 8px)!important;display:block!important;width:auto!important;height:auto!important;max-width:calc(100% - 18px)!important;max-height:calc(100% - 34px)!important;object-fit:contain!important;transform:translate(-50%,-50%)!important;margin:0!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.72))!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__superimposed{position:absolute!important;z-index:3!important;left:6px!important;top:5px!important;right:auto!important;bottom:auto!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .item__label{padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:#e7e1d4!important;font-size:10px!important;font-weight:750!important;line-height:1.15!important;text-shadow:0 1px 3px #000!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item .t2-item-name{position:absolute!important;left:8px!important;right:8px!important;bottom:5px!important;z-index:4!important;overflow:hidden!important;color:#d9d5c9!important;font-size:10px!important;font-weight:650!important;line-height:1.2!important;text-align:center!important;text-overflow:ellipsis!important;white-space:nowrap!important;text-shadow:0 1px 3px #000,0 0 5px #000!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item--empty{background:rgba(20,25,26,.48)!important;border:1px solid #424541!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{border-top:0!important;padding-top:10px!important;background:transparent!important}
.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-close{display:none!important}
.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-card{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important}
@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:110px!important}}
`;
  
style.textContent += `
/* STASH V17: single photo surface, data-driven trader-style item tooltip and count */
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory{background:transparent!important;background-image:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory:before,.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory:after,.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-popup-hero,.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-popup-image{background:none!important;background-image:none!important;content:none!important;display:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-column{position:relative!important;display:flex!important;flex-direction:column!important;align-self:start!important;background:transparent!important;border:0!important;box-shadow:none!important;gap:5px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-column:before,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-column:after{content:none!important;display:none!important;background:none!important;box-shadow:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame{flex:0 0 auto!important;min-height:0!important;width:100%!important;height:auto!important;aspect-ratio:16/9!important;background:linear-gradient(145deg,rgba(255,255,255,.025),rgba(0,0,0,.12))!important;border:0!important;border-radius:7px!important;box-shadow:0 14px 30px rgba(0,0,0,.28)!important;overflow:hidden!important;isolation:isolate!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:before{content:none!important;display:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:before{content:""!important;display:block!important;position:absolute!important;inset:8px!important;z-index:2!important;pointer-events:none!important;border-radius:3px!important;background:linear-gradient(#c49a68,#c49a68) left top/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) left top/1px 18px no-repeat,linear-gradient(#c49a68,#c49a68) right top/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) right top/1px 18px no-repeat,linear-gradient(#c49a68,#c49a68) left bottom/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) left bottom/1px 18px no-repeat,linear-gradient(#c49a68,#c49a68) right bottom/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) right bottom/1px 18px no-repeat;opacity:.42}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{filter:saturate(.96) contrast(1.045) drop-shadow(0 7px 13px rgba(0,0,0,.22))!important}

.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:after{content:""!important;display:block!important;position:absolute!important;inset:0!important;border-radius:inherit!important;pointer-events:none!important;background:linear-gradient(180deg,rgba(4,7,8,.05),transparent 22%,transparent 76%,rgba(4,7,8,.20))!important;box-shadow:inset 0 0 22px rgba(0,0,0,.14)!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{position:relative!important;z-index:0!important;display:block!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important;object-position:center!important;border:0!important;border-radius:9px!important;clip-path:inset(0 round 9px)!important;background:transparent!important;opacity:.94!important;filter:saturate(.94) contrast(1.035)!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-code{order:0!important;flex:0 0 auto!important;min-height:27px!important;margin:0!important;padding:0 3px!important;justify-content:flex-start!important;gap:12px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-code strong{font-size:14px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-label{position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;margin:12px 0 8px!important;padding:10px 0 11px!important;border-top:0!important;border-bottom:0!important;color:#aaa393!important;font-size:10px!important;font-weight:750!important;letter-spacing:.12em!important;text-transform:uppercase!important}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-label:after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#343631}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-count{color:#aaa393!important;font-size:10px!important;font-weight:750!important;letter-spacing:.12em!important;text-transform:uppercase!important;white-space:nowrap!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;min-height:110px!important;height:110px!important;padding:7px!important;border:1px solid #424541!important;border-radius:2px!important;background:rgba(20,25,26,.48)!important;color:#e0d8c8!important;cursor:default!important;overflow:hidden!important;isolation:isolate!important;transition:background .18s,border-color .18s,box-shadow .18s,transform .18s!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item:before{content:""!important;position:absolute!important;inset:1px!important;border:1px solid rgba(255,255,255,.035)!important;pointer-events:none!important;z-index:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item:hover{z-index:2!important;background:linear-gradient(145deg,#353535,#242424)!important;border-color:#999!important;box-shadow:inset 0 0 0 1px rgba(215,174,112,.18),0 5px 14px rgba(0,0,0,.32)!important;transform:translateY(-2px)!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .item{position:static!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-width:0!important;margin:0!important;padding:0!important;background:transparent!important;overflow:visible!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .item__main{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0!important;background:transparent!important;overflow:visible!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .item__body{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item img{position:absolute!important;left:50%!important;top:calc(50% - 8px)!important;display:block!important;width:auto!important;height:auto!important;max-width:calc(100% - 18px)!important;max-height:calc(100% - 34px)!important;object-fit:contain!important;transform:translate(-50%,-50%)!important;margin:0!important;filter:drop-shadow(0 3px 4px rgba(0,0,0,.72))!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .item__label,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .item__superimposed{display:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .t2-item-qty{position:absolute!important;top:5px!important;left:6px!important;z-index:4!important;padding:0!important;border:0!important;background:transparent!important;color:#e7e1d4!important;font-size:10px!important;font-weight:750!important;line-height:1.15!important;text-shadow:0 1px 3px #000!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item.t2-item .t2-item-name{position:absolute!important;left:8px!important;right:8px!important;bottom:5px!important;z-index:4!important;overflow:hidden!important;color:#d9d5c9!important;font-size:10px!important;font-weight:650!important;line-height:1.2!important;text-align:center!important;text-overflow:ellipsis!important;white-space:nowrap!important;text-shadow:0 1px 3px #000,0 0 5px #000!important;pointer-events:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item--empty{background:rgba(20,25,26,.48)!important;border:1px solid #424541!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip.t2-tooltip{position:absolute!important;z-index:1000010!important;width:366px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);overflow:auto;padding:14px 16px;border:1px solid rgba(142,151,148,.42);border-radius:5px;background:linear-gradient(155deg,rgba(15,20,21,.985),rgba(8,12,13,.99));box-shadow:0 12px 34px rgba(0,0,0,.62);color:#d8d3c7;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s,visibility .12s}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip.t2-tooltip.is-visible{opacity:1!important;visibility:visible!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-hero{display:flex;justify-content:center;align-items:center;min-height:94px;padding:2px 0 8px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-image{display:block;width:auto;height:auto;max-width:100%;max-height:112px;object-fit:contain;align-self:center;filter:drop-shadow(0 3px 6px #000)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-name{font-size:14px;font-weight:750;color:#eee3cf}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-type{margin-top:5px;color:#b9c0be;font-size:10px;font-weight:700;letter-spacing:.10em;text-transform:uppercase}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-description{padding:10px 0;color:#c0c5c2;font-size:12px;line-height:1.5}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-title-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-price{flex:0 0 auto;color:#e5d5b8;font-size:13px;font-weight:750;white-space:nowrap}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-section{padding:10px 0;border-top:1px solid rgba(255,255,255,.12)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-label{margin-bottom:7px;color:#b9c2c0;font-size:10px;font-weight:750;text-transform:uppercase;letter-spacing:.12em}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-values{color:#d0ccc1;font-size:10px;line-height:1.45}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-bottom{display:flex;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.12);color:#c1c5c0;font-size:11px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{grid-template-rows:minmax(0,1fr) auto!important;align-content:stretch!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{position:relative!important;right:auto!important;bottom:auto!important;z-index:8!important;grid-column:1/-1!important;grid-row:2!important;display:flex!important;justify-content:flex-end!important;align-items:center!important;min-height:48px!important;margin:10px 0 0!important;padding:8px 0 0!important;border:0!important;background:transparent!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit{min-width:112px!important;height:34px!important}
@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{grid-template-rows:minmax(220px,40vh) minmax(0,1fr) auto!important}.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{position:relative!important;grid-row:3!important;margin-top:8px!important}}
`;
style.textContent += `
/* STASH TOOLTIP PARITY — module rows match trader hover cards */
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-module{display:flex;align-items:center;gap:10px;min-height:48px;margin-top:7px;padding:7px 11px;border:1px solid rgba(190,166,126,.30);border-radius:4px;background:linear-gradient(110deg,rgba(95,83,65,.20),rgba(31,36,35,.62));box-shadow:inset 0 1px rgba(255,255,255,.035);color:#d8d5cc;font-size:11px}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-module img{width:34px;height:34px;flex:0 0 34px;object-fit:contain;padding:3px;border:1px solid rgba(255,255,255,.08);border-radius:3px;background:rgba(0,0,0,.24);filter:drop-shadow(0 2px 3px #000)}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-hover-tooltip .t2-tooltip-module span{font-size:12px;line-height:1.35;color:#e0ddd4}
/* Keep stash-only exit hover animation in the map's warning-red interaction language. */
@keyframes hcmStashExitPulse{0%,100%{box-shadow:0 0 0 rgba(191,54,48,0);text-shadow:0 0 0 rgba(255,70,60,0)}50%{box-shadow:0 0 13px rgba(191,54,48,.22);text-shadow:0 0 8px rgba(255,70,60,.35)}}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{bottom:auto!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit{transition:color .18s,border-color .18s,background .18s,box-shadow .18s!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit:hover{border-color:rgba(203,57,50,.85)!important;background:rgba(120,24,22,.20)!important;color:#fff!important;animation:hcmStashExitPulse 1.15s ease-in-out infinite!important;box-shadow:0 0 12px rgba(191,54,48,.18)!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-column{gap:7px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame{flex:0 0 auto!important;aspect-ratio:16/9!important;min-height:0!important;max-height:none!important;background:linear-gradient(145deg,rgba(255,255,255,.025),rgba(0,0,0,.12))!important;border:0!important;border-radius:7px!important;box-shadow:0 14px 30px rgba(0,0,0,.28)!important;overflow:hidden!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{border-radius:9px!important;clip-path:inset(0 round 9px)!important}

/* v1.1.1 — unified inventory exit controls and stash screenshot layout */
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit:before,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit:after,
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-exit:before,
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-exit:after{content:none!important;display:none!important}
.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-exit-icon{display:none!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{padding-top:8px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-exit{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:0!important;min-width:112px!important;height:34px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame:before{content:""!important;display:block!important;position:absolute!important;inset:8px!important;z-index:2!important;pointer-events:none!important;border-radius:3px!important;background:linear-gradient(#c49a68,#c49a68) left top/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) left top/1px 18px no-repeat,linear-gradient(#c49a68,#c49a68) right top/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) right top/1px 18px no-repeat,linear-gradient(#c49a68,#c49a68) left bottom/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) left bottom/1px 18px no-repeat,linear-gradient(#c49a68,#c49a68) right bottom/18px 1px no-repeat,linear-gradient(#c49a68,#c49a68) right bottom/1px 18px no-repeat;opacity:.42}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo{filter:saturate(.96) contrast(1.045) drop-shadow(0 7px 13px rgba(0,0,0,.22))!important}
@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-frame{aspect-ratio:16/9!important;min-height:180px!important;max-height:42vh!important}.xrmpe-winter-map-v2 .xrmpe-trader2 .t2-footer{margin-top:10px!important;min-height:64px!important;padding-top:12px!important}}

@media(max-width:700px){.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{bottom:auto!important}}
`;

/* v1.1.5 — fixed 3x5 inventory window.
   The popup card now provides a definite height chain down to the item viewport.
   The viewport is capped at exactly five 110px rows plus four 7px gaps (578px). */
style.textContent += `
.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-card{
  display:flex!important;
  flex-direction:column!important;
  min-height:0!important;
  height:min(850px,calc(100vh - 48px))!important;
  max-height:calc(100vh - 48px)!important;
  overflow:hidden!important;
}
.xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-content--stash-inventory{
  display:block!important;
  flex:1 1 0%!important;
  width:100%!important;
  height:auto!important;
  min-height:0!important;
  max-height:100%!important;
  overflow:hidden!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{
  display:grid!important;
  grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr)!important;
  grid-template-rows:minmax(0,1fr) auto!important;
  width:100%!important;
  height:100%!important;
  min-height:0!important;
  max-height:100%!important;
  overflow:hidden!important;
  box-sizing:border-box!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-photo-column,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-column{
  min-height:0!important;
  max-height:100%!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-column{
  display:flex!important;
  flex-direction:column!important;
  height:100%!important;
  overflow:hidden!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-head,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-label{
  flex:0 0 auto!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{
  display:block!important;
  flex:1 1 578px!important;
  height:578px!important;
  min-height:0!important;
  max-height:578px!important;
  overflow-x:hidden!important;
  overflow-y:auto!important;
  overscroll-behavior:contain!important;
  scrollbar-width:thin!important;
  scrollbar-color:rgba(150,155,150,.72) rgba(255,255,255,.025)!important;
  box-sizing:border-box!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport::-webkit-scrollbar{width:7px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport::-webkit-scrollbar-track{background:rgba(255,255,255,.025)!important;border-radius:5px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport::-webkit-scrollbar-thumb{background:rgba(150,155,150,.55)!important;border:1px solid rgba(10,12,13,.65)!important;border-radius:5px!important}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport .hcm-description--stash{
  display:block!important;
  width:100%!important;
  height:auto!important;
  min-height:0!important;
  overflow:visible!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport .hcm-stash-grid{
  display:grid!important;
  grid-template-columns:repeat(3,minmax(0,1fr))!important;
  grid-auto-rows:110px!important;
  grid-auto-flow:row!important;
  gap:7px!important;
  height:auto!important;
  min-height:0!important;
  max-height:none!important;
  overflow:visible!important;
  align-content:start!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item{
  height:110px!important;
  min-height:110px!important;
  max-height:110px!important;
}
@media(max-width:700px){
  .xrmpe-winter-map-v2 .hcm-popup.hcm-popup--stash-inventory .hcm-popup-card{
    width:calc(100vw - 20px)!important;
    max-width:calc(100vw - 20px)!important;
    height:calc(100dvh - 24px)!important;
    max-height:calc(100dvh - 24px)!important;
  }
  .xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory{
    grid-template-columns:minmax(0,1fr)!important;
    grid-template-rows:minmax(180px,32vh) minmax(0,1fr) auto!important;
    height:100%!important;
    min-height:0!important;
    max-height:100%!important;
    overflow:hidden!important;
  }
  .xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-inventory-column{
    grid-column:1!important;
    grid-row:2!important;
    min-height:0!important;
    height:100%!important;
  }
  .xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{
    flex:1 1 578px!important;
    height:578px!important;
    min-height:0!important;
    max-height:578px!important;
  }
  .xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-footer{
    grid-column:1!important;
    grid-row:3!important;
  }
}
`;

/* v1.1.6 — correct tile box sizing and reveal the next row.
   Each tile's padding and border are included inside its 110px grid track.
   The viewport shows five complete rows plus a 24px preview of row six. */
style.textContent += `
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid{
  grid-template-columns:repeat(3,minmax(0,1fr))!important;
  grid-auto-rows:110px!important;
  gap:7px!important;
  align-content:start!important;
  align-items:stretch!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item{
  box-sizing:border-box!important;
  width:100%!important;
  height:110px!important;
  min-height:110px!important;
  max-height:110px!important;
  margin:0!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{
  flex:0 0 602px!important;
  height:602px!important;
  min-height:602px!important;
  max-height:602px!important;
  overflow-x:hidden!important;
  overflow-y:auto!important;
  padding:0 0 2px!important;
  box-sizing:border-box!important;
  scrollbar-gutter:stable!important;
}
@media(max-width:700px){
  .xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{
    flex:0 0 602px!important;
    height:602px!important;
    min-height:602px!important;
    max-height:602px!important;
  }
}
`;

/* v1.1.7 — trader-like inventory tile interaction without clipping.
   Preserve the lift animation and selected-card treatment used by the trader UI.
   A small viewport inset gives the first row room to lift without clipping. */
style.textContent += `
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-items-viewport{
  padding:5px 3px 4px!important;
  overflow-x:hidden!important;
  overflow-y:auto!important;
  isolation:isolate!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid{
  position:relative!important;
  overflow:visible!important;
  isolation:isolate!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:not(.hcm-stash-grid-item--empty){
  position:relative!important;
  z-index:1!important;
  overflow:visible!important;
  isolation:isolate!important;
  cursor:pointer!important;
  transition:background .18s,border-color .18s,box-shadow .18s,transform .18s!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:not(.hcm-stash-grid-item--empty):hover,
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:not(.hcm-stash-grid-item--empty):focus-visible{
  z-index:20!important;
  background:linear-gradient(145deg,#353535,#242424)!important;
  border-color:#999!important;
  box-shadow:inset 0 0 0 1px rgba(215,174,112,.18),0 5px 14px rgba(0,0,0,.32)!important;
  transform:translateY(-2px)!important;
  outline:none!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:not(.hcm-stash-grid-item--empty).is-selected{
  z-index:3!important;
  background:linear-gradient(145deg,#414141,#292929)!important;
  border-color:#b0b0b0!important;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 0 0 1px rgba(255,255,255,.08)!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:not(.hcm-stash-grid-item--empty).is-selected:hover{
  z-index:20!important;
  border-color:#b0b0b0!important;
  background:linear-gradient(145deg,#414141,#292929)!important;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 5px 14px rgba(0,0,0,.32)!important;
}
.xrmpe-winter-map-v2 .hcm-popup-content--stash-inventory .hcm-stash-grid-item:not(.hcm-stash-grid-item--empty) img{
  pointer-events:none!important;
}
`;
(document.head||document.documentElement).appendChild(style);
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
    var parseRequest=new mw.Api().get({action:'parse',text:text,contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'});
    parseRequest.then(function(r){
      if(!r||!r.parse||!r.parse.text)return;
      var d=new DOMParser().parseFromString(r.parse.text,'text/html');
      d.querySelectorAll('script,iframe,object,embed,form').forEach(function(x){x.remove();});
      d.body.querySelectorAll('*').forEach(function(x){Array.prototype.slice.call(x.attributes).forEach(function(a){if(/^on/i.test(a.name)||((a.name==='href'||a.name==='src')&&/^javascript:/i.test(a.value)))x.removeAttribute(a.name);});});
      box.innerHTML=d.body.innerHTML;if(stashMode)arrangeStashItems(box,catalog);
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
function init(root) {
  if(root.dataset.hcmReady)return;
  var dataNode=root.querySelector('.xw-map-data');if(!dataNode)return;
  var data;try{data=readConfig(dataNode);dataNode.hidden=true;dataNode.setAttribute('aria-hidden','true');}catch(e){root.innerHTML='<div class="hcm-load-error">FIELD ATLAS: не удалось прочитать JSON конфигурацию карты.<br><small>Проверьте содержимое блока .xw-map-data.</small></div>';return;}
  var itemCatalog={};
  var itemCatalogNode=root.querySelector('#xrmpe-item-database');
  if(itemCatalogNode){try{itemCatalog=JSON.parse(itemCatalogNode.getAttribute('data-json')||'{}')||{};}catch(itemDbError){itemCatalog={};}}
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
      var ammoBlock=/\bammunition\s*=\s*\{([\s\S]*?)\n\s*\}/.exec(b);if(ammoBlock){var calib=/type_and_caliber\s*=\s*\{([\s\S]*?)\}/.exec(ammoBlock[1]);if(calib){rec.ammo_caliber=(calib[1].match(/['"]((?:\\.|[^'"\\])*)['"]/g)||[]).map(function(x){return unquote(x.slice(1,-1));});}}
      if(rec.base_price!==undefined)rec.base_price=Number(rec.base_price);if(rec.ammo_caliber&&rec.ammo_caliber.length===1)rec.ammo_caliber=rec.ammo_caliber[0];
      out[id]=rec;[id,rec.name,rec.link].concat(rec.aliases).forEach(function(alias){if(alias)out[String(alias).trim().toLowerCase()]=rec;});re.lastIndex=i;
    }
    return out;
  }
  var itemCatalogLoadStarted=false;
  function loadCanonicalItemCatalog(){
    if(itemCatalogLoadStarted||!window.mw||!mw.Api)return;itemCatalogLoadStarted=true;
    new mw.Api().get({action:'query',prop:'revisions',titles:'Module:Item/data',rvprop:'content',rvslots:'main',format:'json',formatversion:2}).then(function(r){
      var page=r&&r.query&&r.query.pages&&r.query.pages[0],rev=page&&page.revisions&&page.revisions[0],src=rev&&(rev.slots&&rev.slots.main&&(rev.slots.main.content||rev.slots.main['*'])||rev.content||rev['*']);
      if(typeof src!=='string')throw new Error('Module:Item/data content is unavailable');
      var parsed=parseItemDataModule(src);Object.keys(parsed).forEach(function(k){itemCatalog[k]=parsed[k];});
      /* Resolve item images for stash grids that were rendered before Module:Item/data finished loading. */
      root.querySelectorAll('.hcm-popup-content--stash-inventory .hcm-stash-grid-item .item').forEach(function(node){if(node.querySelector('img'))return;var ref=node.getAttribute('data-item-id')||node.getAttribute('data-id')||'',name=node.getAttribute('data-name')||'';var rec=itemCatalog[ref]||itemCatalog[String(ref).toLowerCase()]||itemCatalog[String(name).toLowerCase()]||{};if(!Object.keys(rec).length){var needle=String(name||ref).toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();Object.keys(itemCatalog).some(function(key){var x=itemCatalog[key]||{},vals=[key,x.id,x.name,x.title,x.link].concat(Array.isArray(x.aliases)?x.aliases:[]);if(vals.some(function(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim()===needle;})){rec=x;return true;}return false;});}var icon=rec.icon_file||rec.iconFile||rec.image||rec.icon||rec.img||'';if(icon){var im=el('img','');im.alt=String(rec.name||name||ref);setFile(im,icon);node.insertBefore(im,node.firstChild);}});
      root.dataset.hcmItemCatalogLoaded=String(Object.keys(parsed).length);
    }).catch(function(err){root.dataset.hcmItemCatalogError=String(err&&err.message||err);if(window.console&&console.warn)console.warn('[XRMPE] Item database could not be loaded',err);});
  }
  loadCanonicalItemCatalog();
  if(!data||!Array.isArray(data.categories)||!Array.isArray(data.markers))return;
  var knownCategoryIds=data.categories.map(function(c){return String(c.id);});
  data.markers.forEach(function(m){
    if(m.categoryId===undefined||m.categoryId===null)return;
    if(knownCategoryIds.indexOf(String(m.categoryId))>=0)return;
    var inferredName=m.categoryName||m.category||String(m.categoryId);
    data.categories.push({id:m.categoryId,name:String(inferredName),icon:m.categoryIcon||''});
    knownCategoryIds.push(String(m.categoryId));
  });
  root.dataset.hcmReady='1';
  /* Move the map root out of Fandom's article/header stacking contexts.
     A high z-index alone cannot escape a transformed/isolated parent. */
  var originalParent=root.parentNode, originalNext=root.nextSibling, placeholder=document.createComment('XRMPE map position');
  if(originalParent) originalParent.insertBefore(placeholder,root);
  if (root.parentNode !== document.body) document.body.appendChild(root);
  root.classList.add('hcm-map-root-portal');
  var cats=data.categories, markers=data.markers, mapId=(data.mapImage||'map').replace(/[^\w-]/g,'_');
  var storeKey='xrmpe-mapgenie-progress-'+mapId, favKey='xrmpe-mapgenie-favorites-'+mapId;
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){return {};}}
  var found=read(storeKey), favorites=read(favKey), active={}, collapsedGroups={}, query='', scale=0.56, tx=0, ty=0, drag=null, dragFrame=0, dragPoint=null, selected=null, hasInitialFit=false, focusedMarker=null, isExpanded=true, pinNodes=[], zoomFrame=0, zoomTarget=null;
  var viewKey='xrmpe-mapgenie-view-'+mapId, panelKey='xrmpe-hybrid-panels-'+mapId;
  var savedPanels={};try{savedPanels=JSON.parse(localStorage.getItem(panelKey)||'{}')||{};}catch(e){}
  scale=0.62;tx=0;ty=0;
  function saveView(){try{localStorage.setItem(viewKey,JSON.stringify({scale:scale,tx:tx,ty:ty}));}catch(e){}}
  cats.forEach(function(c){active[String(c.id)]=true;});
  try{var savedActive=JSON.parse(localStorage.getItem('xrmpe-mapgenie-filters-'+mapId)||'null');if(savedActive)cats.forEach(function(c){if(typeof savedActive[c.id]==='boolean')active[c.id]=savedActive[c.id];});}catch(e){}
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
  // Map selector: current addon is available; defense pages remain disabled until published.
  var mapNav=el('div','hcm-map-nav');
  var mapNavToggle=el('button','hcm-map-nav-toggle');mapNavToggle.type='button';mapNavToggle.setAttribute('aria-expanded','false');
  mapNavToggle.appendChild(el('span','hcm-map-nav-toggle-label','ВЫБРАТЬ КАРТУ'));
  mapNavToggle.appendChild(el('strong','hcm-map-nav-current','Зимние истории'));
  mapNavToggle.appendChild(el('span','hcm-map-nav-chevron','⌄'));
  var mapNavMenu=el('div','hcm-map-nav-menu');mapNavMenu.hidden=true;
  function mapNavGroup(label,items){var group=el('section','hcm-map-nav-group');group.appendChild(el('div','hcm-map-nav-group-title',label));var grid=el('div','hcm-map-nav-grid');items.forEach(function(item){var card;if(item.current){card=el('div','hcm-map-nav-card is-current');card.appendChild(el('span','hcm-map-nav-card-mark','❄'));card.appendChild(el('span','hcm-map-nav-card-name',item.name));card.appendChild(el('span','hcm-map-nav-card-state','ТЕКУЩАЯ'));}else if(item.enabled){card=el('a','hcm-map-nav-card');card.href=(window.mw&&mw.util&&mw.util.getUrl)?mw.util.getUrl(item.page):('/wiki/'+encodeURIComponent(item.page.replace(/ /g,'_')));card.appendChild(el('span','hcm-map-nav-card-mark','⌖'));card.appendChild(el('span','hcm-map-nav-card-name',item.name));}else{card=el('div','hcm-map-nav-card is-pending');card.setAttribute('aria-disabled','true');card.appendChild(el('span','hcm-map-nav-card-mark','⌖'));card.appendChild(el('span','hcm-map-nav-card-name',item.name));card.appendChild(el('span','hcm-map-nav-card-state','СКОРО'));}grid.appendChild(card);});group.appendChild(grid);return group;}
  mapNavMenu.appendChild(mapNavGroup('АДДОНЫ',[{name:'Зимние истории',current:true}]));
  mapNavMenu.appendChild(mapNavGroup('ОБОРОНА',[
    {name:'Деревня новичков'},{name:'Застава'},{name:'Барьер'},{name:'Полигон'},
    {name:'Пространственная аномалия'},{name:'Путепровод'},{name:'Лесопилка'}
  ]));
  mapNav.appendChild(mapNavToggle);mapNav.appendChild(mapNavMenu);topLogoLink.appendChild(mapNav);panel.appendChild(topBrand);
  mapNavToggle.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var open=mapNavMenu.hidden;mapNavMenu.hidden=!open;mapNav.classList.toggle('is-open',open);mapNavToggle.setAttribute('aria-expanded',open?'true':'false');});
  mapNavMenu.addEventListener('click',function(e){var link=e.target.closest('a.hcm-map-nav-card');if(link){mapNavMenu.hidden=true;mapNav.classList.remove('is-open');mapNavToggle.setAttribute('aria-expanded','false');}});
  document.addEventListener('click',function(e){if(!mapNav.contains(e.target)){mapNavMenu.hidden=true;mapNav.classList.remove('is-open');mapNavToggle.setAttribute('aria-expanded','false');}});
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
  var researchStats=el('div','hcm-progress-stats');var researchDone=el('span','','0 найдено');var researchTotal=el('span','',String(markers.length)+' объектов');researchStats.appendChild(researchDone);researchStats.appendChild(researchTotal);research.appendChild(researchStats);panel.appendChild(research);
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
  campAreaSvg.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2';
  var campAreaNodes=[],activeCampAreaId='';
  function areaDash(style){return style==='dashed'?'8 5':style==='dotted'?'2 5':style==='dashdot'?'8 4 2 4':'';}
  function renderCampAreas(){
    while(campAreaSvg.firstChild)campAreaSvg.removeChild(campAreaSvg.firstChild);
    campAreaNodes=[];
    var editing=root.classList.contains('hcm-edit-mode');
    campAreaSvg.style.setProperty('pointer-events','none','important');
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
  areaSvg.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:3;pointer-events:auto';
  world.appendChild(areaSvg);
  var activeAreaId='',areaDraft=null;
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
      var areaTitle=document.createElementNS('http://www.w3.org/2000/svg','title');areaTitle.textContent=String(area.name||'Область карты');node.appendChild(areaTitle);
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
  var areaStyle=el('style');
  areaStyle.textContent=
    '.xrmpe-winter-map-v2 .hcm-custom-area{vector-effect:non-scaling-stroke;cursor:pointer;pointer-events:visiblePainted;transition:stroke-width .16s,filter .16s}'+
    '.xrmpe-winter-map-v2 .hcm-custom-area:hover,.xrmpe-winter-map-v2 .hcm-custom-area.is-selected{filter:drop-shadow(0 0 3px rgba(214,165,132,.45))}'+
    '.xrmpe-winter-map-v2 .hcm-area-vertex{fill:#171819;stroke:#f0c39d;stroke-width:2;vector-effect:non-scaling-stroke;cursor:move;pointer-events:all}'+
    '.xrmpe-winter-map-v2 .hcm-area-draft{fill:rgba(189,150,108,.12);stroke:#e2b58f;stroke-width:2;stroke-dasharray:7 5;vector-effect:non-scaling-stroke;pointer-events:none}'+
    '.xrmpe-winter-map-v2 .hcm-area-draft-point{fill:#e2b58f;stroke:#171819;stroke-width:1.5;vector-effect:non-scaling-stroke;pointer-events:none}';
  (document.head||document.documentElement).appendChild(areaStyle);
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
  var campAreaStyle=el('style');
  campAreaStyle.textContent=
    '.xrmpe-winter-map-v2 .hcm-camp-area{vector-effect:non-scaling-stroke;transition:stroke-width .2s ease,filter .2s ease;cursor:pointer}'+
    '.xrmpe-winter-map-v2 .hcm-camp-area.is-active{filter:drop-shadow(0 0 3px rgba(235,164,36,.28))}'+
    '.xrmpe-winter-map-v2 .hcm-camp-area-vertex{fill:#171819;stroke:#f0c39d;stroke-width:2;vector-effect:non-scaling-stroke;cursor:move;pointer-events:all}';
  (document.head||document.documentElement).appendChild(campAreaStyle);
  renderCampAreas();
  var pinLayer=el('div','hcm-pin-layer');viewport.appendChild(world);viewport.appendChild(pinLayer);
  var controls=el('div','hcm-map-controls');[['+','Увеличить'],['−','Уменьшить'],['⌖','Сбросить масштаб']].forEach(function(a,i){var b=el('button','hcm-control',a[0]);b.type='button';b.title=a[1];b.dataset.action=String(i);controls.appendChild(b);});viewport.appendChild(controls);
  controls.appendChild(toggleList);var zoomReadout=el('div','hcm-zoom-readout','100%');zoomReadout.setAttribute('aria-live','polite');viewport.appendChild(zoomReadout);
  var mapExpand=el('button','hcm-map-expand','Свернуть карту');mapExpand.type='button';viewport.appendChild(mapExpand);
  map.appendChild(viewport);

  var inspector=el('aside','hcm-inspector');
  var favoritesBox=el('section','hcm-favorites');var favoritesHead=el('div','hcm-inspector-head hcm-favorites-head');favoritesHead.appendChild(el('span','hcm-inspector-kicker','ИЗБРАННЫЕ МЕТКИ'));var favoritesStats=el('div','hcm-inspector-stats hcm-favorites-stats');var favoritesCount=el('strong','hcm-checklist-count','0');favoritesStats.appendChild(favoritesCount);favoritesStats.appendChild(el('span','','в избранном'));favoritesBox.appendChild(favoritesHead);favoritesBox.appendChild(favoritesStats);var favoritesList=el('div','hcm-favorite-list');favoritesBox.appendChild(favoritesList);inspector.appendChild(favoritesBox);

  var popup=el('div','hcm-popup');popup.hidden=true;var popupCard=el('div','hcm-popup-card');var popupClose=el('button','hcm-popup-close','×');popupClose.type='button';popupCard.appendChild(popupClose);var popupContent=el('div','hcm-popup-content');popupCard.appendChild(popupContent);popup.appendChild(popupCard);
  var itemModal=el('div','hcm-item-modal');itemModal.hidden=true;
  var itemModalCard=el('div','hcm-item-modal-card');
  var itemModalClose=el('button','hcm-item-modal-close','×');itemModalClose.type='button';itemModalClose.setAttribute('aria-label','Закрыть описание предмета');
  var itemModalBody=el('div','hcm-item-modal-body');
  itemModalCard.appendChild(itemModalClose);itemModalCard.appendChild(itemModalBody);itemModal.appendChild(itemModalCard);
  var itemModalRequest=0;
  var imageLightbox=el('div','xrmpe-hcm-image-lightbox');imageLightbox.hidden=true;imageLightbox.setAttribute('role','dialog');imageLightbox.setAttribute('aria-modal','true');imageLightbox.setAttribute('aria-label','Просмотр изображения');
  var imageLightboxImage=el('img');imageLightboxImage.alt='';var imageLightboxClose=el('button','','×');imageLightboxClose.type='button';imageLightboxClose.setAttribute('aria-label','Закрыть изображение');imageLightbox.appendChild(imageLightboxImage);imageLightbox.appendChild(imageLightboxClose);
  function closeImageLightbox(){if(imageLightbox.hidden)return;imageLightbox.classList.remove('is-open');window.setTimeout(function(){imageLightbox.hidden=true;imageLightboxImage.removeAttribute('src');},240);}
  function openImageLightbox(source){if(!source)return;imageLightboxImage.src=source;imageLightbox.hidden=false;window.requestAnimationFrame(function(){imageLightbox.classList.add('is-open');});}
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
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!itemModal.hidden)closeItemModal();});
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
    head.appendChild(el('div','hcm-item-modal-eyebrow',database&&database.category?database.category:'ITEM DATABASE'));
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
    api.get({action:'parse',page:pageTitle,prop:'text',format:'json',formatversion:2}).then(function(result){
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

  function closePopup(){
    if(!itemModal.hidden)closeItemModal();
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
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(!imageLightbox.hidden){closeImageLightbox();return;}if(itemModal.hidden&&!popup.hidden)closePopup();}});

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
      cats = Array.isArray(data.categories) ? data.categories : [];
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
  /* Notify the separately loaded editor after its map context is fully ready. */
  try { window.dispatchEvent(new CustomEvent('xrmpe:hcm-editor-context-ready',{detail:{root:root}})); } catch(e) {}

  if(!document.getElementById('hcm-item-modal-styles')){
    var itemStyle=document.createElement('style');itemStyle.id='hcm-item-modal-styles';
    itemStyle.textContent=
    '.xrmpe-winter-map-v2 .hcm-item-modal{position:absolute;inset:0;z-index:1000010;display:grid;place-items:center;padding:22px;background:rgba(4,5,6,.78);backdrop-filter:blur(7px);box-sizing:border-box}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal[hidden]{display:none!important}'+
    '.xrmpe-winter-map-v2 .hcm-stash-grid-item a{cursor:pointer!important}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-card{position:relative;width:654px;max-width:calc(50vw - 28px);max-height:88vh;overflow:auto;background:#101110;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 80px #000c;color:#d7d5cc;padding:28px 30px 24px;box-sizing:border-box;font-family:"Roboto Condensed","Arial Narrow",Arial,sans-serif}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-close{position:absolute;right:14px;top:14px;width:30px;height:30px;border:1px solid #ffffff30;background:#111;color:#aaa;font-size:22px;line-height:1;cursor:pointer}'+
    '.xrmpe-winter-map-v2 .hcm-panel-drag-handle{cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important}'+
    '.xrmpe-winter-map-v2 .is-panel-dragging{cursor:grabbing!important;box-shadow:0 24px 70px rgba(0,0,0,.72)!important}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-heading{padding:0 48px 15px 0;border-bottom:1px solid rgba(255,255,255,.18)}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-eyebrow{font-family:"Roboto Condensed","Arial Narrow",Arial,sans-serif;font-size:10px;letter-spacing:2.2px;color:#85857b;margin-bottom:6px;text-transform:uppercase}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-title{font-family:"Oswald","Roboto Condensed","Arial Narrow",sans-serif;font-size:32px;line-height:1.08;letter-spacing:-.35px;color:#e3e0d5;margin:0;font-weight:700}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-summary{display:grid;grid-template-columns:86px minmax(0,1fr);gap:18px;padding:18px 0 14px;border-bottom:1px solid rgba(255,255,255,.12);align-items:start}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-image-wrap{width:86px;height:86px;background:#050606;border:1px solid rgba(255,255,255,.12);display:grid;place-items:center;overflow:hidden}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-image{display:block;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-image-placeholder{font-size:9px;letter-spacing:1px;color:#666}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-description{font-size:12px;line-height:1.48;color:#b9b8ae;min-width:0;padding-top:1px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-meta{display:flex;align-items:center;flex-wrap:wrap;gap:9px;padding:10px 0 12px;border-bottom:1px solid rgba(255,255,255,.1);font-size:9px;letter-spacing:.65px;color:#aaa99e;text-transform:uppercase}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-meta-separator{color:#55564f}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-specs,.xrmpe-winter-map-v2 .hcm-item-modal-attachments{margin-top:16px;padding:13px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.012)}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-specs h3,.xrmpe-winter-map-v2 .hcm-item-modal-attachments h3{font-family:"Oswald","Roboto Condensed","Arial Narrow",sans-serif;font-size:12px;letter-spacing:1px;color:#85877d;margin:0 0 12px;font-weight:600}'+
    '.xrmpe-winter-map-v2 .hcm-item-icon{display:inline-flex;align-items:center;justify-content:center;flex:0 0 15px;width:15px;height:15px;color:#bd966c;margin-right:6px;vertical-align:middle}'+
    '.xrmpe-winter-map-v2 .hcm-item-icon svg{display:block;width:14px;height:14px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-meta-item{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;font-size:9px;letter-spacing:.55px;color:#aaa99e}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-stat-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px 18px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-stat-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-stat-name{display:flex;align-items:center;min-width:0;font-size:9px;letter-spacing:.65px;color:#a6a69b}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-stat-value{font-size:13px;font-family:"Roboto Condensed","Arial Narrow",sans-serif;color:#e0ddd2;font-weight:700}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-stat-track{height:4px;background:#292b27;overflow:hidden}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-stat-fill{display:block;height:100%;background:linear-gradient(90deg,#806044,#c49a68);box-shadow:0 0 8px #bd966c35}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 18px;margin-top:14px;padding-top:12px;border-top:1px solid #ffffff16}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-detail{display:flex;align-items:center;min-width:0;padding:5px 0}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-detail-copy{display:flex;flex:1;align-items:center;justify-content:space-between;gap:8px;min-width:0}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-detail .hcm-item-icon{margin-right:8px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-spec-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:24px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-spec{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.11);font-size:12px;min-width:0}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-spec-label{color:#888a81}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-spec-value{font-family:"Roboto Condensed","Arial Narrow",Arial,sans-serif;color:#d8d5ca;text-align:right;overflow-wrap:anywhere;font-weight:700}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-no-specs{font-size:12px;color:#777}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-attachment-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 20px}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-attachment{display:block;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:10px;line-height:1.4;color:#c5c2b7;text-decoration:none}'+
    '.xrmpe-winter-map-v2 a.hcm-item-modal-attachment:hover{color:#d9a66f}'+
    '.xrmpe-winter-map-v2 .hcm-marker-header{cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important}'+
    '.xrmpe-winter-map-v2 .hcm-marker-header:active{cursor:grabbing!important}'+
    '.xrmpe-winter-map-v2 .hcm-item-modal-page-link{display:inline-block;margin-top:18px;color:#bd966c;font-size:10px;letter-spacing:.9px;text-decoration:none;text-transform:uppercase;border-bottom:1px solid #bd966c66;padding-bottom:3px}'+
    '@media(max-width:1120px){.xrmpe-winter-map-v2 .hcm-item-modal-card{position:relative;left:auto;top:auto;transform:none;width:min(760px,96vw);max-width:96vw;max-height:90vh}}@media(max-width:640px){.xrmpe-winter-map-v2 .hcm-item-modal{padding:8px}.xrmpe-winter-map-v2 .hcm-item-modal-card{width:96vw;max-width:96vw;max-height:92vh;padding:22px 16px 18px}.xrmpe-winter-map-v2 .hcm-item-modal-title{font-size:25px}.xrmpe-winter-map-v2 .hcm-item-modal-summary{grid-template-columns:76px minmax(0,1fr);gap:12px}.xrmpe-winter-map-v2 .hcm-item-modal-image-wrap{width:76px;height:76px}.xrmpe-winter-map-v2 .hcm-item-modal-spec-grid,.xrmpe-winter-map-v2 .hcm-item-modal-attachment-list{grid-template-columns:1fr}}' ;
    (document.head||document.documentElement).appendChild(itemStyle);
  }

  /* Legacy item Database modal is intentionally not mounted; stash cards use inline item-data hover. */
  document.addEventListener('pointerdown',function(e){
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
  function updateMarkerScale(){
    if(!pinLayer)return;
    var screenSize=markerSizeForScale(scale);
    /* Marker layer is outside the transformed map world, so sizes are true CSS pixels. */
    pinLayer.style.setProperty('--hcm-marker-size',screenSize.toFixed(2)+'px');
    pinLayer.style.setProperty('--hcm-marker-image-size',Math.max(17,screenSize-4).toFixed(2)+'px');
    pinLayer.dataset.zoomTier=scale<0.8?'overview':(scale<1.6?'medium':'close');
  }
  function updateMarkerPositions(){
    if(!pinLayer||!world||!viewport)return;
    /*
      Anchor markers to the actual transformed map rectangle.
      This deliberately uses the same rendered bounds as the image, so image
      dimensions, mapBounds, centering and CSS transforms cannot drift apart.
    */
    var worldRect=world.getBoundingClientRect();
    var viewportRect=viewport.getBoundingClientRect();
    var boundsW=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][0])||1;
    var boundsH=Number(data.mapBounds&&data.mapBounds[1]&&data.mapBounds[1][1])||1;
    var renderedW=worldRect.width,renderedH=worldRect.height;
    var originX=worldRect.left-viewportRect.left;
    var originY=worldRect.top-viewportRect.top;
    for(var i=0;i<pinNodes.length;i++){
      var pin=pinNodes[i],mapX=Number(pin.dataset.mapX),mapY=Number(pin.dataset.mapY);
      if(!isFinite(mapX)||!isFinite(mapY))continue;
      var x=originX+(mapX/boundsW)*renderedW;
      var y=originY+(1-(mapY/boundsH))*renderedH;
      pin.style.setProperty('--hcm-pin-x',x.toFixed(2)+'px');
      pin.style.setProperty('--hcm-pin-y',y.toFixed(2)+'px');
    }
  }
  function applyTransform(skipSave){world.style.transform='translate3d(calc(-50% + '+tx+'px),calc(-50% + '+ty+'px),0) scale('+scale+')';if(zoomReadout)zoomReadout.textContent=Math.round(scale*100)+'%';updateMarkerScale();updateMarkerPositions();if(!skipSave)saveView();}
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
  document.addEventListener('pointermove',moveMapDrag,true);
  document.addEventListener('pointerup',stopDrag,true);
  document.addEventListener('pointercancel',stopDrag,true);
  window.addEventListener('blur',function(){stopDrag();});
  document.addEventListener('visibilitychange',function(){if(document.hidden)stopDrag();});
  function updateProgress(){var total=markers.length,done=markers.filter(function(m){return !!found[m.id];}).length,pct=total?Math.round(done/total*100):0;researchPct.textContent=pct+'%';researchFill.style.width=pct+'%';researchDone.textContent=done+' найдено';researchTotal.textContent=total+' объектов';}
  function isStash(m){var c=category(m),id=String(c&&c.id||'').toLowerCase();return !!(c&&id!=='code_lock'&&(['loot_drop','safes','gun','gun_unique','weapon_attachments','armour','artifact','blueprints','pda'].indexOf(id)!==-1||/тайник|ящик|контейнер|схрон|сейф/i.test(c.name||'')));}
  function isCharacter(m){
    var c=category(m),id=String(m&&m.categoryId!=null?m.categoryId:(c&&c.id)||'').toLowerCase(),name=String(c&&c.name||'').trim().toLowerCase();
    return id==='character'||id==='characters'||id==='quest_nps'||id==='quest_np'||id==='quest_nps2'||['персонаж','торговец','торговцы','техник','техники','медик','медики','проводник','проводники','квестодатель','квестодатели'].indexOf(name)!==-1||/^(trader|mechanic|technician|medic|guide|npc)$/.test(id);
  }
  function isSignal(m){var c=category(m),name=String(c&&c.name||''),id=String(c&&c.id||''),type=String(m&&m.popup&&(m.popup.type||m.popup.entityType)||m&&m.type||'');return /signal/i.test(id+' '+type)||/сигнал|радиопередач/i.test(name+' '+type);}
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
  function tooltipItemGrid(raw){
    var text=String(raw||''),re=/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,items=[],match;
    while((match=re.exec(text)))items.push({name:match[1].trim(),count:(match[2]||'1').trim()});
    if(!items.length)return null;
    var grid=el('div','hcm-tooltip-item-grid');
    items.forEach(function(item){
      var tile=el('div','hcm-tooltip-item-tile');
      var image=el('span','hcm-tooltip-item-image');
      var count=el('small','hcm-tooltip-item-count',item.count);
      tile.title=item.name;
      tile.appendChild(image);if(item.count!=='1')tile.appendChild(count);grid.appendChild(tile);
      if(window.mw&&mw.Api){
        new mw.Api().get({action:'parse',text:'{{item|ws|'+item.name.replace(/[{}|]/g,'')+'}}',contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'}).then(function(result){
          if(!result||!result.parse||!result.parse.text)return;
          var doc=new DOMParser().parseFromString(result.parse.text,'text/html'),source=doc.querySelector('.item img, img');
          if(source){var img=document.createElement('img');img.alt=item.name;img.src=source.getAttribute('src')||source.getAttribute('data-src')||'';image.appendChild(img);}
        }).catch(function(){});
      }
    });
    return grid;
  }
  function isCodeLock(m){var c=category(m),name=String(c&&c.name||''),id=String(c&&c.id||''),type=String(m&&m.popup&&m.popup.type||m&&m.type||''),codeCategoryIds=['code_lock','safes','gun','gun_unique','weapon_attachments','armour','loot_drop','artifact','blueprints'];return codeCategoryIds.indexOf(id)!==-1||/code[-_ ]?lock|код.{0,12}зам|зам.{0,12}код/i.test(name+' '+id+' '+type)||type==='code-lock';}
  function codeLockValue(m){return String(m&&m.popup&&(m.popup.code!==undefined?m.popup.code:m.popup.safeCode)||m&&m.code||'').trim();}
  function stashTable(raw){
    var text=String(raw||''),re=/\{\{item\|ws\|([^}|]+)(?:\|([^}]+))?\}\}/gi,items=[],m;
    while((m=re.exec(text)))items.push({name:m[1].trim(),count:(m[2]||'1').trim()});
    if(!items.length)return parseDescription(text);
    var wrap=el('div','hcm-description hcm-stash-content');
    wrap.appendChild(el('div','hcm-stash-heading','Содержимое тайника:'));
    var list=el('div','hcm-stash-items');
    items.forEach(function(item){
      var itemLink=el('a','hcm-stash-item-icon');
      itemLink.href=window.mw&&mw.util?mw.util.getUrl(item.name):'/ru/wiki/'+encodeURIComponent(item.name.replace(/ /g,'_'));
      itemLink.target='_blank';itemLink.rel='noopener';itemLink.title=item.name;
      itemLink.setAttribute('aria-label','Открыть предмет: '+item.name);
      var preview=el('span','hcm-item-preview');
      preview.appendChild(el('strong','',item.name));
      preview.appendChild(el('small','','Открыть карточку предмета'));
      itemLink.appendChild(preview);
      var itemWrap=el('div','hcm-stash-item');
      itemWrap.appendChild(itemLink);
      itemWrap.appendChild(el('span','hcm-stash-item-count',item.count));
      list.appendChild(itemWrap);
      if(window.mw&&mw.Api){
        new mw.Api().get({action:'parse',text:'{{item|ws|'+item.name.replace(/[{}|]/g,'')+'}}',contentmodel:'wikitext',prop:'text',format:'json',formatversion:2,title:(mw.config&&mw.config.get('wgPageName'))||'Заглавная_страница'}).then(function(r){
          if(!r||!r.parse||!r.parse.text)return;
          var d=new DOMParser().parseFromString(r.parse.text,'text/html'),img=d.querySelector('img');
          if(img){var clone=document.createElement('img');clone.src=img.getAttribute('src')||img.getAttribute('data-src')||'';clone.alt=item.name;itemLink.insertBefore(clone,preview);}
        }).catch(function(){});
      }
    });
    wrap.appendChild(list);
    return wrap;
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
    popup.style.setProperty('background','rgba(0,0,0,.82)','important');
    popup.style.setProperty('backdrop-filter','blur(7px)','important');
    popup.style.setProperty('-webkit-backdrop-filter','blur(7px)','important');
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

    var stashPopup=isStash(m);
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
    popup.style.setProperty('background',stashPopup?'rgba(0,0,0,.82)':'transparent','important');
    popup.style.setProperty('backdrop-filter',stashPopup?'blur(7px)':'none','important');
    popup.style.setProperty('-webkit-backdrop-filter',stashPopup?'blur(7px)':'none','important');
    popup.style.setProperty('pointer-events','none','important');
    popupCard.style.setProperty('pointer-events','auto','important');
    popup.style.setProperty('z-index','1000002','important');
    popupCard.style.setProperty('position','relative','important');
    popupCard.style.setProperty('width','100%','important');
    popupCard.style.setProperty('max-width','100%','important');
    popupCard.style.setProperty('max-height',stashPopup?'calc(100vh - 48px)':'none','important');
    popupCard.style.setProperty('height',stashPopup?'min(850px,calc(100vh - 48px))':'auto','important');
    popupCard.style.setProperty('overflow',stashPopup?'hidden':'visible','important');
    popupCard.style.setProperty('overflow-y',stashPopup?'hidden':'visible','important');
    popupCard.style.setProperty('overflow-x',stashPopup?'hidden':'visible','important');
    popupCard.style.setProperty('box-sizing','border-box','important');
    popupCard.style.setProperty('border-radius',stashPopup?'2px':'9px','important');
    popupCard.style.setProperty('background',stashPopup?'transparent':'rgba(25,27,28,.42)','important');
    popupCard.style.setProperty('border',stashPopup?'0':'1px solid rgba(224,230,225,.2)','important');
    popupCard.style.setProperty('box-shadow',stashPopup?'none':'0 10px 28px rgba(0,0,0,.52)','important');
    popupCard.style.setProperty('border',stashPopup?'0':'1px solid rgba(255,255,255,.16)','important');

    var hero=popupCard.querySelector('.hcm-popup-hero');
    if(hero){
      hero.style.setProperty('height','210px','important');
      hero.style.setProperty('min-height','210px','important');
      hero.style.setProperty('max-height','210px','important');
      hero.style.setProperty('overflow','hidden','important');
    }
    var heroTitle=popupCard.querySelector('.hcm-popup-hero-title');
    if(heroTitle){
      heroTitle.style.setProperty('left','14px','important');
      heroTitle.style.setProperty('right','12px','important');
      heroTitle.style.setProperty('bottom','12px','important');
      heroTitle.style.setProperty('max-width','calc(100% - 24px)','important');
      heroTitle.style.setProperty('font-size','17px','important');
      heroTitle.style.setProperty('line-height','1.2','important');
      heroTitle.style.setProperty('white-space','normal','important');
      heroTitle.style.setProperty('overflow-wrap','anywhere','important');
    }
    var badge=popupCard.querySelector('.hcm-popup-category-badge');
    if(badge){
      badge.style.setProperty('left','12px','important');
      badge.style.setProperty('top','12px','important');
    }
    popupClose.style.setProperty('top','9px','important');
    popupClose.style.setProperty('right','9px','important');
    popupClose.style.setProperty('z-index','30','important');
    popupClose.style.setProperty('pointer-events','auto','important');
    popupClose.style.setProperty('cursor','pointer','important');

    /* Measure after compact dimensions have been applied; place above the pin. */
    var ch=popupCard.offsetHeight||240;
    var left=Math.max(12,Math.min(vr.width-cw-12,x-cw/2));
    var top=y-ch-17,below=false;
    if(stashPopup){left=0;top=0;}
    else{if(top<10){top=y+22;below=true;}top=Math.max(10,Math.min(vr.height-ch-10,top));}
    popup.style.setProperty('left',left+'px','important');
    popup.style.setProperty('top',top+'px','important');
    popup.classList.toggle('hcm-popup--below',below);
    popup.style.setProperty('--hcm-arrow-x',Math.max(18,Math.min(cw-18,x-left))+'px');
  }
  function campNameForMarker(marker){
    if(!marker||!Array.isArray(marker.position))return 'Нет данных';
    var px=Number(marker.position[0]),py=Number(marker.position[1]);
    if(!isFinite(px)||!isFinite(py))return 'Нет данных';
    var areas=Array.isArray(data.campAreas)?data.campAreas:[];
    function insidePolygon(points){var inside=false;for(var i=0,j=points.length-1;i<points.length;j=i++){var xi=Number(points[i][0]),yi=Number(points[i][1]),xj=Number(points[j][0]),yj=Number(points[j][1]);if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/((yj-yi)||0.000001)+xi))inside=!inside;}return inside;}
    function contains(area){var shape=String(area.shape||'circle').toLowerCase(),cx=Number(area.cx)||0,cy=Number(area.cy)||0;if(shape==='polygon'&&Array.isArray(area.points)&&area.points.length>=3)return insidePolygon(area.points);if(shape==='rect'){var w=Math.max(2,Number(area.width)||Number(area.radius)*2||68),h=Math.max(2,Number(area.height)||Number(area.radius)*2||68);return Math.abs(px-cx)<=w/2&&Math.abs(py-cy)<=h/2;}if(shape==='ellipse'){var rx=Math.max(1,Number(area.radiusX)||Number(area.radius)||34),ry=Math.max(1,Number(area.radiusY)||Number(area.radius)||34);return Math.pow((px-cx)/rx,2)+Math.pow((py-cy)/ry,2)<=1;}var r=Math.max(1,Number(area.radius)||34),dx=px-cx,dy=py-cy;return dx*dx+dy*dy<=r*r;}
    var matches=areas.filter(function(area){return area&&contains(area);});if(!matches.length)return 'Нет данных';
    matches.sort(function(a,b){var aid=String(a.markerId||''),bid=String(b.markerId||''),mid=String(marker.id);if(aid===mid&&bid!==mid)return -1;if(bid===mid&&aid!==mid)return 1;var ar=Number(a.radius)||Math.max(Number(a.width)||0,Number(a.height)||0)/2||999999,br=Number(b.radius)||Math.max(Number(b.width)||0,Number(b.height)||0)/2||999999;return ar-br;});
    var area=matches[0],linked=markers.find(function(item){return String(item.id)===String(area.markerId||'');});return String(area.name||(linked&&((linked.popup&&linked.popup.title)||linked.title))||'Нет данных').trim()||'Нет данных';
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
    var inventory=n.inventory||p.inventory||{};
    var quests=Array.isArray(n.quests)?n.quests:(Array.isArray(p.quests)?p.quests:[]);
    var hasInventory=Object.keys(inventory).some(function(k){return Array.isArray(inventory[k])&&inventory[k].length;});
    var inventoryItems=Array.isArray(n.inventoryItems)?n.inventoryItems:(Array.isArray(p.inventoryItems)?p.inventoryItems:(Array.isArray(n.inventory&&n.inventory.items)?n.inventory.items:[]));
    if(!inventoryItems.length&&inventory&&typeof inventory==='object'){
      ['weapons','ammunition','armour','medical','supplies','detectors','modules','other'].forEach(function(group){
        if(!Array.isArray(inventory[group]))return;
        inventory[group].forEach(function(entry){if(entry&&typeof entry==='object')inventoryItems.push(entry);});
      });
    }
    return {popup:p,npc:n,roles:roles,inventory:inventory,quests:quests,status:status,inventoryItems:inventoryItems,hasInventory:hasInventory};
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
    var styleId='xrmpe-trader2-interface-styles';
    if(!document.getElementById(styleId)){
      var st=document.createElement('style');st.id=styleId;
      st.textContent=`
      .xrmpe-trader2{height:100%;min-height:0;font-family:inherit;color:#d8d5ca;background:transparent!important}
      .xrmpe-trader2 *{box-sizing:border-box}
      .xrmpe-trader2 .t2-shell{position:relative;display:grid;width:100%;height:100%;min-height:0;grid-template-columns:minmax(250px,30%) minmax(0,70%);grid-template-rows:minmax(0,1fr) auto;overflow:hidden;background:transparent!important;border:0;box-shadow:none}
      .xrmpe-trader2 .t2-profile{grid-column:1;grid-row:1;display:flex;flex-direction:column;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;padding:16px 16px 14px;background:transparent!important;border-right:0!important;scrollbar-width:thin;scrollbar-color:#666 transparent}
      .xrmpe-trader2 .t2-profile-head{order:0;display:flex;flex-direction:row-reverse;align-items:center;gap:14px;flex:0 0 130px;min-height:130px;max-height:130px;padding:8px 2px 12px;border-bottom:1px solid rgba(255,255,255,.10)}
      .xrmpe-trader2 .t2-portrait{display:block;box-sizing:border-box!important;width:160px!important;height:108px!important;min-width:160px!important;min-height:108px!important;max-width:160px!important;max-height:108px!important;flex:0 0 160px!important;object-fit:contain;object-position:center;background:#090b0b;border:1px solid rgba(190,174,145,.24);border-radius:4px;box-shadow:0 5px 16px rgba(0,0,0,.48),inset 0 0 0 1px rgba(255,255,255,.035)}
      .xrmpe-trader2 .t2-name{font-size:20px;font-weight:700;line-height:1.2;color:#ffffe1!important;letter-spacing:.015em}.xrmpe-trader2 .t2-status-dead{display:inline-flex;align-items:center;gap:6px;margin-top:7px;color:#c77b70;font-size:9px;font-weight:800;letter-spacing:.13em;text-transform:uppercase}.xrmpe-trader2 .t2-status-dead-icon{display:grid;place-items:center;width:14px;height:14px;border:1px solid rgba(199,123,112,.55);border-radius:50%;font-size:9px;line-height:1}
      .xrmpe-trader2 .t2-role{margin-top:12px;color:#c2c2a9;font-size:12px}
      .xrmpe-trader2 .t2-faction{display:inline-flex;align-items:center;gap:7px;width:max-content;max-width:100%;margin-top:8px;color:#a5a195!important;font-size:12px;line-height:1.25}
      .xrmpe-trader2 .t2-faction:before,
      .xrmpe-trader2 .t2-faction:after{display:none!important;content:none!important}
      .xrmpe-trader2 .t2-faction span{order:0;min-width:0}
      .xrmpe-trader2 .t2-faction img{order:1;width:22px;height:22px;margin-left:0;object-fit:contain;flex:0 0 22px}
      .xrmpe-trader2 .t2-description{flex:0 0 auto;padding:16px 2px 18px;color:#d0cec5;font-size:14px;font-weight:400;line-height:1.68;letter-spacing:.008em;text-wrap:pretty;border-bottom:1px solid rgba(255,255,255,.10);max-height:145px;overflow:auto}
      .xrmpe-trader2 .t2-left-nav{order:1;display:grid;grid-template-columns:1fr;gap:5px;padding:13px 0 12px}
      .xrmpe-trader2 .t2-nav-button{display:flex;align-items:center;gap:11px;min-width:0;min-height:46px;padding:0 12px;border:1px solid rgba(255,255,255,.075);border-radius:3px;background:linear-gradient(145deg,#222525,#1b1e1f);color:#c9c6bc;text-align:left;font:inherit;font-size:14px;cursor:pointer;transition:background .16s,border-color .16s,color .16s,transform .16s}
      .xrmpe-trader2 .t2-nav-button:hover{background:#292b29;border-color:#746448;color:#eee4d1;transform:translateX(2px)}
      .xrmpe-trader2 .t2-nav-button.is-active{border-color:#888;background:linear-gradient(110deg,#383838,#242424);box-shadow:inset 3px 0 #aaa;color:#f0f0f0}
      .xrmpe-trader2 .t2-nav-icon{width:22px;flex:0 0 22px;text-align:center;color:#b8b8b8;font-size:18px}
      .xrmpe-trader2 .t2-nav-count{margin-left:auto;min-width:30px;padding:5px 8px;border:1px solid #49463d;border-radius:3px;background:#282a28;color:#e0d8c8;text-align:center;font-size:11px}
      .xrmpe-trader2 .t2-tabs{order:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;flex:0 0 auto;min-height:0;max-height:none;overflow:visible;padding:10px 0 0;border-top:1px solid rgba(255,255,255,.10);background:transparent}
      .xrmpe-trader2 .t2-tab{position:relative;display:flex;align-items:center;justify-content:flex-start;gap:6px;min-width:0;min-height:38px;padding:5px 7px;border:1px solid rgba(255,255,255,.075);border-radius:3px;background:#222222;color:#c2c2c2;font:inherit;font-size:10px;white-space:nowrap;cursor:pointer;transition:background .16s,border-color .16s,color .16s,box-shadow .16s,transform .16s}
      .xrmpe-trader2 .t2-tab:hover{background:#30302b;border-color:#888;color:#f0e2c9;box-shadow:inset 0 0 12px rgba(190,145,79,.08);transform:translateY(-1px)}
      .xrmpe-trader2 .t2-tab.is-active{background:linear-gradient(135deg,#414141,#292929);border-color:#888;color:#f0f0f0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.10),0 2px 8px rgba(0,0,0,.18)}
      .xrmpe-trader2 .t2-tab-icon{width:14px;flex:0 0 14px;text-align:center;color:#bdbdbd;font-size:12px}
      .xrmpe-trader2 .t2-tab-count{margin-left:auto;color:#aaa497;font-size:9px}
      .xrmpe-trader2 .t2-catalog{grid-column:2;grid-row:1;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;background:transparent!important}
      .xrmpe-trader2 .t2-catalog-head{display:none}
      .xrmpe-trader2 .t2-stock-head{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 38px;min-height:38px;margin:0 15px;padding:14px 2px 12px;border-top:0!important;border-bottom:0;color:#aaa393;font-size:10px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}.xrmpe-trader2 .t2-stock-head:after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#343631}
      .xrmpe-trader2 .t2-stock-count{color:#aaa393;font-size:10px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}
      .xrmpe-trader2 .t2-grid-wrap{flex:1 1 auto;min-height:0;overflow:auto;padding:10px 12px 13px;background:transparent!important;scrollbar-width:thin;scrollbar-color:#666 transparent}
      .xrmpe-trader2 .t2-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:110px;gap:7px;align-content:start}
      .xrmpe-trader2 .t2-item{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;height:110px;padding:7px;border:1px solid #424541;border-radius:2px;background:rgba(20,25,26,.48);color:#e0d8c8;cursor:pointer;overflow:hidden;isolation:isolate;transition:background .18s,border-color .18s,box-shadow .18s}
      .xrmpe-trader2 .t2-item:before{content:"";position:absolute;inset:1px;border:1px solid rgba(255,255,255,.035);pointer-events:none;z-index:-1}
      .xrmpe-trader2 .t2-item:hover{z-index:2;background:linear-gradient(145deg,#353535,#242424);border-color:#999;box-shadow:inset 0 0 0 1px rgba(215,174,112,.18),0 5px 14px rgba(0,0,0,.32);transform:translateY(-2px)}
      .xrmpe-trader2 .t2-item.is-selected{background:linear-gradient(145deg,#414141,#292929);border-color:#b0b0b0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 0 0 1px rgba(255,255,255,.08)}
      .xrmpe-trader2 .t2-item img{position:absolute;left:50%;top:calc(50% - 8px);display:block;width:auto!important;height:auto!important;max-width:calc(100% - 18px)!important;max-height:calc(100% - 34px)!important;object-fit:contain!important;transform:translate(-50%,-50%);filter:drop-shadow(0 3px 4px rgba(0,0,0,.72));pointer-events:none}
      .xrmpe-trader2 .t2-item:hover img{transform:translate(-50%,-50%);filter:drop-shadow(0 3px 4px rgba(0,0,0,.72))}
      .xrmpe-trader2 .t2-item-qty{position:absolute;top:5px;left:6px;z-index:3;padding:0;border:0;background:transparent;color:#e7e1d4;font-size:10px;font-weight:750;line-height:1.15;text-shadow:0 1px 3px #000;pointer-events:none}
      .xrmpe-trader2 .t2-item-name{position:absolute;left:8px;right:66px;bottom:5px;z-index:2;overflow:hidden;color:#d9d5c9;font-size:10px;font-weight:650;line-height:1.2;text-align:center;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 5px #000;pointer-events:none}
      .xrmpe-trader2 .t2-item-price{position:absolute;right:6px;bottom:4px;z-index:3;padding:0;background:transparent;color:#f0dfc1;font-size:10px;font-weight:800;line-height:1.15;text-shadow:0 1px 3px #000;pointer-events:none}
      .xrmpe-trader2 .t2-empty{grid-column:1/-1;padding:42px 10px;text-align:center;color:#918d80;font-size:12px}
      .xrmpe-trader2 .t2-quest-panel{display:none;flex:1;min-height:0;overflow:auto;background:transparent!important}
      .xrmpe-trader2 .t2-quest-panel.is-visible{display:flex;flex-direction:column}
      .xrmpe-trader2 .t2-quests{display:flex;flex-direction:column;gap:7px;padding:14px 18px;overflow:auto;min-height:0;background:transparent!important}
      .xrmpe-trader2 .t2-section-title{padding:12px 0 9px;color:#aaa393;font-size:10px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;border-top:1px solid #383a36}
      .xrmpe-trader2 .t2-section-title--main{position:relative;margin:0 18px;padding:14px 0 12px;border-top:0!important;border-bottom:0;color:#aaa393;font-size:10px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}.xrmpe-trader2 .t2-section-title--main:after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#343631}
      /* Dead-character inventory heading uses the existing panel divider only. */
      .xrmpe-trader2 .t2-dead-inventory .t2-section-title--main{border-top:0!important;border-bottom:0!important;padding-top:14px!important;padding-bottom:12px!important;margin-top:0!important}
      .xrmpe-trader2 .t2-quest{display:grid;grid-template-columns:54px minmax(0,1fr);gap:10px;align-items:center;min-height:62px;padding:7px;background:#202425;border:1px solid #41433e}
      .xrmpe-trader2 .t2-quest img,.xrmpe-trader2 .t2-quest-icon{width:54px;height:48px;object-fit:cover;background:#111313;display:grid;place-items:center;color:#b0a98f;font-size:20px}
      .xrmpe-trader2 .t2-quest-name{font-size:12px;line-height:1.3;font-weight:650;color:#e0d8c8}
      .xrmpe-trader2 .t2-quest-desc{margin-top:4px;color:#aaa69a;font-size:10px;line-height:1.35}
      .xrmpe-trader2 .t2-main-message{display:grid;place-items:center;flex:1;min-height:180px;color:#969184;font-size:13px;text-align:center}
      .xrmpe-trader2 .t2-no-selection{padding:12px;color:#8e8b80;font-size:11px;line-height:1.5}
      .xrmpe-trader2 .t2-footer{grid-column:1/-1;grid-row:2;display:flex!important;align-items:center;justify-content:flex-end;gap:12px;min-height:76px;margin-top:14px;padding:18px 18px 16px;border-top:0!important;background:transparent}.xrmpe-trader2 .t2-footer-group,.xrmpe-trader2 .t2-footer-spacer{display:none!important}.xrmpe-trader2 .t2-exit{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:112px;height:34px;padding:0 16px;border:1px solid rgba(255,255,255,.18);border-radius:3px;background:rgba(255,255,255,.035);color:#d7d9d4;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;cursor:pointer;transition:color .18s,border-color .18s,background .18s,box-shadow .18s}.xrmpe-trader2 .t2-exit:hover{border-color:rgba(203,57,50,.85);background:rgba(120,24,22,.20);color:#fff;animation:hcmStashExitPulse 1.15s ease-in-out infinite;box-shadow:0 0 12px rgba(191,54,48,.18)}
      .xrmpe-trader2 .t2-tooltip{position:absolute;z-index:1000010;width:366px;max-width:calc(100% - 16px);max-height:calc(100% - 16px);overflow:auto;padding:14px 16px;border:1px solid rgba(142,151,148,.42);border-radius:5px;background:linear-gradient(155deg,rgba(15,20,21,.985),rgba(8,12,13,.99));box-shadow:0 12px 34px rgba(0,0,0,.62);color:#d8d3c7;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s,visibility .12s}
      .xrmpe-trader2 .t2-tooltip.is-visible{opacity:1;visibility:visible}
      .xrmpe-trader2 .t2-tooltip-hero{display:flex;justify-content:center;align-items:center;min-height:94px;padding:2px 0 8px}\n      .xrmpe-trader2 .t2-tooltip-head{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.13)}
      .xrmpe-trader2 .t2-tooltip-image{display:block;width:auto;height:auto;max-width:100%;max-height:112px;object-fit:contain;align-self:center;filter:drop-shadow(0 3px 6px #000)}
      .xrmpe-trader2 .t2-tooltip-name{font-size:14px;font-weight:750;color:#eee3cf}
      .xrmpe-trader2 .t2-tooltip-type{margin-top:5px;color:#b9c0be;font-size:10px;font-weight:700;letter-spacing:.10em;text-transform:uppercase}
      .xrmpe-trader2 .t2-tooltip-description{padding:9px 0;color:#b9b6ac;font-size:11px;line-height:1.45}
      .xrmpe-trader2 .t2-tooltip-meta{padding-top:7px;color:#d7c8ad;font-size:10px;border-top:1px solid rgba(255,255,255,.08)}
      .xrmpe-trader2 .t2-tooltip-section{padding-top:8px}
      .xrmpe-trader2 .t2-tooltip-label{margin-bottom:4px;color:#c2c2a9;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
      .xrmpe-trader2 .t2-tooltip-values{color:#d0ccc1;font-size:10px;line-height:1.45}
      .xrmpe-trader2 .t2-tooltip-title-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
      .xrmpe-trader2 .t2-tooltip-price{flex:0 0 auto;color:#e5d5b8;font-size:13px;font-weight:750;white-space:nowrap}
      .xrmpe-trader2 .t2-tooltip-description{padding:10px 0;color:#c0c5c2;font-size:12px;line-height:1.5}
      .xrmpe-trader2 .t2-tooltip-section{padding:10px 0;border-top:1px solid rgba(255,255,255,.12)}
      .xrmpe-trader2 .t2-tooltip-label{margin-bottom:7px;color:#b9c2c0;font-size:10px;font-weight:750;text-transform:uppercase;letter-spacing:.12em}
      .xrmpe-trader2 .t2-tooltip-module{display:flex;align-items:center;gap:10px;min-height:42px;margin-top:6px;padding:6px 9px;border:1px solid rgba(160,133,98,.24);border-radius:5px;background:rgba(105,83,59,.13);color:#d8d5cc;font-size:11px}
      .xrmpe-trader2 .t2-tooltip-module img{width:28px;height:28px;object-fit:contain}
      .xrmpe-trader2 .t2-tooltip-module{min-height:48px;margin-top:7px;padding:7px 11px;border-color:rgba(190,166,126,.30);border-radius:4px;background:linear-gradient(110deg,rgba(95,83,65,.20),rgba(31,36,35,.62));box-shadow:inset 0 1px rgba(255,255,255,.035)}
      .xrmpe-trader2 .t2-tooltip-module img{width:34px;height:34px;flex:0 0 34px;padding:3px;border:1px solid rgba(255,255,255,.08);border-radius:3px;background:rgba(0,0,0,.24);filter:drop-shadow(0 2px 3px #000)}
      .xrmpe-trader2 .t2-tooltip-module span{font-size:12px;line-height:1.35;color:#e0ddd4}
      .xrmpe-trader2 .t2-tooltip-ammo-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
      .xrmpe-trader2 .t2-tooltip-ammo{display:flex;align-items:center;gap:8px;min-width:0;min-height:46px;padding:6px 8px;border:1px solid rgba(125,143,135,.28);border-radius:4px;background:linear-gradient(120deg,rgba(48,62,56,.34),rgba(20,27,26,.72));color:#d8ded8;font-size:11px;line-height:1.3}
      .xrmpe-trader2 .t2-tooltip-ammo img{width:30px;height:30px;flex:0 0 30px;object-fit:contain;filter:drop-shadow(0 2px 3px #000)}
      .xrmpe-trader2 .t2-tooltip-ammo span{min-width:0}
      @media(max-width:420px){.xrmpe-trader2 .t2-tooltip-ammo-list{grid-template-columns:1fr}}

      .xrmpe-trader2 .t2-tooltip-bottom{display:flex;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.12);color:#c1c5c0;font-size:11px}

      
/* Dead NPC inventory: keep Exit close to the inventory instead of the viewport bottom. */
.xrmpe-trader2 .t2-shell:has(.t2-dead-inventory.is-visible){height:auto!important;min-height:0!important;grid-template-rows:auto auto!important;overflow:visible!important;align-content:start!important}
.xrmpe-trader2 .t2-shell:has(.t2-dead-inventory.is-visible) .t2-profile{height:auto!important;max-height:none!important;overflow:visible!important}
.xrmpe-trader2 .t2-shell:has(.t2-dead-inventory.is-visible) .t2-center{height:auto!important;min-height:0!important;overflow:visible!important}
.xrmpe-trader2 .t2-shell:has(.t2-dead-inventory.is-visible) .t2-dead-inventory.is-visible{display:block!important;flex:0 0 auto!important;max-height:none!important;overflow:visible!important}
.xrmpe-trader2 .t2-shell:has(.t2-dead-inventory.is-visible) .t2-footer{grid-row:auto!important;position:relative!important;min-height:48px!important;margin:8px 0 0!important;padding:8px 18px 12px!important;align-self:stretch!important}
@media(max-width:900px){.xrmpe-trader2 .t2-item-name{font-size:9px;left:5px;right:58px}.xrmpe-trader2 .t2-item-price{font-size:9px;right:4px}.xrmpe-trader2 .t2-shell{position:relative;grid-template-columns:minmax(220px,32%) minmax(0,68%)}.xrmpe-trader2 .t2-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.xrmpe-trader2 .t2-tab{font-size:9px;padding:5px 5px}}
      @media(max-width:640px){.xrmpe-trader2 .t2-shell{position:relative;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.xrmpe-trader2 .t2-profile{grid-column:1;grid-row:1;max-height:43vh;padding:10px 12px;border-right:0;border-bottom:1px solid rgba(255,255,255,.10)}.xrmpe-trader2 .t2-profile-head{flex-basis:130px;min-height:130px;max-height:130px}.xrmpe-trader2 .t2-portrait{width:160px!important;height:108px!important;min-width:160px!important;min-height:108px!important;max-width:160px!important;max-height:108px!important;flex:0 0 160px!important}.xrmpe-trader2 .t2-description{padding:8px 0;max-height:80px}.xrmpe-trader2 .t2-left-nav{grid-template-columns:repeat(2,minmax(0,1fr));padding:8px 0}.xrmpe-trader2 .t2-nav-button{min-height:36px;font-size:11px}.xrmpe-trader2 .t2-tabs{grid-template-columns:repeat(2,minmax(0,1fr));padding-top:8px}.xrmpe-trader2 .t2-tab{min-height:32px}.xrmpe-trader2 .t2-catalog{grid-column:1;grid-row:2}.xrmpe-trader2 .t2-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:110px}}
      `;
      (document.head||document.documentElement).appendChild(st);
    }
    if(!document.getElementById('xrmpe-pda-inventory-styles')){var pdaStyle=document.createElement('style');pdaStyle.id='xrmpe-pda-inventory-styles';pdaStyle.textContent='.xrmpe-winter-map-v2 .t2-dead-inventory{display:none!important;flex:1 1 auto;min-height:0;overflow:auto;padding:0 16px 16px;background:transparent}.xrmpe-winter-map-v2 .t2-dead-inventory.is-visible{display:block!important}.xrmpe-winter-map-v2 .t2-dead-inventory .t2-section-title--main{margin:0 2px 10px;padding-top:14px}.xrmpe-winter-map-v2 .t2-dead-inventory .t2-grid-wrap{display:block;overflow:visible;padding:0 2px 12px}.xrmpe-winter-map-v2 .t2-dead-inventory .t2-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:repeat(3,110px)!important;grid-auto-rows:110px}.xrmpe-winter-map-v2 .t2-dead-inventory .t2-item{cursor:default}.xrmpe-winter-map-v2 .t2-dead-inventory .t2-item:hover{transform:none}.xrmpe-winter-map-v2 .t2-dead-inventory .t2-empty{grid-column:1/-1;padding:30px 10px;text-align:center;color:#918d80;font-size:12px}@media(max-width:640px){.xrmpe-winter-map-v2 .t2-dead-inventory .t2-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:repeat(3,92px)!important;grid-auto-rows:92px}}';(document.head||document.documentElement).appendChild(pdaStyle);}
    popupContent.innerHTML='';
    var shell=el('div','t2-shell');shell.setAttribute('aria-label','Инвентарь торговца');
    var left=el('aside','t2-profile');
    var profileHead=el('div','t2-profile-head');
    var portrait=el('img','t2-portrait');portrait.alt='';if(p.image)setFile(portrait,p.image);else portrait.hidden=true;profileHead.appendChild(portrait);
    var identity=el('div','');
    var callsign=String(p.callsign||n.callsign||title(m)).trim();identity.appendChild(el('div','t2-name',callsign));if(status==='dead'){var deadBadge=el('div','t2-status-dead');deadBadge.appendChild(el('span','t2-status-dead-icon','✕'));deadBadge.appendChild(el('span','','ПОГИБШИЙ'));identity.appendChild(deadBadge);}
    var roleNames={trader:'Торговец',medic:'Медик',mechanic:'Техник',technician:'Техник',quest_giver:'Квестодатель',guide:'Проводник',scientist:'Учёный'};
    var roleText=roles.map(function(r){return roleNames[r]||r;}).filter(Boolean).join(' · ')||String(p.role||n.role||c.name||'Персонаж');identity.appendChild(el('div','t2-role',roleText));
    var factionNames={'dolg':'Долг','freedom':'Свобода','loner':'Вольные сталкеры','stalker':'Вольные сталкеры','free_stalkers':'Вольные сталкеры','вольные сталкеры':'Вольные сталкеры','bandit':'Бандиты','mercenary':'Наёмники','military':'Военные','ecologist':'Учёные','clear_sky':'Чистое небо','monolith':'Монолит'};
    var affiliationRaw=String(n.affiliation||n.faction||p.affiliation||p.faction||'').trim();
    var affiliation=factionNames[affiliationRaw.toLowerCase()]||affiliationRaw;
    if(affiliation){var faction=el('div','t2-faction');var factionIcon=p.affiliationIcon||n.affiliationIcon||'';if(factionIcon){var fi=el('img','');if(/^data:image\//i.test(String(factionIcon))||/^https?:\/\//i.test(String(factionIcon)))fi.src=factionIcon;else setFile(fi,factionIcon);faction.appendChild(fi);}faction.appendChild(el('span','',affiliation));identity.appendChild(faction);}
    profileHead.appendChild(identity);
    function traderPlainText(value){return String(value||'').replace(/\{\{[\s\S]*?\}\}/g,' ').replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/?(?:div|p|span|small|b|strong|i|em)[^>]*>/gi,' ').replace(/&nbsp;/gi,' ').replace(/&quot;/gi,'"').replace(/&#39;/g,"'").replace(/&amp;/gi,'&').replace(/={2,}[^\n]*={2,}/g,' ').replace(/\s{2,}/g,' ').trim();}
    var npcDescription=traderPlainText(p.description||n.description||m.description||p.text||'');if(npcDescription)left.appendChild(el('div','t2-description',npcDescription));
    var leftNav=el('nav','t2-left-nav');
    var navButtons=[];
    var serviceEntries=p.services||n.services||p.serviceList||n.serviceList||[];
    var dialogEntries=p.dialogue||p.dialog||n.dialogue||n.dialog||[];
    var serviceCount=Array.isArray(serviceEntries)?serviceEntries.length:(serviceEntries&&typeof serviceEntries==='object'?Object.keys(serviceEntries).length:0);
    var dialogCount=Array.isArray(dialogEntries)?dialogEntries.length:(dialogEntries&&typeof dialogEntries==='object'?Object.keys(dialogEntries).length:0);
    // A quest giver is the same character type as a quest NPC (category quest_nps).
    // Quest NPCs may also trade, but their primary workspace must always be Quests.
    var roleKeys=roles.map(function(r){return String(r).toLowerCase();});
    var isQuestGiverCategory=String(m&&m.categoryId||'').toLowerCase()==='quest_nps';
    var isQuestGiver=isQuestGiverCategory||roleKeys.indexOf('quest_giver')!==-1;
    var hasTradeRole=isQuestGiver||roleKeys.some(function(r){return ['trader','medic','mechanic','technician'].indexOf(r)!==-1;});
    var hasPersonalInventory=status==='dead'||!hasTradeRole;
    var navEntries;
    if(hasPersonalInventory){
      navEntries=[{key:'inventory',icon:'▣',label:'Инвентарь',count:inventoryItems.length},{key:'quests',icon:'ⓘ',label:'Задания',count:quests.length},{key:'services',icon:'⚒',label:'Услуги',count:serviceCount},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }else if(isQuestGiver){
      navEntries=[{key:'quests',icon:'ⓘ',label:'Задания',count:quests.length},{key:'trade',icon:'▱',label:'Торговля',count:0},{key:'services',icon:'⚒',label:'Услуги',count:serviceCount},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }else{
      navEntries=[{key:'trade',icon:'▱',label:'Торговля',count:0},{key:'quests',icon:'ⓘ',label:'Задания',count:quests.length},{key:'services',icon:'⚒',label:'Услуги',count:serviceCount},{key:'dialog',icon:'▤',label:'Диалог',count:dialogCount}];
    }
    navEntries.forEach(function(entry,index){var b=el('button','t2-nav-button'+(index===0?' is-active':''));b.type='button';b.setAttribute('data-section',entry.key);b.appendChild(el('span','t2-nav-icon',entry.icon));b.appendChild(el('span','',entry.label));b.appendChild(el('span','t2-nav-count',String(entry.count)));navButtons.push(b);leftNav.appendChild(b);});
    left.appendChild(leftNav);

    var center=el('section','t2-catalog');center.appendChild(profileHead);
    var categoryDefs=[
      {key:'all',label:'Все товары',icon:'▦'},
      {key:'weapons',label:'Оружие',icon:'⌁'},
      {key:'ammunition',label:'Боеприпасы',icon:'▤'},
      {key:'outfits',label:'Броня',icon:'▣'},
      {key:'helmets',label:'Шлемы',icon:'◉'},
      {key:'detectors',label:'Детекторы',icon:'⌖'},
      {key:'artifacts',label:'Артефакты',icon:'✧'},
      {key:'medical',label:'Медикаменты',icon:'✚'},
      {key:'supplies',label:'Провизия',icon:'▧'},
      {key:'equipment',label:'Снаряжение',icon:'▣'},
      {key:'tools',label:'Инструменты',icon:'⚒'},
      {key:'modules',label:'Модули',icon:'⌑'},
      {key:'consumables',label:'Расходники',icon:'◈'},
      {key:'questitems',label:'Квестовые',icon:'◇'},
      {key:'other',label:'Разное',icon:'◌'}
    ];
    var allTradeItems=[];
    Object.keys(inv).forEach(function(invKey){if(!Array.isArray(inv[invKey]))return;inv[invKey].forEach(function(entry){
      var master=itemCatalog[String(entry.itemId||'')]||{},copy=Object.assign({},master,entry);copy.image=copy.image||copy.icon_file||copy.iconFile||copy.icon||'';copy.name=copy.name||copy.title||copy.displayName||entry.itemId||'Предмет';copy.description=copy.description||copy.desc||copy.description_ru||copy.descriptionRu||'';
      var rawCategory=String(master.category||master.itemCategory||'').toUpperCase(),rawType=String(master.type||master.itemType||'').toUpperCase();
      var base=Number(master.basePrice!==undefined?master.basePrice:(master.base_price!==undefined?master.base_price:master.price));
      var min=Number(entry.markupMin!==undefined?entry.markupMin:1),max=Number(entry.markupMax!==undefined?entry.markupMax:min);
      if(!isFinite(min)||min<0)min=1;if(!isFinite(max)||max<0)max=min;
      if(isFinite(base)&&base>0)copy._tradePrice=Math.round(base*((Math.min(min,max)+Math.max(min,max))/2));
      else if(copy.price!==undefined)copy._tradePrice=Number(copy.price);
      copy._tradeCategory=rawCategory;copy._tradeType=rawType;copy._inventoryGroup=invKey;
      allTradeItems.push(copy);
    });});
    var tradeNavButton=leftNav.querySelector('.t2-nav-button[data-section="trade"]');if(tradeNavButton){var tradeCount=tradeNavButton.querySelector('.t2-nav-count');if(tradeCount)tradeCount.textContent=String(allTradeItems.length);}
    var navCountValues={trade:allTradeItems.length,quests:quests.length,services:serviceCount,dialog:dialogCount,inventory:inventoryItems.length};navButtons.forEach(function(button){var key=button.getAttribute('data-section'),countNode=button.querySelector('.t2-nav-count');if(countNode&&Object.prototype.hasOwnProperty.call(navCountValues,key))countNode.textContent=String(navCountValues[key]);});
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
    function showItemTooltip(item,cell){
      hoverTip.innerHTML='';
      var imageWrap=el('div','t2-tooltip-hero');
      if(item.image){var im=el('img','t2-tooltip-image');im.alt='';setFile(im,item.image);imageWrap.appendChild(im);}
      hoverTip.appendChild(imageWrap);
      var titleRow=el('div','t2-tooltip-title-row');
      titleRow.appendChild(el('div','t2-tooltip-name',item.name||item.title||'Предмет'));
      var price=item._tradePrice!==undefined?item._tradePrice:item.price;
      if(price!==undefined&&price!==null)titleRow.appendChild(el('div','t2-tooltip-price',Number(price).toLocaleString('ru-RU')+' RU'));
      hoverTip.appendChild(titleRow);
      var typeName=(categories.find(function(c){return c.key===categoryForItem(item);})||{}).label||'Предмет';
      hoverTip.appendChild(el('div','t2-tooltip-type',typeName));
      var desc=traderPlainText(item.description||item.desc||item.text||'');
      if(desc)hoverTip.appendChild(el('div','t2-tooltip-description',desc));
      var addons=item.compatible_attachments||item.compatibleAttachments||item.compatible_addons||item.compatibleAddons||[];
      if(typeof addons==='string')addons=[addons];
      if(Array.isArray(addons)&&addons.length){
        var sec=el('div','t2-tooltip-section');
        sec.appendChild(el('div','t2-tooltip-label','Совместимые модули'));
        addons.forEach(function(v){
          var ref=typeof v==='string'?v:(v.id||v.item_id||v.name||v.title||'');
          var data=(typeof v==='object'&&v)?v:(itemCatalog[ref]||itemCatalog[String(ref).toLowerCase()]||{});
          var row=el('div','t2-tooltip-module');
          var icon=data.image||data.icon_file||data.iconFile||data.icon||data.img||'';
          if(icon){var mi=el('img','');mi.alt='';setFile(mi,icon);row.appendChild(mi);}
          row.appendChild(el('span','',data.name||data.title||(typeof v==='string'?v:'')));
          sec.appendChild(row);
        });
        hoverTip.appendChild(sec);
      }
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
    quests.forEach(function(q){var card=el('article','t2-quest');if(q.image||q.icon){var qi=el('img','');qi.alt='';setFile(qi,q.image||q.icon);card.appendChild(qi);}else card.appendChild(el('div','t2-quest-icon','◇'));var qc=el('div','');qc.appendChild(el('div','t2-quest-name',q.title||'Задание'));var qdesc=q.description||q.condition||'';if(qdesc)qc.appendChild(el('div','t2-quest-desc',qdesc));card.appendChild(qc);questPanel.appendChild(card);});
    if(!quests.length)questPanel.appendChild(el('div','t2-main-message','Активных заданий нет.'));
    var infoPanel=el('div','t2-main-message');infoPanel.style.display='none';center.appendChild(questPanel);center.appendChild(infoPanel);
    var deadInventoryPanel=el('section','t2-dead-inventory');
    if(hasPersonalInventory){
      deadInventoryPanel.appendChild(el('div','t2-section-title t2-section-title--main','ЛИЧНЫЕ ВЕЩИ'));
      var inventoryGridWrap=el('div','t2-grid-wrap'),inventoryGrid=el('div','t2-grid');inventoryGridWrap.appendChild(inventoryGrid);deadInventoryPanel.appendChild(inventoryGridWrap);
      var validInventoryItems=[];
      inventoryItems.forEach(function(entry){var itemId=String(entry&& (entry.itemId||entry.id)||'').trim();if(!itemId)return;var master=itemCatalog[itemId]||itemCatalog[itemId.toLowerCase()]||{};var item=Object.assign({},master,entry);item.id=item.id||item.itemId||itemId;item.name=item.name||item.title||itemId;item.image=item.icon_file||item.iconFile||item.icon||item.image||'';item._tradeCategory=String(master.category||item.category||'').toUpperCase();if(item._tradePrice===undefined&&item.base_price!==undefined)item._tradePrice=Number(item.base_price);validInventoryItems.push(item);});
      validInventoryItems.forEach(function(item){var cell=el('div','t2-item');cell.tabIndex=0;cell.setAttribute('role','group');cell.setAttribute('aria-label',String(item.name));if(item.image){var im=el('img','');im.alt=String(item.name);setFile(im,item.image);cell.appendChild(im);}else cell.appendChild(el('span','','◇'));var qty=item.quantity!==undefined?item.quantity:(item.count!==undefined?item.count:null);if(qty!==null&&Number(qty)>1)cell.appendChild(el('span','t2-item-qty','×'+qty));cell.appendChild(el('span','t2-item-name',item.name));var price=item.base_price!==undefined?item.base_price:(item.basePrice!==undefined?item.basePrice:(item.price!==undefined?item.price:null));if(price!==null&&price!==''&&isFinite(Number(price)))cell.appendChild(el('span','t2-item-price',Number(price).toLocaleString('ru-RU')+' ₽'));cell.addEventListener('mouseenter',function(){showItemTooltip(item,cell);});cell.addEventListener('mouseleave',hideItemTooltip);cell.addEventListener('focus',function(){showItemTooltip(item,cell);});cell.addEventListener('blur',hideItemTooltip);inventoryGrid.appendChild(cell);});
      for(var slotIndex=validInventoryItems.length;slotIndex<9;slotIndex++){var emptySlot=el('div','t2-item t2-item--empty');emptySlot.setAttribute('aria-hidden','true');inventoryGrid.appendChild(emptySlot);}
    }
    center.appendChild(deadInventoryPanel);
    function showNavSection(sectionKey){
      navButtons.forEach(function(button){button.classList.toggle('is-active',button.getAttribute('data-section')===sectionKey);});
      var trading=sectionKey==='trade',deadInventory=sectionKey==='inventory',tasking=sectionKey==='quests';
      tabs.style.display=trading?'grid':'none';stockHead.style.display=trading?'flex':'none';gridWrap.style.display=trading?'block':'none';
      deadInventoryPanel.classList.toggle('is-visible',deadInventory);
      questPanel.classList.toggle('is-visible',tasking);infoPanel.style.display=(!trading&&!deadInventory&&!tasking)?'grid':'none';
      if(!trading&&!deadInventory&&!tasking)infoPanel.textContent=sectionKey==='services'?'Услуги пока не настроены.':'Диалог пока не настроен.';
    }
    navButtons.forEach(function(button){button.addEventListener('click',function(){showNavSection(button.getAttribute('data-section'));});});
    function renderCategory(category){
      hideItemTooltip();gridWrap.scrollTop=0;stockLabel.textContent=category.label;stockCount.textContent=category.items.length+' предметов';grid.innerHTML='';
      category.items.forEach(function(item,index){var cell=el('button','t2-item');cell.type='button';cell.setAttribute('aria-pressed','false');var itemName=String(item.name||item.title||'Предмет');cell.setAttribute('aria-label',itemName+' — '+String(item._tradePrice!==undefined?item._tradePrice:item.price||'')+' рублей');if(item.image){var im=el('img','');im.alt=itemName;setFile(im,item.image);cell.appendChild(im);}else cell.appendChild(el('span','','◇'));if(item.quantity!==undefined)cell.appendChild(el('span','t2-item-qty','×'+item.quantity));cell.appendChild(el('span','t2-item-name',itemName));var price=item._tradePrice!==undefined?item._tradePrice:item.price;if(price!==undefined&&price!==null)cell.appendChild(el('span','t2-item-price',Number(price).toLocaleString('ru-RU')+' ₽'));
        cell.addEventListener('mouseenter',function(){showItemTooltip(item,cell);});cell.addEventListener('mouseleave',hideItemTooltip);cell.addEventListener('focus',function(){showItemTooltip(item,cell);});cell.addEventListener('blur',hideItemTooltip);
        cell.addEventListener('click',function(e){e.preventDefault();Array.prototype.forEach.call(grid.children,function(other){other.classList.remove('is-selected');other.setAttribute('aria-pressed','false');});cell.classList.add('is-selected');cell.setAttribute('aria-pressed','true');});grid.appendChild(cell);});
      if(!category.items.length)grid.appendChild(el('div','t2-empty','В этой категории пока нет предметов.'));Array.prototype.forEach.call(tabs.children,function(tab){tab.classList.toggle('is-active',tab.getAttribute('data-category')===category.key);});
    }
    categories.forEach(function(category){var tab=el('button','t2-tab'+(!category.items.length?' is-empty':''));tab.type='button';tab.setAttribute('data-category',category.key);tab.appendChild(el('span','t2-tab-icon',category.icon));tab.appendChild(el('span','',category.label));tab.appendChild(el('span','t2-tab-count',String(category.items.length)));tab.addEventListener('click',function(){renderCategory(category);});tabs.appendChild(tab);});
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
    popupContent.appendChild(shell);renderCategory(categories[0]);showNavSection(navEntries[0].key);return true;
  }

  function openMarker(m){
    popupClose.style.removeProperty('display');
    selected=m;updateCampAreaSelection(m);renderPins();popup.classList.remove('hcm-popup--stash-inventory');popupContent.classList.remove('hcm-popup-content--stash-inventory');popupContent.innerHTML='';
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
    if(npcProfileError&&window.console&&console.warn)console.warn('[XRMPE] NPC profile failed; regular marker card fallback used',npcProfileError);
    popupContent.classList.toggle('hcm-popup-content--quest',isQuestTooltip(m));
    popupContent.classList.toggle('hcm-popup-content--note',isNote(m));
    popupContent.classList.toggle('hcm-popup-content--signal',isSignal(m));
    var c=category(m),hero=el('div','hcm-popup-hero');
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
    if(isStash(m)){
      stashTitleRow=el('div','hcm-stash-title-row');
      stashTitleRow.appendChild(markerTitle);
    }else markerTitles.appendChild(markerTitle);
    if(isQuestTooltip(m)){var popupTaskMeta=String((m.popup&&m.popup.taskMeta)||'').trim();if(popupTaskMeta)markerTitles.appendChild(el('div','hcm-marker-header-task-meta',popupTaskMeta));}
    markerHeader.appendChild(markerTitles);
    enablePanelDrag(markerHeader,popup,'marker-description');
    if(m.popup&&m.popup.image){var im=el('img','hcm-popup-image');im.alt='';setFile(im,m.popup.image);im.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openImageLightbox(im.currentSrc||im.src);});hero.appendChild(im);}
    else hero.classList.add('hcm-popup-hero--empty');
    var toolbar=el('div','hcm-popup-toolbar');
    var copy=el('button','hcm-copy-icon hcm-popup-icon-action');copy.type='button';copy.title='Копировать ссылку на метку';copy.setAttribute('aria-label','Копировать ссылку на метку');copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg>';
    copy.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var u=new URL(window.location.href);u.searchParams.set('marker',m.id);var value=u.toString();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(value).then(function(){copy.classList.add('is-copied');copy.title='Ссылка скопирована';}).catch(function(){window.prompt('Скопируйте ссылку на метку:',value);});}else{window.prompt('Скопируйте ссылку на метку:',value);}});
    toolbar.appendChild(copy);
    function makeIconButton(kind,label,active){
      var b=el('button','hcm-popup-icon-action'+(active?' is-active':''));
      b.type='button';b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',active?'true':'false');
      var paths={found:'<path d="M5 12.5l4.2 4.2L19 7"></path>',favorite:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"></path>'};
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[kind]+'</svg>';return b;
    }
    var done=makeIconButton('found',found[m.id]?'Снять отметку «Найдено»':'Объект найден',!!found[m.id]);
    done.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();found[m.id]=!found[m.id];try{localStorage.setItem(storeKey,JSON.stringify(found));}catch(err){}done.classList.toggle('is-active',!!found[m.id]);done.setAttribute('aria-pressed',found[m.id]?'true':'false');done.title=found[m.id]?'Снять отметку «Найдено»':'Объект найден';renderPins();updateProgress();});
    toolbar.appendChild(done);
    var fav=makeIconButton('favorite',favorites[m.id]?'Убрать из избранного':'Добавить в избранное',!!favorites[m.id]);
    fav.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();favorites[m.id]=!favorites[m.id];try{localStorage.setItem(favKey,JSON.stringify(favorites));}catch(err){}fav.classList.toggle('is-active',!!favorites[m.id]);fav.setAttribute('aria-pressed',favorites[m.id]?'true':'false');fav.title=favorites[m.id]?'Убрать из избранного':'Добавить в избранное';renderFavorites();});
    toolbar.appendChild(fav);
    if(m.popup&&m.popup.link&&m.popup.link.url){
      var objectUrl=/^https?:/i.test(m.popup.link.url)?m.popup.link.url:(window.mw&&mw.util?mw.util.getUrl(m.popup.link.url):'/ru/wiki/'+encodeURIComponent(m.popup.link.url.replace(/ /g,'_')));
      var openLink=el('a','hcm-popup-icon-action');openLink.href=objectUrl;openLink.target='_blank';openLink.rel='noopener';openLink.title=m.popup.link.label||'Открыть страницу объекта';openLink.setAttribute('aria-label',openLink.title);
      openLink.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7"></path><path d="M10 14L21 3"></path><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"></path></svg>';
      toolbar.appendChild(openLink);
    }
    if(stashTitleRow){
      stashTitleRow.appendChild(toolbar);
      markerTitles.appendChild(stashTitleRow);
    }
    if(isStash(m)){
      popupClose.style.setProperty('display','none','important');
      ensureStashInventoryStyles();
      popup.classList.add('hcm-popup--stash-inventory');
      popupContent.classList.add('hcm-popup-content--stash-inventory');
      popup.querySelectorAll('.hcm-popup-hero,.hcm-popup-image,.hcm-stash-photo,.hcm-stash-photo-frame,.hcm-popup-image-wrap,.hcm-marker-photo').forEach(function(node){if(!node.closest('.hcm-stash-inventory'))node.remove();});
      popupContent.querySelectorAll('.hcm-popup-hero,.hcm-popup-image,.hcm-stash-photo,.hcm-stash-photo-frame,.hcm-popup-image-wrap,.hcm-marker-photo').forEach(function(node){node.remove();});
      var stashShell=el('section','hcm-stash-inventory');
      var photoColumn=el('div','hcm-stash-photo-column');
      var stashCode=codeLockValue(m);
      if(stashCode){var codeLine=el('div','hcm-stash-code');codeLine.appendChild(el('span','','КОД ДОСТУПА'));codeLine.appendChild(el('strong','',stashCode));photoColumn.appendChild(codeLine);}
      var photoFrame=el('div','hcm-stash-photo-frame');
      photoFrame.innerHTML='';
      if(m.popup&&m.popup.image){var stashPhoto=el('img','hcm-stash-photo');stashPhoto.alt='Место расположения тайника';setFile(stashPhoto,m.popup.image);stashPhoto.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openImageLightbox(stashPhoto.currentSrc||stashPhoto.src);});photoFrame.appendChild(stashPhoto);}
      else photoFrame.appendChild(el('span','hcm-stash-photo-empty','ИЗОБРАЖЕНИЕ НЕ ДОСТУПНО'));
      photoColumn.appendChild(photoFrame);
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
      stashContentsLabel.appendChild(el('span','','СОДЕРЖИМОЕ'));
      var stashItemsCount=el('span','hcm-stash-items-count','0 ПРЕДМЕТОВ');stashContentsLabel.appendChild(stashItemsCount);
      inventoryColumn.appendChild(stashContentsLabel);
      var itemsViewport=el('div','hcm-stash-items-viewport');
      var markerInventory=m.popup&&Array.isArray(m.popup.inventory)?m.popup.inventory:null;
      var stashDescription;
      if(markerInventory&&markerInventory.length){
        stashDescription=el('div','hcm-description hcm-description--stash');
        var inventorySource=el('div','mw-parser-output');
        markerInventory.forEach(function(entry){if(!entry||typeof entry!=='object')return;var ref=String(entry.itemId||entry.id||entry.name||'').trim();if(!ref)return;var node=el('div','item');node.setAttribute('data-item-id',ref);node.setAttribute('data-id',ref);node.setAttribute('data-name',String(entry.name||ref));var master=itemCatalog[ref]||itemCatalog[ref.toLowerCase()]||{};if(!Object.keys(master).length){var needle=String(entry.name||ref).toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim();Object.keys(itemCatalog).some(function(key){var rec=itemCatalog[key]||{},names=[key,rec.id,rec.name,rec.title,rec.link].concat(Array.isArray(rec.aliases)?rec.aliases:[]);if(names.some(function(v){return String(v||'').toLowerCase().replace(/[ё]/g,'е').replace(/[«»„“”\"']/g,'').replace(/[\s\u00a0]+/g,' ').trim()===needle;})){master=rec;return true;}return false;});}var image=entry.image||entry.icon||master.icon_file||master.iconFile||master.image||master.icon||master.img||'';if(image){var img=el('img','');img.alt=String(entry.name||master.name||ref);setFile(img,image);node.appendChild(img);}var qty=Number(entry.quantity!==undefined?entry.quantity:(entry.count!==undefined?entry.count:1));if(qty>1)node.appendChild(el('span','item__label','×'+qty));inventorySource.appendChild(node);});
        stashDescription.appendChild(inventorySource);arrangeStashItems(stashDescription,itemCatalog);
      }else{stashDescription=parseDescription(m.popup&&m.popup.description,true,itemCatalog);}
      itemsViewport.appendChild(stashDescription);
      function updateStashCount(){var grid=stashDescription.querySelector('.hcm-stash-grid');if(grid){var count=grid.querySelectorAll('.hcm-stash-grid-item:not(.hcm-stash-grid-item--empty)').length;stashItemsCount.textContent=count+' ПРЕДМЕТОВ';return true;}return false;}
      if(!updateStashCount()&&window.MutationObserver){var stashCountObserver=new MutationObserver(function(){if(updateStashCount())stashCountObserver.disconnect();});stashCountObserver.observe(stashDescription,{childList:true,subtree:true});}
      inventoryColumn.appendChild(itemsViewport);
      stashShell.appendChild(photoColumn);stashShell.appendChild(inventoryColumn);
      var stashFooter=el('div','hcm-stash-footer');
      var stashExit=el('button','hcm-stash-exit','ВЫХОД');stashExit.type='button';stashExit.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closePopup();});stashFooter.appendChild(stashExit);stashShell.appendChild(stashFooter);
      popupContent.appendChild(stashShell);
      popup.hidden=false;popup.classList.remove('hcm-popup--below');window.requestAnimationFrame(function(){positionMarkerPopup(m);});return;
    }
    popupContent.appendChild(markerHeader);
    var stashBody=el('div','hcm-stash-body');
    if(!stashTitleRow){var markerActions=el('div','hcm-marker-actions');markerActions.appendChild(toolbar);hero.appendChild(markerActions);}
    popupContent.appendChild(hero);
    var lockCode=codeLockValue(m);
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
    }else if(isNote(m)){
      var notePanel=el('article','hcm-note-popup');
      var noteArchive=el('aside','hcm-note-archive-rail');
      noteArchive.appendChild(el('div','hcm-note-archive-label','АРХИВ КПК'));
      var noteArchiveGlyph=el('div','hcm-note-archive-glyph');
      noteArchiveGlyph.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="4" width="28" height="40" rx="4"></rect><path d="M16 13h16M16 19h16M16 25h11M19 36h10"></path></svg>';
      noteArchive.appendChild(noteArchiveGlyph);
      noteArchive.appendChild(el('div','hcm-note-archive-meta-label','ID ЗАПИСИ'));
      noteArchive.appendChild(el('div','hcm-note-archive-meta-value','№ '+String(m.id||'—')));
      noteArchive.appendChild(el('div','hcm-note-archive-divider'));
      noteArchive.appendChild(el('div','hcm-note-archive-meta-label','ИСТОЧНИК'));
      noteArchive.appendChild(el('div','hcm-note-archive-meta-value','Запись сталкера'));
      noteArchive.appendChild(el('div','hcm-note-archive-barcode'));
      notePanel.appendChild(noteArchive);
      var noteDocument=el('section','hcm-note-document');
      var noteDocumentTop=el('div','hcm-note-document-top');
      noteDocumentTop.appendChild(el('span','hcm-note-document-type','ЛИЧНАЯ ЗАПИСЬ'));
      noteDocumentTop.appendChild(el('span','hcm-note-document-mark','RECOVERED DATA'));
      noteDocument.appendChild(noteDocumentTop);
      var notePaper=el('div','hcm-note-paper');
      notePaper.appendChild(el('div','hcm-note-paper-title',title(m)));
      var noteText=el('div','hcm-note-popup-text');
      noteText.appendChild(parseDescription(m.popup&&m.popup.description));
      notePaper.appendChild(noteText);
      notePaper.appendChild(el('div','hcm-note-paper-signature','XRMPE // DEAD DROP ARCHIVE'));
      noteDocument.appendChild(notePaper);
      notePanel.appendChild(noteDocument);
      popupContent.appendChild(notePanel);
    }else if(isQuestTooltip(m)){
      var questBody=el('div','hcm-quest-popup-body');
      questBody.appendChild(el('div','hcm-quest-popup-section-label','ОПИСАНИЕ ЗАДАНИЯ'));
      questBody.appendChild(parseDescription(m.popup&&m.popup.description));
      popupContent.appendChild(questBody);
    }else if(isStash(m)){
      stashBody.appendChild(el('div','hcm-stash-heading','Содержимое тайника:'));
      stashBody.appendChild(parseDescription(m.popup&&m.popup.description,true));
      popupContent.appendChild(stashBody);
    }else if(!isQuestTooltip(m)&&!isSignal(m))popupContent.appendChild(parseDescription(m.popup&&m.popup.description));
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
  function classifyCategory(c){
    var id=String(c.id||''), n=String(c.name||'').toLowerCase();
    if(id==='quest'||id==='signal'||/задан|квест|сигнал|событи/.test(n))return {group:'ЗАДАНИЯ И СОБЫТИЯ'};
    if(['camp_1','camp_2'].indexOf(id)>=0||/лагер/.test(n))return {group:'ЛАГЕРЯ'};
    if(['trader','mechanic','medic','guide','quest_nps','quest_nps2'].indexOf(id)>=0||/торгов|техник|медик|проводник|нпс|персонаж/.test(n))return {group:'ПЕРСОНАЖИ'};
    if(['loot_drop','safes','gun','gun_unique','weapon_attachments','armour','night_vision'].indexOf(id)>=0||/тайник|сейф|оруж|брон|снаряж|модул|ночн.*виден/.test(n))return {group:'ТАЙНИКИ И СНАРЯЖЕНИЕ'};
    if(['arch_anomalies','anomaly','mutants','danger','toxis'].indexOf(id)>=0||/аномал|мутант|опасност|токсич/.test(n))return {group:'АНОМАЛИИ И ОПАСНОСТИ'};
    if(['artifact','key','blueprints','pda','notes'].indexOf(id)>=0||/артефакт|ключ|чертеж|схем|флеш|кпк|записк/.test(n))return {group:'ПРЕДМЕТЫ И ИНФОРМАЦИЯ'};
    return {group:'ОРИЕНТИРЫ И ОБЪЕКТЫ'};
  }
  function renderCategories(){
    categories.innerHTML='';
    var groups={}, order=['ЗАДАНИЯ И СОБЫТИЯ','ЛАГЕРЯ','ПЕРСОНАЖИ','ТАЙНИКИ И СНАРЯЖЕНИЕ','АНОМАЛИИ И ОПАСНОСТИ','ПРЕДМЕТЫ И ИНФОРМАЦИЯ','ОРИЕНТИРЫ И ОБЪЕКТЫ'];
    var groupDescriptions={'ЗАДАНИЯ И СОБЫТИЯ':'Задания, сигналы и события локации','ЛАГЕРЯ':'Ключевые и второстепенные лагеря','ПЕРСОНАЖИ':'Торговцы, специалисты и другие НПС','ТАЙНИКИ И СНАРЯЖЕНИЕ':'Тайники, контейнеры и экипировка','АНОМАЛИИ И ОПАСНОСТИ':'Аномальные зоны и угрозы Зоны','ПРЕДМЕТЫ И ИНФОРМАЦИЯ':'Предметы, документы и сведения','ОРИЕНТИРЫ И ОБЪЕКТЫ':'Географические и интерактивные объекты'};
    cats.forEach(function(c){var meta=classifyCategory(c);var hasMatches=markers.some(function(m){return m.categoryId===c.id&&(!query||((title(m)+' '+((m.popup&&m.popup.description)||'')).toLowerCase().indexOf(query)>=0));});if(!query||hasMatches||String(c.name||'').toLowerCase().indexOf(query)>=0)(groups[meta.group]||(groups[meta.group]=[])).push({category:c,order:meta.order||0});});
    Object.keys(groups).forEach(function(g){if(order.indexOf(g)<0)order.push(g);});
    order.forEach(function(groupName){var items=groups[groupName];if(!items||!items.length)return;
      items.sort(function(a,b){
        function categoryRank(item){
          var name=String(item.label||item.category.name||'').trim().toLowerCase()
            .replace(/ё/g,'е').replace(/\\s+/g,' ');
          var id=String(item.category.id||'').trim().toLowerCase();
          // Фиксированный порядок только для группы «ЗАДАНИЯ И СОБЫТИЯ».
          if(/квестодатель/.test(name)||/quest.?giver|quest.?npc/.test(id))return 2;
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
      var total=items.reduce(function(sum,item){return sum+markers.filter(function(m){return String(m.categoryId)===String(item.category.id);}).length;},0);
      head.appendChild(el('span','hcm-category-group-count',String(total)));
      head.addEventListener('click',function(){collapsedGroups[groupName]=!collapsedGroups[groupName];renderCategories();});
      var groupOn=items.some(function(item){return active[String(item.category.id)]!==false;});
      var groupToggle=el('button','hcm-category-group-toggle'+(groupOn?' is-on':' is-off'),groupOn?'HIDE ALL':'SHOW ALL');groupToggle.type='button';groupToggle.setAttribute('aria-label',groupOn?'Скрыть категорию группы '+groupName:'Показать категорию группы '+groupName);
      groupToggle.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var turnOn=!groupOn;items.forEach(function(item){active[String(item.category.id)]=turnOn;});saveFilters();renderCategories();render();});
      bar.appendChild(head);bar.appendChild(groupToggle);section.appendChild(bar);
      if(groupDescriptions[groupName])section.appendChild(el('div','hcm-category-group-description',groupDescriptions[groupName]));
      var grid=el('div','hcm-category-grid');
      items.forEach(function(item){var c=item.category,count=markers.filter(function(m){return String(m.categoryId)===String(c.id);}).length;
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
  var markerRendererStyle=el('style');
  markerRendererStyle.textContent='.xrmpe-winter-map-v2 .hcm-viewport{user-select:none!important;-webkit-user-select:none!important;-webkit-user-drag:none!important;cursor:grab!important}.xrmpe-winter-map-v2 .hcm-viewport input,.xrmpe-winter-map-v2 .hcm-viewport textarea,.xrmpe-winter-map-v2 .hcm-viewport [contenteditable=\"true\"]{user-select:text!important;-webkit-user-select:text!important;cursor:text!important}.xrmpe-winter-map-v2 .hcm-pin-layer{position:absolute!important;inset:0!important;z-index:5!important;pointer-events:none!important}.xrmpe-winter-map-v2 .hcm-pin-layer .hcm-pin{cursor:inherit!important;pointer-events:auto!important;width:var(--hcm-marker-size,33px)!important;height:var(--hcm-marker-size,33px)!important;padding:2px!important;transform:translate3d(var(--hcm-pin-x,0px),var(--hcm-pin-y,0px),0) translate(-50%,-50%)!important;transition:width .18s ease,height .18s ease!important}.xrmpe-winter-map-v2 .hcm-pin-layer .hcm-pin>img{width:var(--hcm-marker-image-size,29px)!important;height:var(--hcm-marker-image-size,29px)!important;max-width:none!important;max-height:none!important;object-fit:contain!important}.xrmpe-winter-map-v2 .hcm-pin-layer .hcm-pin:hover{transform:translate3d(var(--hcm-pin-x,0px),var(--hcm-pin-y,0px),0) translate(-50%,-50%) scale(1.2)!important;z-index:210!important}.xrmpe-winter-map-v2 .hcm-pin-layer .hcm-pin.is-selected{z-index:220!important}';
  
  (document.head||document.documentElement).appendChild(markerRendererStyle);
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
  function renderPins(){
    pinLayer.innerHTML='';
    pinNodes=[];
    updateMarkerScale();
    var visibleMarkers=markers.filter(matches).slice().sort(function(a,b){return markerPriority(a)-markerPriority(b);});
    visibleMarkers.forEach(function(m){
      var c=category(m),priority=markerPriority(m),pin=el('button','hcm-pin'+(found[m.id]?' is-found':'')+(selected&&String(selected.id)===String(m.id)?' is-selected':''));pin.type='button';pin.dataset.markerId=String(m.id);pin.__hcmMarker=m;pin.dataset.priority=String(priority);pin.style.zIndex=String(priority);pin.setAttribute('aria-label',title(m));
      var pinTooltip=el('span','hcm-pin-tooltip hcm-pin-tooltip--graphite',title(m));pin.appendChild(pinTooltip);pin.style.overflow='visible';
      var hoverLoaded=false;
      if(isQuestTooltip(m))pinTooltip.classList.add('hcm-pin-tooltip--quest');
      if(isStash(m))pinTooltip.classList.add('hcm-pin-tooltip--stash');
      if(isCharacter(m))pinTooltip.classList.add('hcm-pin-tooltip--character');
      if(isSignal(m))pinTooltip.classList.add('hcm-pin-tooltip--signal');
      if(isCodeLock(m))pinTooltip.classList.add('hcm-pin-tooltip--code-lock');
      if(isNote(m))pinTooltip.classList.add('hcm-pin-tooltip--note');
      pin.addEventListener('mouseenter',function(){
        if(hoverLoaded)return;hoverLoaded=true;
        pinTooltip.innerHTML='';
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
        }else if(isNote(m)){
          hoverBody.classList.add('hcm-note-hover-body');
          var noteSheet=el('div','hcm-note-hover-sheet');
          var noteSheetTop=el('div','hcm-note-hover-sheet-top');
          noteSheetTop.appendChild(el('span','hcm-note-hover-stamp','НАЙДЕННЫЙ ДОКУМЕНТ'));
          noteSheetTop.appendChild(el('span','hcm-note-hover-record','DOC / '+String(m.id||'—')));
          noteSheet.appendChild(noteSheetTop);
          var noteExcerpt=el('div','hcm-note-hover-excerpt');
          noteExcerpt.appendChild(parseDescription(rawDescription,false));
          noteSheet.appendChild(noteExcerpt);
          noteSheet.appendChild(el('div','hcm-note-hover-footer','XRMPE FIELD ARCHIVE'));
          hoverBody.appendChild(noteSheet);
        }else if(isCodeLock(m)){
          if(rawDescription)hoverBody.appendChild(parseDescription(rawDescription,false));
          var lockCode=codeLockValue(m);
          if(lockCode){
            var codePanel=el('div','hcm-tooltip-lock-code');
            codePanel.appendChild(el('small','hcm-tooltip-lock-label','КОД ДОСТУПА'));
            var codeDigits=el('div','hcm-tooltip-lock-digits');
            lockCode.split('').forEach(function(digit){codeDigits.appendChild(el('span','hcm-tooltip-lock-digit',digit));});
            codePanel.appendChild(codeDigits);hoverBody.appendChild(codePanel);
          }
        }else{
          var itemGrid=tooltipItemGrid(rawDescription);
          if(itemGrid){hoverBody.appendChild(itemGrid);}
          else{
            var descText=rawDescription;
            if(isCharacter(m)){descText=String(m.popup&&(m.popup.shortDescription||m.popup.summary)||rawDescription).replace(/\{\{(?:quest|задание)[^}]*\}\}/gi,'');descText=descText.split(/(?:^|\n)\s*(?:==+\s*)?(?:Квесты|Задания)\b/i)[0];}
            hoverBody.appendChild(parseDescription(descText,isStash(m)));
          }
        }
        pinTooltip.appendChild(hoverBody);
        freezeTooltipImages(pinTooltip);
        if(window.MutationObserver){
          var tooltipImageObserver=new MutationObserver(function(){freezeTooltipImages(pinTooltip);});
          tooltipImageObserver.observe(pinTooltip,{childList:true,subtree:true});
          pinTooltip.__hcmImageObserver=tooltipImageObserver;
        }
      });
      var categoryIconSize=c&&Number(c.iconSize);if(!isFinite(categoryIconSize)||categoryIconSize<20||categoryIconSize>80)categoryIconSize=35;categoryIconSize=Math.round(categoryIconSize);pin.style.setProperty('--hcm-pin-size',categoryIconSize+'px');pin.style.setProperty('width',categoryIconSize+'px','important');pin.style.setProperty('height',categoryIconSize+'px','important');
      pin.dataset.mapX=String(m.position[0]);pin.dataset.mapY=String(m.position[1]);
      if(c&&c.icon){var im=el('img','');im.alt='';im.style.setProperty('width',Math.max(1,categoryIconSize-4)+'px','important');im.style.setProperty('height',Math.max(1,categoryIconSize-4)+'px','important');im.style.setProperty('max-width','none','important');im.style.setProperty('max-height','none','important');im.style.setProperty('object-fit','contain','important');setFile(im,c.icon,function(){pin.classList.add('hcm-pin-fallback');pin.textContent=(c.name||'?').slice(0,1);});pin.appendChild(im);}else{pin.classList.add('hcm-pin-fallback');pin.textContent='?';}
      pin.addEventListener('click',function(e){e.stopPropagation();if(root.__hcmEditor&&root.__hcmEditor.enabled){root.__hcmEditor.openMarkerEditor(m);return;}openMarker(m);});pin.style.left='0';pin.style.top='0';pinLayer.appendChild(pin);pinNodes.push(pin);
    });
    updateMarkerScale();updateMarkerPositions();
  }
  function center(m){cancelZoomAnimation();var w=world.getBoundingClientRect();var px=(m.position[0]/data.mapBounds[1][0]-.5)*w.width;var py=(.5-m.position[1]/data.mapBounds[1][1])*w.height;scale=Math.max(scale,1.6);tx=-px*scale;ty=-py*scale;applyTransform();}
  function renderFavorites(){favoritesList.innerHTML='';var items=markers.filter(function(m){var c=category(m);var haystack=title(m)+' '+((m.popup&&m.popup.description)||'')+' '+(c&&c.name||'')+' '+(c&&c.id||'');return !!favorites[m.id]&&(!query||haystack.toLowerCase().indexOf(query)>=0);});favoritesCount.textContent=String(items.length);if(!items.length){favoritesList.appendChild(el('div','hcm-favorite-empty','Добавляйте важные объекты в избранное — они появятся здесь.'));return;}items.forEach(function(m){var b=el('button','hcm-check-item hcm-favorite-item');b.type='button';var info=el('span','hcm-check-info');info.appendChild(el('strong','',title(m)));var c=category(m);info.appendChild(el('small','',c?c.name:''));b.appendChild(info);b.addEventListener('click',function(){focusedMarker=null;openMarker(m);center(m);});favoritesList.appendChild(b);});}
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
  document.addEventListener('keydown',function(e){
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
    var target=e.target;
    if(target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))return;
    if(e.key==='Escape'){
      if(!popup.hidden){e.preventDefault();closePopup();return;}
      if(isExpanded){e.preventDefault();collapseMap();return;}
    }
    if(e.key==='f'||e.key==='F'){e.preventDefault();toggleMap();}
    if(e.key==='l'||e.key==='L'){e.preventDefault();toggleSidebar();}
  });
  /* No automatic marker selection on page load. */
  image.addEventListener('load',fit);image.addEventListener('error',function(){viewport.classList.add('hcm-image-error');fit();});
  window.addEventListener('resize',function(){fit();if(selected&&!popup.hidden){if(popupContent.classList.contains('xrmpe-trader2'))positionTraderPopup();else positionMarkerPopup(selected);}});if(window.ResizeObserver){var mapResizeObserver=new ResizeObserver(fit);mapResizeObserver.observe(viewport);}fit();
  sidebarToggle.textContent='‹';sidebarToggle.setAttribute('aria-expanded','true');
  if(savedPanels.leftCollapsed)setSidebarCollapsed(true);
  renderCategories();render();applyTransform();
}
function loadEditorModuleIfRequested(){
  /* Editor module is loaded on the map page itself; no extra wrapper/config markup is required. */
  if(!document.querySelector(ROOT))return;
  if(window.XRMPEHCMEditorModuleRequested)return;
  window.XRMPEHCMEditorModuleRequested=true;
  if(window.mw&&mw.loader&&mw.loader.load){
    mw.loader.load('/ru/wiki/MediaWiki:MapEditor.js?action=raw&ctype=text/javascript');
  }else{
    var script=document.createElement('script');
    script.src='/ru/wiki/MediaWiki:MapEditor.js?action=raw&ctype=text/javascript';
    script.async=true;(document.head||document.documentElement).appendChild(script);
  }
}
function boot(){
  installHybridStyles();
  installGraphiteHoverStyles();
  document.querySelectorAll(ROOT).forEach(function(root){try{init(root);}catch(err){if(window.console)console.error('XRMPE HYBRID COMMAND MAP:',err);root.innerHTML='<div class="hcm-load-error">Не удалось запустить интерактивную карту.<br><small>'+String(err&&err.message||err)+'</small></div>';}});
  loadEditorModuleIfRequested();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
if(window.mw&&mw.hook)mw.hook('wikipage.content').add(boot);
})();