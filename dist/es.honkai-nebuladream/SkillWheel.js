/* =========================================================
   ASTROLABIO / SPINWHEEL INTERACTIVO DE RESONANCIAS (4K)
   ========================================================= */
$(function() {
    $('.nsw-hub').each(function() {
        var $hub = $(this);
        var $cards = $hub.find('.nsw-node-data');
        if (!$cards.length) return;

        var $rotor = $hub.find('.nsw-wheel-rotor');
        var $socketsLayer = $hub.find('.nsw-sockets-layer');
        var $navBar = $hub.find('.nsw-wheel-nav');
        var $drawer = $hub.find('.nsw-drawer-panel');

        var total = $cards.length;
        var currentIndex = 0;
        var radiusPct = 36.2; // Radio exacto de los 12 engastes en Skillwheel.png

        // Crear botones de navegación inferior (◀ PREV | 01/06 | NEXT ▶)
        var prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'nsw-nav-arrow';
        prevBtn.textContent = '◀ ANTERIOR';

        var counterSpan = document.createElement('span');
        counterSpan.className = 'nsw-nav-counter';

        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'nsw-nav-arrow';
        nextBtn.textContent = 'SIGUIENTE ▶';

        $navBar.empty().append(prevBtn, counterSpan, nextBtn);

        // Posicionar cada nodo en los engastes circulares de la rueda
        $cards.each(function(idx) {
            var $card = $(this);
            var num = $card.attr('data-num') || ('0' + (idx + 1));
            var name = $card.attr('data-name') || ('Nodo ' + num);
            var iconHTML = $card.find('.nsw-hidden-icon').html() || '';

            // Ángulo empezando arriba (-90deg) y repartido en los engastes de la rueda
            var stepDeg = total <= 6 ? 60 : (360 / total);
            var angleDeg = -90 + (idx * stepDeg);
            var rad = (angleDeg * Math.PI) / 180;

            var leftPct = 50 + radiusPct * Math.cos(rad);
            var topPct = 50 + radiusPct * Math.sin(rad);

            var socket = document.createElement('button');
            socket.type = 'button';
            socket.className = 'nsw-socket-btn';
            socket.style.left = leftPct + '%';
            socket.style.top = topPct + '%';
            socket.title = num + ' - ' + name;
            socket.innerHTML =
                '<div class="nsw-socket-inner">' +
                    iconHTML +
                    '<span class="nsw-socket-num">' + mw.html.escape(num) + '</span>' +
                '</div>';

            $(socket).on('click', function() {
                selectWheelNode(idx);
            });

            $socketsLayer.append(socket);
        });

        var $sockets = $socketsLayer.find('.nsw-socket-btn');

        function selectWheelNode(index) {
            if (index < 0) index = total - 1;
            if (index >= total) index = 0;
            currentIndex = index;

            var stepDeg = total <= 6 ? 60 : (360 / total);
            // Rota la rueda para que el nodo seleccionado apunte directo hacia el cajón derecho (0deg)
            var targetRotation = 90 - (index * stepDeg);

            $rotor.css('transform', 'rotate(' + targetRotation + 'deg)');
            // Contrarrota los íconos internos para que siempre queden derechos y legibles
            $sockets.find('.nsw-socket-inner').css('transform', 'rotate(' + (-targetRotation) + 'deg)');

            $sockets.removeClass('is-active').eq(index).addClass('is-active');

            // Animación de apertura del cajón derecho
            $drawer.removeClass('is-open');
            $cards.removeClass('is-visible');
            $cards.eq(index).addClass('is-visible');

            setTimeout(function() {
                $drawer.addClass('is-open');
            }, 30);

            var numStr = (index + 1) < 10 ? '0' + (index + 1) : (index + 1);
            var totStr = total < 10 ? '0' + total : total;
            counterSpan.text('ENGASTE ' + numStr + ' // ' + totStr);
        }

        $(prevBtn).on('click', function() { selectWheelNode(currentIndex - 1); });
        $(nextBtn).on('click', function() { selectWheelNode(currentIndex + 1); });

        // Inicializar en el primer engaste
        selectWheelNode(0);
    });
});