/* Arrow buttons for .image-carousel in browsers without CSS ::scroll-button (Firefox, Safari). */
(function () {
	'use strict';
	if (window.CSS && CSS.supports && CSS.supports('selector(::scroll-button(*))')) return;

	function update(track, prev, next) {
		var max = track.scrollWidth - track.clientWidth - 2;
		prev.disabled = track.scrollLeft <= 2;
		next.disabled = track.scrollLeft >= max;
	}

	function button(dir, label) {
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'carousel-btn carousel-' + dir;
		b.setAttribute('aria-label', label);
		return b;
	}

	function setup(track) {
		if (track.parentNode.classList.contains('image-carousel-wrap')) return;
		var wrap = document.createElement('div');
		wrap.className = 'image-carousel-wrap';
		track.parentNode.insertBefore(wrap, track);
		wrap.appendChild(track);
		var prev = button('prev', 'Previous');
		var next = button('next', 'Next');
		wrap.appendChild(prev);
		wrap.appendChild(next);
		prev.addEventListener('click', function () { track.scrollBy({ left: -track.clientWidth * 0.8, behavior: 'smooth' }); });
		next.addEventListener('click', function () { track.scrollBy({ left: track.clientWidth * 0.8, behavior: 'smooth' }); });
		track.addEventListener('scroll', function () { update(track, prev, next); }, { passive: true });
		window.addEventListener('resize', function () { update(track, prev, next); });
		track.querySelectorAll('img').forEach(function (img) {
			if (!img.complete) img.addEventListener('load', function () { update(track, prev, next); });
		});
		update(track, prev, next);
	}

	mw.hook('wikipage.content').add(function ($content) {
		$content[0].querySelectorAll('.image-carousel').forEach(setup);
	});
})();