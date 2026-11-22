/* Any JavaScript here will be loaded for all users on every page load. */

/* DRAFT for Fandom staff review. Verify the HTTPS host before enabling. */
/* Suggested page: MediaWiki:Common.js, after staff enables JS; submit for review. */
(function (mw) {
  'use strict';
  if (!mw || !mw.hook) return;
  var labUrl = 'https://lab.nevadie.dev/?embed=1';
  mw.hook('wikipage.content').add(function ($content) {
    $content.find('.gravhounds-lab-embed').addBack('.gravhounds-lab-embed').each(function () {
      if (this.querySelector('iframe')) return;
      var frame = document.createElement('iframe');
      frame.src = labUrl;
      frame.title = 'Interactive GRAVHOUNDS Research Lab';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
      frame.style.width = '100%';
      frame.style.height = '1000px';
      frame.style.border = '0';
      frame.style.display = 'block';
      frame.style.backgroundColor = '#04110f';
      this.appendChild(frame);
    });
  });
}(window.mw));