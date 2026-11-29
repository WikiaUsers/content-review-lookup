/* Any JavaScript here will be loaded for all users on every page load. */


/* Humongous Entertainment - ScummVM iframe test */

(function () {
    // Run only on the dedicated test page.
    if (mw.config.get('wgPageName') !== 'ScummVM_Test') {
        return;
    }

    mw.hook('wikipage.content').add(function () {
        const container = document.getElementById(
            'he-scummvm-test'
        );

        if (!container || container.dataset.initialized) {
            return;
        }

        container.dataset.initialized = 'true';


        const gameURL =
       'https://scummweb.tsilva.eu/pajama-sam-no-need-to-hide-when-it-s-dark-outside-demo/play?launch_from=game_detail';


        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Play Pajama Sam Demo';

        const status = document.createElement('p');
        status.textContent =
            'Click to load the browser-based ScummVM player.';

        button.addEventListener('click', function () {
            const iframe = document.createElement('iframe');

            iframe.src = gameURL;
            iframe.title = 'Pajama Sam - ScummVM Demo';
            iframe.setAttribute('allowfullscreen', '');
            iframe.setAttribute('allow', 'fullscreen; autoplay');

            
iframe.style.width = '100%';
iframe.style.maxWidth = '900px';
iframe.style.height = 'min(75vh, 700px)';
iframe.style.aspectRatio = '4 / 3';
iframe.style.backgroundColor = '#000';


            button.replaceWith(iframe);

            status.textContent =
                'If the player remains blank, check the browser console for iframe security errors.';
        });

        container.appendChild(button);
        container.appendChild(status);
    });
})();


/* Humongous Entertainment Demo Arcade - ScummVM Test 2, v2.3
 * Adds franchise filters and expands the selectable demo catalog.
 * Preserves the existing ScummWEB iframe and CSS layout.
 */
