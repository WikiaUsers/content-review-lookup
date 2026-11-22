/* Fandom Continuous Shuffle Jukebox */
mw.hook('wikipage.content').add(function ($content) {
    var $box = $content.find('#fandom-jukebox');
    if (!$box.length || $box.data('initialized')) return;
    $box.data('initialized', true);

    mw.loader.using(['mediawiki.api'], function () {
        var api = new mw.Api();
        var category = $box.data('category') || 'Jukebox';

        api.get({
            action: 'query',
            generator: 'categorymembers',
            gcmtitle: 'Category:' + category,
            gcmtype: 'file',
            prop: 'imageinfo',
            iiprop: 'url',
            gcmlimit: 500
        }).done(function (data) {
            var tracks = [];
            if (data.query && data.query.pages) {
                Object.keys(data.query.pages).forEach(function (id) {
                    var page = data.query.pages[id];
                    if (page.imageinfo && page.imageinfo[0]) {
                        tracks.push({
                            title: page.title.replace(/^File:/, '').replace(/\.[^/.]+$/, ''),
                            url: page.imageinfo[0].url
                        });
                    }
                });
            }

            if (!tracks.length) {
                $box.text('No audio tracks found in Category:' + category + '.');
                return;
            }

            var lastIndex = -1;
            var $nowPlaying = $('<div>').css({ 'font-weight': 'bold', 'margin-bottom': '6px' });
            var $audio = $('<audio controls preload="none">').css({ 'width': '100%', 'max-width': '420px' });
            var $controls = $('<div>').css({ 'margin-top': '6px', 'display': 'flex', 'gap': '8px' });
            var $nextBtn = $('<button type="button" class="wds-button wds-is-secondary">Next Random Track</button>');

            function loadRandomTrack(shouldPlay) {
                var nextIndex;
                if (tracks.length === 1) {
                    nextIndex = 0;
                } else {
                    do {
                        nextIndex = Math.floor(Math.random() * tracks.length);
                    } while (nextIndex === lastIndex);
                }
                lastIndex = nextIndex;

                var track = tracks[nextIndex];
                $nowPlaying.text('Now Playing: ' + track.title);
                $audio.attr('src', track.url);

                if (shouldPlay) {
                    var playPromise = $audio[0].play();
                    if (playPromise !== undefined) {
                        playPromise.catch(function () {
                            /* Ignore browser autoplay blocks if user hasn't interacted yet */
                        });
                    }
                }
            }

            $audio.on('ended', function () {
                loadRandomTrack(true);
            });

            $nextBtn.on('click', function () {
                loadRandomTrack(true);
            });

            $controls.append($nextBtn);
            $box.empty().append($nowPlaying, $audio, $controls);
            loadRandomTrack(false);
        }).fail(function () {
            $box.text('Failed to load jukebox tracks.');
        });
    });
});