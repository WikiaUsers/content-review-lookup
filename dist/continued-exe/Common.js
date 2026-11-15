/* Any JavaScript here will be loaded for all users on every page load. */
/* Username replace feature
 * Inserts viewing user's name into <span class="insertusername"></span>
 * Put text inside the spans to be viewed by logged out users
 * Originally by [[Wikia:User:Splarka|Splarka]], then by [[User:Spang|Spang]],
 * This (jQuery) version by [[wikia:User:Joeyaa]], written to be backwards compatible
 */
 
if (wgUserName != 'null') {
	$('.insertusername').html(wgUserName);
}

// Checks if a div with the id "spoilers_image" is clicked and then adds a
// "display:none" style attribute to a div with the id "spoilers".

document.getElementById("spoilers_image").addEventListener("click", function() {
    $('#spoilers').fadeOut(400, function () {
        this.style.display = "none";
    });
});

(function() {

    if (mw.config.get('wgPageName') !== 'Yeuxsang') {
        return;
    }

    var audioUrl = 'https://static.wikia.nocookie.net/continued-exe/images/0/04/01_-_MENU1_-_SONICEXE_OST_.mp3/revision/latest?cb=20240713233538';
    var audio = new Audio(audioUrl);
    
    audio.loop = true;
    audio.volume = 1.0;

    var startAudio = function() {
        audio.play().then(function() {
            ['click', 'mousedown', 'keydown', 'touchstart'].forEach(function(eventType) {
                document.removeEventListener(eventType, startAudio, true);
            });
        }).catch(function(error) {
        });
    };

    ['click', 'mousedown', 'keydown', 'touchstart'].forEach(function(eventType) {
        document.addEventListener(eventType, startAudio, true);
    });
})();
(function() {
    'use strict';

    if (mw.config.get('wgPageName') !== 'The_horrifying_orange_gal') {
        return;
    }

    var videoUrl = "https://static.wikia.nocookie.net/fridaynightfunking/images/d/d5/DangerCutscene.mp4/revision/latest?cb=20230124051331";

    var style = document.createElement('style');
    style.innerHTML = [
        '@keyframes wtfamidoing {',
        '    0% { bottom: 120%; animation-timing-function: cubic-bezier(0.6, 0.04, 0.98, 0.335); }',
        '    25% { bottom: 0px; animation-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1); }',
        '    43% { bottom: 490px; animation-timing-function: cubic-bezier(0.6, 0.04, 0.98, 0.335); }',
        '    60% { bottom: 0px; animation-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1); }',
        '    72% { bottom: 240px; animation-timing-function: cubic-bezier(0.6, 0.04, 0.98, 0.335); }',
        '    82% { bottom: 0px; animation-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1); }',
        '    90% { bottom: 95px; animation-timing-function: cubic-bezier(0.6, 0.04, 0.98, 0.335); }',
        '    95% { bottom: 0px; animation-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1); }',
        '    98% { bottom: 35px; animation-timing-function: ease-in; }',
        '    100% { bottom: 0px; }',
        '}',
        '.fandom-infinite-bounce-video {',
        '    position: fixed !important;',
        '    z-index: 999999 !important;',
        '    width: 420px !important;',
        '    height: 236px !important;',
        '    background-color: #000000 !important;',
        '    border: none !important;',
        '    box-shadow: none !important;',
        '    overflow: hidden !important;',
        '    animation: wtfamidoing 2.5s forwards !important;',
        '    pointer-events: none !important;',
        '}'
    ].join('\n');
    document.head.appendChild(style);

    function spawnVideoInstance() {
        if (!document.body) return;

        var wrapper = document.createElement('div');
        wrapper.className = 'fandom-infinite-bounce-video';
        
        var randomLeftPosition = Math.floor(Math.random() * 76); 
        wrapper.style.left = randomLeftPosition + '%';

        wrapper.innerHTML = '<video ' +
            'src="' + videoUrl + '" ' +
            'autoplay unmuted loop playsinline ' +
            'style="width:100% !important; height:100% !important; object-fit: contain;">' +
            '</video>';

        document.body.appendChild(wrapper);

        setTimeout(function() {
            if (wrapper && wrapper.parentNode) {
                wrapper.parentNode.removeChild(wrapper);
            }
        }, 13000);

        var randomDelay = Math.floor(Math.random() * 1000) + 1000;
        setTimeout(spawnVideoInstance, randomDelay);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', spawnVideoInstance);
    } else {
        spawnVideoInstance();
    }
})();