(function () {
    'use strict';

    if (mw.config.get('wgPageName') !== 'ScummVM_Test_2') return;

    const base = 'https://scummweb.tsilva.eu/';
    const imgBase = 'https://games.scummweb.tsilva.eu/artwork/';
    const oldImgBase = 'https://scummvm-games.tsilva.eu/artwork/';

    // Image URLs are screenshots supplied by ScummWEB.
    // The archive is external, so a missing thumbnail simply disappears.
    const games = [
        {
            category: 'Pajama Sam', series: 'Pajama Sam', title: 'No Need to Hide When It\'s Dark Outside', year: '1996',
            slug: 'pajama-sam-no-need-to-hide-when-it-s-dark-outside-demo',
            article: 'Pajama Sam in "No Need To Hide When It\'s Dark Outside"',
            image: imgBase + '09078d615ba3eb9e8069ebb4d75a1be3fa27266e186a4842dc02e52b378c1ef2/retro-scumm-pajama-shot-1.webp'
        },
        {
            category: 'Pajama Sam', series: 'Pajama Sam 2', title: 'Thunder and Lightning Aren\'t so Frightening', year: '1998',
            slug: 'pajama-sam-2-thunder-and-lightning-aren-t-so-frightening-demo',
            image: imgBase + 'e3e3862ce4fe70efe97fd13dac0b036d37703542d623b85c42fbda4c9b8d4d9d/retro-scumm-pajama2-shot-1.webp'
        },
        {
            category: 'Pajama Sam', series: 'Pajama Sam 3', title: 'You Are What You Eat From Your Head to Your Feet', year: '2000',
            slug: 'pajama-sam-3-you-are-what-you-eat-from-your-head-to-your-feet-demo',
            image: imgBase + '35864c48c35f4e0bbbbbe6ffc1ac131efec441b17503b9603719259f8d382c94/retro-scumm-pajama3-shot-1.webp'
        },
        {
            category: 'Freddi Fish', series: 'Freddi Fish', title: 'The Case of the Missing Kelp Seeds', year: '1994',
            slug: 'freddi-fish-and-the-case-of-the-missing-kelp-seeds-demo',
            article: 'Freddi Fish and the Case of the Missing Kelp Seeds',
            image: imgBase + 'e7f6974592ebd06bc58432e7b9dab84d904388831c2dda74bd565e26bccf5421/retro-scumm-freddi-shot-1.webp'
        },
        {
            category: 'Freddi Fish', series: 'Freddi Fish 2', title: 'The Case of the Haunted Schoolhouse', year: '1996',
            slug: 'freddi-fish-2-the-case-of-the-haunted-schoolhouse-demo',
            image: imgBase + 'e21d9f61e095a72501c0b695f1f8164ec78f9c32b929a08e751f9a344b75c12a/retro-scumm-freddi2-shot-1.webp'
        },
        {
            category: 'Freddi Fish', series: 'Freddi Fish 3', title: 'The Case of the Stolen Conch Shell', year: '1998',
            slug: 'freddi-fish-3-the-case-of-the-stolen-conch-shell-demo',
            image: imgBase + '6e767a680f1626abb38367dd687fbb5668c345fe64d51a4abf9f31b89e6dec6c/retro-scumm-freddi3-shot-1.webp'
        },
        {
            category: 'Freddi Fish', series: 'Freddi Fish 4', title: 'The Case of the Hogfish Rustlers of Briny Gulch', year: '1999',
            slug: 'freddi-fish-4-the-case-of-the-hogfish-rustlers-of-briny-gulch-demo',
            image: imgBase + '2a04dfc7a9b3682c317e8624e01d7b2c030c27edea291bef4544c50f186d2924/retro-scumm-freddi4-shot-1.webp'
        },
        {
            category: 'Putt-Putt', series: 'Putt-Putt', title: 'Joins the Parade', year: '1992',
            slug: 'putt-putt-joins-the-parade-demo',
            image: oldImgBase + '974f83ad13c9f1b5693b9c94c26070701070c714b2d5268a72f39b4f84aaac2a/retro-scumm-puttputt-shot-1.webp'
        },
        {
            category: 'Putt-Putt', series: 'Putt-Putt', title: 'Goes to the Moon', year: '1993',
            slug: 'putt-putt-goes-to-the-moon-demo',
            image: imgBase + 'b2452e62c995f580b97bb4cba23f5de0b18d670955409b486ead380503e309dc/retro-scumm-puttmoon-shot-1.webp'
        },
        {
            category: 'Putt-Putt', series: 'Putt-Putt', title: 'Saves the Zoo', year: '1995',
            slug: 'putt-putt-saves-the-zoo-demo',
            article: 'Putt-Putt Saves the Zoo',
            image: imgBase + '6651a49e1010ee8060285f8f0ee3bea7f8cab1bd76a92be14fbb3a9894c5d333/retro-scumm-puttzoo-shot-1.webp'
        },
        {
            category: 'Putt-Putt', series: 'Putt-Putt', title: 'Travels Through Time', year: '1997',
            slug: 'putt-putt-travels-through-time-demo',
            image: imgBase + '849eba9d4760fc38421d1744c56bdd219925e56e4d57f56b1d84251826c99822/retro-scumm-putttime-shot-1.webp'
        },
        {
            category: 'Putt-Putt', series: 'Putt-Putt', title: 'Enters the Race', year: '1998',
            slug: 'putt-putt-enters-the-race-demo',
            image: oldImgBase + '5a524b9539fa4461d1d5c525ea6ec5912b77cbbc315c3ea4b06313aa84b96b64/retro-scumm-puttrace-shot-1.webp'
        },
        {
            category: 'SPY Fox', series: 'SPY Fox', title: 'Dry Cereal', year: '1997',
            slug: 'spy-fox-in-dry-cereal-demo',
            article: 'SPY Fox in "Dry Cereal"',
            image: imgBase + '060695134f5909399160b987845cd5294acec2da60c4170fc7985748cc60ce87/retro-scumm-spyfox-shot-1.webp'
        },
        {
            category: 'SPY Fox', series: 'SPY Fox 3', title: 'Operation Ozone', year: '2001',
            slug: 'spy-fox-3-operation-ozone-demo',
            image: imgBase + '73855b9cefd69db47ec8469dcd1f46ed4d99143f254df93cfb99561cfeae7cf9/retro-scumm-spyozon-shot-1.webp'
        },
        {
            category: 'Other', series: 'Fatty Bear', title: 'Birthday Surprise', year: '1993',
            slug: 'fatty-bear-s-birthday-surprise-demo',
            image: imgBase + 'ab9d4fc4f594500d60ecc817da6255449aa3f4be9415ca7d82f55ed08cef4d07/retro-scumm-fbear-shot-1.webp'
        },
        {
            category: 'Other', series: 'Bear Stormin\'', title: '', year: '1993',
            slug: 'bear-stormin-demo',
            image: imgBase + 'e23b8191c5c5bede488b1b0b774e45e46228411fdff0ddb2946230096acffbc0/brstorm-scummweb-generated-2026-11-06-r1-hero.webp'
        },
        {
            category: 'Other', series: 'Backyard Football', title: '', year: '1999',
            slug: 'backyard-football-demo',
            image: imgBase + 'a1e86e79f505d8fcf840bc81b4e652a400cf527c5a9e42117cdeb3d348c8120a/retro-scumm-football-shot-1.webp'
        },
        {
            category: 'Other', series: 'Big Thinkers!', title: 'Kindergarten', year: '1997',
            slug: 'big-thinkers-kindergarten-demo',
            image: imgBase + 'c15011ab59f6b2e01a60209d9ed1f1a027c71aaaf56d6a27d4d44bc128e4f72a/retro-scumm-thinkerk-shot.webp'
        },
        {
            category: 'Other', series: 'Big Thinkers!', title: '1st Grade', year: '1997',
            slug: 'big-thinkers-1st-grade-demo',
            image: imgBase + '8f0f3ca332f0577f19c44f61267c73e123045e82d157169f39b52d2f8de7f564/retro-scumm-thinker1-shot.webp'
        },
        {
            category: 'Other', series: 'Blue\'s Clues', title: 'Blue\'s Birthday Adventure', year: '1998',
            slug: 'blue-s-clues-blue-s-birthday-adventure-demo',
            image: imgBase + 'c8b2e061da8e155ac432e20c6ce0c1712aacf54ff15b38354928779a89232881/retro-scumm-bluesbirthday-shot-1.webp'
        },
        {
            category: 'Other', series: 'Blue\'s Clues', title: 'Blue\'s ABC Time Activities', year: '1998',
            slug: 'blue-s-abc-time-activities-demo',
            image: imgBase + '354cc962870dade10fa5f3a5669e0fb44f49515cffc92c1b6ad76af6fa592c62/retro-scumm-bluesabctime-shot-1.webp'
        },
        {
            category: 'Other', series: 'Let\'s Explore', title: 'The Airport', year: '1995',
            slug: 'let-s-explore-the-airport-demo',
            image: imgBase + 'e0233472ec1d0f26509e64394059e86e37844cb4b4bad48550a3b456a87b09ef/retro-scumm-airport-shot-1.webp'
        },
        {
            category: 'Other', series: 'Let\'s Explore', title: 'The Farm', year: '1995',
            slug: 'let-s-explore-the-farm-demo',
            image: imgBase + 'ef0917a9cf03d0a3044ec67b2e342f750f9e7a3c04678a5428766ebb50bc6a78/retro-scumm-farm-shot-1.webp'
        }
    ];

    const categories = [
        { id: 'All', label: 'All' },
        { id: 'Pajama Sam', label: 'Pajama Sam' },
        { id: 'Freddi Fish', label: 'Freddi Fish' },
        { id: 'Putt-Putt', label: 'Putt-Putt' },
        { id: 'SPY Fox', label: 'SPY Fox' },
        { id: 'Other', label: 'Other' }
    ];

    function gameURL(game) {
        return base + game.slug + '/play?launch_from=game_detail';
    }

    function element(tag, className, content) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (content !== undefined) el.textContent = content;
        return el;
    }

    function setupArcade() {
        const root = document.getElementById('he-demo-arcade');
        if (!root || root.dataset.initialized === 'true') return;

        const filters = element('nav', 'he-demo-filters');
        filters.setAttribute('aria-label', 'Filter demos by series');
        const count = element('p', 'he-demo-count');
        const grid = element('div', 'he-demo-grid');
        const heading = element('h3', 'he-demo-title');
        const detail = element('p', 'he-demo-detail');
        const stage = element('div', 'he-demo-stage',
            'Select a game, then press Play demo.');
        const status = element('p', 'he-demo-status',
            'Playing a demo does not require an installation.');
        status.setAttribute('role', 'status');

        const play = element('button', 'he-demo-play', 'Play demo');
        play.type = 'button';

        const open = element('a', 'he-demo-open', 'Open in new tab');
        open.target = '_blank';
        open.rel = 'noopener noreferrer';

        const article = element('a', 'he-demo-article', 'Read wiki article');
        const actions = element('div', 'he-demo-actions');
        actions.append(play, open, article);

        const controls = element('div', 'he-demo-controls');
        controls.append(heading, detail, actions);

        const cards = [];
        const filterButtons = [];
        let selected = games[0];
        let activeCategory = 'All';
        let playingSlug = null;

        function select(game) {
            selected = game;
            heading.textContent = game.series + (game.title ? ': ' + game.title : '');
            detail.textContent = 'Original ' + game.year + ' promotional demo';
            open.href = gameURL(game);

            if (game.article) {
                article.href = mw.util.getUrl(game.article);
                article.textContent = 'Read wiki article';
            } else {
                article.href = mw.util.getUrl('Special:Search') +
                    '?search=' + encodeURIComponent(game.series + ' ' + game.title);
                article.textContent = 'Find on wiki';
            }

            play.textContent = !playingSlug ? 'Play demo' :
                (playingSlug === game.slug ? 'Restart demo' : 'Switch demo');

            cards.forEach(function (entry) {
                const chosen = entry.game.slug === game.slug;
                entry.button.classList.toggle('he-selected', chosen);
                entry.button.setAttribute('aria-pressed', String(chosen));
            });
        }

        function setCategory(category) {
            activeCategory = category;
            const shown = games.filter(function (game) {
                return category === 'All' || game.category === category;
            });

            cards.forEach(function (entry) {
                entry.button.hidden = category !== 'All' &&
                    entry.game.category !== category;
            });

            filterButtons.forEach(function (entry) {
                const chosen = entry.category === category;
                entry.button.classList.toggle('he-filter-active', chosen);
                entry.button.setAttribute('aria-pressed', String(chosen));
            });

            count.textContent = 'Showing ' + shown.length + ' of ' +
                games.length + ' demos';

            if (shown.length && !shown.includes(selected)) select(shown[0]);
        }

        categories.forEach(function (item) {
            const quantity = item.id === 'All' ? games.length :
                games.filter(function (g) { return g.category === item.id; }).length;
            const button = element('button', 'he-demo-filter',
                item.label + ' (' + quantity + ')');
            button.type = 'button';
            button.addEventListener('click', function () { setCategory(item.id); });
            filterButtons.push({ category: item.id, button: button });
            filters.appendChild(button);
        });

        games.forEach(function (game) {
            const button = element('button', 'he-demo-card');
            button.type = 'button';
            const picture = element('img', 'he-demo-thumb');
            picture.alt = '';
            picture.src = game.image;
            picture.loading = 'lazy';
            picture.addEventListener('error', function () { picture.remove(); });
            const name = element('span', 'he-demo-series', game.series);
            const subtitle = element('span', 'he-demo-subtitle', game.title);
            button.append(picture, name, subtitle);
            button.addEventListener('click', function () { select(game); });
            cards.push({ game: game, button: button });
            grid.appendChild(button);
        });

        play.addEventListener('click', function () {
            if (playingSlug && !window.confirm(
                'Switching or restarting will end the current demo session. Continue?'
            )) return;

            const game = selected;
            const frame = document.createElement('iframe');
            frame.title = game.series + ': ' + game.title + ' demo';
            frame.src = gameURL(game);
            frame.setAttribute('allowfullscreen', '');
            frame.setAttribute('allow', 'fullscreen; autoplay');
            frame.addEventListener('load', function () {
                if (stage.contains(frame)) {
                    status.textContent = 'Player page loaded. Use ScummWEB\'s ' +
                        'built-in controls, including fullscreen. ' +
                        'If blank, try Open in new tab.';
                }
            });

            stage.replaceChildren(frame);
            stage.classList.add('he-demo-playing');
            playingSlug = game.slug;
            play.textContent = 'Restart demo';
            status.textContent = 'Loading ' + game.series + ' demo…';
        });

        root.append(filters, count, grid, controls, stage, status);
        root.dataset.initialized = 'true';
        select(selected);
        setCategory(activeCategory);

        const fallback = document.getElementById('he-demo-links');
        if (fallback) fallback.hidden = true;
    }

    mw.hook('wikipage.content').add(setupArcade);
}());