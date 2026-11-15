/**
 * Isolated Multi-Table Tracker + Points Calculator + Multiplier Dropdown
 * Scopes tracking overlays, shared multi-table groups, point totals, and multipliers natively.
 */
mw.hook('wikipage.content').add(function($content) {
    // 1. STRICT SAFEGUARD: Instantly abort if our custom table class is not present in the content
    var contentEl = $content && $content.get ? $content.get(0) : $content;
    if (!contentEl) return;

    var targetTables = contentEl.querySelectorAll('.selectable-tracker-table');
    if (!targetTables.length) return;

    // 2. RUNTIME INLINE STYLE INJECTION
    var styleId = 'tracker-table-isolated-styles';
    if (!document.getElementById(styleId)) {
        var styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.innerHTML = 
            '.selectable-tracker-table tr { cursor: pointer; } ' +
            '.selectable-tracker-table tr.row-highlighted td { background-color: #1a3a5f !important; color: #ffffff !important; } ' +
            '.table-counter-container { display: flex; gap: 16px; align-items: center; justify-content: center; background: #2a2a2a; color: #ffffff; padding: 12px 24px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 16px rgba(0,0,0,0.2); z-index: 10; font-family: sans-serif; font-weight: bold; user-select: none; margin-top: -1px; width: fit-content; margin-left: auto; margin-right: auto; } ' +
            '.clear-selection-btn, .tracker-clear-all { color: #ff5f5f; cursor: pointer; transition: color 0.15s ease; } ' +
            '.clear-selection-btn:hover, .tracker-clear-all:hover { color: #ff2a2a; text-decoration: underline; } ' +
            '.counter-text { border-left: 1px solid #444444; padding-left: 12px; color: #dddddd; } ' +
            '.tracker-multiplier-select { background: #1e1e1e; color: #ffffff; border: 1px solid #555555; border-radius: 6px; padding: 6px 10px; font-weight: bold; font-family: sans-serif; cursor: pointer; } ' +
            '.tracker-multiplier-select:focus { outline: none; border-color: #4da6ff; }';
        document.head.appendChild(styleEl);
    }

    // 2.5 INJECT MULTIPLIER DROPDOWNS INTO ANY .tracker-multiplier-slot
    var multiplierSlots = contentEl.querySelectorAll('.tracker-multiplier-slot[data-tracker-target]');
    Array.prototype.forEach.call(multiplierSlots, function(slot) {
        if (slot.querySelector('select')) return;

        var targetId = slot.getAttribute('data-tracker-target');
        var rawOptions = slot.getAttribute('data-multipliers') || 'Score Multiplier x1 (Easy):1,Score Multiplier x2 (Normal):2,Score Multiplier x3 (Hard):3,Score Multiplier x5 (Ultra):5';
        var multStorageKey = 'wiki_table_tracker_mult_' + targetId;
        var savedMult = localStorage.getItem(multStorageKey);

        var selectEl = document.createElement('select');
        selectEl.className = 'tracker-multiplier-select';
        selectEl.setAttribute('data-tracker-target', targetId);

        rawOptions.split(',').forEach(function(pair) {
            var parts = pair.split(':');
            var label = (parts.shift() || '').trim();
            var rawVal = parts.pop();
            var val = rawVal !== undefined ? parseFloat(rawVal.trim()) : 1;
            if (isNaN(val)) val = 1;

            var opt = document.createElement('option');
            opt.value = val;
            opt.textContent = label;
            if (savedMult !== null && parseFloat(savedMult) === val) {
                opt.selected = true;
            }
            selectEl.appendChild(opt);
        });

        selectEl.addEventListener('change', function() {
            localStorage.setItem(multStorageKey, selectEl.value);
            syncProgressById(targetId);
        });

        slot.appendChild(selectEl);
    });

    // 3. MAIN SYNCHRONIZATION LOOP (Supports standalone tables, grouped tables, base score, and multipliers)
    function syncProgressById(tableId) {
        var storageKey = 'wiki_table_tracker_' + tableId;
        var groupTables = document.querySelectorAll('.selectable-tracker-table[data-tableid="' + tableId + '"]');
        var isMultiTableGroup = groupTables.length > 1;
        var selectedPoints = 0;
        var savedIds = [];

        Array.prototype.forEach.call(groupTables, function(tbl) {
            var rows = tbl.querySelectorAll('tr:not(:first-child)');
            var highlightedRows = tbl.querySelectorAll('tr.row-highlighted');

            // Update individual table counter bar (shown only for standalone single tables)
            var counterBar = tbl.nextElementSibling;
            if (counterBar && counterBar.classList.contains('table-counter-container')) {
                if (isMultiTableGroup) {
                    counterBar.style.display = 'none';
                } else {
                    var txt = counterBar.querySelector('.counter-text');
                    if (txt) txt.innerText = '(' + highlightedRows.length + '/' + rows.length + ')';
                    counterBar.style.display = highlightedRows.length > 0 ? 'flex' : 'none';
                }
            }

            // Collect saved row IDs and sum the Points column (last <td>) of highlighted rows
            Array.prototype.forEach.call(highlightedRows, function(row) {
                var rowId = row.getAttribute('data-rowid');
                if (rowId) savedIds.push(rowId);

                var lastCell = row.querySelector('td:last-child');
                if (lastCell) {
                    var pointsText = lastCell.textContent.trim();
                    var points = parseFloat(pointsText.replace(/[^0-9.-]+/g, ''));
                    if (!isNaN(points)) selectedPoints += points;
                }
            });
        });

        // Save combined state across all tables sharing this tableId
        localStorage.setItem(storageKey, JSON.stringify(savedIds));

        // Read active multiplier and base score (defaults to 500 when a multiplier slot is present)
        var multiplier = 1;
        var baseScore = 0;
        var multSlot = document.querySelector('.tracker-multiplier-slot[data-tracker-target="' + tableId + '"]');
        var multSelect = document.querySelector('.tracker-multiplier-select[data-tracker-target="' + tableId + '"]');

        if (multSlot) {
            var rawBase = multSlot.getAttribute('data-base-points');
            baseScore = (rawBase !== null && rawBase !== '') ? parseFloat(rawBase) : 500;
            if (isNaN(baseScore)) baseScore = 500;
        }
        if (multSelect) {
            var parsedMult = parseFloat(multSelect.value);
            if (!isNaN(parsedMult)) multiplier = parsedMult;
        }

        // Calculate total: (Base Score + Selected Row Points) * Multiplier
        var finalPoints = Math.round((baseScore + selectedPoints) * multiplier);

        var pointDisplays = document.querySelectorAll('.tracker-points-total[data-tracker-target="' + tableId + '"]');
        Array.prototype.forEach.call(pointDisplays, function(display) {
            display.textContent = finalPoints;
        });
    }

    // 4. HYDRATE PROGRESS & INJECT PER-TABLE BARS
    var processedIds = {};
    Array.prototype.forEach.call(targetTables, function(table) {
        var tableId = table.getAttribute('data-tableid') || 'default-table';
        var storageKey = 'wiki_table_tracker_' + tableId;
        var savedData = localStorage.getItem(storageKey);
        var rows = table.querySelectorAll('tr:not(:first-child)');

        // Build out a localized counter bar appended directly beneath this specific table node
        var nextEl = table.nextElementSibling;
        if (!nextEl || !nextEl.classList.contains('table-counter-container')) {
            var localCounterBar = document.createElement('div');
            localCounterBar.className = 'table-counter-container';
            localCounterBar.style.display = 'none';
            localCounterBar.innerHTML = '<span class="clear-selection-btn">✖ Clear selection</span><span class="counter-text">(0/0)</span>';
            table.parentNode.insertBefore(localCounterBar, table.nextSibling);
        }

        if (savedData) {
            try {
                var parsedIds = JSON.parse(savedData);
                Array.prototype.forEach.call(rows, function(row) {
                    var rId = row.getAttribute('data-rowid');
                    if (rId && parsedIds.indexOf(rId.toString()) !== -1) {
                        row.classList.add('row-highlighted');
                    }
                });
            } catch(e) { console.error(e); }
        }

        if (!processedIds[tableId]) {
            processedIds[tableId] = true;
            syncProgressById(tableId);
        }
    });

    // 5. GLOBAL DELEGATED CLICK EVENT CAPTURE (Bind once)
    if (!window._trackerListenersBound) {
        window._trackerListenersBound = true;

        document.addEventListener('click', function(event) {
            if (event.target.closest('a')) return;

            var clickedRow = event.target.closest('.selectable-tracker-table tr');
            if (!clickedRow || clickedRow.matches('tr:first-child')) return;

            event.preventDefault();
            var parentTable = clickedRow.closest('.selectable-tracker-table');
            var isSingleSelect = parentTable.classList.contains('single-select-table');
            var isAlreadySelected = clickedRow.classList.contains('row-highlighted');

            // Enforce max 1 selection on tables with "single-select-table"
            if (isSingleSelect || parentTable.getAttribute('data-single-select') === 'true') {
                var otherRows = parentTable.querySelectorAll('tr.row-highlighted');
                Array.prototype.forEach.call(otherRows, function(otherRow) {
                    otherRow.classList.remove('row-highlighted');
                });
            }

            if (!isAlreadySelected) {
                clickedRow.classList.add('row-highlighted');
            } else if (!isSingleSelect && parentTable.getAttribute('data-single-select') !== 'true') {
                clickedRow.classList.remove('row-highlighted');
            }
            
            var tableId = parentTable.getAttribute('data-tableid') || 'default-table';
            syncProgressById(tableId);
        });

        // 6. ISOLATED RESET BUTTON LOGIC (Single table bar + Master Clear All button)
        document.addEventListener('click', function(event) {
            // Single table clear button
            if (event.target.classList.contains('clear-selection-btn')) {
                var counterContainer = event.target.closest('.table-counter-container');
                if (!counterContainer) return;
                
                var targetTable = counterContainer.previousElementSibling;
                if (targetTable && targetTable.classList.contains('selectable-tracker-table')) {
                    var rows = targetTable.querySelectorAll('tr.row-highlighted');
                    Array.prototype.forEach.call(rows, function(row) {
                        row.classList.remove('row-highlighted');
                    });
                    var tableId = targetTable.getAttribute('data-tableid') || 'default-table';
                    syncProgressById(tableId);
                }
            }

            // Master "Clear All" button for multi-table calculators
            if (event.target.classList.contains('tracker-clear-all')) {
                var targetId = event.target.getAttribute('data-tracker-target');
                if (!targetId) return;

                var groupTables = document.querySelectorAll('.selectable-tracker-table[data-tableid="' + targetId + '"]');
                Array.prototype.forEach.call(groupTables, function(tbl) {
                    var highlighted = tbl.querySelectorAll('tr.row-highlighted');
                    Array.prototype.forEach.call(highlighted, function(row) {
                        row.classList.remove('row-highlighted');
                    });
                });
                syncProgressById(targetId);
            }
        });
    }
});