b
(function () {
    if (mw.config.get("wgPageName") !== "Sega-task") return;

    const style = document.createElement("style");

    style.textContent = `
        .fandom-community-header__community-name {
            font-size: 0 !important;
        }

        .fandom-community-header__community-name::after {
            content: "The Sega-task Wiki";
            font-size: 36px !important;
        }

        .fandom-community-header__image {
            background-image: url("/wiki/Special:FilePath/Sega-Task%20wiki.png");
            background-size: contain;
            background-position: center;
            background-repeat: no-repeat;
        }

        .fandom-community-header__image img {
            opacity: 0;
        }

        div[style*="linear-gradient(90deg"] {
            background-image: linear-gradient(
                90deg,
                #003399 0%,
                #0755b5 20%,
                #1685e9 40%,
                #65baff 50%,
                #1685e9 60%,
                #0755b5 80%,
                #003399 100%
            ) !important;
            background-size: 250% 100% !important;
            animation: segaBlueGradient 5s linear infinite;
        }

        @keyframes segaBlueGradient {
            0% { background-position: 100% 50%; }
            100% { background-position: -150% 50%; }
        }

        #firstHeading {
            transform-origin: center;
            animation:
                segaGlitch 2s infinite,
                segaTitleWave 2.4s ease-in-out infinite;
        }

        @keyframes segaGlitch {
            0%, 90%, 100% {
                text-shadow: 2px 0 red, -2px 0 cyan;
                opacity: 1;
            }
            92% {
                text-shadow: -3px 0 red, 3px 0 cyan;
                opacity: 0.7;
            }
            94% {
                text-shadow: 3px 0 red, -3px 0 cyan;
                opacity: 1;
            }
            96% { opacity: 0.5; }
        }

        @keyframes segaTitleWave {
            0%, 100% {
                transform: translateY(0) rotate(0deg) skewX(0deg);
            }
            20% {
                transform: translateY(-4px) rotate(-1deg) skewX(-1deg);
            }
            40% {
                transform: translateY(2px) rotate(1deg) skewX(1deg);
            }
            60% {
                transform: translateY(-3px) rotate(-0.7deg) skewX(-0.5deg);
            }
            80% {
                transform: translateY(3px) rotate(0.7deg) skewX(0.5deg);
            }
        }

        body::before {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 999990;
            background: repeating-linear-gradient(
                to bottom,
                transparent 0px,
                rgba(0,0,0,0.12) 1px,
                transparent 3px
            );
            animation: segaScanlines 0.15s infinite;
        }

        body::after {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 999989;
            background: rgba(255,255,255,0.025);
            animation: segaBrightness 0.2s infinite;
        }

        @keyframes segaScanlines {
            0% { transform: translateY(0); }
            100% { transform: translateY(3px); }
        }

        @keyframes segaBrightness {
            0%, 100% { opacity: 0.2; }
            50% { opacity: 0.5; }
        }

        body {
            animation: segaPageFade 1.2s ease-out;
        }

        @keyframes segaPageFade {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        .tabber__panel,
        .tabber__content {
            animation: segaTabSlide 0.35s ease-out;
        }

        @keyframes segaTabSlide {
            from {
                opacity: 0;
                transform: translateX(18px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        #sega-sky-checker {
            position: fixed;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            opacity: 0.16;
            background-image: conic-gradient(
                rgba(255,255,255,0.8) 25%,
                transparent 0% 50%,
                rgba(255,255,255,0.8) 0% 75%,
                transparent 0%
            );
            background-size: 40px 40px;
            background-repeat: repeat;
            animation: segaSkyCheckerMove 3s linear infinite;
        }

        @keyframes segaSkyCheckerMove {
            from { background-position: 0 0; }
            to { background-position: 40px 40px; }
        }

        #sega-start-flash {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            background: #fff;
            opacity: 0;
            pointer-events: none;
            transition: none;
        }
    `;

    document.head.appendChild(style);

    function setupSkyChecker() {
        if (document.getElementById("sega-sky-checker")) return;

        const checker = document.createElement("div");
        checker.id = "sega-sky-checker";
        document.body.insertBefore(checker, document.body.firstChild);
    }

    function setupStartFlash() {
        const startButton = document.querySelector(
            ".mw-customtoggle-segawelcome"
        );

        if (!startButton || document.getElementById("sega-start-flash")) {
            return;
        }

        const flash = document.createElement("div");
        flash.id = "sega-start-flash";
        document.body.appendChild(flash);

        startButton.addEventListener("click", function () {
            flash.style.transition = "none";
            flash.style.opacity = "1";

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    flash.style.transition =
                        "opacity 10s cubic-bezier(0.16, 1, 0.3, 1)";
                    flash.style.opacity = "0";
                });
            });
        });
    }

    function initialize() {
        setupSkyChecker();
        setupStartFlash();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }
})();