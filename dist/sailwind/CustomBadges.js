/**
 * Sailwind Wiki — Manual Custom Profile Badges (v2)
 * Reads badge definitions from a standard wiki article and mounts
 * matching tags onto user profile mastheads.
 */
(function ($, mw) {
    'use strict';

    if (window.SailwindCustomBadgesLoaded) {
        return;
    }
    window.SailwindCustomBadgesLoaded = true;
    console.log('[CustomBadges v2] Script initialized');

    var DATA_PAGE = 'Sailwind Wiki:Custom Badges';
    var DEFAULT_BG = '#4a5568';
    var DEFAULT_TEXT = '#ffffff';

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

    function getTargetProfile() {
        var container = document.querySelector('.user-identity-header__attributes');
        if (!container) {
            return null;
        }
        var username = mw.config.get('wgRelevantUserName');
        if (!username) {
            var h1 = container.querySelector('h1');
            username = h1 ? h1.textContent.trim() : '';
        }
        if (!username) {
            return null;
        }
        return {
            container: container,
            username: normalizeUsername(username)
        };
    }

    function waitForTarget(callback) {
        var target = getTargetProfile();
        if (target) {
            callback(target);
            return;
        }

        if (!mw.config.get('wgRelevantUserName')) {
            return;
        }

        var attempts = 0;
        var timer = setInterval(function () {
            attempts++;
            var found = getTargetProfile();
            if (found) {
                clearInterval(timer);
                callback(found);
            } else if (attempts >= 25) {
                clearInterval(timer);
                console.warn('[CustomBadges v2] Timed out waiting for profile masthead');
            }
        }, 200);
    }

   function renderBadges(container, badges) {
        if (container.querySelector('.sailwind-custom-badge')) {
            return;
        }

        var fragment = document.createDocumentFragment();

        for (var i = 0; i < badges.length; i++) {
            var badge = badges[i];
            var tag = document.createElement('span');
            tag.className = 'user-identity-header__tag sailwind-custom-badge';
            tag.textContent = badge.name;
            tag.style.backgroundColor = badge.color;
            tag.style.color = badge.textColor;

            if (badge.info) {
                tag.title = badge.info;
            }

            fragment.appendChild(tag);
        }

        container.appendChild(fragment);
    }

    function mountWithGuard(container, userBadges) {
        var remounts = 0;
        renderBadges(container, userBadges);

        if (typeof MutationObserver !== 'undefined') {
            var observer = new MutationObserver(function () {
                if (!container.querySelector('.sailwind-custom-badge') && remounts < 5) {
                    remounts++;
                    console.log('[CustomBadges v2] Masthead updated; re-mounting badges (' + remounts + ')');
                    renderBadges(container, userBadges);
                }
            });
            observer.observe(container, { childList: true });
            setTimeout(function () {
                observer.disconnect();
            }, 15000);
        }
    }

    function init() {
        waitForTarget(function (target) {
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
                        console.warn('[CustomBadges v2] Page not found:', DATA_PAGE);
                        return;
                    }

                    var revisions = pages[0].revisions;
                    var content = revisions && revisions[0] && (
                        (revisions[0].slots && revisions[0].slots.main && revisions[0].slots.main.content) ||
                        revisions[0].content
                    );
                    if (!content) {
                        console.warn('[CustomBadges v2] Empty content on:', DATA_PAGE);
                        return;
                    }

                    var allBadges = parseBadgeWikitext(content);
                    var userBadges = [];

                    for (var i = 0; i < allBadges.length; i++) {
                        if (allBadges[i].users.indexOf(target.username) !== -1) {
                            userBadges.push(allBadges[i]);
                        }
                    }

                    console.log('[CustomBadges v2] Parsed:', allBadges.length, '| Matched for', target.username + ':', userBadges.length);

                    if (userBadges.length > 0) {
                        mountWithGuard(target.container, userBadges);
                    }
                }).fail(function (code, err) {
                    console.error('[CustomBadges v2] API error:', code, err);
                });
            });
        });
    }

    $(init);
}(jQuery, mediaWiki));