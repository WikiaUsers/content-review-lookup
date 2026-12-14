/* Any JavaScript here will be loaded for all users on every page load. */

importArticles({
    type: "script",
    articles: [
        "u:dev:MediaWiki:InputUsername/code.js",
        "u:dev:Mediawiki:SandboxTab/code.js",
        "u:dev:MediaWiki:ProtectionIcons.js",
    ]
});

/* code for community remap*/
$(function () {

    var communityHub = mw.util.getUrl(
        'Task Force Wiki:Community Hub'
    );

    $(
        '.fandom-community-header a, ' +
        '.fandom-sticky-header a, ' +
        '.global-top-navigation a'
    ).each(function () {

        var href = $(this).attr('href');

        if (
            href &&
            /\/wiki\/Special(?::|%3A)Community\/?$/i.test(href)
        ) {
            $(this).attr('href', communityHub);
        }

    });

});