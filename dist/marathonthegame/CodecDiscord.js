/* Codec Discord member list (main page)
   Lists the online members of the Codec Discord server, using Discord's public server widget feed.
   Usage: <div class="codec-discord" data-id="SERVER_ID"></div>
   Members playing Marathon are listed first, then members in other games, then by status. */
(function () {
	'use strict';

	function el(tag, className, text) {
		var node = document.createElement(tag);
		if (className) node.className = className;
		if (text !== undefined) node.textContent = text;
		return node;
	}

	function gameName(member) {
		return member.game && member.game.name ? member.game.name : '';
	}

	var statusOrder = { online: 0, idle: 1, dnd: 2 };

	function sortKey(member) {
		var game = gameName(member);
		var gameRank = /marathon/i.test(game) ? 0 : (game ? 1 : 2);
		return gameRank * 10 + (statusOrder[member.status] || 0);
	}

	function render(box, data) {
		box.textContent = '';
		box.appendChild(el('div', 'codec-discord-section', 'Online \u2014 ' + data.presence_count));

		var list = el('ul', 'codec-discord-list');
		data.members.slice().sort(function (a, b) {
			return sortKey(a) - sortKey(b) || a.username.localeCompare(b.username);
		}).forEach(function (member) {
			var game = gameName(member);
			var row = el('li', 'codec-discord-member' + (/marathon/i.test(game) ? ' codec-discord-marathon' : ''));

			var avatar = el('span', 'codec-discord-avatar');
			var img = el('img');
			img.src = member.avatar_url;
			img.alt = '';
			img.loading = 'lazy';
			avatar.appendChild(img);
			avatar.appendChild(el('span', 'codec-discord-status codec-discord-' + member.status));
			row.appendChild(avatar);

			var text = el('span', 'codec-discord-text');
			text.appendChild(el('span', 'codec-discord-name', member.username));
			if (game) {
				var playing = el('span', 'codec-discord-game', 'Playing ');
				playing.appendChild(el('span', 'codec-discord-game-name', game));
				text.appendChild(playing);
			}
			row.appendChild(text);

			list.appendChild(row);
		});
		box.appendChild(list);
	}

	mw.hook('wikipage.content').add(function ($content) {
		$content.find('.codec-discord').each(function () {
			var box = this;
			fetch('https://discord.com/api/guilds/' + encodeURIComponent(box.dataset.id) + '/widget.json')
				.then(function (response) { return response.json(); })
				.then(function (data) { render(box, data); })
				.catch(function () { box.textContent = 'Could not load the Discord member list.'; });
		});
	});
}());