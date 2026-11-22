/* Adapta a cor dos botões do topo para a cor do personagem */
mw.hook('wikipage.content').add(function() {
    var box = document.querySelector('.infobox-su, .character-tabs');
    if (box) {
        var styles = getComputedStyle(box);
        var border = (styles.getPropertyValue('--pi-border') || styles.getPropertyValue('--tab-active')).trim();
        var text = (styles.getPropertyValue('--pi-text') || styles.getPropertyValue('--tab-active-text')).trim();
        if (border) {
            document.body.classList.add('custom-char-theme');
            document.body.style.setProperty('--pi-border', border);
            document.body.style.setProperty('--pi-text', text);
            document.body.style.setProperty('--theme-accent-color', border);
            document.body.style.setProperty('--theme-accent-label-color', text);
        }
    }
});

/* =========================================================
   1. ADAPTA COR DOS BOTÕES DO TOPO E REF POP-UP BOX POR PERSONAGEM
   ========================================================= */
function aplicarCorPersonagem() {
    var box = document.querySelector('.infobox-su, .character-tabs, .navbox-su');
    if (box) {
        var styles = getComputedStyle(box);
        var border = (styles.getPropertyValue('--pi-border') || styles.getPropertyValue('--tab-active') || styles.getPropertyValue('--nb-border')).trim();
        var text = (styles.getPropertyValue('--pi-text') || styles.getPropertyValue('--tab-active-text') || styles.getPropertyValue('--nb-text')).trim();
        if (border) {
            document.body.classList.add('custom-char-theme');
            document.body.style.setProperty('--pi-border', border);
            document.body.style.setProperty('--pi-text', text);
            document.body.style.setProperty('--theme-accent-color', border);
            document.body.style.setProperty('--theme-accent-label-color', text);
        }
    }
}

mw.hook('wikipage.content').add(aplicarCorPersonagem);
$(document).on('mouseenter', '.reference', aplicarCorPersonagem);

/* =========================================================
   2. ALTERNA ABAS E CORES DOS ESQUADRÕES NA NAVBOX LONGINUS
   ========================================================= */
$(document).on('click', '.longinus-tab-btn', function() {
    var btn = $(this);
    var box = btn.closest('.longinus-tabs-box');
    var target = btn.attr('data-target');

    var cores = {
        'tab-vigias':    { border: '#ff9900', text: '#000000' },
        'tab-chamas':    { border: '#d50000', text: '#ffffff' },
        'tab-montanhas': { border: '#6d3b0e', text: '#ffffff' },
        'tab-ondas':     { border: '#90caf9', text: '#000000' },
        'tab-ceu':       { border: '#cfd8dc', text: '#000000' }
    };

    box.find('.longinus-tab-btn').removeClass('active');
    btn.addClass('active');

    box.find('.longinus-tab-panel').removeClass('active');
    box.find('.longinus-tab-panel[data-tab="' + target + '"]').addClass('active');

    var c = cores[target];
    if (c && box.length > 0) {
        var el = box[0];
        el.style.setProperty('--esq-border', c.border);
        el.style.setProperty('--esq-text', c.text);
    }
});

/* =========================================================
   3. WIDGET DE FEED DO INSTAGRAM (Elfsight)
   ========================================================= */
mw.hook('wikipage.content').add(function($content) {
    if ($content.find('[class^="elfsight-app-"], [class*=" elfsight-app-"]').length > 0) {
        if (!document.querySelector('script[src*="elfsightcdn.com/platform.js"]')) {
            var script = document.createElement('script');
            script.src = 'https://elfsightcdn.com/platform.js';
            script.async = true;
            document.head.appendChild(script);
        }
    }
});

/* =========================================================
   BOTÕES PARA OCULTAR/MOSTRAR COLUNAS DA TABELA LONGINUS / PALAS
   ========================================================= */
mw.hook('wikipage.content').add(function($content) {
    $content.find('table.wikitable').each(function() {
        var table = $(this);
        var allHeaders = table.find('th');
        var firstTh = allHeaders.eq(0).text().trim();
        var secondTh = allHeaders.eq(1).text().trim();

        // Identifica automaticamente a tabela da Longinus ou Academia de Palas
        if (firstTh !== 'Nome' || secondTh !== 'Deidade') return;

        // Injeta uma regra CSS dedicada no <head> para deixar texto E colchetes [ ] pretos
        if ($('#longinus-toggle-fix').length === 0) {
            $('head').append(
                '<style id="longinus-toggle-fix">' +
                '.tabela-colunas-toggle th .mw-collapsible-toggle,' +
                '.tabela-colunas-toggle th .mw-collapsible-toggle::before,' +
                '.tabela-colunas-toggle th .mw-collapsible-toggle::after,' +
                '.tabela-colunas-toggle th .mw-collapsible-toggle a,' +
                '.tabela-colunas-toggle th .mw-collapsible-text {' +
                'color: #000000 !important;' +
                '}' +
                '</style>'
            );
        }

        var wrapper = table.parent().hasClass('table-wide') ? table.parent() : table;
        if (wrapper.prev('.tabela-colunas-controles').length > 0) return;

        var bar = $('<div class="tabela-colunas-controles"><span class="controles-label">Exibir colunas:</span></div>');

        allHeaders.each(function(index) {
            if (index === 0) return;
            // Clona o cabeçalho e remove o botão [expandir] antes de ler o nome da coluna
            var thClone = $(this).clone();
            thClone.find('.mw-collapsible-toggle').remove();
            var colName = thClone.text().trim();

            var btn = $('<button type="button" class="col-toggle-btn active">' + colName + '</button>');

            btn.on('click', function() {
                btn.toggleClass('active');
                var colNum = index + 1;
                table.find('tr').find('th:nth-child(' + colNum + '), td:nth-child(' + colNum + ')').toggle();
            });

            bar.append(btn);
        });

        wrapper.before(bar);
    });
});