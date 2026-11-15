
console.log('COMMON.JS ЗАГРУЗИЛСЯ!!!');

// ===== ЧАСТИЦЫ ПЫЛИ =====
$(document).ready(function() {
    var dustContainer = $('<div id="dust-particles" style="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:hidden;"></div>');
    $('body').append(dustContainer);

    function randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    function animateParticle(particle) {
        var targetX = randomRange(0, window.innerWidth);
        var targetY = randomRange(0, window.innerHeight);
        var duration = randomRange(15000, 35000);
        var opacity = randomRange(0.1, 0.4);

        particle.animate({
            left: targetX + 'px',
            top: targetY + 'px'
        }, {
            duration: duration,
            easing: 'linear',
            complete: function() {
                animateParticle(particle);
            }
        });

        setTimeout(function() {
            particle.animate({ opacity: 0 }, 3000);
            setTimeout(function() {
                particle.animate({ opacity: opacity }, 3000);
            }, 3000);
        }, duration - 6000);
    }

    function createDust() {
        var size = randomRange(1, 4);
        var particle = $('<div></div>').css({
            position: 'absolute',
            width: size + 'px',
            height: size + 'px',
            background: 'rgba(200, 80, 80, 1)',
            borderRadius: '50%',
            left: randomRange(0, window.innerWidth) + 'px',
            top: randomRange(0, window.innerHeight) + 'px',
            boxShadow: '0 0 ' + (size * 2) + 'px rgba(200, 80, 80, 0.5)',
            opacity: randomRange(0.1, 0.4)
        });

        dustContainer.append(particle);
        animateParticle(particle);
    }

    for (var i = 0; i < 35; i++) {
        createDust();
    }
});

// ===== ИСКРЫ ПО УГЛАМ ИНФОБОКСА =====
$(document).ready(function() {
    $('.ib').each(function() {
        var ib = $(this);
        var corners = [
            { top: '2px', left: '2px' },
            { top: '2px', right: '2px' },
            { bottom: '2px', left: '2px' },
            { bottom: '2px', right: '2px' }
        ];

        corners.forEach(function(pos) {
            var spark = $('<div></div>').css($.extend({
                position: 'absolute',
                width: '4px',
                height: '4px',
                background: '#ff6060',
                borderRadius: '50%',
                boxShadow: '0 0 6px 2px rgba(255, 96, 96, 0.8)',
                opacity: 0,
                zIndex: 10
            }, pos));

            ib.css('position', 'relative');
            ib.append(spark);

            function flicker() {
                setTimeout(function() {
                    spark.css('opacity', 1);
                    setTimeout(function() {
                        spark.css('opacity', 0);
                        flicker();
                    }, Math.random() * 200 + 80);
                }, Math.random() * 4000 + 1000);
            }

            flicker();
        });
    });
});

// ===== ГЛИТЧ-ТЕКСТ =====
$(document).ready(function() {
    var glitchChars = '!<>-_\\/[]{}—=+*^?#________ЖЩЭЪФЫВАПРОЛДЖЭ01';

    function randomChar() {
        return glitchChars[Math.floor(Math.random() * glitchChars.length)];
    }

    $('.glitch-text').each(function() {
        var el = $(this);
        var chars = el.text().split('');

        function glitchCycle() {
            var glitchedText = chars.map(function(char) {
                if (char === ' ') return ' ';
                return Math.random() < 0.25 ? randomChar() : char;
            }).join('');

            el.text(glitchedText);
            setTimeout(glitchCycle, 60);
        }

        glitchCycle();
    });
});

// ===== ПЛАНШЕТ ГОЛДЕН ФРЕДДИ =====
$(document).ready(function() {
    $('.gf-tablet').each(function() {
        var tablet = $(this);
        var screens = tablet.find('.gf-screen');
        var current = 0;

        function showScreen(index) {
            screens.removeClass('gf-active');
            screens.eq(index).addClass('gf-active');
        }

        tablet.find('.gf-next').on('click', function() {
            current = (current + 1) % screens.length;
            showScreen(current);
        });

        tablet.find('.gf-prev').on('click', function() {
            current = (current - 1 + screens.length) % screens.length;
            showScreen(current);
        });
    });
});

// ===== ЧАСЫ =====
$(document).ready(function() {
    function updateClocks() {
        var now = new Date();
        var h = String(now.getHours()).padStart(2, '0');
        var m = String(now.getMinutes()).padStart(2, '0');
        $('.gf-clock').text(h + ':' + m);
    }

    updateClocks();
    setInterval(updateClocks, 1000 * 10);
});

