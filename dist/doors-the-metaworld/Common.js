
/* =========================================================
   DOORS: THE METAWORLD
   ARCHITECT EFFECTS ENGINE — VERSION 1.0

   Current effects:
   - Celestial particle animation
   - Individual particle twinkling
   - Gentle particle drifting
   - Mouse-responsive text
   - Architect-specific color configurations
   ========================================================= */

(function () {
    "use strict";

    /* -----------------------------------------------------
       1. ARCHITECT CONFIGURATIONS
       ----------------------------------------------------- */

    const architects = {
        Guiding_Light: {
            name: "Guiding Light",
            particleColor: [185, 235, 255],
            glowColor: "rgba(90, 200, 255, 0.9)",
            particleCount: 75,
            particleSize: 2.0,
            particleSpeed: 0.00013
        },

        Curious_Light: {
            name: "Curious Light",
            particleColor: [255, 225, 135],
            glowColor: "rgba(255, 195, 65, 0.9)",
            particleCount: 75,
            particleSize: 2.0,
            particleSpeed: 0.00013
        },

        Mischievous_Light: {
            name: "Mischievous Light",
            particleColor: [255, 155, 165],
            glowColor: "rgba(255, 65, 85, 0.9)",
            particleCount: 75,
            particleSize: 2.0,
            particleSpeed: 0.00013
        }
    };

    /* -----------------------------------------------------
       2. DETECT THE CURRENT ARCHITECT PAGE
       ----------------------------------------------------- */

    if (!window.mw) return;

    const pageName = mw.config.get("wgPageName");
    const architect = architects[pageName];

    if (!architect) return;

    function initializeArchitectEffects() {
        const article = document.querySelector(".mw-parser-output");

        if (!article) {
            console.warn("[MetaWorld] Article content not found.");
            return;
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        console.log(
            `[MetaWorld] ${architect.name} effects initialized.`
        );

        if (reducedMotion) {
            console.log("[MetaWorld] Reduced-motion preference detected.");
            return;
        }

        /* -------------------------------------------------
           3. CELESTIAL PARTICLE ENGINE
           ------------------------------------------------- */

        const existingCanvas = document.getElementById(
            "metaworld-architect-particles"
        );

        if (existingCanvas) {
            existingCanvas.remove();
        }

        const canvas = document.createElement("canvas");
        canvas.id = "metaworld-architect-particles";
        canvas.setAttribute("aria-hidden", "true");

        canvas.style.cssText = `
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 4;
        `;

        document.body.appendChild(canvas);

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            canvas.remove();
            return;
        }

        let viewportWidth = window.innerWidth;
        let viewportHeight = window.innerHeight;

        function resizeCanvas() {
            const ratio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            viewportWidth = window.innerWidth;
            viewportHeight = window.innerHeight;

            canvas.width = viewportWidth * ratio;
            canvas.height = viewportHeight * ratio;

            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        }

        window.addEventListener("resize", resizeCanvas);
        resizeCanvas();

        const particles = [];

        function createParticle(randomY = true) {
            return {
                x: Math.random(),
                y: randomY ? Math.random() : 1,
                size: Math.random() * architect.particleSize + 0.4,

                opacity: Math.random() * 0.65 + 0.2,

                speed:
                    (Math.random() * 0.65 + 0.35) *
                    architect.particleSpeed,

                drift: (Math.random() - 0.5) * 0.00008,

                phase: Math.random() * Math.PI * 2,

                phaseSpeed:
                    Math.random() * 0.035 + 0.008
            };
        }

        for (let i = 0; i < architect.particleCount; i++) {
            particles.push(createParticle());
        }

        let animationFrame;

        function animateParticles() {
            const rect = article.getBoundingClientRect();

            ctx.clearRect(
                0,
                0,
                viewportWidth,
                viewportHeight
            );

            /* Restrict particles to the article area. */
            ctx.save();

            ctx.beginPath();

            ctx.rect(
                Math.max(0, rect.left),
                Math.max(0, rect.top),
                Math.max(
                    0,
                    Math.min(viewportWidth, rect.right) -
                    Math.max(0, rect.left)
                ),
                Math.max(
                    0,
                    Math.min(viewportHeight, rect.bottom) -
                    Math.max(0, rect.top)
                )
            );

            ctx.clip();

            particles.forEach(particle => {
                particle.y -= particle.speed;
                particle.x += particle.drift;

                /* Recycle particles that leave the area. */
                if (particle.y < 0) {
                    Object.assign(
                        particle,
                        createParticle(false)
                    );
                }

                if (particle.x < 0) particle.x = 1;
                if (particle.x > 1) particle.x = 0;

                /* Each particle has its own twinkle cycle. */
                particle.phase += particle.phaseSpeed;

                const twinkle =
                    (Math.sin(particle.phase) + 1) / 2;

                const opacity =
                    particle.opacity * twinkle;

                const x = rect.left + particle.x * rect.width;
                const y = rect.top + particle.y * rect.height;

                const [r, g, b] = architect.particleColor;

                ctx.beginPath();

                ctx.arc(
                    x,
                    y,
                    particle.size,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    `rgba(${r}, ${g}, ${b}, ${opacity})`;

                ctx.shadowBlur = 8;
                ctx.shadowColor = architect.glowColor;

                ctx.fill();
            });

            ctx.restore();
            ctx.shadowBlur = 0;

            animationFrame = requestAnimationFrame(
                animateParticles
            );
        }

        animateParticles();

        /* -------------------------------------------------
           4. MOUSE-RESPONSIVE TEXT
           ------------------------------------------------- */

        const textElements = [
            ...article.querySelectorAll(
                "p, h1, h2, h3, li"
            )
        ];

        textElements.forEach(element => {
            element.classList.add(
                "metaworld-responsive-text"
            );
        });

        let pointerX = -10000;
        let pointerY = -10000;
        let textFramePending = false;

        function resetText() {
            textElements.forEach(element => {
                element.style.setProperty("--mouse-x", "0px");
                element.style.setProperty("--mouse-y", "0px");
                element.style.setProperty(
                    "--mouse-rotation",
                    "0deg"
                );
            });
        }

        function updateText() {
            textFramePending = false;

            const rect = article.getBoundingClientRect();

            if (
                pointerX < rect.left ||
                pointerX > rect.right ||
                pointerY < rect.top ||
                pointerY > rect.bottom
            ) {
                resetText();
                return;
            }

            textElements.forEach(element => {
                const elementRect =
                    element.getBoundingClientRect();

                const centerX =
                    elementRect.left + elementRect.width / 2;

                const centerY =
                    elementRect.top + elementRect.height / 2;

                const dx = pointerX - centerX;
                const dy = pointerY - centerY;

                const distance = Math.hypot(dx, dy);

                const influence = Math.max(
                    0,
                    1 - distance / 450
                );

                const movement = influence * 2;

                const x = distance
                    ? (dx / distance) * movement
                    : 0;

                const y = distance
                    ? (dy / distance) * movement
                    : 0;

                const rotation = distance
                    ? (dx / distance) * influence * 0.15
                    : 0;

                element.style.setProperty(
                    "--mouse-x",
                    `${x}px`
                );

                element.style.setProperty(
                    "--mouse-y",
                    `${y}px`
                );

                element.style.setProperty(
                    "--mouse-rotation",
                    `${rotation}deg`
                );
            });
        }

        document.addEventListener("pointermove", event => {
            if (event.pointerType === "touch") return;

            pointerX = event.clientX;
            pointerY = event.clientY;

            if (!textFramePending) {
                textFramePending = true;

                requestAnimationFrame(updateText);
            }
        });

        document.addEventListener("pointerout", event => {
            if (!event.relatedTarget) {
                pointerX = -10000;
                pointerY = -10000;
                resetText();
            }
        });

        console.log(
            `[MetaWorld] Particle engine running: ${particles.length} particles.`
        );

        console.log(
            `[MetaWorld] Responsive text enabled: ${textElements.length} elements.`
        );
    }

    /* -----------------------------------------------------
       5. INITIALIZATION
       ----------------------------------------------------- */

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeArchitectEffects,
            { once: true }
        );
    } else {
        initializeArchitectEffects();
    }

})();


