/*
Table of Contents
1. UserTags Code
2. Configs
3. Misc
*/
/*1. UserTags Code*/
window.UserTagsJS = {
    tags: {
    	manofplan: { u: 'Man of Plan' },
        catalyst: { u: 'Catalyst' },
		nexus: { u: 'Nexus' },
		nullsysop: { u: 'NullSysop' },
		paragon: { u: 'Paragon' },
		logoist: { u: 'Logoist' },
		moderator: { u: 'Moderator' },
		founder: { u: 'Founder' },
		rollback: { u:'Vandestroyer'},
		threadmoderator: { u:'Sentinel'},
		votecheck: { u:'Votechecker' },
		specialist: { u:'Specialist' },
		reviewer: { u:'Rating Reviewer' },
		former: { u:'Former Nexus' }
		
    },
    modules: {
        inactive: {
            days: 60,
            namespaces: [0],
            zeroIsInactive: true
        },
        mwGroups: [
            'imagecontrol',
            'rollback',
            'bot'
        ],
        custom: {
            '!Davin012613': ['paragon'],
			'MarkoRBLXDEV': ['manofplan'],
			'JacksonGreenwayy': ['nullsysop'],
			'TestNPC': ['nullsysop'],
			'KoolKidBlues3': ['nullsysop'],
			'PyroSyntax': ['paragon'],
			'Mrfloorisalava': ['paragon'],
			'Skyprotogen': ['logoist'],
			'Owentheverycool': ['logoist', 'moderator'],
			'TheAntelligenceVerse': ['logoist'],
			'HatmanGD': ['moderator', 'votecheck'],
			'.higiggles04': ['moderator'],
			'Witherstormisdabest': ['moderator'],
			'Terraformation lover': ['test'],
			'Andrii2356': ['test'],
			'GoldaEpta': ['founder'],
			'OhMyGodTheAgonyLolLolLol': ['specialist'],
			'ErrVlialik': ['specialist', 'rollback'],
			'37litersofgallium': ['rollback'],
			'REAL ThePurpleSystem': ['rollback'],
			'SpiritbloxTP': ['logoist', 'threadmoderator'],
			'Bubba_TheDeveloper': ['catalyst'],
			'MysteriousMunci': ['moderator'],
			'JoedaTeapotBoi': ['moderator']
        }
    }
};
UserTagsJS.modules.metafilter = {
	bureaucrat: ['catalyst', 'paragon', 'nexus', 'nullsysop', 'moderator', 'founder'],
	contentmoderator: ['moderator',],
	threadmoderator: ['moderator'],
	sysop: ['paragon', 'catalyst', 'nullsysop', 'founder']
};
UserTagsJS.modules.userfilter = {
	'!Davin012613': ['vandestroyer', 'moderator', 'nexus', 'logoist', 'sysop', 'rollback'], // User is *never* inactive
	'PyroSyntax': ['sysop'],
	'MarkoRBLXDEV': ['sysop', 'bureaucrat']
};
/*2. Configs*/
/*RatingSystem Config*/
window.RatingSystemConfig = {
	ledgerTitle: 'Project:Ratings',
	shard: false,
	namespaces: [0, 2],
	minWidth: 768,
	maxRetries: 3,
	disable: false
};
/*RatedReasons Config*/
window.RatedReasonsConfig = {
    notify: true,
    selectRecipients: true,
    group: ['sysop', 'content-moderator', 'threadmoderator'],
    exempt: ['Bubba_TheDeveloper', 'KoolKidBlues02', 'HatmanGD', 'Owentheverycool']
};
/*RatingMilestones Configs*/

