/*
 * Name: WhoVoted
 * Author: !Davin012613
 * Description: Hovering over either "+1" or "-1" will show a list of people who upvoted or downvoted depending on which number you clicked on.
 */
mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
    'use strict';

    if (window.ejtRatingVoterMenuLoaded) {
        return;
    }
    window.ejtRatingVoterMenuLoaded = true;

    const config = $.extend({
        ledgerTitle: 'Project:Ratings',
        shard: false
    }, window.RatingSystemConfig);

    const pageName = mw.config.get('wgPageName');
    const api = new mw.Api();

    const BUTTONS = '.ejt-up-btn, .ejt-down-btn';
    const MENU_ID = 'ejt-voter-menu';
    const CACHE_DURATION = 15000;
    const HIDE_DELAY = 250;

    const STYLES = `
        .ejt-voter-menu {
            position: fixed;
            z-index: 999999;
            display: none;
            box-sizing: border-box;
            width: 300px;
            max-width: calc(100vw - 20px);
            max-height: 350px;
            overflow-y: auto;
            padding: 12px;
            border: 1px solid var(--theme-border-color, #aaa);
            border-radius: 8px;
            background: var(--theme-page-background-color, #fff);
            color: var(--theme-page-text-color, #222);
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
            font-size: 14px;
            line-height: 1.45;
        }

        .ejt-voter-menu-title {
            margin-bottom: 8px;
            font-size: 15px;
            font-weight: bold;
        }

        .ejt-voter-menu-user {
            padding: 7px 0;
            border-top: 1px solid var(--theme-border-color, #e5e5e5);
            overflow-wrap: anywhere;
        }

        .ejt-voter-menu-reason {
            margin-top: 3px;
            padding-left: 8px;
            opacity: 0.75;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .ejt-voter-menu-empty {
            opacity: 0.75;
        }
    `;

    // Vote lines:    Page_name | User one:1,User two:-1 | score
    // Reason lines:  RatingReason | Page_name | User | reason

    function normalizePage(name) {
        return String(name).trim().replace(/ /g, '_');
    }

    function normalizeUser(name) {
        return String(name).replace(/%2C/gi, ',').trim().replace(/_/g, ' ');
    }

    function parseVote(text) {
        const value = parseInt(text, 10);
        return value === 1 || value === -1 ? value : 0;
    }

    // Must stay identical to RatingSystem's ledgerTitleFor
    function ledgerTitleFor(page) {
        if (!config.shard) {
            return config.ledgerTitle;
        }

        const first = page.charAt(0).toUpperCase();
        let bucket = 'Other';

        if (/[A-Z]/.test(first)) {
            bucket = first;
        } else if (/[0-9]/.test(first)) {
            bucket = '0-9';
        }

        return config.ledgerTitle + '/' + bucket;
    }

    function decodeReason(reason) {
        return String(reason).replace(/&#(x[0-9a-f]+|\d+);/gi, function (match, code) {
            const point = code.charAt(0).toLowerCase() === 'x'
                ? parseInt(code.slice(1), 16)
                : parseInt(code, 10);

            const valid = point > 0 && point <= 0x10FFFF && (point < 0xD800 || point > 0xDFFF);

            return valid ? String.fromCodePoint(point) : match;
        });
    }

    function parseLedger(content) {
        const data = {
            votes: Object.create(null),
            reasons: Object.create(null),
            hasReasons: false,
            error: false
        };

        content.split(/\r?\n/).forEach(function (line) {
            const parts = line.split('|');

            if (parts[0].trim() === 'RatingReason' && parts.length >= 4) {
                data.hasReasons = true;

                if (normalizePage(parts[1]) === pageName) {
                    const text = decodeReason(parts.slice(3).join('|')).trim();

                    if (text) {
                        data.reasons[normalizeUser(parts[2])] = text;
                    }
                }

                return;
            }

            if (parts.length !== 3 || normalizePage(parts[0]) !== pageName) {
                return;
            }

            const voters = parts[1].trim();

            if (voters.indexOf(':') !== -1) {
                voters.split(',').forEach(function (token) {
                    const separator = token.lastIndexOf(':');
                    const user = separator > 0 ? normalizeUser(token.slice(0, separator)) : '';
                    const vote = separator > 0 ? parseVote(token.slice(separator + 1)) : 0;

                    if (user && vote) {
                        data.votes[user] = vote;
                    }
                });
            } else {
                // Legacy single-vote format:  Page | User | 1
                const user = normalizeUser(voters);
                const vote = parseVote(parts[2]);

                if (user && vote) {
                    data.votes[user] = vote;
                }
            }
        });

        return data;
    }

    function request(promise) {
        return new Promise(function (resolve, reject) {
            promise.then(resolve, function (code, result) {
                reject({ code: code, result: result });
            });
        });
    }

    let cache = null;
    let cacheTime = 0;
    let loading = null;
    let generation = 0; // changes when the cache is cleared

    function loadData() {
        if (cache && Date.now() - cacheTime < CACHE_DURATION) {
            return Promise.resolve(cache);
        }

        if (loading) {
            return loading;
        }

        const mine = generation;

        loading = request(api.get({
            action: 'query',
            prop: 'revisions',
            titles: ledgerTitleFor(pageName),
            rvprop: 'content',
            rvslots: 'main',
            formatversion: 2,
            cb: Date.now()
        })).then(function (response) {
            const page = response.query && response.query.pages && response.query.pages[0];
            const revision = page && page.revisions && page.revisions[0];
            const slot = revision && revision.slots && revision.slots.main;

            if (page && page.missing) {
                return parseLedger('');
            }

            if (!slot || typeof slot.content !== 'string') {
                return Promise.reject({ code: 'invalid-response' });
            }

            return parseLedger(slot.content);
        }).then(function (data) {
            if (mine === generation) {
                cache = data;
                cacheTime = Date.now();
            }

            return data;
        }, function (error) {
            console.warn('[WhoVoted] Could not load the ledger:', error);

            return { error: true };
        }).then(function (data) {
            if (mine === generation) {
                loading = null;
            }

            return data;
        });

        return loading;
    }

    let menu = null;
    let hideTimer = null;
    let activeButton = null;
    let activeRequest = 0;

    function getMenu() {
        if (!menu) {
            mw.util.addCSS(STYLES);

            menu = document.createElement('div');
            menu.id = MENU_ID;
            menu.className = 'ejt-voter-menu';
            menu.setAttribute('role', 'tooltip');
            menu.setAttribute('aria-live', 'polite');

            menu.addEventListener('mouseenter', cancelHide);
            menu.addEventListener('mouseleave', scheduleHide);

            document.body.appendChild(menu);
        }

        return menu;
    }

    function isVisible() {
        return Boolean(menu) && menu.style.display === 'block';
    }

    function voteOf(button) {
        return button.classList.contains('ejt-up-btn') ? 1 : -1;
    }

    function cancelHide() {
        if (hideTimer) {
            clearTimeout(hideTimer);
            hideTimer = null;
        }
    }

    function hideMenu() {
        cancelHide();

        if (menu) {
            menu.style.display = 'none';
        }

        if (activeButton) {
            activeButton.removeAttribute('aria-describedby');
            activeButton = null;
        }

        activeRequest++;
    }

    function scheduleHide() {
        cancelHide();
        hideTimer = setTimeout(hideMenu, HIDE_DELAY);
    }

    function positionMenu(button) {
        const rect = button.getBoundingClientRect();
        const margin = 10;
        let left = rect.left;
        let top = rect.bottom + 6;

        if (left + menu.offsetWidth > window.innerWidth - margin) {
            left = window.innerWidth - menu.offsetWidth - margin;
        }

        if (top + menu.offsetHeight > window.innerHeight - margin) {
            top = rect.top - menu.offsetHeight - 6;
        }

        menu.style.left = Math.max(left, margin) + 'px';
        menu.style.top = Math.max(top, margin) + 'px';
    }

    function addText(parent, className, text) {
        const element = document.createElement('div');

        element.className = className;
        element.textContent = text;
        parent.appendChild(element);

        return element;
    }

    function clearMenu() {
        while (menu.firstChild) {
            menu.removeChild(menu.firstChild);
        }
    }

    function render(button, data, requestId) {
        if (requestId !== activeRequest || activeButton !== button) {
            return;
        }

        const vote = voteOf(button);

        clearMenu();
        addText(menu, 'ejt-voter-menu-title', vote === 1 ? 'Upvoted by' : 'Downvoted by');

        if (data.error) {
            addText(menu, 'ejt-voter-menu-empty', 'Could not load the rating ledger.');
        } else {
            const voters = Object.keys(data.votes).filter(function (user) {
                return data.votes[user] === vote;
            }).sort(function (a, b) {
                return a.localeCompare(b, undefined, { sensitivity: 'base' });
            });

            if (!voters.length) {
                addText(menu, 'ejt-voter-menu-empty', 'No voters found for this rating.');
            }

            voters.forEach(function (voter) {
                const block = document.createElement('div');

                block.className = 'ejt-voter-menu-user';
                addText(block, '', voter);

                if (data.reasons[voter]) {
                    addText(block, 'ejt-voter-menu-reason', 'Reason: ' + data.reasons[voter]);
                }

                menu.appendChild(block);
            });
        }

        menu.style.display = 'block';
        positionMenu(button);
    }

    function showMenu(button) {
        cancelHide();

        if (button === activeButton && isVisible()) {
            return;
        }

        getMenu();

        if (activeButton) {
            activeButton.removeAttribute('aria-describedby');
        }

        activeButton = button;
        button.setAttribute('aria-describedby', MENU_ID);

        const requestId = ++activeRequest;

        clearMenu();
        addText(menu, 'ejt-voter-menu-title', 'Loading voters…');
        menu.style.display = 'block';
        positionMenu(button);

        loadData().then(function (data) {
            render(button, data, requestId);
        });
    }

    function refresh() {
        generation++;
        cache = null;
        cacheTime = 0;
        loading = null;

        if (activeButton && isVisible()) {
            const button = activeButton;
            const requestId = ++activeRequest;

            loadData().then(function (data) {
                render(button, data, requestId);
            });
        }
    }

    function buttonFrom(node) {
        return node && node.closest ? node.closest(BUTTONS) : null;
    }

    document.addEventListener('mouseover', function (event) {
        const button = buttonFrom(event.target);

        if (button) {
            showMenu(button);
        }
    });

    document.addEventListener('mouseout', function (event) {
        const button = buttonFrom(event.target);

        if (button && buttonFrom(event.relatedTarget) !== button) {
            scheduleHide();
        }
    });

    document.addEventListener('focusin', function (event) {
        const button = buttonFrom(event.target);

        if (button) {
            showMenu(button);
        }
    });

    document.addEventListener('focusout', function (event) {
        if (buttonFrom(event.target)) {
            scheduleHide();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && activeButton) {
            hideMenu();
        }
    });

    mw.hook('RatingSystem.voted').add(refresh);
    window.addEventListener('RatedReasonsSaved', refresh);

    window.ejtRatingVoterMenu = {
        refresh: refresh
    };
});