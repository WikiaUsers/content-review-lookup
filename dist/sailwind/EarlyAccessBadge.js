(function () {
    'use strict';

    var LAUNCH_CUTOFF_MS = Date.parse('2026-12-06T00:00:00Z');
    var BADGE_CLASS = 'sw-ea-auto-badge';
    var RANK_BADGE_CLASS = 'sw-edit-rank-badge';
    var hasQueried = false;

    function getTargetUsername() {
        var ns = mw.config.get('wgNamespaceNumber');
        var special = mw.config.get('wgCanonicalSpecialPageName');
        var isProfileContext =
            ns === 2 ||      // User
            ns === 3 ||      // User talk
            ns === 500 ||    // User blog
            ns === 1200 ||   // Message Wall
            special === 'Contributions';

        if (!isProfileContext) {
            return null;
        }

        var relevant = mw.config.get('wgRelevantUserName');
        if (relevant) {
            return relevant;
        }

        var title = mw.config.get('wgTitle') || '';
        if (ns === 2 || ns === 3 || ns === 500 || ns === 1200) {
            return title.split('/')[0] || null;
        }

        if (special === 'Contributions') {
            var parts = title.split('/');
            if (parts.length > 1 && parts[1]) {
                return parts[1];
            }
            var input = document.querySelector('input[name="target"]');
            return input && input.value ? input.value.trim() : null;
        }

        return null;
    }

    function createBadgeElement(tagClassName, useStandaloneStyles) {
        var badge = document.createElement('span');
        badge.className = (tagClassName || 'user-identity-header__tag') + ' ' + BADGE_CLASS;
        badge.textContent = 'Early Access Editor';
        badge.setAttribute('title', 'Contributed to the Sailwind Wiki prior to Version 1.0 (December 6, 2026)');

        if (useStandaloneStyles) {
            badge.setAttribute(
                'style',
                'background-color: #1e6091 !important; ' +
                'color: #ffffff !important; ' +
                'border: none !important; ' +
                'border-radius: 3px; ' +
                'display: inline-block; ' +
                'padding: 4px 10px; ' +
                'margin-top: 6px; ' +
                'font-size: 12px; ' +
                'font-weight: 700; ' +
                'line-height: 1.25; ' +
                'cursor: default;'
            );
        } else {
            badge.setAttribute(
                'style',
                'background-color: #1e6091 !important; ' +
                'color: #ffffff !important; ' +
                'border-color: #1e6091 !important; ' +
                'cursor: default;'
            );
        }

        return badge;
    }

    function ensureNativeTagStyling(badge, parentEl) {
        var style = window.getComputedStyle(badge);
        var parentStyle = parentEl ? window.getComputedStyle(parentEl) : null;

        if (parseFloat(style.borderRadius) === 0 && parseFloat(style.paddingLeft) === 0) {
            badge.style.display = 'inline-block';
            badge.style.padding = '4px 10px';
            badge.style.borderRadius = '3px';
            badge.style.fontSize = '12px';
            badge.style.fontWeight = '700';
            badge.style.lineHeight = '1.25';
            badge.style.verticalAlign = 'super';
        }

        var marginLeft = parseFloat(style.marginLeft) || 0;
        var colGap = parentStyle ? (parseFloat(parentStyle.columnGap) || parseFloat(parentStyle.gap) || 0) : 0;
        if (marginLeft === 0 && colGap === 0) {
            badge.style.marginLeft = '6px';
        }
    }

    function mountBadge(attemptsLeft) {
        if (document.querySelector('.' + BADGE_CLASS)) {
            return;
        }

        var attrs =
            document.querySelector('#userProfileApp .user-identity-header__attributes') ||
            document.querySelector('.user-identity-header__attributes');

        if (attrs) {
            var rankBadge = attrs.querySelector('.' + RANK_BADGE_CLASS);
            var existingTags = attrs.querySelectorAll('.user-identity-header__tag, span[class*="tag"], span[class*="badge"], span[class*="group"]');
            var templateTag = existingTags.length ? existingTags[0] : null;
            var baseClass = templateTag
                ? templateTag.className.replace(RANK_BADGE_CLASS, '').trim()
                : 'user-identity-header__tag';

            var badge = createBadgeElement(baseClass, false);

            // If Edit Rank already loaded, always insert Early Access directly before it
            if (rankBadge && rankBadge.parentNode) {
                rankBadge.parentNode.insertBefore(badge, rankBadge);
                ensureNativeTagStyling(badge, rankBadge.parentNode);
            } else if (existingTags.length) {
                var lastTag = existingTags[existingTags.length - 1];
                lastTag.parentNode.insertBefore(badge, lastTag.nextSibling);
                ensureNativeTagStyling(badge, lastTag.parentNode);
            } else {
                attrs.appendChild(badge);
                ensureNativeTagStyling(badge, attrs);
            }
            return;
        }

        var ns = mw.config.get('wgNamespaceNumber');
        var isUserMastheadPage = ns === 2 || ns === 3 || ns === 500 || ns === 1200;
        if (isUserMastheadPage && attemptsLeft > 0) {
            setTimeout(function () {
                mountBadge(attemptsLeft - 1);
            }, 250);
            return;
        }

        var fallback =
            document.querySelector('.page-header__main') ||
            document.querySelector('#mw-content-text');

        if (fallback) {
            var fallbackBadge = createBadgeElement('user-identity-header__tag', true);
            var fallbackRank = fallback.querySelector('.' + RANK_BADGE_CLASS);
            if (fallbackRank && fallbackRank.parentNode) {
                fallbackRank.parentNode.insertBefore(fallbackBadge, fallbackRank);
            } else if (fallback.id === 'mw-content-text') {
                fallback.insertBefore(fallbackBadge, fallback.firstChild);
            } else {
                fallback.appendChild(fallbackBadge);
            }
        }
    }

    function run() {
        if (hasQueried || document.querySelector('.' + BADGE_CLASS)) {
            return;
        }

        var username = getTargetUsername();
        if (!username) {
            return;
        }

        hasQueried = true;

        mw.loader.using('mediawiki.api').done(function () {
            var api = new mw.Api();
            api.get({
                action: 'query',
                list: 'usercontribs',
                ucuser: username,
                ucdir: 'newer',
                uclimit: 1,
                ucprop: 'timestamp'
            }).done(function (data) {
                var contribs = (data && data.query && data.query.usercontribs) || [];
                if (!contribs.length || !contribs[0].timestamp) {
                    return;
                }

                var firstEditMs = Date.parse(contribs[0].timestamp);
                if (!isNaN(firstEditMs) && firstEditMs < LAUNCH_CUTOFF_MS) {
                    mountBadge(12);
                }
            });
        });
    }

    $(run);
    mw.hook('wikipage.content').add(run);
})();