/**
 * MasterPanel (gadget)
 *
 * Makes text or templates clickable (a "box"). Clicking a box shows its
 * content in a panel beside, above or below it.
 *
 * Files:      MediaWiki:Gadget-MasterPanel.js and MediaWiki:Gadget-MasterPanel.css
 * Definition: * MasterPanel[ResourceLoader|default]|MasterPanel.js|MasterPanel.css
 * Defaults:   see DEFAULTS below
 *
 * @author Woajodjas
 */
/*jshint curly:false, jquery:true, esversion:6*/
/*global mw */

mw.hook('wikipage.content').add(function ($content) {
    'use strict';

    if (!$content.find('.mp-master').length) return;

    const SVG_NS = 'http://www.w3.org/2000/svg';

    const DEFAULTS = Object.freeze({
        full: false, equal: false, text: true, zoomText: false,
        zoom: false, nav: false, arrow: false, compact: false
    });

    const CLASS = Object.freeze({
        master: 'mp-master', box: 'mp-box', content: 'mp-content', contentPane: 'mp-content-pane',
        active: 'mp-active', shown: 'mp-shown', vertical: 'mp-vertical', full: 'mp-full',
        equal: 'mp-equal', sticky: 'mp-sticky', zoomed: 'mp-zoomed', boxesZoomed: 'mp-boxes-zoomed',
        noText: 'mp-no-text', noZoomText: 'mp-no-zoom-text',
        controls: 'mp-controls', controlsInner: 'mp-controls-inner', compact: 'mp-compact', expanded: 'mp-expanded',
        compactButton: 'mp-compact-btn', zoomButton: 'mp-zoom', navButton: 'mp-nav-btn',
        prevButton: 'mp-prev-btn', nextButton: 'mp-next-btn'
    });

    const SIDES = Object.freeze(['left', 'right', 'top', 'bottom']);
    const PANE_SELECTOR = SIDES.map(side => ':scope > .mp-' + side).join(', ');
    const STICKY_VALUES = Object.freeze(['top', 'bottom', 'left', 'right', 'boxes', 'content']);
    const STICKY_MODES = Object.freeze(['auto', 'css', 'js']);

    const ALIGN_VALUES = Object.freeze({
        'start': 'flex-start', 'flex-start': 'flex-start',
        'end': 'flex-end', 'flex-end': 'flex-end',
        'center': 'center', 'stretch': 'stretch'
    });

    const LABELS = Object.freeze({
        zoom: 'Zoom', unzoom: 'Exit zoom',
        nav: 'Expand navigation', unnav: 'Exit expand navigation',
        prev: 'Previous content', next: 'Next content', compact: 'More options'
    });

    const ICONS = Object.freeze({
        zoom: 'M10 2h4v4M14 2L9 7M6 14H2v-4M2 14l5-5',
        unzoom: 'M14 6h-4V2M10 6l5-5M2 10h4v4M6 10l-5 5',
        nav: 'M3 4h10M3 8h10M3 12h10',
        unnav: 'M3 4h10M3 8h10M3 12h10',
        prev: 'M10 12L6 8l4-4',
        next: 'M6 12l4-4-4-4',
        compact: 'M3 8h2M7 8h2M11 8h2'
    });

    const TOGGLES = Object.freeze({
        zoom: { button: CLASS.zoomButton, state: CLASS.zoomed, other: CLASS.boxesZoomed, off: 'zoom', on: 'unzoom' },
        nav: { button: CLASS.navButton, state: CLASS.boxesZoomed, other: CLASS.zoomed, off: 'nav', on: 'unnav' }
    });

    function toAttribute(name) {
        return 'data-' + name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    }

    function toSize(value) {
        value = String(value).trim();
        if (/^\d+(\.\d+)?$/.test(value)) return value + 'px';
        return /^\d+(\.\d+)?(px|%|em|rem|vw|vh)$/.test(value) ? value : null;
    }

    function toSizes(raw, max) {
        const sizes = String(raw).trim().split(/[\s,]+/).map(toSize);
        return sizes.length > max || sizes.includes(null) ? null : sizes;
    }

    function sizeList(max) {
        return raw => {
            const sizes = toSizes(raw, max);
            return sizes && sizes.join(' ');
        };
    }

    function toAlign(value) {
        value = String(value).trim().toLowerCase();
        return ALIGN_VALUES.hasOwnProperty(value) ? ALIGN_VALUES[value] : null;
    }

    function setAttributes(element, attributes) {
        Object.keys(attributes).forEach(name => element.setAttribute(name, attributes[name]));
        return element;
    }

    function createIcon(pathData) {
        const svg = setAttributes(document.createElementNS(SVG_NS, 'svg'), {
            'viewBox': '0 0 16 16', 'width': 16, 'height': 16, 'aria-hidden': 'true'
        });

        svg.appendChild(setAttributes(document.createElementNS(SVG_NS, 'path'), {
            'd': pathData, 'fill': 'none', 'stroke': 'currentColor',
            'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
        }));

        return svg;
    }

    const VARIABLES = Object.freeze({
        width: ['--mp-width', sizeList(1)],
        height: ['--mp-height', sizeList(1)],
        gap: ['--mp-gap', sizeList(2)],
        stickyOffset: ['--mp-sticky-offset', sizeList(1)],
        align: ['--mp-align', toAlign],
        leftAlign: ['--mp-left-align', toAlign],
        rightAlign: ['--mp-right-align', toAlign],
        topAlign: ['--mp-top-align', toAlign],
        bottomAlign: ['--mp-bottom-align', toAlign]
    });

    const KNOWN_OPTIONS = Object.freeze(
        ['class', 'full', 'equal', 'text', 'zoomText', 'sticky', 'stickyMode', 'zoom', 'nav', 'arrow', 'compact', 'ready', 'open']
            .concat(Object.keys(VARIABLES), SIDES)
    );

    const MasterPanel = {
        build: function (master) {
            if (master.dataset.ready) return;
            master.dataset.ready = '1';

            this.checkOptions(master);
            this.applyClasses(master);
            master.classList.toggle(CLASS.vertical, !!master.querySelector(':scope > .mp-top, :scope > .mp-bottom'));
            master.classList.toggle(CLASS.noText, !this.isEnabled(master, 'text'));
            master.classList.toggle(CLASS.noZoomText, !this.isEnabled(master, 'zoomText'));
            this.applyVariables(master);
            this.applyPaneSizes(master);

            if (!this.markContentPane(master) && this.isEnabled(master, 'full')) {
                console.warn('[MasterPanel] data-full needs a pane with mp-content blocks');
            }

            this.setupControls(master);
            this.applyLayoutModes(master);
            this.updateFull(master);
            this.addHandlers(master);
        },

        warnInvalid: function (name, raw) {
            console.warn(`[MasterPanel] invalid ${toAttribute(name)}="${raw}"`);
        },

        isEnabled: function (master, name) {
            const value = master.dataset[name];
            return value === undefined ? !!DEFAULTS[name] : !['false', '0', 'no'].includes(value);
        },

        checkOptions: function (master) {
            Object.keys(master.dataset).filter(name => !KNOWN_OPTIONS.includes(name)).forEach(name => {
                const hint = name === 'id'
                    ? 'data-id goes on mp-box and mp-content, not on the panel'
                    : 'visual styling goes in style or CSS, not in data- attributes';

                console.warn(`[MasterPanel] unknown option ${toAttribute(name)} (${hint})`);
            });
        },

        applyClasses: function (master) {
            String(master.dataset.class || '').split(/\s+/).filter(Boolean).forEach(name => {
                if (/^[A-Za-z0-9_-]+$/.test(name)) master.classList.add(CLASS.master + '-' + name);
                else console.warn(`[MasterPanel] invalid data-class name "${name}"`);
            });
        },

        applyVariables: function (master) {
            Object.keys(VARIABLES).forEach(name => {
                const raw = master.dataset[name];
                if (raw === undefined) return;

                const [variable, clean] = VARIABLES[name];
                const value = clean(raw);

                if (value) master.style.setProperty(variable, value);
                else this.warnInvalid(name, raw);
            });
        },

        applyPaneSizes: function (master) {
            master.querySelectorAll(PANE_SELECTOR).forEach(pane => {
                const side = SIDES.find(name => pane.classList.contains('mp-' + name));
                const raw = master.dataset[side];
                if (raw === undefined) return;

                const sizes = toSizes(raw, 2);

                if (!sizes) {
                    this.warnInvalid(side, raw);
                    return;
                }

                const stacked = side === 'top' || side === 'bottom';
                const [width, height] = sizes.length === 2 ? sizes : (stacked ? [null, sizes[0]] : [sizes[0], null]);
                const along = stacked ? height : width;

                if (along) pane.style.flexBasis = along;
                if (stacked && width) pane.style.width = width;
                if (!stacked && height) pane.style.height = height;
            });
        },

        markContentPane: function (master) {
            const panes = Array.from(master.querySelectorAll(PANE_SELECTOR)).filter(pane =>
                pane.querySelector('.' + CLASS.content) && !pane.querySelector('.' + CLASS.box));

            panes.forEach(pane => pane.classList.add(CLASS.contentPane));
            return panes.length > 0;
        },

        applyLayoutModes: function (master) {
            const sticky = this.applySticky(master);
            const equal = this.isEnabled(master, 'equal');

            if (sticky && equal && master.dataset.equal !== undefined) {
                console.warn(`[MasterPanel] data-sticky can't be combined with data-equal; equal is ignored`);
            }

            master.classList.toggle(CLASS.equal, equal && !sticky);
        },

        updateFull: function (master) {
            master.classList.toggle(CLASS.full, this.isEnabled(master, 'full') && !master.dataset.open);
        },

        createButton: function (className, key) {
            return this.setButton($('<button>', {
                type: 'button',
                class: 'wds-button wds-is-secondary wds-square ' + className
            }), key);
        },

        setButton: function ($button, key) {
            return $button.attr({ 'title': LABELS[key], 'aria-label': LABELS[key] }).empty().append(createIcon(ICONS[key]));
        },

        createToggle: function (master, name) {
            const toggle = TOGGLES[name];

            return this.createButton(toggle.button, toggle.off).on('click', () => {
                master.classList.remove(toggle.other);
                master.classList.toggle(toggle.state);
                this.updateControls(master);
            });
        },

        updateControls: function (master) {
            const pane = master.querySelector(':scope > .' + CLASS.contentPane);
            if (!pane) return;

            Object.keys(TOGGLES).forEach(name => {
                const toggle = TOGGLES[name];
                const on = master.classList.contains(toggle.state);

                this.setButton($(pane).find('.' + toggle.button).first(), on ? toggle.on : toggle.off)
                    .attr('aria-pressed', String(on));
            });
        },

        addCompactMenu: function ($controls) {
            const $toggle = this.createButton(CLASS.compactButton, 'compact').attr('aria-expanded', 'false');
            const $inner = $('<div>', { class: CLASS.controlsInner });
            const setExpanded = expanded => {
                $controls.toggleClass(CLASS.expanded, expanded);
                $toggle.attr('aria-expanded', String(expanded));
            };

            $controls.addClass(CLASS.compact).append($toggle, $inner);

            $toggle.on('click', e => {
                e.stopPropagation();
                setExpanded(!$controls.hasClass(CLASS.expanded));
            });

            $(document).on('click', e => {
                if (!$.contains($controls[0], e.target)) setExpanded(false);
            });

            return $inner;
        },

        setupControls: function (master) {
            const pane = master.querySelector(':scope > .' + CLASS.contentPane);
            const on = name => this.isEnabled(master, name);

            if (!pane || !(on('zoom') || on('nav') || on('arrow'))) return;

            const $controls = $('<div>', { class: CLASS.controls }).prependTo(pane);
            let $container = $controls;

            if (on('compact') || master.classList.contains(CLASS.compact)) {
                master.classList.add(CLASS.compact);
                $container = this.addCompactMenu($controls);
            }

            if (on('nav')) $container.append(this.createToggle(master, 'nav'));

            if (on('arrow')) {
                $container.append(
                    this.createButton(CLASS.prevButton, 'prev').on('click', () => this.step(master, -1)),
                    this.createButton(CLASS.nextButton, 'next').on('click', () => this.step(master, 1))
                );
            }

            if (on('zoom')) $container.append(this.createToggle(master, 'zoom'));

            this.updateControls(master);
        },

        step: function (master, direction) {
            const ids = Array.from(master.querySelectorAll('.' + CLASS.box), box => box.dataset.id).filter(Boolean);
            if (!ids.length) return;

            const index = ids.indexOf(master.dataset.open);
            this.toggle(master, ids[index === -1 ? 0 : (index + direction + ids.length) % ids.length]);
        },

        findPane: function (master, target) {
            if (SIDES.includes(target)) return master.querySelector(':scope > .mp-' + target);

            return Array.from(master.querySelectorAll(PANE_SELECTOR)).find(pane =>
                target === 'boxes' ? pane.querySelector('.' + CLASS.box) : pane.classList.contains(CLASS.contentPane));
        },

        findStickyBlocker: function (pane) {
            for (let el = pane.parentElement; el && el !== document.body; el = el.parentElement) {
                const style = window.getComputedStyle(el);

                if ([style.overflowX, style.overflowY].some(value => !['visible', 'clip'].includes(value))) return el;
            }

            return null;
        },

        applySticky: function (master) {
            const raw = master.dataset.sticky;
            if (raw === undefined) return false;

            const target = raw.trim().toLowerCase();

            if (!STICKY_VALUES.includes(target)) {
                this.warnInvalid('sticky', raw);
                return false;
            }

            const pane = this.findPane(master, target);

            if (!pane) {
                console.warn(`[MasterPanel] data-sticky="${target}" found no matching pane`);
                return false;
            }

            pane.classList.add(CLASS.sticky);
            if (this.useScriptSticky(master, pane)) this.startScriptSticky(master, pane);

            return true;
        },

        useScriptSticky: function (master, pane) {
            const raw = master.dataset.stickyMode;
            let mode = raw === undefined ? 'auto' : raw.trim().toLowerCase();

            if (!STICKY_MODES.includes(mode)) {
                this.warnInvalid('stickyMode', raw);
                mode = 'auto';
            }

            const blocker = this.findStickyBlocker(pane);

            if (mode === 'css' && blocker) {
                console.warn(`[MasterPanel] native sticky won't follow the page: an ancestor has overflow set`, blocker);
            }

            return mode === 'js' || (mode === 'auto' && !!blocker);
        },

        getStickyOffset: function (master) {
            const probe = document.createElement('div');

            probe.style.cssText = 'position:absolute;visibility:hidden;width:0;height:var(--mp-sticky-offset, 0px)';
            master.appendChild(probe);

            const pixels = probe.offsetHeight;

            probe.remove();
            return pixels;
        },

        startScriptSticky: function (master, pane) {
            const atBottom = pane.classList.contains('mp-bottom');
            let offset = this.getStickyOffset(master);
            let moved = 0;
            let waiting = false;

            Object.assign(pane.style, { position: 'relative', top: 'auto', bottom: 'auto' });

            const update = () => {
                waiting = false;
                if (!master.isConnected) return;

                const paneRect = pane.getBoundingClientRect();
                const masterRect = master.getBoundingClientRect();

                const naturalTop = paneRect.top - moved;
                const naturalBottom = paneRect.bottom - moved;

                const lowest = Math.max(0, masterRect.bottom - naturalBottom);
                const highest = Math.min(0, masterRect.top - naturalTop);

                moved = atBottom
                    ? Math.max(highest, Math.min(0, window.innerHeight - offset - naturalBottom))
                    : Math.min(lowest, Math.max(0, offset - naturalTop));

                pane.style.transform = moved ? `translateY(${moved}px)` : '';
            };

            const schedule = () => {
                if (waiting) return;
                waiting = true;
                window.requestAnimationFrame(update);
            };

            document.addEventListener('scroll', schedule, { capture: true, passive: true });
            window.addEventListener('load', schedule);
            window.addEventListener('resize', () => {
                offset = this.getStickyOffset(master);
                schedule();
            });

            if (window.ResizeObserver) {
                const observer = new window.ResizeObserver(schedule);
                [master, pane].forEach(element => observer.observe(element));
            }

            schedule();
        },

        showContent: function (master, id) {
            const contents = Array.from(master.querySelectorAll('.' + CLASS.content));

            contents.forEach(content => content.classList.toggle(CLASS.shown, content.dataset.id === id));
            master.querySelectorAll('.' + CLASS.box).forEach(box => box.classList.toggle(CLASS.active, box.dataset.id === id));

            if (id && !contents.some(content => content.dataset.id === id)) {
                console.warn(`[MasterPanel] no content with data-id="${id}"`);
            }
        },

        toggle: function (master, id) {
            const classes = master.classList;
            const fromBoxes = classes.contains(CLASS.boxesZoomed);
            const close = !fromBoxes && !classes.contains(CLASS.zoomed) && master.dataset.open === id;

            if (fromBoxes) {
                classes.remove(CLASS.boxesZoomed);
                classes.add(CLASS.zoomed);
            }

            if (close) {
                delete master.dataset.open;
            } else {
                master.dataset.open = id;
            }

            this.showContent(master, close ? null : id);

            // Instantly jump both the content pane and active text back to the top
            const pane = master.querySelector(':scope > .' + CLASS.contentPane);
            if (pane) {
                pane.scrollTo({ top: 0, behavior: 'auto' });
                pane.querySelectorAll('.' + CLASS.content).forEach(content => {
                    content.scrollTo({ top: 0, behavior: 'auto' });
                });
            }

            this.updateFull(master);
            this.updateControls(master);
        },

        addHandlers: function (master) {
            master.querySelectorAll('.' + CLASS.box).forEach(box => {
                if (!box.dataset.id) {
                    console.warn('[MasterPanel] mp-box without data-id was skipped', box);
                    return;
                }

                box.setAttribute('tabindex', '0');
                box.setAttribute('role', 'button');

                box.addEventListener('click', e => {
                    if (e.target.closest('a, img, figure')) {
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    this.toggle(master, box.dataset.id);
                }, true);

                box.addEventListener('keydown', e => {
                    if (e.target === box && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        this.toggle(master, box.dataset.id);
                    }
                });
            });
        }
    };

    $content.find('.' + CLASS.master).each((index, master) => MasterPanel.build(master));
});