window.RatingMilestonesTiers = [
	{ name: 'Planckbox', score: -6, color: 'blue', textColor: 'orange', fontFamily: 'Bitcount Prop Single' },
	{ name: 'Particlebox', score: -5, color: '#00008B', textColor: '#BA8E23', fontFamily: 'Bitcount Prop Single' },
	{ name: 'Quarkbox', score: -4, color: 'blue', textColor: 'yellow', fontFamily: 'Bitcount Prop Single' },
	{ name: 'Bitbox', score: -3, color: '#00008B', textColor: 'blue', fontFamily: 'Bitcount Prop Single' },
	{ name: 'Valuebox', score: -2, color: '#CC00CC', textColor: '#FF00FF', fontFamily: 'Exo' },
    { name: 'Scriptbox', score: -1, color: '#212328', textColor: 'white', fontFamily: 'Happy Monkey' },
    { name: 'Skybox', score: 0, color: '#87CEEB', textColor: '#00FFFF', fontFamily: 'DM Sans' },
    { name: 'Blackbox', score: 2, color: 'black', textColor: 'white', fontFamily: 'Oswald' },
    { name: 'Colorbox', score: 5, color: 'yellow', textColor: 'blue', fontFamily: 'Bitcount Prop Single' },
    { name: 'Glitchbox', score: 8, color: 'gray', textColor: '#D3D3D3', fontFamily: 'Rubik Glitch' },
    { name: 'Redbox', score: 12, color: 'red', textColor: '#FF7F7F', fontFamily: 'Papyrus' },
    { name: 'Gallbox', score: 18, color: '#90EE90', textColor: '#363737', fontFamily: 'DotGothic16' },
    { name: 'Fritz Layer', score: 23, color: '#D3D3D3', textColor: 'black', fontFamily: 'Montserrat' },
    { name: 'Genbox', score: 29, color: '#90EE90', textColor: 'green', fontFamily: 'Orbitron' },
    { name: 'White Space', score: 35, color: '#FFFFFF', textColor: 'black', fontFamily: 'Happy Monkey' },
];
window.RatingMilestonesConfig = {
	disable: false,
	leaderboardTitle: 'RatingLeaderboard',
	maxEntries: 1000,
	minScore: null
};
/*WelcomeMessage Config*/
window.welcomeMessage = {
  enabled: true,
  adminUsername: '!Davin012613',     // $4
  adminNickname: 'Davin',    // $3
  messageTitle: 'Welcome to the Skybox Wiki, $1!',
  messageText: 'Hey $1 — I\'m $3.\n\nThanks for your first edit on <a href="wikiurl.fandom.com/wiki/$2">$2</a>.\n\n— $3. Head down to Special:Preferences and turn on Gadgets you would like to enable.',
  debug: false,
  testAllEdits: false,
  preferTalk: false,
};
/*3. Misc*/
/*Experimental code for [[Template:Icons]]*/
$(function () {
	var icons = $('#icons');
    if (icons.length) {
        $('.page-header__meta').after(icons);
        icons.show();
    }
});
/*JS For T:Book*/

(function () {
    function initializeFlipbooks() {
        document.querySelectorAll(".flipbook-container").forEach(function (container) {
            if (container.dataset.initialized) return;

            const book = container.querySelector(".flipbook");
            const pages = Array.from(book.querySelectorAll(".flipbook-page"));
            const next = container.querySelector(".flip-next");
            const prev = container.querySelector(".flip-prev");
            const counter = container.querySelector(".flip-counter");

            if (!pages.length || !next || !prev || !counter) return;

            container.dataset.initialized = "true";

            let current = 0;
            let busy = false;

            function update() {
                pages.forEach(function (page, index) {
                    const flipped = index < current;

                    page.classList.toggle("flipped", flipped);
                    page.style.zIndex = flipped
                        ? index + 1
                        : pages.length * 2 - index;
                });

                counter.textContent =
                    (current * 2 + 1) + " / " + (pages.length * 2);

                prev.disabled = current === 0;
                next.disabled = current === pages.length;
            }

            next.addEventListener("click", function () {
                if (busy || current >= pages.length) return;

                busy = true;
                current++;
                update();

                setTimeout(function () {
                    busy = false;
                }, 1000);
            });

            prev.addEventListener("click", function () {
                if (busy || current <= 0) return;

                busy = true;
                current--;
                update();

                setTimeout(function () {
                    busy = false;
                }, 1000);
            });

            update();
        });
    }

    if (typeof mw !== "undefined" && mw.hook) {
        mw.hook("wikipage.content").add(initializeFlipbooks);
    } else {
        document.addEventListener("DOMContentLoaded", initializeFlipbooks);
    }
})();