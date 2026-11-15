/*
  Compare panel for item tables.

  - Add the class av-comparable to a wikitable.
  - Plain tables: one item per row, name in the first column.
  - Grouped tables (made by Module:Gear): several items per row. The table carries
    data-av-span, the number of cells in one item (name + stats).
  - Click an item to pick it, then press Compare to see two items side by side.
    Better numbers are highlighted.
  - Optional on a header cell: data-better="low" (lower wins) or
    data-better="none" (no highlight). The default is higher wins.

  No network requests. Does not touch location.hash.
  Without JS, the tables are unchanged.
 */
( function () {
    'use strict';

    // Items that can be compared at once (raise MAX_ITEMS later for multi-item comparison)
    const MAX_ITEMS = 2;
    const MIN_ITEMS = 2;

    const itemByCell = new WeakMap();
    const itemByBox  = new WeakMap();

    let picked     = [];
    let bar        = null;
    let statusEl   = null;
    let compareBtn = null;
    let panel      = null;
    let panelBody  = null;
    let lastFocus  = null;

    function cellText( cell ) {
        return cell.textContent.replace( /\s+/g, ' ' ).trim();
    }

    // First number in a cell: "12 (+3)" gives 12, "1,200" gives 1200, "Fast" gives null
    function getNumber( text ) {
        const match = text.replace( /,/g, '' ).match( /-?\d+(\.\d+)?/ );
        return match ? parseFloat( match[ 0 ] ) : null;
    }

    // The heading row: no data cells, and not the row of group headings
    function findHeadRow( table ) {
        return Array.from( table.rows ).find( row => {
            return !row.querySelector( 'td' ) && !row.querySelector( 'th.av-group' );
        } ) || null;
    }

    // One entry per column, so a heading that spans two columns appears twice
    function expandHeaders( headRow ) {
        const columns = [];
        Array.from( headRow.cells ).forEach( cell => {
            for ( let index = 0; index < cell.colSpan; index++ ) {
                columns.push( cell );
            }
        } );
        return columns;
    }

    // Cut a row into blocks of cells, one block per item (span 0 means the whole row)
    function splitRow( row, span ) {
        const blocks = [];
        let column   = 0;

        Array.from( row.cells ).forEach( cell => {
            const index = span > 0 ? Math.floor( column / span ) : 0;
            if ( !blocks[ index ] ) {
                blocks[ index ] = { index: index, start: index * span, cells: [] };
            }
            blocks[ index ].cells.push( cell );
            column += cell.colSpan;
        } );
        return blocks.filter( Boolean );
    }

    // Read one item into a name, a group label and a list of stats
    function describe( item ) {
        const stats = [];
        let column  = item.start;

        item.cells.forEach( ( cell, index ) => {
            const head = item.headers[ column ];
            if ( index > 0 && head ) {
                const text = cellText( cell );
                stats.push( {
                    label:  cellText( head ),
                    text:   text,
                    number: getNumber( text ),
                    better: head.dataset.better || 'high'
                } );
            }
            column += cell.colSpan;
        } );

        return { name: item.name, group: item.group, stats: stats };
    }

    // The winning number for one stat row, or null when there is nothing to highlight
    function bestOf( values, rule ) {
        if ( rule === 'none' ) {
            return null;
        }
        const numbers = values
            .filter( value => value && value.number !== null )
            .map( value => value.number );
        if ( numbers.length < 2 ) {
            return null;
        }
        const top = rule === 'low' ? Math.min( ...numbers ) : Math.max( ...numbers );
        return numbers.every( number => number === top ) ? null : top;
    }

    function buildTable( items ) {
        const labels   = [];
        const betterBy = {};

        items.forEach( item => {
            item.stats.forEach( stat => {
                if ( !labels.includes( stat.label ) ) {
                    labels.push( stat.label );
                    betterBy[ stat.label ] = stat.better;
                }
            } );
        } );

        const table   = document.createElement( 'table' );
        const headRow = table.createTHead().insertRow();
        table.className = 'av-compare-table';

        headRow.appendChild( document.createElement( 'th' ) );
        items.forEach( item => {
            const th = document.createElement( 'th' );
            th.textContent = item.name;
            if ( item.group ) {
                const small = document.createElement( 'small' );
                small.textContent = item.group;
                th.append( document.createElement( 'br' ), small );
            }
            headRow.appendChild( th );
        } );

        const body = table.createTBody();
        labels.forEach( label => {
            const row    = body.insertRow();
            const values = items.map( item => item.stats.find( stat => stat.label === label ) );
            const best   = bestOf( values, betterBy[ label ] );

            row.insertCell().textContent = label;
            values.forEach( value => {
                const cell = row.insertCell();
                cell.textContent = value ? value.text : '—';
                if ( best !== null && value && value.number === best ) {
                    cell.className = 'av-best';
                }
            } );
        } );

        return table;
    }

    function buildBar() {
        bar = document.createElement( 'div' );
        bar.className = 'av-compare-bar';

        statusEl = document.createElement( 'span' );

        compareBtn = document.createElement( 'button' );
        compareBtn.type = 'button';
        compareBtn.textContent = 'Compare';
        compareBtn.addEventListener( 'click', openPanel );

        const clearBtn = document.createElement( 'button' );
        clearBtn.type = 'button';
        clearBtn.textContent = 'Clear';
        clearBtn.addEventListener( 'click', clearAll );

        bar.append( statusEl, compareBtn, clearBtn );
        document.body.appendChild( bar );
    }

    function buildPanel() {
        panel = document.createElement( 'div' );
        panel.className = 'av-compare';
        panel.setAttribute( 'role', 'dialog' );
        panel.setAttribute( 'aria-label', 'Item comparison' );
        panel.tabIndex = -1;

        panelBody = document.createElement( 'div' );

        const closeBtn = document.createElement( 'button' );
        closeBtn.type = 'button';
        closeBtn.textContent = '✕ Close';
        closeBtn.addEventListener( 'click', () => closePanel( true ) );

        panel.append( panelBody, closeBtn );
        document.body.appendChild( panel );
    }

    function updateBar() {
        if ( !bar ) {
            buildBar();
        }
        const names   = picked.map( item => item.name ).join( ' vs ' );
        const missing = MIN_ITEMS - picked.length;

        statusEl.textContent = missing > 0 && picked.length > 0
            ? names + ' — pick ' + missing + ' more'
            : names;
        compareBtn.disabled = picked.length < MIN_ITEMS;
        bar.classList.toggle( 'av-open', picked.length > 0 );
    }

    // Tint (or untint) every cell of an item
    function setPicked( item, on ) {
        item.cells.forEach( cell => cell.classList.toggle( 'av-picked', on ) );
    }

    function openPanel() {
        if ( picked.length < MIN_ITEMS ) {
            return;
        }
        if ( !panel ) {
            buildPanel();
        }
        const items = picked.map( describe );

        // Remember where to return focus, then build the table and clear the picks
        lastFocus = picked[ picked.length - 1 ].box;
        panelBody.replaceChildren( buildTable( items ) );
        clearAll();

        panel.classList.add( 'av-open' );
        panel.focus( { preventScroll: true } );
    }

    function closePanel( returnFocus ) {
        if ( !panel || !panel.classList.contains( 'av-open' ) ) {
            return;
        }
        panel.classList.remove( 'av-open' );
        if ( returnFocus && lastFocus ) {
            lastFocus.focus( { preventScroll: true } );
        }
    }

    function clearAll() {
        picked.forEach( item => {
            setPicked( item, false );
            item.box.checked = false;
        } );
        picked = [];
        updateBar();
    }

    // Turn every item of a table into something pickable
    function initTable( table ) {
        if ( table.dataset.avReady ) {
            return;
        }
        table.dataset.avReady = '1';

        const headRow = findHeadRow( table );
        if ( !headRow ) {
            return;
        }

        const headers    = expandHeaders( headRow );
        const span       = Number( table.dataset.avSpan ) || 0;
        const groupHeads = Array.from( table.querySelectorAll( 'th.av-group' ) );

        Array.from( table.rows ).forEach( row => {
            if ( !row.querySelector( 'td' ) ) {
                return;
            }
            splitRow( row, span ).forEach( block => {
                const nameCell = block.cells[ 0 ];
                const name     = cellText( nameCell );

                // Padding cells in a shorter group have no name, so they are not items
                if ( name === '' ) {
                    return;
                }

                const box  = document.createElement( 'input' );
                const head = groupHeads[ block.index ];
                const item = {
                    name:    name,
                    group:   head ? cellText( head ) : '',
                    cells:   block.cells,
                    start:   block.start,
                    headers: headers,
                    box:     box
                };

                box.type = 'checkbox';
                box.className = 'av-pick';
                box.setAttribute( 'aria-label', 'Compare ' + name );
                nameCell.insertBefore( box, nameCell.firstChild );
                nameCell.classList.add( 'av-itemname' );

                item.cells.forEach( cell => {
                    cell.classList.add( 'av-pickcell' );
                    itemByCell.set( cell, item );
                } );
                itemByBox.set( box, item );
            } );
        } );
    }

    // Tick or untick an item (the oldest pick is dropped when the limit is reached)
    document.addEventListener( 'change', event => {
        const box = event.target;
        if ( !box.classList || !box.classList.contains( 'av-pick' ) ) {
            return;
        }
        const item = itemByBox.get( box );
        if ( !item ) {
            return;
        }

        if ( box.checked ) {
            picked.push( item );
            setPicked( item, true );
            while ( picked.length > MAX_ITEMS ) {
                const dropped = picked.shift();
                setPicked( dropped, false );
                dropped.box.checked = false;
            }
        } else {
            picked = picked.filter( other => other !== item );
            setPicked( item, false );
        }
        updateBar();
    } );

    // Clicks: outside the panel closes it, otherwise a click on an item picks it
    document.addEventListener( 'click', event => {
        if ( panel && panel.classList.contains( 'av-open' ) ) {
            if ( !event.target.closest( '.av-compare, .av-compare-bar' ) ) {
                closePanel( false );
            }
            return;
        }

        const cell = event.target.closest( 'td.av-pickcell' );
        if ( !cell ) {
            return;
        }
        if ( event.target.closest( 'a, button, input, label, select, textarea' ) ) {
            return;
        }
        if ( window.getSelection().toString() ) {
            return;
        }
        itemByCell.get( cell ).box.click();
    } );

    // Hover: light up every cell of the item under the pointer
    function setHover( event, on ) {
        const cell = event.target.closest ? event.target.closest( 'td.av-pickcell' ) : null;
        if ( !cell ) {
            return;
        }
        itemByCell.get( cell ).cells.forEach( member => member.classList.toggle( 'av-hover', on ) );
    }
    document.addEventListener( 'mouseover', event => setHover( event, true ) );
    document.addEventListener( 'mouseout', event => setHover( event, false ) );

    document.addEventListener( 'keydown', event => {
        if ( event.key === 'Escape' ) {
            closePanel( true );
        }
    } );

    mw.hook( 'wikipage.content' ).add( $content => {
        $content.find( 'table.av-comparable' ).each( ( index, table ) => initTable( table ) );
    } );
}() );