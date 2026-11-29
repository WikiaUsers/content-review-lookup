mw.loader.getScript("https://cdn.jsdelivr.net/npm/@twemoji/api@latest/dist/twemoji.min.js")
.then(function () {

    function convertEmoji() {
        if (window.twemoji) {
            twemoji.parse(document.body, {
                folder: "svg",
                ext: ".svg"
            });
        }
    }

    convertEmoji();

    const observer = new MutationObserver(function () {
        convertEmoji();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

});
window.lockOldComments = (window.lockOldComments || {});
window.lockOldComments.limit = 30;
window.lockOldComments.addNoteAbove = true;

window.AutoCreateUserPagesConfig = {
    content: {
        2: 'Добро пожаловать на фанатскую вики-страницу Animal Hospital на бразильском португальском языке! Если вам нужна помощь, вы можете связаться с членом команды.',
    },
    summary: 'Страница пользователя создана автоматически.',
    notify: '<a href="/wiki/User:$2">Вот ссылка на вашу страницу пользователя, $1</a>'
};

// Example configuration
window.reportArticleConfig = {
  group: ['sysop', 'content-moderator'],     // can be 'group' (string) or ['group','group']
  namespaces: [0, 6, 1, 2, 3, 5, 7, 9, 10, 11, 14, 15, 500, 2900],                        // main and File namespaces (default: [0])
  title: 'Статья опубликована: $1',             // optional; $1 → page name (plain text)
  body:  'Была опубликована статья: $1\n\nПожалуйста ознакомьтесь.' // optional; $1 → link to the page
};
window.RatingSystemConfig = {
	disable: 'dislikes'
};
window.RatedReasonsConfig = {
    notify: false
};
window.DeleteRatingsConfig = {
	adminGroups : ['sysop', 'content-moderator', 'threadmoderator']
};
window.RatingMilestonesConfig = {
	disable: false,
	leaderboardTitle: 'Рейтинговая таблица',
	maxEntries: 100,
	minScore: 1
};

window.RatingMilestonesTiers = [
	{ name: 'Бронза', score: 1, color: '#a66b42' },
	{ name: 'Серебро', score: 6, color: '#929da8' },
	{ name: 'Золото', score: 9, color: '#c49a32' },
	{ name: 'Платина', score: 12, color: '#428b9b' },
	{ name: 'Бриллиант', score: 18, color: '#537fc7' },
	{ name: 'Легендарный', score: 30, color: '#8556b8' }
];