/* Размещённый здесь код JavaScript будет загружаться пользователям при обращении к каждой странице */
// настройки для BackToTopButton
window.BackToTopModern = true;

/* Прогресс-бар */
window.AddRailModule = [
    { page: 'Template:RailModule1', maxAge: 60 },
    { page: 'Template:RailModule2', maxAge: 60 },
];

/* Настройка тултипов */
var tooltips_config = {
    waitForImages: true,
    noCSS: true,
}

/* Озвучка: кнопка в {{Цитата}} и плеер в {{Аудио}} */
mw.hook('wikipage.content').add(function ($content) {
    var root = $content[0];
    var VOL_KEY = 'de-audio-volume';

    function getSavedVolume() {
        try {
            var v = parseFloat(localStorage.getItem(VOL_KEY));
            return (v >= 0 && v <= 1) ? v : 1;
        } catch (e) { return 1; }
    }
    function saveVolume(v) {
        try { localStorage.setItem(VOL_KEY, String(v)); } catch (e) {}
    }

    function pauseOthers(current) {
        Array.prototype.forEach.call(document.querySelectorAll('audio'), function (a) {
            if (a !== current) a.pause();
        });
    }

    function fmt(s) {
        if (!isFinite(s)) return '0:00';
        s = Math.floor(s);
        return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    }

    function makeButton(audio, box) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'de-quote-play';
        btn.setAttribute('aria-label', 'Воспроизвести');

        btn.addEventListener('click', function () {
            if (audio.paused) {
                pauseOthers(audio);
                var p = audio.play();
                if (p && p.catch) {
                    p.catch(function (err) {
                        box.classList.remove('is-playing');
                        console.warn('Аудио: не удалось воспроизвести', audio.currentSrc, err);
                    });
                }
            } else {
                audio.pause();
            }
        });
        audio.addEventListener('playing', function () {
            box.classList.add('is-playing');
            btn.setAttribute('aria-label', 'Пауза');
        });
        audio.addEventListener('pause', function () {
            box.classList.remove('is-playing');
            btn.setAttribute('aria-label', 'Воспроизвести');
        });
        audio.addEventListener('ended', function () {
            box.classList.remove('is-playing');
            audio.currentTime = 0;
        });
        audio.addEventListener('error', function () {
            box.classList.remove('is-playing');
            console.warn('Аудио: ошибка загрузки', audio.currentSrc, audio.error);
        }, true);
        return btn;
    }

    function makeRange(cls, label, max) {
        var r = document.createElement('input');
        r.type = 'range';
        r.className = 'de-player-range ' + cls;
        r.min = 0;
        r.max = max;
        r.step = 1;
        r.value = 0;
        r.setAttribute('aria-label', label);
        return r;
    }

    /* Кнопка в {{Цитата}} */
    Array.prototype.forEach.call(root.querySelectorAll('.de-quote-audio'), function (wrap) {
        var audio = wrap.querySelector('audio');
        if (!audio || wrap.classList.contains('is-ready')) return;
        audio.volume = getSavedVolume();
        wrap.appendChild(makeButton(audio, wrap));
        wrap.classList.add('is-ready');
    });

    /* Плеер в {{Аудио}} */
    Array.prototype.forEach.call(root.querySelectorAll('.de-audio-card audio'), function (audio) {
        if (audio.parentNode.classList.contains('de-player')) return;

        var player = document.createElement('div');
        player.className = 'de-player';
        audio.parentNode.insertBefore(player, audio);

        var time = document.createElement('span');
        time.className = 'de-player-time';
        time.textContent = '0:00/0:00';

        var seek = makeRange('de-player-seek', 'Перемотка', 1000);

        var mute = document.createElement('button');
        mute.type = 'button';
        mute.className = 'de-player-mute';
        mute.setAttribute('aria-label', 'Выключить звук');
        mute.innerHTML =
            '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">' +
            '<path d="M1 5h3l4-3v10L4 9H1z" fill="currentColor"/>' +
            '<path class="de-wave" d="M10 4.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
            '<path class="de-cross" d="M9.5 4.5l4 5M13.5 4.5l-4 5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
            '</svg>';

        var vol = makeRange('de-player-volume', 'Громкость', 100);

        player.appendChild(makeButton(audio, player));
        player.appendChild(time);
        player.appendChild(seek);
        var volBox = document.createElement('span');
        volBox.className = 'de-player-vol';
        volBox.appendChild(mute);
        volBox.appendChild(vol);
        player.appendChild(volBox);
        player.appendChild(audio);

        function paint(r, pct) {
            r.style.setProperty('--p', pct + '%');
        }

        function updateTime() {
            var d = audio.duration, c = audio.currentTime;
            var pct = (d && isFinite(d)) ? c / d * 100 : 0;
            time.textContent = fmt(c) + ' / ' + fmt(d);
            seek.value = Math.round(pct * 10);
            paint(seek, pct);
        }

        function updateVolume() {
            var v = audio.muted ? 0 : audio.volume;
            vol.value = Math.round(v * 100);
            paint(vol, v * 100);
            player.classList.toggle('is-muted', v === 0);
            mute.setAttribute('aria-label', v === 0 ? 'Включить звук' : 'Выключить звук');
        }

        audio.volume = getSavedVolume();
        updateVolume();

        audio.addEventListener('loadedmetadata', updateTime);
        audio.addEventListener('durationchange', updateTime);
        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('ended', updateTime);
        audio.addEventListener('volumechange', updateVolume);

        seek.addEventListener('input', function () {
            var d = audio.duration;
            if (d && isFinite(d)) audio.currentTime = seek.value / 1000 * d;
            paint(seek, seek.value / 10);
        });

        vol.addEventListener('input', function () {
            var v = vol.value / 100;
            audio.volume = v;
            audio.muted = (v === 0);
            saveVolume(v);
        });

        mute.addEventListener('click', function () {
            if (audio.muted || audio.volume === 0) {
                audio.muted = false;
                if (audio.volume === 0) audio.volume = 0.5;
            } else {
                audio.muted = true;
            }
        });
    });
});