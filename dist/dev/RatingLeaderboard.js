/*
Name: RatingLeaderboard
Author: !Davin012613
Description: Displays a leaderboard that lists the top 50 pages in terms of net score for RatingSystem.
Config example
window.RatingLeaderboardConfig = {
    leaderboardTitle: 'RatingLeaderboard',
    maxEntries: 50,    - how much pages are displayed
    minWidth: 768      - minimal amount of pixel width for the leaderboard to appear
};


*/

mw.loader.using([
    'mediawiki.api',
    'mediawiki.util'
]).then(function () {
    'use strict';

    if (window.RatingLeaderboardLoaded) {
        return;
    }

    var ratingConfig = Object.assign({
        ledgerTitle: 'Project:Ratings',
        shard: false,
        namespaces: [0]
    }, window.RatingSystemConfig || {});

    var config = Object.assign({
        leaderboardTitle: 'RatingLeaderboard',
        maxEntries: 50,
        minWidth: 768
    }, window.RatingLeaderboardConfig || {});

    var pageName = String(mw.config.get('wgPageName') || '')
        .replace(/_/g, ' ');

    var expectedTitle = String(config.leaderboardTitle)
        .replace(/_/g, ' ');

    var pageNameParts = pageName.split(':');
    var shortPageName = pageNameParts[pageNameParts.length - 1];

    if (
        pageName !== expectedTitle &&
        shortPageName !== expectedTitle
    ) {
        return;
    }

    window.RatingLeaderboardLoaded = true;

    if (window.innerWidth < config.minWidth) {
        return;
    }

    mw.util.addCSS(
        '.rlb-container {' +
            'margin: 20px 0;' +
            'width: 100%;' +
            'box-sizing: border-box;' +
        '}' +

        '.rlb-container h2 {' +
            'margin-bottom: 15px;' +
        '}' +

        '.rlb-table {' +
            'width: 100%;' +
            'border-collapse: collapse;' +
            'table-layout: auto;' +
        '}' +

        '.rlb-table th,' +
        '.rlb-table td {' +
            'padding: 12px 14px;' +
            'border-bottom: 1px solid var(--theme-border-color, #ccc);' +
            'text-align: left;' +
        '}' +

        '.rlb-table th {' +
            'font-weight: bold;' +
            'background: var(--theme-page-background-color--secondary, #eee);' +
        '}' +

        '.rlb-rank {' +
            'font-weight: bold;' +
            'width: 55px;' +
        '}' +

        '.rlb-score {' +
            'font-weight: bold;' +
            'text-align: right !important;' +
            'white-space: nowrap;' +
        '}' +

        '.rlb-positive {' +
            'color: #28a745;' +
        '}' +

        '.rlb-negative {' +
            'color: #dc3545;' +
        '}' +

        '.rlb-zero {' +
            'color: var(--theme-text-color, inherit);' +
        '}' +

        '.rlb-page-link {' +
            'color: var(--theme-link-color, #0645ad);' +
            'text-decoration: none;' +
        '}' +

        '.rlb-page-link:hover {' +
            'text-decoration: underline;' +
        '}' +

        '.rlb-message {' +
            'padding: 15px;' +
            'text-align: center;' +
            'color: var(--theme-text-color--secondary, #777);' +
        '}' +

        '.rlb-container table tbody tr:hover {' +
            'background: var(--theme-page-background-color--secondary, rgba(128,128,128,.08));' +
        '}'
    );

    var root = document.querySelector(
        '#mw-content-text .mw-parser-output'
    ) || document.querySelector('#mw-content-text');

    if (!root) {
        return;
    }

    var container = document.createElement('div');
    container.className = 'rlb-container';

    var heading = document.createElement('h2');
    heading.textContent = 'Rating Leaderboard';

    var message = document.createElement('div');
    message.className = 'rlb-message';
    message.textContent = 'Loading ratings...';

    container.appendChild(heading);
    container.appendChild(message);

    root.insertBefore(container, root.firstChild);

    function getLedgerTitles() {
        if (!ratingConfig.shard) {
            return [ratingConfig.ledgerTitle];
        }

        var buckets = [];

        for (var i = 65; i <= 90; i++) {
            buckets.push(String.fromCharCode(i));
        }

        buckets.push('0-9');
        buckets.push('Other');

        return buckets.map(function (bucket) {
            return ratingConfig.ledgerTitle + '/' + bucket;
        });
    }

    function getPageContent(page) {
        if (!page.revisions || !page.revisions.length) {
            return '';
        }

        var revision = page.revisions[0];

        if (revision.slots && revision.slots.main) {
            return revision.slots.main.content || '';
        }

        return revision.content || '';
    }

    function parseLedger(content, ratings) {
        var lines = content.split(/\r?\n/);

        lines.forEach(function (line) {
            line = line.trim();

            if (!line || /^RatingReason\s*\|/i.test(line)) {
                return;
            }

            var parts = line.split('|').map(function (part) {
                return part.trim();
            });

            if (parts.length !== 3) {
                return;
            }

            var page = parts[0];

            if (!page) {
                return;
            }

            var titleObject = mw.Title.newFromText(
                page.replace(/_/g, ' ')
            );

            if (!titleObject) {
                return;
            }

            if (
                Array.isArray(ratingConfig.namespaces) &&
                ratingConfig.namespaces.indexOf(
                    titleObject.getNamespaceId()
                ) === -1
            ) {
                return;
            }

            var pageKey = titleObject.getPrefixedText();

            if (!ratings[pageKey]) {
                ratings[pageKey] = {};
            }

            var voteData = parts[1];

            if (voteData.indexOf(':') === -1) {
                var legacyVote = parseInt(parts[2], 10);

                if (
                    legacyVote >= -3 &&
                    legacyVote <= 3 &&
                    legacyVote !== 0
                ) {
                    ratings[pageKey][voteData] = legacyVote;
                }

                return;
            }

            voteData.split(',').forEach(function (entry) {
                entry = entry.trim();

                var separator = entry.lastIndexOf(':');

                if (separator === -1) {
                    return;
                }

                var username = entry.substring(0, separator)
                    .replace(/%2C/gi, ',')
                    .replace(/_/g, ' ')
                    .trim();

                var vote = parseInt(
                    entry.substring(separator + 1),
                    10
                );

                if (
                    !username ||
                    vote < -3 ||
                    vote > 3 ||
                    vote === 0 ||
                    isNaN(vote)
                ) {
                    return;
                }

                ratings[pageKey][username] = vote;
            });
        });
    }

    function calculateLeaderboard(ratings) {
        var results = [];

        Object.keys(ratings).forEach(function (page) {
            var votes = ratings[page];
            var netScore = 0;

            Object.keys(votes).forEach(function (username) {
                netScore += votes[username];
            });

            results.push({
                page: page,
                score: netScore
            });
        });

        results.sort(function (a, b) {
            if (b.score !== a.score) {
                return b.score - a.score;
            }

            return a.page.localeCompare(b.page);
        });

        return results.slice(
            0,
            Math.max(0, config.maxEntries)
        );
    }

    function createCell(row, text, className, isHeader) {
        var cell = document.createElement(
            isHeader ? 'th' : 'td'
        );

        cell.textContent = text;

        if (className) {
            cell.className = className;
        }

        row.appendChild(cell);

        return cell;
    }

    function displayLeaderboard(results) {
        if (message.parentNode) {
            message.parentNode.removeChild(message);
        }

        if (!results.length) {
            var empty = document.createElement('div');

            empty.className = 'rlb-message';
            empty.textContent = 'No ratings have been recorded yet.';

            container.appendChild(empty);
            return;
        }

        var table = document.createElement('table');
        table.className = 'rlb-table';

        var thead = document.createElement('thead');
        var headerRow = document.createElement('tr');

        createCell(headerRow, 'Rank', 'rlb-rank', true);
        createCell(headerRow, 'Page', '', true);
        createCell(headerRow, 'Net Score', 'rlb-score', true);

        thead.appendChild(headerRow);
        table.appendChild(thead);

        var tbody = document.createElement('tbody');

        results.forEach(function (item, index) {
            var row = document.createElement('tr');

            createCell(
                row,
                '#' + (index + 1),
                'rlb-rank'
            );

            var pageCell = document.createElement('td');
            var link = document.createElement('a');

            link.className = 'rlb-page-link';
            link.href = mw.util.getUrl(item.page);
            link.textContent = item.page;

            pageCell.appendChild(link);
            row.appendChild(pageCell);

            var scoreClass = 'rlb-zero';

            if (item.score > 0) {
                scoreClass = 'rlb-positive';
            } else if (item.score < 0) {
                scoreClass = 'rlb-negative';
            }

            createCell(
                row,
                item.score > 0 ? '+' + item.score : String(item.score),
                'rlb-score ' + scoreClass
            );

            tbody.appendChild(row);
        });

        table.appendChild(tbody);
        container.appendChild(table);
    }

    function loadLeaderboard() {
        var ledgerTitles = getLedgerTitles();
        var api = new mw.Api();

        api.get({
            action: 'query',
            prop: 'revisions',
            rvprop: 'content',
            rvslots: 'main',
            titles: ledgerTitles.join('|'),
            formatversion: 2
        }).then(function (response) {
            var ratings = {};

            if (!response.query || !response.query.pages) {
                throw new Error('Invalid ledger response.');
            }

            response.query.pages.forEach(function (page) {
                var content = getPageContent(page);

                if (content) {
                    parseLedger(content, ratings);
                }
            });

            var results = calculateLeaderboard(ratings);

            displayLeaderboard(results);

        }).catch(function (error) {
            message.textContent =
                'Unable to load the Rating Leaderboard. Please check the ledger configuration and permissions.';

            if (window.console && console.error) {
                console.error('RatingLeaderboard:', error);
            }
        });
    }

    loadLeaderboard();
});