/* =========================================================
   SHOWCASE MODULAR CHARACTER PATHS (COMPATIBLE CON PATHCOLUMN)
   ========================================================= */
$(function() {
    $('.els-paths-stage').each(function() {
        var $stage = $(this);
        var $viewport = $stage.find('.els-render-viewport');
        var $colsWrap = $stage.find('.els-tree-columns');
        var $nodes = $stage.find('.els-node');
        var $nameEl = $stage.find('#els-display-name');
        var $subEl = $stage.find('#els-display-sub');
        var $descEl = $stage.find('#els-display-desc');

        // Ajusta dinámicamente el número de columnas según cuántos {{PathColumn}} pusiste
        var colCount = $colsWrap.children('.els-col').length;
        if (colCount > 0) {
            $colsWrap.css('grid-template-columns', 'repeat(' + colCount + ', 1fr)');
        }

        // Extraer cada render oculto hacia el visor central y crear tooltips
        $nodes.each(function(index) {
            var $n = $(this);
            var nodeId = $n.attr('data-node') || ('node-' + index);
            $n.attr('data-node', nodeId);

            var subTitle = $n.attr('data-sub') || $n.attr('data-title') || '';
            if (subTitle) {
                var tip = document.createElement('div');
                tip.className = 'els-node-tooltip';
                tip.textContent = subTitle;
                $n.append(tip);
            }

            var $hiddenRender = $n.find('.els-hidden-render');
            if ($hiddenRender.length) {
                var $layer = $('<div class="els-render-layer"></div>')
                    .attr('data-node-id', nodeId)
                    .html($hiddenRender.html());
                $viewport.append($layer);
                $hiddenRender.remove();
            }
        });

        var baseAccent = ($stage.css('--els-accent') || '').trim() || '#C09C7B';

        function activateNode($node) {
            var targetId = $node.attr('data-node');
            var title = $node.attr('data-title') || '';
            var sub = $node.attr('data-sub') || '';
            var desc = $node.attr('data-desc') || '';
            var nodeColor = ($node.attr('data-color') || '').trim() || baseAccent;

            $stage.css('--els-accent', nodeColor);
            // ... resto de tu función activateNode intacta ...

            $nodes.removeClass('is-selected');
            $node.addClass('is-selected');

            $viewport.find('.els-render-layer').removeClass('is-active');
            $viewport.find('.els-render-layer[data-node-id="' + targetId + '"]').addClass('is-active');

            $nameEl.text(title);
            $subEl.text(sub);
            $descEl.text(desc);
        }

        $nodes.on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            activateNode($(this));
        });
    });
});