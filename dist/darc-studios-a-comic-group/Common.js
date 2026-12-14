
mw.hook('wikipage.content').add(function ($content) {
    var container = $content.find('#scratchstats-window')[0];

    if (!container || container.dataset.loaded) return;

    container.dataset.loaded = 'true';

    var iframe = document.createElement('iframe');

    iframe.src = 'https://scratchstats.org/users/Blurewolfcreates?sort=viewed';
    iframe.title = 'Blurewolfcreates on ScratchStats';
    iframe.width = '100%';
    iframe.height = '650';
    iframe.style.border = 'none';
    iframe.style.display = 'block';

    container.appendChild(iframe);
});


mw.hook('wikipage.content').add(function ($content) {
    $content.off('.darcGallery');

    $content.on('click.darcGallery', '.darc-card-image-tab', function () {
        var tab = $(this);
        var gallery = tab.closest('.darc-card-gallery');
        var index = tab.attr('data-image-index');

        gallery.find('.darc-card-image-tab')
            .removeClass('is-active')
            .attr('aria-selected', 'false');

        tab.addClass('is-active')
            .attr('aria-selected', 'true');

        gallery.find('.darc-card-image-panel')
            .removeClass('is-active');

        gallery.find('.darc-card-image-panel[data-image-index="' + index + '"]')
            .addClass('is-active');
    });
});