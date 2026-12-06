/* XRMPE SupplyLoader v1.0.0 — lazily loads one Lua-backed map profile. */

(function(global){
  'use strict';
  if(global.XRMPE_SupplyLoader && global.XRMPE_SupplyLoader.version === '1.0.0') return;
  var profiles = [{"id":"df_catacomb","name":"Катакомбы","sourceFile":"df_catacomb.ltx"},{"id":"df_baryer","name":"Барьер","sourceFile":"df_baryer.ltx"},{"id":"df_derevnya","name":"Деревня","sourceFile":"df_derevnya.ltx"},{"id":"df_lesopilka","name":"Лесопилка","sourceFile":"df_lesopilka.ltx"},{"id":"df_polygon","name":"Полигон","sourceFile":"df_polygon.ltx"},{"id":"df_prost_anom","name":"Пространственная аномалия","sourceFile":"df_prost_anom.ltx"}];
  var cache = Object.create(null);
  function api(){
    if(!global.mw || !global.mw.Api) return Promise.reject(new Error('MediaWiki API недоступен'));
    return new global.mw.Api();
  }
  function load(profileId){
    profileId=String(profileId||'').trim();
    if(!profiles.some(function(p){return p.id===profileId;})) return Promise.reject(new Error('Неизвестный профиль снабжения: '+profileId));
    if(cache[profileId]) return cache[profileId];
    cache[profileId]=api().get({
      action:'expandtemplates',
      text:'{{#invoke:Supply|export|'+profileId+'}}',
      prop:'wikitext',
      title:(global.mw.config && global.mw.config.get('wgPageName')) || 'Заглавная страница',
      format:'json',
      formatversion:2
    }).then(function(response){
      var raw=response && response.expandtemplates && (response.expandtemplates.wikitext || response.expandtemplates['*']);
      if(typeof raw!=='string' || !raw.trim()) throw new Error('Модуль Supply не вернул данные профиля '+profileId);
      var data;
      try{data=JSON.parse(raw);}catch(err){throw new Error('Не удалось разобрать JSON профиля '+profileId+': '+err.message);}
      if(data && data.error) throw new Error('Supply: профиль не найден ('+profileId+')');
      if(!data || !Array.isArray(data.waves)) throw new Error('Профиль '+profileId+' имеет неверную структуру');
      return data;
    }).catch(function(err){delete cache[profileId];throw err;});
    return cache[profileId];
  }
  global.XRMPE_SupplyLoader={version:'1.0.0',profiles:profiles.slice(),load:load,clear:function(profileId){if(profileId)delete cache[String(profileId)];else cache=Object.create(null);}};
})(window);