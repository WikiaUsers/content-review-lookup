/**
 * TibiaWiki - Experience Sharing Calculator
 *
 * File: MediaWiki:Experience_Sharing.js
 * Page: Experience_Sharing
 */

(function () {
    'use strict';

    if (
        typeof mw === 'undefined' ||
        mw.config.get('wgPageName') !== 'Experience_Sharing'
    ) {
        return;
    }

    var containerId = 'tibia-party-sharing-calculator-container';
    var calculatorId = 'tibia-experience-sharing-calculator';
    var styleId = 'tibia-experience-sharing-styles';

    /**
     * Add TibiaWiki-styled CSS with automatic Fandom Light/Dark mode support.
     */
    function addStyles() {
        if (document.getElementById(styleId)) {
            return;
        }

        var style = document.createElement('style');
        style.id = styleId;

        style.textContent = `
            .tibia-experience-sharing {
                /* Light Mode (Classic TibiaWiki Parchment) */
                --tw-bg-outer: var(--theme-page-background-color--secondary, #f1e0c5);
                --tw-bg-inner: var(--theme-page-background-color, #fbf4e8);
                --tw-bg-well: #e6d2b5;
                --tw-bg-bar: rgba(95, 77, 65, 0.09);
                --tw-border: var(--theme-border-color, #b39b7d);
                --tw-border-strong: #6b5442;
                --tw-inner-highlight: rgba(255, 255, 255, 0.45);
                --tw-gold: #c89d3c;
                --tw-gold-text: #8c5308;
                --tw-green-text: #236b25;
                --tw-text: var(--theme-page-text-color, #2b2118);
                --tw-text-muted: rgba(43, 33, 24, 0.72);
                --tw-btn-bg: linear-gradient(180deg, #ebd9bd 0%, #cfb793 100%);
                --tw-btn-hover: linear-gradient(180deg, #f3e4cc 0%, #dac3a1 100%);
                --tw-btn-active: #bfa57f;
                --tw-btn-text: #2b2118;
                --tw-btn-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.65);

                box-sizing: border-box;
                width: 100%;
                max-width: 640px;
                margin: 1.25em auto;
                padding: 16px;
                border: 2px solid var(--tw-border-strong);
                border-radius: 3px;
                color: var(--tw-text);
                background: var(--tw-bg-outer);
                box-shadow:
                    0 2px 8px rgba(0, 0, 0, 0.14),
                    inset 0 0 0 1px var(--tw-inner-highlight);
                font-family: Verdana, Arial, Helvetica, sans-serif;
                font-size: 13px;
                transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
            }

            /* Automatic Fandom Dark Mode Support */
            .theme-fandomdesktop-dark .tibia-experience-sharing,
            [data-theme="dark"] .tibia-experience-sharing {
                --tw-bg-outer: var(--theme-page-background-color--secondary, #231f1b);
                --tw-bg-inner: var(--theme-page-background-color, #181512);
                --tw-bg-well: #12100d;
                --tw-bg-bar: rgba(255, 255, 255, 0.045);
                --tw-border: var(--theme-border-color, #473c31);
                --tw-border-strong: #635243;
                --tw-inner-highlight: rgba(255, 255, 255, 0.06);
                --tw-gold: #d4a644;
                --tw-gold-text: #eab956;
                --tw-green-text: #5ec262;
                --tw-text: var(--theme-page-text-color, #e6dfd5);
                --tw-text-muted: rgba(230, 223, 213, 0.68);
                --tw-btn-bg: linear-gradient(180deg, #473b30 0%, #332a22 100%);
                --tw-btn-hover: linear-gradient(180deg, #544639 0%, #3d3228 100%);
                --tw-btn-active: #29211b;
                --tw-btn-text: #f2dfb9;
                --tw-btn-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.12);
                box-shadow:
                    0 4px 12px rgba(0, 0, 0, 0.4),
                    inset 0 0 0 1px var(--tw-inner-highlight);
            }

            .tibia-experience-sharing *,
            .tibia-experience-sharing *::before,
            .tibia-experience-sharing *::after {
                box-sizing: border-box;
            }

            /* Top Input Panel */

            .tibia-experience-sharing__control-box {
                padding: 15px 16px;
                border: 1px solid var(--tw-border);
                border-radius: 2px;
                background: var(--tw-bg-inner);
                box-shadow: inset 0 1px 0 var(--tw-inner-highlight);
                transition: background-color 0.2s ease, border-color 0.2s ease;
            }

            .tibia-experience-sharing__label {
                display: block;
                margin: 0 0 8px;
                font-size: 13px;
                font-weight: 700;
            }

            .tibia-experience-sharing__input-row {
                display: flex;
                align-items: stretch;
                width: 100%;
                max-width: 380px;
                height: 40px;
                border: 1px solid var(--tw-border-strong);
                border-radius: 2px;
                background: var(--tw-bg-well);
                box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.22);
                transition: border-color 0.15s ease, box-shadow 0.15s ease;
            }

            .tibia-experience-sharing__input-row:focus-within {
                border-color: var(--tw-gold);
                box-shadow:
                    inset 1px 1px 3px rgba(0, 0, 0, 0.22),
                    0 0 0 2px rgba(200, 157, 60, 0.28);
            }

            .tibia-experience-sharing__input {
                flex: 1;
                width: 100%;
                min-width: 0;
                padding: 0 12px;
                border: 0 !important;
                outline: none !important;
                background: transparent !important;
                color: inherit !important;
                font-family: Verdana, Arial, sans-serif !important;
                font-size: 16px !important;
                font-weight: 700;
                box-shadow: none !important;
                -moz-appearance: textfield;
            }

            .tibia-experience-sharing__input::-webkit-outer-spin-button,
            .tibia-experience-sharing__input::-webkit-inner-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }

            .tibia-experience-sharing__input::placeholder {
                color: inherit;
                opacity: 0.38;
                font-size: 13px;
                font-weight: 400;
            }

            .tibia-experience-sharing__unit {
                display: flex;
                align-items: center;
                padding: 0 10px;
                border-left: 1px solid var(--tw-border);
                background: var(--tw-bg-bar);
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.7px;
                color: var(--tw-text-muted);
                user-select: none;
            }

            /* Classic Tibia Client Beveled Button */

            .tibia-experience-sharing__clear {
                margin: 0;
                padding: 0 15px;
                border: 0;
                border-left: 1px solid var(--tw-border-strong);
                border-radius: 0;
                background: var(--tw-btn-bg);
                color: var(--tw-btn-text);
                font-family: Verdana, Arial, sans-serif;
                font-size: 11px;
                font-weight: 700;
                text-shadow: 0 1px 0 rgba(255, 255, 255, 0.45);
                box-shadow: var(--tw-btn-shadow);
                cursor: pointer;
                transition: filter 0.15s ease;
            }

            .theme-fandomdesktop-dark .tibia-experience-sharing__clear,
            [data-theme="dark"] .tibia-experience-sharing__clear {
                text-shadow: 0 1px 1px rgba(0, 0, 0, 0.75);
            }

            .tibia-experience-sharing__clear:hover {
                background: var(--tw-btn-hover);
            }

            .tibia-experience-sharing__clear:active {
                background: var(--tw-btn-active);
                box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.38);
            }

            .tibia-experience-sharing__help {
                margin: 8px 0 0;
                font-size: 11px;
                color: var(--tw-text-muted);
            }

            /* Bottom Results Panel */

            .tibia-experience-sharing__results {
                margin-top: 14px;
                border: 1px solid var(--tw-border-strong);
                border-radius: 2px;
                background: var(--tw-bg-inner);
                box-shadow: inset 0 1px 0 var(--tw-inner-highlight);
                overflow: hidden;
                transition: background-color 0.2s ease, border-color 0.2s ease;
            }

            .tibia-experience-sharing__result-heading {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 8px 14px;
                border-bottom: 1px solid var(--tw-border);
                background: var(--tw-bg-bar);
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.5px;
                text-transform: uppercase;
            }

            .tibia-experience-sharing__heading-left {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .tibia-experience-sharing__indicator {
                width: 8px;
                height: 8px;
                flex-shrink: 0;
                border: 1px solid rgba(0, 0, 0, 0.45);
                background: var(--tw-gold);
                box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.4);
            }

            .tibia-experience-sharing__spread-badge {
                font-size: 10px;
                font-weight: 700;
                text-transform: none;
                letter-spacing: 0;
                color: var(--tw-text-muted);
            }

            .tibia-experience-sharing__range {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .tibia-experience-sharing__range-card {
                min-width: 0;
                padding: 18px 12px;
                text-align: center;
                transition: background-color 0.15s ease;
            }

            .tibia-experience-sharing__range-card:hover {
                background: var(--tw-bg-bar);
            }

            .tibia-experience-sharing__range-card:first-child {
                border-right: 1px solid var(--tw-border);
            }

            .tibia-experience-sharing__range-label {
                display: block;
                margin-bottom: 6px;
                font-size: 11px;
                font-weight: 700;
                color: var(--tw-text-muted);
            }

            .tibia-experience-sharing__range-value {
                display: block;
                font-family: Georgia, "Times New Roman", serif;
                font-size: clamp(28px, 5vw, 34px);
                font-weight: 700;
                line-height: 1.1;
                font-variant-numeric: tabular-nums;
            }

            .tibia-experience-sharing__range-card:first-child .tibia-experience-sharing__range-value {
                color: var(--tw-gold-text);
            }

            .tibia-experience-sharing__range-card--highest .tibia-experience-sharing__range-value {
                color: var(--tw-green-text);
            }

            .tibia-experience-sharing__range-sub {
                display: block;
                margin-top: 5px;
                font-size: 10px;
                color: var(--tw-text-muted);
            }

            .tibia-experience-sharing__message {
                margin: 0;
                padding: 10px 14px;
                border-top: 1px solid var(--tw-border);
                background: var(--tw-bg-bar);
                font-size: 12px;
                line-height: 1.45;
                text-align: center;
            }

            @media (max-width: 480px) {
                .tibia-experience-sharing {
                    padding: 11px;
                }

                .tibia-experience-sharing__range {
                    grid-template-columns: 1fr;
                }

                .tibia-experience-sharing__range-card:first-child {
                    border-right: 0;
                    border-bottom: 1px solid var(--tw-border);
                }
            }
        `;

        document.head.appendChild(style);
    }

    /**
     * Create an HTML element safely.
     */
    function createElement(tag, className, content) {
        var element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (content !== undefined) {
            element.textContent = content;
        }

        return element;
    }

    /**
     * Build the calculator.
     */
    function addCalculator() {
        var container = document.getElementById(containerId);

        if (!container || document.getElementById(calculatorId)) {
            return;
        }

        addStyles();

        var calculator = createElement(
            'section',
            'tibia-experience-sharing'
        );
        calculator.id = calculatorId;

        /* Input Box */

        var controlBox = createElement(
            'div',
            'tibia-experience-sharing__control-box'
        );

        var label = createElement(
            'label',
            'tibia-experience-sharing__label',
            'Your Character Level:'
        );

        var inputRow = createElement(
            'div',
            'tibia-experience-sharing__input-row'
        );

        var input = createElement(
            'input',
            'tibia-experience-sharing__input'
        );

        input.id = calculatorId + '-level';
        input.type = 'number';
        input.min = '1';
        input.step = '1';
        input.inputMode = 'numeric';
        input.placeholder = 'e.g. 250';
        input.autocomplete = 'off';
        input.setAttribute('aria-describedby', calculatorId + '-help');

        label.htmlFor = input.id;

        var unit = createElement(
            'span',
            'tibia-experience-sharing__unit',
            'LVL'
        );

        var clear = createElement(
            'button',
            'tibia-experience-sharing__clear',
            'Clear'
        );

        clear.type = 'button';
        clear.setAttribute('aria-label', 'Clear character level');

        inputRow.appendChild(input);
        inputRow.appendChild(unit);
        inputRow.appendChild(clear);

        var help = createElement(
            'p',
            'tibia-experience-sharing__help',
            'Type a level to automatically update the valid party level range.'
        );
        help.id = calculatorId + '-help';

        controlBox.appendChild(label);
        controlBox.appendChild(inputRow);
        controlBox.appendChild(help);

        /* Result Panel */

        var results = createElement(
            'div',
            'tibia-experience-sharing__results'
        );
        results.setAttribute('aria-live', 'polite');
        results.setAttribute('aria-atomic', 'true');

        var resultHeading = createElement(
            'div',
            'tibia-experience-sharing__result-heading'
        );

        var headingLeft = createElement(
            'div',
            'tibia-experience-sharing__heading-left'
        );

        var indicator = createElement(
            'span',
            'tibia-experience-sharing__indicator'
        );
        indicator.setAttribute('aria-hidden', 'true');

        headingLeft.appendChild(indicator);
        headingLeft.appendChild(
            document.createTextNode('Shareable Level Range')
        );

        var spreadBadge = createElement(
            'span',
            'tibia-experience-sharing__spread-badge',
            ''
        );

        resultHeading.appendChild(headingLeft);
        resultHeading.appendChild(spreadBadge);

        var range = createElement(
            'div',
            'tibia-experience-sharing__range'
        );

        var lowestCard = createElement(
            'div',
            'tibia-experience-sharing__range-card'
        );

        var lowestLabel = createElement(
            'span',
            'tibia-experience-sharing__range-label',
            'Lowest Shareable Level'
        );

        var lowestValue = createElement(
            'span',
            'tibia-experience-sharing__range-value',
            '—'
        );

        var lowestSub = createElement(
            'span',
            'tibia-experience-sharing__range-sub',
            '\u00A0'
        );

        lowestCard.appendChild(lowestLabel);
        lowestCard.appendChild(lowestValue);
        lowestCard.appendChild(lowestSub);

        var highestCard = createElement(
            'div',
            'tibia-experience-sharing__range-card tibia-experience-sharing__range-card--highest'
        );

        var highestLabel = createElement(
            'span',
            'tibia-experience-sharing__range-label',
            'Highest Shareable Level'
        );

        var highestValue = createElement(
            'span',
            'tibia-experience-sharing__range-value',
            '—'
        );

        var highestSub = createElement(
            'span',
            'tibia-experience-sharing__range-sub',
            '\u00A0'
        );

        highestCard.appendChild(highestLabel);
        highestCard.appendChild(highestValue);
        highestCard.appendChild(highestSub);

        range.appendChild(lowestCard);
        range.appendChild(highestCard);

        var message = createElement(
            'p',
            'tibia-experience-sharing__message',
            'Enter your level above to calculate your experience-sharing range.'
        );

        results.appendChild(resultHeading);
        results.appendChild(range);
        results.appendChild(message);

        /* Calculation */

        function updateResult() {
            var rawLevel = input.value.trim();

            if (rawLevel === '') {
                lowestValue.textContent = '—';
                highestValue.textContent = '—';
                lowestSub.textContent = '\u00A0';
                highestSub.textContent = '\u00A0';
                spreadBadge.textContent = '';
                message.textContent =
                    'Enter your level above to calculate your experience-sharing range.';
                return;
            }

            var level = Number(rawLevel);

            if (!Number.isSafeInteger(level) || level < 1) {
                lowestValue.textContent = '—';
                highestValue.textContent = '—';
                lowestSub.textContent = '\u00A0';
                highestSub.textContent = '\u00A0';
                spreadBadge.textContent = '';
                message.textContent =
                    'Please enter a valid whole-number level greater than 0.';
                return;
            }

            var lowest = Math.floor(level / 1.5);
            var highest = Math.floor(level * 1.5 + 1);
            var downDiff = level - lowest;
            var upDiff = highest - level;
            var totalSpan = highest - lowest;

            lowestValue.textContent = lowest.toLocaleString();
            highestValue.textContent = highest.toLocaleString();
            lowestSub.textContent = '-' + downDiff.toLocaleString() + ' levels';
            highestSub.textContent = '+' + upDiff.toLocaleString() + ' levels';
            spreadBadge.textContent = totalSpan.toLocaleString() + '-level span';

            message.textContent = '';
            message.appendChild(document.createTextNode('You can share experience with players between '));
            var strongLow = createElement('strong', '', 'Level ' + lowest.toLocaleString());
            var strongHigh = createElement('strong', '', 'Level ' + highest.toLocaleString());
            message.appendChild(strongLow);
            message.appendChild(document.createTextNode(' and '));
            message.appendChild(strongHigh);
            message.appendChild(document.createTextNode('.'));
        }

        input.addEventListener('input', updateResult);

        clear.addEventListener('click', function () {
            input.value = '';
            updateResult();
            input.focus();
        });

        /* Assemble calculator */

        calculator.appendChild(controlBox);
        calculator.appendChild(results);

        container.appendChild(calculator);
    }

    // Initialize the calculator.
    addCalculator();

    // Support MediaWiki content loading.
    if (mw.hook) {
        mw.hook('wikipage.content').add(addCalculator);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addCalculator, {
            once: true
        });
    }

})();