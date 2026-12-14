/* ModelSpin: turns the model in a {{ModelSpin}} box as the reader drags it.

   The template shows one cell of a sprite sheet: the model rendered from every side, frame 0
   facing the reader and each next frame turned a step further. This script moves the sheet
   behind the box to show the frame the drag reaches, turns it slowly until the reader first
   touches it, and lets the arrow keys turn it once the box has focus. Without the script the
   box keeps showing frame 0. */
(function () {
    'use strict';

    var AUTO_TURN_MS = 110;

    function readInt(box, name, fallback) {
        var value = parseInt(box.getAttribute(name), 10);
        return value > 0 ? value : fallback;
    }

    function setup(box) {
        if (box.getAttribute('data-spin-ready')) {
            return;
        }
        var image = box.getElementsByTagName('img')[0];
        if (!image) {
            return;
        }
        box.setAttribute('data-spin-ready', '1');

        var frames = readInt(box, 'data-frames', 1);
        var columns = readInt(box, 'data-columns', frames);
        var size = readInt(box, 'data-size', 256);
        // A full turn over one and a half box widths of drag.
        var pixelsPerFrame = Math.max(2, (size * 1.5) / frames);
        var frame = 0;
        var dragging = false;
        var startX = 0;
        var startFrame = 0;
        var timer = null;

        function show(index) {
            frame = ((index % frames) + frames) % frames;
            image.style.marginLeft = -(frame % columns) * size + 'px';
            image.style.marginTop = -Math.floor(frame / columns) * size + 'px';
        }

        function stopTurning() {
            if (timer !== null) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        image.setAttribute('draggable', 'false');
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'img');
        box.className += ' model-spin-ready';

        box.addEventListener('pointerdown', function (event) {
            stopTurning();
            dragging = true;
            startX = event.clientX;
            startFrame = frame;
            box.className += ' model-spin-dragging';
            if (box.setPointerCapture) {
                box.setPointerCapture(event.pointerId);
            }
            event.preventDefault();
        });
        box.addEventListener('pointermove', function (event) {
            if (dragging) {
                // Dragging right brings the model's front round to the right.
                show(startFrame - Math.round((event.clientX - startX) / pixelsPerFrame));
            }
        });
        function release() {
            dragging = false;
            box.className = box.className.replace(/ model-spin-dragging/g, '');
        }
        box.addEventListener('pointerup', release);
        box.addEventListener('pointercancel', release);
        box.addEventListener('keydown', function (event) {
            var key = event.key || event.keyCode;
            if (key === 'ArrowLeft' || key === 37) {
                stopTurning();
                show(frame + 1);
                event.preventDefault();
            } else if (key === 'ArrowRight' || key === 39) {
                stopTurning();
                show(frame - 1);
                event.preventDefault();
            }
        });

        show(0);
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (frames > 1 && !still) {
            timer = window.setInterval(function () {
                show(frame - 1);
            }, AUTO_TURN_MS);
        }
    }

    function init($content) {
        var root = ($content && $content[0]) || document;
        var boxes = root.querySelectorAll('.model-spin');
        for (var i = 0; i < boxes.length; i++) {
            setup(boxes[i]);
        }
    }

    if (window.mw && window.mw.hook) {
        window.mw.hook('wikipage.content').add(init);
    } else {
        init();
    }
})();