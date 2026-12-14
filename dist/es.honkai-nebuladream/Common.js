/* Cualquier código JavaScript escrito aquí se cargará para todos los usuarios en cada carga de página */
/* =========================================================
   DOCK VERTICAL IZQUIERDO CONECTADO A DEV:SOUNDCLOUDPLAYER
   ========================================================= */
$(function() {
    if (!$('body').hasClass('mainpage')) return;

    var $config = $('#nebula-dock-config');
    if (!$config.length) return;

    var logoUrl = $config.attr('data-logo') || '';

    // 1. Inyectar el Dock visual izquierdo
    var dockHTML = `
        <div id="nebula-left-dock">
            <a href="/es/wiki/Wiki_Honkai:_Nebula_Dream" class="nebula-game-orb" title="Inicio">
                <img src="${logoUrl}" alt="Nebula Dream">
            </a>
            <div class="nebula-strip-line"></div>
            <div class="nebula-strip-tag">BGM // SYS</div>
            <button id="nebula-bgm-toggle" class="is-muted" title="Activar / Pausar Música">
                <span class="bar b1"></span>
                <span class="bar b2"></span>
                <span class="bar b3"></span>
                <span class="bar b4"></span>
            </button>
            <div class="nebula-strip-line bottom"></div>
        </div>
    `;
    $('body').append(dockHTML);

    var $btn = $('#nebula-bgm-toggle');
    var isPlaying = false;
    var userPaused = false;

    // Función para enviar comandos nativos al iframe de SoundCloud sin API externa
    function sendSCCommand(method, value) {
        var iframe = document.querySelector('#nebula-hidden-sc iframe');
        if (!iframe || !iframe.contentWindow) return false;
        var data = JSON.stringify({ method: method, value: value });
        iframe.contentWindow.postMessage(data, 'https://soundcloud.com');
        return true;
    }

    // Esperar a que dev:SoundCloudPlayer genere el iframe y configurar volumen/bucle
    var checkIframe = setInterval(function() {
        var iframe = document.querySelector('#nebula-hidden-sc iframe');
        if (iframe) {
            clearInterval(checkIframe);
            setTimeout(function() {
                sendSCCommand('setVolume', 35);
                sendSCCommand('play');
            }, 1200);
        }
    }, 500);

    // Escuchar respuestas de estado desde el reproductor de SoundCloud
    window.addEventListener('message', function(event) {
        if (event.origin !== 'https://soundcloud.com') return;
        try {
            var msg = JSON.parse(event.data);
            if (msg.event === 'play') {
                isPlaying = true;
                $btn.removeClass('is-muted').addClass('is-playing');
            } else if (msg.event === 'pause') {
                isPlaying = false;
                $btn.removeClass('is-playing').addClass('is-muted');
            } else if (msg.event === 'finish') {
                sendSCCommand('seekTo', 0);
                sendSCCommand('play');
            }
        } catch (e) {}
    });

    // Activar sonido automáticamente al primer clic en la página (por bloqueo del navegador)
    $(document).one('click', function() {
        if (!userPaused && !isPlaying) {
            sendSCCommand('setVolume', 35);
            sendSCCommand('play');
        }
    });

    // Control manual desde tu botón táctico
    $btn.on('click', function(e) {
        e.stopPropagation();
        if (isPlaying) {
            userPaused = true;
            sendSCCommand('pause');
        } else {
            userPaused = false;
            sendSCCommand('setVolume', 35);
            sendSCCommand('play');
        }
    });
});