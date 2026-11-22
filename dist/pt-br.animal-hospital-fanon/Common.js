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

window.AutoCreateUserPagesConfig = {
    content: {
        2: 'Bem-vindo à Wiki Fanon de Animal Hospital em português brasileiro! Se precisar de ajuda, você pode entrar em contato com um membro da equipe.',
    },
    summary: 'Página de usuário criada automaticamente',
    notify: '<a href="/wiki/User:$2">Aqui está um link para a sua página de usuário, $1!</a>'
};

// Example configuration
window.reportArticleConfig = {
  group: ['sysop', 'content-moderator'],     // can be 'group' (string) or ['group','group']
  namespaces: [0, 6, 1, 2, 3, 5, 7, 9, 10, 11, 14, 15, 500, 2900],                        // main and File namespaces (default: [0])
  title: 'Artigo relatado: $1',             // optional; $1 → page name (plain text)
  body:  'Um artigo foi relatado: $1\n\nPor favor analise.' // optional; $1 → link to the page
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
	leaderboardTitle: 'Ranking de Classificação',
	maxEntries: 100,
	minScore: 1
};

window.RatingMilestonesTiers = [
	{ name: 'Bronze', score: 1, color: '#a66b42' },
	{ name: 'Prata', score: 6, color: '#929da8' },
	{ name: 'Ouro', score: 9, color: '#c49a32' },
	{ name: 'Platina', score: 12, color: '#428b9b' },
	{ name: 'Diamante', score: 18, color: '#537fc7' },
	{ name: 'Lendário', score: 30, color: '#8556b8' }
];