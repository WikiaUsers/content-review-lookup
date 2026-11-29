(function (window, $, mw) {
    'use strict';

    function initCosmetics($scope) {
        var $ctx = ($scope && $scope.length) ? $scope : $(document);
        $ctx.find('.utdx-tabber-wrapper').addBack('.utdx-tabber-wrapper').each(function () {
            var $wrapper = $(this);
            var $tabs = $wrapper.find('.utdx-tabs');

            if ($wrapper.find('.utdx-scroll-btn').length === 0) {
                var $leftBtn = $('<button class="utdx-scroll-btn left">‹</button>');
                var $rightBtn = $('<button class="utdx-scroll-btn right">›</button>');

                $wrapper.append($leftBtn, $rightBtn);

                $leftBtn.on('click', function () {
                    if ($tabs.length && $tabs[0].scrollBy) {
                        $tabs[0].scrollBy({ left: -200, behavior: 'smooth' });
                    }
                });

                $rightBtn.on('click', function () {
                    if ($tabs.length && $tabs[0].scrollBy) {
                        $tabs[0].scrollBy({ left: 200, behavior: 'smooth' });
                    }
                });
            }
        });
    }

    if (mw && mw.hook) {
        mw.hook('wikipage.content').add(initCosmetics);
    }
    $(function () {
        var $mwContent = $('#mw-content-text');
        initCosmetics($mwContent.length ? $mwContent : $(document));
    });
}(window, jQuery, window.mediaWiki));