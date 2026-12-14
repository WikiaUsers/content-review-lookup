/*
 * XRMPE — HYBRID COMMAND MAP EDITOR MODULE
 * Version: 1.2.26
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
var STYLE_ID='xrmpe-map-editor-css';
var editorStylesReady=false;
var editorStylesLoading=false;
var editorStylesWaiters=[];
function addStyles(onReady){
  if(typeof onReady==='function')editorStylesWaiters.push(onReady);
  if(editorStylesReady){
    var readyWaiters=editorStylesWaiters.splice(0);
    readyWaiters.forEach(function(fn){try{fn();}catch(err){if(window.console)console.error('XRMPE editor style callback failed:',err);}});
    return;
  }
  if(editorStylesLoading)return;
  editorStylesLoading=true;
  var link=document.getElementById(STYLE_ID);
  if(!link){
    link=document.createElement('link');
    link.id=STYLE_ID;
    link.rel='stylesheet';
    var href='';
    try{
      if(window.mw&&mw.util&&typeof mw.util.getUrl==='function'){
        href=mw.util.getUrl('MediaWiki:MapEditor.css',{action:'raw',ctype:'text/css'});
      }
    }catch(styleUrlError){}
    if(!href){
      var wikiPath=window.location.pathname||'/wiki/';
      var wikiIndex=wikiPath.indexOf('/wiki/');
      var prefix=wikiIndex>=0?wikiPath.slice(0,wikiIndex+6):'/wiki/';
      href=window.location.origin+prefix+encodeURIComponent('MediaWiki:MapEditor.css')+'?action=raw&ctype=text/css';
    }
    link.href=href;
  }
  function finish(){
    if(editorStylesReady)return;
    editorStylesReady=true;
    editorStylesLoading=false;
    var waiters=editorStylesWaiters.splice(0);
    waiters.forEach(function(fn){try{fn();}catch(err){if(window.console)console.error('XRMPE editor style callback failed:',err);}});
  }
  link.addEventListener('load',finish,{once:true});
  link.addEventListener('error',function(){
    editorStylesLoading=false;
    if(window.console)console.error('XRMPE MapEditor.css failed to load:',link.href);
  },{once:true});
  if(!link.parentNode)(document.head||document.documentElement).appendChild(link);
  else if(link.sheet)finish();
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
  var launcher=viewport.querySelector('.hcm-editor-launcher');if(!launcher){launcher=makeEl('button','hcm-control hcm-editor-launcher','✎');launcher.type='button';launcher.title='Открыть редактор карты';launcher.setAttribute('aria-label','Открыть редактор карты');launcher.textContent='✎';viewport.appendChild(launcher);}
  var controls=viewport.querySelector('.hcm-map-controls');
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
  var npcServiceEditor=makeEl('section','hcm-npc-services-editor');
  var npcServiceTitle=makeEl('div','hcm-inspector-section-title','УСЛУГИ И МАРШРУТЫ');npcServiceEditor.appendChild(npcServiceTitle);
  var medicServiceControls=makeEl('div','hcm-npc-service-tools');
  var medicEnabledLabel=makeEl('label','','Услуги включены');var medicEnabled=document.createElement('input');medicEnabled.type='checkbox';medicEnabledLabel.prepend(medicEnabled);
  var medicFreeLabel=makeEl('label','','Бесплатно');var medicFree=document.createElement('input');medicFree.type='checkbox';medicFreeLabel.prepend(medicFree);
  var medicPrice=document.createElement('input');medicPrice.type='number';medicPrice.min='0';medicPrice.step='1';medicPrice.placeholder='Цена в RU';medicPrice.setAttribute('aria-label','Общая цена услуг медика в RU');
  medicServiceControls.appendChild(medicEnabledLabel);medicServiceControls.appendChild(medicFreeLabel);medicServiceControls.appendChild(medicPrice);npcServiceEditor.appendChild(medicServiceControls);
  var medicItemsEditor=makeEl('div','hcm-npc-medic-items');npcServiceEditor.appendChild(medicItemsEditor);
  var guideEnabledLabel=makeEl('label','hcm-npc-service-tools','Маршруты включены');var guideEnabled=document.createElement('input');guideEnabled.type='checkbox';guideEnabledLabel.prepend(guideEnabled);npcServiceEditor.appendChild(guideEnabledLabel);
  var guideRoutesEditor=makeEl('div','hcm-npc-guide-routes');npcServiceEditor.appendChild(guideRoutesEditor);
  var guideAddRoute=makeEl('button','hcm-edit-btn','+ ДОБАВИТЬ МАРШРУТ');guideAddRoute.type='button';npcServiceEditor.appendChild(guideAddRoute);
  var medicDraft=[],guideDraft=[];
  function renderMedicItems(){medicItemsEditor.innerHTML='';medicDraft.forEach(function(item,index){var row=makeEl('div','hcm-npc-service-row');[['Название','title'],['Иконка','icon'],['Описание','description']].forEach(function(pair){var input=document.createElement('input');input.value=String(item[pair[1]]||'');input.placeholder=pair[0];input.setAttribute('aria-label',pair[0]+' услуги');input.className=pair[1]==='description'?'hcm-service-wide':'';input.addEventListener('input',function(){item[pair[1]]=input.value;});row.appendChild(input);});var remove=makeEl('button','hcm-edit-btn','УДАЛИТЬ');remove.type='button';remove.addEventListener('click',function(){medicDraft.splice(index,1);renderMedicItems();});row.appendChild(remove);medicItemsEditor.appendChild(row);});}
  function renderGuideRoutes(){guideRoutesEditor.innerHTML='';guideDraft.forEach(function(route,index){var row=makeEl('div','hcm-npc-service-row');[['Откуда','start'],['Куда','end'],['ID условия','condition'],['Текст условия','conditionText']].forEach(function(pair){var input=document.createElement('input');input.value=String(route[pair[1]]||'');input.placeholder=pair[0];input.setAttribute('aria-label',pair[0]);input.className=pair[1]==='conditionText'?'hcm-service-wide':'';input.addEventListener('input',function(){route[pair[1]]=input.value;});row.appendChild(input);});var freeLabel=makeEl('label','','Бесплатно'),free=document.createElement('input');free.type='checkbox';free.checked=route.free===true;freeLabel.prepend(free);free.addEventListener('change',function(){route.free=free.checked;if(free.checked)route.price=0;price.disabled=free.checked;});row.appendChild(freeLabel);var price=document.createElement('input');price.type='number';price.min='0';price.step='1';price.placeholder='Цена в RU';price.value=route.price===undefined?'':String(route.price);price.disabled=route.free===true;price.addEventListener('input',function(){route.price=Math.max(0,Number(price.value)||0);});row.appendChild(price);var remove=makeEl('button','hcm-edit-btn','УДАЛИТЬ МАРШРУТ');remove.type='button';remove.addEventListener('click',function(){guideDraft.splice(index,1);renderGuideRoutes();});row.appendChild(remove);guideRoutesEditor.appendChild(row);});}
  guideAddRoute.addEventListener('click',function(){guideDraft.push({start:'',end:'',condition:'',conditionText:'',free:true,price:0});renderGuideRoutes();});
  medicFree.addEventListener('change',function(){medicPrice.disabled=medicFree.checked;if(medicFree.checked)medicPrice.value='0';});
  function loadNpcServiceDraft(npc){var svc=npc&&npc.services||{};medicDraft=JSON.parse(JSON.stringify(Array.isArray(svc.items)?svc.items:[]));medicEnabled.checked=svc.enabled!==false;medicFree.checked=svc.free===true;medicPrice.value=svc.price===undefined?'0':String(svc.price);medicPrice.disabled=medicFree.checked;guideDraft=JSON.parse(JSON.stringify(npc&&npc.routes&&Array.isArray(npc.routes.items)?npc.routes.items:[]));guideEnabled.checked=!(npc&&npc.routes&&npc.routes.enabled===false);renderMedicItems();renderGuideRoutes();}
  function collectNpcServiceDraft(npc,categoryId){if(categoryId==='medic'){npc.services={enabled:medicEnabled.checked,free:medicFree.checked,price:medicFree.checked?0:Math.max(0,Number(medicPrice.value)||0),items:medicDraft.map(function(item){var copy=Object.assign({},item);delete copy.free;delete copy.price;return copy;})};delete npc.routes;}else if(categoryId==='guide'){npc.routes={enabled:guideEnabled.checked,items:guideDraft.map(function(route){var copy=Object.assign({},route);copy.free=copy.free===true;copy.price=copy.free?0:Math.max(0,Number(copy.price)||0);return copy;})};delete npc.services;}else{delete npc.services;delete npc.routes;}}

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
  function createCampFactionPicker(){var wrap=makeEl('div','hcm-editor-field hcm-faction-picker hcm-camp-faction-picker');wrap.appendChild(makeEl('label','','Контролирующая группировка'));var trigger=makeEl('button','hcm-faction-trigger','Выбрать группировку');trigger.type='button';var img=document.createElement('img');img.alt='';trigger.appendChild(img);var label=makeEl('strong','','Не выбрано');trigger.appendChild(label);var grid=makeEl('div','hcm-faction-grid');grid.hidden=true;var value='';function set(v){var aliases={stalker:'free_stalkers',loner:'free_stalkers','вольные сталкеры':'free_stalkers'};value=aliases[String(v||'').toLowerCase()]||String(v||'');var found=factionValues.find(function(x){return x[0]===value;});label.textContent=found?found[1]:'Не выбрано';img.src=found?iconFileUrl(factionLogos[found[2]]):'';grid.querySelectorAll('.hcm-faction-option').forEach(function(x){x.classList.toggle('is-selected',x.dataset.factionValue===value);});}var clear=makeEl('button','hcm-faction-option hcm-faction-option-clear','Не выбрано');clear.type='button';clear.dataset.factionValue='';clear.addEventListener('click',function(){set('');grid.hidden=true;});grid.appendChild(clear);factionValues.forEach(function(v){var b=makeEl('button','hcm-faction-option');b.type='button';b.dataset.factionValue=v[0];var icon=document.createElement('img');icon.alt='';icon.src=iconFileUrl(factionLogos[v[2]]);b.appendChild(icon);b.appendChild(makeEl('span','',v[1]));b.addEventListener('click',function(){set(v[0]);grid.hidden=true;});grid.appendChild(b);});trigger.addEventListener('click',function(){grid.hidden=!grid.hidden;});wrap.appendChild(trigger);wrap.appendChild(grid);return {wrap:wrap,control:{get value(){return value;},set value(v){set(v);}}};}
  var campFactionPreset=createCampFactionPicker();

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
      row.addEventListener('pointerdown',function(event){
        if(event.button!==0||event.isPrimary===false)return;
        if(event.target&&event.target.closest&&event.target.closest('input,button,select,textarea'))return;
        var drag={pointerId:event.pointerId,from:index,startX:event.clientX,startY:event.clientY,active:false,targetIndex:index,after:false};
        function clearDropIndicators(){
          Array.prototype.forEach.call(markerInventoryList.querySelectorAll('.hcm-inventory-drop-target'),function(el){
            el.classList.remove('hcm-inventory-drop-target');el.style.boxShadow='';
          });
        }
        function finishPointerDrag(pointerEvent){
          if(!drag||pointerEvent.pointerId!==drag.pointerId)return;
          document.removeEventListener('pointermove',movePointerDrag,true);
          document.removeEventListener('pointerup',finishPointerDrag,true);
          document.removeEventListener('pointercancel',cancelPointerDrag,true);
          if(drag.active){
            var from=drag.from,to=drag.targetIndex+(drag.after?1:0);
            if(from<to)to--;
            if(from!==to&&from>=0&&from<markerInventoryDraft.length){
              var moved=markerInventoryDraft.splice(from,1)[0];
              markerInventoryDraft.splice(Math.max(0,Math.min(markerInventoryDraft.length,to)),0,moved);
            }
          }
          clearDropIndicators();
          if(drag.active){
            document.documentElement.style.userSelect='';
            document.documentElement.style.webkitUserSelect='';
            renderMarkerInventoryList();
          }
          drag=null;
        }
        function cancelPointerDrag(pointerEvent){
          if(!drag||pointerEvent.pointerId!==drag.pointerId)return;
          document.removeEventListener('pointermove',movePointerDrag,true);
          document.removeEventListener('pointerup',finishPointerDrag,true);
          document.removeEventListener('pointercancel',cancelPointerDrag,true);
          clearDropIndicators();
          if(drag.active){
            document.documentElement.style.userSelect='';
            document.documentElement.style.webkitUserSelect='';
          }
          drag=null;
        }
        function movePointerDrag(moveEvent){
          if(!drag||moveEvent.pointerId!==drag.pointerId)return;
          var dx=moveEvent.clientX-drag.startX,dy=moveEvent.clientY-drag.startY;
          if(!drag.active&&Math.sqrt(dx*dx+dy*dy)<5)return;
          drag.active=true;
          moveEvent.preventDefault();
          document.documentElement.style.userSelect='none';
          document.documentElement.style.webkitUserSelect='none';
          var under=document.elementFromPoint(moveEvent.clientX,moveEvent.clientY);
          var target=under&&under.closest?under.closest('.hcm-trader-row'):null;
          if(!target||!markerInventoryList.contains(target)){clearDropIndicators();return;}
          var rows=Array.prototype.slice.call(markerInventoryList.querySelectorAll('.hcm-trader-row'));
          var targetIndex=rows.indexOf(target);
          if(targetIndex<0||targetIndex===drag.from){clearDropIndicators();return;}
          var rect=target.getBoundingClientRect();
          drag.targetIndex=targetIndex;
          drag.after=moveEvent.clientY>rect.top+rect.height/2;
          clearDropIndicators();
          target.classList.add('hcm-inventory-drop-target');
          target.style.boxShadow=drag.after?'inset 0 -2px 0 #c18b58':'inset 0 2px 0 #c18b58';
        }
        document.addEventListener('pointermove',movePointerDrag,true);
        document.addEventListener('pointerup',finishPointerDrag,true);
        document.addEventListener('pointercancel',cancelPointerDrag,true);
      });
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
  var fieldsRow=makeEl('div','hcm-editor-fields');[titleField,categoryField,supplyProfileField,descriptionField,fullDescriptionField,questMetaField,taskIconField,signalAudioField,codeField,linkField,imageField,rolePreset,locationPreset,affiliationPreset,campFactionPreset,npcInventoryField,npcQuestsField].forEach(function(f){fieldsRow.appendChild(f.wrap);});fieldsRow.appendChild(npcServiceEditor);var notesSection=makeEl('div','hcm-inspector-section-title hcm-notes-section-title','ДАННЫЕ ЗАПИСКИ');notesSection.hidden=true;fieldsRow.appendChild(notesSection);[noteSenderField,noteSenderImageField,noteRecipientField,noteDateField,noteTimeField,noteLocationField,noteImageField,noteTextField].forEach(function(f){f.wrap.style.display='none';fieldsRow.appendChild(f.wrap);});var noteStatus=makeEl('div','hcm-editor-note-status','');noteStatus.hidden=true;fieldsRow.appendChild(noteStatus);npcRolesField.wrap.style.display='none';npcLocationField.wrap.style.display='none';npcAffiliationField.wrap.style.display='none';campFactionPreset.wrap.style.display='none';campFactionPreset.wrap.hidden=true;supplyProfileField.wrap.style.display='none';fieldsRow.insertBefore(markerInventoryEditor,npcInventoryField.wrap.nextSibling);coords.appendChild(xField.wrap);coords.appendChild(yField.wrap);var generalSection=makeEl('div','hcm-inspector-section-title','ОБЩИЕ ДАННЫЕ');fieldsRow.insertBefore(generalSection,titleField.wrap);var npcSection=makeEl('div','hcm-inspector-section-title hcm-npc-section-title','ПАРАМЕТРЫ ПЕРСОНАЖА');fieldsRow.insertBefore(npcSection,rolePreset.wrap);var locationSection=makeEl('div','hcm-inspector-section-title','РАСПОЛОЖЕНИЕ НА КАРТЕ');fieldsRow.appendChild(locationSection);fieldsRow.appendChild(coords);
  var markerTypeField=field('Специальный тип метки','select','');markerTypeField.control.innerHTML='<option value="">Обычная метка</option><option value="teleport">Телепорт / пространственный пузырь</option>';
  var teleportSection=makeEl('div','hcm-inspector-section-title hcm-teleport-section-title','НАСТРОЙКА ТЕЛЕПОРТА'),teleportHelp=makeEl('div','hcm-teleport-help','Нажми «Добавить точку», затем щёлкни в любом месте карты. Можно выбрать существующую метку или свободный участок. Несколько выходов поддерживаются.'),teleportActions=makeEl('div','hcm-teleport-actions'),teleportList=makeEl('div','hcm-teleport-list');
  var teleportLinkBtn=makeEl('button','hcm-edit-btn is-active','ДОБАВИТЬ ТОЧКУ'),teleportFinishBtn=makeEl('button','hcm-edit-btn','ЗАВЕРШИТЬ'),teleportCancelBtn=makeEl('button','hcm-edit-btn','ОТМЕНА');teleportLinkBtn.type=teleportFinishBtn.type=teleportCancelBtn.type='button';
  teleportActions.appendChild(teleportLinkBtn);teleportActions.appendChild(teleportFinishBtn);teleportActions.appendChild(teleportCancelBtn);
  fieldsRow.appendChild(markerTypeField.wrap);fieldsRow.appendChild(teleportSection);fieldsRow.appendChild(teleportHelp);fieldsRow.appendChild(teleportActions);fieldsRow.appendChild(teleportList);teleportSection.hidden=teleportHelp.hidden=teleportActions.hidden=teleportList.hidden=true;inspector.appendChild(fieldsRow);
  function dedupeGeneralDataHeadings(){var seen=false;Array.prototype.slice.call(inspector.querySelectorAll('.hcm-inspector-section-title')).forEach(function(node){if(String(node.textContent||'').trim().toLocaleUpperCase('ru-RU')!=='ОБЩИЕ ДАННЫЕ')return;if(seen)node.remove();else seen=true;});}
  dedupeGeneralDataHeadings();
  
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
    traderPane.style.setProperty('display',isTrader?'flex':'none','important');
    traderPane.style.setProperty('flex-direction','column','important');
    traderPane.style.setProperty('flex','1 1 auto','important');
    traderPane.style.setProperty('min-height','0','important');
    traderPane.style.setProperty('height','auto','important');
    traderPane.style.setProperty('overflow','hidden','important');
    questPane.style.setProperty('display',isTrader?'none':'block','important');
    traderEditor.hidden=false;questEditor.hidden=false;
    traderEditor.style.setProperty('display','grid','important');
    traderEditor.style.setProperty('flex','1 1 auto','important');
    traderEditor.style.setProperty('height','100%','important');
    traderEditor.style.setProperty('min-height','0','important');
    traderEditor.style.setProperty('grid-template-rows','auto auto minmax(160px,1fr) auto minmax(150px,.65fr)','important');
    traderEditor.style.setProperty('overflow','hidden','important');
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
      [titleField.wrap,categoryField.wrap,descriptionField.wrap,fullDescriptionField.wrap,taskIconField.wrap,codeField.wrap,linkField.wrap,imageField.wrap,rolePreset.wrap,locationPreset.wrap,affiliationPreset.wrap,campFactionPreset.wrap].forEach(function(node){fieldsRow.insertBefore(node,coords);});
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
  var teleportLinkMode=false,teleportDraft=[],teleportOriginal=[],teleportSource=null;
  function isTeleport(m){return !!m&&String(m.type||'')==='teleport';}
  function refreshTeleportEditor(){
    var active=!!editing&&isTeleport(editing);teleportSection.hidden=teleportHelp.hidden=teleportActions.hidden=teleportList.hidden=!active;
    if(!active){teleportList.innerHTML='';return;}teleportList.innerHTML='';
    teleportDraft.forEach(function(point,index){var row=makeEl('div','hcm-teleport-row'),label=makeEl('span','',(point.label||('Точка назначения '+(index+1)))+' · X '+Number(point.x).toFixed(1)+' / Y '+Number(point.y).toFixed(1)),remove=makeEl('button','hcm-edit-btn','УДАЛИТЬ');remove.type='button';remove.addEventListener('click',function(){teleportDraft.splice(index,1);refreshTeleportEditor();});row.appendChild(label);row.appendChild(remove);teleportList.appendChild(row);});
    if(!teleportDraft.length)teleportList.appendChild(makeEl('div','hcm-teleport-row','Точки назначения не заданы.'));paintTeleportCandidates();
  }
  function paintTeleportCandidates(){pinLayer.querySelectorAll('.hcm-pin').forEach(function(pin){pin.classList.toggle('is-teleport-selectable',!!teleportLinkMode);pin.classList.toggle('is-teleport-disabled',false);pin.classList.toggle('is-teleport-source',!!teleportLinkMode&&!!teleportSource&&String(pin.dataset.markerId)===String(teleportSource.id));pin.classList.toggle('is-teleport-linked',false);});}
  function stopTeleportLink(cancel){teleportLinkMode=false;teleportSource=null;viewport.classList.remove('hcm-teleport-link-mode');paintTeleportCandidates();if(cancel)teleportDraft=teleportOriginal.map(function(p){return Object.assign({},p);});status.textContent=cancel?'Добавление точек отменено':'Добавление точек завершено';refreshTeleportEditor();ctx.render();}
  function addTeleportPoint(point,marker){if(!point||!isFinite(Number(point[0]))||!isFinite(Number(point[1])))return;if(marker&&teleportSource&&String(marker.id)===String(teleportSource.id)){status.textContent='Нельзя выбрать исходный телепорт как собственную точку назначения';return;}var bounds=data().mapBounds||[[0,0],[1,1]],x=Math.max(0,Math.min(Number(bounds[1][0])||1,Number(point[0]))),y=Math.max(0,Math.min(Number(bounds[1][1])||1,Number(point[1])));var duplicate=teleportDraft.some(function(p){return Math.abs(Number(p.x)-x)<1&&Math.abs(Number(p.y)-y)<1;});if(duplicate){status.textContent='Такая точка уже добавлена';return;}var label=marker?(marker.popup&&marker.popup.title||marker.title||marker.id):'';teleportDraft.push({x:x,y:y,label:label||('Точка '+(teleportDraft.length+1)),markerId:marker?String(marker.id):undefined});status.textContent='Добавлена точка: '+(label||('X '+x.toFixed(1)+' / Y '+y.toFixed(1)))+' · выбери следующую или нажми «ЗАВЕРШИТЬ»';refreshTeleportEditor();}
  teleportLinkBtn.addEventListener('click',function(){if(!editing||!isTeleport(editing))return;teleportOriginal=teleportDraft.map(function(p){return Object.assign({},p);});teleportSource=editing;teleportLinkMode=true;viewport.classList.add('hcm-teleport-link-mode');paintTeleportCandidates();status.textContent='Щёлкни в любом месте карты для добавления точки · Esc — отмена';});
  teleportFinishBtn.addEventListener('click',function(){if(teleportLinkMode)stopTeleportLink(false);});
  teleportCancelBtn.addEventListener('click',function(){if(teleportLinkMode)stopTeleportLink(true);else{teleportDraft=teleportOriginal.map(function(p){return Object.assign({},p);});refreshTeleportEditor();}});
  markerTypeField.control.addEventListener('change',function(){if(!editing)return;if(markerTypeField.control.value==='teleport'){editing.type='teleport';editing.teleport=editing.teleport||{destinations:[]};teleportDraft=Array.isArray(editing.teleport.destinations)?editing.teleport.destinations.map(function(d){if(typeof d==='string'){var old=markers().find(function(m){return String(m.id)===d;});return old?{x:Number(old.position[0]),y:Number(old.position[1]),label:(old.popup&&old.popup.title)||old.id,markerId:String(old.id)}:null;}return d&&typeof d==='object'?{x:Number(d.x),y:Number(d.y),label:String(d.label||''),markerId:d.markerId?String(d.markerId):undefined}:null;}).filter(function(d){return d&&isFinite(d.x)&&isFinite(d.y);}):[];teleportOriginal=teleportDraft.map(function(p){return Object.assign({},p);});}else{delete editing.type;delete editing.teleport;teleportDraft=[];teleportOriginal=[];if(teleportLinkMode)stopTeleportLink(false);}refreshTeleportEditor();});
  var categoryBaseline=JSON.stringify(cats());
  function refreshCategorySelect(){categoryField.control.innerHTML='';cats().forEach(function(c){var option=document.createElement('option');option.value=String(c.id);option.textContent=c.name||String(c.id);categoryField.control.appendChild(option);});updateLinkFieldLabel();}
  var NPC_CATEGORY_IDS=['trader','mechanic','medic','guide','quest_nps','character'];
  var TRADER_CATEGORY_IDS=['trader','mechanic','medic','quest_nps'];
  function npcRoleList(){return String(npcRolesField.control.value||'').split(',').map(function(x){return x.trim().toLowerCase();}).filter(Boolean);}
  function isNpcCategory(id){return NPC_CATEGORY_IDS.indexOf(String(id||''))!==-1;}
  function isCampCategory(id){return id==='camp_1'||id==='camp_2';}
  function isTraderCategory(id){return TRADER_CATEGORY_IDS.indexOf(String(id||''))!==-1||rolePreset.control.value==='trader'||npcRoleList().indexOf('trader')!==-1;}
  function isQuestGiver(id){return String(id||'')==='quest_nps'||rolePreset.control.value==='quest_giver'||npcRoleList().indexOf('quest_giver')!==-1;}
    function updateLinkFieldLabel(){var chosen=cats().find(function(c){return String(c.id)===String(categoryField.control.value);}),name=String(chosen&&chosen.name||''),id=String(chosen&&chosen.id||''),npcCategory=isNpcCategory(id),noteCategory=isNoteCategory(id),anomalyCategory=isAnomalyInventoryCategory(id),isTask=!npcCategory&&(id==='quest'||id==='signal'||id==='event'||/задан|квест|сигнал|событи/i.test(name)),isSupplyCrate=id==='supply_crate',codeCategoryIds=['code_lock','safes','gun','gun_unique','weapon_attachments','armour','loot_drop','artifact','blueprints'],showCodeField=codeCategoryIds.indexOf(id)!==-1;var label=linkField.wrap.querySelector('label'),imageLabel=imageField.wrap.querySelector('label'),descriptionLabel=descriptionField.wrap.querySelector('label');if(label)label.textContent=isTask?'Страница задания на Wiki':'Ссылка на Wiki / объект';if(imageLabel)imageLabel.textContent=npcCategory?'Иконка персонажа (URL / Файл)':(anomalyCategory?'Скриншот аномалии (URL / Файл)':'Изображение карточки (URL / Файл)');if(descriptionLabel)descriptionLabel.textContent='Краткое описание (для Hover)';var fullDescriptionLabel=fullDescriptionField.wrap.querySelector('label');if(fullDescriptionLabel)fullDescriptionLabel.textContent='Полное описание (для контейнеров)';imageField.control.setAttribute('aria-label',npcCategory?'Иконка персонажа':(anomalyCategory?'Скриншот аномалии':'Изображение карточки метки'));imageField.control.placeholder=npcCategory?'Файл:Имя_персонажа.png или https://…':'https://… или Файл:Название.jpg';linkField.control.placeholder=isTask?'Название страницы задания или URL':'Название страницы Wiki или полный URL';questMetaField.wrap.style.display=isTask?'':'none';taskIconField.wrap.style.display=isTask?'':'none';codeField.wrap.style.display=showCodeField?'':'none';supplyProfileField.wrap.style.display=isSupplyCrate?'':'none';fullDescriptionField.wrap.style.display=supportsExpandedInventoryDescription(id)?'':'none';imageField.wrap.style.display=noteCategory?'none':'';linkField.wrap.style.display=noteCategory?'none':'';refreshInspectorSections(id);}

  function refreshInspectorSections(categoryId){var id=String(categoryId||categoryField.control.value||'');markerTypeField.wrap.hidden=id!=='anomaly';if(id!=='anomaly'){markerTypeField.control.value='';}var npc=isNpcCategory(id),noteCategory=isNoteCategory(id),signalCategory=isSignalCategory(id),dead=npc&&npcStatusSelect.value==='dead',anomalyInventory=isAnomalyInventoryCategory(id);npcServiceEditor.hidden=!npc||['medic','guide'].indexOf(id)===-1;medicServiceControls.hidden=id!=='medic';medicItemsEditor.hidden=id!=='medic';guideEnabledLabel.hidden=id!=='guide';guideRoutesEditor.hidden=id!=='guide';guideAddRoute.hidden=id!=='guide';signalAudioField.wrap.style.display=signalCategory?'':'none';notesSection.hidden=!noteCategory;notesSection.style.display=noteCategory?'':'none';[noteSenderField,noteSenderImageField,noteRecipientField,noteDateField,noteTimeField,noteLocationField,noteImageField,noteTextField].forEach(function(f){f.wrap.style.display=noteCategory?'':'none';});noteStatus.hidden=!noteCategory;noteStatus.style.display=noteCategory?'':'none';[rolePreset.wrap,locationPreset.wrap,affiliationPreset.wrap,npcStatusWrap].forEach(function(n){n.hidden=!npc;n.style.display=npc?'':'none';});var campCategory=isCampCategory(id);campFactionPreset.wrap.hidden=!campCategory;campFactionPreset.wrap.style.display=campCategory?'':'none';var npcHeading=fieldsRow.querySelector('.hcm-npc-section-title');if(npcHeading){npcHeading.hidden=!npc;}setNpcLayout(npc);characterManagerButton.hidden=!npc;markerInventoryEditor.hidden=!(markerInventoryCategoryIds.indexOf(id)!==-1||dead);markerInventoryChanceEnabled=isChanceInventoryCategory(id);if(anomalyInventory)markerInventoryCategory.value='ARTIFACT';markerInventoryHead.firstChild.textContent=dead?'СОДЕРЖИМОЕ ТРУПА':(anomalyInventory?'АРТЕФАКТЫ АНОМАЛИИ':(markerInventoryChanceEnabled?'СОДЕРЖИМОЕ ТАЙНИКА':'ИНВЕНТАРЬ МЕТКИ'));markerInventoryHint.textContent=dead?'Выбери предметы, которые находятся в инвентаре мёртвого персонажа. Количество можно изменить ниже.':(anomalyInventory?'Добавь артефакты из базы и укажи для каждого шанс выпадения от 0 до 100%. Пустое значение означает, что шанс пока не установлен.':'Выбери предметы из базы. Для поддерживаемых категорий можно указать индивидуальный шанс от 0 до 100%. Пустое поле — шанс не задан.');renderMarkerInventoryList();if(anomalyInventory)renderMarkerInventoryCatalog();if(!characterManagerOpen){traderPane.hidden=true;questPane.hidden=true;traderEditor.hidden=false;questEditor.hidden=false;}}
  categoryField.control.addEventListener('change',updateLinkFieldLabel);categoryField.control.addEventListener('change',function(){if(String(categoryField.control.value)!=='anomaly'&&editing&&isTeleport(editing)){delete editing.type;delete editing.teleport;teleportDraft=[];teleportOriginal=[];if(teleportLinkMode)stopTeleportLink(false);}refreshTeleportEditor();});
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
questMetaField.control.value=(marker.popup&&marker.popup.taskMeta)||'';taskIconField.control.value=(marker.popup&&marker.popup.taskIcon)||'';signalAudioField.control.value=String(marker.popup&&(marker.popup.audio||marker.popup.audioFile)||'');codeField.control.value=(marker.popup&&(marker.popup.code!==undefined?marker.popup.code:marker.popup.safeCode))||marker.code||'';imageField.control.value=(marker.popup&&marker.popup.image)||'';campFactionPreset.control.value=marker.popup&&marker.popup.controllingFaction||'';var markerLink=marker.popup&&marker.popup.link;editingLinkWasObject=!!(markerLink&&typeof markerLink==='object');editingLinkLabel=editingLinkWasObject?(markerLink.label||''):'';var linkValue=editingLinkWasObject?markerLink.url:markerLink;linkField.control.value=linkValue&&typeof linkValue==='object'?(linkValue.url||linkValue.href||linkValue.title||linkValue.page||''):String(linkValue||'');var npc=marker.popup&&marker.popup.npc||{};loadNpcServiceDraft(npc);npcStatusSelect.value=npc.status==='dead'?'dead':'alive';npcRolesField.control.value=(npc.roles||[]).join(', ');rolePreset.control.value=(npc.roles||[])[0]||'';npcLocationField.control.value=npc.location||'';locationPreset.control.value=npc.location||'';npcAffiliationField.control.value=npc.affiliation||'';affiliationPreset.control.value=npc.affiliation||'';var npcInventorySource=npc.inventory||{};if(npc.status!=='dead'&&!Object.keys(npcInventorySource).some(function(k){return Array.isArray(npcInventorySource[k])&&npcInventorySource[k].length;}))npcInventorySource=(marker.popup&&marker.popup.inventory)||npcInventorySource;npcInventoryField.control.value=JSON.stringify(npcInventorySource,null,2);traderInventory=normalizeTraderInventory(npcInventorySource);renderTraderList();markerInventoryDraft=npc.status==='dead'&&Array.isArray(npc.corpseInventory)?JSON.parse(JSON.stringify(npc.corpseInventory)):(Array.isArray(marker.popup&&marker.popup.inventory)&&!isNpcCategory(marker.categoryId)?JSON.parse(JSON.stringify(marker.popup.inventory)):[]);renderMarkerInventoryList();loadTraderCatalog().then(function(){if(editing!==marker)return;if(isChanceInventoryCategory(marker.categoryId)&&!markerInventoryDraft.length){var legacyItems=importLegacyMarkerInventoryDescription(marker.popup&&marker.popup.description);if(legacyItems.length){markerInventoryDraft=legacyItems;}}enrichMarkerInventoryDraft();renderMarkerInventoryList();renderMarkerInventoryCatalog();});renderMarkerInventoryCatalog();var npcQuestSource=Array.isArray(npc.quests)&&npc.quests.length?npc.quests:(Array.isArray(marker.popup&&marker.popup.quests)&&marker.popup.quests.length?marker.popup.quests:[]);if(!npcQuestSource.length){var legacyNpcQuests=parseLegacyNpcQuestTemplates(marker.popup&&marker.popup.description||'');if(legacyNpcQuests.length){npcQuestSource=legacyNpcQuests;descriptionField.control.value=removeLegacyNpcQuestTemplates(descriptionField.control.value);}}questDraft=JSON.parse(JSON.stringify(npcQuestSource));renderQuestEditor();teleportLinkMode=false;teleportSource=null;markerTypeField.control.value=isTeleport(marker)?'teleport':'';teleportDraft=Array.isArray(marker.teleport&&marker.teleport.destinations)?marker.teleport.destinations.map(function(d){if(typeof d==='string'){var oldTarget=markers().find(function(m){return String(m.id)===d;});return oldTarget?{x:Number(oldTarget.position[0]),y:Number(oldTarget.position[1]),label:(oldTarget.popup&&oldTarget.popup.title)||oldTarget.id,markerId:String(oldTarget.id)}:null;}return d&&typeof d==='object'?{x:Number(d.x),y:Number(d.y),label:String(d.label||''),markerId:d.markerId?String(d.markerId):undefined}:null;}).filter(function(d){return d&&isFinite(d.x)&&isFinite(d.y);}):[];teleportOriginal=teleportDraft.map(function(p){return Object.assign({},p);});paintTeleportCandidates();refreshTeleportEditor();refreshInspectorSections(marker.categoryId);if(isNoteCategory(marker.categoryId)){noteSenderField.control.value='';noteSenderImageField.control.value='';noteRecipientField.control.value='';noteDateField.control.value='';noteTimeField.control.value='';noteLocationField.control.value='';noteImageField.control.value='';noteTextField.control.value='';loadNoteFieldsForMarker(marker);}dedupeGeneralDataHeadings();xField.control.value=String(Number(marker.position&&marker.position[0])||0);yField.control.value=String(Number(marker.position&&marker.position[1])||0);markerIdLabel.textContent='ID: '+String(marker.id)+' · Категория: '+String(marker.categoryId);var cat=cats().find(function(c){return String(c.id)===String(marker.categoryId);});if(cat&&cat.icon){markerIconPreview.src=iconFileUrl(cat.icon);markerIconPreview.hidden=false;}else{markerIconPreview.removeAttribute('src');markerIconPreview.hidden=true;}cloneNpc.hidden=!isNpcCategory(marker.categoryId);inspector.hidden=false;placeInspector(marker);placeBulkTools();}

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
      var next=source.replace(pattern,function(_,a,b){return a+'\n'+JSON.stringify(mapPayload)+'\n'+b;});
      status.textContent='Публикация изменений карты…';return api.postWithToken('csrf',{action:'edit',title:targetPage,text:next,summary:'Обновление объектов интерактивной карты',basetimestamp:rev.timestamp,format:'json'});
    }).then(function(response){if(!response||!response.edit||response.edit.result!=='Success')throw new Error('MediaWiki не подтвердила сохранение карты.');state.dirty=false;save.disabled=true;status.textContent='Карта и записки сохранены в JSON карты';xrmpeEditorSound('success');}).catch(function(error){save.disabled=false;status.textContent='Ошибка сохранения';xrmpeEditorSound('error');window.alert('Не удалось сохранить карту: '+(error&&error.message||error)+'\nПроверь права редактирования и попробуй ещё раз.');});
  }
  launcher.addEventListener('click',function(){panel.hidden=!panel.hidden;if(!panel.hidden){panelWasDragged=false;placeToolbar('search');}});
  toggle.addEventListener('click',function(){xrmpeEditorSound('pda');setMode(!state.enabled);});
  add.addEventListener('click',function(){if(!state.enabled)return;xrmpeEditorSound('click');panel.hidden=false;placeToolbar('bottom');inspector.hidden=true;editing=null;status.textContent='Нажми на нужное место карты';viewport.classList.add('hcm-add-marker-mode');});
  undo.addEventListener('click',function(){xrmpeEditorSound('click');undoAction();});redo.addEventListener('click',function(){xrmpeEditorSound('click');redoAction();});
  close.addEventListener('click',function(){if(teleportLinkMode)stopTeleportLink(true);panel.hidden=true;panelWasDragged=false;});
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
  apply.addEventListener('click',function(){if(!editing)return;var chosen=cats().find(function(c){return String(c.id)===String(categoryField.control.value);}),nextCategoryId=chosen?String(chosen.id):String(editing.categoryId||''),npcMarker=isNpcCategory(nextCategoryId),npcInventory={},npcQuests=[];if(npcMarker){try{syncTraderInventory();npcInventory=JSON.parse(npcInventoryField.control.value||'{}');npcQuests=compactQuestDraft(questDraft);if(!npcInventory||typeof npcInventory!=='object'||Array.isArray(npcInventory)||!Array.isArray(npcQuests))throw new Error('Проверь ассортимент и список заданий.');}catch(err){window.alert('Проверь данные персонажа: '+(err&&err.message||err));return;}}if(markerTypeField.control.value==='teleport'){var seenTeleport={};for(var ti=0;ti<teleportDraft.length;ti++){var td=teleportDraft[ti],tk=Number(td.x).toFixed(2)+':'+Number(td.y).toFixed(2);if(!isFinite(Number(td.x))||!isFinite(Number(td.y))){window.alert('У одной из точек назначения некорректные координаты.');return;}if(seenTeleport[tk]){window.alert('Повторная точка назначения запрещена.');return;}seenTeleport[tk]=true;}}
  snapshot();if(markerTypeField.control.value==='teleport'){editing.type='teleport';editing.teleport={destinations:teleportDraft.map(function(p){var out={x:Number(p.x),y:Number(p.y)};if(p.label)out.label=String(p.label);if(p.markerId)out.markerId=String(p.markerId);return out;})};}else{delete editing.type;delete editing.teleport;}editing.popup=editing.popup||{};editing.popup.title=titleField.control.value.trim()||'Без названия';editing.popup.description=descriptionField.control.value;if(isCampCategory(nextCategoryId)){var nextControllingFaction=String(campFactionPreset.control.value||'').trim();if(nextControllingFaction)editing.popup.controllingFaction=nextControllingFaction;else delete editing.popup.controllingFaction;}else{delete editing.popup.controllingFaction;}var nextSignalAudio=String(signalAudioField.control.value||'').trim();if(isSignalCategory(nextCategoryId)){if(nextSignalAudio)editing.popup.audio=nextSignalAudio;else delete editing.popup.audio;delete editing.popup.audioFile;}else{delete editing.popup.audio;delete editing.popup.audioFile;}if(isNoteCategory(nextCategoryId)){var noteId=noteIdForMarker(editing),noteRecord={id:noteId,title:editing.popup.title,sender:{name:noteSenderField.control.value.trim(),image:noteSenderImageField.control.value.trim()},recipient:noteRecipientField.control.value.trim(),date:noteDateField.control.value,time:noteTimeField.control.value,location:noteLocationField.control.value.trim(),text:noteTextField.control.value,image:noteImageField.control.value.trim(),type:'handwritten'},mapNotes=notesList(),noteIndex=mapNotes.findIndex(function(n){return n&&String(n.id)===noteId;});if(noteIndex>=0)mapNotes[noteIndex]=noteRecord;else mapNotes.push(noteRecord);editing.popup.noteId=noteId;}else if(editing.popup.noteId){var previousNoteId=String(editing.popup.noteId),remainingNotes=notesList().filter(function(n){return n&&String(n.id)!==previousNoteId;});data().notes=remainingNotes;delete editing.popup.noteId;}var nextFullDescription=fullDescriptionField.control.value;if(supportsExpandedInventoryDescription(nextCategoryId)&&nextFullDescription.trim())editing.popup.fullDescription=nextFullDescription;else delete editing.popup.fullDescription;var nextTaskMeta=questMetaField.control.value.trim();if(nextTaskMeta)editing.popup.taskMeta=nextTaskMeta;else delete editing.popup.taskMeta;var nextTaskIcon=taskIconField.control.value.trim();if(nextTaskIcon)editing.popup.taskIcon=nextTaskIcon;else delete editing.popup.taskIcon;var nextCode=codeField.control.value.trim(),codeCategoryIds=['code_lock','safes','gun','gun_unique','weapon_attachments','armour','loot_drop','artifact','blueprints'];if(codeCategoryIds.indexOf(nextCategoryId)!==-1){if(nextCode)editing.popup.code=nextCode;else delete editing.popup.code;delete editing.popup.safeCode;}else{delete editing.popup.code;delete editing.popup.safeCode;}var nextImage=imageField.control.value.trim();if(nextImage)editing.popup.image=nextImage;else delete editing.popup.image;var nextLink=linkField.control.value.trim();editing.popup.link=editingLinkWasObject?{url:nextLink,label:editingLinkLabel}:nextLink;if(chosen)editing.categoryId=chosen.id;if(nextCategoryId==='supply_crate'){var nextSupplyProfile=String(supplyProfileField.control.value||'').trim();if(nextSupplyProfile)editing.popup.supplyProfile=nextSupplyProfile;else delete editing.popup.supplyProfile;}else{delete editing.popup.supplyProfile;}if(markerInventoryCategoryIds.indexOf(nextCategoryId)!==-1){
editing.popup.inventory=JSON.parse(JSON.stringify(compactMarkerInventoryDraft()));}if(npcMarker){editing.popup.npc=editing.popup.npc||{};editing.popup.npc.status=npcStatusSelect.value==='dead'?'dead':'alive';if(npcStatusSelect.value==='dead'){editing.popup.npc.corpseInventory=JSON.parse(JSON.stringify(compactMarkerInventoryDraft()));delete editing.popup.inventory;}else{delete editing.popup.npc.corpseInventory;}editing.popup.npc.roles=rolePreset.control.value?[rolePreset.control.value]:npcRolesField.control.value.split(',').map(function(x){return x.trim();}).filter(Boolean);editing.popup.npc.location=locationPreset.control.value||npcLocationField.control.value.trim();editing.popup.npc.affiliation=affiliationPreset.control.value||npcAffiliationField.control.value.trim();delete editing.popup.npc.affiliationIcon;collectNpcServiceDraft(editing.popup.npc,nextCategoryId);var npcHasInventory=Object.keys(npcInventory||{}).some(function(k){return Array.isArray(npcInventory[k])&&npcInventory[k].length;});if(Array.isArray(editing.popup.npc.inventoryItems))editing.popup.npc.inventoryItems=editing.popup.npc.inventoryItems.map(function(item){return compactItemReference(item,'marker');}).filter(Boolean);if(isTraderCategory(nextCategoryId)||isQuestGiver(nextCategoryId)||npcHasInventory){editing.popup.npc.inventory=npcInventory;delete editing.popup.inventory;}else{delete editing.popup.npc.inventory;delete editing.popup.inventory;}if(isQuestGiver(nextCategoryId)||npcQuests.length){editing.popup.npc.quests=npcQuests;}else if(!npcQuests.length){delete editing.popup.npc.quests;}}else{delete editing.popup.npc;}var x=Number(xField.control.value),y=Number(yField.control.value),bounds=data().mapBounds||[[0,0],[1,1]];if(isFinite(x)&&isFinite(y))editing.position=[Math.max(0,Math.min(Number(bounds[1][0]),x)),Math.max(0,Math.min(Number(bounds[1][1]),y))];syncCampAreaToMarker(editing);setDirty('Изменения метки применены');ctx.render();editing=null;inspector.hidden=true;closeCharacterManager();});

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
    if(teleportLinkMode){if(e.target.closest('.hcm-editor-panel,.hcm-marker-inspector,.hcm-area-inspector,.hcm-category-manager,.hcm-icon-picker-backdrop,.hcm-icon-picker,.hcm-map-controls,.hcm-editor-launcher,button,input,textarea,select,a'))return;var teleportPoint=ctx.mapPointFromClient(e.clientX,e.clientY),under=e.target.closest('.hcm-pin'),underMarker=under&&(under.__hcmMarker||markers().find(function(m){return String(m.id)===String(under.dataset.markerId);}));e.preventDefault();e.stopPropagation();addTeleportPoint(underMarker?underMarker.position:teleportPoint,underMarker||null);return;}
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
    if(state.enabled&&teleportLinkMode&&pin&&e.button===0){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var target=pin.__hcmMarker||markers().find(function(m){return String(m.id)===String(pin.dataset.markerId);});if(target)addTeleportPoint(target.position,target);return;}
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
    state.dragging.group.forEach(function(item){var nx=Math.max(0,Math.min(maxX,item.x+dx)),ny=Math.max(0,Math.min(maxY,item.y+dy)),oldX=Number(item.marker.position[0]),oldY=Number(item.marker.position[1]),moveX=nx-oldX,moveY=ny-oldY;item.marker.position=[nx,ny];campAreas().forEach(function(a){if(String(a.markerId)===String(item.marker.id)){if(Array.isArray(a.points))a.points=a.points.map(function(pt){return [Number(pt[0])+moveX,Number(pt[1])+moveY];});a.cx=(Number(a.cx)||oldX)+moveX;a.cy=(Number(a.cy)||oldY)+moveY;}});var node=pinLayer.querySelector('.hcm-pin[data-marker-id="'+String(item.marker.id).replace(/"/g,'\\"')+'"]');if(node){node.dataset.mapX=String(nx);node.dataset.mapY=String(ny);
        /* Keep the Stage 12 normalized-position cache in sync with editor drag. */
        node.__hcmMapPositionValid=isFinite(nx)&&isFinite(ny);
        node.__hcmMapXRatio=node.__hcmMapPositionValid?nx/maxX:0;
        node.__hcmMapYRatio=node.__hcmMapPositionValid?ny/maxY:0;}});
    ctx.updateMarkerPositions();if(ctx.renderCampAreas)ctx.renderCampAreas();
    xField.control.value=String(state.dragging.marker.position[0].toFixed(2));
    yField.control.value=String(state.dragging.marker.position[1].toFixed(2));
  }
  document.addEventListener('pointermove',moveMarkerDrag,true);
  /* Pointerdown is used for dragging and calls preventDefault(). In several browsers
     that suppresses the subsequent native click, so marker inspection must be opened
     from pointerup instead of relying on click alone. */
  pinLayer.addEventListener('click',function(e){
    if(teleportLinkMode){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return;}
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
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&teleportLinkMode){e.preventDefault();stopTeleportLink(true);return;}if(e.key==='Escape'&&!characterManager.hidden){closeCharacterManager();return;}if(e.key==='Escape'&&!iconPickerBackdrop.hidden){closeIconPicker(true);return;}if(e.key==='Escape'&&(areaDrawing||circleMode||campAreaMode)){stopAreaDrawing();status.textContent='Создание области отменено';return;}if(!state.enabled||(e.target&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))))return;if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='z'){e.preventDefault();undoAction();}else if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='y'){e.preventDefault();redoAction();}else if((e.key==='Delete'||e.key==='Backspace')&&state.multiSelect&&selectedMarkers().length){e.preventDefault();bulkDelete.click();}});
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
function boot(rootHint){
  if(!window.XRMPEHCMEditorModuleRequested)return;
  addStyles(function(){
    var roots=rootHint?[rootHint]:document.querySelectorAll(EDITOR_ROOT);
    roots.forEach(function(root){
      if(!root||!root.__hcmEditorContext||root.__hcmEditorAttached)return;
      try{attach(root);}catch(err){root.__hcmEditorAttached=false;if(window.console)console.error('XRMPE editor attach failed:',err);}
    });
  });
}
/* Find only newly inserted map roots that already expose an editor context.
   Descendant mutations inside an existing map are deliberately ignored. */