// ===== ВИЗУАЛЬНЫЙ ГЛЮК КАРТОЧЕК =====
$(document).ready(function() {
    $('.visual-glitch').each(function() {
        var el = $(this);
        el.css('position', 'relative');

        function glitchBurst() {
            var burstCount = Math.floor(Math.random() * 3) + 2;
            var i = 0;

            function doFrame() {
                if (i >= burstCount) {
                    el.css({ transform: 'none', filter: 'none' });
                    el.removeClass('vg-active');
                    scheduleNext();
                    return;
                }

                var offsetX = (Math.random() - 0.5) * 8;
                var skew = (Math.random() - 0.5) * 2;
                var hueRotate = Math.floor(Math.random() * 60) - 30;

                el.addClass('vg-active');
                el.css({
                    transform: 'translateX(' + offsetX + 'px) skewX(' + skew + 'deg)',
                    filter: 'hue-rotate(' + hueRotate + 'deg) contrast(1.1)'
                });

                i++;
                setTimeout(doFrame, 60 + Math.random() * 40);
            }

            doFrame();
        }

        function scheduleNext() {
            setTimeout(glitchBurst, Math.random() * 6000 + 3000);
        }

        scheduleNext();
    });
});

// ===== ДИСКО-ШАР =====
$(document).ready(function() {
    var discoColors = ['#ff4060', '#40c0ff', '#ffe040', '#a040ff', '#40ff90', '#ff9040'];
    var discoInterval = null;
    var discoLightsContainer = $('<div id="disco-lights" style="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998;overflow:hidden;"></div>');

    $('body').append(discoLightsContainer);

    function spawnLightFlash() {
        var size = Math.random() * 40 + 15;
        var x = Math.random() * window.innerWidth;
        var y = Math.random() * window.innerHeight;
        var color = discoColors[Math.floor(Math.random() * discoColors.length)];
        var duration = Math.random() * 600 + 400;

        var flash = $('<div></div>').css({
            position: 'absolute',
            left: x + 'px',
            top: y + 'px',
            width: size + 'px',
            height: size + 'px',
            background: color,
            borderRadius: '2px',
            opacity: 0,
            filter: 'blur(2px)',
            boxShadow: '0 0 ' + (size * 0.8) + 'px ' + color,
            transform: 'rotate(' + (Math.random() * 360) + 'deg)'
        });

        discoLightsContainer.append(flash);

        flash.animate({ opacity: 0.55 }, duration * 0.3, function() {
            flash.animate({ opacity: 0 }, duration * 0.7, function() {
                flash.remove();
            });
        });
    }

    $('#clown-disco-btn').on('click', function() {
        var container = $('#disco-ball-container');
        container.css('top', '20px');

        if (discoInterval) clearInterval(discoInterval);

        discoInterval = setInterval(function() {
            var burst = Math.floor(Math.random() * 3) + 2;
            for (var i = 0; i < burst; i++) {
                spawnLightFlash();
            }
        }, 150);

        setTimeout(function() {
            clearInterval(discoInterval);
            discoInterval = null;
            container.css('top', '-220px');
        }, 8000);
    });
});

// ===== МЯГКАЯ ЗВУКОВАЯ СИСТЕМА =====
$(document).ready(function() {
    var audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        return audioCtx;
    }

    // Универсальный мягкий звук
    function playSoftTone(freqStart, freqEnd, duration, type, volume) {
        var ctx = getAudioContext();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        var now = ctx.currentTime;

        osc.type = type || 'sine';

        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(
            Math.max(1, freqEnd),
            now + duration
        );

        // Очень плавное нарастание и затухание
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(
            volume || 0.012,
            now + duration * 0.2
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + duration
        );

        // Мягкое ограничение резких пиков
        var filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.Q.value = 0.5;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);

        osc.onended = function() {
            osc.disconnect();
            filter.disconnect();
            gain.disconnect();
        };
    }

    // 1. Вкладки — тихий электронный блип
    $(document).on('mouseenter', '.wds-tabs__tab-label', function() {
        playSoftTone(220, 150, 0.09, 'sine', 0.012);
    });

    // 2. Карточки аниматроников — приглушённый низкий звук
    $(document).on('mouseenter', '.animatronic-card', function() {
        playSoftTone(110, 75, 0.16, 'triangle', 0.018);
    });

    // 3. Стрелки планшета и слайдера — мягкий механический щелчок
    $(document).on('click', '.gf-nav-arrow', function() {
        playSoftTone(420, 260, 0.055, 'sine', 0.014);
    });

    // 4. Бумажки — тихий деревянный звук
    $(document).on('mouseenter', '.note-bumajka', function() {
        playSoftTone(260, 180, 0.07, 'triangle', 0.012);
    });
});

