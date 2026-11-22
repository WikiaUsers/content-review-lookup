mw.loader.using('mediawiki.util').then(function() {
    mw.loader.load('https://fandom.com');
});
importArticles({
    type: 'script',
    articles: [
        'u:dev:MediaWiki:ScriptA/code.js',
        'u:dev:MediaWiki:LastEdited/code.js'
    ]
});

$(function() {
    var timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    var shortTz = new Date().toLocaleTimeString('en-us', { timeZoneName: 'short' }).split(' ').pop();
    
    var tzBadge = $('<li>', {
        id: 'custom-timezone-display',
        text: shortTz + ' (' + timeZone + ')',
        css: {
            'display': 'flex',
            'align-items': 'center',
            'padding': '0 10px',
            'font-size': '12px',
            'font-weight': 'bold',
            'color': 'var(--theme-community-header-color)'
        }
    });

    $('.fandom-community-header__top-container .fandom-community-header__local-navigation').after(tzBadge);
});