/*
DeleteRatings
Author: !Davin012613
Adds a menu that deletes ratings and reasons from [[RatingSystem]] and [[RatedReasons]].
*/
(function () {
    'use strict';

    if (window.DeleteRatingsLoaded) return;
    window.DeleteRatingsLoaded = true;
    window.DeleteRatingsConfig = Object.assign({
        adminGroups: ['sysop']
    }, window.DeleteRatingsConfig || {});
    var ratingConfig = window.RatingSystemConfig || {};
    var config = {
        ledgerTitle: ratingConfig.ledgerTitle || 'Project:Ratings',
        shard: ratingConfig.shard !== undefined ? ratingConfig.shard : false,
        namespaces: ratingConfig.namespaces || [0],
        minWidth: ratingConfig.minWidth !== undefined ? ratingConfig.minWidth : 768,
        maxRetries: ratingConfig.maxRetries !== undefined ? ratingConfig.maxRetries : 3,
        adminGroups: window.DeleteRatingsConfig.adminGroups
    };

    var api;

    var records = {
        ratings: [],
        reasons: []
    };

    var currentTab = 'ratings';
    var loading = false;
    var deleting = false;

    function isAdmin() {
        var groups = mw.config.get('wgUserGroups') || [];
        var allowedGroups = Array.isArray(config.adminGroups)
            ? config.adminGroups
            : [config.adminGroups];

        return allowedGroups.some(function (group) {
            return groups.indexOf(group) !== -1;
        });
    }

    function displayName(value) {
        return String(value || '').replace(/_/g, ' ');
    }

    function normalizePageName(name) {
        return String(name || '').trim().replace(/ /g, '_');
    }

    function decodeReason(value) {
        return String(value || '').replace(
            /&#(124|126|123|125);/g,
            function (match, code) {
                return String.fromCharCode(Number(code));
            }
        );
    }

    function getLedgerPages() {
        if (!config.shard) {
            return [config.ledgerTitle];
        }

        var buckets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('');
        buckets.push('Other');

        return buckets.map(function (bucket) {
            return config.ledgerTitle + '/' + bucket;
        });
    }

    function getPageContent(title) {
        return api.get({
            action: 'query',
            prop: 'revisions',
            titles: title,
            rvprop: 'content|timestamp',
            rvslots: 'main',
            curtimestamp: true,
            formatversion: 2
        }).then(function (data) {
            var page = data.query.pages[0];
            var revision = page.revisions && page.revisions[0];
            var content = '';

            if (revision && revision.slots && revision.slots.main) {
                content = revision.slots.main.content ||
                    revision.slots.main['*'] || '';
            }

            return {
                title: title,
                exists: !page.missing,
                content: content,
                timestamp: revision ? revision.timestamp : null,
                starttimestamp: data.curtimestamp
            };
        });
    }

    function parseLedger(pageData) {
        var lines = pageData.content.split('\n');
        var currentPage = mw.config.get('wgPageName');

        lines.forEach(function (line) {
            if (!line.trim()) return;

            var parts = line.split('|').map(function (part) {
                return part.trim();
            });

            if (parts[0] === 'RatingReason') {
                if (parts.length < 4) return;

                if (
                    normalizePageName(parts[1]) !==
                    normalizePageName(currentPage)
                ) {
                    return;
                }

                records.reasons.push({
                    ledger: pageData.title,
                    line: line,
                    page: parts[1],
                    user: parts[2],
                    reason: parts.slice(3).join(' | ')
                });

                return;
            }

            if (parts.length < 3) return;

            var pageName = parts[0];

            if (
                !pageName ||
                normalizePageName(pageName) !==
                normalizePageName(currentPage)
            ) {
                return;
            }

            if (
                parts.length === 3 &&
                /^-?\d+$/.test(parts[2]) &&
                parts[1].indexOf(':') === -1
            ) {
                records.ratings.push({
                    ledger: pageData.title,
                    page: pageName,
                    user: parts[1],
                    vote: Number(parts[2]),
                    token: parts[1] + ':' + parts[2],
                    legacy: true,
                    line: line
                });

                return;
            }

            var tokens = parts[1].split(',');

            tokens.forEach(function (token) {
                var separator = token.lastIndexOf(':');

                if (separator === -1) return;

                var user = token.slice(0, separator).trim();
                var vote = Number(token.slice(separator + 1).trim());

                if (!user || ![-1, 1].includes(vote)) return;

                records.ratings.push({
                    ledger: pageData.title,
                    page: pageName,
                    user: user,
                    vote: vote,
                    token: token.trim(),
                    legacy: false,
                    line: line
                });
            });
        });
    }

    function setStatus(message) {
        $('#dr-status').text(message);
    }

    function loadRecords() {
        if (loading) return Promise.resolve(false);

        loading = true;
        records.ratings = [];
        records.reasons = [];

        setStatus('Loading ratings and reasons for this page...');

        return Promise.all(
            getLedgerPages().map(getPageContent)
        ).then(function (results) {
            results.forEach(parseLedger);
            renderRecords();

            setStatus(
                'Loaded ' + records.ratings.length +
                ' ratings and ' + records.reasons.length +
                ' reasons for this page.'
            );

            return true;
        }).catch(function (error) {
            setStatus('Could not load ledger: ' + (error.message || error));
            console.error('[DeleteRatings] Loading error:', error);
            return false;
        }).finally(function () {
            loading = false;
        });
    }

    function createInterface() {
        if ($('#delete-ratings-panel').length) return;

        var style = `
            #delete-ratings-panel {
                display: none;
                position: fixed;
                z-index: 99999;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: min(520px, 90vw);
                max-height: 80vh;
                overflow-y: auto;
                padding: 20px;
                box-sizing: border-box;
                background: var(--theme-page-background-color, #fff);
                color: var(--theme-page-text-color, #222);
                border: 1px solid var(--theme-border-color, #aaa);
                border-radius: 10px;
                box-shadow: 0 5px 25px rgba(0,0,0,.3);
            }

            #dr-overlay {
                display: none;
                position: fixed;
                inset: 0;
                z-index: 99998;
                background: rgba(0,0,0,.5);
            }

            #delete-ratings-panel select {
                width: 100%;
                padding: 10px;
                margin: 8px 0;
                box-sizing: border-box;
                color: inherit;
                background: var(--theme-page-background-color, #fff);
                border: 1px solid var(--theme-border-color, #aaa);
                border-radius: 5px;
            }

            #delete-ratings-panel button {
                padding: 8px 13px;
                margin: 5px 4px 5px 0;
                border: 0;
                border-radius: 5px;
                cursor: pointer;
            }

            #dr-delete {
                background: #d33;
                color: white;
            }

            #dr-close,
            #dr-refresh {
                background: var(--theme-accent-color, #ddd);
                color: inherit;
            }

            #dr-tabs {
                display: flex;
                gap: 8px;
                margin: 15px 0;
            }

            #dr-tabs button {
                flex: 1;
                background: var(--theme-accent-color, #ddd);
                color: inherit;
            }

            #dr-tabs button.active {
                background: #36a;
                color: white;
            }

            #dr-status {
                margin-top: 12px;
                font-size: 13px;
                overflow-wrap: anywhere;
            }

            #dr-entry-info {
                margin: 10px 0;
                font-size: 13px;
                overflow-wrap: anywhere;
            }

            .ejt-rating-wrapper .ejt-score-val {
                cursor: pointer !important;
                pointer-events: auto !important;
            }
        `;

        $('<style>').text(style).appendTo('head');

        $('body').append(`
            <div id="dr-overlay"></div>

            <div id="delete-ratings-panel">
                <h2>DeleteRatings</h2>
                <p>Choose an entry to delete from this page.</p>

                <div id="dr-tabs">
                    <button type="button" data-tab="ratings">Ratings</button>
                    <button type="button" data-tab="reasons">Reasons</button>
                </div>

                <div id="dr-entry-info"></div>

                <select id="dr-select">
                    <option value="">Loading...</option>
                </select>

                <button type="button" id="dr-delete">Delete selected</button>
                <button type="button" id="dr-refresh">Refresh</button>
                <button type="button" id="dr-close">Close</button>

                <div id="dr-status" role="status"></div>
            </div>
        `);

        $('#dr-overlay, #dr-close').on('click', closeMenu);

        $('#dr-tabs button').on('click', function () {
            currentTab = $(this).data('tab');
            renderRecords();
        });

        $('#dr-refresh').on('click', function () {
            loadRecords();
        });

        $('#dr-delete').on('click', deleteSelected);
    }

    function openMenu() {
        if (!isAdmin()) return;
        if (window.innerWidth < config.minWidth) return;

        createInterface();
        $('#dr-overlay, #delete-ratings-panel').show();

        loadRecords();
    }

    function closeMenu() {
        $('#dr-overlay, #delete-ratings-panel').hide();
    }

    function renderRecords() {
        var list = currentTab === 'ratings'
            ? records.ratings
            : records.reasons;

        $('#dr-tabs button').each(function () {
            $(this).toggleClass(
                'active',
                $(this).data('tab') === currentTab
            );
        });

        var select = $('#dr-select');
        select.empty();
        $('#dr-entry-info').text('');

        if (!list.length) {
            select.append(
                $('<option>')
                    .val('')
                    .text('No entries found for this page')
            );
            return;
        }

        select.append(
            $('<option>').val('').text('Choose an entry...')
        );

        list.forEach(function (entry, index) {
            var label;

            if (currentTab === 'ratings') {
                label =
                    displayName(entry.page) + ' — ' +
                    displayName(entry.user) + ' — ' +
                    (entry.vote > 0 ? '+1' : '-1');
            } else {
                label =
                    displayName(entry.page) + ' — ' +
                    displayName(entry.user) + ' — ' +
                    decodeReason(entry.reason);
            }

            select.append(
                $('<option>').val(index).text(label)
            );
        });

        select.off('change').on('change', function () {
            var index = Number($(this).val());
            var entry = list[index];

            if (!entry) {
                $('#dr-entry-info').text('');
                return;
            }

            if (currentTab === 'ratings') {
                $('#dr-entry-info').text(
                    'Page: ' + displayName(entry.page) +
                    ' | User: ' + displayName(entry.user) +
                    ' | Vote: ' + (entry.vote > 0 ? '+1' : '-1')
                );
            } else {
                $('#dr-entry-info').text(
                    'Page: ' + displayName(entry.page) +
                    ' | User: ' + displayName(entry.user) +
                    ' | Reason: ' + decodeReason(entry.reason)
                );
            }
        });
    }

    function updateLedger(entry, type) {
        return getPageContent(entry.ledger).then(function (data) {
            var lines = data.content.split('\n');
            var found = false;

            for (var i = 0; i < lines.length; i++) {
                if (type === 'reasons') {
                    if (lines[i] !== entry.line) continue;

                    lines.splice(i, 1);
                    found = true;
                    break;
                }

                var parts = lines[i].split('|').map(function (part) {
                    return part.trim();
                });

                if (parts[0] !== entry.page) continue;

                if (entry.legacy) {
                    if (
                        parts.length === 3 &&
                        parts[1] === entry.user &&
                        Number(parts[2]) === entry.vote
                    ) {
                        lines.splice(i, 1);
                        found = true;
                        break;
                    }

                    continue;
                }

                if (parts.length < 3) continue;

                var tokens = parts[1].split(',');

                var tokenIndex = tokens.findIndex(function (token) {
                    return token.trim() === entry.token;
                });

                if (tokenIndex === -1) continue;

                tokens.splice(tokenIndex, 1);

                if (!tokens.length) {
                    lines.splice(i, 1);
                } else {
                    var score = 0;

                    tokens.forEach(function (token) {
                        var separator = token.lastIndexOf(':');
                        if (separator === -1) return;

                        var vote = Number(
                            token.slice(separator + 1).trim()
                        );

                        if ([-1, 1].includes(vote)) score += vote;
                    });

                    lines[i] =
                        parts[0] + ' | ' +
                        tokens.join(',') + ' | ' +
                        score;
                }

                found = true;
                break;
            }

            if (!found) {
                throw new Error(
                    'Entry not found. Refresh the menu and try again.'
                );
            }

            return api.postWithToken('csrf', {
                action: 'edit',
                title: entry.ledger,
                text: lines.join('\n'),
                summary: 'DeleteRatings: removed one ' +
                    (type === 'ratings' ? 'rating' : 'rating reason'),
                basetimestamp: data.timestamp,
                starttimestamp: data.starttimestamp,
                minor: true,
                watchlist: 'nochange'
            });
        });
    }

    function deleteSelected() {
        if (deleting) return;

        var selectedIndex = $('#dr-select').val();

        if (selectedIndex === '') {
            setStatus('Please select an entry first.');
            return;
        }

        var list = currentTab === 'ratings'
            ? records.ratings
            : records.reasons;

        var entry = list[Number(selectedIndex)];

        if (!entry) {
            setStatus('Selected entry could not be found. Refresh the list.');
            return;
        }

        var type = currentTab;

        var description = type === 'ratings'
            ? displayName(entry.page) + ' — ' +
                displayName(entry.user) + ' — ' +
                (entry.vote > 0 ? '+1' : '-1')
            : displayName(entry.page) + ' — ' +
                displayName(entry.user) + ' — ' +
                decodeReason(entry.reason);

        var confirmed = window.confirm(
            'Are you sure you want to delete this ' +
            (type === 'ratings' ? 'rating' : 'reason') +
            '?\n\n' + description
        );

        if (!confirmed) return;

        deleting = true;
        $('#dr-delete').prop('disabled', true);
        setStatus('Deleting...');

        Promise.resolve(updateLedger(entry, type))
            .then(function (result) {
                if (
                    result.edit &&
                    result.edit.result !== 'Success'
                ) {
                    throw new Error('The edit was not successful.');
                }

                records.ratings = [];
                records.reasons = [];

                return Promise.all(
                    getLedgerPages().map(getPageContent)
                );
            })
            .then(function (results) {
                results.forEach(parseLedger);
                renderRecords();

                setStatus(
                    'Entry deleted. Loaded ' +
                    records.ratings.length + ' ratings and ' +
                    records.reasons.length + ' reasons.'
                );
            })
            .catch(function (error) {
                setStatus(
                    'Deletion failed: ' + (error.message || error)
                );

                console.error(
                    '[DeleteRatings] Deletion error:',
                    error
                );
            })
            .finally(function () {
                deleting = false;
                $('#dr-delete').prop('disabled', false);
            });
    }

    function initialize() {
        api = new mw.Api();

        console.log('[DeleteRatings] Initializing...', config);

        if (!isAdmin()) {
            console.log(
                '[DeleteRatings] User is not in an authorized admin group.'
            );
            return;
        }

        createInterface();

        document.addEventListener('click', function (event) {
            var target = event.target;

            if (!target || !target.closest) return;

            var score = target.closest(
                '.ejt-rating-wrapper .ejt-score-val'
            );

            if (!score) return;
            if (!isAdmin()) return;
            if (window.innerWidth < config.minWidth) return;

            if (
                [].concat(config.namespaces).indexOf(
                    mw.config.get('wgNamespaceNumber')
                ) === -1
            ) {
                return;
            }

            openMenu();
        }, true);

        console.log(
            '[DeleteRatings] Ready. Click the RatingSystem net score to open the menu.'
        );
    }

    mw.loader.using(['mediawiki.api'])
        .then(initialize)
        .catch(function (error) {
            console.error(
                '[DeleteRatings] Initialization failed:',
                error
            );
        });

})();