mw.hook('wikipage.content').add(function() {
	const api = new mw.Api();
	const page = mw.config.get('wgTitle');
	
	class Ratings {
		static sort(ratings) {
			return Object.fromEntries(Object.entries(ratings.global).sort((a, b) => b[1] - a[1]));
		}
		
		constructor(rating) {
			this.rating = rating;
			this.local = [];
			this.global = {};
		}
		
		has(title) {
			return this.local.includes(title);
		}
		
		remove(title) {
			this.local = this.local.filter(entry => entry !== title);
			delete this.global[' ' + title];
		}
		
		vote(title) {
			$(`.rating-${this.rating}`).addClass('voted');
			$(`.rating-${this.rating}`)[0].textContent++;
			this.local.push(title);
			
			if (this.global[' ' + title]) {
				this.global[' ' + title]++;
			} else this.global[' ' + title] = 1;
			
			Ratings.vote = `${this.rating}voted “[[${title}]]”`;
		}
		
		revoke(title) {
			if (!this.has(title)) return;
			$(`.rating-${this.rating}`).removeClass('voted');
			$(`.rating-${this.rating}`)[0].textContent--;
			this.local = this.local.filter(entry => entry !== title);
			
			if (this.global[' ' + title] && this.global[' ' + title] > 1) {
				this.global[' ' + title]--;
			} else delete this.global[' ' + title];
			
			Ratings.vote = `revoked ${this.rating}vote from “[[${title}]]”`;
		}
	}
	
	Ratings.localPage = `User:${mw.config.get('wgUserName')}/ratings.json`;
	Ratings.globalPage = 'Backrooms Wiki:Ratings.json';
	Ratings.logs = {local: '', global: ''};
	
	const up = new Ratings('up');
	const down = new Ratings('down');
	
	function getRatings() { 
		return fetch(`/api.php?action=query&prop=revisions&titles=${Ratings.localPage}|${Ratings.globalPage}&rvprop=content&format=json&formatversion=2`)
			.then(response => response.json())
			.then(json => Object.assign({}, ...json.query.pages.map(page => {
				if (page.revisions) {
					return {[page.ns]: Object.values(JSON.parse(page.revisions[0].content))};
				}
			})))
			.then(ratings => {
				if (ratings[2].length) [up.local, down.local] = ratings[2];
				if (ratings[4].length) [up.global, down.global] = ratings[4];
			});
	}
	
	getRatings().then(() => {
		$('.page-header__meta').append(`<div class="page-rating">Rating:
			<span class="rating-up${up.has(page) ? ' voted' : ''}">${+up.global[' ' + page] || 0}</span>
			<span class="rating-down${down.has(page) ? ' voted' : ''}">${+down.global[' ' + page] || 0}</span>
		</div>`);
		
		$('[class*="rating-"]').click(function() {
			if ($('.page-rating').hasClass('busy')) return;
			$('.page-rating').addClass('busy');
			
			Promise.all([
				new Promise(resolve => setTimeout(resolve, 2000)),
				getRatings().then(() => {
					return Promise.all([...up.local, ...down.local, ...Object.keys(up.global), ...Object.keys(down.global)].join('|').match(/([^|]*\|[^|]*){1,49}/g)
						.map(chunk => fetch(`/api.php?action=query&titles=${chunk}&format=json&formatversion=2`)
							.then(response => response.json())
							.then(json => json.query.pages.map(entry => entry.missing ? entry.title : []))));
					})
						.then(titles => titles.flat(2))
						.then(titles => {
							Ratings.logs = {local: '', global: ''};
							
							if (titles.length) {
								for (const title of titles) {
									if (up.has(title) || down.has(title)) {
										Ratings.logs.local += `“[[${title}]]”, `;
									}
									
									if (up.global[' ' + title] || down.global[' ' + title]) {
										Ratings.logs.global += `“[[${title}]]”, `;
									}
									
									up.remove(title);
									down.remove(title);
								}
							}
							
							for (const log in Ratings.logs) {
								Ratings.logs[log] = Ratings.logs[log] ? `and removed ratings for deleted pages ${Ratings.logs[log]}`.slice(0, -2) : '';
							}
							
							if (this.className.includes('up')) {
								if (up.has(page)) {
									up.revoke(page);
								} else {
									down.revoke(page);
									up.vote(page);
								}
							} else {
								if (down.has(page)) {
									down.revoke(page);
								} else {
									up.revoke(page);
									down.vote(page);
								}
							}
							
							api.postWithEditToken({
								action: 'edit',
								format: 'json',
								title: Ratings.localPage,
								text: JSON.stringify({'Upvotes': up.local, 'Downvotes': down.local}, null, '\t'),
								summary: `PageRating: ${Ratings.vote} ${Ratings.logs.local} locally`,
								tags: 'page-rating'
							});
							
							api.postWithEditToken({
								action: 'edit',
								format: 'json',
								title: Ratings.globalPage,
								text: JSON.stringify({'Global upvotes': Ratings.sort(up), 'Global downvotes': Ratings.sort(down)}, null, '\t'),
								summary: `PageRating: ${Ratings.vote} ${Ratings.logs.global} globally\u200b`,
								tags: 'page-rating',
								watchlist: 'unwatch'
							});
						})
			]).then(() => $('.page-rating').removeClass('busy'));
		});
	});
});