/* Any JavaScript here will be loaded for all users on every page load. */


window.ajaxRefresh = 30000;
window.AjaxRCRefreshText = 'Auto-refresh';
window.AjaxRCRefreshHoverText = 'Automatically refresh the page';
window.ajaxPages = [
    "Special:Watchlist",
    "Special:Allpages",
    "Special:Log",
    "Special:Contributions",
];


/* The following makes MediaWiki:Common.js/uploadform.js work */


if (['MultipleUpload', 'Upload'].indexOf(mw.config.get('wgCanonicalSpecialPageName')) > -1) {
        importScript('MediaWiki:Common.js/uploadform.js');
    }
/* prevents existing tags from being hidden */
(window.dev = window.dev || {}).profileTags = { noHideTags: true };
$(function () {
    var $title = $('#mw-page-title-main');
    if ($title.length === 0) return;
    var maxWidth = 360;
    var fontSize = 36;
    $title.css({
        'white-space': 'nowrap',
        'overflow': 'hidden',
        'display': 'inline-block',
        'max-width': maxWidth + 'px',
    });
    function shrinkTitle() {
        while ($title.outerWidth() > maxWidth && fontSize > 12) {
            fontSize--;
            $title.css('font-size', fontSize + 'px');
        }
    }
    // Wait a bit to ensure rendering is complete
    setTimeout(shrinkTitle, 0);
});

/* Removed underline under references, so its more visible for visually impaired users  */

$(document).ready(function () {
    $("sup.reference a").each(function () {
        $(this).css({
            "text-decoration": "none",
            "border-bottom": "none",
            "box-shadow": "none",
            "background-image": "none"
        });
    });
});

/* Fixes conitnuity tag sometimes going into the title, why the hell does this doesnt work in CSS, nothing work in CSS >:/ */

(function () {
    var mediaQuery = window.matchMedia('(max-width: 959px)');
    var box = document.getElementById('ma-article-type');

    function handleMediaChange(e) {
        if (!box) return;
        if (e.matches) {
            box.style.setProperty('display', 'none', 'important');
        } else {
            box.style.removeProperty('display');
        }
    }

    if (box) {
        // Initial check
        handleMediaChange(mediaQuery);
        // Listen for future changes
        mediaQuery.addListener(handleMediaChange);
    }
})();

/* Auto-expand the page content, this is mainly accessibility feature, as the standard Fandom view is just too small for some people, and, to lesser degree, done to make the titles fit better */

mw.loader.using('mediawiki.util').then(function () {
    $(function () {
        var tries = 0;
        var timer = setInterval(function () {
            var btn = document.querySelector('.content-size-toggle');
            if (btn) {
                clearInterval(timer);
                if (btn.getAttribute('aria-label') === 'Expand') {
                    btn.click();
                }
            } else if (++tries > 20) {
                clearInterval(timer);
            }
        }, 250);
    });
});