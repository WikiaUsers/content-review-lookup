(function () {
    'use strict';

    var MODULE_ID = 'sw-bounty-rail-module';
    var STYLE_ID = 'sw-bounty-rail-styles';
    var BOARD_PAGE = 'Sailwind Wiki:Bounty Board';
    var DISCORD_URL = 'https://discord.gg/WN6Wb6VCUB';
    var DISCORD_ICON_FILE = 'Discord_Logo.png';
    var MAX_ISSUE_LEN = 60;
    var MAX_PAGE_LEN = 80;

    var cachedBounties = [];

    function injectStyles() {
        if (document.getElementById(STYLE_ID)) {
            return;
        }

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent =
            '#' + MODULE_ID + ' { margin-bottom: 20px; font-family: "Rubik", sans-serif; }' +
            '#' + MODULE_ID + ' .sw-bb-header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; }' +
            '#' + MODULE_ID + ' .sw-bb-header h2 {' +
            '  margin: 0; font-family: "Inknut Antiqua", Georgia, serif; font-size: 16px;' +
            '  font-weight: 700; line-height: 1.3; color: #fff1a8;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-edit-link {' +
            '  font-family: "Rubik", sans-serif; font-size: 11.5px; color: #fff1a8;' +
            '  opacity: 0.8; text-decoration: none;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-edit-link:hover { color: #fcde7e; opacity: 1; text-decoration: underline; }' +

            '#' + MODULE_ID + ' .sw-bb-list {' +
            '  max-height: 230px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px;' +
            '  padding-right: 4px; margin-bottom: 10px;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-list::-webkit-scrollbar { width: 6px; }' +
            '#' + MODULE_ID + ' .sw-bb-list::-webkit-scrollbar-track { background: #242424; border-radius: 3px; }' +
            '#' + MODULE_ID + ' .sw-bb-list::-webkit-scrollbar-thumb { background: rgba(255, 241, 168, 0.35); border-radius: 3px; }' +
            '#' + MODULE_ID + ' .sw-bb-list::-webkit-scrollbar-thumb:hover { background: #fcde7e; }' +

            '#' + MODULE_ID + ' .sw-bb-item {' +
            '  display: flex; align-items: center; justify-content: space-between; gap: 6px;' +
            '  background: #2f2f2f; border: 1px solid rgba(255, 241, 168, 0.25);' +
            '  border-left: 3px solid #fff1a8; border-radius: 5px; padding: 7px 9px;' +
            '  color: #f2f2f2; text-decoration: none; font-family: "Rubik", sans-serif;' +
            '  font-size: 12.5px; font-weight: 400; line-height: 1.35;' +
            '  transition: background 0.15s ease, border-color 0.15s ease;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-item:hover {' +
            '  background: #383838; border-color: rgba(252, 222, 126, 0.7);' +
            '  border-left-color: #fcde7e; text-decoration: none;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-item-text { flex: 1; min-width: 0; word-wrap: break-word; }' +
            '#' + MODULE_ID + ' .sw-bb-page { font-weight: 600; color: #fff1a8; }' +
            '#' + MODULE_ID + ' .sw-bb-item:hover .sw-bb-page { color: #fcde7e; }' +
            '#' + MODULE_ID + ' .sw-bb-sep { color: rgba(255, 241, 168, 0.5); margin: 0 4px; }' +
            '#' + MODULE_ID + ' .sw-bb-issue { color: #f2f2f2; }' +

            '#' + MODULE_ID + ' .sw-bb-done-btn {' +
            '  flex-shrink: 0; background: #242424; border: 1px solid rgba(255, 241, 168, 0.35);' +
            '  color: #fff1a8; border-radius: 3px; width: 20px; height: 20px; padding: 0;' +
            '  font-size: 11px; line-height: 1; cursor: pointer; opacity: 0.75;' +
            '  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-done-btn:hover {' +
            '  background: #fcde7e; color: #2f2f2f; border-color: #fcde7e; opacity: 1;' +
            '}' +

            '#' + MODULE_ID + ' .sw-bb-empty {' +
            '  font-size: 12.5px; color: #d8d8d8; opacity: 0.8; font-style: italic; padding: 6px 2px;' +
            '}' +

            '#' + MODULE_ID + ' .sw-bb-btn {' +
            '  display: block; width: 100%; box-sizing: border-box; text-align: center;' +
            '  padding: 8px 10px; border-radius: 4px; font-family: "Rubik", sans-serif;' +
            '  font-size: 12.5px; font-weight: 600; cursor: pointer; text-decoration: none;' +
            '  transition: background 0.15s ease, border-color 0.15s ease;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-btn:hover { text-decoration: none; }' +

            '#' + MODULE_ID + ' .sw-bb-report-btn {' +
            '  background: #fff1a8; color: #2f2f2f; border: 1px solid #fff1a8;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-report-btn:hover {' +
            '  background: #fcde7e; border-color: #fcde7e;' +
            '}' +

            '#' + MODULE_ID + ' .sw-bb-discord-btn {' +
            '  display: flex; align-items: center; justify-content: center; gap: 7px;' +
            '  background: #5865F2; color: #ffffff !important; border: 1px solid #5865F2;' +
            '  margin-top: 8px;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-discord-btn:hover {' +
            '  background: #4752C4; border-color: #4752C4;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-discord-icon {' +
            '  width: 18px; height: 18px; object-fit: contain; flex-shrink: 0; display: block;' +
            '}' +

            '#' + MODULE_ID + ' .sw-bb-form {' +
            '  display: none; margin-top: 8px; padding: 10px;' +
            '  background: #2f2f2f; border: 1px solid rgba(255, 241, 168, 0.35);' +
            '  border-radius: 4px; font-family: "Rubik", sans-serif; font-size: 12px; color: #f2f2f2;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-toggle-row { display: flex; gap: 6px; margin-bottom: 8px; }' +
            '#' + MODULE_ID + ' .sw-bb-toggle {' +
            '  flex: 1; padding: 5px 6px; font-family: "Rubik", sans-serif; font-size: 11.5px;' +
            '  font-weight: 600; cursor: pointer; border-radius: 3px;' +
            '  border: 1px solid rgba(255, 241, 168, 0.3); background: #242424; color: #d8d8d8;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-toggle.active {' +
            '  background: #fff1a8; color: #2f2f2f; border-color: #fff1a8;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-field-label {' +
            '  display: flex; justify-content: space-between; margin-bottom: 3px;' +
            '  font-weight: 500; color: #fff1a8;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-counter { font-weight: 400; opacity: 0.75; color: #e0e0e0; }' +
            '#' + MODULE_ID + ' .sw-bb-input {' +
            '  width: 100%; box-sizing: border-box; padding: 6px 8px; margin-bottom: 8px;' +
            '  background: #242424; color: #ffffff; border: 1px solid rgba(255, 241, 168, 0.3);' +
            '  border-radius: 3px; font-size: 12px; font-family: "Rubik", sans-serif;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-input:focus { outline: none; border-color: #fcde7e; }' +
            '#' + MODULE_ID + ' .sw-bb-input[readonly] { opacity: 0.75; cursor: default; }' +
            '#' + MODULE_ID + ' .sw-bb-submit-btn {' +
            '  background: #fcde7e; color: #2f2f2f; border: 1px solid #fcde7e;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-submit-btn:hover {' +
            '  background: #fff1a8; border-color: #fff1a8;' +
            '}' +
            '#' + MODULE_ID + ' .sw-bb-submit-btn:disabled { opacity: 0.55; cursor: wait; }' +
            '#' + MODULE_ID + ' .sw-bb-status { margin-top: 6px; font-size: 11.5px; line-height: 1.35; }';

        document.head.appendChild(style);
    }

    function sanitizeText(str, maxLen) {
        return (str || '')
            .replace(/https?:\/\/\S+/gi, '')
            .replace(/www\.\S+/gi, '')
            .replace(/[\[\]{}|<>#\r\n]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, maxLen);
    }

    function parseBounties(wikitext) {
        var entries = [];
        var lines = (wikitext || '').split(/\r?\n/);

        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            var match = line.match(/^\*\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]\s*\|\s*(.+)$/);
            if (match) {
                var page = match[1].trim();
                var issue = match[2].trim();
                if (page && issue) {
                    entries.push({
                        page: page,
                        issue: issue.length > MAX_ISSUE_LEN ? issue.slice(0, MAX_ISSUE_LEN) + '…' : issue,
                        rawLine: line
                    });
                }
            }
        }

        // Show newest submissions at the top
        return entries.reverse();
    }

    function fetchBoardContent() {
        var deferred = $.Deferred();
        new mw.Api().get({
            action: 'query',
            prop: 'revisions',
            titles: BOARD_PAGE,
            rvprop: 'content',
            rvslots: 'main',
            formatversion: 2,
            cb: Date.now()
        }).done(function (data) {
            var pages = (data && data.query && data.query.pages) || [];
            if (!pages.length || pages[0].missing || !pages[0].revisions || !pages[0].revisions.length) {
                deferred.resolve('');
                return;
            }
            var rev = pages[0].revisions[0];
            var content = (rev.slots && rev.slots.main && rev.slots.main.content) || rev.content || '';
            deferred.resolve(content);
        }).fail(function () {
            deferred.reject();
        });
        return deferred.promise();
    }

    function removeBounty(rawLine, listEl) {
        if (!window.confirm('Mark this bounty as done and remove it from the board?')) {
            return;
        }

        fetchBoardContent().done(function (content) {
            var lines = content.split(/\r?\n/);
            var removed = false;
            var updated = [];

            for (var i = 0; i < lines.length; i++) {
                if (!removed && lines[i].trim() === rawLine) {
                    removed = true;
                    continue;
                }
                updated.push(lines[i]);
            }

            if (!removed) {
                loadBounties(listEl);
                return;
            }

            new mw.Api().postWithEditToken({
                action: 'edit',
                title: BOARD_PAGE,
                text: updated.join('\n'),
                summary: 'Completed bounty: ' + rawLine.replace(/^\*\s*/, '').slice(0, 80)
            }).done(function () {
                mw.notify('Bounty marked as done!', { type: 'success' });
                loadBounties(listEl);
            }).fail(function () {
                mw.notify('Could not remove bounty automatically. You can edit the Bounty Board page directly.', { type: 'error' });
            });
        });
    }

    function renderBounties(listEl, entries) {
        cachedBounties = entries;
        listEl.innerHTML = '';

        if (!entries.length) {
            var empty = document.createElement('div');
            empty.className = 'sw-bb-empty';
            empty.textContent = 'No open bounties right now. Spot something missing? Report it below!';
            listEl.appendChild(empty);
            return;
        }

        var isLoggedIn = mw.config.get('wgUserName') !== null;

        entries.forEach(function (entry) {
            var link = document.createElement('a');
            link.className = 'sw-bb-item';
            link.href = mw.util.getUrl(entry.page);
            link.setAttribute('title', entry.page + ' - ' + entry.issue);

            var textWrap = document.createElement('span');
            textWrap.className = 'sw-bb-item-text';

            var pageSpan = document.createElement('span');
            pageSpan.className = 'sw-bb-page';
            pageSpan.textContent = entry.page;

            var sepSpan = document.createElement('span');
            sepSpan.className = 'sw-bb-sep';
            sepSpan.textContent = '-';

            var issueSpan = document.createElement('span');
            issueSpan.className = 'sw-bb-issue';
            issueSpan.textContent = entry.issue;

            textWrap.appendChild(pageSpan);
            textWrap.appendChild(sepSpan);
            textWrap.appendChild(issueSpan);
            link.appendChild(textWrap);

            if (isLoggedIn) {
                var doneBtn = document.createElement('button');
                doneBtn.type = 'button';
                doneBtn.className = 'sw-bb-done-btn';
                doneBtn.textContent = '✓';
                doneBtn.setAttribute('title', 'Mark as done and remove from board');
                doneBtn.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    removeBounty(entry.rawLine, listEl);
                });
                link.appendChild(doneBtn);
            }

            listEl.appendChild(link);
        });
    }

    function loadBounties(listEl) {
        fetchBoardContent().done(function (content) {
            renderBounties(listEl, parseBounties(content));
        }).fail(function () {
            listEl.innerHTML = '';
            var err = document.createElement('div');
            err.className = 'sw-bb-empty';
            err.textContent = 'Could not load bounties.';
            listEl.appendChild(err);
        });
    }

    function buildModule() {
        var isMainspace = mw.config.get('wgNamespaceNumber') === 0;
        var currentTitle = (mw.config.get('wgTitle') || '').trim();
        var canUseCurrentPage = isMainspace && currentTitle.length > 0;
        var mode = canUseCurrentPage ? 'this' : 'missing';

        var section = document.createElement('section');
        section.id = MODULE_ID;
        section.className = 'rail-module';

        // Header
        var header = document.createElement('div');
        header.className = 'sw-bb-header';

        var heading = document.createElement('h2');
        heading.textContent = 'Bounty Board';

        var editLink = document.createElement('a');
        editLink.className = 'sw-bb-edit-link';
        editLink.href = mw.util.getUrl(BOARD_PAGE);
        editLink.textContent = 'View all';

        header.appendChild(heading);
        header.appendChild(editLink);
        section.appendChild(header);

        // Scrollable bounty list
        var listEl = document.createElement('div');
        listEl.className = 'sw-bb-list';
        listEl.innerHTML = '<div class="sw-bb-empty">Loading bounties...</div>';
        section.appendChild(listEl);

        // Report toggle button
        var reportBtn = document.createElement('button');
        reportBtn.type = 'button';
        reportBtn.className = 'sw-bb-btn sw-bb-report-btn';
        reportBtn.textContent = 'Report Missing Page / Content';
        section.appendChild(reportBtn);

        // Collapsible Report Form
        var form = document.createElement('form');
        form.className = 'sw-bb-form';

        var toggleRow = document.createElement('div');
        toggleRow.className = 'sw-bb-toggle-row';

        var thisBtn = document.createElement('button');
        thisBtn.type = 'button';
        thisBtn.className = 'sw-bb-toggle' + (mode === 'this' ? ' active' : '');
        thisBtn.textContent = 'This Page';
        if (!canUseCurrentPage) {
            thisBtn.disabled = true;
            thisBtn.style.opacity = '0.4';
            thisBtn.style.cursor = 'not-allowed';
            thisBtn.setAttribute('title', 'Only available on article pages');
        }

        var missingBtn = document.createElement('button');
        missingBtn.type = 'button';
        missingBtn.className = 'sw-bb-toggle' + (mode === 'missing' ? ' active' : '');
        missingBtn.textContent = 'Missing Page';

        toggleRow.appendChild(thisBtn);
        toggleRow.appendChild(missingBtn);
        form.appendChild(toggleRow);

        var pageLabel = document.createElement('label');
        pageLabel.className = 'sw-bb-field-label';
        pageLabel.textContent = 'Page Name';
        form.appendChild(pageLabel);

        var pageInput = document.createElement('input');
        pageInput.type = 'text';
        pageInput.className = 'sw-bb-input';
        pageInput.maxLength = MAX_PAGE_LEN;
        pageInput.placeholder = 'e.g. Fire Fish Soup';
        if (mode === 'this') {
            pageInput.value = currentTitle;
            pageInput.readOnly = true;
        }
        form.appendChild(pageInput);

        var issueLabel = document.createElement('label');
        issueLabel.className = 'sw-bb-field-label';
        var issueTitleSpan = document.createElement('span');
        issueTitleSpan.textContent = 'What is missing or outdated?';
        var counterSpan = document.createElement('span');
        counterSpan.className = 'sw-bb-counter';
        counterSpan.textContent = '0/' + MAX_ISSUE_LEN;
        issueLabel.appendChild(issueTitleSpan);
        issueLabel.appendChild(counterSpan);
        form.appendChild(issueLabel);

        var issueInput = document.createElement('input');
        issueInput.type = 'text';
        issueInput.className = 'sw-bb-input';
        issueInput.maxLength = MAX_ISSUE_LEN;
        issueInput.placeholder = 'e.g. Needs Images or Page Content';
        form.appendChild(issueInput);

        var submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.className = 'sw-bb-btn sw-bb-submit-btn';
        submitBtn.textContent = 'Post to Bounty Board';
        form.appendChild(submitBtn);

        var statusEl = document.createElement('div');
        statusEl.className = 'sw-bb-status';
        form.appendChild(statusEl);

        section.appendChild(form);

        // Discord button with wiki logo
        var discordLink = document.createElement('a');
        discordLink.className = 'sw-bb-btn sw-bb-discord-btn';
        discordLink.href = DISCORD_URL;
        discordLink.target = '_blank';
        discordLink.rel = 'noopener noreferrer';

        var discordIcon = document.createElement('img');
        discordIcon.className = 'sw-bb-discord-icon';
        discordIcon.src = mw.util.getUrl('Special:FilePath/' + DISCORD_ICON_FILE);
        discordIcon.alt = '';
        discordIcon.setAttribute('aria-hidden', 'true');
        discordIcon.addEventListener('error', function () {
            discordIcon.style.display = 'none';
        });

        var discordText = document.createElement('span');
        discordText.textContent = 'Need Help? Join the Discord';

        discordLink.appendChild(discordIcon);
        discordLink.appendChild(discordText);
        section.appendChild(discordLink);

        // Form Interactions
        reportBtn.addEventListener('click', function () {
            var isOpen = form.style.display === 'block';
            form.style.display = isOpen ? 'none' : 'block';
            if (!isOpen) {
                (mode === 'this' ? issueInput : pageInput).focus();
            }
        });

        thisBtn.addEventListener('click', function () {
            if (!canUseCurrentPage) return;
            mode = 'this';
            thisBtn.className = 'sw-bb-toggle active';
            missingBtn.className = 'sw-bb-toggle';
            pageInput.value = currentTitle;
            pageInput.readOnly = true;
            issueInput.focus();
        });

        missingBtn.addEventListener('click', function () {
            mode = 'missing';
            missingBtn.className = 'sw-bb-toggle active';
            thisBtn.className = 'sw-bb-toggle';
            pageInput.value = '';
            pageInput.readOnly = false;
            pageInput.focus();
        });

        issueInput.addEventListener('input', function () {
            counterSpan.textContent = issueInput.value.length + '/' + MAX_ISSUE_LEN;
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            statusEl.textContent = '';

            var cleanPage = sanitizeText(mode === 'this' ? currentTitle : pageInput.value, MAX_PAGE_LEN);
            var cleanIssue = sanitizeText(issueInput.value, MAX_ISSUE_LEN);

            if (!cleanPage) {
                statusEl.style.color = '#fff1a8';
                statusEl.textContent = 'Please enter a page name.';
                return;
            }
            if (!cleanIssue) {
                statusEl.style.color = '#fff1a8';
                statusEl.textContent = 'Please briefly describe what is missing or outdated.';
                return;
            }

            var isDuplicate = cachedBounties.some(function (b) {
                return b.page.toLowerCase() === cleanPage.toLowerCase() &&
                    b.issue.toLowerCase() === cleanIssue.toLowerCase();
            });
            if (isDuplicate) {
                statusEl.style.color = '#fff1a8';
                statusEl.textContent = 'That exact bounty is already on the board.';
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Posting...';

            var newLine = '* [[' + cleanPage + ']] | ' + cleanIssue;

            new mw.Api().postWithEditToken({
                action: 'edit',
                title: BOARD_PAGE,
                appendtext: '\n' + newLine,
                summary: 'Bounty report: ' + cleanPage + ' - ' + cleanIssue
            }).done(function () {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Post to Bounty Board';
                issueInput.value = '';
                counterSpan.textContent = '0/' + MAX_ISSUE_LEN;
                if (mode === 'missing') {
                    pageInput.value = '';
                }
                statusEl.style.color = '#fcde7e';
                statusEl.textContent = 'Added to the Bounty Board!';
                loadBounties(listEl);

                setTimeout(function () {
                    form.style.display = 'none';
                    statusEl.textContent = '';
                }, 1400);
            }).fail(function () {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Post to Bounty Board';
                statusEl.style.color = '#ff9e9e';
                statusEl.innerHTML =
                    'Could not auto-submit. <a href="' +
                    mw.util.getUrl(BOARD_PAGE, { action: 'edit' }) +
                    '" style="color:#fff1a8; text-decoration:underline;">Click here to add it directly</a>.';
            });
        });

        loadBounties(listEl);
        return section;
    }

    function mount(attemptsLeft) {
        if (document.getElementById(MODULE_ID)) {
            return;
        }

        var rail = document.querySelector('#WikiaRail') || document.querySelector('.right-rail-wrapper');
        if (!rail) {
            if (attemptsLeft > 0) {
                setTimeout(function () {
                    mount(attemptsLeft - 1);
                }, 250);
            }
            return;
        }

        injectStyles();
        var moduleEl = buildModule();
        rail.insertBefore(moduleEl, rail.firstChild);
    }

    mw.loader.using(['mediawiki.api', 'mediawiki.util']).done(function () {
        $(function () {
            mount(16);
        });
    });
})();