/**
 * @name CategoriesBarLanguages
 * @auth [[User:ClodaghelmC]]
 * @desc Moves .page-header__languages into .page-header__categories-bar
 */
(function(window, $, mw) {
    'use strict';
    
    if (window.CategoriesBarLanguagesLoaded) return;
    window.CategoriesBarLanguagesLoaded = true;

    /**
     * i18n helper
     * @static
     */
    var i18n = {
        fallback: {
            'page-header-categories-in': 'in',
            'translate-search-more-languages-info': '$1 more {{PLURAL:$1|language|languages}}'
        },

        /**
         * Loads the messages in the user's language.
         * @returns {jQuery.Promise}
         */
        load: function() {
            var self = this,
                names = Object.keys(self.fallback);
            return new mw.Api().loadMessagesIfMissing(names).always(function() {
                // Fill in anything that didn't come back
                names.forEach(function(name) {
                    if (!mw.message(name).exists()) {
                        mw.messages.set(name, self.fallback[name]);
                    }
                });
            });
        },

        /**
         * Fetches wiki messages to match the user's language.
         * @param {string} key
         * @param {string|number} [val]
         * @returns {string}
         */
        msg: function(key, val) {
            return mw.message(key, val).text();
        }
    };

    /**
     * Main object
     * @class categoriesBarLanguages
     */
    var categoriesBarLanguages = {
        /**
         * Initializes the script.
         */
        init: function() {
            var self = this,
                $bar = $('.page-header__categories-bar'),
                $langs = $('.page-header__languages .wds-dropdown');

            // Nothing to do without both elements, or if already moved
            if (!$bar.length || !$langs.length || $langs.hasClass('categories-bar-languages')) {
                return;
            }
            $langs.addClass('categories-bar-languages');

            // Build once messages are ready, falling
            // back to English if loading fails
            i18n.load().always(function() {
                self.build($bar, $langs);
            });
        },

        /**
         * Relabels the dropdown and moves it into the categories bar.
         * @param {jQuery} $bar .page-header__categories-bar
         * @param {jQuery} $langs .page-header__languages
         */
        build: function($bar, $langs) {
            var count = $langs.find('.wds-dropdown__content li').length,
                // produce "in" + "N more languages"
                label = i18n.msg('page-header-categories-in') + ' ' +
                    i18n.msg('translate-search-more-languages-info', count),
                $toggle = $langs.children('.wds-dropdown__toggle'),
                $label = $toggle.children('span').first(),
                // Borrow the categories dropdown look
                catClasses = $bar.find('.wds-dropdown__toggle').first().attr('class') || '';

            // Swap language name for the label.
            if ($label.length) {
                $label.text(label);
            } else {
                $toggle.contents().filter(function() {
                    return this.nodeType === 3 && this.nodeValue.trim();
                }).first().replaceWith(document.createTextNode(label + ' '));
            }

            $toggle.addClass(catClasses);
            $langs.addClass('wds-has-shadow')
                .find('.wds-dropdown__content').addClass('wds-is-left-aligned');

            // Move it next to the categories dropdown and hide original
            $bar.append($langs);
            $('.page-header__languages').hide();
        }
    };

    window.dev = window.dev || {};
    window.dev.categoriesBarLanguages = categoriesBarLanguages;

    mw.loader.using(['mediawiki.api', 'mediawiki.jqueryMsg']).then(function() {
        $(function() {
            categoriesBarLanguages.init();
        });
    });
}(this, jQuery, mediaWiki));