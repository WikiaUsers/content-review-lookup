/*
Table of Contents
1. UserTags Code
2. Configs
3. DeleteReasons Code
*/
/*1. UserTags Code*/
window.UserTagsJS = {
    tags: {
        catalyst: { u: 'Catalyst' },
		nexus: { u: 'Nexus' },
		nullsysop: { u: 'NullSysop' },
		paragon: { u: 'Paragon' },
		logoist: { u: 'Logoist' },
		moderator: { u: 'Moderator' },
		founder: { u: 'Founder' },
		rollback: { u:'Vandestroyer'},
		threadmoderator: { u:'Sentinel'},
		votecheck: { u:'Votechecker' },
		specialist: { u:'Specialist' },
		reviewer: { u:'Rating Reviewer' },
		former: { u:'Former Nexus' }
		
    },
    modules: {
        inactive: {
            days: 60,
            namespaces: [0],
            zeroIsInactive: true
        },
        mwGroups: [
            'imagecontrol',
            'rollback',
            'bot'
        ],
        custom: {
            '!Davin012613': ['paragon'],
			'MarkoRBLXDEV': ['former'],
			'JacksonGreenwayy': ['nullsysop'],
			'TestNPC': ['nullsysop'],
			'KoolKidBlues3': ['nullsysop'],
			'PyroSyntax': ['paragon'],
			'Mrfloorisalava': ['paragon'],
			'Skyprotogen': ['logoist'],
			'Owentheverycool': ['logoist', 'moderator'],
			'TheAntelligenceVerse': ['logoist'],
			'HatmanGD': ['moderator', 'votecheck'],
			'.higiggles04': ['moderator'],
			'Witherstormisdabest': ['moderator'],
			'Terraformation lover': ['test'],
			'Andrii2356': ['test'],
			'GoldaEpta': ['founder'],
			'OhMyGodTheAgonyLolLolLol': ['specialist'],
			'ErrVlialik': ['specialist', 'rollback'],
			'37litersofgallium': ['rollback'],
			'REAL ThePurpleSystem': ['rollback'],
			'SpiritbloxTP': ['logoist', 'threadmoderator'],
			'Bubba_TheDeveloper': ['catalyst'],
			'MysteriousMunci': ['moderator'],
			'JoedaTeapotBoi': ['moderator']
        }
    }
};
UserTagsJS.modules.metafilter = {
	bureaucrat: ['catalyst', 'paragon', 'nexus', 'nullsysop', 'moderator', 'founder'],
	contentmoderator: ['moderator',],
	threadmoderator: ['moderator'],
	sysop: ['paragon', 'catalyst', 'nullsysop', 'founder']
};
UserTagsJS.modules.userfilter = {
	'!Davin012613': ['vandestroyer', 'moderator', 'nexus', 'logoist', 'sysop', 'rollback'], // User is *never* inactive
	'PyroSyntax': ['sysop'],
	'UserName 3': ['nonuser', 'newuser', 'inactive']
};
/*2. Configs*/
/*RatingSystem Config*/
window.RatingSystemConfig = {
	ledgerTitle: 'Project:Ratings',
	shard: false,
	namespaces: [0, 2],
	minWidth: 768,
	maxRetries: 3,
	disable: false
};
/*RatedReasons Config*/
window.RatedReasonsConfig = {
    notify: true,
    selectRecipients: true,
    group: ['sysop', 'content-moderator', 'threadmoderator'],
    exempt: ['Bubba_TheDeveloper', 'KoolKidBlues02', 'HatmanGD', 'Owentheverycool']
};
/*PageRanks Configs*/

window.RatingMilestonesConfig = {
    milestones: [
        {
            name: 'Skybox',
            score: 0,
            color: 'blue',
            textColor: 'black'
        },
        {
            name: 'Blackbox',
            score: 2,
            color: 'white',
            textColor: 'yellow'
        },
        {
            name: 'Colorbox',
            score: 5,
            color: 'yellow',
            textColor: 'gray'
        },
        {
            name: 'Glitchbox',
            score: 8,
            color: 'gray',
            textColor: 'red'
        },
        {
            name: 'Redbox',
            score: 12,
            color: 'red',
            textColor: 'green'
        },
        {
            name: 'Gallbox',
            score: 18,
            color: '#90EE90',
            textColor: '#363737'
        },
        {
            name: 'Fritz Layer',
            score: 23,
            color: '#D3D3D3',
            textColor: 'black'
        },
        {
            name: 'Genbox',
            score: 29,
            color: 'white',
            textColor: 'blue'
        }
    ]
};
/*WelcomeMessage Config*/
window.welcomeMessage = {
  enabled: true,
  adminUsername: '!Davin012613',     // $4
  adminNickname: 'Davin',    // $3
  messageTitle: 'Welcome to the Skybox Wiki, $1!',
  messageText: 'Hey $1 — I\'m $3.\n\nThanks for your first edit on <a href="wikiurl.fandom.com/wiki/$2">$2</a>.\n\n— $3. Head down to Special:Preferences and turn on Gadgets you would like to enable.',
  debug: false,
  testAllEdits: false,
  preferTalk: false,
};
/*3. DeleteRating Code*/

