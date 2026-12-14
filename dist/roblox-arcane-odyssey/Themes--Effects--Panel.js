/* Theme Effects Panel */
$(function () {
    const ROOT_ID = 'theme-effects-controls';
    // Frequency factors scale millisecond delay ranges.
    const FREQUENCY_FACTORS = [2.2, 1.6, 1, 0.75, 0.55];
    const randomBetween = (min, max) => min + Math.random() * (max - min);
    const frequencyRange = ([min, max], frequency) => [min, max].map((delay) => delay * FREQUENCY_FACTORS[frequency - 1]);
    const randomDelay = ([min, max], frequency) => randomBetween(min, max) * FREQUENCY_FACTORS[frequency - 1];
    // Exact delays are stored in seconds and converted to milliseconds.
    const exactDelay = (settings, name) => settings.delays[name] === null ? null : settings.delays[name] * 1000;
    const hasExactDelay = (settings, name) => exactDelay(settings, name) !== null;
    const effectDelay = (settings, name, range) => {
        const exact = exactDelay(settings, name);
        return exact !== null ? exact : randomDelay(range, settings.advanced[name]);
    };

    // Load saved preferences and fill in defaults for new or missing settings.
    function readSettings(key, effects) {
        // Exact delays are stored in seconds.
        const settings = { enabled: true, frequency: 3, advanced: {}, delays: {} };
        effects.forEach(({ id }) => {
            settings[id] = true;
            settings.advanced[id] = 3;
            settings.delays[id] = null;
        });
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
                if (typeof saved.enabled === 'boolean') settings.enabled = saved.enabled;
                if (Number.isInteger(saved.frequency) && saved.frequency >= 1 && saved.frequency <= 5) settings.frequency = saved.frequency;
                effects.forEach(({ id }) => { if (typeof saved[id] === 'boolean') settings[id] = saved[id]; });
                if (saved.advanced && typeof saved.advanced === 'object' && !Array.isArray(saved.advanced)) {
                    effects.forEach(({ id }) => {
                        if (Number.isInteger(saved.advanced[id]) && saved.advanced[id] >= 1 && saved.advanced[id] <= 5) {
                            settings.advanced[id] = saved.advanced[id];
                        }
                    });
                }
                if (saved.delays && typeof saved.delays === 'object' && !Array.isArray(saved.delays)) {
                    effects.forEach(({ id }) => {
                        if (typeof saved.delays[id] === 'number' && saved.delays[id] >= 0.1) {
                            settings.delays[id] = saved.delays[id];
                        }
                    });
                }
            }
            effects.forEach(({ id, sharedKey }) => {
                if (!sharedKey) return;
                try {
                    const shared = JSON.parse(localStorage.getItem(sharedKey));
                    if (typeof shared === 'boolean') settings[id] = shared;
                } catch (error) {
                    console.warn('Unable to read shared effect preferences.', error);
                }
            });
        } catch (error) {
            console.warn('Unable to read effect preferences.', error);
        }
        return settings;
    }

    function copySettings(settings) {
        const copy = {};
        Object.keys(settings).forEach((key) => {
            copy[key] = ['advanced', 'delays'].includes(key) ? Object.assign({}, settings[key]) : settings[key];
        });
        return copy;
    }

    function formatDelay([minimum, maximum]) {
        if (minimum === maximum) {
            if (minimum < 1000) return `${Math.round(minimum)} ms`;
            const seconds = minimum / 1000;
            return `${Number.isInteger(seconds) ? seconds : seconds.toFixed(1)} s`;
        }
        if (minimum >= 1000 && maximum >= 1000) {
            const formatSeconds = (delay) => {
                const seconds = delay / 1000;
                return Number.isInteger(seconds) ? seconds : seconds.toFixed(1);
            };
            return `${formatSeconds(minimum)}-${formatSeconds(maximum)} s`;
        }
        if (minimum < 1000 && maximum < 1000) {
            return `${Math.round(minimum)}-${Math.round(maximum)} ms`;
        }
        return `${minimum < 1000 ? `${Math.round(minimum)} ms` : `${minimum / 1000} s`}-${maximum < 1000 ? `${Math.round(maximum)} ms` : `${maximum / 1000} s`}`;
    }

    function createManualDelayConfirmation(panel) {
        const backdrop = panel.querySelector('.tec-confirm-backdrop');
        const cancel = backdrop.querySelector('[data-confirm="cancel"]');
        const continueButton = backdrop.querySelector('[data-confirm="continue"]');
        let resolveConfirmation;
        const close = (confirmed) => {
            backdrop.hidden = true;
            resolveConfirmation(confirmed);
        };
        cancel.addEventListener('click', () => close(false));
        continueButton.addEventListener('click', () => close(true));
        backdrop.addEventListener('click', (event) => {
            if (event.target === backdrop) close(false);
        });
        backdrop.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                close(false);
            }
        });
        return () => new Promise((resolve) => {
            resolveConfirmation = resolve;
            backdrop.hidden = false;
            continueButton.focus();
        });
    }
    
    // Build the panel, persist user changes, and notify the effect script.
    function create(config) {
        if (!config || typeof config.key !== 'string' || !config.key ||
            !Array.isArray(config.effects) || config.effects.length < 1) {
            throw new TypeError('The panel requires a key and at least one effect.');
        }
        const ids = new Set();
        const effects = config.effects.map(({ id, label, delayRange, advanced = true, sharedKey, staticClass }) => {
            if (!/^[a-z][a-z0-9-]*$/i.test(id) || ['enabled', 'frequency'].includes(id) ||
                typeof label !== 'string' || !label.trim() || ids.has(id) ||
                (advanced !== false && typeof delayRange !== 'function') ||
                (sharedKey !== undefined && typeof sharedKey !== 'string') ||
                (staticClass !== undefined && typeof staticClass !== 'string')) {
                throw new TypeError('Each effect must have a valid, unique ID, label, and delay range.');
            }
            ids.add(id);
            return { id, label, delayRange, advanced, sharedKey, staticClass };
        });
        const settings = readSettings(config.key, effects);
        const syncStaticClasses = () => {
            effects.forEach(({ id, staticClass }) => {
                if (staticClass) document.body.classList.toggle(staticClass, !settings.enabled || !settings[id]);
            });
        };
        const panelId = `${ROOT_ID}-${config.key.replace(/[^a-z0-9_-]/gi, '-')}`;
        const createPanel = () => {
            const existingPanel = document.getElementById(panelId);
            if (existingPanel) existingPanel.remove();
            const panel = document.createElement('section');
            panel.id = panelId;
            panel.className = 'theme-effects-controls';
            panel.setAttribute('aria-label', `${config.title || 'Effects'} settings`);
            panel.innerHTML = `<div class="tec-content" hidden><h2></h2>
            <label class="tec-master"><input type="checkbox" data-setting="enabled"><span>Enable animations</span></label>
            <label class="tec-frequency"><span>Effect frequency</span><input type="range" min="1" max="5" step="1">
                <span class="tec-scale"><span>Rare</span><span>Frequent</span></span></label>
            <fieldset><legend>Visible effects</legend><div class="tec-effects"></div></fieldset>
            <button class="tec-advanced-toggle" type="button" aria-expanded="false">Advanced Settings</button></div>
            <div class="tec-advanced" hidden><h3>Advanced Settings</h3><div class="tec-advanced-effects"></div></div>
            <div class="tec-confirm-backdrop" hidden><div class="tec-confirm" role="alertdialog"
                aria-modal="true" aria-labelledby="tec-confirm-title" aria-describedby="tec-confirm-description">
                <h3 id="tec-confirm-title">Manual Delay Warning</h3>
                <p id="tec-confirm-description">Changing this delay manually removes the effect spawn limits.</p>
                <p class="tec-confirm-risk">At your own risk.</p>
                <p>It can crash your browser (and maybe burn your computer :) ) if the limit is too low on numerous effects.</p>
                <div class="tec-confirm-actions"><button type="button" data-confirm="cancel">Cancel</button>
                    <button type="button" data-confirm="continue">Continue</button></div>
            </div></div>
            <button class="tec-toggle" type="button" aria-expanded="false"></button>`;
            panel.querySelector('h2').textContent = config.title || 'Effects';
            panel.querySelector('.tec-toggle').textContent = `Settings ${config.title || ''}`.trim();
            const rows = panel.querySelector('.tec-effects');
            const advancedRows = panel.querySelector('.tec-advanced-effects');
            const confirmManualDelay = createManualDelayConfirmation(panel);
            effects.forEach(({ id, label, advanced }) => {
                const row = document.createElement('label');
                const input = document.createElement('input');
                input.type = 'checkbox';
                input.dataset.setting = id;
                const text = document.createElement('span');
                text.textContent = label;
                row.append(input, text);
                rows.appendChild(row);
                if (advanced === false) return;
                const advancedRow = document.createElement('div');
                advancedRow.className = 'tec-advanced-row';
                const heading = document.createElement('div');
                heading.className = 'tec-advanced-heading';
                const name = document.createElement('span');
                name.textContent = label;
                const range = document.createElement('button');
                range.className = 'tec-delay-range';
                range.type = 'button';
                const exact = document.createElement('input');
                exact.type = 'number';
                exact.className = 'tec-delay-exact';
                exact.min = '0.1';
                exact.step = '0.1';
                exact.setAttribute('aria-label', `Exact delay in seconds for ${label}`);
                exact.hidden = true;
                heading.append(name, range, exact);
                const advancedInput = document.createElement('input');
                advancedInput.type = 'range';
                advancedInput.min = '1';
                advancedInput.max = '5';
                advancedInput.step = '1';
                advancedInput.dataset.advanced = id;
                const scale = document.createElement('span');
                scale.className = 'tec-scale';
                scale.innerHTML = '<span>Rare</span><span>Frequent</span>';
                advancedRow.append(heading, advancedInput, scale);
                advancedRows.appendChild(advancedRow);
            });
            document.body.appendChild(panel);
            syncStaticClasses();
            const persist = (change) => {
                const effect = effects.find(({ id }) => id === change);
                if (effect && effect.sharedKey) {
                    try {
                        localStorage.setItem(effect.sharedKey, JSON.stringify(settings[change]));
                    } catch (error) {
                        console.warn('Unable to save shared effect preferences.', error);
                    }
                }
                try {
                    localStorage.setItem(config.key, JSON.stringify(settings));
                } catch (error) {
                    console.warn('Unable to save effect preferences.', error);
                }
                if (typeof config.onChange === 'function' && !(effect && effect.staticClass)) {
                    config.onChange(copySettings(settings), change);
                }
            };
            panel.querySelectorAll('[data-setting]').forEach((input) => {
                input.checked = settings[input.dataset.setting];
                input.addEventListener('change', () => {
                    const key = input.dataset.setting;
                    settings[key] = input.checked;
                    syncStaticClasses();
                    persist(key);
                });
            });
            const frequency = panel.querySelector('.tec-frequency input[type="range"]');
            frequency.value = settings.frequency;
            frequency.addEventListener('input', () => {
                settings.frequency = Number(frequency.value);
                effects.forEach(({ id, advanced }) => {
                    settings.advanced[id] = settings.frequency;
                    settings.delays[id] = null;
                    if (advanced === false) return;
                    const input = panel.querySelector(`[data-advanced="${id}"]`);
                    input.value = settings.frequency;
                    input.dispatchEvent(new Event('tec-range-update'));
                });
                persist('frequency');
            });
            panel.querySelectorAll('[data-advanced]').forEach((input) => {
                const id = input.dataset.advanced;
                const effect = effects.find((item) => item.id === id);
                const row = input.closest('.tec-advanced-row');
                const display = row.querySelector('.tec-delay-range');
                const exact = row.querySelector('.tec-delay-exact');
                const updateRange = () => {
                    const range = effect.delayRange(id, Number(input.value));
                    const exactDelay = settings.delays[id];
                    display.textContent = exactDelay === null
                        ? (Array.isArray(range) && range.length === 2 ? formatDelay(range) : '')
                        : formatDelay([exactDelay * 1000, exactDelay * 1000]);
                    display.setAttribute('aria-label', exactDelay === null
                        ? `Set exact delay for ${effect.label}`
                        : `Edit exact delay ${exactDelay} seconds for ${effect.label}`);
                };
                input.value = settings.advanced[id];
                input.addEventListener('tec-range-update', updateRange);
                input.addEventListener('input', () => {
                    settings.advanced[id] = Number(input.value);
                    settings.delays[id] = null;
                    updateRange();
                    persist(`advanced:${id}`);
                });
                display.addEventListener('click', () => {
                    confirmManualDelay().then((confirmed) => {
                        if (!confirmed) return;
                        const range = effect.delayRange(id, Number(input.value));
                        const midpoint = Array.isArray(range) && range.length === 2
                            ? (range[0] + range[1]) / 2 / 1000
                            : 0.1;
                        exact.value = settings.delays[id] === null
                            ? midpoint.toFixed(1)
                            : settings.delays[id];
                        exact.dataset.original = exact.value;
                        display.hidden = true;
                        exact.hidden = false;
                        exact.focus();
                        exact.select();
                    });
                });
                const commitExact = () => {
                    const rawValue = Number(exact.value);
                    const value = Number.isFinite(rawValue) ? Math.max(0.1, rawValue) : null;
                    if (exact.value !== exact.dataset.original && value !== null) {
                        settings.delays[id] = value;
                        persist(`delay:${id}`);
                    }
                    exact.hidden = true;
                    display.hidden = false;
                    updateRange();
                };
                exact.addEventListener('change', commitExact);
                exact.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        exact.blur();
                    } else if (event.key === 'Escape') {
                        event.preventDefault();
                        exact.value = exact.dataset.original;
                        exact.blur();
                    }
                });
                updateRange();
            });
            const advancedToggle = panel.querySelector('.tec-advanced-toggle');
            const advanced = panel.querySelector('.tec-advanced');
            advancedToggle.addEventListener('click', () => {
                const expanded = advancedToggle.getAttribute('aria-expanded') === 'true';
                advancedToggle.setAttribute('aria-expanded', String(!expanded));
                advanced.hidden = expanded;
            });
            const content = panel.querySelector('.tec-content');
            const toggle = panel.querySelector('.tec-toggle');
            toggle.addEventListener('click', () => {
                const expanded = toggle.getAttribute('aria-expanded') === 'true';
                toggle.setAttribute('aria-expanded', String(!expanded));
                content.hidden = expanded;
                if (expanded) {
                    advanced.hidden = true;
                    advancedToggle.setAttribute('aria-expanded', 'false');
                }
            });
        };
        const hasTheme = () => !config.themeClass || document.body.classList.contains(config.themeClass);
        if (hasTheme()) {
            createPanel();
        } else {
            const existingPanel = document.getElementById(panelId);
            if (existingPanel) existingPanel.remove();
        }
        if (config.themeClass) {
            new MutationObserver(() => {
                if (hasTheme()) {
                    if (!document.getElementById(panelId)) createPanel();
                } else {
                    const panel = document.getElementById(panelId);
                    if (panel) panel.remove();
                }
            }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        }
        if (typeof config.onChange === 'function') config.onChange(copySettings(settings), 'initial');
        return copySettings(settings);
    }
    window.ThemeEffectsControls = { create, frequencyRange, randomDelay, exactDelay, hasExactDelay, effectDelay };
    // Let theme scripts that loaded first know the controls API is ready.
    window.dispatchEvent(new Event('theme-effects-controls-ready'));
});