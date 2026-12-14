/* =========================================================
   ARSENAL DE EQUIPAMIENTO CON TABBERS INFINITOS
   ========================================================= */
$(function() {
    $('.neq-arsenal-hub').each(function() {
        var $hub = $(this);
        var $stage = $hub.find('.neq-cards-stage');
        var $cards = $stage.find('.neq-weapon-card');
        if (!$cards.length) return;

        $stage.addClass('has-js');
        var $tabsBar = $hub.find('.neq-tabs-bar');
        $tabsBar.empty();

        $cards.each(function(idx) {
            var $card = $(this);
            var tabName = $card.attr('data-tab') || ('Arma ' + (idx + 1));

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'neq-tab-btn' + (idx === 0 ? ' is-active' : '');
            btn.textContent = tabName;

            $(btn).on('click', function() {
                $tabsBar.find('.neq-tab-btn').removeClass('is-active');
                $(this).addClass('is-active');

                $cards.removeClass('is-visible');
                $card.addClass('is-visible');

                var wColor = ($card.attr('data-color') || '').trim() || '#C09C7B';
                $hub.css('--neq-accent', wColor);
            });

            $tabsBar.append(btn);
        });

        $tabsBar.find('.neq-tab-btn').first().trigger('click');
    });
});