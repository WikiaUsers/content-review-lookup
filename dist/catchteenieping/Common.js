window.lockOldComments = (window.lockOldComments || {});
window.lockOldComments.limit = 14;
window.lockOldComments.addNoteAbove = true;

importArticles({
    type: 'script',
    articles: [
        'u:dev:MediaWiki:LockOldComments.js'
    ]
});

/* Watch2Gether Room Embedder */
mw.hook('wikipage.content').add(function ($content) {
    $content.find('.w2g-embed').each(function () {
        var $container = $(this);
        
        // Prevent duplicate iframes if the hook fires twice
        if ($container.find('iframe').length > 0) {
            return;
        }

        var roomUrl = $container.attr('data-room');
        var width = $container.attr('data-width') || '100%';
        var height = $container.attr('data-height') || '500px';

        // Security check: Only allow valid Watch2Gether room URLs
        var validPattern = /^https:\/\/(w2g\.tv|watch2gether\.com)\/([a-zA-Z0-9_-]+\/)?r\/[a-zA-Z0-9_-]+/;

        if (roomUrl && validPattern.test(roomUrl)) {
            var $iframe = $('<iframe>', {
                src: roomUrl,
                width: width,
                height: height,
                frameborder: '0',
                allow: 'autoplay; fullscreen; picture-in-picture',
                allowfullscreen: true,
                css: {
                    'border': 'none',
                    'max-width': '100%',
                    'border-radius': '8px'
                }
            });

            $container.empty().append($iframe);
        } else {
            $container.text('Invalid Watch2Gether room URL.');
        }
    });
});