/**
 * Sailwind Wiki — Manual Custom Profile Badges (v3)
 * Reads badge definitions from a standard wiki article and mounts
 * matching tags onto user profile mastheads.
 */
(function ($, mw) {
    'use strict';

    if (window.SailwindCustomBadgesLoaded) {
        return;
    }
    window.SailwindCustomBadgesLoaded = true;
    console.log('[CustomBadges v3] Script initialized');

    var DATA_PAGE = 'Sailwind Wiki:Custom Badges';
    var DEFAULT_BG = '#4a5568';
    var DEFAULT_TEXT = '#ffffff';
    var CONTAINER_SELECTOR = '.user-identity-header__attributes';
    var BADGE_CLASS = 'sailwind-custom-badge';

    function normalizeUsername(raw) {
        if (!raw) {
            return '';
        }
        var cleaned = raw.trim();
        var linkMatch = cleaned.match(/^\[\[\s*(?:User:)?([^|\]]+?)(?:\|[^\]]*)?\s*\]\]$/i);
        if (linkMatch) {
            cleaned = linkMatch[1];
        } else {
            cleaned = cleaned.replace(/^User:/i, '');
        }
        return cleaned.trim().replace(/_/g, ' ').toLowerCase();
    }

    function sanitizeColor(color, fallback) {
        if (!color) {
            return fallback;
        }
        var c = color.trim();
        if (
            /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c) ||
            /^[a-zA-Z]{3,20}$/.test(c) ||
            /^(rgb|hsl)a?\(\s*[\d.%\s,]+\)$/.test(c)
        ) {
            return c;
        }
        return fallback;
    }

    function parseBadgeWikitext(wikitext) {
        var badges = [];
        var stripped = wikitext.replace(/<!--[\s\S]*?-->/g, '');
        var lines = stripped.split(/\r?\n/);

        var current = null;
        var readingUserList = false;

        function commitCurrent() {
            if (current && current.name && current.users.length > 0) {
                badges.push(current);
            }
        }

        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line) {
                continue;
            }

            var headingMatch = line.match(/^={2,3}\s*(.+?)\s*={2,3}$/);
            if (headingMatch) {
                commitCurrent();
                current = {
                    name: headingMatch[1].trim(),
                    color: DEFAULT_BG,
                    textColor: DEFAULT_TEXT,
                    info: '',
                    users: []
                };
                readingUserList = false;
                continue;
            }

            if (!current) {
                continue;
            }

            if (readingUserList && /^[\*\-]{2,}\s*(.+)$/.test(line)) {
                var subUser = normalizeUsername(line.replace(/^[\*\-]+\s*/, ''));
                if (subUser) {
                    current.users.push(subUser);
                }
                continue;
            }

            var fieldMatch = line.match(/^[\*\-]\s*(?:'{2,3})?([^:']+?)(?:'{2,3})?:\s*(?:'{2,3})?(.*)$/);
            if (fieldMatch) {
                var key = fieldMatch[1].trim().toLowerCase();
                var val = fieldMatch[2].trim();

                if (key === 'color' || key === 'colour' || key === 'background') {
                    readingUserList = false;
                    current.color = sanitizeColor(val, DEFAULT_BG);
                } else if (key === 'textcolor' || key === 'text color' || key === 'text') {
                    readingUserList = false;
                    current.textColor = sanitizeColor(val, DEFAULT_TEXT);
                } else if (key === 'info' || key === 'badge info' || key === 'description' || key === 'desc') {
                    readingUserList = false;
                    current.info = val;
                } else if (key === 'user' || key === 'users' || key === 'username' || key === 'usernames') {
                    readingUserList = true;
                    if (val) {
                        var parts = val.split(',');
                        for (var j = 0; j < parts.length; j++) {
                            var norm = normalizeUsername(parts[j]);
                            if (norm) {
                                current.users.push(norm);
                            }
                        }
                    }
                }
            }
        }

        commitCurrent();
        return badges;
    }

    function getTargetUsername() {
        var username = mw.config.get('wgRelevantUserName');
        if (!username) {
            var container = document.querySelector(CONTAINER_SELECTOR);
            var h1 = container ? container.querySelector('h1') : null;
            username = h1 ? h1.textContent.trim() : '';
        }
        return normalizeUsername(username);
    }

    function renderBadges(container, badges) {
        if (!container || !document.body.contains(container)) {
            return false;
        }
        if (container.querySelector('.' + BADGE_CLASS)) {
            return false;
        }

        var fragment = document.createDocumentFragment();

        for (var i = 0; i < badges.length; i++) {
            var badge = badges[i];
            var tag = document.createElement('span');
            tag.className = 'user-identity-header__tag ' + BADGE_CLASS;
            tag.textContent = badge.name;
            tag.style.backgroundColor = badge.color;
            tag.style.color = badge.textColor;

            if (badge.info) {
                tag.title = badge.info;
            }

            fragment.appendChild(tag);
        }

        container.appendChild(fragment);
        return true;
    }

    function mountPersistently(userBadges) {
        var remounts = 0;
        var maxRemounts = 25;
        var debounceTimer = null;
        var observer = null;

        function ensureMounted() {
            var liveContainer = document.querySelector(CONTAINER_SELECTOR);
            if (!liveContainer || liveContainer.querySelector('.' + BADGE_CLASS)) {
                return;
            }
            if (remounts >= maxRemounts) {
                console.warn('[CustomBadges v3] Stopped remounting after ' + maxRemounts + ' attempts');
                if (observer) {
                    observer.disconnect();
                }
                return;
            }

            if (renderBadges(liveContainer, userBadges)) {
                remounts++;
                if (remounts > 1) {
                    console.log('[CustomBadges v3] Masthead replaced or wiped; re-mounted badges (' + remounts + ')');
                }
            }
        }

        ensureMounted();

        if (typeof MutationObserver !== 'undefined') {
            var watchRoot = document.querySelector('.main-container') || document.body;
            observer = new MutationObserver(function () {
                if (debounceTimer) {
                    return;
                }
                debounceTimer = setTimeout(function () {
                    debounceTimer = null;
                    ensureMounted();
                }, 80);
            });
            observer.observe(watchRoot, { childList: true, subtree: true });
        }

        $(window).on('load', ensureMounted);
    }

    function waitForUsername(callback) {
        var username = getTargetUsername();
        if (username) {
            callback(username);
            return;
        }

        var ns = mw.config.get('wgNamespaceNumber');
        var isProfileArea = ns === 2 || ns === 3 || ns === 500 || ns === 1200 ||
            mw.config.get('wgCanonicalSpecialPageName') === 'Contributions';
        if (!isProfileArea) {
            return;
        }

        var attempts = 0;
        var timer = setInterval(function () {
            attempts++;
            var found = getTargetUsername();
            if (found) {
                clearInterval(timer);
                callback(found);
            } else if (attempts >= 30) {
                clearInterval(timer);
                console.warn('[CustomBadges v3] Timed out waiting for profile username');
            }
        }, 200);
    }

    function init() {
        waitForUsername(function (targetUsername) {
            mw.loader.using('mediawiki.api').done(function () {
                var api = new mw.Api();
                api.get({
                    action: 'query',
                    prop: 'revisions',
                    titles: DATA_PAGE,
                    rvprop: 'content',
                    rvslots: 'main',
                    formatversion: 2
                }).done(function (data) {
                    var pages = data && data.query && data.query.pages;
                    if (!pages || !pages.length || pages[0].missing) {
                        console.warn('[CustomBadges v3] Page not found:', DATA_PAGE);
                        return;
                    }

                    var revisions = pages[0].revisions;
                    var content = revisions && revisions[0] && (
                        (revisions[0].slots && revisions[0].slots.main && revisions[0].slots.main.content) ||
                        revisions[0].content
                    );
                    if (!content) {
                        console.warn('[CustomBadges v3] Empty content on:', DATA_PAGE);
                        return;
                    }

                    var allBadges = parseBadgeWikitext(content);
                    var userBadges = [];

                    for (var i = 0; i < allBadges.length; i++) {
                        if (allBadges[i].users.indexOf(targetUsername) !== -1) {
                            userBadges.push(allBadges[i]);
                        }
                    }

                    console.log('[CustomBadges v3] Parsed:', allBadges.length, '| Matched for', targetUsername + ':', userBadges.length);

                    if (userBadges.length > 0) {
                        mountPersistently(userBadges);
                    }
                }).fail(function (code, err) {
                    console.error('[CustomBadges v3] API error:', code, err);
                });
            });
        });
    }

    $(init);
}(jQuery, mediaWiki));