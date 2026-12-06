/* =========================================================
   SAILWIND WIKI - AUTOMATED CONTRIBUTORS PYRAMID (v3)
   - Uses local list=allrevisions (strictly Sailwind Wiki edits)
   - Active Admins vs. Admin Emeritus (365-day activity check)
   - Excludes Abuse filter and Fandom system/bot accounts
   - Edit-count rank tiers (First Sea Lord down to Deckhand)
   - Preserves manual credits & auto-generates top page edits
   - Legacy (<10 edits) & Off-Wiki foundation sections
   - Ignores Early Access Editor badge completely
   ========================================================= */

(function () {
    'use strict';

    var CACHE_KEY = 'sw_contributors_pyramid_v3';
    var CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
    var ACTIVE_WINDOW_MS = 365 * 24 * 60 * 60 * 1000; // 1 year

    var RANKS = [
        { id: 'first-sea-lord', name: 'First Sea Lord', min: 5000, family: 'admiralty', cls: 'sw-rank-first-sea-lord' },
        { id: 'admiral-fleet', name: 'Admiral of the Fleet', min: 3000, family: 'admiralty', cls: 'sw-rank-admiral-fleet' },
        { id: 'grand-admiral', name: 'Grand Admiral', min: 2000, family: 'admiralty', cls: 'sw-rank-grand-admiral' },
        { id: 'admiral', name: 'Admiral', min: 1500, family: 'admiralty', cls: 'sw-rank-admiral' },
        { id: 'rear-admiral', name: 'Rear Admiral', min: 1000, family: 'admiralty', cls: 'sw-rank-rear-admiral' },
        { id: 'commodore', name: 'Commodore', min: 750, family: 'officers', cls: 'sw-rank-commodore' },
        { id: 'captain', name: 'Captain', min: 500, family: 'officers', cls: 'sw-rank-captain' },
        { id: 'first-mate', name: 'First Mate', min: 300, family: 'officers', cls: 'sw-rank-first-mate' },
        { id: 'navigator', name: 'Navigator', min: 150, family: 'crew', cls: 'sw-rank-navigator' },
        { id: 'sailor', name: 'Sailor', min: 50, family: 'crew', cls: 'sw-rank-sailor' },
        { id: 'deckhand', name: 'Deckhand', min: 10, family: 'crew', cls: 'sw-rank-deckhand' }
    ];

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function userUrl(username) {
        return mw.util.getUrl('User:' + username);
    }

    function pageUrl(title) {
        return mw.util.getUrl(title);
    }

    function apiGet(api, params) {
        return new Promise(function (resolve, reject) {
            api.get(params).done(resolve).fail(function (code, err) {
                reject(err || code || 'API request failed');
            });
        });
    }

    function readRegistries() {
        var manualCredits = {};
        var legacyPool = [];
        var offWiki = [];

        var regRows = document.querySelectorAll('#sw-contributor-registry [data-user]');
        for (var i = 0; i < regRows.length; i++) {
            var row = regRows[i];
            var user = (row.getAttribute('data-user') || '').trim();
            var credit = (row.getAttribute('data-credit') || '').trim();
            var isLegacy = row.getAttribute('data-legacy') === 'true';
            if (user) {
                manualCredits[user.toLowerCase()] = { name: user, credit: credit };
                if (isLegacy) {
                    legacyPool.push({ name: user, credit: credit });
                }
            }
        }

        var offRows = document.querySelectorAll('#sw-offwiki-registry [data-user]');
        for (var j = 0; j < offRows.length; j++) {
            var oRow = offRows[j];
            var oUser = (oRow.getAttribute('data-user') || '').trim();
            var oCredit = (oRow.getAttribute('data-credit') || '').trim();
            var oUrl = (oRow.getAttribute('data-url') || '').trim();
            if (oUser) {
                offWiki.push({ name: oUser, credit: oCredit, url: oUrl });
            }
        }

        return {
            manualCredits: manualCredits,
            legacyPool: legacyPool,
            offWiki: offWiki
        };
    }

    function fetchGroupUsers(api, augroup) {
        var collected = [];

        function next(aucontinue) {
            var params = {
                action: 'query',
                format: 'json',
                list: 'allusers',
                augroup: augroup,
                aulimit: 500
            };
            if (aucontinue) {
                params.aucontinue = aucontinue;
            }
            return apiGet(api, params).then(function (data) {
                var batch = (data && data.query && data.query.allusers) || [];
                collected = collected.concat(batch);
                if (data && data['continue'] && data['continue'].aucontinue) {
                    return next(data['continue'].aucontinue);
                }
                return collected;
            });
        }

        return next(null);
    }

    function fetchLocalStats(api) {
        var statsByLower = {};
        var batchCount = 0;
        var MAX_BATCHES = 80; // Up to 40,000 local revisions

        function next(arvcontinue) {
            if (batchCount >= MAX_BATCHES) {
                return Promise.resolve(statsByLower);
            }
            batchCount++;

            var params = {
                action: 'query',
                format: 'json',
                list: 'allrevisions',
                arvprop: 'user|timestamp',
                arvlimit: 500
            };
            if (arvcontinue) {
                params.arvcontinue = arvcontinue;
            }

            return apiGet(api, params).then(function (data) {
                var pages = (data && data.query && data.query.allrevisions) || [];
                for (var p = 0; p < pages.length; p++) {
                    var page = pages[p];
                    var isMainspace = (page.ns === 0);
                    var pageTitle = page.title;
                    var revs = page.revisions || [];

                    for (var r = 0; r < revs.length; r++) {
                        var rev = revs[r];
                        if (rev.anon !== undefined || !rev.user) {
                            continue;
                        }
                        var uname = rev.user;
                        var lower = uname.toLowerCase();

                        if (!statsByLower[lower]) {
                            statsByLower[lower] = {
                                name: uname,
                                editcount: 0,
                                pageCounts: {},
                                latestTs: ''
                            };
                        }

                        var entry = statsByLower[lower];
                        entry.editcount++;

                        if (isMainspace && pageTitle) {
                            entry.pageCounts[pageTitle] = (entry.pageCounts[pageTitle] || 0) + 1;
                        }

                        if (rev.timestamp && rev.timestamp > entry.latestTs) {
                            entry.latestTs = rev.timestamp;
                        }
                    }
                }

                if (data && data['continue'] && data['continue'].arvcontinue) {
                    return next(data['continue'].arvcontinue);
                }
                return statsByLower;
            });
        }

        return next(null);
    }

    function checkAdminLogActive(api, username, cutoffIso) {
        return apiGet(api, {
            action: 'query',
            format: 'json',
            list: 'logevents',
            leuser: username,
            lestart: new Date().toISOString(),
            leend: cutoffIso,
            lelimit: 1
        }).then(function (lData) {
            return Boolean(lData && lData.query && lData.query.logevents && lData.query.logevents.length > 0);
        }).catch(function () {
            return false;
        });
    }

    function buildData(registries) {
        var api = new mw.Api();
        var cutoffIso = new Date(Date.now() - ACTIVE_WINDOW_MS).toISOString();

        return Promise.all([
            fetchGroupUsers(api, 'sysop'),
            fetchGroupUsers(api, 'bot').catch(function () { return []; }),
            fetchLocalStats(api)
        ]).then(function (results) {
            var sysopList = results[0];
            var botList = results[1];
            var statsByLower = results[2];

            var systemAccounts = {
                'abuse filter': true,
                'fandom': true,
                'fandombot': true,
                'fandom staff': true,
                'mediawiki default': true
            };
            for (var b = 0; b < botList.length; b++) {
                systemAccounts[botList[b].name.toLowerCase()] = true;
            }

            sysopList = sysopList.filter(function (admin) {
                return !systemAccounts[admin.name.toLowerCase()];
            });

            var sysopNames = {};
            for (var i = 0; i < sysopList.length; i++) {
                sysopNames[sysopList[i].name.toLowerCase()] = sysopList[i].name;
            }

            // Classify Active Admins vs Admin Emeritus
            var adminChecks = sysopList.map(function (admin) {
                var lower = admin.name.toLowerCase();
                var localEntry = statsByLower[lower];
                if (localEntry && localEntry.latestTs && localEntry.latestTs >= cutoffIso) {
                    return Promise.resolve({ name: admin.name, active: true });
                }
                return checkAdminLogActive(api, admin.name, cutoffIso).then(function (hasLog) {
                    return { name: admin.name, active: hasLog };
                });
            });

            return Promise.all(adminChecks).then(function (adminResults) {
                var activeAdmins = [];
                var emeritusAdmins = [];
                for (var a = 0; a < adminResults.length; a++) {
                    if (adminResults[a].active) {
                        activeAdmins.push(adminResults[a].name);
                    } else {
                        emeritusAdmins.push(adminResults[a].name);
                    }
                }
                activeAdmins.sort();
                emeritusAdmins.sort();

                var rankedUsers = [];
                var activeOrRankedMap = {};

                var allLocalKeys = Object.keys(statsByLower);
                for (var k = 0; k < allLocalKeys.length; k++) {
                    var lowerKey = allLocalKeys[k];
                    var stat = statsByLower[lowerKey];

                    if (sysopNames[lowerKey] || systemAccounts[lowerKey]) {
                        activeOrRankedMap[lowerKey] = true;
                        continue;
                    }

                    if (stat.editcount >= 10) {
                        activeOrRankedMap[lowerKey] = true;

                        var manual = registries.manualCredits[lowerKey];
                        var creditText = (manual && manual.credit) ? manual.credit : '';
                        var topPages = [];

                        if (!creditText) {
                            var pCounts = stat.pageCounts;
                            topPages = Object.keys(pCounts).sort(function (a, b) {
                                return pCounts[b] - pCounts[a];
                            }).slice(0, 3);
                        }

                        rankedUsers.push({
                            name: stat.name,
                            editcount: stat.editcount,
                            creditText: creditText,
                            topPages: topPages
                        });
                    }
                }

                rankedUsers.sort(function (a, b) {
                    return b.editcount - a.editcount;
                });

                var legacyUsers = [];
                for (var l = 0; l < registries.legacyPool.length; l++) {
                    var leg = registries.legacyPool[l];
                    if (!activeOrRankedMap[leg.name.toLowerCase()]) {
                        legacyUsers.push(leg);
                    }
                }

                return {
                    timestamp: Date.now(),
                    activeAdmins: activeAdmins,
                    emeritusAdmins: emeritusAdmins,
                    rankedUsers: rankedUsers,
                    legacyUsers: legacyUsers
                };
            });
        });
    }

    function renderCreditHtml(entry) {
        if (entry.creditText) {
            return escapeHtml(entry.creditText);
        }
        if (entry.topPages && entry.topPages.length > 0) {
            var links = entry.topPages.map(function (title) {
                return '<a href="' + escapeHtml(pageUrl(title)) + '">' + escapeHtml(title) + '</a>';
            });
            return 'Top edits: ' + links.join(', ');
        }
        return 'Templates, files &amp; wiki maintenance';
    }

    function renderPyramid(container, payload, offWiki) {
        var html = [];

        // 1. LEADERSHIP TIER
        if (payload.activeAdmins.length > 0 || payload.emeritusAdmins.length > 0) {
            html.push('<div class="sw-tier-section">');
            html.push('<div class="sw-tier-header sw-tier-header--centered">');
            html.push('<span class="sw-tier-kicker">Leadership • Wiki Administration</span>');
            html.push('<h2 class="sw-tier-title">Administrators</h2>');
            html.push('</div>');

            if (payload.activeAdmins.length > 0) {
                html.push('<div class="sw-pill-row--apex">');
                for (var i = 0; i < payload.activeAdmins.length; i++) {
                    var aName = payload.activeAdmins[i];
                    html.push(
                        '<a class="sw-pill sw-pill--admin" href="' + escapeHtml(userUrl(aName)) + '">' +
                        escapeHtml(aName) +
                        '</a>'
                    );
                }
                html.push('</div>');
            }

            if (payload.emeritusAdmins.length > 0) {
                html.push('<div class="sw-sub-divider">Admin Emeritus</div>');
                html.push('<div class="sw-pill-row--emeritus">');
                for (var e = 0; e < payload.emeritusAdmins.length; e++) {
                    var eName = payload.emeritusAdmins[e];
                    html.push(
                        '<a class="sw-pill sw-pill--emeritus" href="' + escapeHtml(userUrl(eName)) + '">' +
                        escapeHtml(eName) +
                        '</a>'
                    );
                }
                html.push('</div>');
            }

            html.push('</div>');
        }

        // 2. EDIT-RANK FAMILIES
        var families = [
            {
                key: 'admiralty',
                kicker: 'Admiralty • 1,000+ Edits',
                title: 'High Command',
                gridCls: 'sw-grid--admiralty',
                pillCls: 'sw-pill--admiralty'
            },
            {
                key: 'officers',
                kicker: 'Officers • 300 to 999 Edits',
                title: 'Senior Cartographers',
                gridCls: 'sw-grid--officers',
                pillCls: 'sw-pill--officer'
            },
            {
                key: 'crew',
                kicker: 'Crew • 10 to 299 Edits',
                title: 'Voyagers & Chroniclers',
                gridCls: 'sw-grid--crew',
                pillCls: 'sw-pill--crew'
            }
        ];

        var buckets = {};
        for (var r = 0; r < RANKS.length; r++) {
            buckets[RANKS[r].id] = [];
        }

        for (var u = 0; u < payload.rankedUsers.length; u++) {
            var user = payload.rankedUsers[u];
            for (var rk = 0; rk < RANKS.length; rk++) {
                if (user.editcount >= RANKS[rk].min) {
                    buckets[RANKS[rk].id].push(user);
                    break;
                }
            }
        }

        for (var f = 0; f < families.length; f++) {
            var fam = families[f];
            var famRanks = RANKS.filter(function (rkObj) {
                return rkObj.family === fam.key && buckets[rkObj.id].length > 0;
            });

            if (famRanks.length === 0) {
                continue;
            }

            html.push('<div class="sw-tier-section">');
            html.push('<div class="sw-tier-header">');
            html.push('<span class="sw-tier-kicker">' + escapeHtml(fam.kicker) + '</span>');
            html.push('<h2 class="sw-tier-title">' + escapeHtml(fam.title) + '</h2>');
            html.push('</div>');

            for (var fr = 0; fr < famRanks.length; fr++) {
                var rankObj = famRanks[fr];
                var members = buckets[rankObj.id];

                html.push('<div class="sw-rank-group">');
                html.push('<div class="sw-rank-label">');
                html.push('<span class="sw-rank-name">' + escapeHtml(rankObj.name) + '</span>');
                html.push('<span class="sw-rank-req">' + rankObj.min.toLocaleString() + '+ edits</span>');
                html.push('</div>');

                html.push('<div class="' + fam.gridCls + '">');
                for (var m = 0; m < members.length; m++) {
                    var mem = members[m];
                    html.push('<div class="sw-member">');
                    html.push(
                        '<a class="sw-pill ' + fam.pillCls + ' ' + rankObj.cls + '" href="' +
                        escapeHtml(userUrl(mem.name)) + '">' +
                        escapeHtml(mem.name) +
                        '</a>'
                    );
                    html.push('<div class="sw-member-credit">' + renderCreditHtml(mem) + '</div>');
                    html.push('</div>');
                }
                html.push('</div>');
                html.push('</div>');
            }

            html.push('</div>');
        }

        // 3. SPECIAL THANKS (LEGACY)
        if (payload.legacyUsers.length > 0) {
            html.push('<div class="sw-tier-section">');
            html.push('<div class="sw-tier-header">');
            html.push('<span class="sw-tier-kicker">Early Wiki Builders • Legacy Credits</span>');
            html.push('<h2 class="sw-tier-title">Special Thanks (Legacy)</h2>');
            html.push('</div>');
            html.push('<div class="sw-grid--crew">');
            for (var lg = 0; lg < payload.legacyUsers.length; lg++) {
                var lUser = payload.legacyUsers[lg];
                html.push('<div class="sw-member">');
                html.push(
                    '<a class="sw-pill sw-pill--foundation" href="' + escapeHtml(userUrl(lUser.name)) + '">' +
                    escapeHtml(lUser.name) +
                    '</a>'
                );
                if (lUser.credit) {
                    html.push('<div class="sw-member-credit">' + escapeHtml(lUser.credit) + '</div>');
                }
                html.push('</div>');
            }
            html.push('</div>');
            html.push('</div>');
        }

        // 4. OFF-WIKI CONTRIBUTORS
        if (offWiki.length > 0) {
            html.push('<div class="sw-tier-section">');
            html.push('<div class="sw-tier-header">');
            html.push('<span class="sw-tier-kicker">External Tools &amp; Guides • Off-Wiki</span>');
            html.push('<h2 class="sw-tier-title">Off-Wiki Contributors</h2>');
            html.push('</div>');
            html.push('<div class="sw-grid--officers">');
            for (var ow = 0; ow < offWiki.length; ow++) {
                var owUser = offWiki[ow];
                html.push('<div class="sw-member">');
                if (owUser.url) {
                    html.push(
                        '<a class="sw-pill sw-pill--foundation" target="_blank" rel="noopener noreferrer" href="' +
                        escapeHtml(owUser.url) + '">' +
                        escapeHtml(owUser.name) +
                        '</a>'
                    );
                } else {
                    html.push('<span class="sw-pill sw-pill--foundation">' + escapeHtml(owUser.name) + '</span>');
                }
                if (owUser.credit) {
                    html.push('<div class="sw-member-credit">' + escapeHtml(owUser.credit) + '</div>');
                }
                html.push('</div>');
            }
            html.push('</div>');
            html.push('</div>');
        }

        html.push(
            '<div class="sw-contrib-meta">' +
            'Ranks synced automatically from wiki contributions' +
            '<button type="button" class="sw-contrib-refresh" id="sw-contrib-refresh-btn">Refresh</button>' +
            '</div>'
        );

        container.innerHTML = html.join('');

        var refreshBtn = document.getElementById('sw-contrib-refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', function () {
                try {
                    localStorage.removeItem(CACHE_KEY);
                } catch (err) {}
                container.innerHTML = '<div class="sw-contrib-loading">Refreshing crew manifest...</div>';
                loadAndRender(container, true);
            });
        }
    }

    function loadAndRender(container, bypassCache) {
        var registries = readRegistries();
        var forceRefresh = bypassCache || window.location.search.indexOf('nocache=1') !== -1;

        if (!forceRefresh) {
            try {
                var raw = localStorage.getItem(CACHE_KEY);
                if (raw) {
                    var cached = JSON.parse(raw);
                    if (cached && cached.timestamp && (Date.now() - cached.timestamp) < CACHE_TTL_MS) {
                        renderPyramid(container, cached, registries.offWiki);
                        return;
                    }
                }
            } catch (err) {}
        }

        buildData(registries).then(function (payload) {
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
            } catch (err) {}
            renderPyramid(container, payload, registries.offWiki);
        }).catch(function (err) {
            container.innerHTML =
                '<div class="sw-contrib-loading">Unable to load contributor ranks: ' +
                escapeHtml(err && err.message ? err.message : String(err)) +
                '</div>';
        });
    }

    mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
        function init() {
            var container = document.getElementById('sw-contributors-pyramid');
            if (!container || container.getAttribute('data-loaded') === 'true') {
                return;
            }
            container.setAttribute('data-loaded', 'true');
            loadAndRender(container, false);
        }

        mw.hook('wikipage.content').add(init);
        init();
    });
}());