// 7. LINK UNDERLINE OVERRIDE (Desktop & Mobile Light/Dark Themes)
$(function() {
    var themeStyleId = 'fandom-link-underline-override';
    if (!document.getElementById(themeStyleId)) {
        var themeStyleEl = document.createElement('style');
        themeStyleEl.id = themeStyleId;
        themeStyleEl.innerHTML = 
            /* Desktop Selectors */
            'body.theme-fandomdesktop-light .mw-parser-output p a, ' +
            'body.theme-fandomdesktop-light .mw-parser-output li a, ' +
            'body.theme-fandomdesktop-dark .mw-parser-output p a, ' +
            'body.theme-fandomdesktop-dark .mw-parser-output li a, ' +
            /* Mobile Selectors */
            'body.theme-fandommobile-light .article-body p a, ' +
            'body.theme-fandommobile-light .article-body li a, ' +
            'body.theme-fandommobile-dark .article-body p a, ' +
            'body.theme-fandommobile-dark .article-body li a { ' +
            '    text-decoration: none !important; ' +
            '}';
        document.head.appendChild(themeStyleEl);
    }
});
/* === NTE Character Build Calculator Loader === */
mw.hook('wikipage.content').add(function($content) {
    if ($content.find('#char-build-calculator').length && !window.__nteCalcLoaded) {
        window.__nteCalcLoaded = true;
        importArticle({
            type: 'script',
            article: 'MediaWiki:BuildCalculator.js'
        });
    }
});