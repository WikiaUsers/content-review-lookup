(() => {
	const observer = new MutationObserver((mutations) => {
		mutations.forEach(({ addedNodes }) => {
			addedNodes.forEach((node) => {
				if (node.nodeType !== 1) return;
				const $audio = $(node).find('audio').addBack('audio');
				$audio.each(function () { this.pause(); this.autoplay = false; });
			});
		});
	});

	mw.hook('wikipage.content').add(content => {
		const $content = $(content);
		const $audio = $content.find('audio').addBack('audio');

		$audio.each(function () { this.pause(); this.autoplay = false; });
		observer.observe($content[0], { childList: true, subtree: true });

		if (!$audio.length || $('.audio-toggler').length) return;
		$('.page-header__meta').append($('<a>', {
			class: 'audio-toggler', text: '播放所有音频',
			click: function () { $(this).text($(this).text() === '播放所有音频' ? '暂停所有音频' : '播放所有音频'); }
		})
		);
	});
})();