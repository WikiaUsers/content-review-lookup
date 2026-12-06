mw.hook('wikipage.content').add(function($content) {
    var userLang = (mw.config.get('wgUserLanguage') || '').toLowerCase();
    var browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();

    if (userLang.indexOf('en') === 0 || browserLang.indexOf('en') === 0) {
        $content.find('.portable-infobox').each(function() {
            var $box = $(this);
            var enName = $box.find('[data-source="nombre_en_ingles"] .pi-data-value').text().trim();
            
            if (enName !== '') {
                // Cambia el título dentro de la infobox
                $box.find('.pi-title, h2.pi-item').first().text(enName);
                // Opcional: cambia también el título grande de arriba del artículo
                $('#firstHeading').text(enName);
            }
        });
    }
});