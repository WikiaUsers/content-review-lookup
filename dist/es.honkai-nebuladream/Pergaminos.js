/* =========================================================
   PERGAMINOS DE LA CLARIVIDENCIA (PASADO, PRESENTE Y FUTURO)
   ========================================================= */
$(function() {
    $('.npc-scrolls-hub').each(function() {
        var $hub = $(this);
        var $cards = $hub.find('.npc-card-slot');
        var $panels = $hub.find('.npc-drawer-panel');

        $cards.on('click', function(e) {
            e.preventDefault();
            var idx = $(this).attr('data-scroll');

            $cards.removeClass('is-active');
            $(this).addClass('is-active');

            $panels.removeClass('is-open');
            $panels.filter('[data-panel="' + idx + '"]').addClass('is-open');
        });
    });
});