(function () {
    'use strict';

    mw.util.addCSS(`
        .btn-audio-player {
            background: none;
            border: none;
            cursor: pointer;
            display: inline-flex;
            flex-direction: column;
            align-items: center;
            padding: 0;
            gap: 3px;
            color: inherit;
        }
        .btn-audio-player .audio-circle-icon {
            width: 34px;
            height: 34px;
            border-radius: 50%;
            background: rgba(20, 20, 20, 0.85);
            border: 1px solid var(--theme-link-color, rgba(255, 255, 255, 0.25));
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            color: var(--theme-link-color, #fff);
            transition: all 0.2s ease-in-out;
        }
        .btn-audio-player .audio-label {
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.6px;
            color: var(--theme-link-color, rgba(255, 255, 255, 0.8));
            text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
        }
        .btn-audio-player:hover .audio-circle-icon {
            transform: scale(1.1);
            border-color: var(--theme-link-color, #e50914);
            box-shadow: 0 0 10px var(--theme-link-color, rgba(229, 9, 20, 0.5));
        }
        .btn-audio-player.is-playing .audio-circle-icon {
            background: var(--theme-link-color, #e50914);
            border-color: var(--theme-link-color, #e50914);
            color: #fff;
            box-shadow: 0 0 12px var(--theme-link-color, rgba(229, 9, 20, 0.7));
        }
        .btn-audio-player.is-playing .audio-label {
            color: var(--theme-link-color, #fff);
        }
        .page-header__indicators--audio {
            position: absolute;
            right: 0;
            top: 100%;
            margin-top: 5px;
            display: flex;
            justify-content: flex-end;
            z-index: 10;
        }
    `);

    let currentAudio = null;

    function adicionarBotaoAudio($content) {
        const $audioData = $content.find('#pagina-audio-data').first();
        if (!$audioData.length || $('#btn-audio-player').length) return;

        const fileName = $audioData.attr('data-audio-filename');
        let audioSrc = $audioData.attr('data-audio-src');

        if (fileName) {
            const cleanFileName = decodeURIComponent(fileName).trim().replaceAll(' ', '_');
            audioSrc = mw.util.getUrl('Special:Redirect/file/' + cleanFileName);
        }

        if (!audioSrc) return;

        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }

        const audio = new Audio(audioSrc);
        audio.loop = true;
        currentAudio = audio;

        const $button = $('<button>', {
            id: 'btn-audio-player',
            class: 'btn-audio-player',
            html: `
                <div class="audio-circle-icon">▶</div>
                <span class="audio-label">TOCAR MÚSICA</span>
            `
        });

        $button.on('click', function () {
            const $icon = $button.find('.audio-circle-icon');
            const $label = $button.find('.audio-label');

            if (audio.paused) {
                audio.play().then(() => {
                    $button.addClass('is-playing');
                    $icon.html('❚❚');
                    $label.text('PARAR MÚSICA');
                }).catch((error) => {
                    console.error('[AudioPlayer] Erro ao reproduzir o áudio:', error);
                    alert('Não foi possível tocar o áudio. Verifique o arquivo.');
                });
            } else {
                audio.pause();
                $button.removeClass('is-playing');
                $icon.html('▶');
                $label.text('TOCAR MÚSICA');
            }
        });

        let $indicators = $('.page-header__indicators');
        const $header = $('.page-header').first();

        if (!$indicators.length && $header.length) {
            $indicators = $('<div>', { class: 'page-header__indicators' }).appendTo($header);
        }

        if ($indicators.length) {
            $header.css('position', 'relative');
            $indicators.addClass('page-header__indicators--audio').append($button);
        }
    }

    mw.hook('wikipage.content').add(adicionarBotaoAudio);
})();