// ===== ФОНАРИК НА ДОСКЕ .PROBKA =====
$(document).ready(function() {
    var board = $('.probka');
    if (board.length === 0) return;

    board.css('position', 'relative');

    var flashlight = $('<div class="board-flashlight"></div>');
    board.append(flashlight);

    board.on('mousemove', function(e) {
        var rect = this.getBoundingClientRect();

        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;

        flashlight.css({
            background: 'radial-gradient(circle 180px at ' + x + 'px ' + y + 'px, transparent 0%, rgba(0,0,0,0.75) 100%)',
            opacity: 1
        });
    });

    board.on('mouseleave', function() {
        flashlight.css('opacity', 0);
    });

    // 3D-НАКЛОН БУМАЖЕК
    $('.note-bumajka').each(function() {
        var note = $(this);

        note.on('mousemove', function(e) {
            var rect = this.getBoundingClientRect();

            var x = e.clientX - rect.left;
            var y = e.clientY - rect.top;

            var centerX = rect.width / 2;
            var centerY = rect.height / 2;

            var rotateY = ((x - centerX) / centerX) * 8;
            var rotateX = ((centerY - y) / centerY) * 8;

            note.css(
                'transform',
                'rotate(0deg) scale(1.06) perspective(400px) rotateX(' +
                rotateX + 'deg) rotateY(' + rotateY + 'deg)'
            );
        });

        note.on('mouseleave', function() {
            note.css('transform', '');
        });
    });
});

// ===== ФОНАРИК НА ДОСКЕ .STENA =====
$(document).ready(function() {
    var board = $('.stena');
    if (board.length === 0) return;

    board.css('position', 'relative');

    var flashlight = $('<div class="board-flashlight"></div>');
    board.append(flashlight);

    board.on('mousemove', function(e) {
        var rect = this.getBoundingClientRect();

        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;

        flashlight.css({
            background: 'radial-gradient(circle 220px at ' + x + 'px ' + y + 'px, transparent 0%, rgba(0,0,0,0.75) 100%)',
            opacity: 1
        });
    });

    board.on('mouseleave', function() {
        flashlight.css('opacity', 0);
    });

    // 3D-НАКЛОН БУМАЖЕК
    $('.note-bumajka').each(function() {
        var note = $(this);

        note.on('mousemove', function(e) {
            var rect = this.getBoundingClientRect();

            var x = e.clientX - rect.left;
            var y = e.clientY - rect.top;

            var centerX = rect.width / 2;
            var centerY = rect.height / 2;

            var rotateY = ((x - centerX) / centerX) * 8;
            var rotateX = ((centerY - y) / centerY) * 8;

            note.css(
                'transform',
                'rotate(0deg) scale(1.06) perspective(400px) rotateX(' +
                rotateX + 'deg) rotateY(' + rotateY + 'deg)'
            );
        });

        note.on('mouseleave', function() {
            note.css('transform', '');
        });
    });
});

// ===== ИНТЕРАКТИВНЫЕ СЛОТЫ =====
mw.hook('wikipage.content').add(function($content) {
    var groups = [];
    var cur = null;

    $content.find('.it-slot').each(function() {
        if ($(this).closest('.it').length) return;

        if (cur && cur[cur.length - 1].nextElementSibling === this) {
            cur.push(this);
        } else {
            cur = [this];
            groups.push(cur);
        }
    });

    groups.forEach(function(slots) {
        var root = document.createElement('div');
        root.className = 'it';

        root.innerHTML =
            '<div class="it-bar">' +
                '<div class="it-arrow" data-dir="-1">◀</div>' +
                '<div class="it-strip"></div>' +
                '<div class="it-arrow" data-dir="1">▶</div>' +
            '</div>' +
            '<div class="it-card it-pic"></div>';

        slots[0].parentNode.insertBefore(root, slots[0]);

        var strip = root.querySelector('.it-strip');

        slots.forEach(function(s) {
            strip.appendChild(s);
        });

        var pic = root.querySelector('.it-pic');

        function show(el) {
            slots.forEach(function(s) {
                s.classList.toggle('on', s === el);
            });

            pic.innerHTML = el.querySelector('.it-big').innerHTML;

            [].forEach.call(pic.querySelectorAll('img'), function(img) {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
            });
        }

        slots.forEach(function(s) {
            s.tabIndex = 0;
            s.title = s.querySelector('.it-n').textContent;

            ['mouseenter', 'focus', 'click'].forEach(function(ev) {
                s.addEventListener(ev, function() {
                    show(s);
                });
            });
        });

        [].forEach.call(root.querySelectorAll('.it-arrow'), function(b) {
            b.addEventListener('click', function() {
                strip.scrollBy({
                    left: b.dataset.dir * 320,
                    behavior: 'smooth'
                });
            });
        });

        show(slots[0]);
    });
});

