(function ($, mw) {
    'use strict';

    function initCustomBackground($content) {
        var $trigger = $content.find('.hsr-custom-bg-trigger').first();
        if (!$trigger.length) {
            return;
        }

        var fileName = ($trigger.attr('data-bg-file') || '').trim();
        if (!fileName) {
            return;
        }

        var opacity = parseFloat($trigger.attr('data-bg-opacity') || '0.45');
        var position = $trigger.attr('data-bg-position') || 'center top';
        var topDarkness = Math.max(0, Math.min(0.95, 1 - opacity)).toFixed(2);

        new mw.Api().get({
            action: 'query',
            titles: 'File:' + fileName.replace(/^Archivo:|^File:/i, ''),
            prop: 'imageinfo',
            iiprop: 'url'
        }).done(function (data) {
            var pages = data.query && data.query.pages;
            if (!pages) {
                return;
            }
            for (var pageId in pages) {
                if (Object.prototype.hasOwnProperty.call(pages, pageId)) {
                    var info = pages[pageId].imageinfo;
                    if (info && info[0] && info[0].url) {
                        var imgUrl = info[0].url;
                        var bgCss = 'linear-gradient(to bottom, rgba(20,18,20,' + topDarkness + '), rgba(20,18,20,0.92)), url("' + imgUrl + '")';

                        // Reemplazar tanto el fondo de FandomDesktop como el body
                        $('.fandom-community-header__background').css({
                            'background-image': bgCss,
                            'background-size': 'cover',
                            'background-position': position,
                            'background-repeat': 'no-repeat'
                        });

                        $('body.skin-fandomdesktop').css({
                            'background-image': bgCss,
                            'background-size': 'cover',
                            'background-position': position,
                            'background-attachment': 'fixed',
                            'background-repeat': 'no-repeat'
                        });
                        break;
                    }
                }
            }
        });
    }

    mw.hook('wikipage.content').add(initCustomBackground);

}(jQuery, mediaWiki));