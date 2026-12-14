/* New Year effects */
$(function () {
    const COLORS = [
        '#c7a86c', '#cf8073', '#ba7180', '#9b7897', '#9b91b8',
        '#718db5', '#6e9aab', '#65a08f', '#8ea486', '#e2cb9a',
        '#b77e5d', '#a95d70', '#c3c5c6', '#e8dfca'
    ];
    const HIGHLIGHT_COLOR = '#f4ead6';
    const STAR_ASSET = 'assets/NYE_Star.png';
    const COMET_ASSET = 'assets/NYE_Comet.png';
    const PARTICLE_SHAPES = ['dot', 'streak', 'triangle', 'square', 'diamond', 'ring'];
    const CONFETTI_SHAPES = ['ribbon', 'square', 'dot', 'triangle'];
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const CONSTELLATIONS = [
        // Ship
        { points: [[12, 68], [22, 82], [78, 82], [88, 68], [50, 68], [50, 20], [25, 62], [78, 62]], edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4], [5, 7], [7, 4]] },
        // Star
        { points: [[50, 10], [61, 38], [90, 40], [68, 59], [75, 88], [50, 72], [25, 88], [32, 59], [10, 40], [39, 38]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]] },
        // Trident
        { points: [[50, 90], [50, 50], [50, 12], [40, 24], [40, 38], [60, 38], [60, 24]], edges: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 1], [1, 5], [5, 6], [6, 1]] },
        // Lightning
        { points: [[60, 10], [35, 48], [52, 48], [39, 88], [70, 42], [53, 42]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
        // Cloud
        { points: [[18, 65], [12, 52], [18, 38], [30, 35], [35, 22], [50, 18], [63, 25], [68, 37], [82, 38], [90, 50], [85, 64], [75, 68], [25, 68]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 0]] },
        // Castle
        { points: [[15, 80], [15, 35], [27, 35], [27, 45], [36, 45], [36, 25], [46, 25], [46, 15], [54, 15], [54, 25], [64, 25], [64, 45], [73, 45], [73, 35], [85, 35], [85, 80], [32, 80], [32, 62], [42, 62], [42, 80], [58, 80], [58, 62], [68, 62], [68, 80]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 0], [16, 17], [17, 18], [18, 19], [20, 21], [21, 22], [22, 23]] },
        // Dragon
        { points: [[10, 40], [32, 35], [50, 20], [65, 25], [80, 15], [76, 38], [90, 47], [76, 55], [70, 72], [50, 82], [40, 68], [24, 70], [32, 55], [10, 50], [57, 43], [69, 43], [63, 48]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 0], [14, 15], [15, 16]] },
        // Relic
        { points: [[50, 8], [68, 13], [83, 25], [91, 42], [88, 60], [77, 76], [62, 87], [50, 92], [38, 87], [23, 76], [12, 60], [9, 42], [17, 25], [32, 13], [23, 50], [37, 45], [48, 34], [60, 43], [76, 44], [62, 51], [51, 58], [38, 56]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 0], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 14]] },
        // Magic Circle
        { points: [[50, 8], [71, 14], [86, 29], [92, 50], [86, 71], [71, 86], [50, 92], [29, 86], [14, 71], [8, 50], [14, 29], [29, 14], [50, 24], [72, 50], [50, 76], [28, 50], [39, 39], [61, 39], [61, 61], [39, 61]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 13], [13, 14], [14, 15], [15, 12], [16, 17], [17, 18], [18, 19], [19, 16], [12, 14], [13, 15]] },
        // Fighting
        { points: [[22, 75], [17, 60], [23, 52], [28, 29], [39, 26], [43, 51], [46, 20], [57, 19], [59, 49], [64, 21], [75, 24], [72, 53], [80, 33], [87, 39], [82, 63], [70, 79], [51, 85], [34, 82]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 0], [5, 8], [8, 11]] },
        // Sword
        { points: [[50, 10], [64, 46], [57, 54], [55, 70], [66, 80], [64, 87], [50, 82], [36, 87], [34, 80], [45, 70], [43, 54], [36, 46], [40, 62], [60, 62]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 13], [9, 12], [3, 13]] },
        // Lore Book
        { points: [[50, 28], [50, 82], [18, 72], [18, 35], [34, 39], [50, 49], [66, 39], [82, 35], [82, 72], [50, 82], [39, 18], [50, 8], [61, 18]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 3], [5, 6], [6, 7], [7, 8], [8, 9], [9, 1], [10, 11], [11, 12], [12, 10]] },
        // Hood
        { points: [[50, 10], [68, 17], [82, 31], [86, 51], [81, 69], [68, 83], [50, 90], [32, 83], [19, 69], [14, 51], [18, 31], [32, 17], [35, 38], [50, 29], [65, 38], [69, 59], [58, 74], [42, 74], [31, 59]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 12]] },
        // Monarch Crown
        { points: [[14, 75], [11, 37], [31, 53], [39, 24], [50, 48], [61, 24], [69, 53], [89, 37], [86, 75], [14, 75], [20, 84], [80, 84], [20, 62], [80, 62]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [9, 10], [10, 11], [11, 9], [12, 13]] },
        // Shield & Swords
        { points: [[50, 12], [82, 24], [78, 58], [66, 78], [50, 91], [34, 78], [22, 58], [18, 24], [12, 17], [82, 83], [18, 83], [88, 17], [50, 55]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [8, 9], [10, 11], [8, 12], [10, 12]] },
        // Emperor Crown
        { points: [[12, 76], [12, 39], [26, 55], [34, 18], [44, 49], [50, 12], [56, 49], [66, 18], [74, 55], [88, 39], [88, 76], [12, 76], [20, 86], [80, 86]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0], [11, 12], [12, 13]] },
        // Swords
        { points: [[20, 15], [53, 48], [48, 53], [15, 20], [24, 16], [17, 24], [47, 57], [56, 66], [61, 61], [66, 56], [57, 47], [80, 15], [47, 48], [52, 53], [85, 20], [76, 16], [83, 24], [53, 57], [44, 66], [39, 61], [34, 56], [43, 47]], edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 2], [2, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 1], [11, 12], [12, 13], [13, 14], [14, 11], [15, 16], [16, 13], [13, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 12]] },
        // Anchor
        { points: [[50, 12], [50, 68], [50, 80], [36, 87], [20, 74], [13, 62], [25, 62], [33, 72], [50, 78], [67, 72], [75, 62], [87, 62], [80, 74], [64, 87], [50, 12], [42, 22], [50, 30], [58, 22]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 2], [14, 15], [15, 16], [16, 17], [17, 14]] },
        // Tower
        { points: [[24, 86], [24, 31], [34, 31], [34, 20], [45, 20], [45, 31], [55, 31], [55, 20], [66, 20], [66, 31], [76, 31], [76, 86], [33, 44], [43, 44], [43, 57], [33, 57], [57, 44], [67, 44], [67, 57], [57, 57], [43, 86], [57, 86], [57, 68], [43, 68]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 13], [13, 14], [14, 15], [15, 12], [16, 17], [17, 18], [18, 19], [19, 16], [20, 21], [21, 22], [22, 23], [23, 20]] },
        // Chef Hat
        { points: [[20, 69], [18, 54], [23, 43], [33, 37], [32, 27], [39, 18], [50, 22], [57, 12], [68, 17], [73, 29], [82, 36], [86, 49], [82, 62], [80, 69], [20, 69], [25, 78], [75, 78]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 0], [14, 15], [15, 16]] },
        // Potion
        { points: [[40, 12], [60, 12], [60, 29], [68, 37], [76, 48], [81, 75], [72, 86], [28, 86], [19, 75], [24, 48], [32, 37], [40, 29], [31, 61], [69, 61]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 13]] },
        // Fishing rod
        { points: [[18, 19], [30, 25], [40, 36], [49, 49], [60, 60], [73, 68], [84, 72], [77, 79], [76, 86], [82, 89], [87, 84]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]] },
        // Gem
        { points: [[50, 10], [74, 22], [90, 43], [78, 73], [50, 90], [22, 73], [10, 43], [26, 22], [74, 22], [35, 48], [65, 48], [50, 90], [10, 43], [35, 48], [90, 43], [65, 48]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [7, 8], [7, 9], [8, 10], [9, 10], [9, 11], [10, 11], [12, 13], [13, 14], [14, 15]] },
        // Hammer
        { points: [[27, 21], [68, 21], [76, 29], [76, 44], [68, 52], [53, 52], [34, 77], [27, 83], [21, 77], [27, 68], [46, 43], [27, 43], [22, 28], [72, 28]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 13]] }
    ];
    // Cooldown ranges and overrides are in milliseconds.
    const COOLDOWN_RANGES = {
        fireworks: [[8000, 14000], [5000, 9000], [3000, 5500], [1200, 2200], [400, 800]],
        stars: [2000, 4000],
        comets: [60000, 120000],
        constellations: [60000, 120000],
        giantFireworks: [90000, 120000],
        confetti: [90, 160]
    };
    const COOLDOWN_OVERRIDES = {
        comets: { 5: [20000, 50000] },
        constellations: { 5: [30000, 45000] },
        giantFireworks: { 3: [90000, 120000], 4: [70000, 100000], 5: [50000, 80000] }
    };
    // Minimum cooldowns are in milliseconds.
    const MIN_SPECIAL_FIREWORK_COOLDOWN = 30000;
    const MIN_CONSTELLATION_COOLDOWN = 45000;
    const MAX_ROCKETS_AT_MAX_FREQUENCY = 3;
    const MAX_CONFETTI = 80;
    const MAX_STARS = 6;
    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
    const controls = () => window.ThemeEffectsControls;
    let settings = {
        enabled: true,
        frequency: 3,
        advanced: { fireworks: 3, stars: 3, comets: 3, constellations: 3 },
        // Exact delays are stored in seconds.
        delays: { fireworks: null, stars: null, comets: null, constellations: null },
        fireworks: true,
        stars: true,
        comets: true,
        constellations: true
    };
    let fireworksLayer = null;
    let constellationLayer = null;
    let countdownElement = null;
    let countdownTimer = null;
    let finaleActive = false;
    const activeConstellations = new Set();
    let nextFirework = null;
    let nextGiantFirework = null;
    let nextStar = null;
    let nextComet = null;
    let nextConstellation = null;
    let confettiTimer = null;
    let confettiRainActive = false;
    const activeComets = new Set();
    const activeGiantFireworks = new Set();
    const giantBurstTimers = new Set();
    const activeRockets = new Set();
    // Return a random number within an inclusive range.
    const randomBetween = (min, max) => min + Math.random() * (max - min);
    const exactOr = (exact, fallback) => exact !== null ? exact : fallback();
    // Pick one item from an array.
    const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];
    // Shuffle an array in place using the Fisher-Yates algorithm.
    const shuffle = (items) => {
        for (let index = items.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
        }
        return items;
    };
    // Remove an element after its animation ends.
    const removeOnAnimationEnd = (element) => element.addEventListener('animationend', () => element.remove(), { once: true });
    // Return a randomized constellation cooldown in milliseconds.
    const nextConstellationCooldown = (frequency = settings.frequency) => {
        const override = COOLDOWN_OVERRIDES.constellations[frequency];
        if (override) return randomBetween(...override);
        return Math.max(
            MIN_CONSTELLATION_COOLDOWN,
            randomBetween(...controls().frequencyRange(COOLDOWN_RANGES.constellations, frequency).map((delay) => delay - 20000))
        );
    };
    // Return a randomized comet cooldown in milliseconds.
    const nextCometCooldown = (frequency = settings.frequency) => {
        const override = COOLDOWN_OVERRIDES.comets[frequency];
        if (override) return randomBetween(...override);
        return Math.max(
            MIN_SPECIAL_FIREWORK_COOLDOWN,
            randomBetween(...controls().frequencyRange(COOLDOWN_RANGES.comets, frequency).map((delay) => delay - 15000))
        );
    };
    // Return a randomized giant-firework cooldown in milliseconds.
    const nextGiantFireworkCooldown = () => {
        const override = COOLDOWN_OVERRIDES.giantFireworks[settings.frequency];
        if (override) return randomBetween(...override);
        const [minimum, maximum] = controls().frequencyRange(COOLDOWN_RANGES.giantFireworks, settings.frequency);
        return Math.max(
            MIN_SPECIAL_FIREWORK_COOLDOWN,
            randomBetween(minimum, Math.max(minimum, maximum - 30000))
        );
    };
    // Return a randomized normal-firework cooldown in milliseconds.
    const nextCooldown = (frequency = settings.frequency) => {
        const [min, max] = COOLDOWN_RANGES.fireworks[frequency - 1];
        return randomBetween(min, max);
    };

    // Observe theme changes and connect the shared controls API.
    function initialize() {
        new MutationObserver(syncFireworks).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        document.addEventListener('visibilitychange', syncFireworks);
        REDUCED_MOTION.addEventListener('change', syncFireworks);
        // Wait for the shared controls API when it loads after this script.
        const connectControls = () => {
            if (!window.ThemeEffectsControls) {
                window.addEventListener('theme-effects-controls-ready', connectControls, { once: true });
                return;
            }
            window.ThemeEffectsControls.create({
                key: 'ao-wiki-newyear-effects',
                title: 'New Year',
                themeClass: 'theme-newyear',
                effects: [
                    { id: 'newyearGlow', label: 'New Year glow', advanced: false, sharedKey: 'ao-wiki-newyear-glow', staticClass: 'hide-newyear-glow' },
                    { id: 'fireworks', label: 'Fireworks', delayRange: (_, frequency) => COOLDOWN_RANGES.fireworks[frequency - 1] },
                    { id: 'stars', label: 'Scintillating stars', delayRange: (_, frequency) => controls().frequencyRange(COOLDOWN_RANGES.stars, frequency) },
                    {
                        id: 'comets',
                        label: 'Comet',
                        delayRange: (_, frequency) => {
                            const override = COOLDOWN_OVERRIDES.comets[frequency];
                            if (override) return override;
                            return controls().frequencyRange(COOLDOWN_RANGES.comets, frequency)
                                .map((delay) => delay - 15000)
                                .map((delay) => Math.max(MIN_SPECIAL_FIREWORK_COOLDOWN, delay));
                        }
                    },
                    {
                        id: 'constellations',
                        label: 'Constellations',
                        delayRange: (_, frequency) => {
                            const override = COOLDOWN_OVERRIDES.constellations[frequency];
                            if (override) return override;
                            return controls().frequencyRange(COOLDOWN_RANGES.constellations, frequency)
                                .map((delay) => delay - 20000)
                                .map((delay) => Math.max(MIN_CONSTELLATION_COOLDOWN, delay));
                        }
                    }
                ],
                onChange: updateSettings
            });
        };
        connectControls();
    }

    // Create particles at an explosion point with randomized shapes and colors.
    function spawnExplosion(x, y, primaryColor, multicolor, giant = false) {
        if (!fireworksLayer) return;
        const count = giant ? 100 + Math.floor(Math.random() * 51) : 15 + Math.floor(Math.random() * 16);
        const explosionScale = giant ? randomBetween(3.5, 5) : randomBetween(0.7, 1.4);
        const primaryIndex = COLORS.indexOf(primaryColor);
        const accentColor = COLORS[(primaryIndex + 1) % COLORS.length];
        const multicolorPalette = [ primaryColor, COLORS[(primaryIndex + 1) % COLORS.length], COLORS[(primaryIndex + 2) % COLORS.length], COLORS[(primaryIndex + 3) % COLORS.length] ];
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            const shape = pickRandom(PARTICLE_SHAPES);
            let color;
            if (multicolor) {
                color = i < multicolorPalette.length ? multicolorPalette[i] : pickRandom(multicolorPalette);
            } else if (i === 0) {
                color = primaryColor;
            } else if (i === 1) {
                color = accentColor;
            } else if (i === 2) {
                color = HIGHLIGHT_COLOR;
            } else {
                const colorRoll = Math.random();
                color = colorRoll < 0.78 ? primaryColor : colorRoll < 0.94 ? accentColor : HIGHLIGHT_COLOR;
            }
            particle.className = `firework-particle firework-particle--${shape}`;
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.setProperty('--firework-color', color);
            particle.style.setProperty('--angle', `${Math.random() * 360}deg`);
            const baseDistance = giant ? randomBetween(100, 160) : 60 + Math.random() * 80;
            particle.style.setProperty('--distance', `${baseDistance * explosionScale}px`);
            particle.style.setProperty('--explosion-scale', `${explosionScale}`);
            particle.style.setProperty('--spin', `${Math.random() * 360}deg`);
            removeOnAnimationEnd(particle);
            fireworksLayer.appendChild(particle);
        }
    }

    // Launch a normal or giant rocket and explode it at its animation end.
    function launchFirework(giant = false, horizontalPosition = 50) {
        const maxRockets = finaleActive || controls().hasExactDelay(settings, 'fireworks')
            ? Infinity
            : settings.advanced.fireworks === 5 ? MAX_ROCKETS_AT_MAX_FREQUENCY : 1;
        if (!fireworksLayer || (giant && !finaleActive && activeGiantFireworks.size > 0) ||
            (!giant && activeRockets.size >= maxRockets)) return;
        const rocket = document.createElement('div');
        rocket.className = giant ? 'firework-rocket firework-rocket--giant' : 'firework-rocket';
        rocket.style.left = giant ? `calc(${horizontalPosition}% - 9px)` : `${20 + Math.random() * 60}%`;
        const launchHeight = giant ? window.innerHeight * 0.5 : window.innerHeight * randomBetween(0.35, 0.8);
        rocket.style.setProperty('--launch-height', `-${Math.round(launchHeight)}px`);
        const rocketColor = pickRandom(COLORS);
        const multicolor = Math.random() < 0.35;
        rocket.style.setProperty('--firework-color', rocketColor);
        rocket.addEventListener('animationend', () => {
            activeRockets.delete(rocket);
            if (giant) activeGiantFireworks.delete(rocket);
            if (!fireworksLayer || !fireworksLayer.contains(rocket)) return;
            if (giant && activeGiantFireworks.size === 0) stopConfettiRain();
            const rect = rocket.getBoundingClientRect();
            rocket.remove();
            spawnExplosion(
                giant ? rect.left + rect.width / 2 : rect.left,
                giant ? rect.top + rect.height / 2 : rect.top,
                rocketColor,
                multicolor,
                giant
            );
        }, { once: true });
        activeRockets.add(rocket);
        if (giant) activeGiantFireworks.add(rocket);
        fireworksLayer.appendChild(rocket);
        if (giant) startConfettiRain();
    }

    // Launch a three-rocket giant burst from left, center, and right.
    function launchGiantBurst() {
        shuffle([25, 50, 75]).forEach((horizontalPosition, index) => {
            const timer = window.setTimeout(() => {
                giantBurstTimers.delete(timer);
                launchFirework(true, horizontalPosition);
            }, index * 500);
            giantBurstTimers.add(timer);
        });
    }

    // Cancel any giant rockets still waiting in the 500 ms burst sequence.
    function clearGiantBurstTimers() {
        giantBurstTimers.forEach((timer) => window.clearTimeout(timer));
        giantBurstTimers.clear();
    }

    // Schedule the next normal firework with an exact or randomized cooldown.
    function scheduleFirework(delay = finaleActive ? 300 : exactOr(
        controls().exactDelay(settings, 'fireworks'),
        () => nextCooldown(settings.advanced.fireworks)
    )) {
        window.clearTimeout(nextFirework);
        if (!fireworksLayer) return;
        nextFirework = window.setTimeout(() => {
            nextFirework = null;
            launchFirework();
            scheduleFirework();
        }, delay);
    }

    // Spawn a twinkling star when the active-star limit allows it.
    function spawnStar() {
        if (!fireworksLayer || (!finaleActive && !controls().hasExactDelay(settings, 'stars') &&
            fireworksLayer.querySelectorAll('.newyear-star').length >= MAX_STARS)) return;
        const star = document.createElement('div');
        star.className = 'newyear-star';
        star.style.left = `${randomBetween(8, 92)}%`;
        star.style.top = `${randomBetween(10, 78)}%`;
        const starSize = randomBetween(22, 38) - randomBetween(1, 3);
        star.style.setProperty('--star-size', `${starSize}px`);
        star.style.setProperty('--star-duration', `${randomBetween(3.2, 4.8)}s`);
        star.style.backgroundImage = `url("${STAR_ASSET}")`;
        removeOnAnimationEnd(star);
        fireworksLayer.appendChild(star);
    }

    // Schedule the next star with an exact or frequency-adjusted cooldown.
    function scheduleStar(delay = finaleActive ? 1000 : exactOr(
        controls().exactDelay(settings, 'stars'),
        () => controls().randomDelay(COOLDOWN_RANGES.stars, settings.advanced.stars)
    )) {
        window.clearTimeout(nextStar);
        if (!fireworksLayer || !settings.enabled || !settings.stars || document.hidden || REDUCED_MOTION.matches) return;
        nextStar = window.setTimeout(() => {
            nextStar = null;
            spawnStar();
            scheduleStar();
        }, delay);
    }

    // Start, stop, or remove star timers and elements as settings change.
    function syncStars() {
        if (!fireworksLayer || !settings.enabled || (!settings.stars && !finaleActive) ||
            document.hidden || REDUCED_MOTION.matches) {
            window.clearTimeout(nextStar);
            nextStar = null;
            if (fireworksLayer) {
                fireworksLayer.querySelectorAll('.newyear-star').forEach((star) => star.remove());
            }
            return;
        }
        if (nextStar === null) scheduleStar();
    }

    // Build a randomized constellation from SVG lines and stars.
    function createConstellation() {
        const definition = pickRandom(CONSTELLATIONS);
        const constellation = document.createElement('div');
        const svg = document.createElementNS(SVG_NS, 'svg');
        const size = Math.min(window.innerWidth * 0.5, window.innerHeight * 0.5, 420);
        const horizontalInset = size / window.innerWidth * 50;
        const verticalInset = size / window.innerHeight * 50;
        constellation.className = 'newyear-constellation';
        constellation.setAttribute('aria-hidden', 'true');
        constellation.style.left = `${randomBetween(10 + horizontalInset, 90 - horizontalInset)}%`;
        constellation.style.top = `${randomBetween(10 + verticalInset, 90 - verticalInset)}%`;
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.classList.add('newyear-constellation__shape');

        definition.edges.forEach(([start, end], index) => {
            const [x1, y1] = definition.points[start];
            const [x2, y2] = definition.points[end];
            const line = document.createElementNS(SVG_NS, 'line');
            const length = Math.hypot(x2 - x1, y2 - y1);
            line.classList.add('constellation-line');
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);
            line.style.strokeDasharray = `${length}`;
            line.style.strokeDashoffset = `${length}`;
            line.style.setProperty('--constellation-delay', `${index / Math.max(definition.edges.length - 1, 1) * 4.1}s`);
            svg.appendChild(line);
        });

        definition.points.forEach(([cx, cy], index) => {
            const star = document.createElementNS(SVG_NS, 'circle');
            star.classList.add('constellation-star');
            star.setAttribute('cx', cx);
            star.setAttribute('cy', cy);
            star.setAttribute('r', '1.3');
            star.style.setProperty('--constellation-delay', `${index / Math.max(definition.points.length - 1, 1) * 4.5}s`);
            svg.appendChild(star);
        });

        constellation.appendChild(svg);
        constellation.addEventListener('animationend', (event) => {
            if (event.target !== constellation) return;
            activeConstellations.delete(constellation);
            constellation.remove();
            if (!finaleActive && constellationLayer && nextConstellation === null &&
                !document.hidden && !REDUCED_MOTION.matches) {
                scheduleConstellation();
            }
        });
        return constellation;
    }

    // Create and append a constellation, then schedule the next one.
    function launchConstellation(finale = finaleActive) {
        if (!constellationLayer || (!finale && !controls().hasExactDelay(settings, 'constellations') &&
            activeConstellations.size > 0)) return;
        const count = finale ? 3 : 1;
        for (let index = 0; index < count; index++) {
            const constellation = createConstellation();
            activeConstellations.add(constellation);
            constellationLayer.appendChild(constellation);
        }
        scheduleConstellation(finale ? 20000 : undefined);
    }

    // Schedule the next constellation with an exact or randomized cooldown.
    function scheduleConstellation(delay = finaleActive ? 20000 : exactOr(
        controls().exactDelay(settings, 'constellations'),
        () => nextConstellationCooldown(settings.advanced.constellations)
    )) {
        window.clearTimeout(nextConstellation);
        if (!constellationLayer) return;
        nextConstellation = window.setTimeout(() => {
            nextConstellation = null;
            launchConstellation(finaleActive);
        }, delay);
    }

    // Clear the constellation timer and remove its shared layer.
    function stopConstellations() {
        window.clearTimeout(nextConstellation);
        nextConstellation = null;
        activeConstellations.clear();
        if (constellationLayer) constellationLayer.remove();
        constellationLayer = null;
    }

    // Create or remove the constellation layer according to current settings.
    function syncConstellations() {
        const themeActive = document.body.classList.contains('theme-newyear');
        if (!themeActive || !settings.enabled || (!settings.constellations && !finaleActive) ||
            document.hidden || REDUCED_MOTION.matches) {
            stopConstellations();
            return;
        }
        if (!constellationLayer) {
            constellationLayer = document.createElement('div');
            constellationLayer.id = 'newyear-constellations';
            constellationLayer.setAttribute('aria-hidden', 'true');
            document.body.appendChild(constellationLayer);
        }
        if (activeConstellations.size === 0 && nextConstellation === null) scheduleConstellation();
    }

    // Launch a comet across the viewport in a randomized direction.
    function launchComet(movingRight = Math.random() < 0.5, finale = finaleActive) {
        if (!fireworksLayer || (!finale && !controls().hasExactDelay(settings, 'comets') &&
            activeComets.size > 0)) return;
        const comet = document.createElement('div');
        const deltaX = (movingRight ? 1 : -1) * (window.innerWidth + 180);
        const startX = movingRight ? -100 : window.innerWidth + 28;
        const startY = randomBetween(0.05, 0.25) * window.innerHeight;
        const maxDrop = Math.min(Math.abs(deltaX) * 0.35, window.innerHeight * 0.65);
        const deltaY = Math.min(Math.abs(deltaX) * randomBetween(0.15, 0.35), maxDrop);
        const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
        comet.className = 'newyear-comet';
        comet.style.left = `${startX}px`;
        comet.style.top = `${startY}px`;
        comet.style.backgroundImage = `url("${COMET_ASSET}")`;
        comet.style.setProperty('--comet-dx', `${deltaX}px`);
        comet.style.setProperty('--comet-dy', `${deltaY}px`);
        comet.style.setProperty('--comet-angle', `${angle}deg`);
        comet.style.setProperty('--comet-duration', `${randomBetween(12, 16)}s`);
        comet.addEventListener('animationend', () => {
            activeComets.delete(comet);
            comet.remove();
        }, { once: true });
        activeComets.add(comet);
        fireworksLayer.appendChild(comet);
    }

    // Schedule the next comet with an exact or randomized cooldown.
    function scheduleComet(delay = finaleActive ? 5000 : exactOr(
        controls().exactDelay(settings, 'comets'),
        () => nextCometCooldown(settings.advanced.comets)
    )) {
        window.clearTimeout(nextComet);
        if (!fireworksLayer || !settings.enabled || !settings.comets || document.hidden || REDUCED_MOTION.matches) return;
        nextComet = window.setTimeout(() => {
            nextComet = null;
            if (finaleActive) {
                launchComet(true, true);
                launchComet(false, true);
            } else {
                launchComet();
            }
            scheduleComet();
        }, delay);
    }

    // Start, stop, or remove comet timers and elements as settings change.
    function syncComets() {
        if (!fireworksLayer || !settings.enabled || (!settings.comets && !finaleActive) ||
            document.hidden || REDUCED_MOTION.matches) {
            window.clearTimeout(nextComet);
            nextComet = null;
            if (fireworksLayer) {
                fireworksLayer.querySelectorAll('.newyear-comet').forEach((comet) => comet.remove());
            }
            activeComets.clear();
            return;
        }
        if (nextComet === null) scheduleComet();
    }

    // Spawn one confetti piece when the active-confetti limit allows it.
    function spawnConfetti() {
        if (!fireworksLayer || fireworksLayer.querySelectorAll('.firework-confetti').length >= MAX_CONFETTI) return;
        const confetti = document.createElement('div');
        const shape = pickRandom(CONFETTI_SHAPES);
        confetti.className = `firework-confetti firework-confetti--${shape}`;
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.setProperty('--confetti-color', pickRandom(COLORS));
        confetti.style.setProperty('--confetti-duration', `${randomBetween(3, 5)}s`);
        confetti.style.setProperty('--confetti-drift', `${randomBetween(-100, 100)}px`);
        confetti.style.setProperty('--confetti-rotation', `${randomBetween(180, 720)}deg`);
        removeOnAnimationEnd(confetti);
        fireworksLayer.appendChild(confetti);
    }

    // Spawn confetti and schedule the next piece while the rain is active.
    function scheduleConfetti(delay = controls().randomDelay(COOLDOWN_RANGES.confetti, settings.frequency)) {
        if (!confettiRainActive || !fireworksLayer) return;
        window.clearTimeout(confettiTimer);
        spawnConfetti();
        confettiTimer = window.setTimeout(scheduleConfetti, delay);
    }

    // Restart and begin the confetti rain for a giant firework.
    function startConfettiRain() {
        stopConfettiRain();
        confettiRainActive = true;
        scheduleConfetti();
    }

    // Stop the confetti timer and mark the rain inactive.
    function stopConfettiRain() {
        confettiRainActive = false;
        window.clearTimeout(confettiTimer);
        confettiTimer = null;
    }

    // Schedule the next giant firework with its special cooldown.
    function scheduleGiantFirework(delay = finaleActive ? 7500 : nextGiantFireworkCooldown()) {
        window.clearTimeout(nextGiantFirework);
        if (!fireworksLayer) return;
        nextGiantFirework = window.setTimeout(() => {
            nextGiantFirework = null;
            if (finaleActive) launchGiantBurst();
            else launchFirework(true);
            scheduleGiantFirework(finaleActive ? 7500 : undefined);
        }, delay);
    }

    // Clear all firework timers and remove the shared effects layer.
    function stopFireworks() {
        window.clearTimeout(nextFirework);
        window.clearTimeout(nextGiantFirework);
        clearGiantBurstTimers();
        window.clearTimeout(nextStar);
        window.clearTimeout(nextComet);
        nextFirework = null;
        nextGiantFirework = null;
        nextStar = null;
        nextComet = null;
        stopConfettiRain();
        activeComets.clear();
        activeGiantFireworks.clear();
        if (fireworksLayer) fireworksLayer.remove();
        fireworksLayer = null;
        activeRockets.clear();
    }

    // Create or remove firework effects according to theme and settings.
    function syncFireworks() {
        const themeActive = document.body.classList.contains('theme-newyear');
        syncCountdown();
        syncConstellations();
        if (!themeActive || !settings.enabled || (!settings.fireworks && !finaleActive) ||
            document.hidden || REDUCED_MOTION.matches) {
            stopFireworks();
            return;
        }
        if (fireworksLayer) return;
        fireworksLayer = document.createElement('div');
        fireworksLayer.id = 'newyear-fireworks';
        fireworksLayer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(fireworksLayer);
        scheduleFirework(finaleActive ? 300 : 1000);
        scheduleGiantFirework();
        syncStars();
        syncComets();
    }

    // Format the remaining New Year countdown as HH:MM:SS.
    function formatCountdown(milliseconds) {
        const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor(totalSeconds % 3600 / 60);
        const seconds = totalSeconds % 60;
        return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':');
    }

    // Stop the countdown timer and remove its element.
    function stopCountdown() {
        window.clearTimeout(countdownTimer);
        countdownTimer = null;
        if (countdownElement) countdownElement.remove();
        countdownElement = null;
    }

    // Create the shared countdown element when it does not exist yet.
    function createCountdownElement() {
        if (countdownElement) return;
        countdownElement = document.createElement('div');
        countdownElement.id = 'newyear-countdown';
        countdownElement.setAttribute('aria-live', 'off');
        document.body.appendChild(countdownElement);
    }

    // Create the shared display element and replace its text with the greeting.
    function showNewYearGreeting() {
        createCountdownElement();
        countdownElement.textContent = 'Happy New Year !';
        countdownElement.classList.add('newyear-greeting');
    }

    // Activate the final effects and immediately apply their fixed delays.
    function activateFinale() {
        if (finaleActive) return;
        finaleActive = true;
        if (!fireworksLayer) return;
        scheduleFirework(300);
        scheduleGiantFirework(7500);
        scheduleStar(1000);
        scheduleComet(5000);
        if (constellationLayer) scheduleConstellation(20000);
    }

    // Return the effects to their normal settings when the target is reached.
    function deactivateFinale() {
        if (!finaleActive) return;
        finaleActive = false;
        clearGiantBurstTimers();
        if (!fireworksLayer) {
            stopConstellations();
            syncConstellations();
            return;
        }
        if (!settings.enabled || !settings.fireworks || document.hidden || REDUCED_MOTION.matches) {
            stopFireworks();
        } else {
            scheduleFirework();
            scheduleGiantFirework();
            syncStars();
            syncComets();
        }
        stopConstellations();
        syncConstellations();
    }

    // The countdown runs only on the selected day of December.
    // JavaScript months are zero-based, so getMonth() returns 11 for December.
    // getDate() returns the day of the month (1-31).
    function syncCountdown() {
        // now stores the current local date and time.
        const now = new Date();
        const themeActive = document.body.classList.contains('theme-newyear');
        const newYearEve = now.getMonth() === 11 && now.getDate() === 31;
        // target is built with local-date arguments in this order:
        // year, month index, day, hour, minute, second, millisecond.
        const inJanuary = now.getMonth() === 0 && now.getDate() <= 4;
        // targetYear is the year of the upcoming January 1st.
        const targetYear = inJanuary ? now.getFullYear() : now.getFullYear() + 1;
        const target = new Date(targetYear, 0, 1, 0, 0, 0, 0);
        const greetingEnd = inJanuary
            ? new Date(now.getFullYear(), 0, 4, 0, 0, 0, 0)
            : new Date(now.getFullYear() + 1, 0, 4, 0, 0, 0, 0);
        // getTime() returns milliseconds
        const remaining = target.getTime() - now.getTime();
        if (!themeActive || now >= greetingEnd) {
            stopCountdown();
            deactivateFinale();
            return;
        }
        if (remaining <= 0) {
            showNewYearGreeting();
        } else if (newYearEve) {
            createCountdownElement();
            countdownElement.textContent = formatCountdown(remaining);
        } else {
            stopCountdown();
            deactivateFinale();
            return;
        }
        // Keep the finale for one minute after the countdown reaches zero.
        // 60000 in milliseconds = 1 min
        if (remaining <= 60000 && remaining >= -60000) activateFinale();
        else {
            if (countdownElement) {
                countdownElement.classList.remove('newyear-greeting');
                countdownElement.classList.add('newyear-greeting--small');
            }
            deactivateFinale();
        }
        window.clearTimeout(countdownTimer);
        // 250 is the refresh interval in milliseconds ; lower values update more often.
        countdownTimer = window.setTimeout(syncCountdown, 250);
    }

    // Return the next randomized cooldown for a named effect.
    function frequencyDelay(name) {
        if (name === 'fireworks') return nextCooldown(settings.advanced[name]);
        if (name === 'stars') return controls().randomDelay(COOLDOWN_RANGES.stars, settings.advanced[name]);
        if (name === 'comets') return nextCometCooldown(settings.advanced[name]);
        if (name === 'constellations') return nextConstellationCooldown(settings.advanced[name]);
        return null;
    }

    // Route a cooldown update to the matching effect scheduler.
    function scheduleEffect(name, delay) {
        if (name === 'fireworks') scheduleFirework(delay);
        else if (name === 'stars') scheduleStar(delay);
        else if (name === 'comets') scheduleComet(delay);
        else if (name === 'constellations') scheduleConstellation(delay);
    }

    // Apply settings changes without restarting unrelated effects.
    function updateSettings(next, changed) {
        // Final effects have fixed delays and must not be overridden by controls.
        // Ignore the change before copying it into the effect settings.
        if (finaleActive) return;
        settings = next;
        if (changed === 'constellations') {
            syncConstellations();
            return;
        }
        if (changed === 'stars') {
            syncStars();
            return;
        }
        if (changed === 'comets') {
            syncComets();
            return;
        }
        if (changed.startsWith('advanced:')) {
            const name = changed.slice('advanced:'.length);
            scheduleEffect(name, frequencyDelay(name));
            return;
        }
        if (changed.startsWith('delay:')) {
            const name = changed.slice('delay:'.length);
            scheduleEffect(name, controls().exactDelay(settings, name));
            return;
        }
        if (changed === 'frequency') {
            if (constellationLayer && settings.constellations) {
                scheduleEffect('constellations', frequencyDelay('constellations'));
            }
            if (fireworksLayer) {
                scheduleEffect('fireworks', frequencyDelay('fireworks'));
                if (settings.stars) scheduleEffect('stars', frequencyDelay('stars'));
                if (settings.comets) scheduleEffect('comets', frequencyDelay('comets'));
                scheduleGiantFirework();
                if (confettiRainActive) scheduleConfetti(controls().randomDelay(COOLDOWN_RANGES.confetti, settings.frequency));
            }
            return;
        }
        syncFireworks();
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize, { once: true });
    } else {
        initialize();
    }
});