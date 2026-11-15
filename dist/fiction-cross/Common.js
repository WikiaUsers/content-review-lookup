/* Any JavaScript here will be loaded for all users on every page load. */
/* ===== MURAL DE ATIVIDADES (criadas / editadas / excluídas) ===== */
mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
    var box = document.getElementById('fc-mural');
    if (!box) return; // só roda em páginas que tenham <div id="fc-mural">

    var LIMITE = 10; // quantos itens por coluna
    var api = new mw.Api();

    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto !== undefined) e.textContent = texto;
        return e;
    }

    function tempoRelativo(iso) {
        var min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
        if (min < 1) return 'agora';
        if (min < 60) return 'há ' + min + ' min';
        if (min < 1440) return 'há ' + Math.floor(min / 60) + ' h';
        return 'há ' + Math.floor(min / 1440) + ' d';
    }

    function linha(rotulo, valor) {
        var p = el('div', 'fc-m-row');
        p.appendChild(el('span', 'fc-m-label', rotulo));
        p.appendChild(el('span', 'fc-m-value', valor));
        return p;
    }

    function linkEl(texto, href) {
        var a = el('a', 'fc-m-link', texto);
        a.href = href;
        return a;
    }

    var colunas = [
        {
            titulo: '✨ Criadas',
            lista: 'recentchanges',
            params: { action: 'query', list: 'recentchanges', rctype: 'new', rclimit: LIMITE,
                      rcprop: 'title|user|timestamp|comment|ids|sizes' },
            detalhes: function (item, box) {
                box.appendChild(linkEl('Abrir página', mw.util.getUrl(item.title)));
            }
        },
        {
            titulo: '✏️ Editadas',
            lista: 'recentchanges',
            params: { action: 'query', list: 'recentchanges', rctype: 'edit', rclimit: LIMITE,
                      rcprop: 'title|user|timestamp|comment|ids|sizes' },
            detalhes: function (item, box) {
                var dif = item.newlen - item.oldlen;
                box.appendChild(linha('Alteração', (dif >= 0 ? '+' : '') + dif + ' bytes'));
                box.appendChild(linkEl('Ver diferença',
                    mw.util.wikiScript('index') + '?diff=' + item.revid + '&oldid=' + item.old_revid));
            }
        },
        {
            titulo: '🗑️ Excluídas',
            lista: 'logevents',
            params: { action: 'query', list: 'logevents', letype: 'delete', leaction: 'delete/delete',
                      lelimit: LIMITE, leprop: 'title|user|timestamp|comment' },
            detalhes: function (item, box) {
                box.appendChild(linkEl('Ver log da página',
                    mw.util.getUrl('Special:Log', { type: 'delete', page: item.title })));
            }
        }
    ];

    box.textContent = '';
    var grade = el('div', 'fc-m-grid');
    box.appendChild(grade);

    colunas.forEach(function (col) {
        var coluna = el('div', 'fc-m-col');
        coluna.appendChild(el('div', 'fc-m-coltitle', col.titulo));
        var ul = el('div', 'fc-m-list');
        ul.appendChild(el('div', 'fc-m-loading', 'Carregando...'));
        coluna.appendChild(ul);
        grade.appendChild(coluna);

        api.get(col.params).done(function (dados) {
            var itens = (dados.query && dados.query[col.lista]) || [];
            ul.textContent = '';
            if (!itens.length) {
                ul.appendChild(el('div', 'fc-m-loading', 'Nada por aqui ainda.'));
                return;
            }
            itens.forEach(function (item, i) {
                var card = el('div', 'fc-m-item');
                card.style.animationDelay = (i * 0.05) + 's';

                var topo = el('div', 'fc-m-head');
                topo.appendChild(el('div', 'fc-m-title', item.title || '(oculto)'));
                topo.appendChild(el('div', 'fc-m-meta',
                    (item.user || 'Oculto') + ' · ' + tempoRelativo(item.timestamp)));
                topo.addEventListener('click', function () {
                    card.classList.toggle('open');
                });

                var det = el('div', 'fc-m-details');
                det.appendChild(linha('Usuário', item.user || 'Oculto'));
                det.appendChild(linha('Data', new Date(item.timestamp).toLocaleString('pt-BR')));
                det.appendChild(linha('Motivo', item.comment || '(sem resumo)'));
                col.detalhes(item, det);

                card.appendChild(topo);
                card.appendChild(det);
                ul.appendChild(card);
            });
        }).fail(function () {
            ul.textContent = '';
            ul.appendChild(el('div', 'fc-m-loading', 'Não foi possível carregar.'));
        });
    });
});