/*
 * TimelineCanvas
 * This convers the new .wiki-timeline HTML timelines into copyable/downloadable <canvas> elements,
 * with screen-reader fallback content and a toggle back to interactive clickable links
 * AFAIK this should be fine to have?
 */
(function (mw) {
    'use strict';

    var MAX_CANVAS_DIM = 4096;

    function isTransparent(color) {
        if (!color || color === 'transparent') {
            return true;
        }
        var match = color.match(/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([\d.]+)\s*\)$/);
        return match ? parseFloat(match[1]) === 0 : false;
    }

    function getSafeFilename() {
        var title = (mw && mw.config && mw.config.get('wgTitle')) || 'timeline';
        var slug = String(title).replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
        return (slug || 'timeline') + '.png';
    }

    function appendAccessibleFallback(canvas, root) {
        var outList = document.createElement('ul');
        var lists = root.querySelectorAll('ul');

        for (var i = 0; i < lists.length; i++) {
            var ul = lists[i];
            var prev = ul.previousElementSibling;
            var stormTitle = prev ? prev.textContent.replace(/^\s+|\s+$/g, '') : '';
            var items = ul.querySelectorAll('li');

            for (var j = 0; j < items.length; j++) {
                var itemText = items[j].textContent.replace(/^\s+|\s+$/g, '');
                if (itemText) {
                    var li = document.createElement('li');
                    li.textContent = stormTitle ? (stormTitle + ': ' + itemText) : itemText;
                    outList.appendChild(li);
                }
            }
        }

        if (outList.childNodes.length) {
            canvas.appendChild(outList);
        } else {
            canvas.textContent = 'Tropical cyclone season timeline chart';
        }
    }

    function drawTextNode(ctx, node, rootRect, range) {
        var text = node.nodeValue;
        if (!text || !text.replace(/\s+/g, '')) {
            return;
        }

        var parent = node.parentElement;
        if (!parent) {
            return;
        }

        var cs = window.getComputedStyle(parent);
        if (cs.display === 'none' || cs.visibility === 'hidden') {
            return;
        }

        var fontFamily = (cs.fontFamily || 'sans-serif').replace(/[\r\n]/g, ' ');
        ctx.fillStyle = cs.color || '#000000';
        ctx.font = (cs.fontStyle || 'normal') + ' ' +
                   (cs.fontWeight || '400') + ' ' +
                   (cs.fontSize || '11px') + ' ' +
                   fontFamily;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';

        range.selectNodeContents(node);
        var rects = range.getClientRects();

        if (rects.length === 1) {
            var r = rects[0];
            if (r.width > 0 && r.height > 0) {
                ctx.fillText(
                    text,
                    r.left - rootRect.left,
                    (r.top + r.bottom) / 2 - rootRect.top
                );
            }
        } else if (rects.length > 1) {
            var wordRegex = /\S+\s*/g;
            var match;
            while ((match = wordRegex.exec(text)) !== null) {
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                var wr = range.getBoundingClientRect();
                if (wr.width > 0 && wr.height > 0) {
                    ctx.fillText(
                        match[0].replace(/\s+$/, ''),
                        wr.left - rootRect.left,
                        (wr.top + wr.bottom) / 2 - rootRect.top
                    );
                }
            }
        }
    }

    function drawNode(ctx, el, rootRect, range) {
        if (el.nodeType === 3) {
            drawTextNode(ctx, el, rootRect, range);
            return;
        }
        if (el.nodeType !== 1) {
            return;
        }

        var cs = window.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') {
            return;
        }

        var r = el.getBoundingClientRect();
        var x = r.left - rootRect.left;
        var y = r.top - rootRect.top;
        var w = r.width;
        var h = r.height;

        if (w > 0 && h > 0 && !isTransparent(cs.backgroundColor)) {
            ctx.fillStyle = cs.backgroundColor;
            ctx.fillRect(x, y, w, h);
        }

        var bt = parseFloat(cs.borderTopWidth) || 0;
        var br = parseFloat(cs.borderRightWidth) || 0;
        var bb = parseFloat(cs.borderBottomWidth) || 0;
        var bl = parseFloat(cs.borderLeftWidth) || 0;

        if (bt > 0 && !isTransparent(cs.borderTopColor)) {
            ctx.fillStyle = cs.borderTopColor;
            ctx.fillRect(x, y, w, bt);
        }
        if (br > 0 && !isTransparent(cs.borderRightColor)) {
            ctx.fillStyle = cs.borderRightColor;
            ctx.fillRect(x + w - br, y, br, h);
        }
        if (bb > 0 && !isTransparent(cs.borderBottomColor)) {
            ctx.fillStyle = cs.borderBottomColor;
            ctx.fillRect(x, y + h - bb, w, bb);
        }
        if (bl > 0 && !isTransparent(cs.borderLeftColor)) {
            ctx.fillStyle = cs.borderLeftColor;
            ctx.fillRect(x, y, bl, h);
        }

        for (var i = 0; i < el.childNodes.length; i++) {
            drawNode(ctx, el.childNodes[i], rootRect, range);
        }
    }

    function makeControlButton(label, ariaLabel) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        btn.setAttribute('aria-label', ariaLabel);
        btn.style.fontSize = '11px';
        btn.style.lineHeight = '1.2';
        btn.style.padding = '2px 7px';
        btn.style.cursor = 'pointer';
        btn.style.border = '1px solid rgba(128, 128, 128, 0.45)';
        btn.style.borderRadius = '3px';
        btn.style.background = 'transparent';
        btn.style.color = 'inherit';
        return btn;
    }

    function copyCanvasImage(canvas, copyBtn) {
        if (!navigator.clipboard || typeof window.ClipboardItem !== 'function') {
            copyBtn.textContent = 'Right-click image to copy';
            return;
        }

        var setStatus = function (msg) {
            copyBtn.textContent = msg;
            window.setTimeout(function () {
                copyBtn.textContent = 'Copy PNG';
            }, 1800);
        };

        var blobPromise = new window.Promise(function (resolve, reject) {
            canvas.toBlob(function (blob) {
                if (blob) {
                    resolve(blob);
                } else {
                    reject(new Error('Canvas export failed'));
                }
            }, 'image/png');
        });

        try {
            navigator.clipboard.write([
                new window.ClipboardItem({ 'image/png': blobPromise })
            ]).then(
                function () { setStatus('Copied!'); },
                function () { setStatus('Right-click image to copy'); }
            );
        } catch (err) {
            canvas.toBlob(function (blob) {
                if (!blob) {
                    setStatus('Right-click image to copy');
                    return;
                }
                navigator.clipboard.write([
                    new window.ClipboardItem({ 'image/png': blob })
                ]).then(
                    function () { setStatus('Copied!'); },
                    function () { setStatus('Right-click image to copy'); }
                );
            }, 'image/png');
        }
    }

    function downloadCanvasImage(canvas) {
        if (!canvas.toBlob) {
            return;
        }
        canvas.toBlob(function (blob) {
            if (!blob) {
                return;
            }
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.download = getSafeFilename();
            link.href = url;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.setTimeout(function () {
                URL.revokeObjectURL(url);
            }, 1000);
        }, 'image/png');
    }

    function renderToCanvas(root) {
        if (root.getAttribute('data-timeline-canvas') === '1' || !root.parentNode) {
            return;
        }

        var rect = root.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }

        var rawDpr = Math.min(window.devicePixelRatio || 1, 2);
        var scaleX = Math.min(rawDpr, MAX_CANVAS_DIM / rect.width);
        var scaleY = Math.min(rawDpr, MAX_CANVAS_DIM / rect.height);
        var dpr = Math.max(Math.min(scaleX, scaleY), 0.5);

        var canvas = document.createElement('canvas');
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        canvas.style.display = 'block';
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Timeline chart');
        appendAccessibleFallback(canvas, root);

        var ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        try {
            ctx.scale(dpr, dpr);
            var range = document.createRange();
            drawNode(ctx, root, rect, range);
        } catch (err) {
            if (mw && mw.log && mw.log.warn) {
                mw.log.warn('Timeline canvas render skipped:', err);
            }
            return;
        }

        root.setAttribute('data-timeline-canvas', '1');

        var parent = root.parentNode;
        var textAlign = window.getComputedStyle(parent).textAlign;
        var isCentered = (textAlign === 'center' || textAlign === '-webkit-center' || textAlign === '-moz-center');

        var wrapper = document.createElement('div');
        wrapper.style.display = 'inline-block';
        wrapper.style.verticalAlign = 'top';
        wrapper.style.textAlign = 'left';

        var controls = document.createElement('div');
        controls.style.margin = '4px 0 8px 0';
        controls.style.display = 'flex';
        controls.style.gap = '6px';
        controls.style.flexWrap = 'wrap';
        controls.style.justifyContent = isCentered ? 'center' : 'flex-start';

        var copyBtn = makeControlButton('Copy PNG', 'Copy timeline image to clipboard');
        copyBtn.addEventListener('click', function () {
            copyCanvasImage(canvas, copyBtn);
        });

        var dlBtn = makeControlButton('Download PNG', 'Download timeline as a PNG image');
        dlBtn.addEventListener('click', function () {
            downloadCanvasImage(canvas);
        });

        var toggleBtn = makeControlButton('Show clickable links', 'Toggle between canvas image and interactive links');
        var showingCanvas = true;
        toggleBtn.addEventListener('click', function () {
            showingCanvas = !showingCanvas;
            wrapper.style.display = showingCanvas ? 'inline-block' : 'none';
            root.style.display = showingCanvas ? 'none' : 'inline-flex';
            toggleBtn.textContent = showingCanvas ? 'Show clickable links' : 'Show canvas image';
        });

        controls.appendChild(copyBtn);
        controls.appendChild(dlBtn);
        controls.appendChild(toggleBtn);

        root.style.display = 'none';
        wrapper.appendChild(canvas);
        parent.insertBefore(wrapper, root.nextSibling);
        parent.insertBefore(controls, wrapper.nextSibling);
    }

    function processTimelines(container) {
        if (!container || (mw && mw.config && mw.config.get('skin') === 'fandommobile')) {
            return;
        }
        var nodes = container.querySelectorAll('.wiki-timeline');
        if (!nodes.length) {
            return;
        }

        var run = function () {
            for (var i = 0; i < nodes.length; i++) {
                renderToCanvas(nodes[i]);
            }
        };

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(run, run);
        } else {
            run();
        }
    }

    mw.hook('wikipage.content').add(function ($content) {
        processTimelines(($content && $content[0]) || document);
    });
}(mediaWiki));