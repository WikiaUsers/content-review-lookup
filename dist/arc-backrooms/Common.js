/* Any JavaScript here will be loaded for all users on every page load. */
$(function () {
    var exits = document.getElementById('level-exits-footer');
    var article = document.querySelector('.mw-parser-output');

    if (exits && article) {
        article.appendChild(exits);
    }
});