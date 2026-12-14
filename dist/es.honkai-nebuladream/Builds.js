/* Tabber interactivo para Plantilla:BuildsRecomendadas */
(function () {
    document.addEventListener('click', function (e) {
        var slot = e.target.closest('.nb-pillar-slot');
        if (!slot) return;

        var hub = slot.closest('.nb-builds-hub');
        if (!hub) return;

        var buildId = slot.getAttribute('data-build');
        if (!buildId) return;

        // Desactivar todos los pilares y paneles dentro de este bloque
        var slots = hub.querySelectorAll('.nb-pillar-slot');
        for (var i = 0; i < slots.length; i++) {
            slots[i].classList.remove('is-active');
        }

        var details = hub.querySelectorAll('.nb-build-detail');
        for (var j = 0; j < details.length; j++) {
            details[j].classList.remove('is-open');
        }

        // Activar el pilar y panel seleccionados
        slot.classList.add('is-active');
        var targetDetail = hub.querySelector('.nb-build-detail[data-detail="' + buildId + '"]');
        if (targetDetail) {
            targetDetail.classList.add('is-open');
        }
    });
})();

/* Pestañas interactivas del Expediente Panorámico de Personaje */
(function () {
    document.addEventListener('click', function (e) {
        // Cambio de pestañas de datos (Biografía / Vínculos / Senda)
        var tabBtn = e.target.closest('.nb-cd-tab-btn');
        if (tabBtn) {
            var dossier = tabBtn.closest('.nb-char-dossier');
            var target = tabBtn.getAttribute('data-cd-tab');
            dossier.querySelectorAll('.nb-cd-tab-btn').forEach(function (b) { b.classList.remove('is-active'); });
            dossier.querySelectorAll('.nb-cd-pane').forEach(function (p) { p.classList.remove('is-open'); });
            tabBtn.classList.add('is-active');
            var pane = dossier.querySelector('.nb-cd-pane[data-cd-pane="' + target + '"]');
            if (pane) pane.classList.add('is-open');
            return;
        }

        // Cambio de pestañas de arte (Arte Principal / Carta / En Novela)
        var artBtn = e.target.closest('.nb-cd-art-btn');
        if (artBtn) {
            var dossierArt = artBtn.closest('.nb-char-dossier');
            var slideId = artBtn.getAttribute('data-cd-art');
            dossierArt.querySelectorAll('.nb-cd-art-btn').forEach(function (b) { b.classList.remove('is-active'); });
            dossierArt.querySelectorAll('.nb-cd-art-slide').forEach(function (s) { s.classList.remove('is-open'); });
            artBtn.classList.add('is-active');
            var slide = dossierArt.querySelector('.nb-cd-art-slide[data-cd-slide="' + slideId + '"]');
            if (slide) slide.classList.add('is-open');
        }
    });
})();