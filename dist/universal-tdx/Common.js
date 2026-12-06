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

    function initMasterUpgrades($scope) {
        $scope.find('.utdx-master-upgrades').addBack('.utdx-master-upgrades').each(function () {
            var root = this;
            if (root.getAttribute('data-utdx-up-init') === '1') return;
            root.setAttribute('data-utdx-up-init', '1');

            function setUpgrade(level, rulerMode) {
                root.classList.add('utdx-js-upgrades');
                root.setAttribute('data-utdx-up', String(level));
                if (rulerMode) {
                    root.setAttribute('data-utdx-ruler', rulerMode);
                } else if (!root.getAttribute('data-utdx-ruler')) {
                    root.setAttribute('data-utdx-ruler', 'base');
                }

                var contents = root.querySelectorAll(':scope > .utdx-up-content');
                for (var i = 0; i < contents.length; i++) {
                    contents[i].classList.toggle('utdx-js-active', contents[i].classList.contains('utdx-up-content-' + level));
                }

                var tabs = root.querySelectorAll(':scope > .wds-tabs__wrapper > .wds-tabs > .wds-tabs__tab');
                for (var j = 0; j < tabs.length; j++) {
                    tabs[j].classList.toggle('utdx-js-active', tabs[j].classList.contains('utdx-tab-' + level));
                }
            }

            $(root).on('click', 'a[href^="#tg-up-"]', function (e) {
                var href = this.getAttribute('href') || '';
                var m = href.match(/^#tg-up-(\d+)-(base|buff)$/);
                if (!m) return;
                e.preventDefault();
                e.stopPropagation();
                if (window.location.hash && /^#tg-up-/.test(window.location.hash) && window.history && window.history.replaceState) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                }
                setUpgrade(m[1], m[2]);
            });
        });
    }

    function loadMatchingAssets($root) {
        var $scope = ($root && $root.length) ? $root : $(document);

        if (hasAny($scope, '.utdx-master-upgrades')) {
            initMasterUpgrades($scope);
        }

        if (hasAny($scope, '.pb-copy-pill')) {
            loadScriptOnce('MediaWiki:Codes.js');
        }
        if (hasAny($scope, '.utdx-tabber-wrapper')) {
            loadScriptOnce('MediaWiki:Cosmetics.js');
        }
        if (hasAny($scope, '.ao-expand-btn, .ao-item-card, .ao-items-browser, .utdx-units-browser, .tl-wrap, .tl-tile')) {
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