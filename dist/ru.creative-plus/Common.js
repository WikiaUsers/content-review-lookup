
// LinkPreview configuration
window.pPreview = $.extend(true, window.pPreview, {
    RegExp: (window.pPreview || {}).RegExp || {}
});

// General
window.pPreview.csize = 150;
window.pPreview.debug = false;
window.pPreview.apid = false;
window.pPreview.showNoImagePlaceholder = true;
window.pPreview.wholepage = false;
window.pPreview.dock = '#mw-content-text, #article-comments';
window.pPreview.fixContentHook = true;
window.pPreview.pibox = false;

// Hover and interaction
window.pPreview.delay = 250;
window.pPreview.throttle = 100;
window.pPreview.stickyPreview = true;
window.pPreview.stickyDelay = 500;
window.pPreview.clickToNavigate = false;
window.pPreview.resizeDebounce = 150;
window.pPreview.animationDuration = 180;

// Prefetching
window.pPreview.prefetch = true;
window.pPreview.prefetchDelay = 100;
window.pPreview.prefetchMax = 3;
window.pPreview.viewportPrefetch = false;

// Appearance
window.pPreview.mline = 5;
window.pPreview.textAlign = 'left';
window.pPreview.adaptiveLayout = true;
window.pPreview.centerShortText = 80;

window.pPreview.RegExp.noinclude = [
    '.no-linkpreview',
    '.thumbcaption'
];

window.pPreview.noimage = 'https://static.wikia.nocookie.net/creative-plus/images/3/39/Site-community-image/revision/latest?cb=20230420132124&path-prefix=ru';