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

/* BOTÕES PARA ESCONDER/EXIBIR COLUNAS EM QUALQUER TABELA COM .tabela-colunas-toggle */
mw.hook('wikipage.content').add(function($content) {
    $content.find('.tabela-colunas-toggle table.wikitable, table.wikitable.tabela-colunas-toggle').each(function() {
        var table = this;
        if (table.dataset.colToggleInit) return;
        table.dataset.colToggleInit = 'true';

        var headers = Array.from(table.querySelectorAll('tr:first-child th'));
        if (headers.length < 2) return;

        var controls = document.createElement('div');
        controls.className = 'col-toggle-controls';

        var label = document.createElement('span');
        label.className = 'col-toggle-label';
        label.textContent = 'Exibir colunas:';
        controls.appendChild(label);

        // Cria um botão para cada coluna a partir da 2ª (mantendo a 1ª coluna sempre visível)
        headers.forEach(function(th, index) {
            if (index === 0) return;

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'col-toggle-btn active';
            btn.textContent = th.textContent.trim().replace(/[▲▼]/g, '').trim();

            btn.addEventListener('click', function() {
                var isActive = btn.classList.toggle('active');
                var displayValue = isActive ? '' : 'none';

                table.querySelectorAll('tr').forEach(function(row) {
                    var cells = row.querySelectorAll('th, td');
                    if (cells[index]) {
                        cells[index].style.display = displayValue;
                    }
                });
            });

            controls.appendChild(btn);
        });

        table.parentNode.insertBefore(controls, table);
    });
});

/* Cria caixa de rolagem automaticamente abaixo de cada subtópico (=== Arco ===) dentro de == Sinopse == */
mw.hook('wikipage.content').add(function ($content) {
    $content.find('h2').each(function () {
        var $h2 = $(this);
        var headline = $h2.find('.mw-headline');
        if (headline.length && headline.attr('id') === 'Sinopse') {
            var $secaoSinopse = $h2.nextUntil('h2');
            var $arcos = $secaoSinopse.filter('h3');

            if ($arcos.length) {
                $arcos.each(function () {
                    var $h3 = $(this);
                    var $conteudoArco = $h3.nextUntil('h2, h3');
                    if ($conteudoArco.length && !$conteudoArco.first().hasClass('sinopse-scrollbox')) {
                        $conteudoArco.wrapAll('<div class="sinopse-scrollbox"></div>');
                    }
                });
            } else if ($secaoSinopse.length && !$secaoSinopse.first().hasClass('sinopse-scrollbox')) {
                $secaoSinopse.wrapAll('<div class="sinopse-scrollbox"></div>');
            }
        }
    });
});

$(function () {
    $('.vitrine-fdd').each(function () {
        var $vitrine = $(this);
        var $btns = $vitrine.find('.vitrine-avatar-btn');
        var $slides = $vitrine.find('.vitrine-slide');
        var total = $slides.length;
        var atual = 0;

        function mostrar(idx) {
            atual = (idx + total) % total;
            $btns.removeClass('ativo').eq(atual).addClass('ativo');
            $slides.removeClass('ativo').eq(atual).addClass('ativo');
        }

        $btns.on('click', function () {
            mostrar($(this).index());
        });

        $vitrine.find('.vitrine-prev').on('click', function () {
            mostrar(atual - 1);
        });

        $vitrine.find('.vitrine-next').on('click', function () {
            mostrar(atual + 1);
        });
    });
});