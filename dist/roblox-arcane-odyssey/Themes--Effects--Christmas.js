/* Christmas Effects */
$(function () {
    const MISTLETOE_COLORS = ['Aegean', 'Basil', 'Beige', 'Black', 'Blue', 'Brown', 'Cerulean', 'Cobalt', 'Crimson', 'Garnet', 'Ginger', 'Green', 'Grey', 'Indigo', 'Jade', 'Lavender', 'Lime', 'Magenta', 'Midnight', 'Mint', 'Ochre', 'Olive', 'Orange', 'Pastel', 'Pink', 'Purple', 'Red', 'Rose', 'Rouge', 'Russet', 'Sage', 'Sepia', 'Slate', 'Taupe', 'Teal', 'White', 'Yellow'];
    const assetPath = (filename) => `/wiki/Special:FilePath/${filename}`;
    const ASSETS = {
        giftboxes: [
            assetPath('CE_Frozen_Giftbox.png'),
            assetPath('CE_Flaming_Giftbox.png')
        ],
        overlay: assetPath('CE_Blizzard.png'),
        snowman: assetPath('CE_Snowman.png'),
        snowflake: assetPath('CE_Snowflake.png'),
        mistletoe: MISTLETOE_COLORS.map((color) =>
            assetPath(`CE_${color}_Mistletoe_Headband.png`))
    };
    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
    let settings = { enabled: true, frequency: 3, overlay: true, giftbox: true, snowman: true, snowflake: true, mistletoe: true };
    // Each job stores its spawn function and the minimum/maximum delay between spawns.
    const JOBS = {
        giftbox: [spawnGiftbox, 30000, 50000],
        snowman: [spawnSnowman, 18000, 36000],
        snowflake: [spawnSnowflake, 500, 1000],
        mistletoe: [spawnMistletoe, 2500, 6500]
    };
    const timers = new Map();
    const giftboxFrames = new Set();
    let effectsLayer = null;
    const randomBetween = (min, max) => min + Math.random() * (max - min);
    // Add an effect element to the shared layer, optionally assigning its image.
    function addElement(className, image) {
        if (!effectsLayer) return null;
        const element = document.createElement('div');
        element.className = className;
        if (image) element.style.backgroundImage = `url("${image}")`;
        effectsLayer.appendChild(element);
        return element;
    }
    const removeOnAnimationEnd = (element) => element && element.addEventListener('animationend', () => element.remove(), { once: true });
    // Let gift boxes bounce around the viewport before they leave the screen.
    function spawnGiftbox() {
        const image = ASSETS.giftboxes[Math.floor(Math.random() * ASSETS.giftboxes.length)];
        const giftbox = addElement('christmas-giftbox', image);
        if (!giftbox) return;
        const width = giftbox.offsetWidth;
        const height = giftbox.offsetHeight;
        let x = randomBetween(0, Math.max(0, innerWidth - width));
        let y = randomBetween(0, Math.max(0, innerHeight - height));
        const angle = randomBetween(0, Math.PI * 2);
        let vx = Math.cos(angle) * randomBetween(100, 150);
        let vy = Math.sin(angle) * randomBetween(100, 150);
        let hits = 0;
        let previousTime = 0;
        let frameId;
        let exiting = false;
        const move = (time) => {
            giftboxFrames.delete(frameId);
            if (!effectsLayer || !effectsLayer.contains(giftbox)) return;
            const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
            previousTime = time;
            x += vx * dt;
            y += vy * dt;
            const maxX = Math.max(0, innerWidth - width), maxY = Math.max(0, innerHeight - height);
            const hitLeft = x <= 0;
            const hitRight = x >= maxX;
            const hitTop = y <= 0;
            const hitBottom = y >= maxY;
            if (!exiting && (hitLeft || hitRight || hitTop || hitBottom)) {
                if (++hits >= 4) {
                    exiting = true;
                } else {
                    if (hitLeft || hitRight) { x = hitLeft ? 0 : maxX; vx *= -1; }
                    if (hitTop || hitBottom) { y = hitTop ? 0 : maxY; vy *= -1; }
                }
            }
            giftbox.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            if (exiting && (x < -width || x > innerWidth || y < -height || y > innerHeight)) return giftbox.remove();
            frameId = requestAnimationFrame(move);
            giftboxFrames.add(frameId);
        };
        giftbox.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        frameId = requestAnimationFrame(move);
        giftboxFrames.add(frameId);
    }
    function spawnSnowman() {
        const snowman = addElement('christmas-snowman', ASSETS.snowman);
        if (!snowman) return;
        snowman.style.left = `${randomBetween(5, 75)}%`;
        snowman.style.top = `${randomBetween(5, 55)}%`;
        removeOnAnimationEnd(snowman);
    }
    function spawnSnowflake() {
        if (!effectsLayer || effectsLayer.querySelectorAll('.christmas-snowflake').length >= 20) return;
        const snowflake = addElement('christmas-snowflake', ASSETS.snowflake);
        if (!snowflake) return;
        snowflake.style.left = `${randomBetween(0, 100)}%`;
        snowflake.style.animationDuration = `${randomBetween(8, 14)}s`;
        removeOnAnimationEnd(snowflake);
    }
    const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    function spawnMistletoe() {
        const image = ASSETS.mistletoe[Math.floor(Math.random() * ASSETS.mistletoe.length)];
        const mistletoe = addElement('christmas-mistletoe', image);
        if (!mistletoe) return;
        const width = mistletoe.offsetWidth;
        const height = mistletoe.offsetHeight;
        let placed = false;
        for (let attempt = 0; attempt < 30; attempt++) {
            mistletoe.style.left = `${randomBetween(0, Math.max(0, innerWidth - width))}px`;
            mistletoe.style.top = `${randomBetween(0, Math.max(0, innerHeight - height))}px`;
            const rect = mistletoe.getBoundingClientRect();
            if (!Array.prototype.slice.call(effectsLayer.querySelectorAll('.christmas-mistletoe')).some((other) =>
                other !== mistletoe && overlaps(rect, other.getBoundingClientRect()))) {
                placed = true;
                break;
            }
        }
        if (!placed) return mistletoe.remove();
        removeOnAnimationEnd(mistletoe);
    }
    const scaleDelay = () => [2.2, 1.6, 1, 0.75, 0.55][settings.frequency - 1];
    const clearTimer = (name) => { window.clearTimeout(timers.get(name)); timers.delete(name); };
    // Run one effect after a random, frequency-adjusted delay, then schedule it again.
    function schedule(name) {
        clearTimer(name);
        const [callback, min, max] = JOBS[name];
        if (!effectsLayer || !settings.enabled || !settings[name]) return;
        timers.set(name, window.setTimeout(() => {
            timers.delete(name);
            if (!document.hidden) callback();
            schedule(name);
        }, randomBetween(min, max) * scaleDelay()));
    }
    function syncOverlay() {
        const overlay = effectsLayer ? effectsLayer.querySelector('.christmas-overlay') : null;
        if (settings.overlay && !overlay) addElement('christmas-overlay', ASSETS.overlay);
        else if (!settings.overlay && overlay) overlay.remove();
    }
    function clearEffect(name) {
        if (effectsLayer) {
            effectsLayer.querySelectorAll(`.christmas-${name}`).forEach((element) => element.remove());
        }
        if (name === 'giftbox') {
            giftboxFrames.forEach(cancelAnimationFrame);
            giftboxFrames.clear();
        }
    }
    // Stop every timer and animation frame before removing the shared effect layer.
    function stopEffects() {
        timers.forEach((timer) => clearTimeout(timer));
        timers.clear();
        giftboxFrames.forEach(cancelAnimationFrame);
        giftboxFrames.clear();
        if (effectsLayer) effectsLayer.remove();
        effectsLayer = null;
    }
    function startEffects() {
        if (effectsLayer || !settings.enabled || REDUCED_MOTION.matches) return;
        effectsLayer = document.createElement('div');
        effectsLayer.id = 'christmas-effects';
        document.body.appendChild(effectsLayer);
        syncOverlay();
        if (settings.giftbox) spawnGiftbox();
        Object.keys(JOBS).forEach((name) => schedule(name));
    }
    // Only show animations while the Christmas theme is active and motion is allowed.
    const syncEffects = () => document.body.classList.contains('theme-christmas') && settings.enabled && !REDUCED_MOTION.matches ? startEffects() : stopEffects();
    // Apply changes from the settings panel without restarting unrelated effects.
    function updateSettings(next, changed) {
        settings = next;
        if (changed === 'initial' || changed === 'enabled') return syncEffects();
        if (changed === 'frequency') {
            Object.keys(JOBS).forEach((name) => schedule(name));
            return;
        }
        if (changed === 'overlay') {
            syncOverlay();
            return;
        }
        if (settings[changed]) {
            if (JOBS[changed]) JOBS[changed][0]();
            schedule(changed);
        } else {
            clearTimer(changed);
            clearEffect(changed);
        }
    }
    // Wait for the shared controls script, regardless of which script loads first.
    function initialize() {
        const connectControls = () => {
            if (!window.ThemeEffectsControls) {
                window.addEventListener('theme-effects-controls-ready', connectControls, { once: true });
                return;
            }
            window.ThemeEffectsControls.create({
                key: 'ao-wiki-christmas-effects',
                title: 'Christmas',
                themeClass: 'theme-christmas',
                effects: [
                    { id: 'overlay', label: 'Frozen overlay' },
                    { id: 'giftbox', label: 'Gift boxes' },
                    { id: 'snowman', label: 'Snowman head' },
                    { id: 'snowflake', label: 'Falling snow' },
                    { id: 'mistletoe', label: 'Mistletoe' }
                ],
                onChange: updateSettings
            });
            new MutationObserver(syncEffects).observe(document.body, {
                attributes: true,
                attributeFilter: ['class']
            });
            REDUCED_MOTION.addEventListener('change', syncEffects);
        };
        connectControls();
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize, { once: true });
    } else {
        initialize();
    }
});