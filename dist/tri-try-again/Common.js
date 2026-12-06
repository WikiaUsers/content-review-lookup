/* Any JavaScript here will be loaded for all users on every page load. */
mw.hook('wikipage.content').add(function($content) {
    const lowestChar = '!'.charCodeAt(0),
          highestChar = '~'.charCodeAt(0);

    $content.find('.obfuscated-text').each(function() {
        var el = this;
        setInterval(function() {
            var randomString = '';
            for (var i = 0; i < 10; i++) {
                randomString += String.fromCharCode(
                    Math.floor((highestChar - lowestChar + 1) * Math.random()) + lowestChar
                );
            }
            el.textContent = randomString;
        }, 100);
    });
});