/* =========================================================
   DOORS: THE METAWORLD
   ARCHITECT EFFECTS ENGINE — VERSION 1.1

   FEATURES:
   - Custom Moonlight sparkle sprites
   - Individual particle rotation
   - Randomized particle sizes
   - Independent twinkling
   - Gentle upward drifting
   - Mouse-responsive text
   - Architect-specific color configurations
   ========================================================= */

(function () {
    "use strict";

    /* -----------------------------------------------------
       1. ARCHITECT CONFIGURATIONS
       ----------------------------------------------------- */

    const architects = {
        Guiding_Light: {
            name: "Guiding Light",
            particleColor: [185, 235, 255],
            glowColor: "rgba(90, 200, 255, 0.9)",
            particleCount: 75,
            particleSize: 16,
            particleSpeed: 0.00013
        },

        Curious_Light: {
            name: "Curious Light",
            particleColor: [255, 225, 135],
            glowColor: "rgba(255, 195, 65, 0.9)",
            particleCount: 75,
            particleSize: 16,
            particleSpeed: 0.00013
        },

        Mischievous_Light: {
            name: "Mischievous Light",
            particleColor: [255, 155, 165],
            glowColor: "rgba(255, 65, 85, 0.9)",
            particleCount: 75,
            particleSize: 16,
            particleSpeed: 0.00013
        }
    };

    /* -----------------------------------------------------
       2. DETECT THE CURRENT ARCHITECT PAGE
       ----------------------------------------------------- */

    if (!window.mw) return;

    const pageName = mw.config.get("wgPageName");
    const architect = architects[pageName];

    if (!architect) return;

    function initializeArchitectEffects() {
        const article = document.querySelector(
            ".mw-parser-output"
        );

        if (!article) {
            console.warn(
                "[MetaWorld] Article content not found."
            );
            return;
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        console.log(
            `[MetaWorld] ${architect.name} effects initialized.`
        );

        if (reducedMotion) {
            console.log(
                "[MetaWorld] Reduced-motion preference detected."
            );
            return;
        }

        /* -------------------------------------------------
           3. LOAD CUSTOM SPARKLE TEXTURE
           ------------------------------------------------- */

        const sparkleImage = new Image();

        sparkleImage.src =
            "https://doors-the-metaworld.fandom.com/wiki/Special:Redirect/file/Guiding_Sparkle.png";

        sparkleImage.onload = function () {
            console.log(
                "[MetaWorld] Custom sparkle texture loaded."
            );
        };

        sparkleImage.onerror = function () {
            console.error(
                "[MetaWorld] Could not load Guiding_Sparkle.png."
            );
        };

        /* -------------------------------------------------
           4. CREATE PARTICLE CANVAS
           ------------------------------------------------- */

        const existingCanvas = document.getElementById(
            "metaworld-architect-particles"
        );

        if (existingCanvas) {
            existingCanvas.remove();
        }

        const canvas = document.createElement("canvas");

        canvas.id = "metaworld-architect-particles";

        canvas.setAttribute("aria-hidden", "true");

        canvas.style.cssText = `
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 4;
        `;

        document.body.appendChild(canvas);

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            canvas.remove();
            return;
        }

        let viewportWidth = window.innerWidth;
        let viewportHeight = window.innerHeight;

        function resizeCanvas() {
            const ratio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            viewportWidth = window.innerWidth;
            viewportHeight = window.innerHeight;

            canvas.width = viewportWidth * ratio;
            canvas.height = viewportHeight * ratio;

            ctx.setTransform(
                ratio,
                0,
                0,
                ratio,
                0,
                0
            );
        }

        window.addEventListener("resize", resizeCanvas);

        resizeCanvas();

        /* -------------------------------------------------
           5. PARTICLE CREATION
           ------------------------------------------------- */

        const particles = [];

        function createParticle(randomY = true) {
            return {
                x: Math.random(),
                y: randomY ? Math.random() : 1,

                size:
                    Math.random() * architect.particleSize +
                    7,

                opacity:
                    Math.random() * 0.65 + 0.2,

                speed:
                    (Math.random() * 0.65 + 0.35) *
                    architect.particleSpeed,

                drift:
                    (Math.random() - 0.5) * 0.00008,

                phase:
                    Math.random() * Math.PI * 2,

                phaseSpeed:
                    Math.random() * 0.035 + 0.008,

                rotation:
                    Math.random() * Math.PI * 2,

                rotationSpeed:
                    (Math.random() - 0.5) * 0.012
            };
        }

        for (
            let i = 0;
            i < architect.particleCount;
            i++
        ) {
            particles.push(createParticle());
        }

        /* -------------------------------------------------
           6. ANIMATE PARTICLES
           ------------------------------------------------- */

        function animateParticles() {
            const rect = article.getBoundingClientRect();

            ctx.clearRect(
                0,
                0,
                viewportWidth,
                viewportHeight
            );

            /* Keep particles inside the article area. */
            ctx.save();

            ctx.beginPath();

            ctx.rect(
                Math.max(0, rect.left),
                Math.max(0, rect.top),

                Math.max(
                    0,
                    Math.min(viewportWidth, rect.right) -
                    Math.max(0, rect.left)
                ),

                Math.max(
                    0,
                    Math.min(viewportHeight, rect.bottom) -
                    Math.max(0, rect.top)
                )
            );

            ctx.clip();

            particles.forEach(particle => {

                /* Natural upward movement */
                particle.y -= particle.speed;

                particle.x += particle.drift;

                /* Recycle particles */
                if (particle.y < 0) {
                    Object.assign(
                        particle,
                        createParticle(false)
                    );
                }

                if (particle.x < 0) {
                    particle.x = 1;
                }

                if (particle.x > 1) {
                    particle.x = 0;
                }

                /* Individual twinkling */
                particle.phase += particle.phaseSpeed;

                const twinkle =
                    (Math.sin(particle.phase) + 1) / 2;

                const opacity =
                    particle.opacity * twinkle;

                /* Individual rotation */
                particle.rotation +=
                    particle.rotationSpeed;

                const x =
                    rect.left +
                    particle.x * rect.width;

                const y =
                    rect.top +
                    particle.y * rect.height;

                /* Draw the custom sparkle texture */
                ctx.save();

                ctx.translate(x, y);

                ctx.rotate(particle.rotation);

                ctx.globalAlpha = opacity;

                ctx.shadowBlur = 12;

                ctx.shadowColor = architect.glowColor;

                if (
                    sparkleImage.complete &&
                    sparkleImage.naturalWidth > 0
                ) {
                    /*
                       Original image proportions:
                       1774 x 887 (approximately 2:1)
                    */

                    const width = particle.size * 2;

                    const height = particle.size;

                    ctx.drawImage(
                        sparkleImage,
                        -width / 2,
                        -height / 2,
                        width,
                        height
                    );
                } else {
                    /* Temporary fallback while loading */
                    ctx.beginPath();

                    ctx.arc(
                        0,
                        0,
                        1.5,
                        0,
                        Math.PI * 2
                    );

                    ctx.fillStyle = "#FFFFFF";

                    ctx.fill();
                }

                ctx.restore();
            });

            ctx.restore();

            requestAnimationFrame(animateParticles);
        }

        animateParticles();

        /* -------------------------------------------------
           7. MOUSE-RESPONSIVE TEXT
           ------------------------------------------------- */

        const textElements = [
            ...article.querySelectorAll(
                "p, h1, h2, h3, li"
            )
        ];

        textElements.forEach(element => {
            element.classList.add(
                "metaworld-responsive-text"
            );
        });

        let pointerX = -10000;
        let pointerY = -10000;

        let textFramePending = false;

        function resetText() {
            textElements.forEach(element => {
                element.style.setProperty(
                    "--mouse-x",
                    "0px"
                );

                element.style.setProperty(
                    "--mouse-y",
                    "0px"
                );

                element.style.setProperty(
                    "--mouse-rotation",
                    "0deg"
                );
            });
        }

        function updateText() {
            textFramePending = false;

            const rect = article.getBoundingClientRect();

            if (
                pointerX < rect.left ||
                pointerX > rect.right ||
                pointerY < rect.top ||
                pointerY > rect.bottom
            ) {
                resetText();
                return;
            }

            textElements.forEach(element => {
                const elementRect =
                    element.getBoundingClientRect();

                const centerX =
                    elementRect.left +
                    elementRect.width / 2;

                const centerY =
                    elementRect.top +
                    elementRect.height / 2;

                const dx = pointerX - centerX;
                const dy = pointerY - centerY;

                const distance = Math.hypot(dx, dy);

                const influence = Math.max(
                    0,
                    1 - distance / 450
                );

                const movement = influence * 2;

                const x = distance
                    ? (dx / distance) * movement
                    : 0;

                const y = distance
                    ? (dy / distance) * movement
                    : 0;

                const rotation = distance
                    ? (dx / distance) *
                      influence *
                      0.15
                    : 0;

                element.style.setProperty(
                    "--mouse-x",
                    `${x}px`
                );

                element.style.setProperty(
                    "--mouse-y",
                    `${y}px`
                );

                element.style.setProperty(
                    "--mouse-rotation",
                    `${rotation}deg`
                );
            });
        }

        document.addEventListener(
            "pointermove",
            event => {
                if (event.pointerType === "touch") {
                    return;
                }

                pointerX = event.clientX;
                pointerY = event.clientY;

                if (!textFramePending) {
                    textFramePending = true;

                    requestAnimationFrame(updateText);
                }
            }
        );

        document.addEventListener(
            "pointerout",
            event => {
                if (!event.relatedTarget) {
                    pointerX = -10000;
                    pointerY = -10000;

                    resetText();
                }
            }
        );

        /* -------------------------------------------------
           8. DIAGNOSTICS
           ------------------------------------------------- */

        console.log(
            `[MetaWorld] Particle engine running: ${particles.length} particles.`
        );

        console.log(
            `[MetaWorld] Responsive text enabled: ${textElements.length} elements.`
        );

    }

    /* -----------------------------------------------------
       9. INITIALIZE
       ----------------------------------------------------- */

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeArchitectEffects,
            { once: true }
        );
    } else {
        initializeArchitectEffects();
    }

})();