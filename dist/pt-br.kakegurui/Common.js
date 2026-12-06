/* =========================================================
   APRESENTAÇÃO INTERATIVA DE PERSONAGENS (PÁGINA PRINCIPAL)
   ========================================================= */
(function () {
    'use strict';

    function initCharShowcase() {
        var showcase = document.querySelector('.kakegurui-showcase');
        if (!showcase) return;

        var groupBtns = showcase.querySelectorAll('.kg-group-btn');
        var groupPanels = showcase.querySelectorAll('.kg-group-panel');

        // 1. Troca de Categoria Principal (Ex: Turma Flor, Conselho Estudantil, Clã)
        groupBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var targetGroup = btn.getAttribute('data-group');

                groupBtns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');

                groupPanels.forEach(function (panel) {
                    if (panel.getAttribute('data-group') === targetGroup) {
                        panel.classList.add('active');
                        // Ativa automaticamente o primeiro personagem do grupo ao trocar
                        var firstIcon = panel.querySelector('.kg-char-icon');
                        if (firstIcon && !panel.querySelector('.kg-char-icon.active')) {
                            firstIcon.click();
                        }
                    } else {
                        panel.classList.remove('active');
                    }
                });
            });
        });

        // 2. Controles internos de cada grupo (Ícones + Setas < e >)
        groupPanels.forEach(function (panel) {
            var icons = Array.prototype.slice.call(panel.querySelectorAll('.kg-char-icon'));
            var cards = panel.querySelectorAll('.kg-char-card');
            var prevBtn = panel.querySelector('.kg-arrow-prev');
            var nextBtn = panel.querySelector('.kg-arrow-next');
            var track = panel.querySelector('.kg-icons-track');

            function selectChar(index) {
                if (index < 0) index = icons.length - 1;
                if (index >= icons.length) index = 0;

                var targetChar = icons[index].getAttribute('data-char');

                icons.forEach(function (ic, i) {
                    ic.classList.toggle('active', i === index);
                });

                cards.forEach(function (card) {
                    if (card.getAttribute('data-char') === targetChar) {
                        card.classList.remove('active');
                        // Força o reinício da animação CSS a cada clique
                        void card.offsetWidth;
                        card.classList.add('active');
                    } else {
                        card.classList.remove('active');
                    }
                });

                // Centraliza o ícone ativo na barra se houver rolagem
                if (track && icons[index]) {
                    var scrollLeft = icons[index].offsetLeft - (track.clientWidth / 2) + (icons[index].clientWidth / 2);
                    track.scrollTo({ left: scrollLeft, behavior: 'smooth' });
                }
            }

            icons.forEach(function (icon, index) {
                icon.addEventListener('click', function () {
                    selectChar(index);
                });
            });

            if (prevBtn) {
                prevBtn.addEventListener('click', function () {
                    var currentIndex = icons.findIndex(function (ic) { return ic.classList.contains('active'); });
                    selectChar(currentIndex - 1);
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener('click', function () {
                    var currentIndex = icons.findIndex(function (ic) { return ic.classList.contains('active'); });
                    selectChar(currentIndex + 1);
                });
            }
        });
    }

    // Executa quando o conteúdo da página da Fandom carrega
    mw.hook('wikipage.content').add(initCharShowcase);
})();