/**
 * MediaWiki:RelationshipMap/main.js
 * Starts the Relationship Map. Runs on every page but does nothing unless the
 * page contains an element with class "relmap" (or id "relmap").
 * The other scripts (utils, storage, ui, panel, textedit, core) are loaded by MediaWiki:ImportJS;
 * this script waits until they are all there, loads the stylesheet from the MediaWiki: namespace and starts the map.
 * Makes no requests to other sites and uses no cookies, local storage or tracking.
 */
(function () {
  'use strict';
  if (window.RelationshipMapLoaded) return;
  window.RelationshipMapLoaded = true;

  $(function () {
    if (!$('.relmap, #relmap').length) return;
    var RM, tries = 0;

    function ready() {
      RM = window.RelMap;
      return !!RM && !!RM.C && !!RM.utils && !!RM.storage && !!RM.ui && !!RM.panel && !!RM.textEditor && !!RM.start;
    }

    function begin() {
      mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
        // The address changes every hour, so an old cached copy of the stylesheet cannot stay
        var stamp = Math.floor(Date.now() / 3600000);
        mw.loader.load(mw.util.getUrl('MediaWiki:RelationshipMap/style.css', { action: 'raw', ctype: 'text/css', cb: stamp }), 'text/css');
        RM.start();
      });
    }

    (function wait() {
      if (ready()) return begin();
      if (++tries > 100) return console.error('[RelationshipMap] Scripts missing: ' + ['C', 'utils', 'storage', 'ui', 'panel', 'textEditor', 'start'].filter(function (k) { return !(window.RelMap && window.RelMap[k]); }).join(', '));
      setTimeout(wait, 100);
    }());
  });
}());