(function () {
    'use strict';

    var BADGE_CLASS = 'sw-edit-rank-badge';
    var hasQueried = false;

    // Ordered highest to lowest so the first match is the single displayed rank
    var RANKS = [
        { min: 5000, title: 'First Sea Lord',       bg: '#a31621', border: '#c92a35' },
        { min: 3000, title: 'Admiral of the Fleet', bg: 'linear-gradient(180deg, #d49b1a 0%, #9c6a00 100%)', border: '#f2c94c' },
        { min: 2000, title: 'Grand Admiral',        bg: '#c48b06', border: '#d9a426' },
        { min: 1500, title: 'Admiral',              bg: '#ad7c0e', border: '#ad7c0e' },
        { min: 1000, title: 'Rear Admiral',         bg: '#946b14', border: '#946b14' },
        { min: 750,  title: 'Commodore',            bg: '#7e8d9b', border: '#7e8d9b' },
        { min: 500,  title: 'Captain',              bg: '#6a7885', border: '#6a7885' },
        { min: 300,  title: 'First Mate',           bg: '#54606b', border: '#54606b' },
        { min: 150,  title: 'Navigator',            bg: '#ad5d24', border: '#ad5d24' },
        { min: 50,   title: 'Sailor',               bg: '#8c4f27', border: '#8c4f27' },
        { min: 10,   title: 'Deckhand',             bg: '#6b442a', border: '#6b442a' }
    ];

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

    function getRankInfo(editCount) {
        for (var i = 0; i < RANKS.length; i++) {
            if (editCount >= RANKS[i].min) {
                return {
                    current: RANKS[i],
                    next: i > 0 ? RANKS[i - 1] : null
                };
            }
        }
        return null;
    }

    function buildTooltip(rankInfo, editCount) {
        var current = rankInfo.current;
        var next = rankInfo.next;
        var formattedCount = editCount.toLocaleString();
        var formattedMin = current.min.toLocaleString();

        var text = current.title + ' (' + formattedMin + '+ edits) | ' + formattedCount + ' total edits';
        if (next) {
            var remaining = (next.min - editCount).toLocaleString();
            text += ' (' + remaining + ' until ' + next.title + ')';
        } else {
            text += ' (Highest Rank)';
        }
        return text;
    }

    function createBadgeElement(rankInfo, editCount, tagClassName, useStandaloneStyles) {
        var current = rankInfo.current;
        var badge = document.createElement('span');
        badge.className = (tagClassName || 'user-identity-header__tag') + ' ' + BADGE_CLASS;
        badge.textContent = current.title;
        badge.setAttribute('title', buildTooltip(rankInfo, editCount));

        var bgRule = current.bg.indexOf('gradient') !== -1
            ? 'background: ' + current.bg + ' !important; '
            : 'background-color: ' + current.bg + ' !important; ';

        if (useStandaloneStyles) {
            badge.setAttribute(
                'style',
                bgRule +
                'color: #ffffff !important; ' +
                'border: 1px solid ' + current.border + ' !important; ' +
                'border-radius: 3px; ' +
                'display: inline-block; ' +
                'padding: 4px 10px; ' +
                'margin-top: 6px; ' +
                'font-size: 12px; ' +
                'font-weight: 700; ' +
                'line-height: 1.25; ' +
                'text-shadow: 0 1px 1px rgba(0, 0, 0, 0.25); ' +
                'cursor: default;'
            );
        } else {
            badge.setAttribute(
                'style',
                bgRule +
                'color: #ffffff !important; ' +
                'border-color: ' + current.border + ' !important; ' +
                'text-shadow: 0 1px 1px rgba(0, 0, 0, 0.25); ' +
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

    function mountBadge(rankInfo, editCount, attemptsLeft) {
        if (document.querySelector('.' + BADGE_CLASS)) {
            return;
        }

        var attrs =
            document.querySelector('#userProfileApp .user-identity-header__attributes') ||
            document.querySelector('.user-identity-header__attributes');

        if (attrs) {
            var existingTags = attrs.querySelectorAll('.user-identity-header__tag, span[class*="tag"], span[class*="badge"], span[class*="group"]');
            var lastTag = existingTags.length ? existingTags[existingTags.length - 1] : null;
            var badge = createBadgeElement(rankInfo, editCount, lastTag ? lastTag.className : 'user-identity-header__tag', false);

            if (lastTag && lastTag.parentNode) {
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
                mountBadge(rankInfo, editCount, attemptsLeft - 1);
            }, 250);
            return;
        }

        var fallback =
            document.querySelector('.page-header__main') ||
            document.querySelector('#mw-content-text');

        if (fallback) {
            var fallbackBadge = createBadgeElement(rankInfo, editCount, 'user-identity-header__tag', true);
            if (fallback.id === 'mw-content-text') {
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
                list: 'users',
                ususers: username,
                usprop: 'editcount'
            }).done(function (data) {
                var users = (data && data.query && data.query.users) || [];
                if (!users.length || users[0].missing !== undefined || typeof users[0].editcount !== 'number') {
                    return;
                }

                var editCount = users[0].editcount;
                var rankInfo = getRankInfo(editCount);
                if (rankInfo) {
                    mountBadge(rankInfo, editCount, 12);
                }
            });
        });
    }

    $(run);
    mw.hook('wikipage.content').add(run);
})();