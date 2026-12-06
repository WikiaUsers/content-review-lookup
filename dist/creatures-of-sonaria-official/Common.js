importScript('MediaWiki:Common.js/calc.js');
importScript('MediaWiki:Common.js/filter.js');
window.fng = $.extend(window.fng, {
    cicon: {}
});

//------------CategoryIcon Exstension Settings (TEST)-----------------------
//creates settings object
window.fng = $.extend(window.fng, {cicon:{}});
// File extension
window.fng.cicon.ext = '.png';
// Text appeneded to the category name when looking up the file
window.fng.cicon.iappend = 'OCIcon';
// Downscaling (testing)
window.fng.cicon.scale = '/scale-to-width-down/50';
window.fng.cicon.debug = true;

//-----------------TESTING LINKS--------------------
window.pPreview = $.extend(true, window.pPreview, {RegExp: (window.pPreview || {}).RegExp || {},});
window.pPreview.debug = true;