/* =========================================================
   МОНИТОР (Windows 95 на старом ЭЛТ)
   Добавьте в конец MediaWiki:Common.js.
   Шаблон: {{Монитор}}. Стили: Common.css, раздел 31.
   ========================================================= */
mw.hook('wikipage.content').add(function ($content) {
    var ctx = ($content && $content[0]) || document;

    function pad(n) { return ('0' + n).slice(-2); }

    function init(root) {
        if (root.getAttribute('data-w95')) return;
        root.setAttribute('data-w95', '1');
        root.classList.add('w95-on');

        var screen = root.querySelector('.w95-screen');
        var desk = root.querySelector('.w95-desk');
        var wins = [].slice.call(root.querySelectorAll('.w95-win'));
        var icons = [].slice.call(root.querySelectorAll('.w95-ico'));
        var tasks = root.querySelector('.w95-tasks');
        var menu = root.querySelector('.w95-menu');
        var start = root.querySelector('.w95-start');
        var clock = root.querySelector('.w95-clock');
        var power = root.querySelector('.w95-power');
        var taskbar = root.querySelector('.w95-taskbar');
        var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        function fit() {
            var w = root.clientWidth;
            if (!w) return;
            root.style.setProperty('--u', (w / 100) + 'px');
            root.classList.toggle('w95-narrow', w <= 480);
        }
        fit();
        if (window.ResizeObserver) { new ResizeObserver(fit).observe(root); }
        else { window.addEventListener('resize', fit); }
        var z = 10;
        var openCount = 0;

        function winById(id) {
            for (var i = 0; i < wins.length; i++) {
                if (wins[i].getAttribute('data-win') === id) return wins[i];
            }
            return null;
        }

        function select(icon) {
            icons.forEach(function (i) { i.classList.toggle('is-sel', i === icon); });
        }

        function focusWin(win) {
            wins.forEach(function (w) {
                var on = (w === win);
                w.classList.toggle('is-active', on);
                if (w._task) w._task.classList.toggle('is-on', on);
            });
            if (win) win.style.zIndex = ++z;
        }

        function addTask(win) {
            if (win._task) return;
            var t = document.createElement('div');
            t.className = 'w95-task';
            t.textContent = win.querySelector('.w95-t-txt').textContent;
            t.addEventListener('click', function () {
                if (win.classList.contains('is-min')) {
                    win.classList.remove('is-min');
                    focusWin(win);
                } else if (win.classList.contains('is-active')) {
                    minWin(win);
                } else {
                    focusWin(win);
                }
            });
            win._task = t;
            tasks.appendChild(t);
        }

        function place(win) {
            var sw = screen.clientWidth, sh = screen.clientHeight - taskbar.offsetHeight;
            var shift = openCount * 18;
            win.style.left = Math.max(0, (sw - win.offsetWidth) / 2 + shift - 9) + 'px';
            win.style.top = Math.max(0, (sh - win.offsetHeight) / 2 + shift - 9) + 'px';
            openCount = (openCount + 1) % 4;
        }

        function openWin(id) {
            var win = winById(id);
            if (!win) return;
            win.classList.add('is-open');
            win.classList.remove('is-min');
            if (!win._placed) { place(win); win._placed = true; }
            addTask(win);
            focusWin(win);
            closeMenu();
        }

        function closeWin(win) {
            win.classList.remove('is-open', 'is-min', 'is-max');
            if (win._task) { win._task.parentNode.removeChild(win._task); win._task = null; }
            win._placed = false;
            var next = null;
            wins.forEach(function (w) {
                if (w.classList.contains('is-open') && !w.classList.contains('is-min')) next = w;
            });
            focusWin(next);
        }

        function minWin(win) {
            win.classList.add('is-min');
            win.classList.remove('is-active');
            if (win._task) win._task.classList.remove('is-on');
        }

        function toggleMax(win) { win.classList.toggle('is-max'); }

        function closeMenu() { menu.classList.remove('is-open'); start.classList.remove('is-down'); }

        function setPower(on) {
            closeMenu();
            if (on) {
                root.classList.remove('w95-off');
                root.classList.add('w95-boot');
                setTimeout(function () { root.classList.remove('w95-boot'); }, 600);
            } else {
                root.classList.add('w95-off');
            }
        }

        /* ярлыки на рабочем столе */
        icons.forEach(function (icon) {
            var id = icon.getAttribute('data-win');
            icon.addEventListener('click', function (e) {
                e.stopPropagation();
                select(icon);
                if (coarse) openWin(id);
            });
            icon.addEventListener('dblclick', function () { openWin(id); });
            icon.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWin(id); }
            });
        });

        desk.addEventListener('pointerdown', function (e) {
            if (!e.target.closest('.w95-ico')) select(null);
            if (!e.target.closest('.w95-menu') && !e.target.closest('.w95-start')) closeMenu();
        });

        /* окна */
        wins.forEach(function (win) {
            var title = win.querySelector('.w95-title');

            win.addEventListener('pointerdown', function () { focusWin(win); });

            win.addEventListener('click', function (e) {
                var b = e.target.closest('.w95-btn');
                if (!b) return;
                var act = b.getAttribute('data-act');
                if (act === 'close') closeWin(win);
                else if (act === 'min') minWin(win);
                else if (act === 'max') toggleMax(win);
            });

            title.addEventListener('dblclick', function (e) {
                if (!e.target.closest('.w95-btn')) toggleMax(win);
            });

            title.addEventListener('pointerdown', function (e) {
                if (e.target.closest('.w95-btn') || win.classList.contains('is-max')) return;
                var sr = screen.getBoundingClientRect();
                var wr = win.getBoundingClientRect();
                var dx = e.clientX - wr.left, dy = e.clientY - wr.top;
                try { title.setPointerCapture(e.pointerId); } catch (err) {}
                function move(ev) {
                    var x = ev.clientX - sr.left - dx;
                    var y = ev.clientY - sr.top - dy;
                    x = Math.max(80 - wr.width, Math.min(sr.width - 80, x));
                    y = Math.max(0, Math.min(sr.height - taskbar.offsetHeight - 24, y));
                    win.style.left = x + 'px';
                    win.style.top = y + 'px';
                }
                function up() {
                    title.removeEventListener('pointermove', move);
                    title.removeEventListener('pointerup', up);
                    title.removeEventListener('pointercancel', up);
                }
                title.addEventListener('pointermove', move);
                title.addEventListener('pointerup', up);
                title.addEventListener('pointercancel', up);
            });
        });

        /* меню «Пуск» */
        start.addEventListener('click', function (e) {
            e.stopPropagation();
            var open = !menu.classList.contains('is-open');
            menu.classList.toggle('is-open', open);
            start.classList.toggle('is-down', open);
        });
        menu.addEventListener('click', function (e) {
            var mi = e.target.closest('.w95-mi');
            if (!mi) return;
            if (mi.getAttribute('data-act') === 'off') setPower(false);
            else openWin(mi.getAttribute('data-win'));
        });

        /* кнопка питания на корпусе */
        function togglePower() { setPower(root.classList.contains('w95-off')); }
        power.addEventListener('click', togglePower);
        power.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePower(); }
        });

        /* подсказки по одной (Назад / Далее) */
        [].forEach.call(root.querySelectorAll('.w95-pager'), function (pager) {
            var hints = [].slice.call(pager.querySelectorAll('.w95-hint'));
            var bar = pager.querySelector('.w95-pbar');
            var count = pager.querySelector('.w95-pcount');
            var i = 0;
            if (hints.length < 2) { bar.style.display = 'none'; }
            function show(n) {
                i = (n + hints.length) % hints.length;
                hints.forEach(function (h, k) { h.classList.toggle('is-cur', k === i); });
                count.textContent = (i + 1) + ' из ' + hints.length;
            }
            [].forEach.call(pager.querySelectorAll('.w95-pbtn'), function (b) {
                b.addEventListener('click', function () { show(i + parseInt(b.getAttribute('data-p'), 10)); });
            });
            show(0);
        });

        /* часы */
        function tick() {
            if (!root.isConnected) { clearInterval(timer); return; }
            var d = new Date();
            clock.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
        }
        var timer = setInterval(tick, 15000);
        tick();
    }

    [].forEach.call(ctx.querySelectorAll('.w95'), init);
});