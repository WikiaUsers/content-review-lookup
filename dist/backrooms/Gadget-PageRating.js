mw.hook('wikipage.content').add(function() {
	const api = new mw.Api();
	const page = mw.config.get('wgTitle');
	const localRatingsPage = `User:${mw.config.get('wgUserName')}/ratings.json`;
	const lastVoted = x => $('.rating-'+ x).hasClass('voted');	
	const revoke = x => x.splice(x.indexOf(page), 1);
	const inc = x => x[' ' + page] ? x[' ' + page]++ : x[' ' + page] = 1;
	const dec = x => x[' ' + page] && x[' ' + page] > 1 ? x[' ' + page]-- : delete x[' ' + page];
	const sort = x => Object.fromEntries(Object.entries(x).sort((a, b) => b[1] - a[1]));
	let up = [], down = [], globalUp = {}, globalDown = {};
	let deleted = '';
	let deletedInLocal, deletedInGlobal, vote;
	
	function getRatings() { 
		return fetch(`/api.php?action=query&prop=revisions&titles=${localRatingsPage}|Backrooms Wiki:Ratings.json&rvprop=content&format=json&formatversion=2`)
			.then(response => response.json())
			.then(json => Object.assign({}, ...json.query.pages.map(page => {
				if (page.revisions) {
					return {[page.ns]: Object.values(JSON.parse(page.revisions[0].content))};
				}
			})))
			.then(ratings => {
				if (ratings[2].length) [up, down] = ratings[2];
				if (ratings[4].length) [globalUp, globalDown] = ratings[4];
			});
	}
	
	getRatings().then(() => {
		$('.page-header__meta').append(`<div class="page-rating">Rating:
			<span class="rating-up${up.includes(page) ? ' voted' : ''}">${+globalUp[' ' + page] || 0}</span>
			<span class="rating-down${down.includes(page) ? ' voted' : ''}">${+globalDown[' ' + page] || 0}</span>
		</div>`);
		
		$('[class*="rating-"]').click(function() {
			const votedUp = this.className.includes('up');
			if ($('.page-rating').hasClass('busy')) return;
			$('.page-rating').addClass('busy');
			setTimeout(() => $('.page-rating').removeClass('busy'), 1500);
			
			getRatings().then(() => {
				return Promise.all([...Object.keys(globalUp), ...Object.keys(globalDown)].join('|').match(/([^|]*\|){1,50}/g)
					.map(chunk => fetch(`/api.php?action=query&titles=${chunk.slice(0, -1)}&format=json&formatversion=2`)
					.then(response => response.json())
					.then(json => json.query.pages.filter(entry => entry.missing).map(entry => entry.title))));
				})
				.then(titles => {
					if (titles.length) {
						deleted = 'and removed ratings for deleted pages ';
						titles.forEach(title => {
							if (up.includes(title) || down.includes(title)) deletedInLocal = true;
							if (globalUp[' ' + title] || globalDown[' ' + title]) deletedInGlobal = true;
							up = up.filter(entry => entry !== title);
							down = down.filter(entry => entry !== title);
							delete globalUp[' ' + title];
							delete globalDown[' ' + title];
							deleted += `“[[${title}]]”, `;
						});
						deleted = deleted.slice(0, -2);
					}
					
					switch (true) {
						case votedUp && lastVoted('down'):
							$('.rating-down').removeClass('voted');
							$('.rating-down')[0].textContent--;
							this.textContent++;
							revoke(down);
							up.push(page);
							vote = 'upvoted';
							dec(globalDown);
							inc(globalUp);
							break;
						case !votedUp && lastVoted('up'):
							$('.rating-up').removeClass('voted');
							$('.rating-up')[0].textContent--;
							this.textContent++;
							revoke(up);
							down.push(page);
							vote = 'downvoted';
							dec(globalUp);
							inc(globalDown);
							break;
						case votedUp && lastVoted('up'):
							this.textContent--;
							revoke(up);
							vote = 'revoked upvote from';
							dec(globalUp);
							break;
						case !votedUp && lastVoted('down'):
							this.textContent--;
							revoke(down);
							vote = 'revoked downvote from';
							dec(globalDown);
							break;
						default:
							this.textContent++;
							if (votedUp) {
								up.push(page);
								vote = 'upvoted';
								inc(globalUp);
							} else {
								down.push(page);
								vote = 'downvoted';
								inc(globalDown);
							} break;
					}
					
					$(this).toggleClass('voted');
					api.postWithEditToken({
						action: 'edit',
						format: 'json',
						title: localRatingsPage,
						text: JSON.stringify({'Upvotes': up, 'Downvotes': down}, null, '\t'),
						summary: `PageRating: ${vote} “[[${page}]]” ${deletedInLocal ? deleted : ''} locally`,
						tags: 'page-rating'
					});
					api.postWithEditToken({
						action: 'edit',
						format: 'json',
						title: 'Backrooms Wiki:Ratings.json',
						text: JSON.stringify({'Global upvotes': sort(globalUp), 'Global downvotes': sort(globalDown)}, null, '\t'),
						summary: `PageRating: ${vote} “[[${page}]]” ${deletedInGlobal ? deleted : ''} globally\u200b`,
						tags: 'page-rating',
						watchlist: 'unwatch'
					});
				});
			});
		});
});