(function () {
    'use strict';

    if (window.DeleteRatingsLoaded) return;
    window.DeleteRatingsLoaded = true;

    window.DeleteRatingsConfig = Object.assign({
        ledgerTitle: 'Project:Ratings',
        shard: false,
        namespaces: [0, 2],
        adminGroups: ['sysop'],
        minWidth: 768,
        maxRetries: 3
    }, window.DeleteRatingsConfig || {});

    var config = window.DeleteRatingsConfig;
    var api = new mw.Api();

    var records = {
        ratings: [],
        reasons: []
    };

    var currentTab = 'ratings';
    var loading = false;
    var headerObserver = null;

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

    function decodeReason(value) {
        return String(value || '')
            .replace(/&#124;/g, '|')
            .replace(/&#126;/g, '~')
            .replace(/&#123;/g, '{')
            .replace(/&#125;/g, '}')
            .replace(/&#(124|126|123|125);/g, function (match, code) {
                return String.fromCharCode(Number(code));
            });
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

        lines.forEach(function (line, lineIndex) {
            if (!line.trim()) return;

            var parts = line.split('|').map(function (part) {
                return part.trim();
            });

            if (parts[0] === 'RatingReason') {
                if (parts.length < 4) return;

                records.reasons.push({
                    ledger: pageData.title,
                    line: line,
                    page: parts[1],
                    user: parts[2],
                    reason: parts.slice(3).join(' | '),
                    lineIndex: lineIndex
                });

                return;
            }

            if (parts.length < 3) return;

            var pageName = parts[0];

            if (!pageName) return;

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
        if (loading) return Promise.resolve();

        loading = true;

        records.ratings = [];
        records.reasons = [];

        setStatus('Loading ratings and reasons...');

        return Promise.all(
            getLedgerPages().map(getPageContent)
        ).then(function (results) {
            results.forEach(parseLedger);

            renderRecords();

            setStatus(
                'Loaded ' +
                records.ratings.length +
                ' ratings and ' +
                records.reasons.length +
                ' reasons.'
            );
        }).catch(function (error) {
            setStatus('Could not load ledger: ' + error);
            console.error('[DeleteRatings] Loading error:', error);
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
        `;

        $('<style>').text(style).appendTo('head');

        $('body').append(`
            <div id="dr-overlay"></div>

            <div id="delete-ratings-panel">
                <h2>DeleteRatings</h2>

                <p>
                    Choose an entry to delete from the ratings ledger.
                </p>

                <div id="dr-tabs">
                    <button type="button" data-tab="ratings">
                        Ratings
                    </button>

                    <button type="button" data-tab="reasons">
                        Reasons
                    </button>
                </div>

                <div id="dr-entry-info"></div>

                <select id="dr-select">
                    <option value="">Loading...</option>
                </select>

                <button type="button" id="dr-delete">
                    Delete selected
                </button>

                <button type="button" id="dr-refresh">
                    Refresh
                </button>

                <button type="button" id="dr-close">
                    Close
                </button>

                <div id="dr-status" role="status"></div>
            </div>
        `);

        $('#dr-overlay, #dr-close').on('click', closeMenu);

        $('#dr-tabs button').on('click', function () {
            currentTab = $(this).data('tab');
            renderRecords();
        });

        $('#dr-refresh').on('click', loadRecords);

        $('#dr-delete').on('click', deleteSelected);
    }

    function openMenu() {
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
                    .text('No entries found')
            );

            return;
        }

        select.append(
            $('<option>')
                .val('')
                .text('Choose an entry...')
        );

        list.forEach(function (entry, index) {
            var label;

            if (currentTab === 'ratings') {
                label =
                    displayName(entry.page) +
                    ' — ' +
                    displayName(entry.user) +
                    ' — ' +
                    (entry.vote > 0 ? '+1' : '-1');
            } else {
                label =
                    displayName(entry.page) +
                    ' — ' +
                    displayName(entry.user) +
                    ' — ' +
                    decodeReason(entry.reason);
            }

            select.append(
                $('<option>')
                    .val(index)
                    .text(label)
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
                    ' | Vote: ' +
                    (entry.vote > 0 ? '+1' : '-1')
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

                        if ([-1, 1].includes(vote)) {
                            score += vote;
                        }
                    });

                    lines[i] =
                        parts[0] +
                        ' | ' +
                        tokens.join(',') +
                        ' | ' +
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

            var editParams = {
                action: 'edit',
                title: entry.ledger,
                text: lines.join('\n'),
                summary: 'DeleteRatings: removed one ' +
                    (type === 'ratings' ? 'rating' : 'rating reason'),
                starttimestamp: data.starttimestamp,
                minor: true,
                watchlist: 'nochange',
                assert: 'user'
            };

            if (data.timestamp) {
                editParams.basetimestamp = data.timestamp;
            }

            return api.postWithToken('csrf', editParams);
        });
    }

    function deleteSelected() {
        var index = $('#dr-select').val();

        if (index === '') {
            setStatus('Please select an entry first.');
            return;
        }

        var list = currentTab === 'ratings'
            ? records.ratings
            : records.reasons;

        var entry = list[Number(index)];

        if (!entry) return;

        var type = currentTab;

        var description;

        if (type === 'ratings') {
            description =
                displayName(entry.page) +
                ' — ' +
                displayName(entry.user) +
                ' — ' +
                (entry.vote > 0 ? '+1' : '-1');
        } else {
            description =
                displayName(entry.page) +
                ' — ' +
                displayName(entry.user) +
                ' — ' +
                decodeReason(entry.reason);
        }

        if (!window.confirm(
            'Are you sure you want to delete this ' +
            (type === 'ratings' ? 'rating' : 'reason') +
            '?\n\n' +
            description
        )) {
            return;
        }

        $('#dr-delete').prop('disabled', true);

        setStatus('Deleting...');

        updateLedger(entry, type)
            .then(function (result) {
                if (
                    result.edit &&
                    result.edit.result !== 'Success'
                ) {
                    throw new Error('The edit was not successful.');
                }

                setStatus('Entry successfully deleted.');

                return loadRecords();
            })
            .catch(function (error) {
                setStatus('Deletion failed: ' + error);

                console.error(
                    '[DeleteRatings] Deletion error:',
                    error
                );
            })
            .finally(function () {
                $('#dr-delete').prop('disabled', false);
            });
    }

    function addTab() {
        if (!isAdmin()) return;

        if (window.innerWidth < config.minWidth) return;

        var containers = document.querySelectorAll(
            '.fandom-community-header .wds-tabs, ' +
            '.sticky-header .wds-tabs'
        );

        containers.forEach(function (container) {
            var alreadyExists = Array.prototype.some.call(
                container.children,
                function (child) {
                    return child.classList.contains('dr-header-tab');
                }
            );

            if (alreadyExists) return;

            var tab = document.createElement('li');
            tab.className = 'wds-tabs__tab dr-header-tab';
            tab.id = 'delete-ratings-tab';

            var link = document.createElement('a');
            link.className = 'wds-tabs__tab-label';
            link.href = '#';
            link.textContent = 'DeleteRatings';

            link.addEventListener('click', function (event) {
                event.preventDefault();
                openMenu();
            });

            tab.appendChild(link);
            container.appendChild(tab);

            console.log(
                '[DeleteRatings] Tab inserted into:',
                container
            );
        });
    }

    function watchHeader() {
        if (headerObserver) {
            headerObserver.disconnect();
        }

        headerObserver = new MutationObserver(function () {
            addTab();
        });

        if (document.documentElement) {
            headerObserver.observe(document.documentElement, {
                childList: true,
                subtree: true
            });
        }
    }

    function initialize() {
        console.log(
            '[DeleteRatings] Initializing...',
            config
        );

        if (!isAdmin()) {
            console.log(
                '[DeleteRatings] User is not in an authorized admin group.'
            );
            return;
        }

        createInterface();

        addTab();

        watchHeader();

        mw.hook('wikipage.content').add(function () {
            addTab();
        });

        window.addEventListener('resize', addTab);

        console.log('[DeleteRatings] Successfully initialized.');
    }

    mw.loader.using([
        'mediawiki.api'
    ]).then(initialize).catch(function (error) {
        console.error(
            '[DeleteRatings] Initialization failed:',
            error
        );
    });

})();