(function (window, $, mw) {
    'use strict';

    var loaded = {};
    var loadingPromises = {};

    function rawPageUrl(pageName, ctype) {
        var script = (mw && mw.util && mw.util.wikiScript) ? mw.util.wikiScript() : '/index.php';
        return script + '?title=' + encodeURIComponent(pageName) + '&action=raw&ctype=' + encodeURIComponent(ctype);
    }

    function loadScriptOnce(pageName) {
        if (loaded[pageName]) {
            return loadingPromises[pageName] || $.Deferred().resolve().promise();
        }
        loaded[pageName] = true;
        if (mw && mw.loader && typeof mw.loader.getScript === 'function') {
            var promise = mw.loader.getScript(rawPageUrl(pageName, 'text/javascript'));
            if (promise && typeof promise.fail === 'function') {
                promise.fail(function () {
                    loaded[pageName] = false;
                    delete loadingPromises[pageName];
                });
            }
            loadingPromises[pageName] = promise;
            return promise;
        }
        importScript(pageName);
        loadingPromises[pageName] = $.Deferred().resolve().promise();
        return loadingPromises[pageName];
    }

    function loadStyleOnce(pageName) {
        if (loaded[pageName]) return;
        loaded[pageName] = true;
        importStylesheet(pageName);
    }

    function hasAny($scope, selector) {
        return $scope.find(selector).addBack(selector).length > 0;
    }

    function loadMatchingAssets($root) {
        var $scope = ($root && $root.length) ? $root : $(document);

        if (hasAny($scope, '.pb-copy-pill')) {
            loadScriptOnce('MediaWiki:Codes.js');
        }
        if (hasAny($scope, '.utdx-tabber-wrapper')) {
            loadScriptOnce('MediaWiki:Cosmetics.js');
        }
        if (hasAny($scope, '.ao-expand-btn, .ao-item-card, .ao-items-browser, .utdx-units-browser')) {
            loadScriptOnce('MediaWiki:Filters.js');
        }
        if (hasAny($scope, '#utdx-stats-calculator, .utdx-stats-calculator')) {
            loadStyleOnce('MediaWiki:Gadget-StatsCalculator.css');
            loadScriptOnce('MediaWiki:Gadget-StatsCalculatorData.js').always(function () {
                loadScriptOnce('MediaWiki:Gadget-StatsCalculator.js');
            });
        }
    }

    function getDefaultScope() {
        var $mwContent = $('#mw-content-text');
        return $mwContent.length ? $mwContent : $(document);
    }

    if (mw && mw.hook) {
        mw.hook('wikipage.content').add(loadMatchingAssets);
    }
    $(function () {
        loadMatchingAssets(getDefaultScope());
    });
}(window, jQuery, mediaWiki));