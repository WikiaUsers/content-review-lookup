/* Códigos JavaScript aqui colocados serão carregados por todos aqueles que acessarem alguma página deste wiki */
mw.hook('wikipage.content').add(function($content) {
    var user = mw.config.get('wgUserName');
    if (user) {
        $content.find('.nome-visitante').text(user);
    }
});