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

//-----------------LINKPREVIEW--------------------
window.pPreview = $.extend(true, window.pPreview, {RegExp: (window.pPreview || {}).RegExp || {},});
window.pPreview.defimage = 'https://static.wikia.nocookie.net/creatures-of-agartha-official/images/e/e6/Site-logo.png/revision/latest?cb=20260509150007';
window.pPreview.noimage = 'https://static.wikia.nocookie.net/creatures-of-agartha-official/images/e/e6/Site-logo.png/revision/latest?cb=20260509150007';
window.pPreview.clickToNavigate = true;
window.pPreview.mline = 3;
window.pPreview.centerShortText = 75;
window.pPreview.RegExp.prep = [/<div\b[^>]*>[\s\S]*?<\/div>/gi];
window.pPreview.RegExp.ilinks = [/File(:|%3A)/i,/Category(:|%3A)/i];
window.pPreview.wholepage = true;
window.pPreview.delay = 200;
window.pPreview.throttle = 50;
window.pPreview.prefetch = true;