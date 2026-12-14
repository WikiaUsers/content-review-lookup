/* =========================================================
   CONTROLADOR DE INTERFAZ Y AUDIO AMBIENTAL GENÉRICO (PORTADA)
   ========================================================= */
$(function() {
    if (!$('body').hasClass('mainpage')) return;

    var $sourceBox = $('#nebula-audio-source');
    if (!$sourceBox.length) return;

    var trackUrl = $sourceBox.attr('data-track');
    var logoUrl = $sourceBox.attr('data-logo');
    var startSec = parseInt($sourceBox.attr('data-start') || '0', 10);
    if (!trackUrl) return;

    var encodedUrl = encodeURIComponent(trackUrl);
    var dockHTML = `
        <div id="nebula-left-dock">
            <a href="/es/wiki/Wiki_Honkai:_Nebula_Dream" class="nebula-game-orb" title="Inicio">
                <img src="${logoUrl}" alt="Logo">
            </a>
            <div class="nebula-strip-line"></div>
            <div class="nebula-strip-tag">BGM // SYS</div>
            <button id="nebula-bgm-toggle" class="is-muted" title="Audio Ambiental">
                <span class="bar b1"></span>
                <span class="bar b2"></span>
                <span class="bar b3"></span>
                <span class="bar b4"></span>
            </button>
            <div class="nebula-strip-line bottom"></div>
        </div>
        <iframe id="nebula-sc-player" width="100" height="100" scrolling="no" frameborder="no" allow="autoplay"
                style="display:none !important; visibility:hidden; position:absolute; left:-9999px;"
                src="https://soundcloud.com{encodedUrl}&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&visual=false">
        </iframe>
    `;

    $('body').append(dockHTML);

    $.getScript("https://soundcloud.com", function() {
        var iframeElement = document.getElementById('nebula-sc-player');
        var widget = SC.Widget(iframeElement);
        var $btn = $('#nebula-bgm-toggle');
        var isPlaying = false;
        var userPaused = false;

        widget.bind(SC.Widget.Events.READY, function() {
            widget.setVolume(35);
            if (startSec > 0) {
                widget.seekTo(startSec * 1000);
            }
            widget.play();
        });

        widget.bind(SC.Widget.Events.PLAY, function() {
            isPlaying = true;
            $btn.removeClass('is-muted').addClass('is-playing');
        });

        widget.bind(SC.Widget.Events.PAUSE, function() {
            isPlaying = false;
            $btn.removeClass('is-playing').addClass('is-muted');
        });

        widget.bind(SC.Widget.Events.FINISH, function() {
            widget.seekTo(startSec * 1000);
            widget.play();
        });

        $(document).one('click', function() {
            if (!userPaused && !isPlaying) {
                if (startSec > 0) widget.seekTo(startSec * 1000);
                widget.play();
            }
        });

        $btn.on('click', function(e) {
            e.stopPropagation();
            if (isPlaying) {
                userPaused = true;
                widget.pause();
            } else {
                userPaused = false;
                widget.play();
            }
        });
    });
});