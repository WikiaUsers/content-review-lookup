/* == Локальная навигация == */
$(document).ready(function() {
    var wikiNames = [
        "Slavenska Konfederacija #🇭🇷 #🇧🇦",
		"Slovanská Konfederácia #🇸🇰",
		"Slovanská Konfederace #🇨🇿",
		"Slovanska Konfederacija #🇸🇮",
		"Słowiańska Konfederacja #🇵🇱",
		"Славянска Конфедерация #🇧🇬",
		"Славяноконфедерация #🇷🇺",
		"Словенска Конфедерација #🇷🇸",
		"Слов’яноконфедерація #🇺🇦",
		"Славянаканфедэрацыя #🇧🇾",
		"Slavianakanfederacyja #🇧🇾-latn",
		"Словјанска Конфедерација #isv-cyrl",
		"Slovjanska Konfederacija #isv-latn",
		"ⰔⰾⱁⰲⰬⰰⰍⰰ ⰍⱁⱀⱇⰵⰴⰵⱃⰰⱌⰻⰬⰰ #isv-glag"
    ];
    var randomIndex = Math.floor(Math.random() * wikiNames.length);
    var randomWikiName = wikiNames[randomIndex];
    var communityNameElements = document.getElementsByClassName('fandom-community-header__community-name');
    if (communityNameElements.length > 0) {
        communityNameElements[0].textContent = randomWikiName;
        communityNameElements[0].classList.add('noto-emoji');
    }
    var stickyHeaderElements = document.getElementsByClassName('fandom-sticky-header__sitename');
    if (stickyHeaderElements.length > 0) {
        stickyHeaderElements[0].textContent = randomWikiName;
        stickyHeaderElements[0].classList.add('noto-emoji');
    }
});
/* == Карусель википроектов == */
mw.hook('wikipage.content').add(function($content) {
	var reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
	$content.find('.confe-mp-wikibox__wikis').each(function() {
		var list = this;
		var box = list.closest('.confe-mp-wikibox');
		var items = list.querySelectorAll('.wikibox__wiki');
		if (list.confeCarousel || items.length < 4) {
			return;
		}
		list.confeCarousel = true;
		var speed = 0.03;
		var pos = 0;
		var loop = 0;
		var last = 0;
		var frame = 0;
		var timer = 0;
		var visible = false;
		var paused = false;
		var holding = false;
		var hovered = false;
		var firstClone = null;
		Array.prototype.forEach.call(items, function(item) {
			var clone = item.cloneNode(true);
			clone.classList.add('wikibox__wiki-clone');
			clone.setAttribute('aria-hidden', 'true');
			Array.prototype.forEach.call(clone.querySelectorAll('a'), function(link) {
				link.tabIndex = -1;
			});
			list.appendChild(clone);
			firstClone = firstClone || clone;
		});
		function running() {
			return visible && !paused && !holding && !hovered && !reduce.matches && !document.hidden && !(box && box.classList.contains('mw-collapsed'));
		}
		function step(time) {
			frame = 0;
			if (!running()) {
				last = 0;
				return;
			}
			if (last) {
				pos += Math.min(time - last, 50) * speed;
				if (pos >= loop) {
					pos -= loop;
				}
				list.scrollLeft = pos;
			}
			last = time;
			frame = requestAnimationFrame(step);
		}
		function start() {
			if (frame || !running()) {
				return;
			}
			loop = firstClone.offsetLeft - items[0].offsetLeft;
			pos = list.scrollLeft;
			last = 0;
			frame = requestAnimationFrame(step);
		}
		function pause() {
			paused = true;
			clearTimeout(timer);
			timer = setTimeout(function() {
				paused = false;
				start();
			}, 4000);
		}
		['wheel', 'touchstart', 'keydown', 'focusin'].forEach(function(type) {
			list.addEventListener(type, pause, { passive: true });
		});
		list.addEventListener('pointerdown', function() {
			holding = true;
			pause();
		});
		['pointerup', 'pointercancel'].forEach(function(type) {
			window.addEventListener(type, function() {
				if (holding) {
					holding = false;
					pause();
				}
			});
		});
		list.addEventListener('scroll', function() {
			if (paused) {
				pause();
			}
		}, { passive: true });
		list.addEventListener('pointerenter', function(event) {
			hovered = event.pointerType === 'mouse';
		});
		list.addEventListener('pointerleave', function() {
			hovered = false;
			start();
		});
		new IntersectionObserver(function(entries) {
			visible = entries[entries.length - 1].isIntersecting;
			start();
		}).observe(list);
		if (box) {
			new MutationObserver(start).observe(box, { attributes: true, attributeFilter: ['class'] });
		}
		document.addEventListener('visibilitychange', start);
		if (reduce.addEventListener) {
			reduce.addEventListener('change', start);
		}
	});
});