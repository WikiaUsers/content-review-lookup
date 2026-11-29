/* Any JavaScript here will be loaded for all users on every page load. */

/* LinkPreview (imported in MediaWiki:ImportJS): placeholder for pages without an image */
window.pPreview = $.extend(true, window.pPreview, {RegExp: (window.pPreview || {}).RegExp || {} });
window.pPreview.noimage = 'https://static.wikia.nocookie.net/yuhaku/images/1/1d/No_image.svg/revision/latest?cb=20261127032542';