function collectReadyEditorRoots(node,found){
  if(!node||node.nodeType!==1)return;
  if(node.matches&&node.matches(EDITOR_ROOT)&&node.__hcmEditorContext&&!node.__hcmEditorAttached){found.push(node);return;}
  if(!node.querySelectorAll)return;
  var candidates=node.querySelectorAll(EDITOR_ROOT);
  for(var i=0;i<candidates.length;i++){
    var root=candidates[i];
    if(window.XRMPEHCMEditorModuleRequested&&root.__hcmEditorContext&&!root.__hcmEditorAttached)found.push(root);
  }
}
/* Map.js and this module can arrive in either order on Fandom. The explicit
   context-ready event handles roots whose context is published after insertion. */
window.addEventListener('xrmpe:hcm-editor-context-ready',function(e){
  var root=e&&e.detail&&e.detail.root;
  if(window.XRMPEHCMEditorModuleRequested&&root&&root.__hcmEditorContext&&!root.__hcmEditorAttached)boot(root);
});
if(window.MutationObserver&&!window.__xrmpeEditorObserver){
  window.__xrmpeEditorObserver=new MutationObserver(function(records){
    var roots=[],seen=[];
    records.forEach(function(record){
      for(var i=0;i<record.addedNodes.length;i++)collectReadyEditorRoots(record.addedNodes[i],roots);
    });
    roots=roots.filter(function(root){if(seen.indexOf(root)!==-1)return false;seen.push(root);return true;});
    roots.forEach(function(root){boot(root);});
  });
  window.__xrmpeEditorObserver.observe(document.documentElement,{childList:true,subtree:true});
}
if(window.XRMPEHCMEditorModuleRequested){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();}
})();