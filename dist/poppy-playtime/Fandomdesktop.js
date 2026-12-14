(function () {
  var SCALE = /\/scale-to-width-down\/\d+/;

  function fix(img) {
    var src = img.getAttribute('src');
    if (src && SCALE.test(src)) {
      img.setAttribute('src', src.replace(SCALE, ''));
    }
  }

  function fixAll() {
    document.querySelectorAll('#LightboxModal img').forEach(fix);
  }

  new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var m = mutations[i];
      if (m.type === 'attributes') {
        if (m.target.closest && m.target.closest('#LightboxModal')) fix(m.target);
      } else if (m.addedNodes.length) {
        fixAll();
      }
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src']
  });
})();